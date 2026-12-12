// Run with: node --test tests/checkout-menu.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const index = fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const worker = fs.readFileSync(path.join(__dirname,'../worker.js'),'utf8');
const menuMatch = worker.match(/const MENU=([\s\S]*?);/);
assert.ok(menuMatch,'Backend MENU must exist');
const MENU = Function('return '+menuMatch[1])();
const catalogText = index.slice(index.indexOf('const HUNGRY_FOX_PRODUCTS = [') + 'const HUNGRY_FOX_PRODUCTS = '.length);
const catalog = Function('const HUNGRY_FOX_PRODUCTS = '+catalogText.slice(0,catalogText.indexOf('const DESSERT_OPTIONS'))+';return HUNGRY_FOX_PRODUCTS')();
const products = catalog.map(p=>[null,p.Product_ID,p.Product_Name,p.Category,String(p.Price)]);
const priceFunction = worker.slice(worker.indexOf('const CUSTOM_MENU_OPTIONS='),worker.indexOf('function hungryFoxOrderingOpen'));
assert.ok(priceFunction.includes('function serverOptionPricePence'));
const serverOptionPricePence = Function('MENU',priceFunction+';return serverOptionPricePence')(MENU);
function array(name){
 const match=index.match(new RegExp('const '+name+' = ([\\s\\S]*?);'));
 assert.ok(match,name+' missing');
 return Function('return '+match[1])();
}
test('all menu products exist with exactly matching names and prices',()=>{
 assert.ok(products.length >= 100, 'unexpected loss of customer-facing menu products');
 assert.equal(Object.keys(MENU).length, products.length, 'unexpected change to backend-only menu entries');
 const seen=new Set();
 for(const [,id,name,,price] of products){
  assert.ok(!seen.has(id),'duplicate '+id);seen.add(id);
  assert.deepEqual(MENU[id],[name,Number(price)],id);
 }
});
for(const [name,label] of [['BREAD_OPTIONS','Bread Choice'],['BUNDLE_SIDES','Bundle Side'],['CANNED_DRINKS','Drink 1'],['BOTTLED_DRINKS','Drink 2']]){
 test(name+' matches server-side option prices',()=>{
  for(const option of array(name)){
   const value=typeof option==='string'?option:option.name;
   const expected=typeof option==='string'?0:Math.round(option.price*100);
   assert.equal(serverOptionPricePence(name==='BOTTLED_DRINKS'?'PLT008':'FEA005',{label,value}),expected,value);
  }
 });
}
test('included and two-drink choices match, with bottles validated separately',()=>{
 for(const {name,price} of array('CANNED_DRINKS')){
  assert.equal(price,name==='Red Bull'?1:0,name);
  for(const label of ['Drink 1','Drink 2']){
   assert.equal(serverOptionPricePence('BDL006',{label,value:name}),Math.round(price*100),name);
   assert.equal(serverOptionPricePence('PLT008',{label,value:name}),null,name);
  }
  assert.equal(serverOptionPricePence('CHK005',{label:'Meal Bottled Drink',value:name}),null,name);
 }
 assert.equal(array('CANNED_DRINKS').length,14);
 assert.equal(serverOptionPricePence('BDL006',{label:'Drink 2',value:'Bottle Coke'}),null);
});
test('dessert default and all actual desserts pass validation',()=>{
 assert.equal(serverOptionPricePence('FEA005',{label:'Dessert',value:'No Dessert'}),0);
 for(const [id,[name,price]] of Object.entries(MENU).filter(([id])=>id.startsWith('DES'))){
  assert.equal(serverOptionPricePence('FEA005',{label:'Dessert',value:name}),Math.round(price*100),id);
 }
 assert.equal(serverOptionPricePence('FEA005',{label:'Dessert',value:'Invalid dessert'}),null);
});
test('meal upgrades and drink add-ons are validated and correctly priced',()=>{
 assert.equal(serverOptionPricePence('CHK001',{label:'Meal Upgrade',value:'Fries & Drink (+£1.99)'}),199);
 assert.equal(serverOptionPricePence('CHK005',{label:'Whole Chicken Meal Upgrade',value:'2 Fries & Bottled Drink (+£6.50)'}),650);
 assert.equal(serverOptionPricePence('DON001',{label:'Optional Add-on',value:'2 x Drink Can (1 x Coke, 1 x Red Bull)'}),298);
 assert.equal(serverOptionPricePence('DON001',{label:'Optional Add-on',value:'2 x Drink Can (1 x Coke)'}),null);
 assert.equal(serverOptionPricePence('DON001',{label:'Optional Add-on',value:'1 x Drink Can (2 x Coke)'}),null);
 assert.equal(serverOptionPricePence('DON001',{label:'Optional Add-on',value:'1 x Invalid item'}),null);
});
test('no coupon-write dependency and ordering time zone is UK',()=>{
 assert.ok(!worker.includes('api.stripe.com/v1/coupons'));
 assert.ok(worker.includes('timeZone:\'Europe/London\''));
 assert.ok(index.includes('timeZone:\'Europe/London\''));
});

