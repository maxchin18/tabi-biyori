// 使用者資料只存在瀏覽器 localStorage；無痕模式或被停用時退回記憶體
import { CITIES, byId, ORIGINS } from '../data/cities.js';
import { PLACE } from '../data/more.js'; import { today, addDays, isDate, diffDays, mdw, leaveDays, TW_LAST } from './dates.js';
const K='tabibiyori.', mem={}, MAX=60; let warned=false; // MAX：一趟最多幾天
// mem 只放「寫不進 localStorage」的值，有就優先，否則會讀回舊資料；型別跟預設值不同的當成壞資料丟掉
const same=(v,d)=>d==null||(v!=null&&typeof v===typeof d&&Array.isArray(v)===Array.isArray(d));
export const get=(k,d)=>{ if(Object.hasOwn(mem,k)) return mem[k]; try{ const v=JSON.parse(localStorage.getItem(K+k)); return v!=null&&same(v,d)?v:d; }catch{ return d; } };
export const set=(k,v)=>{ try{ localStorage.setItem(K+k,JSON.stringify(v)); delete mem[k]; }catch{ mem[k]=v; if(!warned){ warned=true; document.dispatchEvent(new CustomEvent('nosave')); } } };
export const wipe=()=>{ for(const k in mem) delete mem[k]; try{ Object.keys(localStorage).filter(k=>k.startsWith(K)).forEach(k=>localStorage.removeItem(k)); }catch{} };
const known=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k); // 不能只看 o[k]，'constructor' 之類也會是真
function clean(t){ const now=today(); const o={ origin:known(ORIGINS,t?.origin)?t.origin:'TPE', city:known(byId,t?.city)?t.city:'tokyo', people:Math.min(8,Math.max(1,Math.round(+t?.people)||2)), kids:(Array.isArray(t?.kids)?t.kids:[]).filter(a=>Number.isInteger(a)&&a>=0&&a<18).slice(0,4), set:!!t?.set, dated:!!t?.dated };
  let dep=isDate(t?.dep)?t.dep:'', ret=isDate(t?.ret)?t.ret:''; const ok=dep&&ret&&ret>=dep&&diffDays(dep,ret)<MAX;
  if(ok&&ret<now) return {...o,set:false,dated:false,ended:{city:o.city,dep,ret},dep:addDays(now,45),ret:addDays(now,49)}; // 上一趟玩完了，當成還沒排下一趟
  if(ok) return {...o,dep,ret}; // 包含「已經出發、還沒回來」
  if(!dep||dep<now){ dep=addDays(now,45); o.dated=false; } return {...o,dep,ret:addDays(dep,4)}; }
export const trip=()=>clean(get('trip'));
export function saveTrip(p){ const t=clean({...trip(),...p,set:true}); set('trip',t); document.dispatchEvent(new CustomEvent('trip',{detail:{...t,picked:!!p.city}})); return t; } // picked：這次有明確選城市
export const nights=t=>diffDays(t.dep,t.ret); export const days=t=>nights(t)+1;
export const tripText=t=>`${ORIGINS[t.origin].slice(0,2)} → ${byId[t.city].zh}　${mdw(t.dep)}–${mdw(t.ret)}　${whoText(t)}`;
export const heads=t=>t.people+t.kids.length, whoText=t=>t.kids.length?`${t.people} 大 ${t.kids.length} 小`:`${t.people} 人`;
// ongoing：允許「已經出發、還沒回來」的日期（旅伴在旅途中打開分享連結）
export function checkTrip({dep,ret},{ongoing=false}={}){ const n=today(); if(!isDate(dep)||!isDate(ret)) return '請選出發和回來的日期。'; if(dep<n&&!(ret>=n&&(ongoing||dep===trip().dep))) return '出發日期已經過了，換一個之後的日期。'; if(ret<dep) return '回來的日期不能比出發早。'; if(diffDays(dep,ret)>=MAX) return `最多排 ${MAX} 天。`; return ''; }
// 購物稅率看哪天買：還沒出發用出發日，否則用今天（日本時間）
export const buyDay=(n=today('Asia/Tokyo'))=>{ const t=trip(); return t.set&&t.dep>n?t.dep:n; };
// 行前檢查的勾是不是替另一趟打的（換城市，或日期差超過兩週）
export const tripKey=t=>`${t.city}|${t.dep}`;
export const oldChecks=()=>{ const [c,d]=get('checks.for','').split('|'), t=trip(); return known(byId,c)&&isDate(d)&&(t.set||t.ended)&&(c!==t.city||Math.abs(diffDays(d,t.dep))>14)?{city:c,dep:d}:null; };
// 住宿、旅費看過了沒：同城市、日期差兩週內才算同一趟
export const mark=k=>set('seen.'+k,tripKey(trip()));
export const seen=k=>{ const [c,d]=get('seen.'+k,'').split('|'), t=trip(); return c===t.city&&isDate(d)&&Math.abs(diffDays(d,t.dep))<=14; };
export const leaveText=t=>{ const n=days(t); const base=`${n} 天 ${n-1} 夜`; return t.ret>TW_LAST?base:`${base}，要請 ${leaveDays(t.dep,t.ret)} 天假`; };
export function fromUrl(){ const q=new URLSearchParams(location.search); const p={}; if(known(byId,q.get('c'))) p.city=q.get('c'); if(known(ORIGINS,q.get('o'))) p.origin=q.get('o'); if(isDate(q.get('d'))&&isDate(q.get('r'))&&!checkTrip({dep:q.get('d'),ret:q.get('r')},{ongoing:true})){ p.dep=q.get('d'); p.ret=q.get('r'); p.dated=true; } if(/^[1-8]$/.test(q.get('p')||'')) p.people=+q.get('p'); if(q.has('k')) p.kids=q.get('k').split(',').filter(a=>/^\d{1,2}$/.test(a)).map(Number); else if(p.people) p.kids=[]; if(Object.keys(p).length){ saveTrip(p); for(const k of 'ocdrpk') q.delete(k); history.replaceState(null,'',location.pathname+(q.size?`?${q}`:'')+location.hash); } } // 只拿掉行程參數，其他頁面參數（to、m）留著
export const shareUrl=(t,root)=>{ const u=new URL(root,location.href); u.search=new URLSearchParams({o:t.origin,c:t.city,d:t.dep,r:t.ret,p:t.people,...(t.kids.length?{k:t.kids.join(',')}:{})}); u.hash=''; return u.href; };
export { CITIES, byId, ORIGINS, PLACE };
