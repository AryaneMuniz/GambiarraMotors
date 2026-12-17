// Porteiro do jogo: sempre confere com o servidor se o arquivo mudou (revalida),
// assim toda atualização aparece sem precisar limpar o cache do navegador.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return; // fontes e CDN seguem o normal
  e.respondWith(fetch(req, { cache: 'no-cache' }).catch(() => fetch(req)));
});
