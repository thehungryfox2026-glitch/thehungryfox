const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { DatabaseSync } = require('node:sqlite');

const code = fs.readFileSync('worker.js', 'utf8')
  .replace('export default{async fetch(req,env)', 'globalThis.worker={async fetch(req,env)');
const context = { Request, Response, URL, TextEncoder, crypto, atob, fetch() {
  throw Error('The kitchen phone must not call Stripe or another upstream service');
} };
vm.createContext(context);
vm.runInContext(code, context);

const db = new DatabaseSync(':memory:');
db.exec(`
  CREATE TABLE orders (
    id TEXT PRIMARY KEY, order_reference TEXT, customer_name TEXT, customer_phone TEXT,
    delivery_address TEXT, postcode TEXT, notes TEXT, created_at TEXT, updated_at TEXT,
    delivery_pence INT, total_pence INT, payment_status TEXT, kitchen_status TEXT
  );
  CREATE TABLE order_items (
    id INTEGER PRIMARY KEY, order_id TEXT, product_name TEXT, quantity INT,
    unit_price_pence INT, options TEXT
  );
`);
const fixturePassword = crypto.randomUUID();
const env = { DASHBOARD_PASSWORD: fixturePassword, DB: {
  prepare(sql) {
    const statement = db.prepare(sql);
    const query = (...values) => ({
      all: async () => ({ results: statement.all(...values) }),
      first: async () => statement.get(...values),
      run: async () => ({ meta: statement.run(...values) }),
    });
    return { ...query(), bind: query };
  }
} };
const base = 'https://hungryfox.example';
const link = '/kitchen/device/link';
const feed = '/kitchen/device/orders';
const active = '/kitchen/device/active';
const admin = { Authorization: 'Basic ' + btoa('owner:' + fixturePassword) };
const call = (path, init) => context.worker.fetch(new Request(base + path, init), env);
const id = n => '123e4567-e89b-12d3-a456-' + String(n).padStart(12, '0');
function insert(n, createdAt, payment, status) {
  db.prepare('INSERT INTO orders VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .run(id(n), 'FOX' + n, 'Test customer', '07000000000', 'Test address', 'RM17',
      '', createdAt, null, 0, 1499, payment, status);
}
async function generateCode() {
  const response = await call(link, { method: 'POST', headers: { ...admin, Origin: base } });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  return (await response.text()).match(/>[a-f0-9-]{72}</)[0].slice(1, -1);
}

