// Run with: node --test tests/checkout-sessions.test.cjs
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const index=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const worker=fs.readFileSync(path.join(__dirname,'../worker.js'),'utf8');
const menuCode=worker.slice(worker.indexOf('const MENU='),worker.indexOf('};',worker.indexOf('const MENU='))+2);
const MENU=Function(menuCode+';return MENU')();
const validator=worker.slice(worker.indexOf('const CUSTOM_MENU_OPTIONS='),worker.indexOf('function hungryFoxOrderingOpen'));
const checkout=worker.slice(worker.indexOf('async function create(req,env,o)'),worker.indexOf('async function verify(raw,sig,secret)'));
const catalogText=index.slice(index.indexOf('const HUNGRY_FOX_PRODUCTS = [')+'const HUNGRY_FOX_PRODUCTS = '.length);
const ids=Function('const HUNGRY_FOX_PRODUCTS = '+catalogText.slice(0,catalogText.indexOf('const DESSERT_OPTIONS'))+';return HUNGRY_FOX_PRODUCTS')().map(p=>p.Product_ID);
const calls=[];
const create=Function('out','quote','hungryFoxOrderingOpen','fetch','splitReceiptOptions','URLSearchParams',
  menuCode+';'+validator+';'+checkout+';return create;')(
  (data,status)=>({data,status}),
  async()=>({available:true,zone:'Grays',totalDeliveryAndSurcharge:0}),
  ()=>true,
  async(url,init)=>{calls.push({url,form:init.body});return{ok:true,json:async()=>({id:'mock_session',url:'https://checkout.stripe.com/mock'})};},
  value=>value?[value]:[],
  URLSearchParams
);
const mealItems=new Set(['WRP004','WRP005']);
function basketOptions(id,variant){
 if(id==='SAL001')return {options:[{label:'Choose Your Sauce',value:['No Sauce','Garlic Mayo','Hot Chilli'][variant]}],extra:0};
 if(id==='BDL009') return {options:[
  {label:'Doner Meat 1',value:'Chicken Doner'},{label:'Doner Meat 2',value:'Chicken Doner'},
  {label:'Doner Spice 1',value:'Mild'},{label:'Doner Spice 2',value:'Hot Naga'},
  {label:'Chicken Portion 1',value:'4 Baked Wings'},{label:'Chicken Portion 2',value:'3 Fried Chicken Tenders'},
  {label:'Seasoning 1',value:'Regular Salt'},{label:'Seasoning 2',value:'Cajun Dust'},
  {label:'Dip 1',value:'Garlic Mayo'},{label:'Dip 2',value:'Garlic Mayo'},
  {label:'Drink 1',value:'Coke'},{label:'Drink 2',value:'Red Bull'}
 ],extra:150};
 if(['KEB001','KEB002'].includes(id))return {options:[{label:'Sheekh Kebab Type',value:'Mixed Sheekh Kebab'},{label:'Dip 1',value:'Garlic Mayo'}],extra:0};

 if(['FEA014','FEA015'].includes(id))return {options:[
  {label:'Choose Your Sauce',value:'Burger Sauce'},
  {label:'Salad Inside',value:variant===1?'No Salad':'With Salad Inside'},
  {label:'Wings or Tenders',value:variant===0?'2 Chicken Tenders':'3 Fried Wings'},
  {label:'Fries Seasoning',value:'Regular Salt'},
  {label:'Dip 1',value:'Garlic Mayo'},
  {label:'Drink 1',value:'Coke'}
 ],extra:0};
 if(['FRS010','FRS011','FRS012'].includes(id)){
  const options=[{label:'Fries Seasoning',value:'Regular Salt'}];
  if(id==='FRS012')return {options,extra:0};
  if(variant!==1)options.push({label:'Loaded Extra',value:'Cheese Sauce'});
  if(variant!==0)options.push({label:'Loaded Extra',value:'2 Chicken Tenders'});
  return {options,extra:variant===0?100:variant===1?200:300};
 }
 if(['BDL002','BDL004','BDL005','BDL006','BND004','PLT002'].includes(id)){
  const options=[{label:'Seasoning 1',value:'Regular Salt'},{label:'Seasoning 2',value:'Cajun Dust'}];
  if(['BDL002','BDL004','BDL005'].includes(id))options.unshift({label:'Flavour 1',value:'Plain'},{label:'Flavour 2',value:'Sticky BBQ (Classic)'});
  if(variant===2)options.push({label:'Drink 1',value:['BDL002','BDL004','PLT002'].includes(id)?'Bottle Coke':'Red Bull'});
  return {options,extra:variant===2&&['BDL005','BDL006','BND004'].includes(id)?150:50};
 }
 if(id==='BWL004')return {options:[
  {label:'Sheekh Kebab Type',value:'Mixed Sheekh Kebab'},{label:'Doner Type',value:'Mixed Doner'},{label:'Doner Spice',value:'NAGA'},{label:'Bread Choice',value:'Plain Naan'},{label:'Seasoning 1',value:'No Seasoning'},
  {label:'Premium Side',value:'Vegetable Samosa (3 Pcs)'},{label:'Premium Side',value:'Vegetable Samosa (3 Pcs)'},
  {label:'Dip 1',value:'Garlic Mayo'},{label:'Dip 2',value:'Hot Chilli'}
 ],extra:0};
 if(['FEA001','FEA002','FEA005'].includes(id))return {options:[{label:'Meal Side 1',value:'Wedges'},{label:'Meal Side 1 Seasoning',value:'Regular Salt'}],extra:49};
 if(id==='FEA003')return {options:[{label:'Snack Choice',value:'Vegetable Medium Singara (6 Pcs)'},{label:'Bread Choice',value:'Plain Naan'}],extra:119};
 if(['FRS001','FRS002','FRS005','FEA009','FEA010','FEA011','BDL008','BWL001','BWL002','BWL003','BWL005'].includes(id)){
  const options=[{label:'Seasoning 1',value:'Chipotle Chilli Salt'}];
  if(['BDL008','BWL001','BWL005'].includes(id))options.unshift({label:'Meal Side 1',value:'Fries'});
  if(id==='BWL001')options.unshift({label:'Sheekh Kebab Type',value:'Mixed Sheekh Kebab'});
  if(id==='BWL005')options.unshift({label:'Doner Type',value:'Mixed Doner'},{label:'Doner Spice',value:'MILD'});
  return {options,extra:50};
 }
 if(['DON001','DON002','DON003'].includes(id))return {options:[
  {label:'Doner Spice',value:'Mild'},{label:'Doner Add-on',value:'Peri Peri Pitta Bread'},
  {label:'Doner Drink',value:variant===2?'Bottle Coke':variant===1?'Red Bull':'No Drink'}
 ],extra:129+(variant===2?249:variant===1?100:0)};
 if(id==='SD016')return {options:[{label:'Dip 1',value:'Garlic Mayo'}],extra:0};
 if(id==='RIC008')return {options:[{label:'Fried Rice Choice',value:'Egg'}],extra:0};
 if(id==='RIC002')return {options:[{label:'Chicken Portion',value:['Quarter Baked Chicken','6 Baked Wings','Chicken Fillet'][variant]}],extra:0};
 if(id==='BRD010')return {options:[],extra:0};
 if(/^(BGR00[1-4]|WRP00[1-3])$/.test(id)){
  const options=[{label:'Choose Your Sauce',value:'No Sauce'}];
  if(['BGR001','WRP001'].includes(id))options.push({label:'Salad Inside',value:variant===1?'No Salad':'With Salad Inside'});
  if(['BGR003','WRP002'].includes(id))options.unshift({label:'Doner Type',value:'Mixed Doner'});
  if(id==='WRP003')options.push({label:'Sheekh Kebab Type',value:'Chicken Sheekh'});
  return {options,extra:0};
 }
 if(mealItems.has(id)){
  return variant===1
   ? {options:[{label:'Meal Upgrade',value:'Fries & Drink (+£1.99)'},{label:'Meal Drink',value:'Coke'},{label:'Meal Fries Seasoning',value:'Regular Salt'}],extra:199}
   : {options:[],extra:0};
 }
 if(['PLT001','PLT003','PLT009','PLT010','PLT008'].includes(id)){
  const labels=['PLT010','PLT008'].includes(id)?['Chicken 1 Flavour','Chicken 2 Flavour']:['Flavour 1','Flavour 2'];
  const options=[{label:labels[0],value:'Plain'},{label:labels[1],value:'Peri Peri (Hot)'}];
  if(id==='PLT008')options.push({label:'Wings Flavour 1',value:'Plain'},{label:'Wings Flavour 2',value:'Naga Sauce (Extra Hot)'});
  return {options,extra:0};
 }
 if(variant===1)return {options:[{label:'Bread Choice',value:'Peri Peri Pitta Bread'}],extra:['BWL001','BWL004','BWL005'].includes(id)?0:49};
 if(variant===2){
  if(['PLT002','PLT008','BDL001','BDL002','BDL003','BDL004'].includes(id)){
   return {options:[{label:'Drink 1',value:'Bottle Coke'}],extra:0};
  }
  return {options:[{label:'Drink 1',value:'Red Bull'}],extra:100};
 }
 return {options:[],extra:0};
}
async function checkoutBasket(items){
 const req={json:async()=>({customer:{name:'Test',phone:'07000000000',email:'test@example.com',postcode:'RM17 6QJ',address:'Test address'},items}),headers:{get:()=>null}};
 const result=await create(req,{STRIPE_SECRET_KEY:'mock'},{});
 return {result,form:calls.at(-1)?.form};
}
test('all menu products can create a mocked Stripe checkout session',async()=>{
 assert.deepEqual(new Set(ids),new Set(Object.keys(MENU)));
 for(const id of ids){
  const {result}=await checkoutBasket([{productId:id,quantity:1,options:basketOptions(id,0).options}]);
  assert.equal(result.status,200,id+': '+JSON.stringify(result.data));
 }
});
test('1000 varied baskets reach mocked Stripe with exact discounted totals',async()=>{
 for(let i=0;i<1000;i++){
  const id=ids[i%ids.length],quantity=1+i%4;
  const {options,extra}=basketOptions(id,i%3);
  const {result,form}=await checkoutBasket([{productId:id,quantity,options}]);
  assert.equal(result.status,200,id+': '+JSON.stringify(result.data));
  const unit=Math.round(MENU[id][1]*100)+extra;
  const subtotal=unit*quantity,percent=subtotal>=3000?25:subtotal>=2000?20:0;
  const expected=subtotal-Math.round(subtotal*percent/100);
  let total=0;
  for(const [key,value] of form.entries()){
   const match=key.match(/^line_items\[(\d+)\]\[price_data\]\[unit_amount\]$/);
   if(match)total+=Number(value)*Number(form.get('line_items['+match[1]+'][quantity]'));
  }
  assert.equal(total,expected,id+' '+i);
 }
});
test('invalid paid options fail before Stripe is contacted',async()=>{
 const before=calls.length;
 const {result}=await checkoutBasket([{productId:'DON001',quantity:1,options:[{label:'Optional Add-on',value:'2 x Drink Can (1 x Coke)'}]}]);
 assert.equal(result.status,400);
 assert.equal(calls.length,before);
});

