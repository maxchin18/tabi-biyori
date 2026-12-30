// 每天抓一次票價紀錄 → data/fares.json，並累積 data/fare-history.json
// 來源一：FareThai 公開資料接口與航線頁（https://farethai.com/llms.txt：引用需附查價時間並連結航線頁）
// 來源二（選用）：設了 TRAVELPAYOUTS_TOKEN 才會用，補 FareThai 沒有的航線。金鑰只放在 GitHub Secrets，不要寫進檔案。
import { readFile, writeFile } from 'node:fs/promises';
import { ORIGINS, LCC } from '../src/js/data/cities.js'; import { PLACE, AIRPORT_PLACE } from '../src/js/data/more.js'; import { isDate, diffDays } from '../src/js/lib/dates.js';
const root = new URL('../', import.meta.url), FARES = new URL('data/fares.json',root), HIST = new URL('data/fare-history.json',root);
const KEEP_DAYS = 14; // 來源暫時少給某條航線時，舊紀錄最多留幾天
const get = async u => { const r = await fetch(u, { headers:{ 'User-Agent':'fare-sync/1.0 (daily)' }, signal:AbortSignal.timeout(20000) }); if(!r.ok) throw new Error(`${u} → ${r.status}`); return r; };
const okTime = s => /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(s||'') && isDate(s.slice(0,10));
export function parseCheapest(d){
  if(!Array.isArray(d?.routes)) throw new Error('來源格式變了：沒有 routes 陣列');
  return d.routes.filter(r => r && Object.hasOwn(ORIGINS,r.origin) && Object.hasOwn(AIRPORT_PLACE,r.destination)).map(r => ({
    o:r.origin, city:AIRPORT_PLACE[r.destination], dest:r.destination, price:+r.cheapest_roundtrip_twd, dep:r.departure_date, ret:r.return_date,
    airline:String(r.airline_name||'').slice(0,40), lcc:/low_cost/.test(r.airline_type||''), stops:+r.stops||0, checked:r.checked_at_taipei,
    url:/^https:\/\/farethai\.com\//.test(r.url||'') ? r.url : 'https://farethai.com/' }))
    .filter(r => r.price>500 && r.price<200000 && isDate(r.dep) && isDate(r.ret) && r.ret>=r.dep && diffDays(r.dep,r.ret)<60 && okTime(r.checked));
}
export function parseMonthly(txt){ // 「- 台北飛東京（https://farethai.com/flights/tpe-nrt/）：2027 年 1 月 NT$ 13,173 起、…」
  const out={}; for(const line of txt.split('\n')){ const m=line.match(/farethai\.com\/flights\/([a-z]{3})-([a-z]{3})\/）：(.+)$/); if(!m) continue;
    const list=[...m[3].matchAll(/(\d{4}) 年 (\d{1,2}) 月 NT\$ ?([\d,]+)/g)].map(x=>({ m:`${x[1]}-${x[2].padStart(2,'0')}`, p:+x[3].replace(/,/g,'') })).filter(x=>/-(0[1-9]|1[0-2])$/.test(x.m) && x.p>500 && x.p<200000); if(list.length) out[`${m[1]}-${m[2]}`.toUpperCase()]=list; }
  return out;
}
// 航線頁：最便宜的 10 組日期＋每月最低＋傳統航空最低，合成一份「日期 × 航空 × 價格」
const text=h=>h.replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim(), money=s=>+(s.match(/NT\$ ?([\d,]+)/)?.[1]||'').replace(/,/g,'');
const p2=n=>String(n).padStart(2,'0'), okFare=x=>x.price>500 && x.price<200000 && isDate(x.dep) && isDate(x.ret) && x.ret>=x.dep && diffDays(x.dep,x.ret)<60;
const span=(s,y)=>{ const m=s.match(/(\d{1,2})\/(\d{1,2})（.）\s*→\s*(\d{1,2})\/(\d{1,2})（.）/); return m?{ dep:`${y}-${p2(m[1])}-${p2(m[2])}`, ret:`${+m[3]<+m[1]?+y+1:y}-${p2(m[3])}-${p2(m[4])}` }:{}; };
const rowsOf=(html,re)=>[...(html.match(re)?.[1]||'').matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map(m=>[...m[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map(c=>c[1])).filter(c=>c.length);
const carrier=c=>({ airline:text(c.split(/<br|<span/)[0]).slice(0,40), lcc:/tag lcc/.test(c) }), stopsOf=s=>/轉機/.test(s)?+(s.match(/轉機 ?(\d)/)?.[1]||1):0;
export const cheapest=list=>{ const m=new Map(); for(const x of list){ if(!okFare(x)||!x.airline) continue; const k=`${x.dep}|${x.ret}|${x.airline}`; if(!m.has(k)||m.get(k).price>x.price) m.set(k,x); } return [...m.values()].sort((a,b)=>a.price-b.price||(a.dep<b.dep?-1:1)).slice(0,40); };
export function parseRoute(html){
  const list=[], monthly=[];
  for(const c of rowsOf(html,/<table class="fares">([\s\S]*?)<\/table>/)) if(c.length>=4) list.push({ ...span(text(c[0]),text(c[0]).match(/(\d{4}) 年/)?.[1]), ...carrier(c[1]), stops:stopsOf(text(c[2])), price:money(text(c[3])) });
  for(const c of rowsOf(html,/各月份最低價：[\s\S]*?<table class="months">([\s\S]*?)<\/table>/)){ const m=text(c[0]||'').match(/(\d{4}) 年 (\d{1,2}) 月/); if(!m||c.length<4) continue; const x={ ...span(text(c[3]),m[1]), ...carrier(c[2]), stops:stopsOf(text(c[2])), price:money(text(c[1])) }; if(okFare(x)){ list.push(x); monthly.push({ m:`${m[1]}-${p2(m[2])}`, p:x.price }); } }
  const t=text(html), f=t.match(/傳統航空最低 NT\$ ([\d,]+) (\d{4})\/(\d+)\/(\d+)（.） 出發 → (\d{4})\/(\d+)\/(\d+)（.） 回 (.+?) · (直飛|轉機[^·]*?) ·/); if(f) list.push({ dep:`${f[2]}-${p2(f[3])}-${p2(f[4])}`, ret:`${f[5]}-${p2(f[6])}-${p2(f[7])}`, airline:f[8].slice(0,40), lcc:false, stops:stopsOf(f[9]), price:+f[1].replace(/,/g,'') });
  const g=t.match(/廉價航空一般票價 NT\$ ([\d,]+)、傳統航空一般票價 NT\$ ([\d,]+)/), n=s=>+s.replace(/,/g,'');
  return { list:cheapest(list), monthly, typical:g?{ lcc:n(g[1]), fsc:n(g[2]) }:null };
}
// Travelpayouts（Aviasales）prices_for_dates：最近兩天有人查到的來回最低價
const CODES={ CI:'中華航空',BR:'長榮航空',JX:'星宇航空',IT:'台灣虎航',MM:'樂桃航空',TR:'酷航',GK:'捷星日本',JL:'日本航空',NH:'全日空',CX:'國泰航空',D7:'亞航 X',SL:'泰國獅航',VZ:'泰越捷',FD:'泰國亞航','7G':'星悅航空',AE:'華信航空',B7:'立榮航空' };
export function parseAviasales(j,o,id,checked){
  if(!j?.success || !Array.isArray(j.data)) throw new Error('回應格式不對'); if(j.currency && j.currency.toLowerCase()!=='twd') throw new Error(`幣別是 ${j.currency}，不是台幣`);
  const list=cheapest(j.data.map(x=>{ const airline=CODES[x.airline]||String(x.airline||''); return { dep:String(x.departure_at||'').slice(0,10), ret:String(x.return_at||'').slice(0,10), airline, lcc:LCC.includes(airline), stops:Math.max(+x.transfers||0,+x.return_transfers||0), price:+x.price }; })); if(!list.length) return null;
  const mo={}; for(const x of list){ const m=x.dep.slice(0,7); mo[m]=Math.min(mo[m]??Infinity,x.price); }
  return { o, city:id, dest:PLACE[id].codes[0], ...list[0], checked, url:'https://www.aviasales.com/', src:'Aviasales', list, monthly:Object.keys(mo).sort().map(m=>({m,p:mo[m]})), typical:null };
}
async function moreRoutes(token,have,checked){
  const want=Object.keys(ORIGINS).flatMap(o=>Object.values(PLACE).filter(c=>c.id!=='kyoto'&&c.airlines[o]?.length&&!have.has(`${o}-${c.id}`)).map(c=>[o,c])), out=[]; let bad=0;
  for(const [o,c] of want){ try{ const q=new URLSearchParams({ origin:o, destination:c.codes[0], one_way:'false', direct:'true', sorting:'price', unique:'false', currency:'twd', cy:'twd', limit:'100', page:'1' }); const r=await fetch(`https://api.travelpayouts.com/aviasales/v3/prices_for_dates?${q}`,{ headers:{ 'X-Access-Token':token, 'Accept-Encoding':'gzip' }, signal:AbortSignal.timeout(15000) }); if(r.status===401) throw Object.assign(new Error('金鑰不能用'),{stop:true}); if(!r.ok) throw new Error(`HTTP ${r.status}`); const x=parseAviasales(await r.json(),o,c.id,checked); if(x) out.push(x); }catch(e){ bad++; if(e.stop||bad>=5){ warn(`第二來源停止：${e.message}`); break; } } await new Promise(r=>setTimeout(r,350)); }
  console.log(`第二來源查了 ${want.length} 條航線，${out.length} 條有價格`); return out;
}
// 新資料蓋舊資料；來源這次沒給的航線，日期還沒過就先留著（畫面會標「較舊的紀錄」）
export function mergeFares(old, fresh, monthly, day){
  const pick=({dep,ret,airline,lcc,stops,price,checked})=>({dep,ret,airline,lcc,stops,price,checked});
  const kept=r=>(r?.list||[]).map(x=>pick({...x,checked:x.checked||r.checked})).filter(x=>x.dep>=day && diffDays(x.checked.slice(0,10),day)<=KEEP_DAYS); // 沿用的日期保留原本的查價時間
  const key=r=>`${r.o}-${r.dest}`, prev=new Map((old?.routes||[]).map(r=>[key(r),r])), out=new Map();
  for(const r of fresh){ const k=key(r); if(out.has(k) && out.get(k).price<=r.price) continue; out.set(k,{ ...r, src:r.src||'FareThai',
    monthly:r.monthly?.length?r.monthly:monthly[k]||(prev.get(k)?.monthly||[]).filter(m=>m.m>=day.slice(0,7)), typical:r.typical||prev.get(k)?.typical||null,
    list:cheapest([pick(r),...(r.list?r.list.map(x=>pick({...x,checked:r.checked})):kept(prev.get(k)).filter(x=>!(x.dep===r.dep&&x.ret===r.ret&&x.airline===r.airline)))]) }); }
  for(const [k,r] of prev){ if(out.has(k)) continue; const list=cheapest(kept({...r,list:[r,...(r.list||[])]})); if(list.length) out.set(k,{ ...r, ...list[0], list }); }
  return [...out.values()];
}
// 每個出發地到每座城市，每天留一個最低價（東京有成田、羽田，取低的）
export function mergeHistory(hist, fresh, day){
  const out={}; for(const [k,a] of Object.entries(hist)){ if(!Array.isArray(a) || !a.every(x=>isDate(x?.[0]) && x[1]>0)) throw new Error(`歷史紀錄 ${k} 格式不對，這次先不寫入`); out[k]=a; }
  const low={}; for(const r of fresh){ const k=`${r.o}-${r.city}`; low[k]=Math.min(low[k]??Infinity,r.price); }
  for(const k in low) out[k]=[...(out[k]||[]).filter(x=>x[0]!==day),[day,low[k]]].sort((x,y)=>x[0]<y[0]?-1:1).slice(-180);
  return out;
}
const readJson = async (u,none) => { let t; try{ t=await readFile(u,'utf8'); }catch(e){ if(e.code==='ENOENT') return none; throw e; } return JSON.parse(t); }; // 檔案壞掉就報錯，不要當成空的重建
const warn = m => console.log(process.env.CI?`::warning::${m}`:m);
async function main(){
  const raw = await (await get('https://farethai.com/api/cheapest.json')).json();
  const fresh = parseCheapest(raw); if(!fresh.length) throw new Error('沒有讀到日本航線');
  let monthly={}; try{ monthly=parseMonthly(await (await get('https://farethai.com/llms-full.txt')).text()); if(!Object.keys(monthly).length) warn('每月最低價解析不到，可能是格式變了，沿用上次的'); }catch(e){ warn(`每月最低價讀取失敗，沿用上次的：${e.message}`); }
  // 航線頁一次一頁慢慢讀；讀不到就沿用上次的日期清單
  for(const r of fresh){ if(!/\/flights\//.test(r.url)) continue; try{ const x=parseRoute(await (await get(r.url)).text()); if(!x.list.length) throw new Error('沒有解析到日期'); Object.assign(r,{ list:x.list, typical:x.typical }, x.monthly.length?{ monthly:x.monthly }:{}); }catch(e){ warn(`${r.o}-${r.dest} 的日期清單沿用上次的：${e.message}`); } await new Promise(k=>setTimeout(k,500)); }
  const day = okTime(raw.generated_at_taipei) ? raw.generated_at_taipei.slice(0,10) : fresh.map(r=>r.checked.slice(0,10)).sort().at(-1);
  const token=process.env.TRAVELPAYOUTS_TOKEN; if(token) fresh.push(...await moreRoutes(token,new Set(fresh.map(r=>`${r.o}-${r.city}`)),`${new Date(Date.now()+288e5).toISOString().slice(0,19)}+08:00`));
  // 兩份都算好、檢查過才寫檔
  const old = await readJson(FARES,null), routes = mergeFares(old,fresh,monthly,day), hist = mergeHistory(await readJson(HIST,{}),fresh,day);
  await writeFile(FARES, JSON.stringify({ source:'FareThai', sourceUrl:'https://farethai.com/', generated:raw.generated_at_taipei, routes },null,1)+'\n');
  await writeFile(HIST, JSON.stringify(hist)+'\n');
  if(fresh.length<routes.length) warn(`來源這次只給 ${fresh.length} 條日本航線，另外 ${routes.length-fresh.length} 條沿用舊紀錄`);
  console.log(`已更新 ${fresh.length} 條日本航線、${routes.reduce((n,r)=>n+r.list.length,0)} 組日期，查價時間 ${raw.generated_at_taipei}`);
}
// 在 GitHub Actions 上抓不到就沿用舊資料繼續部署，但會留下警告
if(process.argv[1] && import.meta.url.endsWith(encodeURI(process.argv[1].replace(/\\/g,'/').split('/').pop()))) main().catch(e=>{ warn(`票價沒有更新，沿用舊資料：${e.message}`); process.exit(process.env.CI?0:1); });
