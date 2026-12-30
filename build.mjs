// 靜態網站產生器（零相依）：src/ + data/ → dist/
import { mkdir, writeFile, readFile, cp, rm, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto'; import path from 'node:path';
import { page as layout, SITE } from './build/layout.mjs'; import { pages } from './build/pages.mjs'; import { CITIES } from './src/js/data/cities.js';
const ROOT=import.meta.dirname, OUT=path.join(ROOT,'dist');
await rm(OUT,{recursive:true,force:true}); await mkdir(OUT,{recursive:true});
const walk=async d=>(await Promise.all((await readdir(d,{withFileTypes:true})).map(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]))).flat();
const h=createHash('sha1'); for(const f of (await walk(path.join(ROOT,'src'))).sort()) h.update(await readFile(f)); const v=h.digest('hex').slice(0,8);
await cp(path.join(ROOT,'src/js'),path.join(OUT,'assets/js'),{recursive:true}); await cp(path.join(ROOT,'src/css'),path.join(OUT,'assets/css'),{recursive:true}); await cp(path.join(ROOT,'src/img'),path.join(OUT,'assets/img'),{recursive:true});
await mkdir(path.join(OUT,'data'),{recursive:true}); for(const f of ['fares.json','fare-history.json']) await cp(path.join(ROOT,'data',f),path.join(OUT,'data',f));
// 模組匯入加上版本號，避免更新後混用新舊檔
for(const f of (await walk(path.join(OUT,'assets/js')))){ const t=await readFile(f,'utf8'); await writeFile(f,t.replace(/(from\s+')(\.[^']+\.js)(')/g,`$1$2?v=${v}$3`).replaceAll('__V__',v)); }
for(const p of pages){ const dir=path.join(OUT,p.path); await mkdir(dir,{recursive:true}); await writeFile(path.join(dir,'index.html'),layout({...p,v,cities:CITIES})); }
const nf=layout({ path:'', page:'404', title:'找不到這一頁', desc:'', v, cities:CITIES, body:()=>`<section class="wrap" style="text-align:center;padding:16vh 0 8vh"><img src="./assets/img/icon-rain.webp" width="180" height="180" alt="" style="margin:auto"><h1>這裡沒有路了</h1><p class="mut">網址可能打錯，或是頁面搬家了。</p><p style="margin-top:20px"><a class="btn" href="./">回首頁</a></p></section>`}).replace('<head>',`<head><base href="${new URL(SITE.url).pathname}"><meta name="robots" content="noindex">`);
await writeFile(path.join(OUT,'404.html'),nf);
await writeFile(path.join(OUT,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map(p=>`<url><loc>${SITE.url}${p.path}</loc></url>`).join('')}</urlset>\n`);
await writeFile(path.join(OUT,'robots.txt'),`User-agent: *\nAllow: /\nSitemap: ${SITE.url}sitemap.xml\n`); await writeFile(path.join(OUT,'.nojekyll'),'');
await writeFile(path.join(OUT,'manifest.webmanifest'),JSON.stringify({ name:'旅日和｜日本旅行工具', short_name:'旅日和', lang:'zh-Hant-TW', start_url:'./', scope:'./', display:'standalone', background_color:'#FBF8F0', theme_color:'#FBF8F0', icons:[{src:'assets/img/app-192.png',sizes:'192x192',type:'image/png',purpose:'any maskable'},{src:'assets/img/app-512.png',sizes:'512x512',type:'image/png',purpose:'any maskable'}] }));
const sw=(await readFile(path.join(ROOT,'src/sw.js'),'utf8')).replaceAll('__V__',v).replace('__PAGES__',JSON.stringify([ // 離線要用到的全部：工具頁、程式、樣式、圖示
  ...pages.filter(p=>!p.path.startsWith('city/')).map(p=>'./'+p.path), ...(await walk(path.join(OUT,'assets'))).map(f=>'./'+path.relative(OUT,f).replaceAll('\\','/')).filter(f=>/\.(js|css)$|\/(icon|hills|cloud|footer)[\w-]*\.webp$/.test(f)).map(f=>/\.(js|css)$/.test(f)?`${f}?v=${v}`:f), './data/fares.json','./data/fare-history.json' ])); await writeFile(path.join(OUT,'sw.js'),sw);
console.log(`完成 ${pages.length} 頁，版本 ${v}`);
