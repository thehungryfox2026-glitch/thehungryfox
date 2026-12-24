const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {readCatalogue,generate,escapeHTML}=require('../scripts/generate-seo-menu.cjs');
const root=path.join(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const index=read('index.html');
const menu=read('menu.html');

test('search-readable menu is in sync with the ordering catalogue',()=>{
  const categories=readCatalogue(index);
  const items=categories.flatMap(c=>c.items);
  assert.equal(menu,generate(index),'Run node scripts/generate-seo-menu.cjs to refresh the readable menu');
  assert.equal(new Set(items.map(x=>x.id)).size,items.length);
  for(const item of items) {
    assert.ok(menu.includes('data-product-id="'+escapeHTML(item.id)+'"'),item.id);
    assert.ok(menu.includes('<h3>'+escapeHTML(item.name)+'</h3>'),item.name);
  }
  const jsonLD=JSON.parse(menu.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.equal(jsonLD['@type'],'Menu');
  const marked=jsonLD.hasMenuSection.flatMap(x=>x.hasMenuItem);
  assert.deepEqual(marked.map(x=>[x.name,x.description,x.offers.price]),items.map(x=>[x.name,x.description,x.price.toFixed(2)]));
  assert.ok(!/<form\b|<button\b|fetch\(|checkout\.stripe|workers\.dev/i.test(menu),'Readable menu must not perform transactions');
});
test('restaurant schema matches displayed approved kitchen hours and links to readable menu',()=>{
  const json=JSON.parse(index.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])[0];
  assert.equal(json['@type'],'Restaurant');
  assert.equal(json.name,'The Hungry Fox');
  assert.equal(json.hasMenu,'https://thehungryfox.co.uk/menu.html');
  assert.equal(json.openingHoursSpecification.opens,'10:00');
  assert.equal(json.openingHoursSpecification.closes,'22:30');
  assert.ok(!json.address.streetAddress);
  assert.ok(!json.aggregateRating);
  assert.ok(index.includes('Open Daily: 10:00 – 22:30'));
  assert.ok(index.includes('10:00 AM – 10:30 PM'));
  assert.ok(index.includes('href="/menu.html"'));
});
test('sitemap links contact page and readable menu, and crawler policy allows search',()=>{
  const sitemap=read('sitemap.xml'),robots=read('robots.txt');
  for (const target of ['/','/updates.html','/privacy.html','/terms.html','/contact.html','/menu.html']){
    assert.ok(sitemap.includes('<loc>https://thehungryfox.co.uk'+target+'</loc>'),target);
  }
  assert.match(robots,/User-agent: \*\nAllow: \//);
  assert.match(robots,/User-agent: GPTBot\nDisallow: \//);
  assert.match(robots,/User-agent: ClaudeBot\nDisallow: \//);
  assert.match(robots,/User-agent: Google-Extended\nAllow: \//);
  assert.match(robots,/Content-Signal: search=yes, ai-input=yes, ai-train=no/);
  assert.match(robots,/Sitemap: https:\/\/thehungryfox\.co\.uk\/sitemap\.xml/);
});
