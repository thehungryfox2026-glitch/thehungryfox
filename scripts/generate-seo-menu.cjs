// Generate a plain HTML menu from the very same public catalogue and ordering
// arrays that the buying page uses. No APIs, dependencies or live transactions.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const ROOT = path.join(__dirname, '..');
const SITE = 'https://thehungryfox.co.uk';
function declaration(html, name, opening, closing) {
  const start = html.indexOf('const ' + name + ' = ' + opening);
  assert.notEqual(start, -1, 'Missing catalogue declaration: ' + name);
  const valueStart = start + ('const ' + name + ' = ').length;
  const end = html.indexOf(closing + ';', valueStart);
  assert.notEqual(end, -1, 'Incomplete catalogue declaration: ' + name);
  return JSON.parse(html.slice(valueStart, end + 1));
}
function readCatalogue(html) {
  const products = declaration(html, 'HUNGRY_FOX_PRODUCTS', '[', ']');
  const categories = declaration(html, 'CATEGORY_ORDER', '[', ']');
  const order = declaration(html, 'MENU_ITEM_ORDER', '{', '}');
  const byId = new Map(products.map(p => [p.Product_ID, p]));
  assert.equal(byId.size, products.length, 'Duplicate catalogue ID');
  assert.equal(new Set(categories).size, categories.length, 'Duplicate category');
  const ids = categories.flatMap(category => {
    assert.ok(Array.isArray(order[category]), 'Missing category order: '+category);
    return order[category];
  });
  assert.equal(new Set(ids).size, ids.length, 'Duplicate displayed item');
  assert.deepEqual(new Set(ids), new Set(byId.keys()), 'Displayed catalogue differs from source');
  return categories.map((name, i) => ({
    name, section: 'cat-' + i,
    items: order[name].map(id => {
      const p = byId.get(id);
      assert.ok(typeof p.Product_Name === 'string' && p.Product_Name.trim(), 'Missing name: '+id);
      assert.ok(Number.isFinite(p.Price) && p.Price >= 0, 'Invalid price: '+id);
      assert.ok(typeof p.Description === 'string', 'Missing description: '+id);
      return {id, name:p.Product_Name, price:p.Price, description:p.Description};
    })
  }));
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function generate(html) {
  const categories = readCatalogue(html);
  const jsonLD = {
    '@context': 'https://schema.org', '@type': 'Menu', '@id': SITE+'/menu.html#menu',
    name: 'The Hungry Fox menu', url: SITE+'/menu.html', inLanguage: 'en-GB',
    hasMenuSection: categories.map(cat => ({
      '@type':'MenuSection', name:cat.name,
      hasMenuItem:cat.items.map(item => ({
        '@type':'MenuItem', name:item.name, description:item.description,
        offers:{'@type':'Offer',price:item.price.toFixed(2),priceCurrency:'GBP',url:SITE+'/#'+cat.section}
      }))
    }))
  };
  const e=escapeHTML;
  const nav=categories.map(cat=>`<a href="#${cat.section}">${e(cat.name)}</a>`).join('\n');
  const sections=categories.map(cat=>`<section id="${cat.section}" aria-labelledby="${cat.section}-heading">
<h2 id="${cat.section}-heading">${e(cat.name)}</h2>
<div class="items">
${cat.items.map(item=>`<article data-product-id="${e(item.id)}"><div class="item-heading"><h3>${e(item.name)}</h3><span class="price">£${item.price.toFixed(2)}</span></div><p>${e(item.description)}</p></article>`).join('\n')}
</div>
<a class="order-link" href="/#${cat.section}">Order from this category</a>
</section>`).join('\n');
  return `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Halal Chicken, Doner &amp; Loaded Fries Menu | The Hungry Fox, Grays</title>
<meta name="description" content="Browse The Hungry Fox menu in Grays and Thurrock: baked and fried chicken, wings, tenders, burgers, doner, loaded fries and family sharing meals. Delivery only.">
<link rel="canonical" href="${SITE}/menu.html">
<link rel="icon" href="/hungry-fox-logo-dark.png">
<script type="application/ld+json">${JSON.stringify(jsonLD).replace(/</g, '\\u003c')}</script>
<style>
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:1rem}body{margin:0;background:#0b1326;color:#f8fafc;font:1rem/1.6 system-ui,sans-serif}a{color:#fdba74}header,footer{background:#060e20;padding:18px 20px}header nav,main,footer div{max-width:1020px;margin:auto}header nav{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap}.brand{display:flex;align-items:center;gap:12px;color:white;font-weight:800;text-decoration:none}.brand img{object-fit:contain}main{padding:32px 20px 56px}h1{font-size:clamp(2rem,6vw,3.3rem);line-height:1.12;margin:12px 0}h2{font-size:1.5rem;border-bottom:1px solid #334155;padding-bottom:10px}h3{font-size:1rem;line-height:1.35;margin:0}p{color:#cbd5e1;margin:8px 0}.eyebrow{color:#fdba74;font-size:.8rem;font-weight:800;letter-spacing:.08em}.button{display:inline-block;background:#fb923c;color:#0b1326;padding:10px 18px;border-radius:9px;font-weight:800;text-decoration:none}.category-links{display:flex;flex-wrap:wrap;gap:8px;margin:24px 0}.category-links a{border:1px solid #475569;border-radius:30px;padding:6px 12px;text-decoration:none;font-size:.88rem}section{margin:30px 0}.items{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.items article{background:#131b2e;border:1px solid #334155;border-radius:12px;padding:16px}.item-heading{display:flex;justify-content:space-between;align-items:baseline;gap:12px}.price{font-size:.95rem;color:#fdba74;font-weight:800;white-space:nowrap}.items article p{font-size:.9rem}.order-link{display:inline-block;margin-top:14px;font-weight:700}.note{border:1px solid #334155;padding:14px;border-radius:12px}a:focus-visible{outline:3px solid white;outline-offset:4px}@media(max-width:620px){.items{grid-template-columns:1fr}main{padding:24px 16px 40px}}
</style>
</head>
<body>
<header><nav><a class="brand" href="/"><img src="/hungry-fox-logo-cream.webp" width="48" height="48" alt="">THE HUNGRY FOX</a><a class="button" href="/">Order online</a></nav></header>
<main>
<p class="eyebrow">DELIVERY ONLY · GRAYS &amp; THURROCK</p>
<h1>The Hungry Fox Menu</h1>
<p>Browse our halal baked and fried chicken, wings, tenders, burgers, doner, loaded fries, family meals and more.</p>
<p>Open daily 10:00–22:30. Delivery availability and charges depend on your postcode. A £4 small-order charge applies to food orders below £15.</p>
<p class="note">Prices shown are our base menu prices. Customisations may cost extra. Check the live ordering page for availability, offers, final prices and allergen information. <a href="/#allergen-section">View allergen information</a>.</p>
<a class="button" href="/#delivery-checker">Check your delivery postcode</a>
<nav class="category-links" aria-label="Menu categories">
${nav}
</nav>
${sections}
<a class="button" href="/">Order directly from The Hungry Fox</a>
</main>
<footer><div>The Hungry Fox · <a href="/">Order online</a> · <a href="/updates.html">Fox Updates</a> · <a href="/contact.html">Contact us</a> · <a href="/privacy.html">Privacy Policy</a> · <a href="/terms.html">Terms &amp; Conditions</a></div></footer>
</body>
</html>
`;
}
if (require.main === module) {
  const output=generate(fs.readFileSync(path.join(ROOT,'index.html'),'utf8'));
  const target=path.join(ROOT,'menu.html');
  if(process.argv.includes('--check')){
    assert.equal(fs.readFileSync(target,'utf8'),output,'menu.html is stale: run node scripts/generate-seo-menu.cjs');
    console.log('Static menu is current.');
  } else {
    fs.writeFileSync(target,output);
    console.log('Generated menu.html from the live ordering catalogue.');
  }
}
module.exports={readCatalogue,generate,escapeHTML};