test('the chicken rice bowl uses a single £8.49 item at checkout',async()=>{
 for(const productId of ['RIC002']){
  const {result,form}=await checkoutBasket([{productId,quantity:1,options:[{label:'Chicken Portion',value:'Chicken Fillet'}]}]);
  assert.equal(result.status,200,productId);
  assert.equal(form.get('line_items[0][price_data][unit_amount]'),'849');
  assert.equal(form.get('line_items[0][quantity]'),'1');
 }
});

test('retired Volcano Burger and Wrap are rejected before Stripe is contacted',async()=>{
 const before=calls.length;
 for(const productId of ['BGR006','WRP006']){
  const {result}=await checkoutBasket([{productId,quantity:1,options:[]}]);
  assert.equal(result.status,400,productId);
  assert.equal(calls.length,before);
 }
});

test('rice bowl and mac and cheese meal upgrades preserve options and prices',async()=>{
 const drink={label:'Meal Drink',value:'Coke'};
 const upgrade={label:'Meal Upgrade',value:'Fries & Drink (+£1.99)'};
 const rice=await checkoutBasket([{productId:'RIC002',quantity:1,options:[
  {label:'Chicken Portion',value:'6 Baked Wings'},upgrade,{label:'Meal Fries Seasoning',value:'Regular Salt'},drink
 ]}]);
 assert.equal(rice.result.status,200);
 assert.equal(rice.form.get('line_items[0][price_data][unit_amount]'),'1048');
 const bites=await checkoutBasket([{productId:'SD012',quantity:1,options:[
  {label:'Dip 1',value:'Plain Mayo'},upgrade,{label:'Meal Fries Seasoning',value:'Regular Salt'},drink
 ]}]);
 assert.equal(bites.result.status,200);
 assert.equal(bites.form.get('line_items[0][price_data][unit_amount]'),'798');
});

