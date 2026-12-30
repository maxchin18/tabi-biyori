import { writeFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { P, rng, pts, smooth, mountain, tree, pine, sakura, bird, balloon, cloud, train, wrap, fuji } from './lib.mjs';
import { M } from './marks.mjs';
import { HONSHU, HOKKAIDO, KYUSHU, SHIKOKU, SMALL } from './geo.mjs';
const ROOT=path.resolve(import.meta.dirname,'..'), OUT=path.join(ROOT,'src/img'), TMP=process.env.ART_TMP; mkdirSync(TMP,{recursive:true}); mkdirSync(OUT,{recursive:true});
const CHROME=process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe';
const only=process.argv.slice(2);
const CITY={sapporo:[141.35,43.06],sendai:[140.87,38.27],tokyo:[139.75,35.69],kanazawa:[136.65,36.56],nagoya:[136.9,35.17],kyoto:[135.76,35.01],osaka:[135.5,34.68],hiroshima:[132.46,34.4],takamatsu:[134.05,34.34],fukuoka:[130.4,33.59],kumamoto:[130.72,32.8],okinawa:[127.69,26.21]};

function land(proj, opt){ // proj: [lon,lat]->[x,y]
  const S=[HONSHU,HOKKAIDO,KYUSHU,SHIKOKU,...SMALL].map(a=>smooth(a.map(proj),true,.8));
  const all=S.join(' ');
  let s=`<g filter="url(#soft)" opacity=".75"><path d="${all}" fill="${P.sky}" stroke="#A9DCEC" stroke-width="${opt.halo}" stroke-linejoin="round"/></g><g filter="url(#cloud)" opacity=".55"><path d="${all}" fill="none" stroke="#8FD0E8" stroke-width="${opt.halo*.42}" stroke-linejoin="round"/></g>`;
  s+=`<g filter="url(#wc)"><path d="${all}" fill="#fff" stroke="#fff" stroke-width="9" stroke-linejoin="round"/><path d="${all}" fill="#B4D45C"/></g>`;
  return s; }

function mapArt(W,H,proj,k,marks,okOff){
  const r=rng(77); let s=land(proj,{halo:92*k});
  // 脊梁山脈
  const spine=[[140.8,40.4],[140.7,39.6],[140.4,38.9],[140.1,37.9],[139.3,37.2],[138.6,36.6],[137.75,36.4],[137.6,35.8],[136.6,35.9],[135.4,35.2],[134.4,35.2],[133.4,35.05],[132.4,34.8],[131.6,34.4],[142.8,43.5],[142.9,42.9],[142.4,44.2],[143.6,43.7],[131.2,33.05],[131.2,32.4],[133.6,33.75],[133.0,33.6],[135.9,34.1],[141.6,39.9]];
  let m=[]; for(const c of spine){ const [x,y]=proj(c); m.push([x,y,(44+r()*26)*k*1.25,(30+r()*20)*k*1.25]); }
  m.sort((a,b)=>a[1]-b[1]); s+='<g filter="url(#wcs)">';
  const cols=[['#8CC24A','#57A554'],['#6FB45A','#3F925A'],['#A6CB48','#76B450']];
  for(const [x,y,w,h] of m){ const c=cols[Math.floor(r()*3)]; s+=mountain(r,x-w*.75,y+h*.4,w*1.1,h*.8,c[0],c[1],{lines:2,sw:1.2*k+.3}); s+=mountain(r,x-w*.3,y+h*.45,w,h,c[1],P.deep,{lines:2,sw:1.2*k+.3}); }
  { const [x,y]=proj([138.73,35.36]); s+=fuji(x,y+22*k,150*k,84*k,{c1:'#6BA3C7',c2:'#4A7FA6',lines:0,sw:1}); }
  for(let i=0;i<34;i++){ const c=[[141.2,39.3],[140.3,36.5],[139.2,36.2],[141.9,43.2],[143.6,42.8],[136.2,34.6],[130.9,33.3],[131.3,31.9],[133.9,33.7],[138.2,35.1],[132.8,34.7],[140.9,38.8]][i%12]; const [x,y]=proj([c[0]+(r()-.5)*.9,c[1]+(r()-.5)*.7]); s+=(r()>.45?tree:pine)(x,y,(.3+r()*.16)*k*1.25); }
  s+='</g>';
  // 沖繩（示意圖位置拉近）
  s+=`<g transform="translate(${okOff[0]} ${okOff[1]})"><g filter="url(#soft)" opacity=".7"><ellipse rx="${112*k}" ry="${62*k}" fill="${P.sky}"/></g></g>`;
  // 裝飾
  s+=opt_deco(proj,k,W,H);
  s+='<g filter="url(#wcs)">'; for(const id of Object.keys(marks).sort((a,b)=>marks[a][1]-marks[b][1])){ const [x,y,sc]=marks[id]; s+=`<g transform="translate(${x} ${y}) scale(${sc})">${M[id]()}</g>`; } s+='</g>';
  return wrap(W,H,s);
}
let opt_deco=()=>'';
const boat=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-34-6H34L24 10H-26Z" fill="#fff"/><path d="M-34-6H34L31 0H-32Z" fill="${P.blue}"/><path d="M-12-8V-22H12V-8Z" fill="#fff"/><path d="M-8-18h5v5h-5zM2-18h5v5H2z" fill="${P.navy}"/><path d="M-4-22V-32H4V-22Z" fill="${P.coral}"/><path d="M-46 12q7-5 14 0t14 0t14 0t14 0t14 0t14 0" stroke="#fff" stroke-width="2.4" fill="none"/></g>`;
const whale=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-42-2C-40-24 6-30 24-10C30-4 38-6 40-18C34-20 30-26 32-30C38-30 42-26 43-22C46-27 51-29 55-27C54-22 50-18 45-17C46 2 30 12 8 12C-18 13-40 10-42-2Z" fill="${P.navy}"/><path d="M-41 1C-30 9 0 12 14 11C2 14-34 14-41 1Z" fill="#fff"/><circle cx="-28" cy="-6" r="2" fill="#fff"/><path d="M-22-24C-24-34-32-36-36-32M-22-24C-20-35-12-37-8-32" stroke="${P.sky}" stroke-width="3.4" fill="none" stroke-linecap="round"/></g>`;
const plane=(x,y,s,rot=0)=>`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M-46-4C-20-10 24-12 44-4C48-2 48 3 44 4C24 9-20 8-44 5Z" fill="#fff"/><path d="M-44 5C-20 8 24 9 44 4C30 2-20 2-45 0Z" fill="${P.sky}"/><path d="M8 0L-16 28H-24L-10 0Z" fill="${P.blue}"/><path d="M4-7L-12-22H-19L-9-8Z" fill="${P.blue}"/><path d="M-36-5L-50-22H-40L-26-6Z" fill="${P.coral}"/><path d="M-18-3H30" stroke="${P.navy}" stroke-width="2.4" stroke-dasharray="3 4"/></g>`;

const jobs={};
// 桌機版：群島轉向橫放
{ const W=1600,H=980,k=1.18,a=-31*Math.PI/180,sc=86,c0=[137.35,37.75]; const pr=([lo,la])=>{ const X=(lo-c0[0])*.8*sc, Y=(la-c0[1])*sc; const x=X*Math.cos(a)-Y*Math.sin(a), y=X*Math.sin(a)+Y*Math.cos(a); return [W*.505+x,H*.55-y]; };
  const off={sapporo:[10,18,1.05],sendai:[58,10,.86],tokyo:[66,26,.98],kanazawa:[-22,-8,.86],nagoya:[36,66,.84],kyoto:[-34,-34,.86],osaka:[-6,84,.84],hiroshima:[-34,-6,.86],takamatsu:[-40,86,.84],fukuoka:[-46,-26,.88],kumamoto:[-40,66,.9]}; const mk={};
  for(const id in off){ const [x,y]=pr(CITY[id]); const o=off[id]; mk[id]=[x+o[0],y+o[1],o[2]]; } mk.okinawa=[205,900,1.02];
  opt_deco=()=>`<g filter="url(#wcs)">${boat(560,905,1.1)}${whale(1215,800,1.25)}${boat(815,470,.75)}${plane(520,470,1.35,-14)}</g><g filter="url(#wc)">${balloon(905,250,1.15)}</g>${cloud(1035,150,1.1)}${cloud(330,440,.9,'#CDEAF3')}${cloud(1420,850,1.2,'#CDEAF3')}${cloud(1500,640,.7,'#CDEAF3')}`;
  jobs['map-wide']={w:W,h:H,svg:()=>mapArt(W,H,pr,k,mk,[205,892]),pins:mk,W,H}; }
// 手機版：北方朝上
{ const W=900,H=1180,k=.78,sc=58,c0=[137.65,38.3]; const pr=([lo,la])=>[W*.525+(lo-c0[0])*.8*sc,H*.43-(la-c0[1])*sc];
  const off={sapporo:[6,20,.98],sendai:[106,8,.84],tokyo:[74,20,.92],kanazawa:[14,-68,.8],nagoya:[40,76,.78],kyoto:[-53,-56,.8],osaka:[-6,112,.78],hiroshima:[-27,-42,.8],takamatsu:[-66,118,.78],fukuoka:[-34,-12,.8],kumamoto:[-34,134,.84]}; const mk={}; for(const id in off){ const [x,y]=pr(CITY[id]); const o=off[id]; mk[id]=[x+o[0],y+o[1],o[2]]; } mk.okinawa=[240,1096,.95];
  const d=()=>`<g filter="url(#wcs)">${boat(660,900,.95)}${whale(560,1070,1.1)}${plane(180,330,1.2,-14)}</g><g filter="url(#wc)">${balloon(330,250,1)}</g>${cloud(250,190,.9)}${cloud(780,760,.9,'#CDEAF3')}${cloud(120,520,.7,'#CDEAF3')}`;
  jobs['map-tall']={w:W,h:H,svg:()=>{ const keep=opt_deco; opt_deco=d; const s=mapArt(W,H,pr,k,mk,[240,1090]); opt_deco=keep; return s; },pins:mk,W,H}; }
// 首圖
jobs.hero={w:2400,h:1240,opaque:true,svg:()=>{ const W=2400,H=1240,r=rng(41); let s='';
  s+=`<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8CCBE4"/><stop offset=".45" stop-color="#C5E6F0"/><stop offset=".72" stop-color="#F4F3E6"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#sk)"/>`;
  s+=`<g opacity=".9">${cloud(330,250,3.1,'#fff')}${cloud(2060,210,3.4,'#fff')}${cloud(1330,120,2,'#EAF6FA')}${cloud(700,470,2.2,'#fff')}${cloud(1830,520,2.6,'#fff')}</g>`;
  s+=`<g filter="url(#wc)">${fuji(1200,870,1980,640,{sw:3})}</g>`;
  s+=`<g filter="url(#cloud)" opacity=".85"><path d="M-60 806C240 770 420 800 700 786C960 772 1260 812 1540 784C1800 764 2100 806 2460 782V900H-60Z" fill="#F7F8EF"/></g>`;
  s+='<g filter="url(#wc)">'; for(let i=0;i<13;i++){ const x=-160+i*200+r()*50; s+=mountain(r,x,880+r()*14,320+r()*120,90+r()*70,['#9CCBB0','#A9D2A8','#8FC4AE'][i%3],['#7DB79B','#8CC08F','#72AE98'][i%3],{lines:2,sw:2}); } s+='</g>';
  // 田野
  s+=`<g filter="url(#wc)"><path d="M0 866C500 846 1500 884 2400 858V1240H0Z" fill="#CFE07E"/><path d="M0 944C600 912 1200 966 2400 920V1010C1500 1040 700 990 0 1030Z" fill="#E9DB83"/><path d="M0 1024C700 984 1400 1040 2400 1000V1240H0Z" fill="#B7D25C"/></g>`;
  s+=`<g stroke="#fff" stroke-opacity=".6" stroke-width="2.4" fill="none">${Array.from({length:12},(_,i)=>`<path d="M${1200+(i-5.5)*36} 1000L${1200+(i-5.5)*250} 1240"/>`).join('')}</g>`;
  // 村莊
  s+='<g filter="url(#wcs)">'; for(let i=0;i<20;i++){ const x=120+i*116+r()*40; if(x>1010&&x<1390) continue; const y=900+r()*16, sc=.8+r()*.5, rc=['#5B6E78','#EC6B4E','#A46B44','#4B7F9C'][i%4]; s+=`<g transform="translate(${x} ${y}) scale(${sc})"><rect x="-22" y="-22" width="44" height="24" fill="#fff"/><path d="M-30-20L-16-40H16L30-20Z" fill="${rc}"/><path d="M-13-14h9v9h-9zM4-14h9v9H4z" fill="#8FD0E8"/></g>`; if(r()>.35) s+=(r()>.4?tree:pine)(x+48,y+4,.9+r()*.5); } s+='</g>';
  // 鐵道
  s+=`<g filter="url(#wcs)"><path d="M0 958H2400V968H0Z" fill="#B9BDBB"/><path d="M0 954H2400" stroke="#8E9593" stroke-width="4"/>${Array.from({length:24},(_,i)=>`<path d="M${40+i*102} 968V992" stroke="#B9BDBB" stroke-width="12"/>`).join('')}</g>`;
  s+=`<g filter="url(#wcs)">${sakura(rng(8),250,1070,2.3)}${sakura(rng(12),470,1050,1.6)}${sakura(rng(15),1990,1062,1.9)}${sakura(rng(19),2210,1084,2.6)}</g>`;
  return wrap(W,H,s); }};
// 首圖前景：兩側山丘＋米色底緣
const hills=(W,H,seed,both=true)=>{ const r=rng(seed); let a='<g filter="url(#wc)">'; const g=[['#A9CB45','#7FB84A'],['#4FA05A','#2F8460'],['#BCD65A','#8DC04B'],['#7FB84A','#4FA05A']]; const L=[[-140,470,170],[90,430,215],[330,400,150],[-60,360,120],[250,420,110]]; const R=[[W-340,470,190],[W-590,440,165],[W-820,380,120],[W-250,380,130],[W-660,460,105]]; [L,both?R:[]].forEach((set,q)=>set.forEach(([x,w,h],i)=>{ const c=g[(i+q)%4]; a+=mountain(r,x,H-52,w,h,c[0],c[1],{lines:6,sw:2.2}); })); a+=`</g><g filter="url(#cloud)"><path d="M-40 ${H-58}C200 ${H-74} 420 ${H-46} 700 ${H-40}C1000 ${H-34} ${W-1000} ${H-34} ${W-700} ${H-42}C${W-420} ${H-50} ${W-200} ${H-76} ${W+40} ${H-60}V${H+60}H-40Z" fill="${P.cream}"/></g><rect y="${H-26}" width="${W}" height="30" fill="${P.cream}"/>`; return wrap(W,H,a); };
jobs['hills-hero']={w:2400,h:300,svg:()=>hills(2400,300,52)};
jobs['hills-page']={w:2000,h:290,svg:()=>hills(2000,290,88)};
// 頁尾風景（草原＋動物＋列車軌道）
jobs['footer']={w:2400,h:420,svg:()=>{ const W=2400,H=420,r=rng(101); let s='<g filter="url(#wc)">'; for(let i=0;i<9;i++) s+=mountain(r,-120+i*290+r()*60,270,430+r()*90,120+r()*90,i%2?'#A9CB45':'#6FB45A',i%2?'#7FB84A':'#3F925A',{lines:5,sw:2.1}); s+=`<path d="M0 262C400 226 900 288 1400 246C1800 218 2100 268 2400 244V420H0Z" fill="#B7D25C"/><path d="M0 330C500 290 1100 350 1700 312C2000 296 2200 326 2400 312V420H0Z" fill="#8DC04B"/></g><g filter="url(#wcs)">`; for(let i=0;i<24;i++) s+=(r()>.5?tree:pine)(40+i*100+r()*50,268+r()*26,.7+r()*.5); s+=sakura(rng(4),420,330,1.5)+sakura(rng(6),1880,336,1.7);
  const deer=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k} ${Math.abs(k)})"><path d="M-22-26C-10-32 12-31 18-26C22-20 20-14 18-12V6H13V-10H-10V6H-15V-12C-22-14-26-20-22-26Z" fill="${P.wood}"/><path d="M-20-27L-30-46C-38-48-44-42-46-38C-42-35-36-34-34-34L-26-16Z" fill="${P.wood}"/><path d="M-32-46L-30-62M-31-54L-25-60M-36-46L-40-62M-38-54L-44-58" stroke="${P.brown}" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="-38" cy="-41" r="1.5" fill="${P.ink}"/><path d="M-6-26h.1M2-23h.1M9-26h.1M-2-19h.1" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/><path d="M18-24C24-26 25-20 20-18Z" fill="#fff"/></g>`;
  const sheep=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k} ${Math.abs(k)})"><path d="M-10 0V9M8 0V9" stroke="${P.ink}" stroke-width="3"/><path d="M-20-10C-26-20-14-28-8-24C-4-32 8-30 10-24C20-26 24-14 18-8C18 0 8 4 0 2C-10 5-20 0-20-10Z" fill="#fff"/><path d="M-26-20C-20-24-14-18-16-10C-20-4-28-8-29-13Z" fill="#F3D9C4"/><circle cx="-22" cy="-14" r="1.3" fill="${P.ink}"/></g>`;
  s+=deer(720,372,1.3)+deer(850,366,-1.05)+sheep(1320,360,1.5)+sheep(1440,378,-1.3)+sheep(1560,352,1.1)+'</g>'; return wrap(W,H,s,''); }};
