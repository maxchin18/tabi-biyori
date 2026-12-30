// 一次性腳本：用 Open-Meteo 歷史資料（2016–2025）算出各城市每月平均高低溫與降雨日數，寫進 src/js/data/climate.js
import { writeFile } from 'node:fs/promises';
const C = { sapporo:[43.06,141.35], sendai:[38.27,140.87], tokyo:[35.69,139.75], kanazawa:[36.59,136.63], nagoya:[35.17,136.97], kyoto:[35.01,135.73], osaka:[34.68,135.52], hiroshima:[34.40,132.46], takamatsu:[34.32,134.05], fukuoka:[33.58,130.38], kumamoto:[32.81,130.71], okinawa:[26.21,127.69] };
const ids = Object.keys(C);
const url = `https://archive-api.open-meteo.com/v1/archive?latitude=${ids.map(i=>C[i][0])}&longitude=${ids.map(i=>C[i][1])}&start_date=2016-01-01&end_date=2025-12-31&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=Asia%2FTokyo`;
const res = await fetch(url); if (!res.ok) throw new Error(res.status + ' ' + await res.text());
const all = await res.json(); const out = {};
all.forEach((d, k) => {
  const m = Array.from({ length: 12 }, () => ({ hi:0, lo:0, n:0, wet:0 }));
  d.daily.time.forEach((t, i) => { const b = m[+t.slice(5,7)-1]; if (d.daily.temperature_2m_max[i]==null) return; b.hi+=d.daily.temperature_2m_max[i]; b.lo+=d.daily.temperature_2m_min[i]; b.n++; if (d.daily.precipitation_sum[i]>=1) b.wet++; });
  out[ids[k]] = m.map(b => [Math.round(b.hi/b.n), Math.round(b.lo/b.n), Math.round(b.wet/10)]);
});
await writeFile(new URL('../src/js/data/climate.js', import.meta.url), `// 由 scripts/fetch-climate.mjs 產生：Open-Meteo 歷史天氣 2016–2025 平均\n// 每月 [平均最高溫, 平均最低溫, 降雨 1mm 以上天數]\nexport const CLIMATE = ${JSON.stringify(out,null,1).replace(/\n\s+(-?\d)/g,'$1').replace(/(\d)\n\s+\]/g,'$1]')};\n`);
console.log(JSON.stringify(out));
