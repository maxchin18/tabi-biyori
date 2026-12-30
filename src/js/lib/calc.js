// 純計算函式（可在 Node 直接測試）
export const nt = n => 'NT$' + Math.round(n).toLocaleString('en-US');
export const yen = n => '¥' + Math.round(n).toLocaleString('en-US');
export function haversine(a,b){ const R=6371, r=Math.PI/180; const dLa=(b[0]-a[0])*r, dLo=(b[1]-a[1])*r; const h=Math.sin(dLa/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin(dLo/2)**2; return 2*R*Math.asin(Math.sqrt(h)); }
export const roadKm = (a,b) => Math.max(.3, Math.round(haversine(a,b)*1.3*10)/10);
export const isWinterFare = d => { const m=d.slice(5); return m>='12-10' || m<='03-26'; };
// 深夜和冬季加成都是「縮短跳表距離」，不是整筆乘 1.2；兩種同時符合也只加一次。
// 回傳 [順暢, 塞車] 兩個估計值（日圓）。塞車以每公里慢行或停等 1.5 分鐘、每 85 秒跳一次粗估。
export function taxiFare(t, km, { night=false, winter=false }={}){
  const k = night||(winter&&t.winter) ? 1.2 : 1, over = km*k*1000 - t.baseKm*1000;
  const steps = over<=0 ? 0 : Math.ceil(over/t.stepM - 1e-9), jam = Math.max(1, Math.round(Math.min(25,km*1.5)*60*k/85));
  return [t.base+steps*t.add, t.base+(steps+jam)*t.add];
}
// 食品消費稅 2027/4/1–2029/3/31 是 1%（2026/12/14 修法通過），其餘 8%。外食、酒類都是 10%
export const foodRate = d => d>='2027-04-01' && d<='2029-03-31' ? 1 : 8;
// 2026/11/1 起的退稅：同店同日未稅滿 5,000 円。lines: [{price(含稅), rate}]
export function taxRefund(lines){
  let net=0, tax=0; for(const l of lines){ const p=+l.price||0; const n=p/(1+l.rate/100); net+=n; tax+=p-n; }
  const ok = Math.floor(net+1e-6) >= 5000; return { net:Math.floor(net+1e-6), tax:Math.floor(tax+1e-6), ok, back: ok?Math.floor(tax+1e-6):0, short: ok?0:Math.max(0,5000-Math.floor(net+1e-6)) };
}
// 同一出發地、同一城市的票價合成一條（東京有成田、羽田）：先拿掉出發日已過的，再重新找最低價。每筆日期保留自己的機場、來源和查價時間
export function joinFares(routes, day){
  const by=new Map(), out=[]; for(const r of routes){ const k=`${r.o}-${r.city}`; by.set(k,[...(by.get(k)||[]),r]); }
  for(const rs of by.values()){
    const seen=new Set(), mo={}, list=rs.flatMap(r=>[r,...r.list].map(x=>({ dep:x.dep, ret:x.ret, airline:x.airline, lcc:!!x.lcc, stops:+x.stops||0, price:x.price, checked:x.checked||r.checked, dest:r.dest, url:r.url, src:r.src, typical:r.typical })))
      .filter(x=>x.dep>=day).sort((a,b)=>a.price-b.price||(a.dep<b.dep?-1:1)).filter(x=>{ const k=[x.dest,x.dep,x.ret,x.airline].join('|'); return !seen.has(k)&&seen.add(k); });
    if(!list.length) continue;
    for(const r of rs) for(const x of r.monthly) if(x.m>=day.slice(0,7)) mo[x.m]=Math.min(mo[x.m]??Infinity,x.p);
    out.push({ o:rs[0].o, city:rs[0].city, ...list[0], list, monthly:Object.keys(mo).sort().map(m=>({m,p:mo[m]})) });
  }
  return out;
}
export const STYLES = {
  save:{ t:'省著玩', hotel:0, food:3500, move:1200, fun:1500, shop:2000 },
  easy:{ t:'剛剛好', hotel:1, food:6500, move:1800, fun:3000, shop:5000 },
  treat:{ t:'犒賞自己', hotel:2, food:13000, move:3500, fun:6000, shop:12000 },
};
// 每個人的旅費拆帳（台幣）。budget 為每人預算
// 兩個大人一間；帶小孩一間最多睡三位
export const roomsFor = (adults,kids=0) => Math.max(Math.ceil(adults/2), Math.ceil((adults+kids)/3));
export function budgetPlan({ city, days, people, style, rate, flight, budget, rooms=Math.ceil(people/2) }){
  const s=STYLES[style], nights=Math.max(0,days-1);
  const items=[ ['flight','機票',flight], ['hotel','住宿',city.stay[s.hotel]*nights*rooms/people*rate], ['food','吃喝',s.food*days*rate], ['move','交通',s.move*days*rate], ['fun','門票體驗',s.fun*days*rate], ['shop','購物零用',s.shop*days*rate], ['misc','網卡保險',days*90+300] ].map(([id,t,v])=>({id,t,v:Math.round(v)}));
  const total=items.reduce((n,i)=>n+i.v,0); return { items, total, left:budget-total, nights, rooms };
}
export function levelOf(budget,totals){ // totals: {save,easy,treat}
  if(budget>=totals.treat) return { k:'treat', t:'犒賞自己級', d:'住好一點、吃一頓板前壽司都沒問題。' };
  if(budget>=totals.easy) return { k:'easy', t:'剛剛好級', d:'商務旅館、想吃就吃，偶爾買點東西。' };
  if(budget>=totals.save) return { k:'save', t:'精打細算級', d:'住青旅或小房間，吃拉麵和超市，一樣很開心。' };
  return { k:'none', t:'再存一下級', d:'還差一點。縮短天數，或換近一點的城市看看。' };
}
