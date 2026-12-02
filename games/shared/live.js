/* Счётчик сайта без регистрации:
   • «онлайн сейчас» — каждая открытая страница (сайт или приложение) раз в 45 с шлёт короткий сигнал
     со случайным номером в публичный канал ntfy.sh; главная считает разные номера за последние ~1,5 мин.
     Никаких имён, почты и других данных не передаётся.
   • «просмотры сегодня / всего» — бесплатный счётчик hits.sh (картинка считает каждый показ страницы). */
(function () {
  "use strict";
  if (window.RobikLive) return;
  var dev = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !/[?&]live=1\b/.test(location.search);
  var TOPIC = "robik-games-live-k7p2v9", URL_ = "https://ntfy.sh/" + TOPIC;
  var HIT = "https://hits.sh/aaartemnik-dot.github.io/robik-games.svg?view=today-total&style=flat-square&label=%D1%81%D0%B5%D0%B3%D0%BE%D0%B4%D0%BD%D1%8F%20%2F%20%D0%B2%D1%81%D0%B5%D0%B3%D0%BE&color=4ade80&labelColor=1a2130";
  var ss = { get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} } };
  var id = ss.get("robik-sid"); if (!id) { id = Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); ss.set("robik-sid", id); }
  var app = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || /[?&]source=app\b/.test(location.search) || ss.get("robik-app") === "1";
  if (app) ss.set("robik-app", "1");

  function send(bye) {
    if (dev) return;
    var body = JSON.stringify({ i: id, a: app ? 1 : 0, b: bye ? 1 : 0 });
    try {
      if (bye && navigator.sendBeacon) { navigator.sendBeacon(URL_, body); return; }
      fetch(URL_, { method: "POST", body: body, keepalive: true, mode: "cors" }).catch(function () {});
    } catch (e) {}
  }
  send(); var tm = setInterval(send, 45000);
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { send(true); clearInterval(tm); }
    else { send(); clearInterval(tm); tm = setInterval(send, 45000); }
  });
  addEventListener("pagehide", function () { send(true); });

  // просмотр страницы для «сегодня / всего»: на главной его считает сама видимая картинка, на остальных — невидимая
  function countView() { if (dev || document.getElementById("ymInformer")) return; var im = new Image(); im.src = HIT; }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", countView); else countView();

  window.RobikLive = {
    id: id, app: app, badge: dev ? HIT.replace("robik-games.svg", "robik-games-dev.svg") : HIT,
    watch: function (cb) {
      var seen = {}, emit = function () {
        var now = Date.now(), n = 0, a = 0;
        for (var k in seen) { if (now - seen[k].t > 100000) delete seen[k]; else { n++; if (seen[k].a) a++; } }
        if (!seen[id]) { n++; if (app) a++; } // сам смотрящий тоже онлайн
        cb({ online: n, app: a });
      };
      if (typeof EventSource === "undefined") { emit(); return function () {}; }
      var es = new EventSource(URL_ + "/sse?since=2m");
      es.onmessage = function (e) {
        try {
          var ev = JSON.parse(e.data); if (ev.event !== "message") return;
          var m = JSON.parse(ev.message); if (!m || !m.i) return;
          if (m.b) delete seen[m.i]; else seen[m.i] = { t: Math.min(Date.now(), ev.time * 1000), a: !!m.a };
          emit();
        } catch (x) {}
      };
      var t = setInterval(emit, 15000); emit();
      return function () { es.close(); clearInterval(t); };
    }
  };
})();
