// Service worker: sempre tenta a versão mais nova (rede primeiro); usa o cache só se estiver sem internet.
// Não mexe em nada do Supabase (outro domínio), então login e dados nunca ficam em cache.
const CACHE = 'gastos-v5';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).catch(() => {})) });
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(r, {cache: 'no-cache'}).then(res => {
    if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)) }
    return res;
  }).catch(() => caches.match(r).then(m => m || caches.match('./index.html'))));
});
