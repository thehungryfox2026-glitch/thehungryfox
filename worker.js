const KITCHEN_HTML="<!doctype html><html lang=\"en\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Hungry Fox Kitchen</title><style>.brand-header{display:flex;align-items:center;gap:13px}.brand-logo{width:58px;height:58px;object-fit:contain;background:#fff;border-radius:50%;padding:4px}.brand-header h1{font-size:21px;letter-spacing:1.4px;margin:0}.brand-header p{margin:3px 0 0;color:#f0c49f;font-size:14px}body{font:16px system-ui;margin:0;background:#f8f4ed;color:#25201c}header{background:#25201c;color:white;padding:20px}main{max-width:1100px;margin:auto;padding:20px}#orders{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:15px}.order{background:white;border:1px solid #ddd;border-radius:12px;padding:18px}button{background:#c8651e;color:white;border:0;border-radius:7px;padding:10px;margin:4px;cursor:pointer}address{white-space:pre-line;font-style:normal}.receipt-logo{display:none}.item{border-top:1px solid #eee;padding:8px 0}.muted{color:#666}.status-action{font-weight:700;min-width:145px;background:#26734d}.delivered-label{display:inline-block;padding:9px 12px;margin:4px;border-radius:7px;background:#e4f2e9;color:#17633d;font-weight:700}@media(max-width:520px){header{padding:14px}.brand-logo{width:48px;height:48px}.brand-header h1{font-size:18px}}.receipt-brand,.receipt-footer{display:none}\n@media print {\n  @page{size:58mm auto;margin:1mm}\n  html,body{width:54mm;margin:0;padding:0;background:#fff;color:#000;font:14px/1.25 Arial,sans-serif}\n  header,.controls,button,#message,.order{display:none!important}\n  main,#orders{display:block;width:100%;max-width:none;margin:0;padding:0}\n  .order.print-target{display:block!important;width:100%;margin:0;padding:0;border:0;border-radius:0;box-shadow:none;overflow-wrap:anywhere}\n  .order.print-target:before{display:none!important}\n  .order.print-target .receipt-logo{display:block!important;width:19mm;height:19mm;object-fit:contain;margin:0 auto 1mm;filter:grayscale(1) contrast(1000%) brightness(1.12);background:#fff;mix-blend-mode:multiply;print-color-adjust:exact;-webkit-print-color-adjust:exact}\n  .order.print-target .receipt-brand{display:block;text-align:center;font-size:13px;margin:0 0 1mm}\n  .order.print-target .receipt-section{font-size:12px;border-top:1px solid #000;margin:2mm 0 0.6mm;padding-top:0.8mm;break-after:avoid}\n  .order.print-target h2{font-size:17px;font-weight:400;margin:0.6mm 0}\n  .order.print-target h3{font-size:15px;font-weight:400;margin:1mm 0 0.5mm}\n  .order.print-target p,.order.print-target address{margin:0.5mm 0}\n  .order.print-target .receipt-phone,.order.print-target address{font-size:15px;font-weight:700}\n  .order.print-target .receipt-phone:empty,.order.print-target .receipt-detail,.order.print-target .receipt-logo-fallback{display:none!important}\n  .order.print-target .item{font-size:19px;line-height:1.18;border-top:1px dashed #000;margin-top:1mm;padding:1mm 0 0.4mm;break-inside:avoid;break-after:avoid}\n  .order.print-target .receipt-item-name{font-weight:700}\n  .order.print-target .options{font-size:17px;line-height:1.2;margin:0.4mm 0 0.5mm 1mm;break-inside:avoid}\n  .order.print-target .receipt-option-value{font-weight:700}\n  .order.print-target strong{display:block;font-weight:400;margin:0.5mm 0}\n  .order.print-target .receipt-total{display:flex;align-items:baseline;justify-content:space-between;gap:2mm;border-top:1px solid #000;margin-top:1mm;padding-top:0.7mm;break-inside:avoid}\n  .order.print-target .receipt-total strong{font-size:21px;font-weight:700;white-space:nowrap;margin:0}\n  .order.print-target .muted{color:#000}\n  .order.print-target .receipt-footer{display:block;text-align:center;font-size:12px;border-top:1px solid #000;margin-top:1.5mm;padding-top:1mm;break-inside:avoid}\n}</style><header class=\"brand-header\"><img class=\"brand-logo\" src=\"data:image/png;base64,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\" alt=\"The Hungry Fox fox logo\"><div><h1>THE HUNGRY FOX</h1><p>Kitchen Orders</p></div></header><main><div class=\"controls\" id=\"dashboard-controls\">\n<button id=\"refresh\" type=\"button\">Refresh</button>\n<label><input id=\"auto\" type=\"checkbox\" checked> Auto-refresh every 20 seconds</label>\n<label><input id=\"sound-enabled\" type=\"checkbox\"> Sound alerts</label>\n<button id=\"arm-sound\" type=\"button\">Activate order alarm</button><strong id=\"alarm-status\" role=\"status\" aria-live=\"polite\" hidden>Alarm not activated</strong>\n<button id=\"print-test\" type=\"button\">Print test receipt (58mm)</button>\n<span class=\"muted\">Printing: manual · 58mm · USB printer via Android print dialog</span> <a href=\"/kitchen/device/link\">Connect kitchen phone</a>\n</div><p id=\"message\">Loading orders…</p><div id=\"orders\"></div></main><script>\nconst root=document.getElementById('orders'),msg=document.getElementById('message');\nlet knownOrderIds=null;\nlet pendingAlarm=false;\nlet loadingOrders=false;\nlet audioContext=null;\nlet alarmArmed=false;\nlet lastSuccessfulPoll=0;\nconst alarmStatus=document.getElementById('alarm-status');\nfunction updateAlarmStatus(message){alarmStatus.textContent=message}\nconst soundToggle=document.getElementById('sound-enabled');\nsoundToggle.checked=localStorage.getItem('hungryfox-kitchen-sound')!=='off';\nfunction el(tag,value){const n=document.createElement(tag);if(value!==undefined)n.textContent=String(value);return n}\nfunction add(parent,tag,value){const n=el(tag,value);parent.append(n);return n}\nfunction playOrderAlert(){return playOrderAlertInternal(false)}\nasync function playOrderAlertInternal(isTest){try{const AudioCtx=window.AudioContext||window.webkitAudioContext;if(!AudioCtx){msg.textContent='Sound is not supported by this browser.';return false}audioContext=audioContext||new AudioCtx();if(audioContext.state!=='running')await audioContext.resume();if(audioContext.state==='running'){alarmArmed=true;updateAlarmStatus('Alarm active — keep this dashboard open')}if(audioContext.state!=='running'){msg.textContent='Audio blocked by Chrome. Tap Sound alerts off and on, then Test sound.';return false}const now=audioContext.currentTime+0.03;const notes=[880,1175,880,1175,1397,1175,880,1175,1397];notes.forEach((frequency,index)=>{const offset=index*0.34+(index>=5?0.32:0);const osc=audioContext.createOscillator(),gain=audioContext.createGain();osc.type='square';osc.frequency.setValueAtTime(frequency,now+offset);gain.gain.setValueAtTime(0.0001,now+offset);gain.gain.exponentialRampToValueAtTime(0.62,now+offset+0.018);gain.gain.setValueAtTime(0.62,now+offset+0.22);gain.gain.exponentialRampToValueAtTime(0.0001,now+offset+0.29);osc.connect(gain);gain.connect(audioContext.destination);osc.start(now+offset);osc.stop(now+offset+0.30);osc.onended=()=>{osc.disconnect();gain.disconnect()}});return true}catch(e){msg.textContent='Sound unavailable: '+e.message;return false}}\nsoundToggle.addEventListener('change',()=>{localStorage.setItem('hungryfox-kitchen-sound',soundToggle.checked?'on':'off');if(soundToggle.checked){playOrderAlert()}else{alarmArmed=false;updateAlarmStatus('Alarm disabled')}});\ndocument.getElementById('arm-sound').onclick=()=>{soundToggle.checked=true;localStorage.setItem('hungryfox-kitchen-sound','on');playOrderAlertInternal(true)};\n\ndocument.getElementById('print-test').onclick=()=>{const w=window.open('','_blank','width=420,height=700');if(!w){msg.textContent='Allow pop-ups to print the test receipt.';return}const logo=\"data:image/png;base64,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\";w.document.write('<!doctype html><html><head><meta charset=\"utf-8\"><title>Hungry Fox 58mm Print Test</title><style>@page{size:58mm auto;margin:2mm}*{box-sizing:border-box}html,body{width:54mm;margin:0;padding:0;background:#fff;color:#000;font:10px Arial,sans-serif}body{text-align:center;overflow-wrap:anywhere}.logo{display:block;width:26mm;height:auto;margin:0 auto 5px}.rule{border-top:1px dashed #000;margin:7px 0}.left{text-align:left}h1{font-size:14px;margin:3px 0}p{margin:4px 0}</style></head><body>'+(logo?'<img class=\"logo\" src=\"'+logo+'\">':'')+'<h1>THE HUNGRY FOX</h1><p>KITCHEN PRINTER TEST</p><div class=\"rule\"></div><div class=\"left\"><p><b>58mm receipt check</b></p><p>Long item name: Chicken wings with Sticky BBQ sauce</p><p>FLAVOURS / OPTIONS: Garlic Parmesan, Mango Habanero</p><p>Quantity: 2</p><p>Large order wrapping test — this line should wrap cleanly without cutting off text.</p></div><div class=\"rule\"></div><p><b>PRINT TEST ONLY — NOT AN ORDER</b></p><p>Thank you · The Hungry Fox</p></body></html>');w.document.close();w.focus();setTimeout(()=>{w.print();w.close()},350)};\nasync function load(){if(loadingOrders)return;loadingOrders=true;try{const r=await fetch('/kitchen/api/orders',{cache:'no-store'});if(!r.ok)throw Error('Could not load orders');const data=await r.json();if(!data||!Array.isArray(data.orders))throw Error('Invalid kitchen orders response');const ids=data.orders.map(o=>String(o.id));const newPaidOrder=knownOrderIds!==null&&ids.some(id=>!knownOrderIds.has(id));knownOrderIds=new Set(ids);pendingAlarm=data.orders.some(o=>String(o.kitchen_status||'NEW').trim().toUpperCase()==='NEW');lastSuccessfulPoll=Date.now();if(soundToggle.checked&&(pendingAlarm||newPaidOrder))playOrderAlert();if(!soundToggle.checked)updateAlarmStatus('Alarm disabled — enable Sound alerts');else if(!alarmArmed)updateAlarmStatus('Sound enabled — automatic activation pending browser permission');root.replaceChildren();msg.textContent=data.orders.length+' paid order(s)';for(const o of data.orders){const c=el('article');c.className='order';const logo=el('img');logo.className='receipt-logo';logo.src='data:image/png;base64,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';logo.alt='The Hungry Fox logo';c.append(logo);const receiptBrand=add(c,'div','THE HUNGRY FOX');receiptBrand.className='receipt-brand';const customerSection=add(c,'div','ORDER & CUSTOMER');customerSection.className='receipt-section';add(c,'h2','#'+o.order_reference);add(c,'strong',o.kitchen_status);add(c,'p',o.created_at);add(c,'h3',o.customer_name);add(c,'p',o.customer_phone||'').className='receipt-phone';add(c,'address',o.delivery_address+'\\n'+o.postcode);if(o.notes)add(c,'p','Notes: '+o.notes);const money=n=>'£'+(Number(n||0)/100).toFixed(2);\nconst RECEIPT_MENU_CATEGORIES={\"Volcano Wrap\":\"🍔 Burgers & Wraps\",\"Volcano Burger\":\"🍔 Burgers & Wraps\",\"Hot Honey Sriracha Burger\":\"🍔 Burgers & Wraps\",\"Doner & Wings Meal\":\"🔥 Meals for One\",\"Quarter Chicken & Sides\":\"🔥 Meals for One\",\"Half Chicken & Sides\":\"🔥 Meals for One\",\"Doner Bread Snack Meal\":\"🔥 Meals for One\",\"Baked Combo for 1 🔥\":\"🔥 Meals for One\",\"Wings & Loaded Fries Bundle 🔥\":\"🔥 Meals for One\",\"Tenders & Loaded Fries Bundle 🔥\":\"🔥 Meals for One\",\"Quarter Chicken Loaded Fries Bundle 🔥\":\"🔥 Meals for One\",\"Chicken Rice Bowl 🍗🍚\":\"🔥 Meals for One\",\"Crispy Chicken Burger Bundle\":\"🔥 Meals for One\",\"Crispy Chicken Wrap Bundle\":\"🔥 Meals for One\",\"Make Your Chicken Burger\":\"🍔 Burgers & Wraps\",\"Classic Doner Burger\":\"🍔 Burgers & Wraps\",\"Chicken Burrito\":\"🍔 Burgers & Wraps\",\"Chicken Shawarma\":\"🍔 Burgers & Wraps\",\"Doner Wrap\":\"🍔 Burgers & Wraps\",\"Make Your Chicken Wrap\":\"🍔 Burgers & Wraps\",\"Sheekh Kebab Paratha Roll\":\"🍔 Burgers & Wraps\",\"Crispy Chicken Strip Burger\":\"🍔 Burgers & Wraps\",\"Quarter Baked Chicken 🔥\":\"🍗 Wings, Tenders & Baked Chicken\",\"Half Baked Chicken 🔥\":\"🍗 Wings, Tenders & Baked Chicken\",\"Baked Wings (6 Pcs) 🔥\":\"🍗 Wings, Tenders & Baked Chicken\",\"Fried Wings (6 Pcs) 🔥\":\"🍗 Wings, Tenders & Baked Chicken\",\"Tenders (6 Pcs) 🔥\":\"🍗 Wings, Tenders & Baked Chicken\",\"Whole Baked Chicken 🔥\":\"🍗 Wings, Tenders & Baked Chicken\",\"Double Flavour Wings Box\":\"💥 Meals for Two & Family Sharing\",\"Wings and Tenders Mix Box\":\"💥 Meals for Two & Family Sharing\",\"Baked Combo for 2 🔥\":\"💥 Meals for Two & Family Sharing\",\"20 Wing Party Bundle 🔥\":\"💥 Meals for Two & Family Sharing\",\"20 Tender Party Bundle 🔥\":\"💥 Meals for Two & Family Sharing\",\"Baked Combo for Family 🔥\":\"💥 Meals for Two & Family Sharing\",\"Mac & Cheese Bites Sharebox (20 Pcs)\":\"💥 Meals for Two & Family Sharing\",\"Chilli Cheese Bites Sharebox (20 Pcs) 🔥\":\"💥 Meals for Two & Family Sharing\",\"Chicken Nuggets Sharebox (20 Pcs)\":\"💥 Meals for Two & Family Sharing\",\"Zinger Crisper Strips (15 Pcs)\":\"💥 Meals for Two & Family Sharing\",\"25 Wings🔥\":\"💥 Meals for Two & Family Sharing\",\"25 Tenders 🔥\":\"💥 Meals for Two & Family Sharing\",\"2 Whole Baked Chicken 🔥\":\"💥 Meals for Two & Family Sharing\",\"40 Wings🔥\":\"💥 Meals for Two & Family Sharing\",\"Mega Family Platter\":\"💥 Meals for Two & Family Sharing\",\"The Sheekh Kebab Bowl\":\"🥙 Doner, Kebabs & Halloumi\",\"The Doner Pita Bowl\":\"🥙 Doner, Kebabs & Halloumi\",\"The Halloumi Bowl\":\"🥙 Doner, Kebabs & Halloumi\",\"The Mixed Kebab Platter\":\"🥙 Doner, Kebabs & Halloumi\",\"The Halloumi Platter\":\"🥙 Doner, Kebabs & Halloumi\",\"Chicken Doner\":\"🥙 Doner, Kebabs & Halloumi\",\"Meat Doner\":\"🥙 Doner, Kebabs & Halloumi\",\"Mixed Doner\":\"🥙 Doner, Kebabs & Halloumi\",\"Fries (Small)\":\"🍟 Sides\",\"Large Fries\":\"🍟 Sides\",\"Wedges\":\"🍟 Sides\",\"Make Your Own Loaded Fries\":\"🧀 Dirty Loaded Fries & Wedges\",\"Make Your Own Loaded Wedges\":\"🧀 Dirty Loaded Fries & Wedges\",\"Chicken Shawarma Loaded Fries\":\"🧀 Dirty Loaded Fries & Wedges\",\"Flavour Rice 🍚\":\"🍟 Sides\",\"Fried Rice\":\"🍟 Sides\",\"Naga Rice\":\"🍟 Sides\",\"Beans\":\"🍟 Sides\",\"Chicken Nuggets (8 Pcs)\":\"🍟 Sides\",\"Chilli Cheese Bites (8 Pcs) 🔥\":\"🍟 Sides\",\"Coleslaw\":\"🍟 Sides\",\"Dip - Large\":\"🍟 Sides\",\"Dip - Small\":\"🍟 Sides\",\"Garlic Bread (4 Pcs)\":\"🍟 Sides\",\"Garlic Naan\":\"🍟 Sides\",\"Halloumi Fries (8 Pcs)\":\"🍟 Sides\",\"Mac & Cheese Bites (8 Pcs)\":\"🍟 Sides\",\"Vegetable Medium Singara (6 Pcs)\":\"🍟 Sides\",\"Medium Singara (4 Pcs)\":\"🍟 Sides\",\"Mozzarella Sticks (6 Pcs)\":\"🍟 Sides\",\"Onion Rings (8 Pcs)\":\"🍟 Sides\",\"Peri Peri Pitta Bread\":\"🍟 Sides\",\"Plain Naan\":\"🍟 Sides\",\"Plain Pitta Bread\":\"🍟 Sides\",\"Prawn Gyoza (3 Pcs)\":\"🍟 Sides\",\"Vegetable Bao Buns (2pc)\":\"🍟 Sides\",\"Vegetable Samosa (5 Pcs)\":\"🍟 Sides\",\"Vegetable Samosa (4 Pcs)\":\"🍟 Sides\",\"Vegetable Spring Roll (5 Pcs)\":\"🍟 Sides\",\"Vegetable Spring Roll (4 Pcs)\":\"🍟 Sides\",\"Zinger Crisper Strips (6 Pcs)\":\"🍟 Sides\",\"Hash Brown (4 Pcs)\":\"🍟 Sides\",\"Mini Singara (Bengali Samosa) (8 Pcs)\":\"🍟 Sides\",\"Kids Chicken Nuggets Meal\":\"🧒 Kids’ Meals\",\"Kids Mozzarella Sticks Meal\":\"🧒 Kids’ Meals\",\"Kids Halloumi Fries Meal\":\"🧒 Kids’ Meals\",\"Kids Onion Rings Meal\":\"🧒 Kids’ Meals\",\"Kids Wings Meal\":\"🧒 Kids’ Meals\",\"Kids Hashbrown Meal\":\"🧒 Kids’ Meals\",\"Kids Chicken Tenders Meal\":\"🧒 Kids’ Meals\",\"Honey Roasted Pistachio Mochi (2 Pcs)\":\"🍰 Desserts\",\"Pineapple & Mandarin Sorbet Mochi (2 Pcs)\":\"🍰 Desserts\",\"Ben & Jerry's Cookie Dough (465ml)\":\"🍰 Desserts\",\"Ben & Jerry's Caramel Chew Chew (465ml)\":\"🍰 Desserts\",\"Ben & Jerry's Phish Food (465ml)\":\"🍰 Desserts\",\"Iced Latte Mochi (2 Pcs)\":\"🍰 Desserts\",\"Brown Butter Caramel Mochi (2 Pcs)\":\"🍰 Desserts\",\"Vegan Chocolate Fudge Mochi (2 Pcs)\":\"🍰 Desserts\",\"Water\":\"🥤 Drinks\",\"Coke\":\"🥤 Drinks\",\"Diet Coke\":\"🥤 Drinks\",\"Pepsi\":\"🥤 Drinks\",\"Pepsi Max\":\"🥤 Drinks\",\"Tango Orange\":\"🥤 Drinks\",\"Tango Apple\":\"🥤 Drinks\",\"7up\":\"🥤 Drinks\",\"Dr Pepper\":\"🥤 Drinks\",\"Red Bull\":\"🥤 Drinks\",\"Blackcurrant Fruit Shoot\":\"🥤 Drinks\",\"Orange Fruit Shoot\":\"🥤 Drinks\",\"Bottle Coke\":\"🥤 Drinks\",\"Bottle Diet Coke\":\"🥤 Drinks\",\"Bottle Pepsi\":\"🥤 Drinks\",\"Bottle Pepsi Max\":\"🥤 Drinks\",\"Bottle Tango\":\"🥤 Drinks\",\"Bottle 7up\":\"🥤 Drinks\",\"Lipton Ice Tea Lemon\":\"🥤 Drinks\",\"Lipton Ice Tea Peach\":\"🥤 Drinks\"};\nconst category=name=>Object.prototype.hasOwnProperty.call(RECEIPT_MENU_CATEGORIES,String(name||''))?RECEIPT_MENU_CATEGORIES[String(name||'')]:'';\nconst receiptOptionPrices = / — £[0-9]+[.][0-9]{2} (?:included|add-on)$/m;\nconst receiptOptions = value => {\n  const raw = String(value || '');\n  return (receiptOptionPrices.test(raw) ? raw.split('\\n') : raw.split(/, (?=[^,]+: )/))\n    .map(line => line.trim()).filter(Boolean);\n};\nconst receiptItems = o.items.map(item => {\n  const stored = String(item.options || '');\n  const offer = stored.match(/^@offer (20|25) ([0-9]+)\\n/);\n  return {\n    ...item,\n    options: offer ? stored.slice(offer[0].length) : stored,\n    offerPercent: offer ? Number(offer[1]) : 0,\n    fullUnitPrice: offer ? Number(offer[2]) : Number(item.unit_price_pence || 0)\n  };\n});\nlet previousCategory='';for(const i of receiptItems){const group=category(i.product_name);if(group&&group!==previousCategory){add(c,'h3',group).className='receipt-detail'}previousCategory=group;const d=add(c,'div');d.className='item';add(d,'span',i.quantity+' × ');add(d,'span',i.product_name).className='receipt-item-name';add(d,'span',' — '+money(i.fullUnitPrice*Number(i.quantity||1)));if (i.options) {\n  if (receiptOptionPrices.test(i.options)) {\n    const note = add(c, 'p', 'Options per item (before offers)');\n    note.className = 'muted receipt-detail';\n  }\n  for(const optionLine of receiptOptions(i.options)){\n    const option = add(c, 'p');\n    option.className = 'options';\n    const label = optionLine.match(/^[^:]+: /);\n    const price = optionLine.match(receiptOptionPrices);\n    const valueStart = label ? label[0].length : 0;\n    const valueEnd = price ? price.index : optionLine.length;\n    add(option, 'span', optionLine.slice(0, valueStart));\n    add(option, 'span', optionLine.slice(valueStart, valueEnd)).className = 'receipt-option-value';\n    add(option, 'span', optionLine.slice(valueEnd));\n  }\n}}const paymentSection=add(c,'div','PAYMENT SUMMARY');paymentSection.className='receipt-section';const itemsSubtotal = receiptItems.reduce((sum, item) => sum + Number(item.unit_price_pence || 0) * Number(item.quantity || 1), 0);\nconst fullSubtotal = receiptItems.reduce((sum, item) => sum + item.fullUnitPrice * Number(item.quantity || 1), 0);\nconst websiteDiscount = fullSubtotal - itemsSubtotal;\nconst websiteOffer = receiptItems.find(item => item.offerPercent);\nconst adjustment = Number(o.delivery_pence || 0);\nconst smallOrderFee = fullSubtotal > 0 && fullSubtotal < 1500 && adjustment >= 400 ? 400 : 0;\nconst deliveryFee = adjustment - smallOrderFee;\nconst otherAdjustment = Number(o.total_pence || 0) - itemsSubtotal - adjustment;\nif (websiteOffer && websiteDiscount > 0) {\n  add(c, 'p', 'Items before discount: ' + money(fullSubtotal));\n  add(c, 'p', 'Website discount (' + websiteOffer.offerPercent + '%): -' + money(websiteDiscount));\n}\nadd(c, 'p', 'Items subtotal: ' + money(itemsSubtotal));\nadd(c, 'p', 'Delivery: ' + money(deliveryFee));\nif (smallOrderFee) add(c, 'p', 'Small-order fee: ' + money(smallOrderFee));\nif (otherAdjustment < 0) add(c, 'p', 'Discount: -' + money(-otherAdjustment));\nif (otherAdjustment > 0) add(c, 'p', 'Other adjustment: +' + money(otherAdjustment));\nconst totalRow=add(c,'div');totalRow.className='receipt-total';add(totalRow,'span','TOTAL PAID: ');add(totalRow,'strong',money(o.total_pence));if(Number(o.refunded_pence)>0){const cancelledAndRefunded=String(o.kitchen_status).toUpperCase()==='CANCELLED'&&Number(o.refunded_pence)>=Number(o.total_pence);const refundStatus=add(c,'strong',cancelledAndRefunded?'Cancelled - Refunded':'REFUNDED: '+money(o.refunded_pence));refundStatus.style.cssText='display:block;margin-top:8px';}if(Number(o.pending_refund_pence)>0)add(c,'p','Refund pending: '+money(o.pending_refund_pence));if(Number(o.loyalty_review_count)>0)add(c,'strong','FOX REWARDS: '+o.loyalty_review_count+' redeemed reward(s) need manual review');const receiptFooter=add(c,'div','Leave us a Google review!');receiptFooter.className='receipt-footer';const cancelled=String(o.kitchen_status).toUpperCase()==='CANCELLED';const cancellable=['NEW','PREPARING','READY','CANCELLED'].includes(String(o.kitchen_status).toUpperCase());if(cancelled){const fullyRefunded=Number(o.refunded_pence)>=Number(o.total_pence);if(!fullyRefunded)add(c,'strong','CANCELLED — DO NOT PREPARE OR DELIVER');if(fullyRefunded)add(c,'p','Do not prepare or deliver.');else add(c,'p',Number(o.pending_refund_pence)>0?'Refund processing in Stripe.':'Refund could not be confirmed. Check Stripe.');if(!o.cancellation_email_sent)add(c,'p','Cancellation email not yet confirmed.');}if(cancellable&&!cancelled){const cancelButton=add(c,'button','Cancel & Refund Order');cancelButton.type='button';cancelButton.style.cssText='background:#a42020;color:white;font-weight:bold';cancelButton.onclick=async()=>{if(!confirm('Cancel order #'+o.order_reference+' permanently? Do not prepare or deliver it. The full remaining payment will be refunded.'))return;cancelButton.disabled=true;try{const response=await fetch('/kitchen/api/orders/'+encodeURIComponent(o.id)+'/cancel-refund',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({confirm:true})});const result=await response.json().catch(()=>({}));if(!response.ok)throw Error(result.error||'Cancellation or refund not confirmed. Refresh and check the order.');alert(result.message||('Cancellation refund: '+result.status));}catch(e){alert(e.message)}finally{await load();cancelButton.disabled=false}};}const refundButton=add(c,'button','Refund order');refundButton.hidden=cancelled;refundButton.disabled=cancelled;refundButton.type='button';refundButton.onclick=async()=>{refundButton.disabled=true;try{const path='/kitchen/api/orders/'+encodeURIComponent(o.id)+'/refund';const r=await fetch(path,{cache:'no-store'});const info=await r.json();if(!r.ok)throw Error(info.error||'Cannot check refunds');if(!info.refundable_pence){alert('No refundable balance. Already refunded or pending.');return;}const format=n=>'£'+(n/100).toFixed(2);const entered=prompt('Refund amount in GBP (maximum '+format(info.refundable_pence)+')',String((info.refundable_pence/100).toFixed(2)));if(entered===null)return;if(!/^\\d+(?:\\.\\d{1,2})?$/.test(entered.trim()))throw Error('Enter a valid amount');const amount=Math.round(Number(entered)*100);if(!amount||amount>info.refundable_pence)throw Error('Amount exceeds refundable balance');const reason=prompt('Reason: enter 1 for customer request, 2 for duplicate, 3 for fraudulent','1');if(reason===null)return;const reasons={'1':'requested_by_customer','2':'duplicate','3':'fraudulent'};if(!reasons[reason])throw Error('Choose reason 1, 2 or 3');if(!confirm('CONFIRM STRIPE REFUND of '+format(amount)+' for order #'+o.order_reference+'? This sends real money back to the customer.'))return;const response=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({amount_pence:amount,reason:reasons[reason]})});const result=await response.json().catch(()=>({}));if(!response.ok)throw Error(result.error||'Refund not confirmed');alert('Stripe refund status: '+result.status+'. Check Stripe for final confirmation.');await load();}catch(e){alert(e.message)}finally{refundButton.disabled=false}};{const actions=el('div');actions.className='controls';const print=add(actions,'button','Print receipt');print.hidden=cancelled;print.disabled=cancelled;print.onclick=()=>{if(cancelled)return;c.classList.add('print-target');window.addEventListener('afterprint',()=>c.classList.remove('print-target'),{once:true});Promise.all(Array.from(c.querySelectorAll('img')).map(img=>img.decode().catch(()=>{}))).then(()=>window.print())};const flow={PREPARING:{next:'COMPLETED',label:'Mark delivered'},READY:{next:'COMPLETED',label:'Mark delivered'},COMPLETED:null};const status=String(o.kitchen_status||'NEW').trim().toUpperCase();const step=(status==='DELIVERED'||status==='COMPLETED')?null:(Object.prototype.hasOwnProperty.call(flow,status)?flow[status]:null);if(step){const b=add(actions,'button',step.label);b.className='status-action';b.onclick=async()=>{b.disabled=true;try{const r=await fetch('/kitchen/api/orders/'+encodeURIComponent(o.id)+'/status',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({status:step.next})});if(!r.ok)throw Error('Status update failed');await load()}catch(e){msg.textContent=e.message;b.disabled=false}}}c.append(actions)}root.append(c)}}catch(e){msg.textContent='ORDER CHECK FAILED: '+e.message;updateAlarmStatus('WARNING: Cannot check new orders — refresh or sign in again')}finally{loadingOrders=false}}\ndocument.getElementById('refresh').onclick=load;setInterval(()=>{if(document.getElementById('auto').checked)load()},20000);setInterval(()=>{if(pendingAlarm&&soundToggle.checked)playOrderAlert();if(lastSuccessfulPoll&&Date.now()-lastSuccessfulPoll>60000)updateAlarmStatus('WARNING: Order checking is delayed — refresh dashboard')},8000);async function restoreKitchenAlarm(){if(!soundToggle.checked)return;try{const AudioCtx=window.AudioContext||window.webkitAudioContext;if(!AudioCtx)return;if(!audioContext)audioContext=new AudioCtx();if(audioContext.state!=='running')await audioContext.resume();if(audioContext.state==='running'){alarmArmed=true;updateAlarmStatus('Alarm active — keep this dashboard open');if(pendingAlarm)playOrderAlert()}else updateAlarmStatus('Tap Activate order alarm if sound is blocked')}catch(e){updateAlarmStatus('Tap Activate order alarm if sound is blocked')}}\ndocument.addEventListener('visibilitychange',()=>{if(!document.hidden){load();restoreKitchenAlarm()}});window.addEventListener('focus',restoreKitchenAlarm);window.addEventListener('pageshow',restoreKitchenAlarm);document.addEventListener('pointerdown',restoreKitchenAlarm,{passive:true});document.addEventListener('keydown',restoreKitchenAlarm);if(soundToggle.checked){updateAlarmStatus('Sound enabled — restoring alarm…');restoreKitchenAlarm()}load();\n</script></html>";
const ALLOWED_ORIGINS=new Set(["https://thehungryfox.co.uk","https://www.thehungryfox.co.uk","https://thehungryfox2026-glitch.github.io","https://hungryfox-loyalty-test.pages.dev"]);
const MENU={"BGR006":["Volcano Burger",8.49],"BWL001":["The Sheekh Kebab Bowl",11.99],"BWL002":["The Halloumi Bowl",8.99],"BWL003":["The Halloumi Platter",13.99],"BWL004":["The Mixed Kebab Platter",22.99],"BWL005":["The Doner Pita Bowl",11.99],"FEA003":["Doner Bread Snack Meal",13.99],"FEA010":["Tenders & Loaded Fries Bundle 🔥",11.99],"FEA009":["Wings & Loaded Fries Bundle 🔥",11.99],"FEA002":["Quarter Chicken & Sides",9.49],"FEA011":["Quarter Chicken Loaded Fries Bundle 🔥",9.99],"FEA001":["Half Chicken & Sides",12.49],"FEA005":["Baked Combo for 1 🔥",10.99],"CHK001":["Quarter Baked Chicken 🔥",5.49],"CHK002":["Half Baked Chicken 🔥",8.49],"WNG001":["Baked Wings (6 Pcs) 🔥",6.99],"WNG002":["Fried Wings (6 Pcs) 🔥",6.49],"TND001":["Tenders (6 Pcs) 🔥",7.99],"CHK005":["Whole Baked Chicken 🔥",12.49],"DON001":["Chicken Doner",8.99],"DON002":["Meat Doner",8.99],"DON003":["Mixed Doner",8.99],"RIC007":["Naga Rice",4.49],"RIC001":["Flavour Rice 🍚",3.49],"RIC002":["Chicken Rice Bowl 🍗🍚",8.49],"PLT008":["Mega Family Platter",46.99],"PLT009":["40 Wings🔥",33.99],"PLT010":["2 Whole Baked Chicken 🔥",23.99],"PLT001":["25 Wings🔥",20.99],"PLT002":["Baked Combo for Family 🔥",29.99],"PLT003":["25 Tenders 🔥",26.99],"PLT004":["Mac & Cheese Bites Sharebox (20 Pcs)",14.99],"PLT005":["Chilli Cheese Bites Sharebox (20 Pcs) 🔥",13.99],"PLT006":["Chicken Nuggets Sharebox (20 Pcs)",9.49],"PLT007":["Zinger Crisper Strips (15 Pcs)",11.99],"BDL002":["20 Wing Party Bundle 🔥",23.99],"BDL004":["20 Tender Party Bundle 🔥",27.99],"BDL005":["Double Flavour Wings Box",16.99],"BDL006":["Wings and Tenders Mix Box",15.99],"BND004":["Baked Combo for 2 🔥",18.99],"BDL008":["Doner & Wings Meal",11.99],"KID001":["Kids Chicken Nuggets Meal",3.99],"KID002":["Kids Mozzarella Sticks Meal",4.99],"KID003":["Kids Halloumi Fries Meal",4.99],"KID004":["Kids Onion Rings Meal",3.99],"KID005":["Kids Chicken Tenders Meal",4.99],"KID006":["Kids Wings Meal",4.99],"FRS001":["Fries (Small)",1.5],"FRS002":["Large Fries",2.99],"FRS005":["Wedges",3.49],"SD001":["Mozzarella Sticks (6 Pcs)",4.99],"SD002":["Onion Rings (8 Pcs)",3.49],"SD003":["Halloumi Fries (8 Pcs)",4.99],"SD004":["Mini Singara (Bengali Samosa) (8 Pcs)",3.49],"SD007":["Vegetable Samosa (5 Pcs)",3.49],"SD008":["Vegetable Spring Roll (5 Pcs)",3.49],"SD009":["Vegetable Bao Buns (2pc)",1.99],"SD010":["Prawn Gyoza (3 Pcs)",1.99],"SD011":["Chilli Cheese Bites (8 Pcs) 🔥",4.99],"SD012":["Mac & Cheese Bites (8 Pcs)",5.99],"SD013":["Vegetable Medium Singara (6 Pcs)",3.49],"SD014":["Zinger Crisper Strips (6 Pcs)",5.49],"BRD001":["Plain Naan",1.29],"BRD002":["Garlic Bread (4 Pcs)",1.99],"BRD003":["Beans",1.99],"BRD004":["Coleslaw",1.99],"BRD005":["Dip - Small",0.3],"BRD006":["Dip - Large",0.5],"BRD007":["Garlic Naan",2.19],"BRD008":["Plain Pitta Bread",0.99],"BRD009":["Peri Peri Pitta Bread",1.29],"DES004":["Ben & Jerry's Cookie Dough (465ml)",6.49],"DES005":["Ben & Jerry's Caramel Chew Chew (465ml)",6.49],"DRK001":["Water",0.99],"DRK018":["Blackcurrant Fruit Shoot",0.99],"DRK019":["Orange Fruit Shoot",0.99],"DRK003":["Coke",1.29],"DRK004":["Diet Coke",1.29],"DRK005":["Pepsi",1.29],"DRK006":["Pepsi Max",1.29],"DRK007":["Tango Orange",1.29],"DRK008":["Tango Apple",1.29],"DRK009":["7up",1.29],"DRK010":["Dr Pepper",1.29],"DRK011":["Red Bull",2.15],"DRK012":["Bottle Coke",2.99],"DRK013":["Bottle Diet Coke",2.99],"DRK014":["Bottle Pepsi",2.99],"DRK015":["Bottle Pepsi Max",2.99],"DRK016":["Bottle Tango",2.99],"DRK017":["Bottle 7up",2.99],"SD015":["Chicken Nuggets (8 Pcs)",4.49],"DES009":["Ben & Jerry's Phish Food (465ml)",6.49],"RIC008":["Fried Rice",4.49],"BGR001":["Make Your Chicken Burger",8.99],"BGR003":["Classic Doner Burger",7.99],"WRP001":["Make Your Chicken Wrap",8.99],"WRP002":["Doner Wrap",7.99],"WRP003":["Sheekh Kebab Paratha Roll",5.79],"KID007":["Kids Hashbrown Meal",3.99],"WRP004":["Chicken Burrito",8.49],"WRP005":["Chicken Shawarma",9.49],"BGR004":["Crispy Chicken Strip Burger",7.99],"SD016":["Hash Brown (4 Pcs)",2.99],"DRK020":["Lipton Ice Tea Lemon",1.29],"DRK021":["Lipton Ice Tea Peach",1.29],"FEA014":["Crispy Chicken Burger Bundle",10.99],"FEA015":["Crispy Chicken Wrap Bundle",10.49],"FRS010":["Make Your Own Loaded Fries",2.99],"FRS011":["Make Your Own Loaded Wedges",3.49],"FRS012":["Chicken Shawarma Loaded Fries",7.49],"WRP006":["Volcano Wrap",8.49]};
const cors=o=>({"Access-Control-Allow-Origin":ALLOWED_ORIGINS.has(o)?o:"https://thehungryfox.co.uk","Access-Control-Allow-Methods":"GET,POST,OPTIONS","Access-Control-Allow-Headers":"Content-Type, Authorization","Vary":"Origin"});
const out=(d,s=200,o="")=>new Response(JSON.stringify(d),{status:s,headers:{"Content-Type":"application/json",...cors(o)}});
const norm=s=>String(s||"").toUpperCase().replace(/\s+/g,"").trim();
async function quote(input,subtotal=0){const pc=norm(input);if(!/^[A-Z]{1,2}\d[A-Z\d]?\d[A-Z]{2}$/.test(pc))return{available:false,message:"Please enter a valid UK postcode."};const outward=pc.replace(/\d[A-Z]{2}$/,"");let fee=null,zone="";
if(outward.startsWith("RM17")){fee=0;zone="Grays";}else if(outward.startsWith("RM16")){fee=0;zone="RM16";}else if(outward.startsWith("RM20")){fee=0;zone="West Thurrock";}else if(outward.startsWith("RM15")){fee=1.99;zone="South Ockendon";}else if(outward.startsWith("RM19")){fee=1.99;zone="Purfleet";}else if(pc.startsWith("RM187")){fee=1.99;zone="Tilbury";}else if(pc.startsWith("RM188")){fee=3.99;zone="RM18 8";}else if(pc==="SS170RN"||pc==="SS170QD"||pc==="SS170PP"){fee=3.99;zone="Linford";}if(fee===null)return{available:false,message:"Sorry, this postcode is outside our current delivery area."};const surcharge=subtotal>0&&subtotal<15?4:0;return{available:true,deliveryFee:fee,minimumOrderSurcharge:surcharge,totalDeliveryAndSurcharge:fee+surcharge,zone};}
const CUSTOM_MENU_OPTIONS={"sauce":{"No Sauce":0,"Plain Mayo":0,"Hot Honey Sriracha":0,"BBQ":0,"Tomato Ketchup":0,"Sweet Chilli":0,"Hot Chilli":0,"Naga":30,"Spicy Mayo":0},"extra":{"Extra Cheese Slice":79,"Extra Chicken Fillet":250,"Extra Crispy Chicken Strips":220,"Hash Brown (1 Pcs)":99},"dip":{"No Dip":0,"Plain Mayo":30,"Garlic Mayo":30,"Peri Mayo":30,"Spicy Mayo":30,"Tomato Ketchup":30,"BBQ":30,"Sweet Chilli":30,"Hot Chilli":30},"rice":{"Egg":0,"Vegetable":49,"Chicken":99,"Prawn":149}};
const INCLUDED_SNACK_PRICES={"Mini Singara (Bengali Samosa) (4 Pcs)":0,"Vegetable Spring Roll (3 Pcs)":0,"Vegetable Samosa (3 Pcs)":0,"Halloumi Fries (3 Pcs)":99,"Mozzarella Sticks (2 Pcs)":99,"Prawn Gyoza (3 Pcs)":99,"Vegetable Bao Buns (2pc)":99,"Vegetable Medium Singara (6 Pcs)":119};
const STANDARD_MEAL_UPGRADE_ITEMS=new Set(["WRP003","SD003","BGR001","WNG001","WRP004","CHK002","SD015","SD001","RIC001","RIC002","WRP001","SD011","WNG002","SD002","WRP005","BGR004","WRP002","BGR003","CHK001","TND001","WRP006","SD012","BGR006","RIC008"]);
const SEASONING_PRICES={"No Seasoning":0,"Regular Salt":0,"Chipotle Chilli Salt":50,"Peri Peri":50,"Cajun Dust":50};
const DONER_ITEMS=new Set(["DON001","DON002","DON003"]);
const DONER_ADD_ON_PRICES={"No Add-on":0,"Fries":99,"Plain Naan":99,"Garlic Naan":99,"Plain Pitta Bread":99,"Peri Peri Pitta Bread":129};
const DONER_DRINK_PRICES={"No Drink":0,"Water":99,"Coke":99,"Pepsi":99,"Diet Coke":99,"Pepsi Max":99,"Tango Orange":99,"Tango Apple":99,"7UP":99,"Dr Pepper":99,"Red Bull":100,"Lipton Ice Tea Lemon":99,"Lipton Ice Tea Peach":99,"Bottle Coke":249,"Bottle Pepsi":249,"Bottle Pepsi Max":249,"Bottle Diet Coke":249,"Bottle 7UP":249,"Bottle Tango":249};
const SINGLE_SEASONING_ITEMS=new Set(["FRS001","FRS002","FRS005","FEA009","FEA010","FEA011","BDL008","BWL001","BWL002","BWL003","BWL004","BWL005"]);
const TWO_SEASONING_ITEMS=new Set(["BDL002","BDL004","BDL005","BDL006","BND004","PLT002"]);
const STANDALONE_PAID_DIP_ITEMS=new Set(["CHK001","CHK002","WNG001","WNG002","TND001"]);
const CRISPY_BUNDLES=new Set(["FEA014","FEA015"]);
const LOADED_SIDES=new Set(["FRS010","FRS011","FRS012"]);
const FRIES_SEASONINGS=new Set(["No Seasoning","Regular Salt","Peri Peri Salt","Cajun Dust","Chipotle Chilli Salt"]);
const LOADED_EXTRAS={"Cheese Sauce":100,"2 Chicken Tenders":200};
const HALLOUMI_SIDES=[
      'Plain Naan', 'Beans', 'Coleslaw', 'Plain Pitta Bread',
      'Peri Peri Pitta Bread', 'Garlic Naan', 'Mac & Cheese Bites (3 Pcs)', 'Halloumi Fries (3 Pcs)', 'Onion Rings (4 Pcs)',
      'Mozzarella Sticks (2 Pcs)', 'Vegetable Samosa (3 Pcs)', 'Vegetable Spring Roll (3 Pcs)',
      'Chilli Cheese Bites (3 Pcs)', 'Garlic Bread (2 Pcs)', 'Mini Singara (4 Pcs)', 'Vegetable Bao Buns (2pc)'
    ];
