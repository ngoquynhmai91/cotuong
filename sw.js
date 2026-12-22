// Service worker: lưu ứng dụng để chơi khi không có mạng, và thêm header
// COOP/COEP để máy cờ (WebAssembly nhiều luồng) chạy được trên GitHub Pages.
const CACHE = 'cotuong-v23';
// Máy cờ Pikafish (nặng ~50 MB) để ở kho riêng, không bị xóa khi ứng dụng cập nhật
const ENGINE = 'cotuong-engine-1';
const FILES = ['./', 'index.html', 'app.js', 'engine.js', 'ai-worker.js', 'manifest.json', 'book.json', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
const isEngine = u => /\/pikafish\.(js|wasm|nnue)$/.test(u.pathname);

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== ENGINE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

function isolate(r) {
  if (!r || r.status === 0) return r;
  const h = new Headers(r.headers);
  h.set('Cross-Origin-Embedder-Policy', 'require-corp');
  h.set('Cross-Origin-Opener-Policy', 'same-origin');
  h.set('Cross-Origin-Resource-Policy', 'cross-origin');
  return new Response(r.body, { status: r.status, statusText: r.statusText, headers: h });
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (req.cache === 'only-if-cached' && req.mode !== 'same-origin') return;
  const url = new URL(req.url), same = url.origin === self.location.origin;
  if (same && isEngine(url)) {
    // Ưu tiên bản đã lưu: chỉ tải mạng nơ-ron một lần
    e.respondWith((async () => {
      const c = await caches.open(ENGINE);
      const hit = await c.match(req);
      if (hit) return isolate(hit);
      const r = await fetch(req);
      if (r.ok) { try { await c.put(req, r.clone()); } catch (err) {} }
      return isolate(r);
    })());
    return;
  }
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      // Trang của ứng dụng: luôn hỏi máy chủ bản mới nhất (bỏ qua bộ nhớ tạm của trình duyệt)
      const r = same ? await fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }) : await fetch(req);
      if (r.ok && (same || r.type === 'cors')) cache.put(req, r.clone());
      return isolate(r);
    } catch (err) {
      const hit = await cache.match(req, { ignoreSearch: true }) || (req.mode === 'navigate' ? await cache.match('index.html') : null);
      return hit ? isolate(hit) : Response.error();
    }
  })());
});