test('required or nested options cannot be omitted, and repeat platter sides work',async()=>{
 const standard={label:'Meal Upgrade',value:'Fries & Drink (+£1.99)'};
 const whole={label:'Whole Chicken Meal Upgrade',value:'2 Fries & Bottled Drink (+£6.50)'};
 const bottled={label:'Meal Bottled Drink',value:'Bottle Coke'};
 const season1={label:'Fries 1 Seasoning',value:'Cajun Dust'};
 const season2={label:'Fries 2 Seasoning',value:'Cajun Dust'};
 const {result,form}=await checkoutBasket([{productId:'CHK005',quantity:1,options:[whole,bottled,season1,season2]}]);
 assert.equal(result.status,200);
 assert.equal(form.get('line_items[0][price_data][unit_amount]'),'1999');
 const riceUpgrade=await checkoutBasket([{productId:'RIC008',quantity:1,options:[
  {label:'Fried Rice Choice',value:'Prawn'},standard,{label:'Meal Fries Seasoning',value:'Peri Peri'},{label:'Meal Drink',value:'Red Bull'}
 ]}]);
 assert.equal(riceUpgrade.result.status,200,JSON.stringify(riceUpgrade.result.data));
 assert.equal(riceUpgrade.form.get('line_items[0][price_data][unit_amount]'),'947');
 const before=calls.length;
 for(const [productId,options] of [
  ['RIC008',[]],['RIC008',[{label:'Fried Rice Choice',value:'Egg'},{label:'Fried Rice Choice',value:'Naga'}]],
  ['RIC001',[standard]],['CHK005',[whole,bottled,season1]],['WRP003',[{label:'Choose Your Sauce',value:'No Sauce'}]],
  ['BWL004',basketOptions('BWL004',0).options.slice(1)],
  ['FEA005',[]],['FEA003',[]],
  ['FEA005',[{label:'Meal Side 1',value:'Fries'}]],
  ['DON001',[{label:'Doner Spice',value:'Mild'},{label:'Doner Drink',value:'Red Bull'}]],
  ['BWL004',basketOptions('BWL004',0).options.map(o=>o.label==='Dip 2'?{...o,value:'Garlic Mayo'}:o)]
 ]){
  assert.equal((await checkoutBasket([{productId,quantity:1,options}])).result.status,400,productId);
 }
 assert.equal(calls.length,before);
});

