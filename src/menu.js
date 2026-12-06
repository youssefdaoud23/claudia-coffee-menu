'use strict';
(() => {
 const lang=document.documentElement.lang;
 const clearTopHash=()=>{if(location.hash)history.replaceState(history.state,'',location.pathname+location.search)};
 if(location.hash==='#top')clearTopHash();
 try {
  if(location.pathname==='/'&&!new URLSearchParams(location.search).has('lang')){
   const saved=localStorage.getItem('claudia-menu-lang'), preferred=['en','cs','fr'].includes(saved)?saved:(navigator.language||'en').toLowerCase().split('-')[0];
   if(preferred==='cs'||preferred==='fr'){location.replace('/'+preferred+'/'+location.hash);return}
  }
  localStorage.setItem('claudia-menu-lang',lang);
 }catch(_){}
 const bar=document.querySelector('.topbar'),jump=document.querySelector('.jump');
 const sync=()=>{const offset=Math.ceil((parseFloat(getComputedStyle(bar).top)||0)+bar.getBoundingClientRect().height+8);document.documentElement.style.setProperty('--sticky-offset',offset+'px');document.documentElement.style.setProperty('--anchor-offset',(offset+Math.ceil(jump.getBoundingClientRect().height)+12)+'px')};
 sync();addEventListener('resize',sync,{passive:true});if('ResizeObserver'in window){const ro=new ResizeObserver(sync);ro.observe(bar);ro.observe(jump)}if(document.fonts?.ready)document.fonts.ready.then(sync);
 document.querySelectorAll('.langs a').forEach(a=>a.addEventListener('click',()=>{if(/^#[a-z-]+$/.test(location.hash))a.hash=location.hash}));
 const panel=document.getElementById('search-panel'),input=document.getElementById('drink-search'),clear=document.getElementById('clear-search'),status=document.getElementById('search-status');
 const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/&/g,' ').replace(/\s+/g,' ').trim();
 const items=[...document.querySelectorAll('.row[data-search]')].map(el=>({el,search:normalize(el.dataset.search)}));
 const sections=[...document.querySelectorAll('.section')],groups=[...document.querySelectorAll('[data-filter-group]')],links=[...jump.querySelectorAll('[data-section]')];
 function filter(){
  const query=normalize(input.value),terms=query.split(' ').filter(Boolean);let count=0;
  for(const {el,search} of items){const match=terms.every(term=>search.includes(term));el.hidden=!match;if(match)count++}
  for(const group of groups)group.hidden=!group.querySelector('.row:not([hidden])');
  for(const section of sections)section.hidden=!section.querySelector('.row:not([hidden])');
  for(const link of links)link.hidden=document.getElementById(link.dataset.section).hidden;
  jump.hidden=count===0;clear.hidden=!input.value;status.textContent=query?(count?count+' '+status.dataset.result:status.dataset.empty):'';sync();
 }
 panel.hidden=false;input.addEventListener('input',filter);clear.addEventListener('click',()=>{input.value='';filter();input.focus()});
 const top=document.getElementById('topBtn'),show=()=>top.classList.toggle('show',scrollY>520);show();addEventListener('scroll',show,{passive:true});
 [document.querySelector('.brand'),top].forEach(a=>a.addEventListener('click',event=>{
  if(event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  event.preventDefault();clearTopHash();window.scrollTo({top:0});
 }));
 const dialog=document.getElementById('photo-dialog'),title=document.getElementById('photo-title'),image=document.getElementById('photo-image'),error=document.getElementById('photo-error');
 let opener=null;
 document.querySelectorAll('.photo-link').forEach(a=>{
  const thumb=a.querySelector('img'),failed=()=>{a.closest('.row')?.classList.remove('has-photo');a.remove()};
  thumb.addEventListener('error',failed);if(thumb.complete&&thumb.naturalWidth===0)failed();
  a.addEventListener('click',event=>{if(!dialog.showModal||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;event.preventDefault();opener=a;title.textContent=a.dataset.name;error.hidden=true;image.hidden=false;image.alt=a.dataset.name;image.src=a.dataset.photo;dialog.showModal()});
 });
 image.addEventListener('error',()=>{image.hidden=true;error.hidden=false});document.getElementById('photo-close').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close()}});
 dialog.addEventListener('close',()=>{image.removeAttribute('src');opener?.focus();opener=null});
})();
