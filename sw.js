// Guarda a tela do app para abrir sem internet. Os vídeos sempre vêm da internet.
const CACHE = 'player-seguro-v10';
const ARQUIVOS = ['./', './index.html', './ajuda.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      // Apaga só caches antigos deste app. O domínio é o mesmo do portfólio.
      .then((nomes) => Promise.all(nomes.filter((n) => n.startsWith('player-seguro-') && n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  // Sempre busca a versão mais nova (sem o cache de 10 minutos do GitHub).
  // Sem internet, usa a cópia guardada.
  e.respondWith(
    fetch(e.request.url, { cache: 'no-store', credentials: 'same-origin' })
      .then((r) => {
        if (r.ok) { const copia = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copia)); }
        return r;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('./index.html')))
  );
});
