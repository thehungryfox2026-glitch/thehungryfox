const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');
const { DatabaseSync } = require('node:sqlite');

test('second order can redeem wings, with account, basket and payment checks', async () => {
  const read = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');
  const sql = new DatabaseSync(':memory:');
  for (const name of ['0001_loyalty', '0002_loyalty_reward_reservations', '0003_loyalty_refund_reconciliation']) {
    sql.exec(read('migrations/' + name + '.sql'));
  }
  const db = { prepare(query) {
    const statement = sql.prepare(query);
    return { bind(...values) {
      return {
        all: async () => ({ results: statement.all(...values) }),
        first: async () => statement.get(...values),
        run: async () => ({ meta: statement.run(...values) }),
      };
    } };
  }, async batch(statements) {
    sql.exec('BEGIN');
    try {
      for (const statement of statements) await statement.run();
      sql.exec('COMMIT');
    } catch (error) {
      sql.exec('ROLLBACK');
      throw error;
    }
  } };
  const stripe = [];
  const ctx = vm.createContext({
    URL, URLSearchParams, Request, Response, TextEncoder, TextDecoder, atob, btoa, crypto,
    fetch: async (url, init) => {
      assert.equal(url, 'https://api.stripe.com/v1/checkout/sessions');
      stripe.push(init.body);
      return { ok: true, json: async () => ({ id: 'mock-checkout-session', url: 'https://checkout.example.test' }) };
    },
  });
  const worker = read('worker.js').replace('export default{async fetch(req,env)', 'globalThis.worker={async fetch(req,env)');
  vm.runInContext(worker + '\nhungryFoxOrderingOpen=()=>true;\nquote=async()=>({available:true,zone:"Grays",totalDeliveryAndSurcharge:0});', ctx);
  const env = { LOYALTY_DB: db, LOYALTY_OTP_SECRET: crypto.randomUUID(), STRIPE_SECRET_KEY: crypto.randomUUID() };
  const email = 'diner@example.test';
  const paid = (id, address = email) => ({
    id, payment_status: 'paid', amount_total: 2000,
    customer_email: address, metadata: { order_source: 'website', customer_name: 'Test diner' },
  });
  const lookup = address => sql.prepare('SELECT id,email FROM loyalty_customers WHERE email=?').get(address);
  const auth = async address => ({ Authorization: 'Bearer ' + await ctx.createLoyaltyToken(lookup(address), env) });
  const account = async address => {
    const response = await ctx.worker.fetch(new Request('https://example.test/loyalty/account', { headers: await auth(address) }), env);
    assert.equal(response.status, 200);
    return response.json();
  };

  const older = 'previous-diner@example.test';
  sql.prepare('INSERT INTO loyalty_customers(id,email,customer_name,order_count) VALUES (?,?,?,?)').run('older', older, 'Test diner', 1);
  sql.prepare('INSERT INTO loyalty_orders(id,customer_id,stripe_session_id,amount_paid_pence) VALUES (?,?,?,?)').run('older-order', 'older', 'previous-session', 2000);
  const [backfilled] = (await account(older)).rewards;
  assert.equal(backfilled.reward_code, 'FREE_6_WINGS');
  assert.equal(backfilled.reward_name, '6 free fried wings');
  sql.prepare('UPDATE loyalty_rewards SET reward_name=? WHERE id=?').run('Free 6 wings', backfilled.id);
  assert.equal((await account(older)).rewards[0].reward_name, '6 free fried wings');
  assert.equal((await account(older)).rewards[0].id, backfilled.id, 'backfill is idempotent');

  await ctx.recordLoyaltyPaidOrder(paid('one'), env);
  await ctx.recordLoyaltyPaidOrder(paid('one'), env);
  const first = await account(email);
  assert.equal(first.customer.orders, 1);
  assert.deepEqual(first.rewards.map(r => r.reward_code), ['FREE_6_WINGS']);
  assert.equal(first.rewards[0].milestone_order, 2);
  assert.equal(first.rewards[0].reward_name, '6 free fried wings');
  const rewardId = first.rewards[0].id;
  const ordering = async (quantity, address, headers = {}) => ctx.worker.fetch(new Request('https://example.test/create-checkout-session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify({
      customer: { name: 'Test', phone: '07000000000', email: address, postcode: 'RM17 6QJ', address: 'Test address' },
      rewardId, items: [{ productId: 'FRS001', quantity, options: [{ label: 'Seasoning 1', value: 'Chipotle Chilli Salt' }] }],
    }),
  }), env);
  assert.equal((await ordering(10, email)).status, 401);
  assert.equal((await ordering(9, email, await auth(email))).status, 400);
  assert.equal((await ordering(10, older, await auth(older))).status, 400);
  assert.equal(stripe.length, 0);

  assert.equal((await ordering(10, email, await auth(email))).status, 200);
  const [form] = stripe;
  assert.equal(form.get('line_items[0][price_data][unit_amount]'), '200');
  assert.equal(form.get('line_items[0][quantity]'), '10');
  assert.equal(form.get('line_items[1][price_data][product_data][name]'), '6 free fried wings (Fox Rewards)');
  assert.equal(form.get('line_items[1][price_data][unit_amount]'), '0');
  assert.equal((await account(email)).rewards.length, 0, 'reserved reward is hidden during checkout');
  assert.equal(sql.prepare('SELECT status FROM loyalty_rewards WHERE id=?').get(rewardId).status, 'available');
  assert.equal((await ordering(10, email, await auth(email))).status, 409);

  const completed = paid('mock-checkout-session');
  completed.metadata.loyalty_reward_id = rewardId;
  await ctx.recordLoyaltyPaidOrder(completed, env);
  await ctx.finalizeLoyaltyReward(completed, env);
  assert.equal((await account(email)).customer.orders, 2);
  assert.equal((await account(email)).rewards.length, 0, 'redeemed wings cannot be issued again');
  assert.equal(sql.prepare('SELECT status FROM loyalty_rewards WHERE id=?').get(rewardId).status, 'redeemed');
  await ctx.recordLoyaltyPaidOrder(paid('three'), env);
  assert.deepEqual((await account(email)).rewards.map(r => r.reward_code), ['FREE_6_TENDERS']);

  await ctx.reconcileFullRefundLoyalty(env, { stripe_session_id: 'one', total_pence: 2000 }, 2000);
  assert.equal((await account(email)).customer.orders, 2);
  assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM loyalty_refund_reviews').get().n, 0, 'wings remain valid with two qualifying orders');
  await ctx.reconcileFullRefundLoyalty(env, { stripe_session_id: 'previous-session', total_pence: 2000 }, 2000);
  assert.equal((await account(older)).rewards.length, 0, 'refunding the only qualifying order removes unused wings');
});
