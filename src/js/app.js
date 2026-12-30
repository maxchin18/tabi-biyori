import { $, $$, kidFields, openDlg, closeDlg, toast, share, root } from './lib/ui.js';
import { trip, saveTrip, tripText, whoText, checkTrip, leaveText, fromUrl, shareUrl, CITIES, byId, ORIGINS } from './lib/store.js';
import { today, addDays, diffDays, isDate, crowdIn } from './lib/dates.js';
document.addEventListener('nosave',()=>setTimeout(()=>toast('這個瀏覽器存不了資料，離開這一頁設定就會不見'),2800));
fromUrl();
// 出發地／城市下拉
const fill=()=>{ $$('select[name=origin]').forEach(s=>{ if(!s.options.length) s.innerHTML=Object.entries(ORIGINS).map(([k,v])=>`<option value="${k}">${v}</option>`).join(''); }); $$('select[name=city]').forEach(s=>{ if(!s.options.length) s.innerHTML=CITIES.map(c=>`<option value="${c.id}">${c.zh}</option>`).join(''); }); };
fill();
// 對話框
const dlgTrip=$('#dlg-trip'), form=$('#trip-form'), kids=kidFields(form);
document.addEventListener('click',e=>{ const o=e.target.closest('[data-open]'); if(o){ const cur=o.closest('dialog'); if(cur) closeDlg(cur); if(o.dataset.open==='trip') loadTrip(); openDlg($('#dlg-'+o.dataset.open)); return; } const x=e.target.closest('[data-close]'); if(x) closeDlg(x.closest('dialog')); });
$$('dialog').forEach(d=>d.addEventListener('click',e=>{ if(e.target!==d) return; const b=d.getBoundingClientRect(); if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom) closeDlg(d); }));
function loadTrip(){ const t=trip(); form.origin.value=t.origin; form.people.value=t.people; kids.load(t.kids); form.dep.min=t.dep<today()?t.dep:today(); form.ret.min=today(); form.dep.value=t.dep; form.ret.value=t.ret; const r=form.querySelector(`[name=city][value=${t.city}]`); if(r) r.checked=true; sum(); }
const read=()=>({ origin:form.origin.value, city:form.city.value, people:+form.people.value, kids:kids.read(), dep:form.dep.value, ret:form.ret.value });
function sum(){ const v=read(), err=checkTrip(v); $('[data-trip-err]').textContent=''; $('[data-trip-sum]').textContent=err?'':`${byId[v.city].zh}，${leaveText(v)}${crowdIn(v.dep,v.ret).length?`。碰到日本${crowdIn(v.dep,v.ret).join('、')}，人會很多`:''}`; }
let prevDep; form.dep.addEventListener('focus',()=>prevDep=form.dep.value);
form.addEventListener('change',e=>{ if(e.target.name==='dep'&&isDate(form.dep.value)){ form.ret.min=form.dep.value; if(!isDate(form.ret.value)||form.ret.value<form.dep.value){ const len=isDate(prevDep)&&isDate(form.ret.value)?Math.max(0,diffDays(prevDep,form.ret.value)):4; form.ret.value=addDays(form.dep.value,Math.min(len||4,30)); } prevDep=form.dep.value; } sum(); });
const commit=()=>{ const v=read(), err=checkTrip(v); if(err){ $('[data-trip-err]').textContent=err; return null; } return saveTrip({...v,dated:true}); };
form.addEventListener('submit',e=>{ e.preventDefault(); if(commit()){ closeDlg(dlgTrip); toast('行程已更新，其他頁也會跟著用'); } });
$('[data-share-trip]').addEventListener('click',()=>{ const t=commit(); if(t) share(`旅日和：${tripText(t)}`,shareUrl(t,root)); });
// 行程文字
function paint(){ const t=trip(); $$('[data-trip-label]').forEach(e=>e.replaceChildren(...(t.set?[`${byId[t.city].zh} ${+t.dep.slice(5,7)}/${+t.dep.slice(8)}–${+t.ret.slice(5,7)}/${+t.ret.slice(8)}`,Object.assign(document.createElement('span'),{className:'who',textContent:`・${whoText(t)}`})]:[t.ended?'排下一趟':'設定我的行程']))); $$('[data-trip-line]').forEach(e=>e.replaceChildren(...tripText(t).split('　').map(x=>Object.assign(document.createElement('span'),{textContent:x})))); }
document.addEventListener('trip',paint); paint();
// 任何「用這組日期」「就去這裡」按鈕
document.addEventListener('click',e=>{ const p=e.target.closest('[data-pick]'); if(p){ const v=JSON.parse(p.dataset.pick), err=checkTrip(v); if(err){ toast(err); return; } saveTrip({...v,dated:true}); toast('已設成我的行程'); return; } const g=e.target.closest('[data-go]'); if(g){ saveTrip({city:g.dataset.go}); toast(`目的地改成${byId[g.dataset.go].zh}`); } });
window.addEventListener('storage',e=>{ if(e.key==='tabibiyori.trip') document.dispatchEvent(new CustomEvent('trip',{detail:trip()})); });
// 首頁頁首
const th=$('.top-home'); if(th){ const f=()=>th.classList.toggle('stuck',scrollY>innerHeight*.86); addEventListener('scroll',f,{passive:true}); f(); }
const mods={ home:1,flights:1,stay:1,money:1,budget:1,taxi:1,phrases:1,entry:1,seasons:1,shopping:1,draw:1,city:1,about:1 }; const pg=document.body.dataset.page;
if(mods[pg]) import(`./pages/${pg}.js?v=__V__`).then(()=>{ document.body.dataset.ready='1'; }).catch(e=>{ console.error(e); toast('這一頁的互動功能沒有載入，請重新整理'); });
if('serviceWorker' in navigator&&isSecureContext) addEventListener('load',()=>navigator.serviceWorker.register(`${root}sw.js`).catch(()=>{}));
