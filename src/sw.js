// 先連網、連不上才用快取：上網時永遠是新的，在日本沒訊號時小卡和清單還打得開
const C='tabi-__V__'; const PAGES=__PAGES__;
self.addEventListener('install',e=>{ e.waitUntil(caches.open(C).then(c=>Promise.allSettled(PAGES.map(p=>c.add(new Request(p,{cache:'reload'}))))).then(()=>self.skipWaiting())); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('tabi-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch',e=>{ const r=e.request, u=new URL(r.url); if(r.method!=='GET') return; const mine=u.origin===location.origin, font=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname); if(!mine&&!font) return;
  const img=mine&&/\/assets\/img\//.test(u.pathname);
  if(img||font){ e.respondWith(caches.match(r).then(m=>m||fetch(r).then(x=>{ if(x.ok||x.type==='opaque'){ const y=x.clone(); caches.open(C).then(c=>c.put(r,y)); } return x; }))); return; }
  e.respondWith(fetch(r).then(x=>{ if(x.ok){ const y=x.clone(); caches.open(C).then(c=>c.put(r,y)); } return x; }).catch(()=>caches.match(r,{ignoreSearch:r.mode==='navigate'}).then(m=>m||(r.mode==='navigate'?caches.match('./'):Response.error())))); });
