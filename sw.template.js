/* Офлайн-режим «Игр Робика» (service worker). Файл sw.js собирается командой: node build-sw.js
   • При первом заходе с интернетом сохраняет все игры (~15 МБ) — дальше они работают без сети.
   • Страницы: сначала сеть (чтобы видеть обновления), без сети — из сохранённого.
   • Остальные файлы: сразу из сохранённого, а в фоне тихо обновляются.
   • Ролики, трейлеры и скачиваемые архивы не сохраняются (слишком тяжёлые). */
const VERSION = "__VERSION__";
const CACHE = "robik-" + VERSION, RUNTIME = "robik-runtime";
const FILES = __FILES__;

self.addEventListener("install", e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    // по одному файлу, чтобы одна ошибка не сорвала всё сохранение
    let ok = 0;
    for (let i = 0; i < FILES.length; i += 8) {
      await Promise.all(FILES.slice(i, i + 8).map(u => c.add(new Request(u, { cache: "reload" })).then(() => ok++).catch(() => {})));
    }
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith("robik-") && k !== CACHE && k !== RUNTIME) await caches.delete(k);
    await self.clients.claim();
    const cl = await self.clients.matchAll({ includeUncontrolled: true });
    cl.forEach(c => c.postMessage({ type: "offline-ready", version: VERSION }));
  })());
});

const skip = url => /\.(mp4|zip|exe)$/i.test(url.pathname) || /\/(media\/videos|downloads|tools)\//.test(url.pathname) || url.pathname.endsWith("/trailer.mp4");
async function fromCache(req) {
  // Страницу выбора нельзя подменять старой игрой из общего кэша.
  const address = new URL(req.url);
  if (/\/games\/physic-simulator-2\/(?:index\.html|play\.html)?$/.test(address.pathname)) {
    if (address.pathname.endsWith("/")) address.pathname += "index.html";
    const freshPS2 = await caches.match(address.href, { cacheName: CACHE, ignoreSearch: true });
    if (freshPS2) return freshPS2;
  }
  return (await caches.match(req)) || (await caches.match(req, { ignoreSearch: true }));
}
async function put(cacheName, req, res) {
  if (!res || (!res.ok && res.type !== "opaque")) return;
  try { const c = await caches.open(cacheName); await c.put(req, res); } catch (e) { }
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // шрифты Google — сохраняем, чтобы офлайн текст выглядел так же
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith((async () => { const hit = await caches.match(req); const net = fetch(req).then(r => { put(RUNTIME, req, r.clone()); return r; }).catch(() => hit); return hit || net; })());
    return;
  }
  if (url.origin !== location.origin || skip(url) || req.headers.has("range")) return;
  const isPage = req.mode === "navigate" || (req.headers.get("accept") || "").includes("text/html");
  if (isPage) {
    // страницы: сеть (до 4 секунд), иначе сохранённая копия
    e.respondWith((async () => {
      try {
        const net = await Promise.race([fetch(req), new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 4000))]);
        if (net && net.ok) { put(RUNTIME, req, net.clone()); return net; }
        throw new Error("bad");
      } catch (err) {
        return (await fromCache(req)) || (await caches.match("./index.html")) || Response.error();
      }
    })());
    return;
  }
  // остальное: из сохранённого сразу, в фоне — свежая версия.
  // Если у файла новая метка версии (?v=…), которой ещё нет в кэше, — сначала сеть, иначе пользователь увидит старый файл.
  e.respondWith((async () => {
    const exact = await caches.match(req);
    if (!exact && url.search) {
      try { const r = await fetch(req); if (r && r.ok) { put(CACHE, req, r.clone()); return r; } } catch (err) { }
      return (await caches.match(req, { ignoreSearch: true })) || Response.error();
    }
    const hit = exact || await fromCache(req);
    const net = fetch(req).then(r => { put(hit ? CACHE : RUNTIME, req, r.clone()); return r; }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    return (await net) || Response.error();
  })());
});
