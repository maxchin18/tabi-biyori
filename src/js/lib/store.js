// 使用者資料只存在瀏覽器 localStorage；無痕模式或被停用時退回記憶體
import { CITIES, byId, ORIGINS } from '../data/cities.js';
import { today, addDays, isDate, diffDays, mdw, leaveDays, TW_LAST } from './dates.js';
const K='tabibiyori.', mem={};
// mem 只放「寫不進 localStorage」的值，有就優先，否則會讀回舊資料；型別跟預設值不同的當成壞資料丟掉
const same=(v,d)=>d==null||(v!=null&&typeof v===typeof d&&Array.isArray(v)===Array.isArray(d));
export const get=(k,d)=>{ if(Object.hasOwn(mem,k)) return mem[k]; try{ const v=JSON.parse(localStorage.getItem(K+k)); return v!=null&&same(v,d)?v:d; }catch{ return d; } };
export const set=(k,v)=>{ try{ localStorage.setItem(K+k,JSON.stringify(v)); delete mem[k]; }catch{ mem[k]=v; } };
export const wipe=()=>{ for(const k in mem) delete mem[k]; try{ Object.keys(localStorage).filter(k=>k.startsWith(K)).forEach(k=>localStorage.removeItem(k)); }catch{} };
const known=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k); // 不能只看 o[k]，'constructor' 之類也會是真
function clean(t){ const now=today(); const o={ origin:known(ORIGINS,t?.origin)?t.origin:'TPE', city:known(byId,t?.city)?t.city:'tokyo', people:Math.min(8,Math.max(1,Math.round(+t?.people)||2)), set:!!t?.set, dated:!!t?.dated };
  let dep=isDate(t?.dep)?t.dep:'', ret=isDate(t?.ret)?t.ret:''; if(!dep||dep<now){ dep=addDays(now,45); ret=''; o.dated=false; } if(!ret||ret<dep||diffDays(dep,ret)>60) ret=addDays(dep,4); return {...o,dep,ret}; }
export const trip=()=>clean(get('trip'));
export function saveTrip(p){ const t=clean({...trip(),...p,set:true}); set('trip',t); document.dispatchEvent(new CustomEvent('trip',{detail:t})); return t; }
export const nights=t=>diffDays(t.dep,t.ret); export const days=t=>nights(t)+1;
export const tripText=t=>`${ORIGINS[t.origin].slice(0,2)} → ${byId[t.city].zh}　${mdw(t.dep)}–${mdw(t.ret)}　${t.people} 人`;
export function checkTrip({dep,ret}){ if(!isDate(dep)||!isDate(ret)) return '請選出發和回來的日期。'; if(dep<today()) return '出發日期已經過了，換一個之後的日期。'; if(ret<dep) return '回來的日期要在出發之後。'; if(diffDays(dep,ret)>60) return '最多排 60 天。'; return ''; }
export const leaveText=t=>{ const n=days(t); const base=`${n} 天 ${n-1} 夜`; return t.ret>TW_LAST?base:`${base}，要請 ${leaveDays(t.dep,t.ret)} 天假`; };
export function fromUrl(){ const q=new URLSearchParams(location.search); const p={}; if(known(byId,q.get('c'))) p.city=q.get('c'); if(known(ORIGINS,q.get('o'))) p.origin=q.get('o'); if(isDate(q.get('d'))&&isDate(q.get('r'))&&!checkTrip({dep:q.get('d'),ret:q.get('r')})){ p.dep=q.get('d'); p.ret=q.get('r'); p.dated=true; } if(+q.get('p')) p.people=+q.get('p'); if(Object.keys(p).length){ saveTrip(p); history.replaceState(null,'',location.pathname+location.hash); } }
export const shareUrl=(t,root)=>{ const u=new URL(root,location.href); u.search=new URLSearchParams({o:t.origin,c:t.city,d:t.dep,r:t.ret,p:t.people}); u.hash=''; return u.href; };
export { CITIES, byId, ORIGINS };