test('bundle wings directly specify cooking type on the kitchen receipt at no extra charge',async()=>{
 for(const productId of ['FEA014','FEA015']){
  for(const [variant,type] of [[1,'Fried'],[2,'Fried']]){
   const options=basketOptions(productId,variant).options;
   const {result,form}=await checkoutBasket([{productId,quantity:1,options}]);
   assert.equal(result.status,200,productId);
   assert.equal(Number(form.get('line_items[0][price_data][unit_amount]')),Math.round(MENU[productId][1]*100));
   const receiptOptions=Array.from(form).find(([key])=>key.endsWith('[metadata][receipt_option_00]'))?.[1];
   assert.match(receiptOptions||'',new RegExp('Wings or Tenders: 3 '+type+' Wings — £0[.]00 included'));
  }
  const wings=basketOptions(productId,1).options;
  const tenders=basketOptions(productId,0).options;
  const before=calls.length;
  const legacy=await checkoutBasket([{productId,quantity:1,options:wings.map(option=>option.label==='Wings or Tenders'?{...option,value:'3 Wings'}:option)}]);
  assert.equal((await checkoutBasket([{productId,quantity:1,options:wings.map(option=>option.label==='Wings or Tenders'?{...option,value:'3 Baked Wings'}:option)}])).result.status,400);
  assert.equal(legacy.result.status,400);
  assert.match(legacy.result.data.error,/could not be verified|remove and re-add/);
  const rejected=await checkoutBasket([{productId,quantity:1,options:[...tenders,{label:'Wings Type',value:'Baked'}]}]);
  assert.equal(rejected.result.status,400);
  assert.equal(calls.length,before);
 }
});

