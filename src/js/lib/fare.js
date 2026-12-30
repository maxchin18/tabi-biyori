// 票價紀錄的共用顯示
import { esc, root } from './ui.js'; import { nt } from './calc.js'; import { mdw, today, diffDays, leaveDays, TW_LAST } from './dates.js'; import { PLACE, ORIGINS } from './store.js'; import { flightLinks } from './links.js'; import { WX } from './icons.js';
export const cityForFare=id=>id==='kyoto'?'osaka':id;
// fares() 已經把同城市的機場合併、過期的拿掉
export const findFare=(d,o,city)=>(d?.routes||[]).find(r=>r.o===o&&r.city===cityForFare(city))||null;
export const checkedText=s=>{ const m=String(s).match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}:\d{2})/); return m?`${m[1]}/${+m[2]}/${+m[3]} ${m[4]}`:''; };
export const isPast=r=>r.dep<today(); export const isOld=r=>diffDays(String(r.checked).slice(0,10),today())>3;
export function fareRow(r,{people=1,kids=[],pick=true}={}){ const c=PLACE[r.city]; const n=diffDays(r.dep,r.ret)+1; const l=flightLinks({origin:r.o,city:c,dep:r.dep,ret:r.ret,people,kids});
  return `<article class="fare"><div class="rt">${ORIGINS[r.o].slice(0,2)}${WX.arrow}${c.zh}<small>${esc(r.airline)}${r.stops?`，轉機 ${r.stops} 次`:'，直飛'}</small></div><div>${mdw(r.dep)} 到 ${mdw(r.ret)}<small>${n} 天${r.ret>TW_LAST?'':`，要請 ${leaveDays(r.dep,r.ret)} 天假`}。${r.lcc?'廉航，不含托運行李':'傳統航空'}</small></div><div class="pr">${nt(r.price)}<small>${isOld(r)?'較舊的紀錄':'來回'}</small></div><div class="btns">${pick&&!isPast(r)?`<button type="button" class="btn ghost sm" data-pick='${esc(JSON.stringify({origin:r.o,...(c.more?{}:{city:r.city}),dep:r.dep,ret:r.ret}))}'>用這組日期</button>`:''}<a class="btn sm" href="${esc(l[0].u)}" target="_blank" rel="noopener">去訂票</a></div></article>`; }
export const fareSrc=r=>`票價紀錄來源：<a href="${esc(r?.url||'https://farethai.com/')}" target="_blank" rel="noopener">${esc(r?.src||'FareThai')}</a>${r?`，查價時間 ${checkedText(r.checked)}（台灣時間）`:''}。這是查到當下的價格，不是即時報價，實際以訂票頁為準。`;
// 東京有兩個機場，其他城市不用特別寫
export const portText=x=>({NRT:'成田',HND:'羽田'})[x.dest]||'';
export const flightsUrl=()=>`${root}flights/`;
