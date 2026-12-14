const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { chromium } = require('playwright');

const initial = fs.readFileSync(path.join(__dirname, '../worker.js'), 'utf8').split('\n', 1)[0];
assert(initial.startsWith('const KITCHEN_HTML='));
const html = JSON.parse(initial.slice('const KITCHEN_HTML='.length, -1));
const assets = path.join(__dirname, 'assets');
const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'fox-receipt-'));
const order = {
  id: 'test-only', order_reference: 'TEST-', kitchen_status: 'TEST ONLY',
  created_at: '2026-12-13 20:10:00', customer_name: 'Sample Customer',
  customer_phone: '07700 900123', delivery_address: '12 Example Road, Grays',
  postcode: 'RM17 0XX', notes: 'Print test only. No payment taken.',
  total_pence: 1758, delivery_pence: 0,
  items: [{
    product_name: 'Crispy Chicken Burger Bundle', quantity: 2, unit_price_pence: 879,
    options: '@offer 20 1099\nWings or Tenders: 3 Wings — £0.00 included\n'
      + 'Fries Seasoning: Cajun Dust — £0.00 included\nDip 1: Garlic Mayo — £0.00 included\n'
      + 'Drink 1: Tango Apple — £0.00 included',
  }],
};

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox'],
  });
  try {
    const page = await browser.newPage({viewport:{width:500,height:1200},deviceScaleFactor:2});
    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.href === 'https://receipt.test/') return route.fulfill({contentType:'text/html',body:html});
      if (url.href === 'https://receipt.test/kitchen/api/orders') return route.fulfill({json:{orders:[order]}});
      return route.abort();
    });
    await page.goto('https://receipt.test/');
    const receipt = page.locator('.order');
    await receipt.waitFor({state:'attached'});
    await page.emulateMedia({media:'print'});
    const metrics = await receipt.evaluate(async node => {
      node.classList.add('print-target');
      await Promise.all([...node.querySelectorAll('img')].map(img => img.decode()));
      const heading = node.querySelector('h2');
      const proof = document.createElement('span');
      proof.textContent = '0000000000';
      proof.style.visibility = 'hidden';
      heading.append(proof);
      const row = proof.getBoundingClientRect();
      const bounds = node.getBoundingClientRect();
      return {x:row.left-bounds.left, y:row.top-bounds.top, h:row.height,
        width:bounds.width, font:parseFloat(getComputedStyle(heading).fontSize)};
    });
    assert.equal(await receipt.locator('.receipt-item-name').evaluate(n=>getComputedStyle(n).fontWeight), '700');
    assert.equal(await receipt.locator('.receipt-option-value').first().evaluate(n=>getComputedStyle(n).fontWeight), '700');
    assert.equal(await receipt.locator('.options span').first().evaluate(n=>getComputedStyle(n).fontWeight), '400');
    assert.equal((await receipt.locator('.receipt-total strong').innerText()).trim(), '£17.58');
    assert.equal((await receipt.locator('.receipt-footer').innerText()).trim(), 'Leave us a Google review!');
    await receipt.screenshot({path:path.join(scratch,'receipt.png')});
    const logo = html.match(/class="brand-logo" src="data:image\/png;base64,([A-Za-z0-9+/=]+)"/);
    assert(logo, 'Kitchen logo must be embedded');
    fs.mkdirSync(assets, {recursive:true});
    fs.writeFileSync(path.join(assets,'fox.png'),Buffer.from(logo[1],'base64'));
    execFileSync('python3', [path.join(__dirname,'pack-test-receipt.py'),path.join(scratch,'receipt.png'),path.join(assets,'receipt.bin'),JSON.stringify(metrics)], {stdio:'inherit'});
  } finally {
    await browser.close();
    fs.rmSync(scratch,{recursive:true,force:true});
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
