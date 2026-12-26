// Keeps the whole game on the device, so it opens and plays with no internet
const V='isamu-202612261142',FILES=['./', 'core.js?v=202612261142', 'levels.js?v=202612261142', 'art.js?v=202612261142', 'growth.js?v=202612261142', 'hero.js?v=202612261142', 'audio.js?v=202612261142', 'bosses.js?v=202612261142', 'touch.js?v=202612261142', 'foes.js?v=202612261142', 'tower.js?v=202612261142', 'story.js?v=202612261142', 'main.js?v=202612261142', 'fonts/potta.woff2', 'fonts/zen500.woff2', 'fonts/zen700.woff2', 'fonts/zen900.woff2', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('isamu-')&&n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  if(r.mode==='navigate'){e.respondWith(Promise.race([fetch(r),new Promise((_,no)=>setTimeout(no,3500))]).catch(()=>caches.match('./')).then(a=>a||fetch(r)));return}
  e.respondWith(caches.match(r).then(a=>a||fetch(r)))});
