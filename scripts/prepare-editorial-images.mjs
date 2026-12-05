import sharp from 'sharp';
import {fileURLToPath} from 'node:url';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
const source=await readFile(new URL('../src/data/guide-visuals.ts',import.meta.url),'utf8');
const paths=[...new Set([...source.matchAll(/photo\('([^']+\.(?:png|webp))'/g)].map(m=>m[1]))];
const output=new URL('../public/profence/editorial/images/',import.meta.url);await mkdir(output,{recursive:true});
const manifest={};
for(const src of paths){const input=new URL('../public'+src,import.meta.url);const {width,height}=await sharp(fileURLToPath(input)).metadata();const name=src.replace(/^\//,'').replace(/\.[^.]+$/,'').replaceAll('/','-');const widths=[...new Set([480,960,1600].filter(w=>w<width).concat(Math.min(width,1600)))].sort((a,b)=>a-b);const variants=[];
for(const w of widths){const file=`${name}-${w}.webp`;await sharp(fileURLToPath(input)).resize({width:w,withoutEnlargement:true}).webp({quality:86}).toFile(fileURLToPath(new URL(file,output)));variants.push({src:'/profence/editorial/images/'+file,width:w});}
manifest[src]={width,height,src:variants.at(-1).src,srcset:variants.map(v=>`${v.src} ${v.width}w`).join(', ')};}
await writeFile(new URL('../src/data/guide-image-sizes.json',import.meta.url),JSON.stringify(manifest,null,2)+'\n');