(async () => {
  assert.equal((await call(link)).status, 401);
  assert.equal((await call(feed)).status, 401);
  assert.equal((await call(link, { method: 'POST', headers: admin })).status, 403);
  const code = await generateCode();
  const headers = { Authorization: 'Bearer ' + code };
  assert.notEqual(db.prepare('SELECT token_hash FROM kitchen_phone').get().token_hash, code);
  insert(1, '2000-01-01 00:00:00', 'paid', 'NEW');
  insert(2, '2090-01-01 00:00:00', 'unpaid', 'NEW');
  insert(3, '2090-01-01 00:00:01', 'paid', 'CANCELLED');
  insert(4, '2090-01-01 00:00:02', 'paid', 'NEW');
  insert(5, '2090-01-01 00:00:03', 'paid', 'NEW');
  db.prepare('INSERT INTO order_items VALUES (1, ?, ?, 1, 1499, ?)').run(
    id(4), 'Chicken Burger Bundle', 'Wings Type: Baked — £0.00 included\nDip 1: Garlic Mayo — £0.00 included');
  const response = await call(feed, { headers });
  assert.equal(response.headers.get('cache-control'), 'no-store');
  const first = (await response.json()).order;
  assert.equal(first.id, id(4));
  assert.match(first.items[0].options, /Wings Type: Baked/);
  for (const n of [1, 2, 3]) {
    assert.equal((await call(feed + '/' + id(n) + '/prepare', { method: 'POST', headers })).status, 409);
  }
  assert.equal((await call('/kitchen/api/orders/' + id(4) + '/refund', { method: 'POST', headers })).status, 401);
  assert.equal((await call('/kitchen/api/orders/' + id(4) + '/status', { method: 'POST', headers })).status, 401);
  assert.equal((await call(feed + '/' + id(4) + '/prepare', { method: 'POST', headers })).status, 200);
  assert.equal(db.prepare('SELECT kitchen_status AS s FROM orders WHERE id=?').get(id(4)).s, 'PREPARING');
  assert.equal((await call(feed + '/' + id(4) + '/prepare', { method: 'POST', headers })).status, 409);
  assert.equal((await (await call(feed, { headers })).json()).order.id, id(5));
  const activeOrders = async () => (await (await call(active, { headers })).json()).orders;
  const cards = await activeOrders();
  assert.deepEqual(cards.map(o => [o.id, o.kitchen_status]), [[id(5), 'NEW'], [id(4), 'PREPARING']]);
  assert.deepEqual(Object.keys(cards[0]).sort(), ['id', 'kitchen_status', 'order_reference']);
  assert.equal((await call(active)).status, 401);
  assert.equal((await call(feed + '/' + id(4), { headers })).status, 200);
  assert.equal((await call(feed + '/' + id(1), { headers })).status, 409);
  assert.equal((await call(feed + '/' + id(2), { headers })).status, 409);
  const change = db.prepare('UPDATE orders SET kitchen_status=? WHERE id=?');
  change.run('READY', id(4));
  assert.equal((await activeOrders())[1].kitchen_status, 'READY');
  change.run('COMPLETED', id(4));
  assert.deepEqual((await activeOrders()).map(o => o.id), [id(5)]);
  assert.equal((await call(feed + '/' + id(4), { headers })).status, 409);

  assert.equal((await call(feed + '/' + id(5) + '/prepare', { method: 'POST', headers })).status, 200);
  assert.equal((await activeOrders())[0].kitchen_status, 'PREPARING');
  const delivered = await call('/kitchen/api/orders/' + id(5) + '/status', {
    method: 'POST',
    headers: { ...admin, 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'COMPLETED' }),
  });
  assert.equal(delivered.status, 200);
  assert.deepEqual(await activeOrders(), []);

  // Remote receipt queue: admin only, same origin, completed paid orders, no duplicate claims.
  const printPath='/kitchen/api/print/';
  const claimPath='/kitchen/device/print/claim';
  const post=(path,head)=>call(path,{method:'POST',headers:head});
  assert.equal((await post(printPath+id(5),headers)).status,401);
  assert.equal((await post(printPath+id(5),admin)).status,403);
  const dashboard={...admin,Origin:base};
  assert.equal((await post(printPath+id(2),dashboard)).status,404);
  assert.equal((await post(printPath+id(3),dashboard)).status,404);
  assert.equal((await post(claimPath,admin)).status,401);
  assert.equal((await (await post(printPath+id(4),dashboard)).json()).queued,true);
  assert.equal((await (await post(printPath+id(4),dashboard)).json()).queued,false);
  const claims=await Promise.all([post(claimPath,headers),post(claimPath,headers)]);
  const jobs=(await Promise.all(claims.map(r=>r.json()))).map(x=>x.job).filter(Boolean);
  assert.equal(jobs.length,1);
  assert.equal(jobs[0].order.id,id(4));
  assert.equal(jobs[0].order.items[0].product_name,'Chicken Burger Bundle');
  assert.equal((await (await post(printPath+id(4),dashboard)).json()).queued,false);
  const finish='/kitchen/device/print/'+jobs[0].id+'/sent';
  assert.equal((await post(finish,admin)).status,401);
  assert.equal((await (await post(finish,headers)).json()).recorded,true);
  assert.equal((await (await post(finish,headers)).json()).recorded,false);
  assert.equal((await (await post(printPath+id(4),dashboard)).json()).queued,true);
  db.prepare("UPDATE kitchen_print_requests SET requested_at='2000-01-01' WHERE order_key=?").run(id(4));
  assert.equal((await (await post(claimPath,headers)).json()).job,null);
  assert.equal((await (await post(printPath+'test',dashboard)).json()).queued,true);
  const testJob=(await (await post(claimPath,headers)).json()).job;
  assert.equal(testJob.test,true); assert.equal(testJob.order,null);
  assert.equal((await (await post('/kitchen/device/print/'+testJob.id+'/check_paper',headers)).json()).recorded,true);
  console.log('Dashboard print queue, credentials, duplicate claims, expired requests, completed orders and test request passed');

  await generateCode();
  assert.equal((await call(feed, { headers })).status, 401);
  console.log('Kitchen phone pairing, paid order filtering, order choices, permissions and preparing checks passed');
})().catch(error => { console.error(error); process.exitCode = 1; });