const MIXED_PLATTER_SIDES=[...HALLOUMI_SIDES, 'Zinger Crisper Strips (3 Pcs)', 'Chicken Nuggets (4 Pcs)'];
const CHICKEN_SIDE_PRICES={
      'Plain Naan':0, 'Beans':0, 'Coleslaw':0, 'Plain Pitta Bread':0, 'Peri Peri Pitta Bread':49, 'Garlic Naan':99,
      'Halloumi Fries (3 Pcs)':99, 'Zinger Crisper Strips (3 Pcs)':99, 'Onion Rings (4 Pcs)':99,
      'Mozzarella Sticks (2 Pcs)':99, 'Chicken Nuggets (4 Pcs)':99, 'Garlic Bread (2 Pcs)':99,
      'Vegetable Samosa (3 Pcs)':119, 'Vegetable Spring Roll (3 Pcs)':119, 'Mini Singara (4 Pcs)':129,
      'Chilli Cheese Bites (3 Pcs)':149, 'Vegetable Bao Buns (2pc)':199
    };
function serverOptionPricePence(productId,option){
 const label=String(option?.label||"").trim(),value=String(option?.value||"").trim();
 const money=(n)=>Math.round(n*100);
 const custom=/^(BGR00[1-4]|WRP00[1-3])$/.test(productId);
 const lookup=(group)=>Object.hasOwn(group,value)?group[value]:null;
 if(label==="Choose Your Sauce")return custom?(value==="Sriracha"?0:lookup(CUSTOM_MENU_OPTIONS.sauce)):null;
 if(label==="Extra"){
  const wrapExtras=productId.startsWith("WRP")||productId==="BGR004";
  if(!custom||["BGR003","WRP002"].includes(productId)||
     value==="Extra Crispy Chicken Strips"&&(!wrapExtras||productId==="WRP003")||
     value==="Extra Chicken Fillet"&&wrapExtras)return null;
  if(productId==="WRP003"&&value==="No Extras")return 0;
  if(value==="Hash Brown")return CUSTOM_MENU_OPTIONS.extra["Hash Brown (1 Pcs)"];
  return lookup(CUSTOM_MENU_OPTIONS.extra);
 }
 if(label==="Doner Add-on")return DONER_ITEMS.has(productId)?lookup(DONER_ADD_ON_PRICES):null;
 if(label==="Doner Drink")return DONER_ITEMS.has(productId)?lookup(DONER_DRINK_PRICES):null;
 if((DONER_ITEMS.has(productId)||["BWL004","BWL005"].includes(productId))&&label==="Doner Spice")return ["Mild","Chilli and Honey","Hot Naga","MILD","CHILLI & HONEY","NAGA"].includes(value)?0:null;
 if(label==="Wings or Tenders")return CRISPY_BUNDLES.has(productId)&&["3 Baked Wings","3 Fried Wings","2 Chicken Tenders"].includes(value)?0:null;
 if(label==="Fries Seasoning")return CRISPY_BUNDLES.has(productId)||LOADED_SIDES.has(productId)?lookup(SEASONING_PRICES):null;
 if(label==="Loaded Extra")return ["FRS010","FRS011"].includes(productId)?lookup(LOADED_EXTRAS):null;
 if(/^Extra Dip [123]$/.test(label))return ["BGR001","WRP001","WRP003"].includes(productId)||STANDALONE_PAID_DIP_ITEMS.has(productId)?lookup(CUSTOM_MENU_OPTIONS.dip):null;
 if(label==="Fried Rice Choice")return productId==="RIC008"?lookup(CUSTOM_MENU_OPTIONS.rice):null;
 if(productId==="WRP003"&&label==="Sheekh Kebab Type")return ["Chicken Sheekh","Meat Sheekh","Chicken Sheekh Kebab","Meat Sheekh Kebab","Mixed Sheekh Kebab"].includes(value)?0:null;
 if(label==="Snack Choice"&&productId==="FEA003")return lookup(INCLUDED_SNACK_PRICES);
 if(TWO_SEASONING_ITEMS.has(productId)&&/^Seasoning [12]$/.test(label)||SINGLE_SEASONING_ITEMS.has(productId)&&label==="Seasoning 1")return value==="Peri Peri Salt"?50:lookup(SEASONING_PRICES);
 if(label==="Meal Fries Seasoning")return STANDARD_MEAL_UPGRADE_ITEMS.has(productId)?lookup(SEASONING_PRICES):null;
 if(/^Fries [12] Seasoning$/.test(label))return productId==="CHK005"?lookup(SEASONING_PRICES):null;
 const sideMatch=label.match(/^Meal Side ([12])( Seasoning)?$/);
 if(sideMatch){
  const separate=["BDL008","BWL001","BWL005"].includes(productId);
  if(sideMatch[1]!=="1"||!(productId.startsWith("KID")||separate||["FEA001","FEA002","FEA005"].includes(productId)))return null;
  if(sideMatch[2])return separate?null:productId.startsWith("KID")?(FRIES_SEASONINGS.has(value)?0:null):lookup(SEASONING_PRICES);
  const prices=productId.startsWith("KID")?{"Fries (Small)":0}:{"Fries":0,"Wedges":49,"Cheese Loaded Fries":99,"Cheese Loaded Wedges":149};
  return Object.prototype.hasOwnProperty.call(prices,value)?prices[value]:null;
 }
 const fixed={
  "Meal Upgrade":STANDARD_MEAL_UPGRADE_ITEMS.has(productId)&&value==="Fries & Drink (+£1.99)"?199:null,
  "Whole Chicken Meal Upgrade":productId==="CHK005"&&value==="2 Fries & Bottled Drink (+£6.50)"?650:null,
  "Cheese-Loaded Fries Upgrade":(()=>{const m=value.match(/^(\d+) portions?$/);return m&&Number(m[1])>=1&&Number(m[1])<=30?Number(m[1])*99:null;})()
 };
 if(Object.prototype.hasOwnProperty.call(fixed,label))return fixed[label];
 const bread={"Plain Naan":0,"Plain Pitta Bread":0,"Garlic Naan":99,"Peri Peri Pitta Bread":49};
 const canned={"Water":0,"Coke":0,"Diet Coke":0,"Pepsi":0,"Pepsi Max":0,"Tango Orange":0,"Tango Apple":0,"7UP":0,"Dr Pepper":0,"Lipton Ice Tea Lemon":0,"Lipton Ice Tea Peach":0,"Blackcurrant Fruit Shoot":0,"Orange Fruit Shoot":0,"Red Bull":100};
 const bottled=new Set(["Bottle Coke","Bottle Diet Coke","Bottle Pepsi","Bottle Pepsi Max","Bottle Tango","Bottle 7UP"]);
 if(label==="Premium Side"){
  if(["BWL002","BWL003"].includes(productId))return HALLOUMI_SIDES.includes(value)?(productId==="BWL002"&&value==="Chilli Cheese Bites (3 Pcs)"?299:0):null;
  return productId==="BWL004"&&MIXED_PLATTER_SIDES.includes(value)?0:null;
 }
 if(label==="Sheekh Kebab Type")return ["BWL001","BWL004"].includes(productId)&&["Chicken Sheekh","Meat Sheekh","Chicken Sheekh Kebab","Meat Sheekh Kebab","Mixed Sheekh Kebab"].includes(value)?0:null;
 if(["BWL004","BWL005","BGR003","WRP002"].includes(productId)&&label==="Doner Type")return ["Chicken Doner","Meat Doner","Mixed Doner"].includes(value)?0:null;
 if(productId==="BWL004"&&(label==="Dip 1"||label==="Dip 2"))return INCLUDED_DIP_CHOICES.has(value)?0:null;
 if(["Bread Choice","Bread 2 Choice"].includes(label))return Object.prototype.hasOwnProperty.call(bread,value)?(["FEA003","BWL001","BWL004","BWL005"].includes(productId)?0:bread[value]):null;
 if(label==="Bundle Side")return ["FEA001","FEA002","BDL001","BDL002","BDL003","BDL004"].includes(productId)?lookup(CHICKEN_SIDE_PRICES):null;
 if(label==="Meal Bottled Drink")return productId==="CHK005"&&bottled.has(value)?0:null;
 if(label==="Drink 1"||label==="Drink 2"){
  if(["PLT002","PLT008","BDL001","BDL002","BDL003","BDL004"].includes(productId))return bottled.has(value)?0:null;
 }
 if(label==="Meal Drink")return STANDARD_MEAL_UPGRADE_ITEMS.has(productId)?lookup(canned):null;
 if(["Drink 1","Drink 2"].includes(label))return lookup(canned);
 if(label==="Dessert"){if(value==="No Dessert")return 0;const match=Object.entries(MENU).find(([id,p])=>id.startsWith("DES")&&p[0]===value);return match?money(match[1][1]):null;}
 if(label==="Included Dips"){
  if(productId!=="PLT008")return null;
  const m=value.match(/^([1-6]) x (Plain Mayo|Garlic Mayo|BBQ|Tomato Ketchup|Peri Mayo|Spicy Mayo|Sweet Chilli|Hot Chilli)$/);
  return m?0:null;
 }
 if(label==="Optional Add-on"){
  if(!["NDL001","NDL002","DON001","DON002","DON003"].includes(productId))return null;
  let m=value.match(/^(\d+) x (.+)$/);if(!m)return null;const qty=Number(m[1]),name=m[2];if(!Number.isInteger(qty)||qty<1||qty>30)return null;
  const addon={"Fried Egg":99,"Fries":99,"Drink Can":99,"Plain Naan":99,"Plain Pitta Bread":99,"Garlic Naan":149,"Peri Peri Pitta Bread":99,"Mini Singara (4 Pcs)":119,"Vegetable Spring Roll (3 Pcs)":149,"Vegetable Samosa (3 Pcs)":149,"Vegetable Medium Singara (6 Pcs)":119};
  if(name.startsWith("Drink Can (")&&name.endsWith(")")){
   const selections=name.slice(11,-1).split(/,\s*/);let surcharge=0;
   let selectedCount=0;
   for(const selection of selections){const d=selection.match(/^(\d+) x (.+)$/);if(!d||!Object.prototype.hasOwnProperty.call(canned,d[2]))return null;const selected=Number(d[1]);if(!Number.isInteger(selected)||selected<1)return null;selectedCount+=selected;surcharge+=selected*canned[d[2]];}
   if(selectedCount!==qty)return null;
   return qty*99+surcharge;
  }
  return Object.prototype.hasOwnProperty.call(addon,name)?qty*addon[name]:null;
 }
 // Preserve every existing free customisation label; reject invented labels.
 const freeLabels=new Set(["Doner Type","Doner Spice","Sheekh Kebab Type","Premium Side","Chicken Portion","Wing Cooking","Snack Choice","Chicken Flavour","Wing Flavour","Flavour 1","Flavour 2","Chicken 1 Flavour","Chicken 2 Flavour","Wings Flavour 1","Wings Flavour 2","Seasoning 1","Seasoning 2","Seasoning 3","Seasoning 4","Drizzle","Side","Dip 1","Dip 2","Dip 3","Dip 4","Dip 5","Dip 6","Meal Fries Seasoning","Fries 1 Seasoning","Fries 2 Seasoning"]);
 if(freeLabels.has(label))return value&&value.length<=200?0:null;
 return null;
}

