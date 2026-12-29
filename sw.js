// Lets the app open without signal. Network first, so updates still arrive. Supabase data is never cached here.
const CACHE = 'pets-shell-v2';
const HOSTS = [self.location.host, 'cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com'];
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(['./', 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0'])).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const req = e.request;
  if(req.method !== 'GET' || !HOSTS.includes(new URL(req.url).host)) return;
  const net = fetch(req).then(res => {
    if(res.ok || res.type === 'opaque'){ const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(req, copy))); }
    return res;
  });
  const slow = new Promise((_, no) => setTimeout(no, 4000));
  e.respondWith(Promise.race([net, slow]).catch(() => caches.match(req, {ignoreSearch: req.mode === 'navigate'}).then(hit => hit || (req.mode === 'navigate' ? caches.match('./') : null) || net)));
});
