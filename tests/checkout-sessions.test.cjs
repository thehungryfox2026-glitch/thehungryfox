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
const mealItems=new Set(['BGR004','BGR005','BGR006','WRP004','WRP005','WRP006']);
function basketOptions(id,variant){
 if(['FEA014','FEA015'].includes(id))return {options:[
  {label:'Wings or Tenders',value:variant===1?'3 Wings':'2 Chicken Tenders'},
  {label:'Fries Seasoning',value:'Regular Salt'},
  {label:'Dip 1',value:'Garlic Mayo'},
  {label:'Drink 1',value:'Coke'}
 ],extra:0};
 if(['FRS010','FRS011','FRS012'].includes(id)){
  const options=[{label:'Fries Seasoning',value:'Regular Salt'}];
  if(variant&&id!=='FRS012')options.push({label:'Loaded Extra',value:'Cheese Sauce'},{label:'Loaded Extra',value:'2 Chicken Tenders'});
  return {options,extra:options.length===3?300:0};
 }
 if(id==='SD016')return {options:[{label:'Dip 1',value:'Garlic Mayo'}],extra:0};
 if(id==='RIC008')return {options:[{label:'Fried Rice Choice',value:'Egg'}],extra:0};
 if(/^(BGR|WRP)00[1-3]$/.test(id)){
  const options=[{label:'Choose Your Sauce',value:'No Sauce'}];
  if(id==='WRP003')options.push({label:'Sheekh Kebab Type',value:'Chicken Sheekh'});
  return {options,extra:0};
 }
 if(mealItems.has(id)){
  return variant===1
   ? {options:[{label:'Meal Upgrade',value:'Fries & Drink (+£1.99)'},{label:'Meal Drink',value:'Coke'},{label:'Meal Fries Seasoning',value:'Regular Salt'}],extra:199}
   : {options:[],extra:0};
 }
 if(variant===1)return {options:[{label:'Bread Choice',value:'Garlic Naan'}],extra:['BWL001','BWL004','BWL005'].includes(id)?0:99};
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

test('direct promo burgers, Volcano Wrap and the chicken rice bowl use a single £8.49 item at checkout',async()=>{
 for(const productId of ['BGR005','BGR006','WRP006','RIC002']){
  const {result,form}=await checkoutBasket([{productId,quantity:1,options:[]}]);
  assert.equal(result.status,200,productId);
  assert.equal(form.get('line_items[0][price_data][unit_amount]'),'849');
  assert.equal(form.get('line_items[0][quantity]'),'1');
 }
});

test('rice bowl and mac and cheese meal upgrades preserve options and prices',async()=>{
 const drink={label:'Meal Drink',value:'Coke'};
 const upgrade={label:'Meal Upgrade',value:'Fries & Drink (+£1.99)'};
 const rice=await checkoutBasket([{productId:'RIC002',quantity:1,options:[
  {label:'Chicken Portion',value:'5 Baked Wings'},upgrade,{label:'Meal Fries Seasoning',value:'Regular Salt'},drink
 ]}]);
 assert.equal(rice.result.status,200);
 assert.equal(rice.form.get('line_items[0][price_data][unit_amount]'),'1048');
 const bites=await checkoutBasket([{productId:'SD012',quantity:1,options:[
  {label:'Dip 1',value:'Plain Mayo'},upgrade,{label:'Meal Side 1',value:'Fries'},
  {label:'Meal Side 1 Seasoning',value:'Regular Salt'},drink
 ]}]);
 assert.equal(bites.result.status,200);
 assert.equal(bites.form.get('line_items[0][price_data][unit_amount]'),'798');
});