test('unknown checkout option labels are rejected rather than silently free',()=>{
 assert.equal(serverOptionPricePence('CHK001',{label:'Invented free upgrade',value:'Extra chicken'}),null);
 assert.equal(serverOptionPricePence('CHK001',{label:'Flavour 1',value:'Plain'}),0);
 assert.equal(serverOptionPricePence('CHK001',{label:'Seasoning 1',value:'Regular Salt'}),0);
 assert.equal(serverOptionPricePence('CHK001',{label:'Meal Bottled Drink',value:'Bottle Coke'}),0);
});


test('halloumi sides have the displayed portions and exclude meat choices',()=>{
 const vegetarian=array('HALLOUMI_SIDES');
 for(const id of ['BWL002','BWL003','BWL004']) {
  for(const value of vegetarian) assert.equal(serverOptionPricePence(id,{label:'Premium Side',value}),0,id+': '+value);
 }
 for(const value of ['Chicken Nuggets (4 Pcs)','Zinger Crisper Strips (3 Pcs)']) {
  for(const id of ['BWL002','BWL003']) assert.equal(serverOptionPricePence(id,{label:'Premium Side',value}),null);
  assert.equal(serverOptionPricePence('BWL004',{label:'Premium Side',value}),0);
 }
 for(const id of ['BWL001','BWL005','PLT008','FEA001','CHK001']){
  assert.equal(serverOptionPricePence(id,{label:'Premium Side',value:vegetarian[0]}),null);
 }
});

test('quarter and half chicken side prices match the options shown',()=>{
 const choices=array('CHICKEN_SIDE_PRICES');
 for(const id of ['FEA001','FEA002'])for(const [value,price] of Object.entries(choices)){
  assert.equal(serverOptionPricePence(id,{label:'Bundle Side',value}),price,id+': '+value);
 }
 for(const id of ['BWL001','BWL004','BWL005'])for(const value of ['Plain Naan','Plain Pitta Bread','Garlic Naan','Peri Peri Pitta Bread']){
  assert.equal(serverOptionPricePence(id,{label:'Bread Choice',value}),0);
 }
});

test('bowls offer seasoning and the mixed kebab platter has one bread choice',()=>{
 const modal=index.slice(index.indexOf('function openCustomModal(product)'),index.indexOf('function renderSelect(',index.indexOf('function openCustomModal(product)')));
 assert.match(modal,/\['BWL001','BWL002','BWL003','BWL004','BWL005'\]\.includes\(id\)\)\s*\{\s*html \+= renderSelect\('Fries Seasoning'/);
 assert.ok(modal.includes('id="sel-bread"'));
 assert.ok(!modal.includes('id="sel-bread_2"'));
});

test('burger and wrap extras are distinct and Spicy Mayo is available as a sauce',()=>{
 assert.equal(serverOptionPricePence('BGR001',{label:'Choose Your Sauce',value:'Spicy Mayo'}),0);
 const fillet={label:'Extra',value:'Extra Chicken Fillet (For Burgers)'};
 const strips={label:'Extra',value:'Extra Crispy Chicken Strips (For Wraps)'};
 assert.equal(serverOptionPricePence('BGR001',fillet),250);
 assert.equal(serverOptionPricePence('BGR001',strips),null);
 assert.equal(serverOptionPricePence('WRP001',strips),220);
 assert.equal(serverOptionPricePence('WRP001',fillet),null);
});