test('Strip Burger accepts wrap extras and meal choices, without paid dips', async () => {
 const options = [
  {label:'Choose Your Sauce',value:'No Sauce'},
  {label:'Extra',value:'Extra Crispy Chicken Strips'},
  {label:'Meal Upgrade',value:'Fries & Drink (+£1.99)'},
  {label:'Meal Fries Seasoning',value:'Regular Salt'},
  {label:'Meal Drink',value:'Coke'}
 ];
 const item={productId:'BGR004',quantity:1,options};
 const {result,form}=await checkoutBasket([item]);
 assert.equal(result.status,200);
 assert.equal(form.get('line_items[0][price_data][unit_amount]'),'1218');
 assert.equal((await checkoutBasket([{...item,options:[...options,{label:'Extra Dip 1',value:'Garlic Mayo'}]}])).result.status,400);
 for (const productId of ['BGR005','DES001','DES007']) {
  assert.equal((await checkoutBasket([{productId,quantity:1,options:[]}])).result.status,400);
 }
});

test('doner meat and both party flavours are required, with invalid extras rejected',async()=>{
 for(const productId of ['BGR003','WRP002']){
  const options=basketOptions(productId,0).options;
  assert.equal((await checkoutBasket([{productId,quantity:1,options}])).result.status,200);
  assert.equal((await checkoutBasket([{productId,quantity:1,options:options.filter(o=>o.label!=='Doner Type')}])).result.status,400);
  assert.equal((await checkoutBasket([{productId,quantity:1,options:[...options,{label:'Extra',value:'Extra Cheese Slice'}]}])).result.status,400);
 }
 for(const productId of ['BDL002','BDL004']){
  const options=basketOptions(productId,0).options;
  assert.equal((await checkoutBasket([{productId,quantity:1,options:options.filter(o=>o.label!=='Flavour 2')}])).result.status,400);
 }
 for(const productId of ['BDL008','BWL001','BWL005']){
  const options=basketOptions(productId,0).options;
  assert.equal((await checkoutBasket([{productId,quantity:1,options:options.filter(o=>o.label!=='Meal Side 1')}])).result.status,400);
 }
});

