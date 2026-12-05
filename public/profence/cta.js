(() => {
  'use strict';
  if (window.profenceCtaContext) return;
  const KEY='profence.cta.v1', TTL=90*86400000;
  const elements=Array.from(document.querySelectorAll('[data-cta-id]'));
  const views=new Set(), clicks=new Set(), timers=new Map();
  let last=null, submit=null;
  const enabled=()=>['profence.pro','www.profence.pro','profence-lp.web.app','profence-lp.firebaseapp.com'].includes(location.hostname)&&window.profencePrivacy?.state().analytics===true;
  const page=/^\/[a-zA-Z0-9/_-]{0,200}$/.test(location.pathname)?location.pathname:'/';
  const placement=el=>el.closest('footer')?'footer':el.closest('header,nav')?'header':el.closest('.hero,.hero-v2,.inv-hero')?'hero':el.closest('.calc-summary')?'summary':el.closest('form')?'form':el.closest('section[id]')?.id||'content';
  const target=el=>{
    if(el.matches('button[type="submit"]'))return 'submit_form';
    const href=el.getAttribute('href')||'';
    if(href.startsWith('tel:'))return 'phone';if(href.startsWith('mailto:'))return 'email';
    const u=new URL(href,location.origin);
    if(u.hash==='#wysylka')return 'form';
    if(u.pathname.startsWith('/kalkulator'))return 'calculator';
    if(u.pathname.startsWith('/kontakt'))return 'contact';
    if(u.hash==='#modele')return 'models';
    return 'other';
  };
  const params=el=>({cta_id:el.dataset.ctaId,cta_page:page,cta_placement:placement(el),cta_target:target(el)});
  function read(){
    if(!enabled())return;
    try{const r=JSON.parse(localStorage.getItem(KEY)||'null');if(r?.version===1&&r.last?.time<=Date.now()&&r.last.time>Date.now()-TTL)last=r.last;}catch{}
  }
  read();
  window.profenceCtaContext=()=>{
    if(!enabled())return null;
    if(last && last.time<Date.now()-TTL)last=null;
    return {last:last?{...last}:null,submit:submit?{...submit}:null};
  };
  const visible=el=>{
    if(document.visibilityState==='hidden'||!enabled()||!document.getElementById('pf-consent')?.hidden)return false;
    const r=el.getBoundingClientRect();if(!r.width||!r.height)return false;
    const area=Math.max(0,Math.min(r.right,innerWidth)-Math.max(r.left,0))*Math.max(0,Math.min(r.bottom,innerHeight)-Math.max(r.top,0));
    const hit=document.elementFromPoint((Math.max(r.left,0)+Math.min(r.right,innerWidth))/2,(Math.max(r.top,0)+Math.min(r.bottom,innerHeight))/2);
    return area/(r.width*r.height)>=.5 && !!hit && el.contains(hit);
  };
  function cancel(el){clearTimeout(timers.get(el));timers.delete(el);}
  function view(el,method){
    if(!enabled()||views.has(el.dataset.ctaId))return;
    views.add(el.dataset.ctaId);cancel(el);
    window.profenceTrack?.('cta_view',{...params(el),view_method:method});
  }
  const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>{
    for(const entry of entries){const el=entry.target;cancel(el);if(entry.intersectionRatio>=.5&&!views.has(el.dataset.ctaId)&&visible(el))timers.set(el,setTimeout(()=>{if(visible(el))view(el,'visible');},1000));}
  },{threshold:[0,.5,1]}):null;
  function refresh(){
    for(const el of elements){cancel(el);observer?.unobserve(el);if(enabled())observer?.observe(el);}
    if(!enabled()){last=null;submit=null;try{localStorage.removeItem(KEY);}catch{}}
    else read();
  }
  document.addEventListener('profence:consent-change',refresh);
  document.addEventListener('visibilitychange',refresh);
  refresh();
  document.addEventListener('click',event=>{
    if(!(event.target instanceof Element)||!enabled())return;
    const el=event.target.closest('[data-cta-id]');if(!el||el.disabled)return;
    const p=params(el), first=!clicks.has(p.cta_id);clicks.add(p.cta_id);
    // A deliberate click is also evidence of exposure, including clicks before 1 second.
    view(el,'click');
    window.profenceTrack?.('cta_click',{...p,first_click:String(first)});
    const touch={...p,time:Date.now()};
    if(p.cta_target==='submit_form')submit=touch;
    else {last=touch;try{localStorage.setItem(KEY,JSON.stringify({version:1,last}));}catch{}}
  },true);
})();
