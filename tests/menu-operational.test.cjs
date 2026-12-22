// Operational menu invariants: run with node --test tests/*.test.cjs
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const worker=fs.readFileSync(path.join(__dirname,'../worker.js'),'utf8');
function constant(name){
 const match=html.match(new RegExp('const '+name+' = ([\\s\\S]*?);'));
 assert.ok(match,'Missing menu constant: '+name);
 return Function('return ('+match[1]+')')();
}
const catalogText=html.slice(html.indexOf('const HUNGRY_FOX_PRODUCTS = [')+'const HUNGRY_FOX_PRODUCTS = '.length);
const products=Function('const HUNGRY_FOX_PRODUCTS = '+catalogText.slice(0,catalogText.indexOf('const DESSERT_OPTIONS'))+';return HUNGRY_FOX_PRODUCTS')().map(p=>({id:p.Product_ID,name:p.Product_Name,category:p.Category,price:p.Price}));
test('every visible menu product appears once and matches checkout pricing',()=>{
 const categories=constant('CATEGORY_ORDER');
 const order=constant('MENU_ITEM_ORDER');
 const serverMenu=JSON.parse(worker.match(/^const MENU=(\{.+\});$/m)[1]);
 const visibleIds=categories.flatMap(category=>order[category]);
 const catalog=new Map(products.map(p=>[p.id,p]));
 assert.equal(new Set(categories).size,categories.length);
 assert.equal(categories.length,10);
 assert.equal(visibleIds.length,116);
 assert.deepEqual(new Set(visibleIds),new Set(products.map(item=>item.id)));
 assert.equal(new Set(visibleIds).size,visibleIds.length);
 assert.equal(catalog.size,products.length);
 for(const id of visibleIds){
  const item=catalog.get(id);
  assert.ok(item,id+' missing from catalog');
  assert.ok(Number.isFinite(item.price)&&item.price>=0,id+' invalid price');
  assert.deepEqual(serverMenu[id],[item.name,item.price],id+' checkout mismatch');
 }
});
test('all thirteen chicken flavours are present in Uber order',()=>{
 assert.deepEqual(constant('CHICKEN_FLAVOURS'),['Plain','Garlic Parmesan (Classic)','Sticky BBQ (Classic)','Peri Peri (Mild)','Buffalo (Mild)','Honey Sriracha (Mild)','Smoky Cajun (Mild)','Spicy Algerian (Mild)','Mango Habanero (Hot)','Volcano (Hot)','Spicy BBQ (Hot)','Peri Peri (Hot)','Naga Sauce (Extra Hot)']);
});
test('kids drink choices do not contain generic Fruit Shoot or fizzy drinks',()=>{
 const drinks=constant('KIDS_DRINKS');
 assert.ok(drinks.length>=3);
 for(const drink of drinks){
  const name=typeof drink==='string'?drink:drink.name;
  assert.ok(/water|orange fruit shoot|blackcurrant fruit shoot/i.test(name),'Unexpected kids drink: '+name);
 }
});
test('delivery-only menu has no collection fulfillment option',()=>{
 assert.ok(/delivery/i.test(html));
 assert.ok(!/['"]Collection['"]\s*[,\]]/i.test(html),'Collection appears as a selectable option');
});
test('checkout continues to validate prices on server and use UK timezone',()=>{
 assert.ok(worker.includes('function serverOptionPricePence'));
 assert.ok(worker.includes("timeZone:'Europe/London'"));
});

test('drizzle matches Uber order, excluding Peri Peri Hot, and retired Hot Hot is absent',()=>{
 assert.deepEqual(constant('DRIZZLE_OPTIONS'),['No Drizzle','Garlic Parmesan (Classic)','Sticky BBQ (Classic)','Peri Peri (Mild)','Honey Sriracha (Mild)','Smoky Cajun (Mild)','Buffalo (Mild)','Spicy Algerian (Mild)','Mango Habanero (Hot)','Spicy BBQ (Hot)','Volcano (Hot)','Naga Sauce (Extra Hot)']);
 assert.ok(!/Hot Hot/i.test(html));
});
test('all sheekh kebab options and descriptions include mixed kebab',()=>{
 assert.deepEqual(constant('SHEEKH_KEBAB_OPTIONS'),['Chicken Sheekh Kebab','Meat Sheekh Kebab','Mixed Sheekh Kebab']);
 for(const id of ['BWL001','BWL004','WRP003']){
  assert.match(html.match(new RegExp('"Product_ID": "'+id+'"[\\s\\S]*?"Description": "([^"]+)"'))[1],/mixed Sheekh kebab/i);
 }
});
test('retired chocolate fudge mochi is not sold or offered as an add-on',()=>{
 const serverMenu=JSON.parse(worker.match(/^const MENU=(\{.+\});$/m)[1]);
 assert.ok(!products.some(item=>/mochi/i.test(item.name)));
 assert.ok(!Object.values(serverMenu).some(([name])=>/mochi/i.test(name)));
});


test('Chocolate Fudge Brownie is a standalone dessert and a checkout-priced dessert option',()=>{
 const product=products.find(item=>item.id==='DES010');
 assert.deepEqual(product,{id:'DES010',name:"Ben & Jerry's Chocolate Fudge Brownie (465ml)",category:'Desserts',price:6.49});
 assert.ok(constant('MENU_ITEM_ORDER')['🍰 Desserts'].includes('DES010'));
 const menu=JSON.parse(worker.match(/^const MENU=(\{.+\});$/m)[1]);
 assert.deepEqual(menu.DES010,[product.name,product.price]);
 assert.ok(html.includes(".filter(product => product.Category === 'Desserts')"));
});