test('distinct flavours are required for each split-flavour bundle, including both Mega pairs',async()=>{
 for(const productId of ['PLT001','PLT003','PLT009','BDL002','BDL004','BDL005','PLT010','PLT008']){
  const options=basketOptions(productId,0).options;
  const pairs=['PLT008','PLT010'].includes(productId)?[['Chicken 1 Flavour','Chicken 2 Flavour']]:[['Flavour 1','Flavour 2']];
  if(productId==='PLT008')pairs.push(['Wings Flavour 1','Wings Flavour 2']);
  assert.equal((await checkoutBasket([{productId,quantity:1,options}])).result.status,200,productId);
  for(const [first,second] of pairs){
   for(const invalid of [options.filter(o=>o.label!==second),options.map(o=>o.label===second?{...o,value:options.find(o=>o.label===first).value}:o),options.map(o=>o.label===second?{...o,value:'Invalid flavour'}:o)]){
    assert.equal((await checkoutBasket([{productId,quantity:1,options:invalid}])).result.status,400,productId);
   }
  }
 }
});
test('kebab and doner choices are required and mixed kebab choices work at checkout',async()=>{
 for(const productId of ['BWL004','BWL005']){
  const options=basketOptions(productId,0).options;
  for(const label of ['Doner Type','Doner Spice']){
   for(const invalid of [options.filter(o=>o.label!==label),options.map(o=>o.label===label?{...o,value:'Invalid choice'}:o)]){
    assert.equal((await checkoutBasket([{productId,quantity:1,options:invalid}])).result.status,400,productId);
   }
  }
  for(const value of ['MILD','CHILLI & HONEY','NAGA']){
   assert.equal((await checkoutBasket([{productId,quantity:1,options:options.map(o=>o.label==='Doner Spice'?{...o,value}:o)}])).result.status,200);
  }
 }
 for(const productId of ['BWL001','BWL004','WRP003']){
  const options=basketOptions(productId,0).options;
  for(const value of ['Chicken Sheekh Kebab','Meat Sheekh Kebab','Mixed Sheekh Kebab']){
   assert.equal((await checkoutBasket([{productId,quantity:1,options:options.map(o=>o.label==='Sheekh Kebab Type'?{...o,value}:o)}])).result.status,200);
  }
  assert.equal((await checkoutBasket([{productId,quantity:1,options:options.filter(o=>o.label!=='Sheekh Kebab Type')}])).result.status,400);
 }
});


test('salad selection is required and free on make-your burger and wrap, and not another product',async()=>{
 for(const productId of ['BGR001','WRP001']){
  const sauce={label:'Choose Your Sauce',value:'No Sauce'};
  for(const value of ['With Salad Inside','No Salad']){
   const {result,form}=await checkoutBasket([{productId,quantity:1,options:[sauce,{label:'Salad Inside',value}]}]);
   assert.equal(result.status,200);assert.equal(Number(form.get('line_items[0][price_data][unit_amount]')),Math.round(MENU[productId][1]*100));
  }
  for(const options of [[sauce],[sauce,{label:'Salad Inside',value:'Unknown'}]])assert.equal((await checkoutBasket([{productId,quantity:1,options}])).result.status,400);
 }
 assert.equal((await checkoutBasket([{productId:'BGR004',quantity:1,options:[{label:'Choose Your Sauce',value:'No Sauce'},{label:'Salad Inside',value:'No Salad'}]}])).result.status,400);
});
test('all seven kids meals accept cheese loaded fries at exactly 99p extra',async()=>{
 for(const productId of ids.filter(id=>id.startsWith('KID'))){
  for(const [value,extra] of [['Fries (Small)',0],['Cheese Loaded Fries',99]]){
   const options=[{label:'Meal Side 1',value},{label:'Meal Side 1 Seasoning',value:'Regular Salt'}];
   const {result,form}=await checkoutBasket([{productId,quantity:1,options}]);
   assert.equal(result.status,200,productId);assert.equal(Number(form.get('line_items[0][price_data][unit_amount]')),Math.round(MENU[productId][1]*100)+extra);
  }
 }
});

test('crispy chicken bundles require a valid sauce and salad and retain existing price calculations',async()=>{
 for(const productId of ['FEA014','FEA015']){
  const options=basketOptions(productId,1).options;
  const {result,form}=await checkoutBasket([{productId,quantity:1,options:options.map(o=>o.label==='Choose Your Sauce'?{...o,value:'Naga'}:o)}]);
  assert.equal(result.status,200);
  assert.equal(Number(form.get('line_items[0][price_data][unit_amount]')),Math.round(MENU[productId][1]*100)+30);
  const receipt=Array.from(form).filter(([key])=>key.includes('[metadata][receipt_option_')).map(([,value])=>value).join(' ');
  assert.match(receipt,/Choose Your Sauce: Naga/);
  assert.match(receipt,/Salad Inside: No Salad/);
  const before=calls.length;
  for(const label of ['Choose Your Sauce','Salad Inside']){
   assert.equal((await checkoutBasket([{productId,quantity:1,options:options.filter(o=>o.label!==label)}])).result.status,400);
   assert.equal((await checkoutBasket([{productId,quantity:1,options:[...options,options.find(o=>o.label===label)]}])).result.status,400);
  }
  assert.equal((await checkoutBasket([{productId,quantity:1,options:options.map(o=>o.label==='Salad Inside'?{...o,value:'Separate salad'}:o)}])).result.status,400);
  assert.equal((await checkoutBasket([{productId,quantity:1,options:options.map(o=>o.label==='Choose Your Sauce'?{...o,value:'Invalid sauce'}:o)}])).result.status,400);
  assert.equal(calls.length,before);
 }
});

