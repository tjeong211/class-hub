/* Offline helper (service worker).
   Pages and files of this site that a student has opened once are kept on the iPad.
   Every time, the newest copy is tried first; if the internet is slow (over 4 seconds) or off,
   the kept copy opens instead. Google Drive, YouTube and Canvas are NOT kept: they still need internet. */
const CACHE = 'class-hub-v1';
const WAIT_MS = 4000;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
 caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
));

/* keep only the newest copy of a file: "app.js?v=abc1234" replaces "app.js?v=old" */
async function keep(req, res){
 const c = await caches.open(CACHE), u = new URL(req.url);
 for(const old of await c.keys()){
  const o = new URL(old.url);
  if(o.pathname === u.pathname && o.search !== u.search) await c.delete(old);
 }
 await c.put(req, res);
}

self.addEventListener('fetch', e => {
 const req = e.request, u = new URL(req.url);
 if(req.method !== 'GET' || u.origin !== location.origin) return;   /* Drive, YouTube, Canvas: untouched */
 e.respondWith((async () => {
  const net = fetch(req).then(res => { if(res.ok) e.waitUntil(keep(req, res.clone())); return res; });
  const kept = await caches.match(req, {ignoreSearch: req.mode === 'navigate'});
  if(!kept) return net;
  const slow = new Promise(r => setTimeout(() => r(kept), WAIT_MS));
  return Promise.race([net.catch(() => kept), slow]);
 })());
});