const INCLUDED_DIP_CHOICES=new Set(["Plain Mayo","Garlic Mayo","BBQ","Tomato Ketchup","Peri Mayo","Spicy Mayo","Sweet Chilli","Hot Chilli"]);
function validNewMenuItemOptions(id,options){
 const labels=options.map(option=>option?.label);
 if(CRISPY_BUNDLES.has(id)){
  const expected=["Wings or Tenders","Fries Seasoning","Dip 1","Drink 1"];
  return options.length===expected.length&&expected.every(label=>labels.includes(label))&&INCLUDED_DIP_CHOICES.has(options.find(option=>option.label==="Dip 1")?.value);
 }
 if(LOADED_SIDES.has(id)){
  const extras=options.filter(option=>option.label==="Loaded Extra");
  return labels.filter(label=>label==="Fries Seasoning").length===1&&
   labels.length===extras.length+1&&extras.length<=(id==="FRS012"?0:2)&&new Set(extras.map(option=>option.value)).size===extras.length;
 }
 if(id==="SD016")return options.length===1&&options[0]?.label==="Dip 1"&&INCLUDED_DIP_CHOICES.has(options[0]?.value);
 const count=label=>labels.filter(selected=>selected===label).length;
 if(TWO_SEASONING_ITEMS.has(id)&&[1,2].some(n=>count("Seasoning "+n)!==1))return false;
 const flavourPairs = ["PLT001","PLT003","PLT009","BDL002","BDL004","BDL005"].includes(id)?[["Flavour 1","Flavour 2"]]:
  id==="PLT010"?[["Chicken 1 Flavour","Chicken 2 Flavour"]]:
  id==="PLT008"?[["Chicken 1 Flavour","Chicken 2 Flavour"],["Wings Flavour 1","Wings Flavour 2"]]:[];
 const chickenFlavours=new Set(["Plain","Garlic Parmesan (Classic)","Sticky BBQ (Classic)","Peri Peri (Mild)","Buffalo (Mild)","Honey Sriracha (Mild)","Smoky Cajun (Mild)","Spicy Algerian (Mild)","Mango Habanero (Hot)","Volcano (Hot)","Spicy BBQ (Hot)","Peri Peri (Hot)","Naga Sauce (Extra Hot)"]);
 for(const pair of flavourPairs){
  if(pair.some(label=>count(label)!==1))return false;
  const values=pair.map(label=>options.find(o=>o.label===label)?.value);
  if(values.some(value=>!chickenFlavours.has(value))||values[0]===values[1])return false;
 }
 if(SINGLE_SEASONING_ITEMS.has(id)&&count("Seasoning 1")!==1)return false;
 if(DONER_ITEMS.has(id)&&(count("Doner Add-on")||count("Doner Drink"))){
  if(["Doner Spice","Doner Add-on","Doner Drink"].some(label=>count(label)!==1)||options.length!==3)return false;
 }
 if(STANDALONE_PAID_DIP_ITEMS.has(id)&&[1,2,3].some(n=>count("Extra Dip "+n)>1))return false;
 const custom=/^(BGR00[1-4]|WRP00[1-3])$/.test(id);
 if(custom){
  const allowed=["Choose Your Sauce","Extra","Sheekh Kebab Type","Meal Upgrade","Meal Fries Seasoning","Meal Drink"];
  if(["BGR001","WRP001","WRP003"].includes(id))allowed.push("Extra Dip 1","Extra Dip 2","Extra Dip 3");
  if(["BGR003","WRP002"].includes(id))allowed.push("Doner Type");
  const extras=options.filter(option=>option?.label==="Extra").map(option=>option.value);
  if(count("Choose Your Sauce")!==1||count("Sheekh Kebab Type")!==(id==="WRP003"?1:0)||
     [1,2,3].some(n=>count("Extra Dip "+n)>1)||extras.length>4||
     new Set(extras).size!==extras.length||labels.some(label=>!allowed.includes(label)))return false;
  if(id==="WRP003"&&(!extras.length||extras.includes("No Extras")&&extras.length!==1))return false;
  if(["BGR003","WRP002"].includes(id)&&(count("Doner Type")!==1||extras.length))return false;
 }

 if(id==="RIC008"&&(count("Fried Rice Choice")!==1||
    labels.some(label=>!["Fried Rice Choice","Meal Upgrade","Meal Fries Seasoning","Meal Drink"].includes(label))))return false;
 if(id==="FEA003"&&count("Snack Choice")!==1)return false;
 if(["FEA001","FEA002","FEA005"].includes(id)&&["Meal Side 1","Meal Side 1 Seasoning"].some(label=>count(label)!==1))return false;
 if(["BDL008","BWL001","BWL005"].includes(id)&&count("Meal Side 1")!==1)return false;
 if(["BWL001","BWL004"].includes(id)&&count("Sheekh Kebab Type")!==1)return false;
 if(["BWL004","BWL005"].includes(id)&&["Doner Type","Doner Spice"].some(label=>count(label)!==1))return false;
 if(id==="BWL004"&&["Bread Choice","Dip 1","Dip 2"].some(label=>count(label)!==1))return false;
 if(id==="BWL004"&&(count("Premium Side")!==2||options.find(o=>o.label==="Dip 1")?.value===options.find(o=>o.label==="Dip 2")?.value))return false;
 const mealLabels=STANDARD_MEAL_UPGRADE_ITEMS.has(id)?["Meal Upgrade","Meal Fries Seasoning","Meal Drink"]:
  id==="CHK005"?["Whole Chicken Meal Upgrade","Fries 1 Seasoning","Fries 2 Seasoning","Meal Bottled Drink"]:[];
 const mealCounts=mealLabels.map(count);
 return mealCounts.every(n=>n===0)||mealCounts.every(n=>n===1);
}
const FIRST_WINGS_REWARD_NAME="6 free fried wings";
function hungryFoxOrderingOpen(now=new Date()){if(now>=new Date('2026-12-14T23:38:00Z')&&now<new Date('2026-12-15T00:00:00Z'))return true;const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(now);const hour=Number(parts.find(p=>p.type==='hour').value),minute=Number(parts.find(p=>p.type==='minute').value);return hour*60+minute>=600&&hour*60+minute<1350;}
async function create(req,env,o){if(!hungryFoxOrderingOpen())return out({error:'Online ordering is currently closed. We reopen at 10:00 AM UK time.'},403,o);if(!env.STRIPE_SECRET_KEY)return out({error:"Stripe secret key is not configured on this Worker."},503,o);let b;try{b=await req.json();}catch{return out({error:"Invalid order details."},400,o);}const c=b.customer||{},items=b.items;if(!c.name||!c.phone||!c.email||!c.postcode||!c.address||!Array.isArray(items)||!items.length)return out({error:"Complete your delivery details and basket."},400,o);if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email))return out({error:"Enter a valid email address."},400,o);
let subtotal=0,rows=[];for(const it of items){const p=MENU[it.productId],q=Number(it.quantity);if(!p||!Number.isInteger(q)||q<1||q>30)return out({error:"An item in your basket could not be verified. Refresh and try again."},400,o);let extra=0;const pricedOptions=[];const opts=Array.isArray(it.options)?it.options:[];if(it.options!==undefined&&!Array.isArray(it.options))return out({error:"Item options could not be verified."},400,o);if(!validNewMenuItemOptions(it.productId,opts)){
 if(CRISPY_BUNDLES.has(it.productId)&&opts.some(option=>option?.label==="Wings or Tenders"&&option.value==="3 Wings")&&!opts.some(option=>option?.label==="Wings Type")){
  return out({error:"Please remove and re-add your crispy chicken bundle, then choose baked or fried wings."},400,o);
 }
 return out({error:"Check your item choices before checkout."},400,o);
}for(const x of opts){if(!x||typeof x!=="object"||typeof x.label!=="string"||typeof x.value!=="string")return out({error:"An item option could not be verified."},400,o);const cents=serverOptionPricePence(it.productId,x);if(!Number.isInteger(cents)||cents<0)return out({error:"An item option could not be verified. Please refresh your basket and try again."},400,o);extra+=cents;
 pricedOptions.push(x.label+": "+x.value+" — £"+(cents/100).toFixed(2)+(cents===0?" included":" add-on"));
}const unit=Math.round(p[1]*100)+extra;subtotal+=unit*q;const optionDescription=opts.map(x=>String(x.label||"")+": "+String(x.value||"")).join(", ");rows.push({name:p[0],description:optionDescription,receiptDescription:pricedOptions.join("\n"),unit,quantity:q});}
let reward=null,reservedRewardId="";
if(b.rewardId){
 const session=await readLoyaltyToken(req,env);
 if(!session||!env.LOYALTY_DB)return out({error:"Sign in to use a Fox Rewards reward."},401,o);
 if(subtotal<2000)return out({error:"Fox Rewards can be used on orders with at least £20 in food items."},400,o);
 reward=await env.LOYALTY_DB.prepare("SELECT id,customer_id,reward_code,reward_name FROM loyalty_rewards WHERE id=? AND status='available'").bind(String(b.rewardId)).first();
 if(!reward||reward.customer_id!==session.sub||session.email!==String(c.email).trim().toLowerCase())return out({error:"That reward is not available on this account."},400,o);
 const now=Math.floor(Date.now()/1000);
 const held=await env.LOYALTY_DB.prepare("INSERT INTO loyalty_reward_reservations(reward_id,expires_at) VALUES(?,?) ON CONFLICT(reward_id) DO UPDATE SET stripe_session_id=NULL,expires_at=excluded.expires_at,created_at=CURRENT_TIMESTAMP WHERE loyalty_reward_reservations.expires_at<?").bind(reward.id,now+1800,now).run();
 if(!held.meta||held.meta.changes!==1)return out({error:"That reward is already being used in another checkout. Please try again shortly."},409,o);
 reservedRewardId=reward.id;
 const rewardItem=({FREE_6_WINGS:FIRST_WINGS_REWARD_NAME+" (Fox Rewards)",FREE_6_TENDERS:"Free 6 tenders (Fox Rewards)",FREE_HALF_CHICKEN:"Free half chicken (Fox Rewards)",FREE_WINGS_TENDERS:"Free 6 wings + 6 tenders (Fox Rewards)"})[reward.reward_code];
 if(!rewardItem){await env.LOYALTY_DB.prepare("DELETE FROM loyalty_reward_reservations WHERE reward_id=?").bind(reward.id).run();return out({error:"This reward is not configured for checkout."},400,o);}
 rows.push({name:rewardItem,description:"Fox Rewards redemption",unit:0,quantity:1});
}
const websiteDiscountPercent=reward?0:(subtotal>=3000?25:(subtotal>=2000?20:0));const websiteDiscountPence=Math.round(subtotal*websiteDiscountPercent/100);
// Apply the website offer to food prices without creating Stripe coupons.
if(websiteDiscountPence>0){
 let remaining=websiteDiscountPence,remainingFood=subtotal;
 const discounted=[];
 for(const row of rows){
  if(row.unit<=0){discounted.push(row);continue;}
  const rowTotal=row.unit*row.quantity;
  const share=remainingFood===rowTotal?remaining:Math.floor(websiteDiscountPence*rowTotal/subtotal);
  const discount=Math.min(share,remaining);
  remaining-=discount;remainingFood-=rowTotal;
  const base=Math.floor(discount/row.quantity),remainder=discount%row.quantity;
  if(row.quantity>remainder)discounted.push({...row,originalUnit:row.unit,unit:row.unit-base,quantity:row.quantity-remainder});
  if(remainder)discounted.push({...row,originalUnit:row.unit,unit:row.unit-base-1,quantity:remainder});
 }
 if(remaining!==0||discounted.some(x=>x.unit<0))return out({error:"Unable to calculate the website discount. Please try again."},500,o);
 rows=discounted;
}
const d=await quote(c.postcode,subtotal/100);if(!d.available)return out({error:d.message},400,o);if(d.totalDeliveryAndSurcharge)rows.push({name:"Delivery and minimum-order adjustment",description:"Delivery zone: "+d.zone,unit:Math.round(d.totalDeliveryAndSurcharge*100),quantity:1});
const form=new URLSearchParams();form.set("mode","payment");const checkoutOrigin=req.headers.get("Origin")==="https://hungryfox-loyalty-test.pages.dev"?"https://hungryfox-loyalty-test.pages.dev":"https://thehungryfox.co.uk";form.set("success_url",checkoutOrigin+"/?payment=success&session_id={CHECKOUT_SESSION_ID}");form.set("cancel_url",checkoutOrigin+"/?payment=cancelled");form.set("customer_email",c.email);form.set("phone_number_collection[enabled]","true");form.set("metadata[customer_name]",String(c.name).slice(0,200));form.set("metadata[customer_phone]",String(c.phone).slice(0,80));form.set("metadata[customer_email]",String(c.email).slice(0,200));form.set("metadata[postcode]",String(c.postcode).slice(0,20));form.set("metadata[delivery_address]",String(c.address).slice(0,400));form.set("metadata[notes]",String(c.notes||"").slice(0,500));form.set("metadata[delivery_zone]",d.zone);form.set("metadata[order_source]","website");form.set("metadata[website_discount_percent]",String(websiteDiscountPercent));form.set("metadata[website_discount_pence]",String(websiteDiscountPence));if(reward){form.set("metadata[loyalty_reward_id]",reward.id);form.set("metadata[loyalty_reward_code]",reward.reward_code);}try{rows.forEach((x,i)=>{form.set("line_items["+i+"][price_data][currency]","gbp");form.set("line_items["+i+"][price_data][product_data][name]",x.name);const parts=splitReceiptOptions(x.receiptDescription ?? x.description);if(x.originalUnit!==undefined){form.set("line_items["+i+"][price_data][product_data][metadata][receipt_original_unit]",String(x.originalUnit));}if(parts.length){form.set("line_items["+i+"][price_data][product_data][description]",splitReceiptOptions(x.description)[0]);parts.forEach((part,j)=>form.set("line_items["+i+"][price_data][product_data][metadata][receipt_option_"+String(j).padStart(2,"0")+"]",part));form.set("line_items["+i+"][price_data][product_data][metadata][receipt_option_count]",String(parts.length));}form.set("line_items["+i+"][price_data][unit_amount]",String(x.unit));form.set("line_items["+i+"][quantity]",String(x.quantity));});}catch(e){if(reservedRewardId)await env.LOYALTY_DB.prepare("DELETE FROM loyalty_reward_reservations WHERE reward_id=?").bind(reservedRewardId).run();return out({error:"This item has an unusually large number of customisations. Please contact the restaurant."},400,o);}
const r=await fetch("https://api.stripe.com/v1/checkout/sessions",{method:"POST",headers:{Authorization:"Bearer "+env.STRIPE_SECRET_KEY,"Content-Type":"application/x-www-form-urlencoded"},body:form});const data=await r.json();if(!r.ok){if(reservedRewardId)await env.LOYALTY_DB.prepare("DELETE FROM loyalty_reward_reservations WHERE reward_id=?").bind(reservedRewardId).run();return out({error:data.error?.message||"Stripe checkout failed."},502,o);}if(reservedRewardId)await env.LOYALTY_DB.prepare("UPDATE loyalty_reward_reservations SET stripe_session_id=? WHERE reward_id=?").bind(data.id,reservedRewardId).run();return out({url:data.url},200,o);}
async function verify(raw,sig,secret){if(!secret||!sig)return false;const parts=Object.fromEntries(sig.split(",").map(x=>x.split("=",2)));if(!parts.t||Math.abs(Date.now()/1000-Number(parts.t))>300)return false;const k=await crypto.subtle.importKey("raw",new TextEncoder().encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);const v=await crypto.subtle.sign("HMAC",k,new TextEncoder().encode(parts.t+"."+raw));const hex=[...new Uint8Array(v)].map(x=>x.toString(16).padStart(2,"0")).join("");return (parts.v1||"").split(",").includes(hex);}
function splitReceiptOptions(value){const chunks=[];let current="";const encoder=new TextEncoder();for(const char of String(value||"")){if(encoder.encode(current+char).length>450){chunks.push(current);current=char;}else current+=char;if(chunks.length>=40)throw new Error("Too many item customisations");}if(current)chunks.push(current);return chunks;}
function readReceiptOptions(product){if(!product)return "";const meta=product.metadata||{};if(meta.receipt_option_count!==undefined){const count=Number(meta.receipt_option_count);if(!Number.isInteger(count)||count<1||count>40)throw new Error("Invalid receipt option count");let result="";for(let j=0;j<count;j++){const key="receipt_option_"+String(j).padStart(2,"0");if(typeof meta[key]!=="string")throw new Error("Missing receipt options: "+key);result+=meta[key];}return result;}return String(product.description||"");}
async function savePaidKitchenOrder(session,env){
 if(!env.DB)throw new Error("Orders database is not bound");
 const m=session.metadata||{};
 if(m.order_source!=="website")return;
 const existing=await env.DB.prepare("SELECT id FROM orders WHERE stripe_session_id=?").bind(session.id).first();
 if(existing)return; // Webhook retries must not create duplicate orders or items.
 const response=await fetch("https://api.stripe.com/v1/checkout/sessions/"+encodeURIComponent(session.id)+"/line_items?limit=100&expand%5B%5D=data.price.product",{headers:{Authorization:"Bearer "+env.STRIPE_SECRET_KEY}});
 if(!response.ok)throw new Error("Could not retrieve paid order items from Stripe");
 const payload=await response.json();
 if(payload.has_more)throw new Error("Order exceeds first Stripe line-item page");
 const lines=payload.data||[];
 const orderId=crypto.randomUUID();
 const total=Number(session.amount_total||0);
 const lineProductName=x=>String(x.price&&x.price.product&&typeof x.price.product==="object"&&x.price.product.name||x.description||"Hungry Fox item");
 const adjustment=lines.filter(x=>lineProductName(x)==="Delivery and minimum-order adjustment").reduce((sum,x)=>sum+Number(x.amount_total||0),0);
 const insert=env.DB.prepare("INSERT OR IGNORE INTO orders (id,stripe_session_id,order_reference,customer_name,customer_phone,customer_email,delivery_address,postcode,delivery_zone,notes,subtotal_pence,delivery_pence,total_pence,payment_status,kitchen_status) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,'paid','NEW')").bind(orderId,session.id,session.id.slice(-8).toUpperCase(),String(m.customer_name||"Customer"),String(m.customer_phone||""),String(session.customer_details?.email||session.customer_email||m.customer_email||""),String(m.delivery_address||""),String(m.postcode||""),String(m.delivery_zone||""),String(m.notes||""),total-adjustment,adjustment,total);
 const itemStatements=lines.filter(x=>lineProductName(x)!=="Delivery and minimum-order adjustment").map(x=>{
  const label=lineProductName(x);
  const product=x.price?.product;
  const optionText=readReceiptOptions(typeof product==="object"?product:null);
  const originalUnit=product?.metadata?.receipt_original_unit;
  const percent=String(m.website_discount_percent||"");
  const receiptText=/^(20|25)$/.test(percent)&&/^[0-9]+$/.test(originalUnit)
    ? "@offer "+percent+" "+originalUnit+"\n"+optionText
    : optionText;
  return env.DB.prepare("INSERT INTO order_items(order_id,product_name,quantity,unit_price_pence,options) SELECT ?,?,?,?,? WHERE EXISTS (SELECT 1 FROM orders WHERE id=?)").bind(orderId,label,Number(x.quantity||1),Math.round(Number(x.amount_subtotal||0)/Math.max(1,Number(x.quantity||1))),receiptText,orderId);
 });
 await env.DB.batch([insert,...itemStatements]);
}