// 單張城市圖
for(const id of Object.keys(M)) jobs['city-'+id]={w:560,h:460,svg:()=>{ const r=rng(id.length*17+id.charCodeAt(2)); let s=`<g filter="url(#cloud)" opacity=".8"><ellipse cx="280" cy="250" rx="225" ry="150" fill="${['#CDEAF3','#FBE6C5','#DDEDC0','#FADDE1'][(id.charCodeAt(0)+id.length)%4]}"/></g>`; s+=`<g filter="url(#wcs)"><g transform="translate(280 372) scale(2.05)">${M[id]()}</g></g>`; return wrap(560,460,s); }};
// 貼紙（工具圖示）
const st={
flight:plane(100,104,1.6,-12)+`<path d="M22 150q14-10 28 0t28 0t28 0" stroke="${P.sky}" stroke-width="6" fill="none" stroke-linecap="round"/>`,
stay:`<path d="M28 160V84H172V160Z" fill="#fff"/><path d="M14 88C50 80 76 56 100 36C124 56 150 80 186 88L176 100H24Z" fill="#5B6E78"/><path d="M82 160V112H118V160Z" fill="${P.brown}"/><path d="M78 108H122V128L111 122L100 128L89 122L78 128Z" fill="${P.navy}"/><path d="M42 108H66V132H42ZM134 108H158V132H134Z" fill="${P.yellow}"/><path d="M54 108V132M42 120H66M146 108V132M134 120H158" stroke="${P.brown}" stroke-width="3"/><path d="M20 162H180" stroke="${P.leaf}" stroke-width="9" stroke-linecap="round"/>`,
money:`<rect x="22" y="62" width="130" height="76" rx="8" fill="${P.leaf}"/><rect x="32" y="71" width="110" height="58" rx="5" fill="none" stroke="#fff" stroke-width="3"/><circle cx="87" cy="100" r="19" fill="#fff"/><path d="M79 90L87 100L95 90M87 100V112M79 102H95M79 107H95" stroke="${P.green}" stroke-width="3.6" fill="none"/><circle cx="142" cy="136" r="33" fill="${P.yellow}"/><circle cx="142" cy="136" r="24" fill="none" stroke="#fff" stroke-width="3.4"/><circle cx="142" cy="136" r="7" fill="${P.cream}"/>`,
taxi:`<path d="M22 142C20 116 26 108 44 104L62 74C66 68 70 66 78 66H124C132 66 138 68 144 76L162 104C178 108 182 118 180 142Z" fill="${P.yellow}"/><path d="M58 102L72 80H96V102ZM104 102V80H126C130 80 134 82 136 86L146 102Z" fill="#CDEAF3"/><rect x="84" y="50" width="34" height="16" rx="4" fill="${P.coral}"/><path d="M22 124H180" stroke="#fff" stroke-width="6"/><circle cx="60" cy="144" r="17" fill="${P.ink}"/><circle cx="60" cy="144" r="7" fill="#fff"/><circle cx="142" cy="144" r="17" fill="${P.ink}"/><circle cx="142" cy="144" r="7" fill="#fff"/><path d="M168 112h9v8h-9z" fill="#fff"/>`,
phrases:`<path d="M26 40H136C146 40 152 46 152 56V100C152 110 146 116 136 116H74L48 138V116H40C30 116 24 110 24 100V52C24 46 28 40 36 40Z" fill="${P.sky}"/><path d="M58 62H112M85 52V92M66 78C72 98 96 98 104 74M70 98C62 90 74 76 92 78C110 80 112 98 94 102" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M104 104H168C176 104 180 110 180 116V146C180 154 174 158 168 158H160V174L142 158H112C104 158 98 154 98 146V112Z" fill="${P.coral}"/><path d="M116 124H162M116 140H148" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`,
entry:`<rect x="42" y="30" width="96" height="134" rx="10" fill="#2F8460"/><circle cx="90" cy="84" r="25" fill="none" stroke="${P.yellow}" stroke-width="4"/><path d="M65 84H115M90 59C78 72 78 96 90 109C102 96 102 72 90 59" stroke="${P.yellow}" stroke-width="3.4" fill="none"/><path d="M66 130H114M74 142H106" stroke="${P.yellow}" stroke-width="5" stroke-linecap="round"/><g transform="translate(138 136) rotate(-14)"><rect x="-34" y="-34" width="68" height="68" rx="8" fill="#fff"/><path d="M-24-24h16v16h-16zM8-24h16v16H8zM-24 8h16v16h-16zM2 2h8v8H2zM14 10h10v8H14zM4 16h8v8H4zM-4-20h6v6h-6zM-4-4h4v8h-4z" fill="${P.ink}"/></g>`,
seasons:`<rect x="26" y="44" width="148" height="126" rx="12" fill="#fff"/><path d="M26 80V56C26 48 32 44 38 44H162C168 44 174 48 174 56V80Z" fill="${P.coral}"/><path d="M58 32V56M142 32V56" stroke="${P.ink}" stroke-width="8" stroke-linecap="round"/><g transform="translate(100 124)">${[0,72,144,216,288].map(a=>`<path transform="rotate(${a})" d="M0-4C-14-12-14-28-5-34L0-29L5-34C14-28 14-12 0-4Z" fill="${P.blossom}"/>`).join('')}<circle r="6" fill="${P.yellow}"/></g>`,
shopping:`<path d="M34 74H166L156 172H44Z" fill="${P.orange}"/><path d="M68 84V60C68 28 132 28 132 60V84" stroke="${P.brown}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M34 74H166L164 92H36Z" fill="#fff" opacity=".55"/><circle cx="100" cy="130" r="25" fill="#fff"/><path d="M88 124v4M112 124v4M88 138C94 146 106 146 112 138" stroke="${P.ink}" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M60 72L52 34L70 40L78 72Z" fill="${P.leaf}"/>`,
budget:`<path d="M36 116C32 80 62 62 100 62C142 62 168 84 166 116C166 138 154 150 144 156V174H124V162H80V174H60V156C46 150 38 134 36 116Z" fill="${P.blossom}"/><path d="M36 104C24 102 20 112 22 120C26 130 34 130 38 128Z" fill="${P.blossom}"/><path d="M62 66L58 44L82 60Z" fill="#E57F98"/><path d="M92 62H126" stroke="${P.ink}" stroke-width="7" stroke-linecap="round"/><circle cx="110" cy="38" r="18" fill="${P.yellow}"/><circle cx="110" cy="38" r="5" fill="${P.cream}"/><circle cx="62" cy="100" r="4.4" fill="${P.ink}"/><ellipse cx="34" cy="116" rx="8" ry="11" fill="#E57F98"/><path d="M166 104C180 104 178 88 170 90" stroke="${P.blossom}" stroke-width="6" fill="none" stroke-linecap="round"/>`,
draw:`<path d="M66 66H134V168H66Z" fill="${P.coral}"/><path d="M60 58H140V76H60ZM60 158H140V176H60Z" fill="${P.wood}"/><path d="M80 88H120V148H80Z" fill="#fff"/><path d="M100 94C92 94 90 102 100 104C110 102 108 94 100 94ZM88 114H112M92 124H108M100 110V142M88 134C94 134 98 130 100 126M112 134C106 134 102 130 100 126" stroke="${P.ink}" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M96 58L82 18H94L106 58Z" fill="${P.wood}"/><path d="M84 24H95L98 33H87Z" fill="${P.red}"/>`,
all:`<rect x="28" y="28" width="64" height="64" rx="18" fill="${P.leaf}"/><rect x="108" y="28" width="64" height="64" rx="18" fill="${P.yellow}"/><rect x="28" y="108" width="64" height="64" rx="18" fill="${P.sky}"/><rect x="108" y="108" width="64" height="64" rx="32" fill="${P.coral}"/>`,
teru:`<path d="M100 26C134 26 150 52 146 76C144 92 134 100 126 104C132 128 146 150 164 166C150 176 142 164 132 172C122 180 112 168 100 174C88 168 78 180 68 172C58 164 50 176 36 166C54 150 68 128 74 104C66 100 56 92 54 76C50 52 66 26 100 26Z" fill="#fff" stroke="#D9E6E4" stroke-width="3"/><path d="M72 103C90 111 110 111 128 103" stroke="${P.coral}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M118 106L130 126M118 106L112 128" stroke="${P.coral}" stroke-width="6" stroke-linecap="round"/><path d="M82 66C84 60 90 60 92 66M108 66C110 60 116 60 118 66" stroke="${P.ink}" stroke-width="4.4" fill="none" stroke-linecap="round"/><path d="M92 80C96 87 104 87 108 80" stroke="${P.ink}" stroke-width="4.4" fill="none" stroke-linecap="round"/><circle cx="76" cy="78" r="6.5" fill="${P.pink}"/><circle cx="124" cy="78" r="6.5" fill="${P.pink}"/><path d="M46 44C60 12 140 12 154 44C168 46 176 52 178 56C150 48 50 48 22 56C24 52 32 46 46 44Z" fill="${P.yellow}"/><path d="M50 42C80 34 120 34 150 42" stroke="${P.coral}" stroke-width="6" fill="none"/>`,
rain:`<path d="M100 26C134 26 150 52 146 76C144 92 134 100 126 104C132 128 146 150 164 166C150 176 142 164 132 172C122 180 112 168 100 174C88 168 78 180 68 172C58 164 50 176 36 166C54 150 68 128 74 104C66 100 56 92 54 76C50 52 66 26 100 26Z" fill="#fff" stroke="#D9E6E4" stroke-width="3"/><path d="M72 103C90 111 110 111 128 103" stroke="${P.blue}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M82 64H92M108 64H118" stroke="${P.ink}" stroke-width="4.4" stroke-linecap="round"/><path d="M94 84C97 79 103 79 106 84" stroke="${P.ink}" stroke-width="4.4" fill="none" stroke-linecap="round"/><path d="M28 52C36 10 164 10 172 52C160 44 150 44 142 52C130 42 114 42 100 52C86 42 70 42 58 52C50 44 40 44 28 52Z" fill="${P.blue}"/>`,
};
for(const id in st) jobs['icon-'+id]={w:240,h:240,svg:()=>wrap(240,240,`<g transform="translate(20 20)" filter="url(#wcs)">${st[id]}</g>`)};
jobs['train']={w:760,h:90,svg:()=>wrap(760,90,`<g filter="url(#wcs)">${train(400,72,1.95)}</g>`)};
jobs['bird-y']={w:120,h:100,svg:()=>wrap(120,100,`<g filter="url(#wcs)">${bird(52,56,1.4,P.yellow,1,-8)}</g>`)};
jobs['bird-b']={w:120,h:100,svg:()=>wrap(120,100,`<g filter="url(#wcs)">${bird(66,56,1.4,P.sky,-1,8)}</g>`)};
jobs['balloon']={w:170,h:240,svg:()=>wrap(170,240,`<g filter="url(#wcs)">${balloon(85,140,1.9)}</g>`)};
jobs['cloud']={w:360,h:150,svg:()=>wrap(360,150,cloud(180,90,2.1,'#BFE3F0'))};

