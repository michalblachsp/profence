import content from './guide-content.json';
import {guideVisuals} from './guide-visuals';
export const guides=content.map(item=>({...item,visual:guideVisuals[item.slug]}));
export const featured=guides.find(item=>item.slug==='kompozyt-czy-lite-drewno')!;
export const articles=guides.filter(item=>item.slug!==featured.slug);