function firstWingsRewardStatement(db,email){
 return db.prepare("INSERT OR IGNORE INTO loyalty_rewards(id,customer_id,milestone_order,reward_code,reward_name) SELECT ?,id,2,'FREE_6_WINGS',? FROM loyalty_customers WHERE email=? AND order_count>=1").bind(crypto.randomUUID(),FIRST_WINGS_REWARD_NAME,email);
}
async function availableLoyaltyRewards(db,customerId,email){
 // Accounts that had one qualifying order before this change can claim their reward when they return.
 await firstWingsRewardStatement(db,email).run();
 return db.prepare("SELECT id,reward_code,CASE WHEN reward_code='FREE_6_WINGS' THEN ? ELSE reward_name END AS reward_name,milestone_order,earned_at FROM loyalty_rewards WHERE customer_id=? AND status='available' AND NOT EXISTS (SELECT 1 FROM loyalty_reward_reservations rr WHERE rr.reward_id=loyalty_rewards.id AND rr.expires_at>?) ORDER BY milestone_order").bind(FIRST_WINGS_REWARD_NAME,customerId,Math.floor(Date.now()/1000)).all();
}
async function recordLoyaltyPaidOrder(s,env){
 if(!env.LOYALTY_DB)return;
 const m=s.metadata||{};if(m.order_source!=="website")return;
 const email=String(s.customer_details?.email||s.customer_email||m.customer_email||"").trim().toLowerCase();
 if(!email||!s.id)return;
 const customerId=crypto.randomUUID(),orderId=crypto.randomUUID();
 const statements=[
  env.LOYALTY_DB.prepare("INSERT INTO loyalty_customers(id,email,customer_name) VALUES(?,?,?) ON CONFLICT(email) DO NOTHING").bind(customerId,email,String(m.customer_name||"Customer").slice(0,200)),
  env.LOYALTY_DB.prepare("INSERT OR IGNORE INTO loyalty_orders(id,customer_id,stripe_session_id,amount_paid_pence) SELECT ?,id,?,? FROM loyalty_customers WHERE email=?").bind(orderId,s.id,Number(s.amount_total||0),email),
  env.LOYALTY_DB.prepare("UPDATE loyalty_customers SET order_count=MIN(5,(SELECT COUNT(*) FROM loyalty_orders WHERE customer_id=loyalty_customers.id AND refunded_at IS NULL)) WHERE email=?").bind(email),
  firstWingsRewardStatement(env.LOYALTY_DB,email),
  env.LOYALTY_DB.prepare("INSERT OR IGNORE INTO loyalty_rewards(id,customer_id,milestone_order,reward_code,reward_name) SELECT ?,id,3,'FREE_6_TENDERS','Free 6 tenders' FROM loyalty_customers WHERE email=? AND order_count>=3").bind(crypto.randomUUID(),email),
  env.LOYALTY_DB.prepare("INSERT OR IGNORE INTO loyalty_rewards(id,customer_id,milestone_order,reward_code,reward_name) SELECT ?,id,4,'FREE_HALF_CHICKEN','Free half chicken' FROM loyalty_customers WHERE email=? AND order_count>=4").bind(crypto.randomUUID(),email),
  env.LOYALTY_DB.prepare("INSERT OR IGNORE INTO loyalty_rewards(id,customer_id,milestone_order,reward_code,reward_name) SELECT ?,id,5,'FREE_WINGS_TENDERS','Free 6 wings + 6 tenders' FROM loyalty_customers WHERE email=? AND order_count>=5").bind(crypto.randomUUID(),email)
 ];
 await env.LOYALTY_DB.batch(statements);
}
async function finalizeLoyaltyReward(session,env){
 const rewardId=session.metadata?.loyalty_reward_id;if(!rewardId||!env.LOYALTY_DB)return;
 const order=await env.LOYALTY_DB.prepare("SELECT id FROM loyalty_orders WHERE stripe_session_id=?").bind(session.id).first();
 if(!order)return;
 await env.LOYALTY_DB.batch([
  env.LOYALTY_DB.prepare("UPDATE loyalty_rewards SET status='redeemed',redeemed_at=CURRENT_TIMESTAMP,redeemed_order_id=? WHERE id=? AND status='available'").bind(order.id,rewardId),
  env.LOYALTY_DB.prepare("DELETE FROM loyalty_reward_reservations WHERE reward_id=?").bind(rewardId)
 ]);
}
async function releaseLoyaltyReward(session,env){
 const rewardId=session.metadata?.loyalty_reward_id;if(!rewardId||!env.LOYALTY_DB)return;
 await env.LOYALTY_DB.prepare("DELETE FROM loyalty_reward_reservations WHERE reward_id=? AND stripe_session_id=?").bind(rewardId,session.id).run();
}
async function sendOrderEmailOnce(env,sessionId,kind,payload){
 if(!env.DB)throw new Error("Email delivery ledger database unavailable");
 await env.DB.prepare("CREATE TABLE IF NOT EXISTS order_email_delivery (stripe_session_id TEXT NOT NULL, kind TEXT NOT NULL, sent_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY(stripe_session_id,kind))").run();
 const existing=await env.DB.prepare("SELECT 1 AS sent FROM order_email_delivery WHERE stripe_session_id=? AND kind=?").bind(sessionId,kind).first();
 if(existing)return;
 const response=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+env.RESEND_API_KEY,"Content-Type":"application/json","Idempotency-Key":"hf-"+sessionId+"-"+kind},body:JSON.stringify(payload)});
 if(!response.ok)throw new Error("Order "+kind+" email failed with status "+response.status);
 await env.DB.prepare("INSERT OR IGNORE INTO order_email_delivery(stripe_session_id,kind) VALUES(?,?)").bind(sessionId,kind).run();
}
async function hook(req,env){const raw=await req.text();if(!await verify(raw,req.headers.get("Stripe-Signature"),env.STRIPE_WEBHOOK_SECRET))return new Response("Invalid signature",{status:400});const e=JSON.parse(raw);if(["refund.created","refund.updated","refund.failed","charge.refunded"].includes(e.type)){
 // Stripe signs these events. Reconcile the ledger without modifying fulfillment.
 const obj=e.data?.object||{};
 const refunds=e.type==="charge.refunded"?(obj.refunds?.data||[]):[obj];
 for(const refund of refunds){
  if(typeof refund.id!=="string"||!/^(?:re|pyr)_/.test(refund.id))continue;
  const key=refund.metadata?.hungryfox_refund_key;
  const status=refund.status==="succeeded"?"succeeded":refund.status==="failed"?"failed":refund.status==="canceled"?"canceled":"pending";
  if(env.DB){
   if(key)await env.DB.prepare("UPDATE order_refunds SET stripe_refund_id=?,status=?,updated_at=CURRENT_TIMESTAMP WHERE idempotency_key=?").bind(refund.id,status,key).run();
   else await env.DB.prepare("UPDATE order_refunds SET status=?,updated_at=CURRENT_TIMESTAMP WHERE stripe_refund_id=?").bind(status,refund.id).run();
  }
 }
 // Stripe-dashboard refunds have no Hungry Fox idempotency metadata.
 // Find their paid website order and reconcile Stripe and Fox Rewards immediately.
 if(env.DB&&env.STRIPE_SECRET_KEY){
  const pi=obj.payment_intent||obj.refunds?.data?.[0]?.payment_intent;
  if(typeof pi==="string"&&pi.startsWith("pi_")){
   try{
    const sessions=await stripeRefundRequest("checkout/sessions?payment_intent="+encodeURIComponent(pi)+"&limit=2",env);
    if(sessions.has_more||sessions.data?.length>1)throw new Error("Ambiguous checkout session for Stripe refund");
    const session=sessions.data?.[0];
    if(session?.id){
     const order=await env.DB.prepare("SELECT id,stripe_session_id,total_pence,order_reference,kitchen_status,customer_email FROM orders WHERE stripe_session_id=? AND payment_status='paid'").bind(session.id).first();
     if(order){const state=await refundState(env,order);
      if(order.kitchen_status==="CANCELLED"){
       await sendCancellationNotice(env,order);
       if(state.refundable_pence>0&&!state.pending_pence&&(e.type==="charge.refunded"||refunds.some(r=>r.status==="succeeded"))){
        const result=await kitchenRefund({json:async()=>({confirm:true})},env,order.id,true);
        if(result.status>=500)throw new Error("Cancellation refund needs retry");
       }
      }
     }
    }
   }catch(err){console.error("Stripe refund reconciliation failed; webhook retry needed:",err);return new Response("Refund reconciliation failed; retry webhook",{status:500})}
  }
 }
 return new Response("ok");
}
if(e.type==="checkout.session.expired"){await releaseLoyaltyReward(e.data.object,env);return new Response("ok");}if(["checkout.session.completed","checkout.session.async_payment_succeeded"].includes(e.type)){const s=e.data.object;if(s.payment_status==="paid"){const m=s.metadata||{};try{await savePaidKitchenOrder(s,env);await recordLoyaltyPaidOrder(s,env);await finalizeLoyaltyReward(s,env);}catch(err){console.error("Paid order processing failed:",err);return new Response("Paid order processing failed; retry webhook",{status:500});}if(env.RESEND_API_KEY){try{const lr=await fetch("https://api.stripe.com/v1/checkout/sessions/"+s.id+"/line_items?limit=100",{headers:{Authorization:"Bearer "+env.STRIPE_SECRET_KEY}});const ld=await lr.json();const items=(ld.data||[]).map(x=>({name:String(x.price&&x.price.product&&typeof x.price.product==="object"&&x.price.product.name||x.description||"Hungry Fox item"),quantity:x.quantity,amount:(x.amount_total/100).toFixed(2)}));const order=items.map(x=>x.name+" x "+x.quantity+" — £"+x.amount).join("\n");const total="£"+(s.amount_total/100).toFixed(2);const reference=s.id.slice(-8).toUpperCase();const text="PAID WEBSITE ORDER\n\n"+order+"\n\nTotal: "+total+"\nCustomer: "+(m.customer_name||"") +"\nPhone: "+(m.customer_phone||"")+"\nEmail: "+(m.customer_email||"")+"\nAddress: "+(m.delivery_address||"")+"\nPostcode: "+(m.postcode||"")+"\nNotes: "+(m.notes||"");await sendOrderEmailOnce(env,s.id,"kitchen",{from:"The Hungry Fox <orders@thehungryfox.co.uk>",to:["thehungryfox2026@gmail.com"],subject:"🔔 NEW PAID ORDER — "+reference+" — "+(m.customer_name||"Customer"),text,html:renderKitchenOrderEmail(items,total,reference,m)});const customerEmail=s.customer_details?.email||s.customer_email||m.customer_email; if(customerEmail){const itemRows=items.map(x=>"<tr><td style='padding:10px 0;border-bottom:1px solid #eee'>"+escapeHtml(x.name)+" × "+x.quantity+"</td><td style='padding:10px 0;border-bottom:1px solid #eee;text-align:right'>£"+x.amount+"</td></tr>").join("");const html="<div style='font-family:Arial,sans-serif;color:#242424;max-width:600px;margin:auto'><div style='background:#f7f0e5;padding:18px 24px;text-align:center'><table role='presentation' align='center' cellpadding='0' cellspacing='0' border='0' style='margin:0 auto'><tr><td style='vertical-align:middle;padding-right:12px'><img src='https://thehungryfox.co.uk/hungry-fox-logo-dark.png' width='58' height='58' alt='The Hungry Fox logo' style='display:block;width:58px;height:58px;object-fit:contain;border:0'></td><td style='vertical-align:middle;text-align:left'><h1 style='color:#211b18;font-size:24px;line-height:1.2;margin:0;letter-spacing:1px'>THE HUNGRY FOX</h1></td></tr></table></div><div style='padding:24px'><h2 style='color:#d87518'>Thanks for your order!</h2><p>Hi "+escapeHtml(m.customer_name||"there")+",</p><p>Your payment has been received and your order is confirmed. Our kitchen will prepare it fresh for delivery.</p><p><strong>Order reference:</strong> "+reference+"</p><table style='width:100%;border-collapse:collapse'>"+itemRows+"<tr><td style='padding:14px 0;font-weight:bold'>Total paid</td><td style='padding:14px 0;text-align:right;font-weight:bold'>"+total+"</td></tr></table><p><strong>Delivery address</strong><br>"+escapeHtml(m.delivery_address||"")+", "+escapeHtml(m.postcode||"")+"</p><p>Thank you for choosing The Hungry Fox!</p><p style='color:#777;font-size:12px'>This email confirms your website order and payment.</p></div></div>";await sendOrderEmailOnce(env,s.id,"customer",{from:"The Hungry Fox <orders@thehungryfox.co.uk>",to:[customerEmail],subject:"Your Hungry Fox order is confirmed — "+reference,text:"Hi "+(m.customer_name||"there")+",\n\nThanks for your order. Your payment of "+total+" has been received and your order is confirmed. Our kitchen will prepare it fresh for delivery.\n\nOrder reference: "+reference+"\n\n"+order+"\n\nTotal paid: "+total+"\nDelivery address: "+(m.delivery_address||"")+", "+(m.postcode||"")+"\n\nThank you for choosing The Hungry Fox!",html});}}catch(err){console.error("Order email retry required:",err);return new Response("Email delivery pending; retry webhook",{status:500});}}}}return new Response("ok");}
async function loyaltyRequestCode(req,env,o){
 if(!env.LOYALTY_DB||!env.RESEND_API_KEY||!env.LOYALTY_OTP_SECRET)return out({error:"Loyalty sign-in is not configured yet."},503,o);
 let b;try{b=await req.json();}catch{return out({error:"Enter your email address."},400,o);}
 const email=String(b.email||"").trim().toLowerCase();
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>200)return out({error:"Enter a valid email address."},400,o);
 const now=Math.floor(Date.now()/1000);
 const prior=await env.LOYALTY_DB.prepare("SELECT sent_at FROM loyalty_otps WHERE email=?").bind(email).first();
 if(prior&&now-Number(prior.sent_at)<60)return out({error:"Please wait a minute before requesting another code."},429,o);
 const code=String(crypto.getRandomValues(new Uint32Array(1))[0]%1000000).padStart(6,"0");
 const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(email+":"+code+":"+env.LOYALTY_OTP_SECRET));
 const hash=Array.from(new Uint8Array(digest)).map(x=>x.toString(16).padStart(2,"0")).join("");
 await env.LOYALTY_DB.prepare("INSERT INTO loyalty_otps(email,code_hash,expires_at,attempts,sent_at) VALUES(?,?,?,0,?) ON CONFLICT(email) DO UPDATE SET code_hash=excluded.code_hash,expires_at=excluded.expires_at,attempts=0,sent_at=excluded.sent_at").bind(email,hash,now+600,now).run();
 const sent=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+env.RESEND_API_KEY,"Content-Type":"application/json"},body:JSON.stringify({from:"The Hungry Fox <orders@thehungryfox.co.uk>",to:[email],subject:"Your Hungry Fox sign-in code",text:"Your Hungry Fox loyalty sign-in code is "+code+". It expires in 10 minutes. If you did not request this, you can ignore this email."})});
 if(!sent.ok){console.error("Loyalty OTP email failed:",await sent.text());return out({error:"We could not send your sign-in code. Please try again shortly."},502,o);}
 return out({ok:true,message:"A six-digit verification code has been sent to your email."},200,o);
}
async function loyaltyVerifyCode(req,env,o){
 if(!env.LOYALTY_DB||!env.LOYALTY_OTP_SECRET)return out({error:"Loyalty sign-in is not configured yet."},503,o);
 let b;try{b=await req.json();}catch{return out({error:"Enter your email and code."},400,o);}
 const email=String(b.email||"").trim().toLowerCase(),code=String(b.code||"").trim();
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||!/^\d{6}$/.test(code))return out({error:"Enter the email and six-digit code."},400,o);
 const row=await env.LOYALTY_DB.prepare("SELECT code_hash,expires_at,attempts FROM loyalty_otps WHERE email=?").bind(email).first();
 const now=Math.floor(Date.now()/1000);
 if(!row||now>Number(row.expires_at)||Number(row.attempts)>=5){await env.LOYALTY_DB.prepare("DELETE FROM loyalty_otps WHERE email=?").bind(email).run();return out({error:"That code has expired. Request a new one."},400,o);}
 const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(email+":"+code+":"+env.LOYALTY_OTP_SECRET));
 const hash=Array.from(new Uint8Array(digest)).map(x=>x.toString(16).padStart(2,"0")).join("");
 if(hash!==row.code_hash){await env.LOYALTY_DB.prepare("UPDATE loyalty_otps SET attempts=attempts+1 WHERE email=?").bind(email).run();return out({error:"That code is not correct."},400,o);}
 await env.LOYALTY_DB.prepare("DELETE FROM loyalty_otps WHERE email=?").bind(email).run();
 await env.LOYALTY_DB.prepare("INSERT INTO loyalty_customers(id,email,customer_name) VALUES(?,?,?) ON CONFLICT(email) DO NOTHING").bind(crypto.randomUUID(),email,"Customer").run();
 const customer=await env.LOYALTY_DB.prepare("SELECT id,email,customer_name,order_count FROM loyalty_customers WHERE email=?").bind(email).first();
 if(!customer)return out({error:"We could not create your rewards account. Please try again."},503,o);
 const rewards=await availableLoyaltyRewards(env.LOYALTY_DB,customer.id,email);
 const token=await createLoyaltyToken(customer,env);
 return out({token,expiresIn:604800,customer:{name:customer.customer_name,orders:customer.order_count},rewards:rewards.results||[]},200,o);
}
function base64url(bytes){let binary="";for(const b of bytes)binary+=String.fromCharCode(b);return btoa(binary).replace(/=/g,"").replace(/\+/g,"-").replace(/\//g,"_");}
async function createLoyaltyToken(customer,env){
 const payload=base64url(new TextEncoder().encode(JSON.stringify({sub:customer.id,email:customer.email,exp:Math.floor(Date.now()/1000)+604800})));
 const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(env.LOYALTY_OTP_SECRET),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
 const sig=await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(payload));
 return payload+"."+base64url(new Uint8Array(sig));
}
async function readLoyaltyToken(req,env){
 const token=(req.headers.get("Authorization")||"").replace(/^Bearer\s+/i,"");
 const parts=token.split(".");if(parts.length!==2||!env.LOYALTY_OTP_SECRET)return null;
 try{
  const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(env.LOYALTY_OTP_SECRET),{name:"HMAC",hash:"SHA-256"},false,["verify"]);
  const sig=Uint8Array.from(atob(parts[1].replace(/-/g,"+").replace(/_/g,"/")+"=".repeat((4-parts[1].length%4)%4)),c=>c.charCodeAt(0));
  if(!await crypto.subtle.verify("HMAC",key,sig,new TextEncoder().encode(parts[0])))return null;
  const payload=JSON.parse(atob(parts[0].replace(/-/g,"+").replace(/_/g,"/")+"=".repeat((4-parts[0].length%4)%4)));
  if(!payload.sub||!payload.email||Number(payload.exp)<Math.floor(Date.now()/1000))return null;
  return payload;
 }catch{return null;}
}
async function loyaltyAccount(req,env,o){
 if(!env.LOYALTY_DB||!env.LOYALTY_OTP_SECRET)return out({error:"Loyalty account is not configured."},503,o);
 const session=await readLoyaltyToken(req,env);if(!session)return out({error:"Please sign in again."},401,o);
 const customer=await env.LOYALTY_DB.prepare("SELECT id,customer_name,order_count FROM loyalty_customers WHERE id=? AND email=?").bind(session.sub,session.email).first();
 if(!customer)return out({error:"Loyalty account not found."},404,o);
 const rewards=await availableLoyaltyRewards(env.LOYALTY_DB,customer.id,session.email);
 const used=await env.LOYALTY_DB.prepare("SELECT reward_name,milestone_order,redeemed_at FROM loyalty_rewards WHERE customer_id=? AND status='redeemed' ORDER BY milestone_order").bind(customer.id).all();
 return out({customer:{name:customer.customer_name,orders:customer.order_count},rewards:rewards.results||[],redeemed:used.results||[]},200,o);
}
function renderKitchenOrderEmail(items, total, reference, metadata) {
  const itemRows = items.map(({ name, quantity, amount }) => `<tr>
    <td style="padding:12px 8px 12px 0;border-bottom:1px solid #e5e7eb;font-size:18px;overflow-wrap:anywhere"><strong>${escapeHtml(quantity)} ×</strong> ${escapeHtml(name)}</td>
    <td style="padding:12px 0;border-bottom:1px solid #e5e7eb;font-size:18px;text-align:right;white-space:nowrap">£${escapeHtml(amount)}</td>
  </tr>`).join("");
  const detailRows = [
    ["Customer", metadata.customer_name],
    ["Phone", metadata.customer_phone],
    ["Email", metadata.customer_email],
    ["Address", metadata.delivery_address],
    ["Postcode", metadata.postcode],
    ["Notes", metadata.notes]
  ].filter(([, value]) => value).map(([label, value]) =>
    `<p style="margin:0 0 12px"><strong>${label}</strong><br>${escapeHtml(value).replace(/\r?\n/g, "<br>")}</p>`
  ).join("");
  return `<div style="max-width:600px;margin:0 auto;font:18px/1.45 Arial,sans-serif;color:#1f2937;background:#fff">
    <div style="padding:20px;background:#242424;color:#fff;border-top:6px solid #f97316">
      <h1 style="margin:0 0 6px;font-size:30px;line-height:1.2">New paid order</h1>
      <p style="margin:0;font-size:20px"><strong>Order #${escapeHtml(reference)}</strong></p>
    </div>
    <div style="padding:16px">
      <h2 style="font-size:22px;margin:0">Order items</h2>
      <table style="width:100%;border-collapse:collapse" aria-label="Order items">${itemRows}</table>
      <p style="margin:16px 0;padding:12px;background:#fff0db;color:#522900;font-size:24px"><strong>Total paid ${escapeHtml(total)}</strong></p>
      <h2 style="font-size:22px;margin:20px 0 12px">Delivery details</h2>
      ${detailRows}
    </div>
  </div>`;
}

