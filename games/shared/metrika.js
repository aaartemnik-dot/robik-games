/* Яндекс Метрика для всего сайта «Игры Робика».
   Впиши номер счётчика в ID (только цифры). Пока ID = 0, счётчик выключен.
   На localhost не считает, чтобы тесты не портили статистику. */
(function () {
  "use strict";
  // счётчик «онлайн / просмотры» без регистрации
  try { var me0 = document.currentScript && document.currentScript.src; if (me0) { var ls = document.createElement("script"); ls.src = new URL("live.js?v=1", me0).href; document.head.appendChild(ls); var as = document.createElement("script"); as.src = new URL("ach.js?v=6", me0).href; document.head.appendChild(as); var st = document.createElement("script"); st.src = new URL("stats.js?v=1", me0).href; document.head.appendChild(st); } } catch (e) {}
  // robik-net-loader: счётчик «онлайн / сегодня / всего» (Firebase) работает на всех страницах
  try {
    var base = document.currentScript && document.currentScript.src;
    if (base && !window.RobikNet) {
      var add = function (u, cb) { var s = document.createElement("script"); s.src = new URL(u, base).href; s.onload = cb || null; document.head.appendChild(s); };
      window.addEventListener("load", function () { if (window.RobikNet) return; add("../../online/firebase-config.js", function () { add("../../online/net.js?v=8"); }); });
    }
  } catch (e) {}
  // Офлайн-режим: сохраняет игры, чтобы они открывались без интернета
  try {
    if ("serviceWorker" in navigator && location.protocol !== "file:" && (location.hostname !== "localhost" || /[?&]sw=1/.test(location.search))) {
      var me = document.currentScript && document.currentScript.src;
      var swUrl = me ? new URL("../../sw.js", me).href : "sw.js";
      window.addEventListener("load", function () { navigator.serviceWorker.register(swUrl).catch(function () {}); });
    }
  } catch (e) {}
  var ID = 114821639;
  if (!ID || /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;
  (function (m, e, t, r, i, k, a) {
    m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); };
    m[i].l = 1 * new Date();
    for (var j = 0; j < document.scripts.length; j++) if (document.scripts[j].src === r) return;
    k = e.createElement(t); a = e.getElementsByTagName(t)[0]; k.async = 1; k.src = r; a.parentNode.insertBefore(k, a);
  })(window, document, "script", "https://mc.yandex.ru/metrika/tag.js", "ym");
  window.ym(ID, "init", { clickmap: true, trackLinks: true, accurateTrackBounce: true });
  // Карточка «Сайт сегодня» (на главной): три подписанных числа из Метрики.
  // Числа рисует Яндекс картинкой (обновляются раз в несколько минут), подписи и оформление — наши.
  function informer() {
    var SHOW_CARD = false; // карточка «Сайт сегодня» скрыта, пока информер Яндекса отдаёт нули; вернуть — true
    var box = document.getElementById("ymInformer"); if (!box || !SHOW_CARD) return;
    var BG = "1A2130FF", img = function (m) { return '<img src="https://informer.yandex.ru/informer/' + ID + '/1_0_' + BG + '_' + BG + '_1_' + m + '?t=' + Math.floor(Date.now() / 300000) + '" data-m="' + m + '" alt="" width="80" height="15">'; };
    var rows = [
      ["👁️", "Просмотры", "pageviews", "Сколько раз сегодня открывали страницы сайта (каждое открытие считается)"],
      ["🚪", "Визиты", "visits", "Сколько раз сегодня заходили на сайт (несколько страниц за один заход — это один визит)"],
      ["🧑", "Посетители", "uniques", "Сколько разных людей сегодня было на сайте"]
    ];
    if (!document.getElementById("ymCss")) {
      var st = document.createElement("style"); st.id = "ymCss";
      st.textContent = ".ymc{display:inline-flex;flex-direction:column;gap:6px;padding:12px 14px 10px;border-radius:16px;background:linear-gradient(160deg,#1A2130,#141A26);border:1px solid #2A3550;box-shadow:0 8px 24px #0005;min-width:230px;color:#E8EEF7;font-size:13px}" +
        ".ymc h4{margin:0 0 2px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#8FA3C0;display:flex;align-items:center;gap:6px}" +
        ".ymc h4 i{width:8px;height:8px;border-radius:50%;background:#4ADE80;box-shadow:0 0 8px #4ADE80;animation:ymp 1.6s ease-in-out infinite}@keyframes ymp{50%{opacity:.35}}" +
        ".ymc .r{display:flex;align-items:center;gap:8px;padding:5px 8px;border-radius:10px;background:#ffffff08;cursor:help}" +
        ".ymc .r b{font-weight:600;flex:1}.ymc .r img{width:96px;height:18px;margin-left:-20px;margin-right:-13px;clip-path:inset(0 13px 0 20px)}" +
        ".ymc small{color:#6F819E;font-size:11px}a.ymc,a.ymc *{text-decoration:none!important}" +
        "a.ymc{display:grid;grid-template-columns:repeat(3,1fr);width:100%;min-width:0;box-sizing:border-box;gap:8px}.ymc h4,.ymc small{grid-column:1/-1}@media(max-width:680px){a.ymc{gap:6px;padding:10px}}.ymc .r{flex-direction:column;align-items:center;gap:2px;padding:8px 4px;text-align:center}.ymc .r b{font-size:12px;flex:none}.ymc .r>span{font-size:18px}";
      document.head.appendChild(st);
    }
    box.innerHTML = '<a class="ymc" href="https://metrika.yandex.ru/stat/?id=' + ID + '&amp;from=informer" target="_blank" rel="nofollow noopener" title="Статистика Яндекс Метрики">' +
      '<h4><i></i>Сайт сегодня</h4>' +
      rows.map(function (r) { return '<span class="r" title="' + r[3] + '"><span>' + r[0] + '</span><b>' + r[1] + '</b>' + img(r[2]) + '</span>'; }).join('') +
      '<small>По данным Яндекс Метрики, обновляется раз в несколько минут</small></a>';
    box.hidden = false;
    setInterval(function () { box.querySelectorAll("img[data-m]").forEach(function (im) { im.src = im.src.replace(/\?t=\d+/,"?t=" + Math.floor(Date.now() / 300000)); }); }, 300000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", informer); else informer();
})();
