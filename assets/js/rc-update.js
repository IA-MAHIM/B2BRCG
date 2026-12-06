/* Real Capita: additive GitHub Pages update. Retains original app.js and api.js. */
(() => {
  'use strict';
  const api = window.RC_API, data = window.RC_DATA;
  const page = document.body.dataset.page;
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const esc = v => String(v ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const money = n => '৳ ' + Number(n || 0).toLocaleString('en-BD');
  const linkProduct = id => 'product.html?id=' + encodeURIComponent(id);
  const linkTrack = id => 'tracking.html' + (id ? '?id=' + encodeURIComponent(id) : '');
  const email = v => String(v || '').trim().toLowerCase();
  const session = () => api?.getSession?.() || null;
  const isAdmin = () => session()?.role === 'admin';
  const STAGES = [
    ['Order confirmed','China — supplier','Your procurement order has been confirmed.'],
    ['At China warehouse','China — consolidation warehouse','Goods received for inspection and consolidation.'],
    ['International transit','China → Bangladesh','Shipment is travelling internationally.'],
    ['Customs clearance','Bangladesh — port / customs','Shipment is undergoing import clearance.'],
    ['At Dhaka warehouse','Dhaka — warehouse','Goods have arrived at the local warehouse.'],
    ['Out for delivery','Bangladesh — local delivery','Shipment is with the local delivery team.'],
    ['Delivered','Buyer destination','Delivery has been recorded as complete.']
  ];
  const now = () => new Date().toISOString();
  const dateLabel = value => { const d = new Date(value); return Number.isNaN(d.valueOf()) ? 'Not recorded' : d.toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Dhaka'}) + ' (BD time)'; };
  const KEY = 'rc-shipment-preview-v1';
  let memory = null;
  const sample = (id, product, quantity, stage) => {
    const events = Array.from({length: stage+1},(_,i) => ({stage:i, location:STAGES[i][1], note:'Illustrative shipment milestone.', at:new Date(Date.UTC(2026,10,20+i*2,6,0)).toISOString()}));
    return {id,orderRef:'PO-DEMO-'+id.slice(-3),buyer:'buyer@realcapita.demo',product,quantity,stage,location:STAGES[stage][1],events,sample:true};
  };
  function loadShipments(){
    if(memory) return memory;
    try { const raw=localStorage.getItem(KEY); if(raw){const parsed=JSON.parse(raw);if(Array.isArray(parsed)){memory=parsed;return memory;}} }catch(e){}
    memory=[sample('RCG-1001','Industrial 3-Phase Electric Motor',10,2),sample('RCG-1002','Industrial Safety Helmet',100,4),sample('RCG-1003','Hybrid Solar Power Inverter',5,5)];
    return memory;
  }
  function persist(){try{localStorage.setItem(KEY,JSON.stringify(memory));return true;}catch(e){return false;}}
  function canView(s){return !!s && (s.sample || isAdmin() || (session() && email(s.buyer)===email(session().email)));}
  function lookup(id){return loadShipments().find(s=>s.id.toUpperCase()===String(id||'').trim().toUpperCase() && canView(s));}
  function ownShipments(){return loadShipments().filter(s=>isAdmin() || (session() && email(s.buyer)===email(session().email)));}
  function statusText(s){return STAGES[s.stage]?.[0] || 'Unknown';}
  const truck = '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5h12v12H3zM15 10h4l3 4v3h-7"/><circle cx="7" cy="18" r="2" fill="white"/><circle cx="18" cy="18" r="2" fill="white"/></svg>';
  const chatIcon = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11.5a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 14-5zM8 10h8M8 14h5"/></svg>';
  const arrow = '<span aria-hidden="true">→</span>';
  function notify(text){const old=$('.rc-notice-toast');if(old)old.remove();const n=document.createElement('div');n.className='rc-notice-toast';n.role='status';n.textContent=text;document.body.append(n);setTimeout(()=>n.remove(),3500);}
  if(!api || !data || !$('#app')) return;

  // Use the real product ID as a navigable URL. Existing product cards remain unchanged.
  function upgradeLinks(root=document){
    $$('a[data-detail]',root).forEach(a=>{a.href=linkProduct(a.dataset.detail);});
    $$('.product-art[data-detail]',root).forEach(el=>{
      if(el.dataset.rcLinked)return;
      el.dataset.rcLinked='1';
      const img=$('img',el);
      if(img){const a=document.createElement('a');a.href=linkProduct(el.dataset.detail);a.className='rc-image-link';a.setAttribute('aria-label',el.getAttribute('aria-label')||'View product');img.replaceWith(a);a.append(img);}
      el.removeAttribute('role');el.removeAttribute('tabindex');
    });
  }
  // Capture before the original document click handler, which opened product modals.
  window.addEventListener('click',e=>{
    const target=e.target instanceof Element ? e.target : null;
    if(!target)return;
    const save=target.closest('[data-save]');
    if(save && (save.closest('[data-detail]') || save.closest('.rc-product-page'))){
      e.preventDefault();e.stopImmediatePropagation();
      const ids=api.toggleSaved(save.dataset.save), active=ids.includes(save.dataset.save);
      $$('[data-save]').filter(b=>b.dataset.save===save.dataset.save).forEach(b=>{b.classList.toggle('is-saved',active);b.setAttribute('aria-pressed',String(active));if(b.classList.contains('rc-save'))b.textContent=active?'Saved — remove':'Save product';});
      if($('#savedCount'))$('#savedCount').textContent=ids.length;
      if($('#buyerSaved'))$('#buyerSaved').textContent=String(ids.length).padStart(2,'0');
      if(page==='catalog' && $('#savedOnly')?.checked)$('#savedOnly').dispatchEvent(new Event('change',{bubbles:true}));
      notify(active?'Product saved.':'Product removed from saved list.');return;
    }
    const detail=target.closest('[data-detail]');
    if(detail){
      // Let the browser handle real links (including open-in-new-tab).
      if(target.closest('a[href]')){e.stopImmediatePropagation();return;}
      if(e.button===0){e.preventDefault();e.stopImmediatePropagation();location.href=linkProduct(detail.dataset.detail);}
    }
  },true);
  window.addEventListener('keydown',e=>{
    if((e.key==='Enter'||e.key===' ') && e.target instanceof Element && e.target.matches('.product-art[data-detail]')){e.preventDefault();e.stopImmediatePropagation();location.href=linkProduct(e.target.dataset.detail);}
  },true);

  function addNavigation(){
    const sub=$('.market-subnav-inner');
    if(sub){sub.innerHTML=`<a href="index.html">Home</a><a href="catalog.html">Product catalog</a><a href="tracking.html" class="rc-track-nav ${page==='tracking'?'rc-active':''}">${truck} Track shipment</a>`;}
    const services=$('.service-menu');
    if(services){services.querySelector('a[href*="#how-it-works"]')?.remove();const a=document.createElement('a');a.href='tracking.html';a.innerHTML=truck+' Track shipment';services.prepend(a);}
    const mob=$('#mobileNav'); if(mob){const a=document.createElement('a');a.href='tracking.html';a.textContent='Track shipment';mob.prepend(a);}
    const side=$('.dash-sidebar');if(side){const a=document.createElement('a');a.className='sidebar-link';a.href='tracking.html';a.innerHTML=truck+(isAdmin()?' Shipment management':' Track my shipments');const before=$('.sidebar-divider',side);side.insertBefore(a,before||null);}
    const foot=$('.site-footer');if(foot){$$('a[href*="#how-it-works"]',foot).forEach(a=>{a.href='tracking.html';a.textContent='Track shipment';});}
    // One support control only. All quotation actions in the existing UI remain available.
    $$('.floating-tools').forEach(el=>el.remove());
  }
  function cleanHome(){
    const main=$('.market-home');if(!main)return;
    document.body.classList.add('rc-clean-home');
    const content=$('.market-content',main), hero=$('.hero-stage',main), featured=$('.home-featured',main);
    if(!content || !hero || !featured)return;
    const h=$('h1',hero);if(h)h.innerHTML='Source from China.<br><em>Grow in Bangladesh.</em>';
    const p=$('.hero-banner-copy p',hero);if(p)p.textContent='Discover products and request wholesale quotations for your business.';
    $('.hero-chips',hero)?.remove();$('.hero-actions [data-open-quote]',hero)?.remove();
    $('.scene-floating-label',hero)?.remove();
    const cat=document.createElement('section');cat.className='rc-home-categories';cat.id='categories';
    cat.innerHTML=`<div class="rc-section-head"><h2>Shop by category</h2><a href="catalog.html">All categories ${arrow}</a></div><div class="rc-category-grid">${data.categories.slice(0,6).map((c,i)=>`<a href="catalog.html?category=${encodeURIComponent(c.slug)}"><img src="assets/images/${['motor.svg','inverter.svg','helmet.svg','fabric.svg','carton.svg','chair.svg'][i]}" alt=""><span>${esc(c.name)}</span></a>`).join('')}</div>`;
    const head=$('.home-section-head',featured);if(head)head.innerHTML=`<h2>Featured products</h2><a href="catalog.html">View all products ${arrow}</a>`;
    $$('.product-card',featured).slice(6).forEach(el=>el.remove());
    content.replaceChildren(hero,cat,featured);
    $('.market-sidebar',main)?.remove();
    upgradeLinks(main);
  }
  function mountNew(){
    const main=$('#app main') || $('.market-home');
    if(!main)return null;
    const n=document.createElement('main');n.className='rc-new-page';n.id='rcNewPage';main.replaceWith(n);return n;
  }
  async function renderProduct(){
    const mount=mountNew();if(!mount)return;
    const id=new URLSearchParams(location.search).get('id');
    mount.innerHTML='<div class="rc-wrap"><p role="status">Loading product…</p></div>';
    let p;try{p=await api.getProductById(id);}catch(e){}
    if(!p){mount.innerHTML='<div class="rc-wrap rc-empty"><h1>Product not found</h1><p>This product may no longer be available.</p><a class="rc-primary" href="catalog.html">Back to catalog</a></div>';return;}
    document.title=p.name+' | Real Capita Group';
    const image=typeof p.image==='string' && /^[\w.-]+\.(svg|png|jpe?g|webp)$/i.test(p.image)?p.image:'carton.svg';
    const saved=api.getSaved().includes(p.id);
    mount.innerHTML=`<div class="rc-wrap rc-product-page"><nav class="rc-breadcrumb" aria-label="Breadcrumb"><a href="index.html">Home</a> / <a href="catalog.html">Catalog</a> / <a href="catalog.html?category=${encodeURIComponent(p.category)}">${esc(p.category)}</a> / Product</nav><div class="rc-detail-grid"><div class="rc-detail-image"><img src="assets/images/${esc(image)}" alt="${esc(p.name)}"><span class="rc-small">Product illustration</span></div><section class="rc-detail-info"><span class="rc-kicker">${esc(p.category)} · ${esc(p.origin||'China')}</span><h1>${esc(p.name)}</h1><p class="rc-id">Product ID: ${esc(p.id)}</p><div class="rc-price">${money(p.price)} <small>/ ${esc(p.unit||'unit')}</small></div><p class="rc-small">Indicative price — final cost subject to quotation.</p><div class="rc-facts"><div><span>Minimum order</span><b>${esc(p.moq)} ${esc(p.unit)}</b></div><div><span>Estimated lead time</span><b>${esc(p.lead||'To be confirmed')}</b></div><div><span>Source country</span><b>${esc(p.origin||'China')}</b></div></div><p>${esc(p.description)}</p><div class="rc-product-actions"><a class="rc-primary" href="#request-quotation">Request quotation ${arrow}</a><button class="rc-secondary rc-save ${saved?'is-saved':''}" data-save="${esc(p.id)}" aria-pressed="${saved}">${saved?'Saved — remove':'Save product'}</button></div></section></div><div class="rc-detail-lower"><section class="rc-card"><h2>Product specifications</h2><ul class="rc-specs">${(Array.isArray(p.specs)?p.specs:[]).map(s=>`<li>${esc(s)}</li>`).join('')||'<li>Specifications available on request.</li>'}</ul><p class="rc-small">Supplier stock, exact specifications and shipping costs will be confirmed by the sourcing team.</p></section><section class="rc-card" id="request-quotation"><h2>Request a quotation</h2><p class="rc-small">Tell us the quantity and specifications you need. Preview requests are saved in this browser only.</p><form id="rcProductRFQ" class="rc-form"><div class="rc-two"><label>Quantity (${esc(p.unit)})<input name="quantity" type="number" min="${Math.max(1,Number(p.moq)||1)}" value="${Math.max(1,Number(p.moq)||1)}" required></label><label>Company name<input name="company" value="${esc(session()?.company||'')}" required></label></div><label>Work email<input name="email" type="email" value="${esc(session()?.email||'')}" required></label><label>Specifications / delivery requirements<textarea name="notes" rows="3" placeholder="Add your requirements"></textarea></label><button class="rc-primary" type="submit">Submit quotation request ${arrow}</button><p id="rcRFQResult" role="status" class="rc-result"></p></form></section></div><section class="rc-related"><div class="rc-section-head"><h2>Related products</h2><a href="catalog.html">Full catalog ${arrow}</a></div><div id="rcRelated" class="rc-related-grid"></div></section></div>`;
    const form=$('#rcProductRFQ');form.addEventListener('submit',async e=>{e.preventDefault();const button=$('button[type=submit]',form), result=$('#rcRFQResult');button.disabled=true;try{const values=Object.fromEntries(new FormData(form));const record=await api.submitRFQ({...values,productId:p.id,product:p.name,unit:p.unit});result.textContent='Quotation request saved locally: '+record.id+'.';if(session()){const a=document.createElement('a');a.href='buyer-dashboard.html#my-rfqs';a.textContent=' View my requests';result.append(a);} }catch(err){result.textContent='Unable to save request. Please try again.';}finally{button.disabled=false;}});
    try{let list=(await api.getProducts({category:p.category})).filter(x=>x.id!==p.id).slice(0,4);if(!list.length)list=(await api.getProducts({})).filter(x=>x.id!==p.id).slice(0,4);$('#rcRelated').innerHTML=list.map(x=>`<a class="rc-related-item" href="${linkProduct(x.id)}"><img src="assets/images/${esc(/^[\w.-]+\.(svg|png|jpe?g|webp)$/i.test(x.image)?x.image:'carton.svg')}" alt=""><strong>${esc(x.name)}</strong><span>${money(x.price)}</span></a>`).join('');}catch(e){}
  }
  function shipmentCard(s){return `<a class="rc-shipment-link" href="${linkTrack(s.id)}"><div><strong>${esc(s.product)}</strong><span>${esc(s.id)} · ${esc(s.quantity)} ordered</span></div><span class="rc-status">${esc(statusText(s))}</span>${arrow}</a>`;}
  function renderTracking(){
    const mount=mountNew();if(!mount)return;
    document.title='Track shipment | Real Capita Group';
    mount.innerHTML=`<div class="rc-wrap rc-tracking-page"><nav class="rc-breadcrumb"><a href="index.html">Home</a> / Shipment tracking</nav><div class="rc-tracking-head"><div><span class="rc-kicker">CHINA TO BANGLADESH</span><h1>Track your shipment</h1><p>Follow your order from the supplier to your doorstep.</p></div>${truck}</div><div class="rc-card rc-track-search"><form id="rcTrackForm" class="rc-form"><label>Tracking number<div class="rc-search-row"><input name="tracking" id="rcTrackingId" required placeholder="e.g. RCG-1001" autocomplete="off" maxlength="60"><button type="submit" class="rc-primary">Track shipment ${arrow}</button></div></label></form><p class="rc-small">Try a sample shipment: <button type="button" class="rc-text-button" data-rc-sample="RCG-1001">RCG-1001</button> · <button type="button" class="rc-text-button" data-rc-sample="RCG-1002">RCG-1002</button> · <button type="button" class="rc-text-button" data-rc-sample="RCG-1003">RCG-1003</button></p></div><div id="rcTrackResult" aria-live="polite"></div>${session()?'<section class="rc-card rc-shipments"><h2>'+ (isAdmin()?'All preview shipments':'My shipments') +'</h2><div id="rcMyShipments"></div></section>':'<p class="rc-small rc-signin-note"><a href="login.html">Sign in</a> to view your own shipments. Sample tracking numbers are available to visitors.</p>'}${isAdmin()?`<section class="rc-card rc-admin-shipments"><div class="rc-section-head"><h2>Shipment management</h2><span class="rc-status">Admin preview</span></div><p class="rc-small">Create a shipment after the purchase order has been confirmed. Updates are stored in this browser only.</p><div class="rc-two rc-admin-columns"><div><h3>Create shipment</h3><form id="rcCreateShipment" class="rc-form"><label>Purchase order reference<input name="orderRef" required maxlength="80" placeholder="PO-2026-001"></label><label>Buyer email<input name="buyer" type="email" required placeholder="buyer@company.com"></label><label>Product / order description<input name="product" required maxlength="140"></label><label>Quantity<input type="number" name="quantity" min="1" step="1" required></label><button type="submit" class="rc-primary">Create shipment</button></form></div><div><h3>Update shipment stage</h3><form id="rcUpdateShipment" class="rc-form"><label>Shipment<select id="rcAdminSelect" name="id" required></select></label><label>New stage<select name="stage" id="rcStage" required></select></label><label>Current location<input name="location" maxlength="120" placeholder="e.g. Dhaka warehouse" required></label><label>Update note<textarea name="note" rows="3" maxlength="300" placeholder="Optional details"></textarea></label><button type="submit" class="rc-primary">Save tracking update</button></form></div></div><p id="rcAdminResult" class="rc-result" role="status"></p></section>`:''}<p class="rc-small rc-tracking-disclaimer">Shipment information is illustrative in this frontend preview. No live GPS, carrier or warehouse system is connected. Do not enter real customer information.</p></div>`;
    const result=$('#rcTrackResult'), input=$('#rcTrackingId');
    function show(id){
      input.value=id||'';const s=lookup(id);
      if(!s){result.innerHTML='<div class="rc-card rc-empty"><h2>Shipment not found</h2><p>Check the tracking number or sign in with the account associated with the shipment.</p></div>';return;}
      const stage=STAGES[s.stage]||STAGES[0], last=s.events?.[s.events.length-1];
      result.innerHTML=`<div class="rc-card rc-tracking-summary"><div><span class="rc-kicker">${s.sample?'SAMPLE SHIPMENT':'PREVIEW SHIPMENT'}</span><h2>${esc(s.product)}</h2><p>${esc(s.id)} · Order ${esc(s.orderRef)} · Quantity ${esc(s.quantity)}</p><span class="rc-status">${esc(stage[0])}</span></div><div class="rc-current-location"><span>Current location</span><strong>${esc(s.location)}</strong><small>Last update: ${esc(dateLabel(last?.at))}</small></div></div><div class="rc-card rc-timeline-card"><h2>Shipment journey</h2><p class="rc-small">${esc(stage[2])}</p><ol class="rc-timeline">${STAGES.map((st,i)=>{const current=i===s.stage, done=i<s.stage, events=(s.events||[]).filter(e=>e.stage===i), event=events[events.length-1];return `<li class="${current?'current':done?'done':'pending'}" ${current?'aria-current="step"':''}><span class="rc-step-dot" aria-hidden="true">${done?'✓':i+1}</span><div><strong>${esc(st[0])}</strong><span>${esc(event?.location||st[1])}</span><small>${event?esc(dateLabel(event.at)):done?'Earlier stage — no timestamp recorded':'Awaiting update'}</small></div>${current?'<span class="rc-status">Current</span>':''}</li>`}).join('')}</ol></div><section class="rc-card rc-event-history"><h2>Tracking history</h2>${[...(s.events||[])].reverse().map(e=>`<div class="rc-event"><div><strong>${esc(STAGES[e.stage]?.[0])}</strong><p>${esc(e.location)}${e.note?' · '+esc(e.note):''}</p></div><small>${esc(dateLabel(e.at))}</small></div>`).join('')}</section>`;
      try{const url=new URL(location.href);url.searchParams.set('id',s.id);history.replaceState(null,'',url);}catch(e){}
    }
    function refresh(){
      const my=$('#rcMyShipments');if(my){const list=ownShipments();my.innerHTML=list.length?list.map(shipmentCard).join(''):'<p class="rc-small">No shipments have been created for this account yet.</p>';}
      const sel=$('#rcAdminSelect');if(sel){const selected=sel.value;sel.innerHTML=loadShipments().map(s=>`<option value="${esc(s.id)}">${esc(s.id)} — ${esc(s.product)}</option>`).join('');if([...sel.options].some(o=>o.value===selected))sel.value=selected;fillStages();}
    }
    function fillStages(){const sel=$('#rcAdminSelect'), stage=$('#rcStage');if(!sel||!stage)return;const s=lookup(sel.value);if(!s)return;stage.innerHTML=STAGES.map((v,i)=>i>=s.stage?`<option value="${i}">${esc(v[0])}</option>`:'').join('');stage.value=String(Math.min(s.stage+1,STAGES.length-1));setLocation();}
    function setLocation(){const f=$('#rcUpdateShipment');if(f)f.elements.location.value=STAGES[Number(f.elements.stage.value)]?.[1]||'';}
    $('#rcTrackForm').addEventListener('submit',e=>{e.preventDefault();show(input.value.trim());});
    $$('[data-rc-sample]').forEach(b=>b.addEventListener('click',()=>show(b.dataset.rcSample)));
    $('#rcMyShipments')?.addEventListener('click',e=>{const a=e.target.closest('a');if(a&&!e.ctrlKey&&!e.metaKey){e.preventDefault();show(new URL(a.href).searchParams.get('id'));result.scrollIntoView({behavior:'smooth',block:'start'});}});
    $('#rcAdminSelect')?.addEventListener('change',fillStages);$('#rcStage')?.addEventListener('change',setLocation);
    $('#rcCreateShipment')?.addEventListener('submit',e=>{e.preventDefault();if(!isAdmin())return;const values=Object.fromEntries(new FormData(e.target));let id;do{id='RCG-'+(window.crypto?.randomUUID?.().slice(0,8).toUpperCase()||Math.random().toString(36).slice(2,10).toUpperCase());}while(loadShipments().some(x=>x.id===id));const s={id,orderRef:values.orderRef.trim(),buyer:email(values.buyer),product:values.product.trim(),quantity:Number(values.quantity),stage:0,location:STAGES[0][1],events:[{stage:0,location:STAGES[0][1],note:'Preview shipment created.',at:now()}],sample:false};if(!s.product||!s.orderRef||!s.buyer||!Number.isSafeInteger(s.quantity)||s.quantity<1){$('#rcAdminResult').textContent='Enter valid order details.';return;}loadShipments().unshift(s);const persisted=persist();e.target.reset();refresh();$('#rcAdminSelect').value=id;fillStages();show(id);$('#rcAdminResult').textContent='Created '+id+(persisted?' in this browser.':' for this page only; browser storage unavailable.');});
    $('#rcUpdateShipment')?.addEventListener('submit',e=>{e.preventDefault();if(!isAdmin())return;const v=Object.fromEntries(new FormData(e.target)),s=lookup(v.id),stage=Number(v.stage),loc=v.location.trim();if(!s||!Number.isInteger(stage)||stage<s.stage||stage>=STAGES.length||!loc){$('#rcAdminResult').textContent='Choose a valid forward stage and location.';return;}s.stage=stage;s.location=loc;s.events.push({stage,location:loc,note:v.note.trim(),at:now()});const persisted=persist();refresh();show(s.id);$('#rcAdminResult').textContent='Updated '+s.id+(persisted?' in this browser.':' for this page only; browser storage unavailable.');});
    refresh();const id=new URLSearchParams(location.search).get('id');if(id)show(id);
  }
  function dashboardTracking(){
    if(!['buyer','admin'].includes(page))return;
    const main=$('.dash-main');if(!main)return;
    const sec=document.createElement('section');sec.className='dash-card rc-dashboard-track';
    const list=ownShipments();sec.innerHTML=`<div class="rc-section-head"><h2>${page==='admin'?'Shipment tracking management':'My shipments'}</h2><a href="tracking.html">${page==='admin'?'Manage shipments':'Track shipment'} ${arrow}</a></div>${list.length?list.slice(0,3).map(shipmentCard).join(''):'<p class="rc-small">No preview shipments for this account yet.</p>'}<p class="rc-small">Shipment stages and updates are browser-local preview records.</p>`;
    const metrics=$('.metric-grid',main);if(metrics)metrics.after(sec);else main.append(sec);
  }
  function chatbot(){
    const wrap=document.createElement('div');wrap.className='rc-chat-root';wrap.innerHTML=`<button id="rcChatToggle" class="rc-chat-toggle" type="button" aria-label="Open sourcing assistant" aria-expanded="false">${chatIcon}<span>Ask assistant</span></button><section class="rc-chat-panel" id="rcChatPanel" hidden aria-label="Sourcing assistant"><header><div><strong>Real Capita Assistant</strong><small id="rcAssistantMode">Smart catalog assistant · Local v4</small></div><div class="rc-chat-header-actions"><button id="rcChatReset" type="button" aria-label="Start new conversation" title="New conversation">↻</button><button id="rcChatClose" type="button" aria-label="Close assistant">×</button></div></header><div id="rcChatMessages" class="rc-chat-messages" role="log" aria-live="polite"></div><div class="rc-chat-quick"><button data-question="Help me start a business">Start a business</button><button data-question="Find solar panels in 20k">Solar panels under ৳20k</button><button data-question="Track RCG-1002">Track order</button></div><form id="rcChatForm"><label class="rc-visually-hidden" for="rcChatInput">Message</label><input id="rcChatInput" placeholder="Find a product, set a budget…" required maxlength="1000" autocomplete="off"><button type="submit" aria-label="Send message">${arrow}</button></form><small class="rc-chat-foot">Free local assistant · No external AI service. Prices are indicative; use sample data only.</small></section>`;
    document.body.append(wrap);
    const toggle=$('#rcChatToggle'),panel=$('#rcChatPanel'),input=$('#rcChatInput'),msgs=$('#rcChatMessages'),btn=$('#rcChatForm button');
    let busy=false, lastSearch='', lastProducts=[], lastTracking='', businessMode=false, lastBudget=null, lastMode='unit', lastQty=null;
    const digits = s => String(s??'').replace(/[০-৯]/g,d=>String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
    const normalize = s => digits(s).toLowerCase().replace(/সোলার\s*প্যানেল|সৌর\s*প্যানেল/g,'solar panel').replace(/ব্যাটারি/g,'battery').replace(/ইনভার্টার/g,'inverter').replace(/সোলার/g,'solar').replace(/[^\p{L}\p{M}\p{N}]+/gu,' ').trim().replace(/\bpanels\b/g,'panel').replace(/\bbatteries\b/g,'battery').replace(/\b(inverters|motors|helmets|pumps|shoes|fans|products|items|bags|pcs|pieces)\b/g,x=>x==='shoes'?'shoe':x==='pcs'||x==='pieces'?'piece':x.slice(0,-1));
    const stop=new Set('a an the i me my we our you your us can could would should please want need help find search show look looking for get buy buying sell selling start starting business in on at from to of and or with under below less than around about how what is are do does have has there any product catalog website websites site sites list available recommend suggest some suitable best cheapest cheaper cheap more price prices cost budget taka bdt tk unit units moq quantity order import wholesale sourcing bangladesh china new idea ideas plan plans launch begin startup setup set up resell resale within maximum max up upto per total stock overall each only affordable one ones something anything compare sort lowest limit minimum goods spend spending have got this that those these it them piece pieces pcs not over above now instead same options option other otherwise all everything can afford money which clear remove without change increase decrease lower higher different tell me please much currently can afford  খুঁজে দাও দেখাও চাই মধ্যে টাকার টাকা হাজার লাখ লক্ষ বাজেট কিনতে পণ্য কি আছে আমার'.split(' '));
    const num=n=>{if(n===null||n===undefined||typeof n==='boolean'||String(n).trim()==='')return null;const v=Number(digits(n).replace(/,/g,''));return Number.isFinite(v)&&v>=0?v:null;};
    const amountPattern = String.raw`(?:(?:৳|BDT|TK\.?|taka)\s*)?(\d[\d,]*(?:\.\d+)?)\s*(k\b|thousand\b|lakh\b|lac\b|crore\b|হাজার|লাখ|লক্ষ|কোটি)?\s*(?:৳|BDT\b|TK\b\.?|taka\b|টাকার|টাকা)?`;
    function budgetInfo(q){
      const raw=digits(q), foreign=/\b(?:usd|eur|gbp|dollars?|rupees?|inr)\b|[$€£₹]/i.test(raw);
      if(foreign)return {unsupported:true,clean:raw};
      const patterns=[
        new RegExp(String.raw`(?:\b(?:under|below|within|less than|no more than|not more than|not over|up to|upto|max(?:imum)?|budget(?:\s+(?:of|is|around|limit))?|around|about|in|for|at|have|got|spend)\s*[:=]?\s*|বাজেট\s*[:=]?\s*)`+amountPattern+String.raw`(?![\da-z]|[.,]\d|\s*(?:w(?:att)?s?|kw|v|volt|ah|mah|kg|mm|cm|pcs|pieces|units|sets|panels|items)\b)`,'i'),
        /(?:৳|\b(?:BDT|TK\.?|taka)\b)\s*(\d[\d,]*(?:\.\d+)?)\s*(k\b|thousand\b|lakh\b|lac\b|crore\b|হাজার|লাখ|লক্ষ|কোটি)?/i,
        /(\d[\d,]*(?:\.\d+)?)\s*(k\b|thousand\b|lakh\b|lac\b|crore\b|হাজার|লাখ|লক্ষ|কোটি)(?:\s*(?:৳|BDT\b|TK\b|taka\b|টাকার|টাকা))?/i,
        /(\d[\d,]*(?:\.\d+)?)\s*(?:৳|BDT\b|TK\b|taka\b|টাকার|টাকা)/i,
        /^(\d[\d,]*(?:\.\d+)?)\s*$/
      ];
      for(const re of patterns){const m=raw.match(re);if(!m)continue;const value=num(m[1])*({k:1000,thousand:1000,lakh:100000,lac:100000,crore:10000000,'হাজার':1000,'লাখ':100000,'লক্ষ':100000,'কোটি':10000000}[String(m[2]||'').toLowerCase()]||1);if(Number.isFinite(value)&&value>=0)return {value,clean:(raw.slice(0,m.index)+' '+raw.slice(m.index+m[0].length)).trim()};}
      return {value:null,clean:raw};
    }
    const tokens=s=>[...new Set(normalize(s).split(' ').filter(x=>x.length>1&&!stop.has(x)&&!/^\d+$/.test(x)))];
    const quantityInfo=q=>{const m=digits(q).match(/\b(\d[\d,]*)\s*(?:pcs|pieces|units|sets|items)\b/i);const n=m?num(m[1]):null;return n&&Number.isSafeInteger(n)?n:null;};
    const img=p=>typeof p.image==='string'&&/^[\w.-]+\.(svg|png|jpe?g|webp)$/i.test(p.image)?'assets/images/'+p.image:'assets/images/carton.svg';
    function message(text,type='bot',links=[],products=[]){
      const row=document.createElement('div');row.className='rc-msg '+type;const txt=document.createElement('p');txt.textContent=text;row.append(txt);
      links.forEach(l=>{const a=document.createElement('a');a.href=l.href;a.textContent=l.label;row.append(a);});
      products.slice(0,5).forEach(p=>{const a=document.createElement('a');a.className='rc-chat-product';a.href=linkProduct(p.id);const im=document.createElement('img');im.src=img(p);im.alt='';im.loading='lazy';im.onerror=()=>{im.hidden=true};const block=document.createElement('div'),name=document.createElement('strong'),meta=document.createElement('small');name.textContent=p.name;const price=num(p.price),moq=num(p.moq);meta.textContent=(price===null?'Price on request':money(price)+' / '+(p.unit||'unit'))+' · MOQ '+(moq===null?'on request':moq);block.append(name,meta);a.append(im,block);row.append(a);});
      msgs.append(row);msgs.scrollTop=msgs.scrollHeight;return row;
    }
    async function getCatalog(){try{const list=await api.getProducts({});if(Array.isArray(list))return list.filter(p=>p&&p.id&&p.name);}catch(e){}return Array.isArray(data?.products)?data.products.filter(p=>p&&p.id&&p.name):[];}
    function matches(q,products){
      const pid=String(q).match(/^RC-[\w-]+$/i)?.[0];if(pid)return {exact:products.filter(p=>String(p.id).toLowerCase()===pid.toLowerCase()),related:[]};
      const ts=tokens(q);if(!ts.length)return {exact:[],related:[]};
      const words=s=>new Set(normalize(s).split(' '));
      const scored=products.map(p=>{const names=words(p.name),category=words(p.category),all=words([p.name,p.category,p.description,...(Array.isArray(p.specs)?p.specs:[])].join(' '));const hit=ts.filter(t=>all.has(t)).length,nh=ts.filter(t=>names.has(t)).length,ch=ts.filter(t=>category.has(t)).length;return {p,hit,nh,ch,score:nh*6+ch*2+hit};}).filter(x=>x.hit).sort((a,b)=>b.score-a.score);
      // Exact means all requested keywords appear in the product name or category. A description mentioning panels does not turn an inverter into a panel.
      const exact=scored.filter(x=>x.nh===ts.length||x.ch===ts.length||(x.nh>0&&ts.every(t=>words(x.p.name+' '+x.p.category).has(t))));
      return {exact:exact.map(x=>x.p),related:scored.filter(x=>!exact.includes(x)).map(x=>x.p)};
    }
    function businessAdvice(b){return 'A practical way to start a small import/resale business in Bangladesh:\n1. Choose a customer group and validate demand.\n2. Compare products by price, MOQ, warranty and competition.\n3. Request a sample and landed-cost quotation.\n4. Reserve money for freight, customs, delivery and returns.\n5. Start with a small test order.\n'+(b!==null?'Your stated budget is '+money(b)+'. The catalog goods cost is not the total import cost.\n':'')+'Tell me your preferred product category or budget and I can show catalog options.';}
    function trackReply(q){const id=q.match(/\bRCG-[a-z0-9]+\b/i)?.[0]||(/\b(it|that|same|when|arrival|delivered|now)\b/i.test(q)?lastTracking:'');if(id){lastTracking=id;const s=lookup(id);return s?{text:`${s.id}: ${statusText(s)}. Current location: ${s.location}. Last recorded update: ${dateLabel(s.events?.at(-1)?.at)}. ${s.sample?'This is a sample shipment.':'This is a browser-local preview record.'} I cannot confirm a live arrival time.`,links:[{href:linkTrack(s.id),label:'View shipment journey →'}]}:{text:'I could not find an accessible shipment for that tracking number. Check the ID or sign in to the corresponding account.',links:[{href:'tracking.html',label:'Track shipment →'}]};}return {text:'Enter your RCG tracking number to check its recorded stage, location and history. Try sample RCG-1002. Real-time carrier updates are not connected.',links:[{href:'tracking.html',label:'Track shipment →'}]};}
    function isTracking(q){return /\bRCG-[a-z0-9]+\b|\b(track(?:ing)?|shipment|parcel|warehouse|customs clearance)\b|where.*(?:my order|my product)|ট্র্যাক/i.test(q)||!!(lastTracking&&/^(when|where|has it|is it|did it|what about delivery)/i.test(q));}
    function localReply(q,products){
      if(isTracking(q))return trackReply(q);
      const parsed=budgetInfo(q), b=parsed.value??null, qty=quantityInfo(q);
      if(parsed.unsupported)return {text:'Catalog prices are in Bangladeshi taka (BDT). Please enter a budget in taka; I do not perform live currency conversion.'};
      const business=/\b(start|launch|setup|set up|begin|plan|grow|new)\b.{0,50}\bbusiness\b|\bbusiness\s+(idea|plan|advice)|ব্যবসা/i.test(q);
      const productAction=/\b(find|search|show|recommend|suggest|looking for|buy|source|compare|products?|catalog|options?)\b|খুঁজে|দেখাও|পণ্য/i.test(q);
      const unitExplicit=/\b(per unit|per piece|each|unit price|single|one piece)\b/i.test(q), totalExplicit=/\b(total|whole order|minimum order|bulk|stock|wholesale|order budget)\b/i.test(q);
      const noBudget=/\b(any price|no budget|remove budget|clear budget|without budget)\b/i.test(q);
      let searchText=parsed.clean.replace(/\b\d[\d,]*\s*(?:pcs|pieces|units|sets|items)\b/gi,' ');
      if(business&&/\b(find|search|show|recommend|suggest)\b/i.test(searchText))searchText=searchText.split(/\b(?:find|search|show|recommend|suggest)\b/i).at(-1);
      const id=q.match(/\bRC-[\w-]+\b/i)?.[0], terms=tokens(searchText), fresh=terms.length>0||!!id;
      const follow=!!lastSearch&&!fresh&&(b!==null||qty!==null||noBudget||unitExplicit||totalExplicit||/\b(cheaper|cheapest|lowest|compare|price|moq|quantity|more|ones|options|how much|what about)\b/i.test(q));
      if(business)businessMode=true;
      // A specific new product starts a new search; a bare budget or comparison refines the previous search.
      let match=matches(searchText,products);
      if(id){const p=products.find(x=>String(x.id).toLowerCase()===id.toLowerCase());match={exact:p?[p]:[],related:[]};}
      if(follow)match=lastSearch==='*'?{exact:products,related:[]}:matches(lastSearch,products);
      const recognized=match.exact.length>0||match.related.length>0;
      const browseAll=!fresh&&!follow&&(b!==null||qty!==null)&&(productAction||business||businessMode||!lastSearch);
      const wantSearch=follow||browseAll||(fresh&&(productAction||recognized||id||b!==null));
      if(wantSearch){
        if(!follow){lastSearch=browseAll?'*':id||searchText;lastBudget=null;lastQty=null;lastMode=(businessMode||totalExplicit)?'total':'unit';}
        if(browseAll)match={exact:products,related:[]};
        if(noBudget)lastBudget=null;else if(b!==null)lastBudget=b;
        if(qty!==null){lastQty=qty;lastMode='total';}
        if(unitExplicit){lastMode='unit';lastQty=null;}else if(totalExplicit||business)lastMode='total';
        const limit=lastBudget, mode=lastMode, requested=lastQty;
        const cost=p=>{const price=num(p.price),moq=num(p.moq);if(price===null)return null;if(requested!==null&&(moq===null||requested<Math.max(1,moq)))return null;if(mode==='unit')return price;if(moq===null)return null;return price*(requested??Math.max(1,moq));};
        const fit=p=>{const c=cost(p);return (requested===null||c!==null)&&(limit===null||c!==null&&c<=limit);};
        const exact=match.exact,related=match.related;
        // Never mix cheaper unrelated items into a genuine matching result set.
        const usingRelated=!exact.length&&related.length>0;
        let results=(exact.length?exact:related).filter(fit);
        if(limit!==null||/\b(cheap|cheaper|cheapest|lowest|compare|sort by price)\b/i.test(q))results.sort((a,b)=>(cost(a)??Infinity)-(cost(b)??Infinity));
        const total=results.length;lastProducts=results.slice(0,5);
        let text=limit!==null?'Budget: '+money(limit)+(mode==='unit'?' per unit':requested!==null?' for '+requested+' units':' for the minimum wholesale order')+'.\n':'';
        if(requested!==null&&limit===null)text+='Requested quantity: '+requested+' units.\n';
        if(exact.length&&total)text+=`Found ${total} ${total===1?'product':'products'}${limit!==null?' within your budget':''}${lastSearch==='*'?' in the catalog':' matching your search'}.`;
        else if(exact.length)text+='Matching products exist, but none meet your current '+(limit!==null?'budget':'quantity')+' requirement. Try a higher budget, a different quantity or request a quotation.';
        else if(usingRelated)text+='No exact product match in the current catalog. '+(total?'The following related items are alternatives, not the requested product.':'No related items meet your current filters.');
        else text+='No exact or related product was found in the current catalog. Request custom sourcing or try another product name.';
        if(total>5)text+=' Showing the first 5 of '+total+'.';
        if(lastProducts.length){text+='\n'+lastProducts.map(p=>{const price=num(p.price),moq=num(p.moq);const minimum=price!==null&&moq!==null?price*Math.max(1,moq):null;return p.name+': '+(price===null?'price on request':money(price)+' / '+(p.unit||'unit'))+'; MOQ '+(moq??'on request')+(minimum===null?'':'; minimum goods '+money(minimum))+(requested!==null&&cost(p)!==null?'; '+requested+' units '+money(cost(p)):'')+(mode==='unit'&&limit!==null&&minimum!==null&&minimum>limit?' (minimum order exceeds this budget)':'')+'.';}).join('\n');}
        text+='\nPrices are indicative and exclude shipping, customs and other charges.';
        return {text:(business?businessAdvice(b)+'\n\n':'')+text,products:lastProducts,links:[{href:'catalog.html',label:'Browse complete catalog →'}]};
      }
      if(business||(businessMode&&b!==null))return {text:businessAdvice(b),links:[{href:'catalog.html',label:'Explore products for resale →'}]};
      if(/\b(moq|minimum order)\b/i.test(q))return {text:'MOQ means minimum order quantity: the smallest number of units a supplier accepts. Multiply MOQ by unit price to estimate minimum goods cost, before freight and taxes.'};
      if(/\b(profit|margin|markup|break even|landed cost|roi)\b/i.test(q))return {text:'Landed cost = goods + freight + customs/taxes + local delivery + other fees. Profit per unit = selling price − total cost per unit. Profit margin = profit ÷ selling price × 100%. Use confirmed quotations rather than sample catalog prices.'};
      if(/\b(quote|rfq|quotation|bulk order)\b/i.test(q))return {text:'Open a product page and enter quantity, company details and specifications in the RFQ form. The sourcing team will need to confirm supplier price, shipping and delivery terms.',links:[{href:'catalog.html',label:'Browse products →'}]};
      if(/\b(login|log in|register|sign in|account|profile)\b/i.test(q))return {text:'Create a business buyer account or sign in to manage your profile and quotation requests. This preview saves data only in the current browser.',links:[{href:'register.html',label:'Register →'},{href:'login.html',label:'Sign in →'}]};
      if(/\b(solar|photovoltaic)\b/i.test(q))return {text:'Solar panels generate DC electricity from sunlight; inverters convert DC to AC. The right system depends on power demand, panel output, inverter compatibility and installation. Try “find solar panels in 20k”.'};
      if(/\b(hello|hi|hey|thanks|thank you|assalamu alaikum)\b/i.test(q))return {text:'Hello! I can help you plan a business, compare catalog products and track preview shipments. Try “Find solar panels in 20k”.'};
      return {text:'I am a free local sourcing assistant, not a general-purpose AI. I can search products by name and budget, compare minimum orders, offer basic business guidance, and look up shipment records. Try “Find solar panels in 20k” or “Show products within 50,000 taka”.',links:[{href:'catalog.html',label:'Browse catalog →'}]};
    }
    async function send(text){
      text=String(text||'').trim();if(!text||busy)return;busy=true;btn.disabled=true;$('#rcChatReset').disabled=true;message(text,'user');input.value='';const pending=message('Searching…');
      try{const r=localReply(text,await getCatalog());pending.remove();message(r.text,'bot',r.links||[],r.products||[]);}
      catch(e){pending.remove();message('I could not read the catalog right now. Please try again or open the catalog.','bot',[{href:'catalog.html',label:'Browse catalog →'}]);}
      finally{busy=false;btn.disabled=false;$('#rcChatReset').disabled=false;}
    }
    const welcome='Hi! Try “Find solar panels in 20k” or “Show products under 50,000 taka”. I can search the catalog, compare prices and minimum orders, help with business planning, and track preview shipments. All responses run locally.';
    function open(state){panel.hidden=!state;toggle.setAttribute('aria-expanded',String(state));if(state)input.focus();else toggle.focus();}
    toggle.addEventListener('click',()=>open(panel.hidden));$('#rcChatClose').addEventListener('click',()=>open(false));$('#rcChatReset').addEventListener('click',()=>{if(busy)return;lastSearch='';lastProducts=[];lastTracking='';businessMode=false;lastBudget=null;lastMode='unit';lastQty=null;msgs.replaceChildren();message(welcome);input.focus();});panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();open(false);}});
    $('#rcChatForm').addEventListener('submit',e=>{e.preventDefault();send(input.value);});$$('[data-question]',wrap).forEach(b=>b.addEventListener('click',()=>send(b.dataset.question)));message(welcome);
  }
  addNavigation();
  if(page==='home')cleanHome();
  if(page==='product')renderProduct();
  if(page==='tracking')renderTracking();
  dashboardTracking();upgradeLinks();
  // Catalog results are rerendered asynchronously by the original app.
  const obs=new MutationObserver(records=>{for(const record of records){for(const node of record.addedNodes){if(node.nodeType===1){if(node.matches?.('a[data-detail],.product-art[data-detail]'))upgradeLinks(node.parentElement||document);else upgradeLinks(node);}}}});
  obs.observe($('#app'),{childList:true,subtree:true});
  chatbot();
})();
