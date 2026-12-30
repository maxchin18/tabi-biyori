// 日期一律用 'YYYY-MM-DD' 字串，內部以 UTC 計算，避免時區造成差一天
import { TW, JP_CROWD, TW_LAST } from '../data/holidays.js'; export { TW_LAST };
const DAY = 86400000;
export const WD = '日一二三四五六';
export const toMs = s => Date.UTC(+s.slice(0,4), +s.slice(5,7)-1, +s.slice(8,10));
export const iso = ms => new Date(ms).toISOString().slice(0,10);
export const isDate = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && iso(toMs(s)) === s;
export const addDays = (s,n) => iso(toMs(s) + n*DAY);
export const diffDays = (a,b) => Math.round((toMs(b)-toMs(a))/DAY);
export const dow = s => new Date(toMs(s)).getUTCDay();
export const today = (tz='Asia/Taipei', now=new Date()) => new Intl.DateTimeFormat('en-CA',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
export const md = s => `${+s.slice(5,7)}/${+s.slice(8,10)}`;
export const mdw = s => `${md(s)}（${WD[dow(s)]}）`;
export const ymdw = s => `${s.slice(0,4)}/${md(s)}（${WD[dow(s)]}）`;
export const isOff = s => { const d=dow(s); return d===0 || d===6 || s in TW; };
// 去回之間（含頭尾）要請幾天假
export function leaveDays(a,b){ let n=0; for(let d=a; d<=b; d=addDays(d,1)) if(!isOff(d)) n++; return n; }
export const holidaysIn = (a,b) => { const r=[]; for(let d=a; d<=b; d=addDays(d,1)) if(TW[d]) r.push(TW[d].replace('補假','')); return [...new Set(r)]; };
export const crowdIn = (a,b) => JP_CROWD.filter(([,s,e]) => a<=e && b>=s).map(c=>c[0]);
// 找出請假最少的日期組合：每個出發月份最多 perMonth 組
export function planLeave({ from, until=TW_LAST, days=5, maxLeave=2, avoidCrowd=false, month='', perMonth=4 }){
  const out=[]; const last = until < TW_LAST ? until : TW_LAST;
  for(let d=from; addDays(d,days-1)<=last; d=addDays(d,1)){
    if(month && d.slice(0,7)!==month) continue;
    const e=addDays(d,days-1), leave=leaveDays(d,e); if(leave>maxLeave) continue;
    const crowd=crowdIn(d,e); if(avoidCrowd && crowd.length) continue;
    out.push({ dep:d, ret:e, leave, crowd, hol:holidaysIn(d,e) });
  }
  out.sort((a,b)=>a.leave-b.leave || a.crowd.length-b.crowd.length || (a.dep<b.dep?-1:1));
  const cnt={}; const keep=out.filter(x=>{ const m=x.dep.slice(0,7); cnt[m]=(cnt[m]||0)+1; return cnt[m]<=perMonth; });
  return keep.sort((a,b)=>a.dep<b.dep?-1:1);
}
