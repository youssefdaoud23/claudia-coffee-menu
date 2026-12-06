import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {renderPage,escape,name} from '../src/render.mjs';
import {translations} from '../translations.js';
import {PRODUCT_PHOTOS} from '../photos.js';
const data=JSON.parse(await readFile(new URL('../menu.json',import.meta.url),'utf8'));
const all=[...data.coffee.groups.flatMap(g=>g[1]),...data.coffee.extras,...data.menu.flatMap(s=>[...(s.items||[]),...(s.summer||[])])];
assert.ok(['autumn','spring'].includes(data.season),'Invalid active season');
assert.ok(data.menu.length>0);
assert.equal(new Set(data.menu.map(s=>s.id)).size,data.menu.length);
for(const s of data.menu)assert.ok(/^[a-z-]+$/.test(s.id),'Invalid category ID');
for(const item of all){
 assert.ok(item.n&&name(item.n,'en').trim(),'Missing product name');
 assert.ok(item.p===null||/^\+?\d+(?:[.,]\d+)? CZK$/.test(item.p),'Invalid price: '+name(item.n,'en'));
 for(const lang of ['en','cs','fr']){
  assert.ok(typeof item.n==='string'||typeof item.n[lang]==='string'&&item.n[lang].trim(),'Missing translation: '+name(item.n,'en'));
  if(item.note)assert.ok(translations[lang][item.note],'Missing note translation');
  if(item.sub)assert.ok(name(item.sub,lang));
 }
}
const visible=d=>[...d.coffee.groups.flatMap(g=>g[1]),...d.coffee.extras,...d.menu.flatMap(s=>s.type==='seasonal'?(d.season==='spring'?s.summer:s.items):(s.items||[]))];
const active=visible(data);
for(const lang of ['en','cs','fr']){
 const t=translations[lang],html=renderPage(data,translations,PRODUCT_PHOTOS,lang);
 for(const key of ['cats','titles','eyes'])assert.equal(t[key].length,data.menu.length,'Category translation mismatch');
 assert.equal((html.match(/data-search="/g)||[]).length,active.length);
 assert.equal((html.match(/data-section="/g)||[]).length,data.menu.length);
 assert.equal((html.match(/class="tbc"/g)||[]).length,active.filter(x=>x.p===null).length);
 assert.ok(!html.includes('claudiacoffee.vercel.app'));
 assert.ok(!html.includes('undefined'));
 assert.ok(html.includes('href="/assets/logo.svg"'));
 assert.ok(!html.includes('href="#top"'));
 const home=lang==='en'?'/':'/'+lang+'/';
 assert.ok(html.includes('class="brand" href="'+home+'"'));
 assert.ok(html.includes('id="topBtn" href="'+home+'"'));
 assert.ok(html.includes('tel:'+data.business.telephone));
 assert.equal((html.match(/class="instagram-link instagram-(header|footer)"/g)||[]).length,2);
 assert.equal(html.split('href="'+escape(data.business.instagram)+'"').length-1,2);
 assert.equal((html.match(/class="instagram-icon"/g)||[]).length,2);
 for(const item of active){assert.ok(html.includes(escape(name(item.n,lang))));if(item.note)assert.ok(html.includes(escape(t[item.note])))}
 assert.ok(html.includes('hreflang="x-default"'));
 assert.equal((html.match(/aria-current="page"/g)||[]).length,1);
 const first=name(active[0].n,'en');
 const withPhoto=renderPage(data,translations,{[first]:'/assets/photos/test.webp'},lang);
 assert.ok(withPhoto.includes('data-photo="/assets/photos/test.webp"'));
 const invalid=renderPage(data,translations,{[first]:'javascript:alert(1)'},lang);
 assert.ok(!invalid.includes('javascript:alert'));
 const other={...data,season:data.season==='spring'?'autumn':'spring'};
 assert.equal((renderPage(other,translations,{},lang).match(/data-search="/g)||[]).length,visible(other).length);
}
console.log('Passed: data validation, three languages, visible rows, price formats, pending prices, alcohol notes, photos, seasonal toggle and independent links.');