test('old crispy-bundle baskets without both required choices must be reselected',async()=>{
 const before=calls.length;
 for(const productId of ['FEA014','FEA015']){
  const options=basketOptions(productId,0).options.filter(o=>!['Choose Your Sauce','Salad Inside'].includes(o.label));
  assert.equal((await checkoutBasket([{productId,quantity:1,options}])).result.status,400);
 }
 assert.equal(calls.length,before);
});

test('all four rice bowl portions work and missing/invalid/duplicate portions fail before payment',async()=>{
 for(const value of ['Quarter Baked Chicken','6 Baked Wings','4 Fried Tenders','Chicken Fillet']){
  const {result,form}=await checkoutBasket([{productId:'RIC002',quantity:1,options:[{label:'Chicken Portion',value}]}]);
  assert.equal(result.status,200,value);assert.equal(form.get('line_items[0][price_data][unit_amount]'),'849');
 }
 const before=calls.length;
 for(const options of [[],[{label:'Chicken Portion',value:'Unknown'}],[{label:'Chicken Portion',value:'Chicken Fillet'},{label:'Chicken Portion',value:'6 Baked Wings'}]]){
  assert.equal((await checkoutBasket([{productId:'RIC002',quantity:1,options}])).result.status,400);
 }
 assert.equal(calls.length,before);
});
test('loaded fries/wedges require one or both valid extras at checkout; shawarma stays unchanged',async()=>{
 const season={label:'Fries Seasoning',value:'Regular Salt'},cheese={label:'Loaded Extra',value:'Cheese Sauce'},tenders={label:'Loaded Extra',value:'2 Chicken Tenders'};
 for(const productId of ['FRS010','FRS011']){
  for(const [extras,price] of [[[cheese],100],[[tenders],200],[[cheese,tenders],300]]){
   const {result,form}=await checkoutBasket([{productId,quantity:1,options:[season,...extras]}]);
   assert.equal(result.status,200,productId);assert.equal(Number(form.get('line_items[0][price_data][unit_amount]')),Math.round(MENU[productId][1]*100)+price);
  }
  const before=calls.length;
  for(const options of [[season],[season,cheese,cheese],[season,{label:'Loaded Extra',value:'Invalid'}],[cheese]]){
   assert.equal((await checkoutBasket([{productId,quantity:1,options}])).result.status,400);
  }
  assert.equal(calls.length,before);
 }
 assert.equal((await checkoutBasket([{productId:'FRS012',quantity:1,options:[season]}])).result.status,200);
 assert.equal((await checkoutBasket([{productId:'FRS012',quantity:1,options:[season,cheese]}])).result.status,400);
});
test('paratha roll retains required meat/sauce, meal and dip choices without extras',async()=>{
 const choices=[{label:'Choose Your Sauce',value:'Burger Sauce'},{label:'Sheekh Kebab Type',value:'Mixed Sheekh Kebab'}];
 for(const [options,price] of [[choices,579],[[...choices,{label:'Meal Upgrade',value:'Fries & Drink (+£1.99)'},{label:'Meal Fries Seasoning',value:'Cajun Dust'},{label:'Meal Drink',value:'Coke'},{label:'Extra Dip 1',value:'Garlic Mayo'}],858]]){
  const {result,form}=await checkoutBasket([{productId:'WRP003',quantity:1,options}]);
  assert.equal(result.status,200);assert.equal(Number(form.get('line_items[0][price_data][unit_amount]')),price);
 }
 for(const value of ['No Extras','Extra Cheese Slice','Hash Brown (1 Pcs)'])assert.equal((await checkoutBasket([{productId:'WRP003',quantity:1,options:[...choices,{label:'Extra',value}]}])).result.status,400);
});


