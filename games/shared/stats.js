/* Подробная статистика «Игр Робика» — без регистрации и без личных данных.
   Каждое событие = +1 к общему счётчику на abacus.jasoncameron.dev (как «у скольких игроков достижение»)
   и цель в Яндекс Метрике. Смотреть: stats.html.
   Что считаем:
     • посетители за день (один раз в день с устройства) и новые устройства;
     • запуски игр за день и всего, сколько разных устройств играли в каждую игру, минуты игры;
     • телефон / компьютер / приложение, откуда пришли (TikTok, Telegram, MAX, поиск…);
     • Day City: какая графика и сколько FPS на самом деле; нажатия «С другом» / «Случайный соперник».
   На localhost ничего не шлёт (для проверки — ?stats=1). */
(function () {
  "use strict";
  if (window.RobikStats) return;
  var NS = "robikgames-k7p2", API = "https://abacus.jasoncameron.dev", YM = 114821639;
  var dev = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !/[?&]stats=1\b/.test(location.search);
  var LK = "robik-stats", st; try { st = JSON.parse(localStorage.getItem(LK)) || {}; } catch (e) { st = {}; }
  var save = function () { try { localStorage.setItem(LK, JSON.stringify(st)); } catch (e) {} };
  var ss = { get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} } };
  var day = function (d) { d = d || new Date(); return "" + d.getFullYear() + ("0" + (d.getMonth() + 1)).slice(-2) + ("0" + d.getDate()).slice(-2); };

  // очередь: не больше ~2 запросов в секунду (у сервиса лимит)
  var q = [], busy = false;
  function pump() {
    if (busy || !q.length) return; busy = true;
    var k = q.shift();
    fetch(API + "/hit/" + NS + "/" + k, { cache: "no-store", keepalive: true }).catch(function () {}).then(function () { setTimeout(function () { busy = false; pump(); }, 450); });
  }
  function hit(key) { if (dev) return; q.push(key); pump(); }
  // один раз: навсегда / за день / за сессию
  function once(key, scope) {
    var mark = scope === "day" ? day() : scope === "session" ? "s" : "1";
    if (scope === "session") { if (ss.get("rs-" + key)) return false; ss.set("rs-" + key, 1); }
    else { st.o = st.o || {}; if (st.o[key] === mark) return false; st.o[key] = mark; save(); }
    hit(key); return true;
  }
  function goal(name, params) { if (dev) return; try { window.ym && window.ym(YM, "reachGoal", name, params || {}); } catch (e) {} }

  // кто и откуда
  var app = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || /[?&]source=app\b/.test(location.search) || ss.get("robik-app") === "1";
  var phone = (window.matchMedia && matchMedia("(pointer:coarse)").matches) || Math.min(screen.width, screen.height) < 600;
  var devKind = app ? "app" : phone ? "phone" : "pc";
  var m = location.pathname.match(/\/games\/([a-z0-9-]+)\//), game = m ? m[1] : null;

  function boot() {
    if (once("dev-" + devKind, "forever")) once("u-total", "forever");
    if (!st.first) { st.first = day(); save(); once("d-" + day() + "-n", "day"); }
    once("d-" + day() + "-v", "day");
    // источник визита (только на первой странице сессии)
    if (!ss.get("rs-ref")) {
      ss.set("rs-ref", 1);
      var r = (document.referrer || "").toLowerCase(), src = /[?&]source=app\b/.test(location.search) ? "app" : "";
      if (!src) src = !r || r.indexOf(location.hostname) >= 0 ? "direct" : /tiktok/.test(r) ? "tiktok" : /t\.me|telegram/.test(r) ? "tg" : /max\.ru|oneme/.test(r) ? "max" : /yandex|ya\.ru/.test(r) ? "yandex" : /google/.test(r) ? "google" : /vk\.com|vk\.ru/.test(r) ? "vk" : "other";
      hit("ref-" + src);
    }
    if (!game) return;
    // игра: запуск (раз за сессию), разные игроки, запуски за день, минуты
    if (once("g-" + game + "-open", "session")) { hit("d-" + day() + "-p"); goal("game_open", { game: game, device: devKind }); }
    once("g-" + game + "-u", "forever");
    var active = Date.now();
    ["pointerdown", "keydown", "touchstart"].forEach(function (t) { addEventListener(t, function () { active = Date.now(); }, { passive: true, capture: true }); });
    setInterval(function () { if (!document.hidden && Date.now() - active < 90000) hit("g-" + game + "-min"); }, 60000);
    if (game === "day-city") dayCity();
  }

  function dayCity() {
    // FPS и графика: через 90 с игры смотрим, что выбрал авто-режим и сколько кадров на самом деле
    var t = 0, sent = false;
    var iv = setInterval(function () {
      var race = false; try { race = window.DCX && window.DCX.st().race; } catch (e) {}
      if (!race || document.hidden) return;
      if ((t += 5) < 90 || sent) return;
      var fps = window.DC_FPS; if (!fps) return;
      sent = true; clearInterval(iv);
      var qv = -1; try { qv = (0, eval)("Q"); } catch (e) {}
      if (ss.get("rs-dcfps")) return; ss.set("rs-dcfps", 1);
      hit("dc-fps-" + (fps < 20 ? "lt20" : fps < 30 ? "20" : fps < 45 ? "30" : fps < 58 ? "45" : "60") + "-" + (phone ? "m" : "d"));
      if (qv >= 0) hit("dc-q" + qv);
      goal("dc_fps", { fps: Math.round(fps), q: qv, device: devKind });
    }, 5000);
    // онлайн: нажатия на кнопки «С другом» и «Случайный соперник»
    addEventListener("click", function (e) {
      var el = e.target.closest && e.target.closest("button,.chip,.tab,a,[role=button]"); if (!el) return;
      var tx = (el.textContent || "").toLowerCase();
      if (/с другом/.test(tx)) once("on-friend", "session"); else if (/случайн\S* соперн/.test(tx)) once("on-random", "session");
    }, true);
  }

  window.RobikStats = { hit: hit, once: once, goal: goal, NS: NS, API: API, day: day, device: devKind };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
