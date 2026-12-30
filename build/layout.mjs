export const SITE = { name:'旅日和', en:'Tabi Biyori', url:'https://maxchin18.github.io/tabi-biyori/', repo:'https://github.com/maxchin18/tabi-biyori' };
export const TOOLS = [
 ['flight','flights/','找機票','查價紀錄與請假小幫手'],['stay','stay/','選住宿區','三個問題推薦住哪一區'],['money','money/','匯率與退稅','換算、走勢、退稅試算'],['budget','budget/','算旅費','你的預算能玩到哪一級'],
 ['taxi','taxi/','叫車估價','先知道大概多少錢'],['phrases','phrases/','日文小卡','點一下，放給店員聽'],['seasons','seasons/','幾月去','天氣、祭典與人潮'],['shopping','shopping/','購物清單','記下想買的，順便加總'],
 ['draw','draw/','抽一趟旅行','還沒想好就抽籤'],['entry','entry/','出發前檢查','入境、行李、退稅新制'],
];
export const esc = s => String(s??'').replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export const img = (root,n,w,h,alt='',cls='',extra='loading="lazy"') => `<img src="${root}assets/img/${n}.webp" width="${w}" height="${h}" alt="${esc(alt)}"${cls?` class="${cls}"`:''} ${extra}>`;
const NAV = [['flights/','找機票','Flights','flights'],['#map','夢地圖','Dream map','home'],['seasons/','幾月去','Seasons','seasons'],['budget/','算旅費','Budget','budget'],['entry/','出發前','Checklist','entry']];
export function page({ path, page, title, desc, body, v, cities, og='og.jpg', head='' }){
  const depth = path.split('/').filter(Boolean).length; const root = depth ? '../'.repeat(depth) : './'; const home = page==='home';
  const url = SITE.url + path; const full = home ? `${SITE.name}｜從台灣出發的日本旅行工具` : `${title}｜${SITE.name}`;
  const href = h => h.startsWith('#') ? (home ? h : root + h) : root + h;
  return `<!doctype html>
<html lang="zh-Hant-TW"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(full)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(full)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${SITE.url}assets/img/${og}"><meta property="og:locale" content="zh_TW"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="${home?'#8CCBE4':'#FBF8F0'}"><link rel="manifest" href="${root}manifest.webmanifest"><link rel="icon" href="${root}assets/img/favicon.png" type="image/png"><link rel="apple-touch-icon" href="${root}assets/img/app-192.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Chiron+GoRound+TC:wght@400;500;700&family=Huninn&family=Zen+Maru+Gothic:wght@500;700&display=swap">
<link rel="stylesheet" href="${root}assets/css/site.css?v=${v}">${head}</head>
<body data-page="${page}" data-root="${root}" class="p-${page}">
<a class="skip" href="#main">跳到主要內容</a>
<header class="top${home?' top-home':''}"><div class="top-in">
<a class="brand" href="${root}" aria-label="旅日和首頁">${img(root,'icon-teru',240,240,'','brand-i','')}<span><b>旅日和</b><small>Tabi Biyori</small></span></a>
<nav class="nav" aria-label="主選單">${NAV.map(([h,t,e,k])=>`<a href="${href(h)}"${k===page&&!h.startsWith('#')?' aria-current="page"':''}><b>${t}</b><small>${e}</small></a>`).join('')}<button type="button" data-open="tools"><b>全部工具</b><small>All tools</small></button><a class="nav-dot" href="${root}phrases/" aria-label="日文小卡" title="日文小卡"><span lang="ja">あ</span></a></nav>
<button type="button" class="chip-trip" data-open="trip" aria-haspopup="dialog"><span data-trip-label>設定我的行程</span></button>
</div></header>
<main id="main">${body(root)}</main>
<footer class="foot"><div class="foot-art" aria-hidden="true">${img(root,'footer',2400,420)}</div><div class="foot-in"><div class="foot-a"><p class="foot-b">旅日和</p><p>「日和」是日文裡的好天氣，也是剛剛好的日子。這裡整理從台灣去日本會用到的工具，免費、不用註冊。</p></div>
<nav class="foot-n" aria-label="全部頁面">${TOOLS.map(t=>`<a href="${root}${t[1]}">${t[2]}</a>`).join('')}<a href="${root}about/">資料來源</a></nav>
<nav class="foot-n foot-c" aria-label="城市">${cities.map(c=>`<a href="${root}city/${c.id}/">${c.zh}</a>`).join('')}</nav></div>
<p class="foot-s">票價、費率和規定都會變動，出發前以航空公司、訂房網站與政府公告為準。</p></footer>
<nav class="tabs" aria-label="快速選單"><a href="${root}"${home?' aria-current="page"':''}>${img(root,'icon-teru',240,240,'','','')}<span>首頁</span></a><a href="${root}flights/"${page==='flights'?' aria-current="page"':''}>${img(root,'icon-flight',240,240,'','','')}<span>機票</span></a><a href="${root}phrases/"${page==='phrases'?' aria-current="page"':''}>${img(root,'icon-phrases',240,240,'','','')}<span>日文</span></a><a href="${root}entry/"${page==='entry'?' aria-current="page"':''}>${img(root,'icon-entry',240,240,'','','')}<span>檢查</span></a><button type="button" data-open="tools">${img(root,'icon-all',240,240,'','','')}<span>全部</span></button></nav>
<dialog class="dlg dlg-tools" id="dlg-tools" aria-labelledby="dt-h"><div class="dlg-h"><h2 id="dt-h">全部工具</h2><button type="button" class="x" data-close aria-label="關閉">×</button></div><div class="tool-list">${TOOLS.map(t=>`<a href="${root}${t[1]}">${img(root,'icon-'+t[0],240,240)}<span><b>${t[2]}</b><small>${t[3]}</small></span></a>`).join('')}</div></dialog>
<dialog class="dlg dlg-trip" id="dlg-trip" aria-labelledby="dr-h"><form method="dialog" id="trip-form" novalidate><div class="dlg-h"><h2 id="dr-h">我的行程</h2><button type="button" class="x" data-close aria-label="關閉">×</button></div><p class="dlg-p">設定一次，機票、住宿、匯率、預算都會跟著用。只存在你這台裝置。</p>
<fieldset class="city-pick"><legend>想去哪裡</legend>${cities.map(c=>`<label><input type="radio" name="city" value="${c.id}"><span>${img(root,'city-'+c.id,560,460)}<b>${c.zh}</b></span></label>`).join('')}</fieldset>
<div class="f-row"><label class="f">從哪裡出發<select name="origin"></select></label>${who}</div><div class="f-row" data-kids hidden></div>
<div class="f-row"><label class="f">出發<input type="date" name="dep" required></label><label class="f">回來<input type="date" name="ret" required></label></div>
<p class="trip-sum" data-trip-sum aria-live="polite"></p><p class="err" data-trip-err role="alert"></p>
<div class="dlg-f"><button type="submit" class="btn">存好了</button><button type="button" class="btn ghost" data-share-trip>分享行程連結</button></div></form></dialog>
<div class="toast" role="status" aria-live="polite"></div>
<noscript><p class="nojs">互動工具需要開啟 JavaScript；城市介紹、日文小卡和檢查清單不開也能看。</p></noscript>
<script type="module" src="${root}assets/js/app.js?v=${v}"></script></body></html>`;
}
export const who = `<label class="f">大人<select name="people">${[1,2,3,4,5,6,7,8].map(n=>`<option value="${n}">${n} 位</option>`).join('')}</select></label><label class="f">小孩（17 歲以下）<select name="kidn">${[0,1,2,3,4].map(n=>`<option value="${n}">${n?n+' 位':'沒有'}</option>`).join('')}</select></label>`;
export const head = (root,icon,h,p) => `<section class="ph"><div class="ph-art" aria-hidden="true">${img(root,'cloud',360,150,'','ph-c1','')}${img(root,'cloud',360,150,'','ph-c2','')}</div><div class="wrap ph-in">${img(root,icon,icon.startsWith('city')?560:240,icon.startsWith('city')?460:240,'','ph-i','')}<div><h1>${h}</h1><p>${p}</p></div></div><div class="ph-hill" aria-hidden="true">${img(root,'hills-page',2000,290,'','','')}</div></section>`;
