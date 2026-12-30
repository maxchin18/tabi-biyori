// 純計算函式（可在 Node 直接測試）
export const nt = n => 'NT$' + Math.round(n).toLocaleString('en-US');
export const yen = n => '¥' + Math.round(n).toLocaleString('en-US');
export function haversine(a,b){ const R=6371, r=Math.PI/180; const dLa=(b[0]-a[0])*r, dLo=(b[1]-a[1])*r; const h=Math.sin(dLa/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin(dLo/2)**2; return 2*R*Math.asin(Math.sqrt(h)); }
export const roadKm = (a,b) => Math.max(.3, Math.round(haversine(a,b)*1.3*10)/10);
export const isWinterFare = d => { const m=d.slice(5); return m>='12-10' || m<='03-26'; };
// 回傳 [不塞車, 塞車] 兩個估計值（日圓）
export function taxiFare(t, km, { night=false, winter=false }={}){
  const steps = km<=t.baseKm ? 0 : Math.ceil(((km-t.baseKm)*1000)/t.stepM - 1e-9);
  const k = 1 + (night?.2:0) + (winter&&t.winter?.2:0);
  const lo = (t.base + steps*t.add)*k, hi = (t.base + Math.ceil(steps*1.25)*t.add)*k;
  const r = x => Math.ceil(x/10 - 1e-9)*10;
  return [r(lo), r(Math.max(hi, lo + (km>1.5? t.add : 0)))];
}
// 2026/11/1 起的退稅：同店同日未稅滿 5,000 円。lines: [{price(含稅), rate}]
export function taxRefund(lines){
  let net=0, tax=0; for(const l of lines){ const p=+l.price||0; const n=p/(1+l.rate/100); net+=n; tax+=p-n; }
  const ok = Math.floor(net+1e-6) >= 5000; return { net:Math.floor(net+1e-6), tax:Math.floor(tax+1e-6), ok, back: ok?Math.floor(tax+1e-6):0, short: ok?0:Math.max(0,5000-Math.floor(net+1e-6)) };
}
export const STYLES = {
  save:{ t:'省著玩', hotel:0, food:3500, move:1200, fun:1500, shop:2000 },
  easy:{ t:'剛剛好', hotel:1, food:6500, move:1800, fun:3000, shop:5000 },
  treat:{ t:'犒賞自己', hotel:2, food:13000, move:3500, fun:6000, shop:12000 },
};
// 每個人的旅費拆帳（台幣）。budget 為每人預算
export function budgetPlan({ city, days, people, style, rate, flight, budget }){
  const s=STYLES[style], nights=Math.max(0,days-1), rooms=Math.ceil(people/2);
  const items=[ ['flight','機票',flight], ['hotel','住宿',city.stay[s.hotel]*nights*rooms/people*rate], ['food','吃喝',s.food*days*rate], ['move','交通',s.move*days*rate], ['fun','門票體驗',s.fun*days*rate], ['shop','購物零用',s.shop*days*rate], ['misc','網卡保險',days*90+300] ].map(([id,t,v])=>({id,t,v:Math.round(v)}));
  const total=items.reduce((n,i)=>n+i.v,0); return { items, total, left:budget-total, nights, rooms };
}
export function levelOf(budget,totals){ // totals: {save,easy,treat}
  if(budget>=totals.treat) return { k:'treat', t:'犒賞自己級', d:'住好一點、吃一頓板前壽司都沒問題。' };
  if(budget>=totals.easy) return { k:'easy', t:'剛剛好級', d:'商務旅館、想吃就吃，偶爾買點東西。' };
  if(budget>=totals.save) return { k:'save', t:'精打細算級', d:'住青旅或小房間，吃拉麵和超市，一樣很開心。' };
  return { k:'none', t:'再存一下級', d:'還差一點。縮短天數，或換近一點的城市看看。' };
}
