import {readFile,mkdir,writeFile,cp,rm,access} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {renderPage,routes,name} from '../src/render.mjs';
import {translations} from '../translations.js';
import {PRODUCT_PHOTOS} from '../photos.js';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..'),dist=resolve(root,'dist');
const data=JSON.parse(await readFile(resolve(root,'menu.json'),'utf8'));
const items=[...data.coffee.groups.flatMap(g=>g[1]),...data.coffee.extras,...data.menu.flatMap(s=>[...(s.items||[]),...(s.summer||[])])];
const names=new Set(items.map(x=>name(x.n,'en')));
for(const [key,path] of Object.entries(PRODUCT_PHOTOS)){
 if(!names.has(key))throw new Error('Unknown product photo key: '+key);
 if(!/^\/assets\/photos\/[a-zA-Z0-9_-]+\.(webp|avif|jpe?g|png)$/i.test(path))throw new Error('Invalid image path: '+path);
 await access(resolve(root,path.slice(1)));
}
await rm(dist,{recursive:true,force:true});await mkdir(dist,{recursive:true});await cp(resolve(root,'assets'),resolve(dist,'assets'),{recursive:true});
for(const f of ['styles.css','menu.js'])await cp(resolve(root,'src',f),resolve(dist,f));
for(const [lang,path] of Object.entries(routes)){const dir=resolve(dist,path.slice(1));await mkdir(dir,{recursive:true});await writeFile(resolve(dir,'index.html'),renderPage(data,translations,PRODUCT_PHOTOS,lang),'utf8')}
const base='https://claudiacoffee-menu.vercel.app';
await writeFile(resolve(dist,'robots.txt'),'User-agent: *\nAllow: /\nSitemap: '+base+'/sitemap.xml\n');
await writeFile(resolve(dist,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+Object.values(routes).map(p=>'<url><loc>'+base+p+'</loc></url>').join('')+'</urlset>\n');
console.log('Built three static language menus, assets, robots.txt and sitemap.xml.');
