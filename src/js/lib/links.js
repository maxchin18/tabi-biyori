// 站外查價連結。只帶地點、日期、人數，不帶個人資料
const q = o => Object.entries(o).filter(([,v])=>v!==''&&v!=null).map(([k,v])=>`${k}=${encodeURIComponent(v)}`).join('&');
const O = { TPE:'tpe', TSA:'tsa', KHH:'khh', RMQ:'rmq' };
// Google 機票的搜尋網址把條件編成 protobuf（tfs 參數）。q= 文字查詢帶不進人數，所以自己編碼。
// 欄位：3=航段{2=日期,13=起點,14=終點}、8=乘客（1=成人）、9=艙等（1=經濟）、19=來回
const tag=(f,t)=>{ const k=[]; let v=f<<3|t; while(v>127){ k.push(v&127|128); v>>=7; } return [...k,v]; };
const int=(f,n)=>[...tag(f,0),n], bytes=(f,b)=>[...tag(f,2),b.length,...b], str=(f,s)=>bytes(f,[...s].map(c=>c.charCodeAt(0)));
export function googleTfs({from,to,dep,ret,people}){
  const ap=(f,x)=>bytes(f,[...int(1,1),...str(2,x)]), leg=(d,a,b)=>bytes(3,[...str(2,d),...a.flatMap(x=>ap(13,x)),...b.flatMap(x=>ap(14,x))]);
  const b=[...int(1,28),...int(2,2),...leg(dep,from,to),...leg(ret,to,from),...bytes(8,Array(people).fill(1)),...int(9,1),...int(14,1),...int(19,1)];
  return btoa(String.fromCharCode(...b)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); }
export function flightLinks({ origin, city, dep, ret, people=1 }){
  const to=city.codes[0]; const s=d=>d.slice(2).replace(/-/g,'');
  return [
    { t:'Google 機票', u:'https://www.google.com/travel/flights/search?'+q({ tfs:googleTfs({from:[origin],to:city.codes,dep,ret,people}), hl:'zh-TW', gl:'tw', curr:'TWD' }) },
    { t:'Trip.com', u:'https://tw.trip.com/flights/showfarefirst?'+q({ dcity:O[origin], acity:city.metro, ddate:dep, rdate:ret, triptype:'rt', class:'y', quantity:people, locale:'zh-TW', curr:'TWD' }) },
    { t:'Skyscanner', u:`https://www.skyscanner.com.tw/transport/flights/${O[origin]}/${city.metro==='osa'?'osaa':city.metro==='tyo'?'tyoa':to.toLowerCase()}/${s(dep)}/${s(ret)}/?`+q({ adultsv2:people }) },
  ];
}
export function hotelLinks({ ja, zh, city, dep, ret, people=2 }){
  const rooms=Math.ceil(people/2); const name=ja||city.ja;
  return [
    { t:'Booking.com', u:'https://www.booking.com/searchresults.zh-tw.html?'+q({ ss:`${name} ${city.ja}`, checkin:dep, checkout:ret, group_adults:people, no_rooms:rooms, group_children:0, selected_currency:'TWD' }) },
    { t:'Google 飯店', u:'https://www.google.com/travel/search?'+q({ q:`${city.zh} ${zh||''} 飯店`, hl:'zh-TW', gl:'tw', curr:'TWD' }) },
  ];
}
export const mapSearch = t => 'https://www.google.com/maps/search/?'+q({ api:1, query:t });
export const mapDir = (a,b) => 'https://www.google.com/maps/dir/?'+q({ api:1, origin:a, destination:b, travelmode:'transit' });
export const gtranslate = t => 'https://translate.google.com/?'+q({ sl:'zh-TW', tl:'ja', text:t, op:'translate' });
