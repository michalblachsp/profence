(() => {
  'use strict';
  if (window.profencePrivacy) return;
  const VERSION = '2026-12-05.3';
  const KEY = 'profence.consent.v2';
  const DAYS = 180;
  const GA = 'G-F8EKWQ3239';
  const CLARITY = 'zo15jk1b3x';
  const panel = document.getElementById('pf-consent');
  if (!panel) return;
  const settings = document.getElementById('pf-consent-options');
  const gaInput = document.getElementById('pf-consent-ga');
  const clarityInput = document.getElementById('pf-consent-clarity');
  const status = document.getElementById('pf-consent-status');
  const hosts = ['profence.pro', 'www.profence.pro', 'profence-lp.web.app', 'profence-lp.firebaseapp.com'];
  const allowedHost = hosts.includes(location.hostname);
  let choice = {analytics:false, recordings:false};
  let gaStarted = false, clarityStarted = false;
  let returnFocus;
  let receipt;
  const once = new Set();
  const read = () => {
    try {
      const data = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (data?.version === VERSION && typeof data.analytics === 'boolean' && typeof data.recordings === 'boolean' && Number.isFinite(data.time) && data.time <= Date.now() && Date.now() - data.time < DAYS * 86400000) return data;
    } catch {}
    return null;
  };
  window.dataLayer = window.dataLayer || [];
  window.gtag = function() { window.dataLayer.push(arguments); };
  window.gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  function load(src) { const script=document.createElement('script'); script.src=src; script.async=true; document.head.appendChild(script); }
  function cleanReferrer() { try { return new URL(document.referrer).origin; } catch { return ''; } }
  function campaign() {
    const params = new URLSearchParams(location.search), result = {};
    for (const [source,target] of [['utm_source','campaign_source'],['utm_medium','campaign_medium'],['utm_campaign','campaign_name'],['utm_id','campaign_id'],['utm_content','campaign_content'],['utm_term','campaign_term']]) {
      const value=params.get(source);
      // Only campaign slugs, never arbitrary free text, emails, telephone numbers or click identifiers.
      if (value && value.length <= 100 && /^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(value) && (source==='utm_id'||!/^\d{7,}$/.test(value))) result[target]=value;
    }
    return result;
  }
  // Consent-gated first touch and last non-direct touch, shared by every ad platform.
  const ATTR_KEY = 'profence.attribution.v1';
  const ATTR_TTL = 90 * 86400000;
  let attribution = null, attributionCaptured = false;
  const slug = value => typeof value === 'string' && value.length <= 100 && /^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(value) ? value : '';
  function captureAttribution() {
    if (!allowedHost || !choice.analytics || attributionCaptured) return;
    attributionCaptured=true;
    const now = Date.now();
    try {
      const saved = JSON.parse(localStorage.getItem(ATTR_KEY) || 'null');
      if (saved?.version === 1 && saved.expiresAt > now && saved.expiresAt <= now + ATTR_TTL && saved.first && saved.last) attribution = saved;
    } catch {}
    const query = new URLSearchParams(location.search);
    const touch = { source: slug(query.get('utm_source')), medium: slug(query.get('utm_medium')), campaign: slug(query.get('utm_campaign')), campaign_id: slug(query.get('utm_id')), content: slug(query.get('utm_content')), term: slug(query.get('utm_term')), landing_page: location.pathname, referrer: cleanReferrer(), time: now };
    const external = touch.referrer && !hosts.includes(new URL(touch.referrer).hostname);
    if (!touch.source && ['gclid','gbraid','wbraid'].some(key => query.has(key))) { touch.source='google'; touch.medium='cpc'; }
    if (!touch.source) {
      touch.source = external ? new URL(touch.referrer).hostname : '(direct)';
      touch.medium = external ? 'referral' : '(none)';
    }
    if (!attribution) { attribution = {version:1, expiresAt:now + ATTR_TTL, first:touch, last:touch}; try { localStorage.removeItem('profence.cta.v1'); } catch {} }
    else if (touch.source !== '(direct)' && (query.has('utm_source') || ['gclid','gbraid','wbraid'].some(key=>query.has(key)) || external)) { attribution.last = touch; try { localStorage.removeItem('profence.cta.v1'); } catch {} }
    try { localStorage.setItem(ATTR_KEY, JSON.stringify(attribution)); } catch {}
  }
  window.profenceAttribution = () => choice.analytics && allowedHost && attribution && attribution.expiresAt > Date.now()
    ? JSON.parse(JSON.stringify({version:1, consent:{analytics:true,version:VERSION}, first:attribution.first, last:attribution.last, cta:window.profenceCtaContext?.() || null})) : null;
  const eventKeys = {
    view_offer:['model'], view_project:['image_index'], quote_click:['destination','placement'], phone_click:['placement'], email_click:['placement'], whatsapp_click:['placement'], page_ready:['page_type'], navigation_click:['destination','placement'], cta_view:['cta_id','cta_page','cta_placement','cta_target','view_method'], cta_click:['cta_id','cta_page','cta_placement','cta_target','first_click'], contact_click:['contact_method','placement'],
    model_select:['model'], surface_select:['surface'], gallery_open:['image_index'], faq_open:['faq_index'],
    section_view:['section'], scroll_depth:['percent'], calculator_start:[], calculator_option:['option','value'],
    form_start:['form_id'], form_validation_error:['form_id','field_type'], inquiry_prepared:['form_id'], generate_lead:['form_id','cta_id','cta_page','submit_cta_id']
  };
  const permitted = {
    cta_target:['calculator','contact','phone','email','models','form','submit_form','other'], view_method:['visible','click'], first_click:['true','false'],
    page_type:['home','calculator','contact','investors','guide','legal','other'],
    destination:['calculator','contact','investors','guide','models'], placement:['header','footer','hero','content'],
    contact_method:['phone','email'], model:['full','open','mixed','vertical','help'],
    surface:['grooved','smooth','grain_3d','brushed','wood_grain'],
    image_index:['0','1','2','3'], faq_index:['0','1','2','3','4','5','6','7','8','9'],
    section:['modele','cena','elementy-systemu','montaz','bramy','kolory','powierzchnie','poradnik','galeria','proces','kontakt','inwestorzy','faq'],
    percent:['25','50','75','90'], option:['model','color','surface','ground','gate'],
    value:['full','open','mixed','vertical','help','grooved','smooth','grain_3d','brushed','wood_grain','yes','no','brown','gray','black','teak','other','concrete','soil','unknown'],
    form_id:['calculator','contact'], field_type:['email','tel','number','other']
  };
  function track(name, params = {}) {
    if (!allowedHost || !Object.hasOwn(eventKeys,name)) return;
    const safe={};
    for (const key of eventKeys[name]) if (permitted[key]?.includes(String(params[key])) || (['cta_id','submit_cta_id','cta_placement'].includes(key) && typeof params[key]==='string' && /^[a-z][a-z0-9_-]{0,63}$/.test(params[key])) || (key==='cta_page' && typeof params[key]==='string' && /^\/[a-zA-Z0-9/_-]{0,200}$/.test(params[key]))) safe[key]=String(params[key]);
    if (choice.analytics && gaStarted) window.gtag('event',name,safe);
    if (choice.recordings && clarityStarted) window.clarity('event',name);
  }
  const pageType = () => location.pathname==='/'?'home':location.pathname.startsWith('/kalkulator')?'calculator':location.pathname.startsWith('/kontakt')?'contact':location.pathname.startsWith('/dla-inwestorow')?'investors':location.pathname.startsWith('/poradnik')?'guide':/^\/(cookies|polityka-prywatnosci|regulamin)/.test(location.pathname)?'legal':'other';
  function start() {
    if (!allowedHost) return;
    captureAttribution();
    if (choice.analytics && !gaStarted) {
      gaStarted=true;
      window.gtag('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
      window.gtag('js',new Date());
      window.gtag('config',GA,{page_location:location.origin+location.pathname,page_referrer:cleanReferrer(),allow_google_signals:false,allow_ad_personalization_signals:false,cookie_expires:DAYS*86400,cookie_update:false,...campaign()});
      load('https://www.googletagmanager.com/gtag/js?id='+GA);
    }
    if (choice.recordings && !clarityStarted) {
      clarityStarted=true;
      window.clarity=window.clarity||function(){(window.clarity.q=window.clarity.q||[]).push(arguments);};
      window.clarity('consentv2',{analytics_Storage:'granted',ad_Storage:'denied'});
      document.querySelectorAll('form, input, textarea, select, [role="status"]').forEach(el=>el.setAttribute('data-clarity-mask','true'));
      load('https://www.clarity.ms/tag/'+CLARITY);
    }
  }
  function clearCookies(prefix) {
    const paths=['/']; const segments=location.pathname.split('/').filter(Boolean);
    for(let i=1;i<=segments.length;i++) paths.push('/'+segments.slice(0,i).join('/'),'/'+segments.slice(0,i).join('/')+'/');
    for(const entry of document.cookie.split(';')) {
      const name=entry.split('=')[0].trim(); if(!prefix.test(name))continue;
      const parts=location.hostname.split('.');
      for(const path of paths)for(const domain of ['',...parts.map((_,i)=>parts.slice(i).join('.'))]) document.cookie=name+'=; Max-Age=0; Path='+path+';'+(domain?' Domain='+domain+';':'')+' SameSite=Lax';
    }
  }
  function toggle(open, expanded=false) {
    panel.hidden=!open; settings.hidden=!expanded;
    document.getElementById('pf-consent-customize').setAttribute('aria-expanded',String(expanded));
    gaInput.checked=choice.analytics; clarityInput.checked=choice.recordings;
    document.querySelectorAll('[data-pf-cookie-settings]').forEach(el=>el.setAttribute('aria-expanded',String(open)));
  }
  function open() { returnFocus=document.activeElement; toggle(true,true); document.getElementById('pf-consent-title').focus({preventScroll:true}); }
  function choose(next, action) {
    const previous={...choice}; choice=next;
    receipt={version:VERSION,time:Date.now(),id:crypto.randomUUID(),analytics:next.analytics,recordings:next.recordings,action};
    try { localStorage.setItem(KEY,JSON.stringify(receipt)); localStorage.removeItem('profence.analytics-consent.v1'); } catch { status.textContent='Przeglądarka nie zapisała wyboru. Po ponownym otwarciu strony poprosimy o niego ponownie.'; }
    const revokeGA=gaStarted&&!choice.analytics, revokeClarity=clarityStarted&&!choice.recordings;
    if(!choice.analytics) {
      attribution=null; attributionCaptured=false; try { localStorage.removeItem(ATTR_KEY); } catch {}
      window.gtag('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
      clearCookies(/^(_ga(?:_|$)|_gid$|_gat)/);
    }
    if(!choice.recordings) {
      if(clarityStarted)window.clarity('consentv2',{analytics_Storage:'denied',ad_Storage:'denied'});
      clearCookies(/^(_clck|_clsk)$/);
    }
    document.dispatchEvent?.(new CustomEvent('profence:consent-change'));
    toggle(false); returnFocus?.focus?.({preventScroll:true});
    if(revokeGA||revokeClarity){location.reload();return;}
    start();
    document.dispatchEvent?.(new CustomEvent('profence:consent-change'));
    if((!previous.analytics&&choice.analytics)||(!previous.recordings&&choice.recordings))track('page_ready',{page_type:pageType()});
  }
  window.profencePrivacy={open, state:()=>({...choice}), receipt:()=>receipt?{...receipt}:null};
  window.profenceTrack=track;
  document.querySelectorAll('[data-pf-cookie-settings]').forEach(el=>el.addEventListener('click',open));
  document.getElementById('pf-consent-customize').addEventListener('click',()=>{settings.hidden=!settings.hidden;document.getElementById('pf-consent-customize').setAttribute('aria-expanded',String(!settings.hidden));});
  document.getElementById('pf-consent-reject').addEventListener('click',()=>choose({analytics:false,recordings:false},'reject_all'));
  document.getElementById('pf-consent-accept').addEventListener('click',()=>choose({analytics:true,recordings:true},'accept_all'));
  document.getElementById('pf-consent-save').addEventListener('click',()=>choose({analytics:gaInput.checked,recordings:clarityInput.checked},'save_selection'));
  document.getElementById('pf-consent-download').addEventListener('click',()=>{
    const data=read()||receipt; if(!data){status.textContent='Najpierw zapisz swój wybór.';return;}
    const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download='profence-potwierdzenie-wyboru.json';a.click();URL.revokeObjectURL(url);
  });
  window.addEventListener('storage',event=>{if(event.key===KEY||event.key===null)location.reload();});
  receipt=read(); if(receipt)choice={analytics:receipt.analytics,recordings:receipt.recordings};
  // Old combined consent does not authorize the newly separated purposes.
  if(!receipt){try { localStorage.removeItem(ATTR_KEY); } catch {} clearCookies(/^(_ga(?:_|$)|_gid$|_gat|_clck$|_clsk$)/);}
  toggle(!receipt);start();track('page_ready',{page_type:pageType()});
  const modelMap={'Pełny':'full','Pełne':'full','Z prześwitami':'open','Mieszany':'mixed','Mieszane':'mixed','Pionowy':'vertical','Pionowe':'vertical','Potrzebuję pomocy w wyborze':'help'};
  const surfaceMap={'Ryflowana':'grooved','Gładka':'smooth','Słój 3D':'grain_3d','Szczotkowana':'brushed','Słój drewna':'wood_grain'};
  const placement=el=>el.closest('footer')?'footer':el.closest('header,nav')?'header':el.closest('.hero')?'hero':'content';
  document.addEventListener('click',event=>{
    if(!(event.target instanceof Element))return;const el=event.target.closest('a,button');if(!el)return;
    if(el.closest('#pf-consent'))return;
    const href=el.getAttribute('href')||'';
    if(href.startsWith('tel:')||href.startsWith('mailto:')) { track('contact_click',{contact_method:href.startsWith('tel:')?'phone':'email',placement:placement(el)}); track(href.startsWith('tel:')?'phone_click':'email_click',{placement:placement(el)}); }
    else if(/^https:\/\/(wa.me|api.whatsapp.com)\//.test(href))track('whatsapp_click',{placement:placement(el)});
    else if(href){let u;try{u=new URL(href,location.origin);}catch{return;}if(u.origin!==location.origin)return;
      const destination=u.pathname.startsWith('/kalkulator')?'calculator':u.pathname.startsWith('/kontakt')?'contact':u.pathname.startsWith('/dla-inwestorow')?'investors':u.pathname.startsWith('/poradnik')?'guide':u.hash==='#modele'?'models':null;
      if(destination&&!el.hasAttribute('data-cta-id'))track('navigation_click',{destination,placement:placement(el)});
      if(destination==='calculator'||destination==='contact')track('quote_click',{destination,placement:placement(el)});
    }
    if(el.matches('[role="tab"][id^="model-tab-"]')) { const model=['full','open','mixed','vertical'][Number(el.id.split('-').at(-1))]; track('model_select',{model}); track('view_offer',{model}); }
    if(el.dataset.surface)track('surface_select',{surface:surfaceMap[el.dataset.surface]});
    if(el.dataset.galleryIndex!==undefined) { track('gallery_open',{image_index:el.dataset.galleryIndex}); track('view_project',{image_index:el.dataset.galleryIndex}); }
  });
  document.querySelectorAll('.faq-list details').forEach((el,i)=>el.addEventListener('toggle',()=>{if(el.open)track('faq_open',{faq_index:String(i)});}));
  for(const [id,formId] of [['calculator-form','calculator'],['contact-inquiry','contact']]) {
    const form=document.getElementById(id);if(!form)continue;
    form.addEventListener('input',()=>{if(!(choice.analytics||choice.recordings)||once.has(id))return;once.add(id);track('form_start',{form_id:formId});if(formId==='calculator')track('calculator_start');});
    form.addEventListener('invalid',event=>{const el=event.target;track('form_validation_error',{form_id:formId,field_type:['email','tel','number'].includes(el.type)?el.type:'other'});},true);
    form.addEventListener('change',event=>{const el=event.target;if(!(el instanceof Element)||formId!=='calculator')return;
      const name=el.getAttribute('name');let value;
      if(name==='model')value=modelMap[el.value];else if(name==='surface')value=surfaceMap[el.value];else if(name==='gate')value=el.checked?'yes':'no';
      // No email, phone, postal code, dimensions, free text, file names or prices.
      if(value)track('calculator_option',{option:name,value});
    });
  }
  document.addEventListener('profence:inquiry-submitted',event=>{
    const id=event.detail?.requestId;
    if (!choice.analytics || typeof id !== 'string' || !/^[a-f0-9-]{36}$/i.test(id) || once.has('lead:'+id)) return;
    once.add('lead:'+id);
    const cta=window.profenceCtaContext?.();
    track('generate_lead',{form_id:event.detail?.formId,cta_id:cta?.last?.cta_id,cta_page:cta?.last?.cta_page,submit_cta_id:cta?.submit?.cta_id});
  });
  if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting&&(choice.analytics||choice.recordings)&&!once.has('section:'+entry.target.id)){once.add('section:'+entry.target.id);track('section_view',{section:entry.target.id});}}},{threshold:0.25});document.querySelectorAll('main section[id]').forEach(el=>observer.observe(el));}
  window.addEventListener('scroll',()=>{if(!(choice.analytics||choice.recordings))return;const total=document.documentElement.scrollHeight-window.innerHeight;if(total<=0)return;const percent=window.scrollY/total*100;for(const threshold of [25,50,75,90])if(percent>=threshold&&!once.has('scroll:'+threshold)){once.add('scroll:'+threshold);track('scroll_depth',{percent:String(threshold)});}},{passive:true});
})();
