// 每天抓一次票價紀錄 → data/fares.json，並累積 data/fare-history.json
// 來源：FareThai 公開資料接口（https://farethai.com/llms.txt：引用需附查價時間並連結航線頁）
import { readFile, writeFile } from 'node:fs/promises';
import { AIRPORT_CITY, ORIGINS } from '../src/js/data/cities.js';
const root = new URL('../', import.meta.url);
const get = async u => { const r = await fetch(u, { headers:{ 'User-Agent':'fare-sync/1.0 (daily)' }, signal:AbortSignal.timeout(20000) }); if(!r.ok) throw new Error(`${u} → ${r.status}`); return r; };
const okDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s||'');
export function parseCheapest(d){
  return (d.routes||[]).filter(r => ORIGINS[r.origin] && AIRPORT_CITY[r.destination]).map(r => ({
    o:r.origin, city:AIRPORT_CITY[r.destination], dest:r.destination, price:+r.cheapest_roundtrip_twd, dep:r.departure_date, ret:r.return_date,
    airline:String(r.airline_name||'').slice(0,40), lcc:/low_cost/.test(r.airline_type||''), stops:+r.stops||0, checked:r.checked_at_taipei,
    url:/^https:\/\/farethai\.com\//.test(r.url||'') ? r.url : 'https://farethai.com/' }))
    .filter(r => r.price>500 && r.price<200000 && okDate(r.dep) && okDate(r.ret) && r.ret>=r.dep && r.checked);
}
export function parseMonthly(txt){ // 「- 台北飛東京（https://farethai.com/flights/tpe-nrt/）：2027 年 1 月 NT$ 13,173 起、…」
  const out={}; for(const line of txt.split('\n')){ const m=line.match(/farethai\.com\/flights\/([a-z]{3})-([a-z]{3})\/）：(.+)$/); if(!m) continue;
    const list=[...m[3].matchAll(/(\d{4}) 年 (\d{1,2}) 月 NT\$ ?([\d,]+)/g)].map(x=>({ m:`${x[1]}-${x[2].padStart(2,'0')}`, p:+x[3].replace(/,/g,'') })); if(list.length) out[`${m[1]}-${m[2]}`.toUpperCase()]=list; }
  return out;
}
async function main(){
  const raw = await (await get('https://farethai.com/api/cheapest.json')).json();
  const routes = parseCheapest(raw); if(!routes.length) throw new Error('沒有讀到日本航線，保留舊資料');
  let monthly={}; try{ monthly=parseMonthly(await (await get('https://farethai.com/llms-full.txt')).text()); }catch(e){ console.warn('每月最低價讀取失敗：', e.message); }
  for(const r of routes) r.monthly = monthly[`${r.o}-${r.dest}`]||[];
  const out={ source:'FareThai', sourceUrl:'https://farethai.com/', generated:raw.generated_at_taipei, routes };
  await writeFile(new URL('data/fares.json',root), JSON.stringify(out,null,1)+'\n');
  let hist={}; try{ hist=JSON.parse(await readFile(new URL('data/fare-history.json',root),'utf8')); }catch{}
  const day=String(raw.generated_at_taipei||new Date().toISOString()).slice(0,10);
  for(const r of routes){ const k=`${r.o}-${r.city}`; const a=(hist[k]||[]).filter(x=>x[0]!==day); a.push([day,r.price]); hist[k]=a.sort((x,y)=>x[0]<y[0]?-1:1).slice(-180); }
  await writeFile(new URL('data/fare-history.json',root), JSON.stringify(hist)+'\n');
  console.log(`已更新 ${routes.length} 條日本航線，查價時間 ${raw.generated_at_taipei}`);
}
if(process.argv[1] && import.meta.url.endsWith(encodeURI(process.argv[1].replace(/\\/g,'/').split('/').pop()))) main().catch(e=>{ console.error('票價更新失敗：',e.message); process.exit(process.env.CI?0:1); });
