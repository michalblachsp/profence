import content from './guide-content.json';
export const guides=content;
export const featured=guides.find(item=>item.slug==='kompozyt-czy-lite-drewno')!;
export const articles=guides.filter(item=>item.slug!==featured.slug);