test('Chicken Salad accepts exactly one free sauce at checkout and rejects invalid choices before Stripe',async()=>{
 for(const value of ['No Sauce','Plain Mayo','Garlic Mayo','BBQ','Tomato Ketchup','Peri Mayo','Spicy Mayo','Sweet Chilli','Hot Chilli']){
  const {result,form}=await checkoutBasket([{productId:'SAL001',quantity:1,options:[{label:'Choose Your Sauce',value}]}]);
  assert.equal(result.status,200,value);
  assert.equal(form.get('line_items[0][price_data][unit_amount]'),'849');
 }
 const before=calls.length;
 for(const options of [[],[{label:'Choose Your Sauce',value:'Sticky BBQ (Classic)'}],[{label:'Choose Your Sauce',value:'BBQ'},{label:'Choose Your Sauce',value:'Garlic Mayo'}],[{label:'Choose Your Sauce',value:'No Sauce'},{label:'Extra Dip 1',value:'Garlic Mayo'}]]){
  const {result}=await checkoutBasket([{productId:'SAL001',quantity:1,options}]);
  assert.equal(result.status,400);
 }
 assert.equal(calls.length,before);
});


test('temporarily unavailable Smoky Cajun sauce is rejected before payment; Cajun Dust stays available',async()=>{
 const before=calls.length;
 for(const [productId,label] of [['CHK001','Flavour 1'],['BDL002','Flavour 2'],['RIC002','Chicken Flavour'],['FEA009','Drizzle'],['BDL002','Chicken 1 Flavour']]){
  const options=basketOptions(productId,0).options.filter(o=>o.label!==label);
  options.push({label,value:'Smoky Cajun (Mild)'});
  const {result}=await checkoutBasket([{productId,quantity:1,options}]);
  assert.equal(result.status,400,productId+' '+label);
  assert.match(result.data.error,/Smoky Cajun sauce is currently out of stock/);
  assert.equal(calls.length,before);
 }
 const {result}=await checkoutBasket([{productId:'BDL002',quantity:1,options:basketOptions('BDL002',0).options}]);
 assert.equal(result.status,200);
 assert.equal(calls.length,before+1);
});


test('retired Volcano sauce is rejected in saved baskets before payment',async()=>{
 const before=calls.length;
 for(const [productId,label] of [['CHK001','Flavour 1'],['BDL002','Flavour 2'],['RIC002','Chicken Flavour'],['FEA009','Drizzle'],['BDL002','Chicken 1 Flavour']]){
  const options=basketOptions(productId,0).options.filter(o=>o.label!==label);
  options.push({label,value:'Volcano (Hot)'});
  const {result}=await checkoutBasket([{productId,quantity:1,options}]);
  assert.equal(result.status,400,productId+' '+label);
  assert.match(result.data.error,/Volcano sauce is no longer available/);
  assert.equal(calls.length,before);
 }
});


test('retired Garlic Naan item and all stale choice variants fail before payment',async()=>{
 const before=calls.length;
 const standalone=await checkoutBasket([{productId:'BRD007',quantity:1,options:[]}]);
 assert.equal(standalone.result.status,400);
 for(const [productId,label,value] of [['BWL004','Bread Choice','Garlic Naan'],['PLT002','Bread 2 Choice','Garlic Naan'],['BWL002','Premium Side','Garlic Naan'],['FEA002','Bundle Side','Garlic Naan'],['DON001','Doner Add-on','Garlic Naan'],['DON001','Optional Add-on','2 x Garlic Naan'],['FEA003','Bread Choice','Garlic Naan'],['CHK001','Side','Garlic Naan']]) {
  const options=basketOptions(productId,0).options.filter(o=>o.label!==label);
  options.push({label,value});
  const {result}=await checkoutBasket([{productId,quantity:1,options}]);
  assert.equal(result.status,400,productId+' '+label);
  assert.match(result.data.error,/Garlic Naan is no longer available/);
  assert.equal(calls.length,before);
 }
 assert.equal(calls.length,before);
});
