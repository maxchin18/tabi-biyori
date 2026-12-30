// 站外查價連結。只帶地點、日期、人數，不帶個人資料
const q = o => Object.entries(o).filter(([,v])=>v!==''&&v!=null).map(([k,v])=>`${k}=${encodeURIComponent(v)}`).join('&');
const O = { TPE:'tpe', TSA:'tsa', KHH:'khh', RMQ:'rmq' };
// Google 機票的搜尋網址把條件編成 protobuf（tfs 參數）。q= 文字查詢帶不進人數，所以自己編碼。
// 欄位：3=航段{2=日期,13=起點,14=終點}、8=乘客（1=成人）、9=艙等（1=經濟）、19=來回
const tag=(f,t)=>{ const k=[]; let v=f<<3|t; while(v>127){ k.push(v&127|128); v>>=7; } return [...k,v]; };
const int=(f,n)=>[...tag(f,0),n], bytes=(f,b)=>[...tag(f,2),b.length,...b], str=(f,s)=>bytes(f,[...s].map(c=>c.charCodeAt(0)));
// 機票上滿 12 歲算大人、2–11 歲兒童、未滿 2 歲嬰兒
// 一位大人只能抱一位嬰兒，多的要買座位（seat）；訂票網站一次最多 9 位，超過的先不帶（over）
export function pax(people=1,kids=[]){ const baby=kids.filter(a=>a<2), child=kids.filter(a=>a>=2&&a<12), adults=people+kids.filter(a=>a>=12).length, over=Math.max(0,adults+child.length+baby.length-9); return { adults:adults-over, child, lap:baby.slice(0,people), seat:baby.slice(people), over }; }
export function googleTfs({from,to,dep,ret,people,kids=[]}){
  const ap=(f,x)=>bytes(f,[...int(1,1),...str(2,x)]), leg=(d,a,b)=>bytes(3,[...str(2,d),...a.flatMap(x=>ap(13,x)),...b.flatMap(x=>ap(14,x))]), n=pax(people,kids);
  const who=[...Array(n.adults).fill(1),...n.child.map(()=>2),...n.seat.map(()=>3),...n.lap.map(()=>4)]; // 1 成人、2 兒童、3 佔位嬰兒、4 抱在腿上的嬰兒
  return b64([...int(1,28),...int(2,2),...leg(dep,from,to),...leg(ret,to,from),...bytes(8,who),...int(9,1),...int(14,1),...int(19,1)]); }
const b64=b=>btoa(String.fromCharCode(...b)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
export function flightLinks({ origin, city, dep, ret, people=1, kids=[] }){
  const to=city.codes[0], n=pax(people,kids); const s=d=>d.slice(2).replace(/-/g,'');
  return [
    { t:'Google 機票', u:'https://www.google.com/travel/flights/search?'+q({ tfs:googleTfs({from:[origin],to:city.codes,dep,ret,people,kids}), hl:'zh-TW', gl:'tw', curr:'TWD' }) },
    { t:'Trip.com', u:'https://tw.trip.com/flights/showfarefirst?'+q({ dcity:O[origin], acity:city.metro, ddate:dep, rdate:ret, triptype:'rt', class:'y', quantity:n.adults, childqty:n.child.length+n.seat.length||'', babyqty:n.lap.length||'', locale:'zh-TW', curr:'TWD' }) },
    { t:'Skyscanner', u:`https://www.skyscanner.com.tw/transport/flights/${O[origin]}/${city.metro==='osa'?'osaa':city.metro==='tyo'?'tyoa':to.toLowerCase()}/${s(dep)}/${s(ret)}/?`+q({ adultsv2:n.adults, childrenv2:[...n.child,...n.seat.map(()=>2),...n.lap].join('|') }) },
  ];
}
// Google 飯店的日期放在 ts 參數（protobuf）：3{2{2{1=入住,2=退房},3=晚數},6{2=0}}。人數沒有編碼，開啟後預設 2 位。
const vint=n=>{ const k=[]; while(n>127){ k.push(n&127|128); n>>=7; } return [...k,n]; };
export function googleTs(dep,ret){ const v=(f,n)=>[...tag(f,0),...vint(n)], day=(f,d)=>bytes(f,[...v(1,+d.slice(0,4)),...v(2,+d.slice(5,7)),...v(3,+d.slice(8))]), n=Math.round((Date.parse(ret)-Date.parse(dep))/864e5);
  return b64([...v(1,1),...bytes(3,[...bytes(2,[...bytes(2,[...day(1,dep),...day(2,ret)]),...v(3,n),...bytes(6,v(2,0))])])]); }
export function hotelLinks({ ja, zh, city, dep, ret, people=2, kids=[], rooms=Math.ceil(people/2) }){
  const name=ja||city.ja;
  return [
    { t:'Booking.com', u:'https://www.booking.com/searchresults.zh-tw.html?'+q({ ss:`${name} ${city.ja}`, checkin:dep, checkout:ret, group_adults:people, no_rooms:rooms, group_children:kids.length, selected_currency:'TWD' })+kids.map(a=>`&age=${a}`).join('') },
    { t:'Google 飯店', u:'https://www.google.com/travel/search?'+q({ q:`${city.zh} ${zh||''} 飯店`, hl:'zh-TW', gl:'tw', curr:'TWD', ts:googleTs(dep,ret) }) },
  ];
}
export const mapSearch = t => 'https://www.google.com/maps/search/?'+q({ api:1, query:t });
export const mapDir = (a,b) => 'https://www.google.com/maps/dir/?'+q({ api:1, origin:a, destination:b, travelmode:'transit' });
export const gtranslate = t => 'https://translate.google.com/?'+q({ sl:'zh-TW', tl:'ja', text:t, op:'translate' });
