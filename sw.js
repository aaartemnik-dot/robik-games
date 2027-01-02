/* Офлайн-режим «Игр Робика» (service worker). Файл sw.js собирается командой: node build-sw.js
   • При первом заходе с интернетом сохраняет все игры (~15 МБ) — дальше они работают без сети.
   • Страницы: сначала сеть (чтобы видеть обновления), без сети — из сохранённого.
   • Остальные файлы: сразу из сохранённого, а в фоне тихо обновляются.
   • Ролики, трейлеры и скачиваемые архивы не сохраняются (слишком тяжёлые). */
const VERSION = "20270102190257";
const CACHE = "robik-" + VERSION, RUNTIME = "robik-runtime";
const FILES = ["./","./data.js","./games/bob/index.html","./games/bob/real2.js","./games/bob/tutor.js","./games/crash-lab/en.js","./games/crash-lab/index.html","./games/crash-lab/vo/vo-cop.mp3","./games/crash-lab/vo/vo-f.mp3","./games/crash-lab/vo/vo-m.mp3","./games/crash-lab/vo/vo-rb.mp3","./games/crash-lab/vo/vo.json","./games/day-city/index.html","./games/day-city/online.js","./games/day-city/tutor.js","./games/my-city/fx.js","./games/my-city/index.html","./games/my-city/social.js","./games/my-city/tutor.js","./games/shared/ach.js","./games/shared/gamebar.js","./games/shared/live.js","./games/shared/metrika.js","./games/shared/robik-tutor.js","./games/shared/stats.js","./games/tribe-kingdom/index.html","./games/tribe-kingdom/perf.js","./games/tribe-kingdom/sounds/audio_081d433f2c.mp3","./games/tribe-kingdom/sounds/audio_10ddeb7ad2.mp3","./games/tribe-kingdom/sounds/audio_20380430ce.mp3","./games/tribe-kingdom/sounds/audio_2be1ba7aab.mp3","./games/tribe-kingdom/sounds/audio_38e6036f59.mp3","./games/tribe-kingdom/sounds/audio_3a1aaae9d9.mp3","./games/tribe-kingdom/sounds/audio_3e677c0061.mp3","./games/tribe-kingdom/sounds/audio_496a636c97.mp3","./games/tribe-kingdom/sounds/audio_717b40d542.mp3","./games/tribe-kingdom/sounds/audio_7fe0e59154.mp3","./games/tribe-kingdom/sounds/audio_8924b7199d.mp3","./games/tribe-kingdom/sounds/audio_a52809855b.mp3","./games/tribe-kingdom/sounds/audio_b5f1b52a8a.mp3","./games/tribe-kingdom/sounds/audio_eb04cb5dec.mp3","./games/tribe-kingdom/sounds/fanfare_0da8e7bec0.mp3","./games/tribe-kingdom/sounds/sword_377010d654.mp3","./games/tribe-kingdom/tutor.js","./games/war-of-island/index.html","./games/war-of-island/tutor.js","./games/warsim/index.html","./index.html","./manifest.webmanifest","./media/bob/cover-1.jpg","./media/bob/cover-2.jpg","./media/bob/cover-3.jpg","./media/crash-lab/cover-1.jpg","./media/day-city/cover-1.jpg","./media/day-city/cover-2.jpg","./media/day-city/cover-3.jpg","./media/icons/app-192.png","./media/icons/app-512-maskable.png","./media/icons/app-512.png","./media/icons/max.png","./media/icons/robik.png","./media/my-city/cover-1.jpg","./media/my-city/cover-2.jpg","./media/my-city/cover-3.jpg","./media/tribe-kingdom/cover-1.jpg","./media/tribe-kingdom/cover-2.jpg","./media/tribe-kingdom/cover-3.jpg","./media/videos/robik-ai.jpg","./media/videos/robik-serost.jpg","./media/videos/robik-games.jpg","./media/videos/doctor-robik.jpg","./media/videos/robik-letsplay.jpg","./media/videos/robik-promo.jpg","./media/war-of-island/cover-1.jpg","./media/war-of-island/cover-2.jpg","./media/war-of-island/cover-3.jpg","./media/warsim/cover-1.jpg","./online/firebase-config.js","./online/net.js","./robik-px.js","./robik.js","./vendor/lenis-1.1.13/lenis.min.js","./vendor/mp4-muxer-5.2.1/mp4-muxer.js","./vendor/peerjs-1.5.4/peerjs.min.js","./vendor/three-0.187.0/build/three.core.js","./vendor/three-0.187.0/build/three.module.min.js","./vendor/three-0.187.0/examples/jsm/libs/draco/gltf/draco_decoder.js","./vendor/three-0.187.0/examples/jsm/libs/draco/gltf/draco_decoder.wasm","./vendor/three-0.187.0/examples/jsm/libs/draco/gltf/draco_wasm_wrapper.js","./vendor/three-0.187.0/examples/jsm/loaders/DRACOLoader.js","./vendor/three-0.187.0/examples/jsm/loaders/GLTFLoader.js","./vendor/three-0.187.0/examples/jsm/postprocessing/EffectComposer.js","./vendor/three-0.187.0/examples/jsm/postprocessing/MaskPass.js","./vendor/three-0.187.0/examples/jsm/postprocessing/OutputPass.js","./vendor/three-0.187.0/examples/jsm/postprocessing/Pass.js","./vendor/three-0.187.0/examples/jsm/postprocessing/RenderPass.js","./vendor/three-0.187.0/examples/jsm/postprocessing/ShaderPass.js","./vendor/three-0.187.0/examples/jsm/postprocessing/UnrealBloomPass.js","./vendor/three-0.187.0/examples/jsm/shaders/CopyShader.js","./vendor/three-0.187.0/examples/jsm/shaders/LuminosityHighPassShader.js","./vendor/three-0.187.0/examples/jsm/shaders/OutputShader.js","./vendor/three-0.187.0/examples/jsm/utils/BufferGeometryUtils.js","./vendor/three-0.187.0/examples/jsm/utils/SkeletonUtils.js","./vendor/three-r128/three.min.js","./games/physic-simulator-2/index.html","./games/physic-simulator-2/play.html","./media/physic-simulator-2/cover-1.jpg","./media/physic-simulator-2/kaze.jpg","./media/physic-simulator-2/1.jpg","./media/physic-simulator-2/2.jpg","./media/physic-simulator-2/3.jpg","./media/physic-simulator-2/4.jpg"];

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