const names=Object.keys(jobs).filter(n=>!only.length||only.some(o=>n===o||(o.endsWith('*')&&n.startsWith(o.slice(0,-1)))));
for(const n of names){ const j=jobs[n]; const svg=j.svg(); const html=path.join(TMP,n+'.html'),png=path.join(TMP,n+'.png'); writeFileSync(html,`<!doctype html><meta charset=utf-8><style>html,body{margin:0;background:transparent}svg{display:block}</style>${svg}`);
  execFileSync(CHROME,['--headless=new','--disable-gpu','--hide-scrollbars','--force-device-scale-factor=1','--default-background-color=00000000','--no-first-run','--user-data-dir='+path.join(TMP,'prof'),`--window-size=${j.w},${j.h+400}`,'--run-all-compositor-stages-before-draw','--virtual-time-budget=4000','--screenshot='+png,'file:///'+html.replace(/\\/g,'/')],{stdio:'ignore'}); writeFileSync(path.join(TMP,n+'.size'),`${j.w} ${j.h}`); console.log(n,existsSync(png)); } // 視窗多留 400px 再裁掉，避免無頭 Chrome 漏畫下緣圖磚
const pins={}; for(const n of ['map-wide','map-tall']){ const j=jobs[n]; pins[n]={w:j.W,h:j.H,at:Object.fromEntries(Object.entries(j.pins).map(([k,[x,y,s]])=>[k,[+(x/j.W*100).toFixed(2),+((y)/j.H*100).toFixed(2),+(s).toFixed(2)]]))}; }
writeFileSync(path.join(ROOT,'src/js/data/pins.js'),`// 由 art/render.mjs 產生：圖釘位置（百分比）\nexport const PINS = ${JSON.stringify(pins)};\n`);
