// Porteiro do jogo: sempre pede ao servidor a versão mais nova de cada arquivo (sem usar o que o navegador guardou),
// assim toda atualização aparece sem precisar de Ctrl+Shift+R. Sem internet, usa o que tiver guardado.
// v2: a página principal (navegação) também passa a vir sempre nova (antes ela caía no cache por um erro).
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return; // fontes e CDN seguem o normal
  // um pedido novo, só com o endereço: dá pra pedir "sem cache" até pra página principal
  const nav = req.mode === 'navigate'; // na página principal, redirecionamento fica com o navegador (senão ele recusa a resposta)
  const novo = new Request(req.url, { cache: 'no-cache', credentials: 'same-origin', redirect: nav ? 'manual' : 'follow', headers: nav ? undefined : req.headers });
  e.respondWith(fetch(novo).catch(() => caches.match(req).then((r) => r || fetch(req))));
});