function escapeHtml(value){return String(value||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
async function verifySession(id,env,o){
if(!/^cs_(test|live)_[A-Za-z0-9]+$/.test(id||""))return out({paid:false,error:"Invalid payment reference."},400,o);
if(!env.STRIPE_SECRET_KEY)return out({paid:false,error:"Payment verification is temporarily unavailable."},503,o);
const r=await fetch("https://api.stripe.com/v1/checkout/sessions/"+encodeURIComponent(id),{headers:{Authorization:"Bearer "+env.STRIPE_SECRET_KEY}});
const s=await r.json();
if(!r.ok)return out({paid:false,error:"We could not verify this payment. Please contact us if your account was charged."},502,o);
if(s.payment_status!=="paid"||s.status!=="complete")return out({paid:false,error:"This payment has not been confirmed."},402,o);
return out({paid:true,amountTotal:s.amount_total,currency:s.currency,orderReference:s.id.slice(-8).toUpperCase()},200,o);
}
function kitchenAuthorized(req,env){
 const auth=req.headers.get("Authorization")||"";
 if(!env.DASHBOARD_PASSWORD||!auth.startsWith("Basic "))return false;
 try{const raw=atob(auth.slice(6)),i=raw.indexOf(":");return i>=0&&raw.slice(i+1)===String(env.DASHBOARD_PASSWORD);}catch{return false;}
}
function kitchenUnauthorized(){return new Response("Kitchen login required",{status:401,headers:{"WWW-Authenticate":'Basic realm="Hungry Fox Kitchen"',"Cache-Control":"no-store"}});}

async function stripeRefundRequest(path,env,init={}){
 const r=await fetch("https://api.stripe.com/v1/"+path,{...init,headers:{Authorization:"Bearer "+env.STRIPE_SECRET_KEY,...(init.headers||{})}});
 const data=await r.json().catch(()=>({}));
 if(!r.ok){const error=new Error(data.error?.message||"Stripe request failed");error.stripeStatus=r.status;error.stripeErrorType=data.error?.type||"";throw error;}
 return data;
}
async function refundState(env,order){
 const session=await stripeRefundRequest("checkout/sessions/"+encodeURIComponent(order.stripe_session_id),env);
 if(!session.payment_intent)throw new Error("No Stripe payment found for this order");
 if(session.payment_status!=="paid"||session.currency!=="gbp")throw new Error("Stripe payment is not a completed GBP payment; refund processing is paused");
 if(session.id!==order.stripe_session_id)throw new Error("Stripe checkout session mismatch; refund processing is paused");
 const pi=typeof session.payment_intent==="string"?session.payment_intent:session.payment_intent.id;
 const result=await stripeRefundRequest("refunds?payment_intent="+encodeURIComponent(pi)+"&limit=100",env);
 if(result.has_more)throw new Error("Refund history too large; use Stripe dashboard");
 // Do not silently omit a second pending refund due to the one-active-refund DB constraint.
 const activeStripeRefunds=(result.data||[]).filter(r=>r.status==="pending"||r.status==="requires_action");
 if(activeStripeRefunds.length>1)throw new Error("Multiple pending Stripe refunds require manual review in Stripe; dashboard refund processing is paused");
 if(!Number.isSafeInteger(order.total_pence)||order.total_pence<=0||!Number.isSafeInteger(session.amount_total)||session.amount_total!==order.total_pence)
  throw new Error("Order total does not match Stripe payment; refund processing is paused");
 let totalStripeRefunded=0;
 const seenRefundIds=new Set();
 for(const refund of result.data||[]){
  if(!refund.id||seenRefundIds.has(refund.id)||!Number.isSafeInteger(refund.amount)||refund.amount<=0)throw new Error("Invalid or duplicate Stripe refund data; check Stripe dashboard");
  if(refund.payment_intent!==pi||refund.currency!=="gbp")throw new Error("Stripe refund does not match the GBP payment; refund processing is paused");
  seenRefundIds.add(refund.id);
  if(!["succeeded","pending","requires_action","failed","canceled"].includes(refund.status))throw new Error("Unknown Stripe refund status; check Stripe dashboard");
  if(["succeeded","pending","requires_action"].includes(refund.status))totalStripeRefunded+=refund.amount;
 }
if(totalStripeRefunded>order.total_pence)throw new Error("Stripe refunds exceed the order total; refund processing is paused");
// If a refund was issued directly in Stripe, persist it against the matching order.
// This makes the kitchen audit ledger reflect both dashboard and external refunds.
for(const refund of result.data||[]){
 const status=refund.status==="succeeded"?"succeeded":refund.status==="failed"?"failed":refund.status==="canceled"?"canceled":"pending";
 const key=refund.metadata?.hungryfox_refund_key||"stripe-"+refund.id;
 await env.DB.prepare("INSERT OR IGNORE INTO order_refunds (id,order_id,stripe_refund_id,idempotency_key,amount_pence,reason,status) VALUES (?,?,?,?,?,?,?)")
 .bind(crypto.randomUUID(),order.id,refund.id,key,refund.amount,refund.reason||"requested_by_customer",status).run();
}

 let refunded=0,pending=0;
 for(const refund of result.data||[]){
  if(refund.status==="succeeded")refunded+=refund.amount;
  if(refund.status==="pending"||refund.status==="requires_action")pending+=refund.amount;
  if(env.DB)await env.DB.prepare("UPDATE order_refunds SET stripe_refund_id=?,status=?,updated_at=CURRENT_TIMESTAMP WHERE stripe_refund_id=? OR idempotency_key=?")
   .bind(refund.id,refund.status==="succeeded"?"succeeded":refund.status==="failed"?"failed":refund.status==="canceled"?"canceled":"pending",refund.id,refund.metadata?.hungryfox_refund_key||"stripe-"+refund.id).run();
 }
 await reconcileFullRefundLoyalty(env,order,refunded);
 return {payment_intent:pi,refunded_pence:refunded,pending_pence:pending,refundable_pence:Math.max(0,order.total_pence-refunded-pending)};
}
// Reconcile full refunds only. Partial refunds do not change Fox Rewards progress.
// This runs idempotently, retaining redeemed rewards for manual review.
async function reconcileFullRefundLoyalty(env,order,refundedPence){
 if(!env.LOYALTY_DB)throw new Error("Fox Rewards database unavailable");
 if(refundedPence<order.total_pence)return;
 const loyalty=await env.LOYALTY_DB.prepare("SELECT id,customer_id,refunded_at FROM loyalty_orders WHERE stripe_session_id=?").bind(order.stripe_session_id).first();
 if(!loyalty||loyalty.refunded_at)return;
 await env.LOYALTY_DB.batch([
  env.LOYALTY_DB.prepare("UPDATE loyalty_orders SET refunded_at=CURRENT_TIMESTAMP WHERE id=? AND refunded_at IS NULL").bind(loyalty.id),
  env.LOYALTY_DB.prepare("UPDATE loyalty_customers SET order_count=MIN(5,(SELECT COUNT(*) FROM loyalty_orders WHERE customer_id=? AND refunded_at IS NULL)) WHERE id=?").bind(loyalty.customer_id,loyalty.customer_id),
  env.LOYALTY_DB.prepare("DELETE FROM loyalty_reward_reservations WHERE reward_id IN (SELECT id FROM loyalty_rewards WHERE customer_id=? AND status='available' AND (CASE WHEN reward_code='FREE_6_WINGS' AND milestone_order=2 THEN 1 ELSE milestone_order END)>(SELECT order_count FROM loyalty_customers WHERE id=?))").bind(loyalty.customer_id,loyalty.customer_id),
  env.LOYALTY_DB.prepare("DELETE FROM loyalty_rewards WHERE customer_id=? AND status='available' AND (CASE WHEN reward_code='FREE_6_WINGS' AND milestone_order=2 THEN 1 ELSE milestone_order END)>(SELECT order_count FROM loyalty_customers WHERE id=?)").bind(loyalty.customer_id,loyalty.customer_id),
  env.LOYALTY_DB.prepare("INSERT OR IGNORE INTO loyalty_refund_reviews(id,customer_id,loyalty_order_id,reward_id,reason) SELECT lower(hex(randomblob(16))),?, ?,id,'Full refund affects previously redeemed reward' FROM loyalty_rewards WHERE customer_id=? AND status='redeemed' AND ((CASE WHEN reward_code='FREE_6_WINGS' AND milestone_order=2 THEN 1 ELSE milestone_order END)>(SELECT order_count FROM loyalty_customers WHERE id=?) OR redeemed_order_id=?)").bind(loyalty.customer_id,loyalty.id,loyalty.customer_id,loyalty.customer_id,loyalty.id)
 ]);
}
async function kitchenRefundDetails(env,id){
 if(!env.DB||!env.STRIPE_SECRET_KEY)return new Response("Refund service unavailable",{status:503});
 const order=await env.DB.prepare("SELECT id,stripe_session_id,total_pence,order_reference FROM orders WHERE id=? AND payment_status='paid'").bind(id).first();
 if(!order)return new Response("Order not found",{status:404});
 try{const state=await refundState(env,order);return Response.json({order_reference:order.order_reference,total_pence:order.total_pence,refunded_pence:state.refunded_pence,pending_pence:state.pending_pence,refundable_pence:state.refundable_pence},{headers:{"Cache-Control":"no-store"}})}
 catch(e){return Response.json({error:e.message},{status:502})}
}
async function kitchenRefund(req,env,id,cancel=false){
 if(!env.DB||!env.STRIPE_SECRET_KEY)return new Response("Refund service unavailable",{status:503});
 let body;try{body=await req.json()}catch{return new Response("Invalid request",{status:400})}
 let amount=body.amount_pence;
 if(cancel){if(body.confirm!==true)return Response.json({error:"Explicit cancellation confirmation required"},{status:400});body.reason="requested_by_customer";}
 else if(!Number.isSafeInteger(amount)||amount<=0||!["requested_by_customer","duplicate","fraudulent"].includes(body.reason))return new Response("Invalid refund amount or reason",{status:400});
 const order=await env.DB.prepare("SELECT id,stripe_session_id,total_pence,order_reference,kitchen_status,customer_email FROM orders WHERE id=? AND payment_status='paid'").bind(id).first();
 if(!order)return Response.json({error:"Order not found"},{status:404});
 if(cancel&&!["NEW","PREPARING","READY","CANCELLED"].includes(order.kitchen_status))return Response.json({error:"Only undelivered orders can be cancelled"},{status:409});
 if(!cancel&&order.kitchen_status==="CANCELLED")return Response.json({error:"Use cancellation refund for cancelled orders"},{status:409});
 if(cancel&&(!env.RESEND_API_KEY||!order.customer_email))return Response.json({error:"Customer email unavailable; cancellation not started"},{status:503});
 let state;try{state=await refundState(env,order)}catch(e){return Response.json({error:e.message},{status:502})}
 if(!cancel&&amount>state.refundable_pence)return new Response("Amount exceeds refundable balance",{status:409});
 // Full and partial refunds are permitted under the approved loyalty policy.
 // Full refunds reconcile on the next Stripe state check; missing loyalty DB blocks safely.
 if(!env.LOYALTY_DB)return Response.json({error:"Fox Rewards verification unavailable. No refund was sent."},{status:503});
 try{await env.LOYALTY_DB.prepare("SELECT id FROM loyalty_orders WHERE stripe_session_id=? LIMIT 1").bind(order.stripe_session_id).first()}
 catch{return Response.json({error:"Unable to verify Fox Rewards. No refund was sent."},{status:503})}
 // A pending Stripe refund may not yet be visible in the refund list. Respect the local lock.
 const active=await env.DB.prepare("SELECT id,status,stripe_refund_id FROM order_refunds WHERE order_id=? AND status IN ('requested','pending') LIMIT 1").bind(id).first();
 if(cancel){
  // Stop fulfillment atomically. The terminal status cannot be reopened.
  const stopped=await env.DB.prepare("UPDATE orders SET kitchen_status='CANCELLED',updated_at=CURRENT_TIMESTAMP WHERE id=? AND payment_status='paid' AND kitchen_status IN ('NEW','PREPARING','READY','CANCELLED')").bind(id).run();
  if(!stopped.meta?.changes)return Response.json({error:"Order is no longer eligible for cancellation"},{status:409});
  order.kitchen_status="CANCELLED";
  try{await sendCancellationNotice(env,order)}catch(e){console.error("Cancellation email needs retry:",e)}
  // Re-read Stripe after stopping fulfillment, including earlier partial refunds.
  try{state=await refundState(env,order)}catch(e){return Response.json({error:"Order CANCELLED. Refund verification failed; retry cancellation. "+e.message},{status:502})}
  if(state.refunded_pence>=order.total_pence)return cancellationResult(env,order,"succeeded");
  if(state.pending_pence||active)return Response.json({error:"Order CANCELLED. An earlier refund is unresolved; retry after it settles."},{status:409});
  amount=state.refundable_pence;
 }else if(active)return new Response("A refund attempt is still unresolved. Check the payment in Stripe before attempting another refund.",{status:409});
 const key=crypto.randomUUID();
 try{
  const locked=await env.DB.prepare("INSERT INTO order_refunds (id,order_id,idempotency_key,amount_pence,reason,status) SELECT ?,?,?,?,?, 'requested' WHERE NOT EXISTS (SELECT 1 FROM order_refunds WHERE order_id=? AND status IN ('requested','pending')) AND EXISTS (SELECT 1 FROM orders WHERE id=? AND (CASE WHEN ?=1 THEN kitchen_status='CANCELLED' ELSE kitchen_status<>'CANCELLED' END) AND total_pence>=?+COALESCE((SELECT SUM(amount_pence) FROM order_refunds WHERE order_id=? AND status='succeeded'),0))").bind(key,id,key,amount,body.reason,id,id,cancel?1:0,amount,id).run();
  if(!locked.meta?.changes)return new Response("Another refund is being processed. Check Stripe before trying again.",{status:409});
 }catch(e){return new Response("Refund record unavailable; check database migration",{status:503})}
 try{
  const params=new URLSearchParams({payment_intent:state.payment_intent,amount:String(amount),reason:body.reason,"metadata[hungryfox_refund_key]":key,"metadata[hungryfox_order_id]":id});
  const refund=await stripeRefundRequest("refunds",env,{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded","Idempotency-Key":"hungryfox-"+key},body:params.toString()});
  const status=refund.status==="succeeded"?"succeeded":refund.status==="failed"?"failed":refund.status==="canceled"?"canceled":"pending";
  await env.DB.prepare("UPDATE order_refunds SET stripe_refund_id=?,status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(refund.id,status,key).run();
  if(status==="succeeded"&&state.refunded_pence+amount>=order.total_pence){
   try{await reconcileFullRefundLoyalty(env,order,state.refunded_pence+amount)}
   catch(e){console.error("Full refund loyalty reconciliation needs retry:",e);return Response.json({ok:true,status,refund_id:refund.id,warning:"Refund succeeded, but Fox Rewards needs reconciliation. Check the order again.",message:"Refund succeeded. Fox Rewards needs reconciliation; retry cancellation or check the order."},{headers:{"Cache-Control":"no-store"}})}
  }
  if(cancel)return cancellationResult(env,order,status);
  return Response.json({ok:true,status,refund_id:refund.id},{headers:{"Cache-Control":"no-store"}});
 }catch(e){
  // Definitive Stripe client errors mean no refund was created; release the local lock.
  // Network errors and server errors remain locked because Stripe may have accepted the refund.
  if(e.stripeStatus>=400&&e.stripeStatus<500&&e.stripeStatus!==409&&e.stripeStatus!==429){
   try{await env.DB.prepare("UPDATE order_refunds SET status='failed',stripe_error=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND status='requested'").bind(String(e.message).slice(0,500),key).run()}
   catch{return Response.json({error:"Stripe rejected the refund, but the audit record could not be updated. Check Stripe before retrying."},{status:502})}
   return Response.json({error:"Stripe rejected the refund. No refund was issued.",detail:e.message},{status:422});
  }
  // Preserve the idempotency lock when the Stripe outcome is uncertain.
  return Response.json({error:"Refund not confirmed. Check Stripe before retrying.",detail:e.message},{status:502});
 }
}

async function sendCancellationNotice(env,order){
 if(!env.RESEND_API_KEY||!order.customer_email)throw new Error("Cancellation email unavailable");
 const from="The Hungry Fox <orders@thehungryfox.co.uk>";
 const reference=String(order.order_reference||"");
 const orderLine="Order reference: #"+reference;
 const summary="Your order has been cancelled and will not be prepared or delivered.";
 const refund="We’re arranging a refund to your original payment method. Your payment provider may take time to show it in your account.";
 const frame=(title,body)=>"<div style='font-family:Arial,sans-serif;color:#242424;max-width:600px;margin:auto'><div style='background:#f7f0e5;padding:18px 24px;text-align:center'><table role='presentation' align='center' cellpadding='0' cellspacing='0' border='0' style='margin:0 auto'><tr><td style='vertical-align:middle;padding-right:12px'><img src='https://thehungryfox.co.uk/hungry-fox-logo-dark.png' width='58' height='58' alt='The Hungry Fox logo' style='display:block;width:58px;height:58px;object-fit:contain;border:0'></td><td style='vertical-align:middle;text-align:left'><h1 style='color:#211b18;font-size:24px;line-height:1.2;margin:0;letter-spacing:1px'>THE HUNGRY FOX</h1></td></tr></table></div><div style='padding:24px'>"+"<h2 style='color:#d87518;font-size:21px;margin:0 0 16px'>"+title+"</h2>"+body+"</div></div>";
 const refHtml="<p><strong>Order reference:</strong> #"+escapeHtml(reference)+"</p>";
 const customer=sendOrderEmailOnce(env,order.stripe_session_id,"cancellation",{from,to:[order.customer_email],subject:"Your Hungry Fox order has been cancelled — "+reference,text:["The Hungry Fox","Order cancelled",orderLine,summary,refund,"We’re sorry for the inconvenience."].join("\n\n"),html:frame("Order cancelled",refHtml+"<p>"+summary+"</p><p>"+refund+"</p><p>We’re sorry for the inconvenience.</p>")});
 const owner=sendOrderEmailOnce(env,order.stripe_session_id,"cancellation-owner",{from,to:["thehungryfox2026@gmail.com"],subject:"Hungry Fox kitchen — order cancelled — "+reference,text:["The Hungry Fox","Kitchen notification: order cancelled",orderLine,"Do not prepare or deliver this order.","Check the kitchen dashboard for the Stripe refund status."].join("\n\n"),html:frame("Kitchen notification: order cancelled",refHtml+"<p><strong>Do not prepare or deliver this order.</strong></p><p>Check the kitchen dashboard for the Stripe refund status.</p>")});
 const [customerResult,ownerResult]=await Promise.allSettled([customer,owner]);
 if(ownerResult.status==="rejected")console.error("Owner cancellation email failed:",ownerResult.reason);
 if(customerResult.status==="rejected")throw customerResult.reason;
}
async function cancellationResult(env,order,status){
 let email=true;try{await sendCancellationNotice(env,order)}catch(e){email=false;console.error("Cancellation email needs retry:",e)}
 const message="Order CANCELLED — do not prepare or deliver. "+(status==="succeeded"?"Full refund confirmed by Stripe.":status==="pending"?"Refund pending in Stripe.":"Refund not completed. Check Stripe.")+(email?" Customer cancellation email sent.":" Customer email not yet confirmed.");
 return Response.json({ok:status==="succeeded"||status==="pending",status,message,email_sent:email},{headers:{"Cache-Control":"no-store"}});
}
async function kitchenOrders(env){
 if(!env.DB)return new Response("Orders database unavailable",{status:503});
 const r=await env.DB.prepare("SELECT * FROM orders WHERE payment_status='paid' ORDER BY created_at DESC LIMIT 100").all();
 const orders=r.results||[];
 for(const o of orders){
  const items=await env.DB.prepare("SELECT product_name,quantity,unit_price_pence,options FROM order_items WHERE order_id=? ORDER BY id").bind(o.id).all();
  o.items=items.results||[];
  const refunds=await env.DB.prepare("SELECT COALESCE(SUM(CASE WHEN status='succeeded' THEN amount_pence ELSE 0 END),0) AS refunded_pence, COALESCE(SUM(CASE WHEN status IN ('requested','pending') THEN amount_pence ELSE 0 END),0) AS pending_refund_pence FROM order_refunds WHERE order_id=?").bind(o.id).first();
  o.refunded_pence=refunds?.refunded_pence||0;
  o.pending_refund_pence=refunds?.pending_refund_pence||0;
  if(o.kitchen_status==="CANCELLED"&&o.pending_refund_pence>0){
   try{const current=await refundState(env,o);o.refunded_pence=current.refunded_pence;o.pending_refund_pence=current.pending_pence;}
   catch(err){console.error("Cancelled order refund status could not sync:",err);}
  }
  if(o.kitchen_status==="CANCELLED"){await env.DB.prepare("CREATE TABLE IF NOT EXISTS order_email_delivery (stripe_session_id TEXT NOT NULL, kind TEXT NOT NULL, sent_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY(stripe_session_id,kind))").run();const email=await env.DB.prepare("SELECT 1 AS sent FROM order_email_delivery WHERE stripe_session_id=? AND kind='cancellation'").bind(o.stripe_session_id).first();o.cancellation_email_sent=!!email;}
  o.loyalty_review_count=0;
  if(env.LOYALTY_DB){
   const review=await env.LOYALTY_DB.prepare("SELECT COUNT(*) AS n FROM loyalty_refund_reviews WHERE resolved_at IS NULL AND loyalty_order_id IN (SELECT id FROM loyalty_orders WHERE stripe_session_id=?)").bind(o.stripe_session_id).first();
   o.loyalty_review_count=review?.n||0;
  }
 }
 return new Response(JSON.stringify({orders}),{headers:{"Content-Type":"application/json","Cache-Control":"no-store"}});
}
async function kitchenStatus(req,env,id){
 if(!env.DB)return new Response("Orders database unavailable",{status:503});
 let body;try{body=await req.json()}catch{return new Response("Invalid JSON",{status:400});}
 if(!["NEW","PREPARING","READY","COMPLETED"].includes(body.status))return new Response("Invalid status",{status:400});
 const result=await env.DB.prepare("UPDATE orders SET kitchen_status=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND payment_status='paid' AND kitchen_status<>'CANCELLED'").bind(body.status,id).run();
 return new Response(JSON.stringify({ok:!!result.meta?.changes}),{status:result.meta?.changes?200:404,headers:{"Content-Type":"application/json","Cache-Control":"no-store"}});
}

const DEVICE_BASE="/kitchen/device";
const DEVICE_LINK=DEVICE_BASE+"/link";
const DEVICE_TOKEN_SQL="CREATE TABLE IF NOT EXISTS kitchen_phone (slot INTEGER PRIMARY KEY CHECK (slot=1), token_hash TEXT NOT NULL, starts_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)";
function deviceReply(data,status=200){
 return Response.json(data,{status,headers:{"Cache-Control":"no-store"}});
}
async function deviceDigest(token){
 const bytes=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(token));
 return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,"0")).join("");
}
async function kitchenDeviceLink(req,env){
 if(!kitchenAuthorized(req,env))return kitchenUnauthorized();
 if(!env.DB)return deviceReply({error:"Orders database unavailable"},503);
 if(req.method==="GET")return new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Connect kitchen phone</title><h1>Connect kitchen phone</h1><p>Generate a code and enter it in Hungry Fox Kitchen. A new code disconnects any previously connected phone.</p><form method="post"><button>Generate connection code</button></form><p><a href="/kitchen">Back to kitchen dashboard</a></p>`,{headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","Content-Security-Policy":"default-src 'none'; form-action 'self'; frame-ancestors 'none'"}});
 if(req.method!=="POST")return deviceReply({error:"Method not allowed"},405);
 if(req.headers.get("Origin")!==new URL(req.url).origin)return deviceReply({error:"Open the link from the kitchen dashboard"},403);
 const token=crypto.randomUUID()+crypto.randomUUID();
 await env.DB.prepare(DEVICE_TOKEN_SQL).run();
 await env.DB.prepare("INSERT INTO kitchen_phone(slot,token_hash) VALUES (1,?) ON CONFLICT(slot) DO UPDATE SET token_hash=excluded.token_hash, starts_at=CURRENT_TIMESTAMP").bind(await deviceDigest(token)).run();
 return new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Kitchen connection code</title><h1>Kitchen connection code</h1><p>Copy this code into the app on the HONOR. Keep it private.</p><textarea readonly cols="38" rows="3" aria-label="Connection code">${token}</textarea><p><a href="/kitchen">Back to kitchen dashboard</a></p>`,{headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","Content-Security-Policy":"default-src 'none'; frame-ancestors 'none'"}});
}
async function kitchenDevice(req,env,path){
 const token=(req.headers.get("Authorization")||"").match(/^Bearer ([0-9a-f-]{72})$/)?.[1];
 if(!token)return deviceReply({error:"Kitchen connection code required"},401);
 if(!env.DB)return deviceReply({error:"Orders database unavailable"},503);
 let phone;
 try{phone=await env.DB.prepare("SELECT starts_at FROM kitchen_phone WHERE slot=1 AND token_hash=?").bind(await deviceDigest(token)).first();}
 catch(err){if(!String(err).includes("no such table"))throw err;}
 if(!phone)return deviceReply({error:"Connection code is invalid or was replaced"},401);
 if(path===DEVICE_BASE+"/active"&&req.method==="GET"){
  const active=await env.DB.prepare("SELECT id,order_reference,kitchen_status FROM orders WHERE payment_status='paid' AND kitchen_status IN ('NEW','PREPARING','READY') AND created_at >= ? ORDER BY CASE kitchen_status WHEN 'NEW' THEN 0 WHEN 'PREPARING' THEN 1 ELSE 2 END,created_at,id").bind(phone.starts_at).all();
  return deviceReply({orders:active.results||[]});
 }
 const receipt=path.match(/^\/kitchen\/device\/orders\/([a-f0-9-]{36})$/);
 if(receipt&&req.method==="GET"){
  const order=await env.DB.prepare("SELECT id,order_reference,customer_name,customer_phone,delivery_address,postcode,notes,created_at,delivery_pence,total_pence FROM orders WHERE id=? AND payment_status='paid' AND kitchen_status IN ('NEW','PREPARING','READY') AND created_at >= ?").bind(receipt[1],phone.starts_at).first();
  if(!order)return deviceReply({error:"Order is no longer active"},409);
  return deviceReply({order:await deviceOrderItems(env,order)});
 }
 if(path===DEVICE_BASE+"/orders"&&req.method==="GET"){
  const orders=await env.DB.prepare("SELECT id,order_reference,customer_name,customer_phone,delivery_address,postcode,notes,created_at,delivery_pence,total_pence FROM orders WHERE payment_status='paid' AND kitchen_status='NEW' AND created_at >= ? ORDER BY created_at,id LIMIT 1").bind(phone.starts_at).all();
  const next=orders.results?.[0]||null;
  return deviceReply({order:next?await deviceOrderItems(env,next):null});
 }
 const match=path.match(/^\/kitchen\/device\/orders\/([a-f0-9-]{36})\/prepare$/);
 if(match&&req.method==="POST"){
  const update=await env.DB.prepare("UPDATE orders SET kitchen_status='PREPARING',updated_at=CURRENT_TIMESTAMP WHERE id=? AND payment_status='paid' AND kitchen_status='NEW' AND created_at >= ?").bind(match[1],phone.starts_at).run();
  if(!update.meta?.changes)return deviceReply({error:"Order is no longer new"},409);
  return deviceReply({ok:true});
 }
 return deviceReply({error:"Not found"},404);
}

async function deviceOrderItems(env,order){
 const items=await env.DB.prepare("SELECT product_name,quantity,unit_price_pence,options FROM order_items WHERE order_id=? ORDER BY id").bind(order.id).all();
 return {...order,items:items.results||[]};
}

export default{async fetch(req,env){const u=new URL(req.url),o=req.headers.get("Origin")||"";if((u.pathname==="/kitchen"||u.pathname.startsWith("/kitchen/"))&&req.method==="OPTIONS")return new Response(null,{status:405,headers:{"Cache-Control":"no-store","Allow":"GET, POST"}});if(req.method==="OPTIONS")return new Response(null,{status:204,headers:cors(o)});if(u.pathname===DEVICE_LINK)return kitchenDeviceLink(req,env);if(u.pathname.startsWith(DEVICE_BASE+"/"))return kitchenDevice(req,env,u.pathname);if(u.pathname==="/kitchen"||u.pathname.startsWith("/kitchen/")){if(!kitchenAuthorized(req,env))return kitchenUnauthorized();if(u.pathname==="/kitchen"&&req.method==="GET")return new Response(KITCHEN_HTML,{headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","X-Frame-Options":"DENY","Content-Security-Policy":"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'"}});if(u.pathname==="/kitchen/api/orders"&&req.method==="GET")return kitchenOrders(env);const refundMatch=u.pathname.match(/^\/kitchen\/api\/orders\/([a-f0-9-]+)\/refund$/);if(refundMatch&&req.method==="GET")return kitchenRefundDetails(env,refundMatch[1]);if(refundMatch&&req.method==="POST")return kitchenRefund(req,env,refundMatch[1]);const cancelMatch=u.pathname.match(/^\/kitchen\/api\/orders\/([a-f0-9-]+)\/cancel-refund$/);if(cancelMatch&&req.method==="POST")return kitchenRefund(req,env,cancelMatch[1],true);const m=u.pathname.match(/^\/kitchen\/api\/orders\/([a-f0-9-]+)\/status$/);if(m&&req.method==="POST")return kitchenStatus(req,env,m[1]);return new Response("Not found",{status:404});}if(u.pathname==="/stripe-webhook"&&req.method==="POST")return hook(req,env);if(u.pathname==="/health"&&req.method==="GET")return out({ok:true,checkoutConfigured:!!env.STRIPE_SECRET_KEY,webhookConfigured:!!env.STRIPE_WEBHOOK_SECRET,emailConfigured:!!env.RESEND_API_KEY},200,o);if(u.pathname==="/delivery-quote"&&req.method==="GET"){const q=await quote(u.searchParams.get("postcode"),Number(u.searchParams.get("basketSubtotal")||0));return out(q,q.available?200:400,o);}if(u.pathname==="/verify-session"&&req.method==="GET")return verifySession(u.searchParams.get("session_id"),env,o);if(u.pathname==="/loyalty/request-code"&&req.method==="POST")return loyaltyRequestCode(req,env,o);if(u.pathname==="/loyalty/verify-code"&&req.method==="POST")return loyaltyVerifyCode(req,env,o);if(u.pathname==="/loyalty/account"&&req.method==="GET")return loyaltyAccount(req,env,o);if(u.pathname==="/create-checkout-session"&&req.method==="POST")return create(req,env,o);return out({error:"Not found"},404,o);}};
// Trigger Cloudflare production build from main after branch configuration.
