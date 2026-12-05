// Marketing data is allowlisted independently from customer/form data.
export type Touch = { source:string; medium:string; campaign:string; campaign_id:string; content:string; term:string; landing_page:string; referrer:string; time:number };
export type CtaTouch = {cta_id:string; cta_page:string; cta_placement:string; cta_target:string; time:number};
export type Attribution = { version:1; consent:{analytics:true;version:string}; first:Touch; last:Touch; cta:{last:CtaTouch|null;submit:CtaTouch|null} };
const slug = (v:unknown) => typeof v === 'string' && v.length <= 100 && /^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(v) ? v : '';
function touch(raw:unknown, now:number): Touch | null {
  if (!raw || typeof raw !== 'object') return null;
  const r=raw as Record<string,unknown>;
  if (typeof r.time !== 'number' || r.time > now + 60000 || r.time < now - 90*86400000) return null;
  const source = r.source === '(direct)' ? '(direct)' : typeof r.source === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,99}$/.test(r.source) ? r.source : '';
  if (!source) return null;
  const landing_page = typeof r.landing_page === 'string' && /^\/[a-zA-Z0-9/_-]{0,200}$/.test(r.landing_page) ? r.landing_page : '/';
  let referrer='';
  try { const u=new URL(String(r.referrer)); if(['https:','http:'].includes(u.protocol)) referrer=u.origin; } catch {}
  return {source, medium:r.medium==='(none)'?'(none)':slug(r.medium), campaign:slug(r.campaign),campaign_id:slug(r.campaign_id),content:slug(r.content),term:slug(r.term),landing_page,referrer,time:r.time};
}
function ctaTouch(raw:unknown, now:number, campaignTime:number): CtaTouch|null {
  if(!raw||typeof raw!=='object')return null;
  const r=raw as Record<string,unknown>;
  if(typeof r.time!=='number'||r.time<campaignTime||r.time>now+60000||r.time<now-90*86400000)return null;
  if(typeof r.cta_id!=='string'||! /^(?:[a-z][a-z0-9_-]{0,63})$/.test(r.cta_id))return null;
  if(typeof r.cta_page!=='string'||!/^\/[a-zA-Z0-9/_-]{0,200}$/.test(r.cta_page))return null;
  const cta_placement=typeof r.cta_placement==='string'&&/^[a-z][a-z0-9_-]{0,63}$/.test(r.cta_placement)?r.cta_placement:'content';
  const cta_target=typeof r.cta_target==='string'&&['calculator','contact','phone','email','models','form','submit_form','other'].includes(r.cta_target)?r.cta_target:'other';
  return {cta_id:r.cta_id,cta_page:r.cta_page,cta_placement,cta_target,time:r.time};
}
export function sanitizeAttribution(raw:unknown, now=Date.now()): Attribution | null {
  if (!raw || typeof raw!=='object') return null;
  const r=raw as Record<string,any>;
  if(r.version!==1 || r.consent?.analytics!==true || r.consent?.version!=='2026-12-05.3') return null;
  const first=touch(r.first,now), last=touch(r.last,now);
  return first && last && first.time <= last.time ? {version:1,consent:{analytics:true,version:r.consent.version},first,last,cta:{last:ctaTouch(r.cta?.last,now,last.time),submit:ctaTouch(r.cta?.submit,now,last.time)}} : null;
}
export function channelFor(touch:Touch | undefined): string {
  if(!touch) return 'unattributed';
  const source=touch.source.toLowerCase(), medium=touch.medium.toLowerCase();
  const paid=['cpc','ppc','paid','paid_social','paid_search','display','cpm'].includes(medium);
  if(source==='google'&&paid) return 'google_ads';
  if(['meta','facebook','instagram','fb','ig'].includes(source)&&paid) return 'meta_ads';
  if(paid) return 'other_paid';
  return source==='(direct)'?'direct':'other';
}
