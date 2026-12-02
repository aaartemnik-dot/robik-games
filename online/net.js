/* =====================================================================
   RobikNet — общий онлайн для игр и сайта.
   • Комнаты по короткому коду (2 игрока), случайный соперник.
   • Облачные сохранения по коду.
   • Новости + вход администратора.
   Работает через Firebase Realtime Database (бесплатный план Spark).
   Если Firebase не настроен (online/firebase-config.js пустой) или в адресе
   есть ?net=local — включается тестовый режим: связь только между
   вкладками этого браузера (через localStorage).
   ===================================================================== */
(function () {
  "use strict";
  const VER = "10.12.2";
  const CDN = [`https://www.gstatic.com/firebasejs/${VER}/`, `https://cdn.jsdelivr.net/npm/firebase@${VER}/`];
  const cfg = window.FIREBASE_CONFIG || {};
  const configured = !!(cfg.apiKey && cfg.databaseURL);
  const Q = location.search;
  const mode = /[?&]net=relay\b/.test(Q) ? "relay" : /[?&]net=local\b/.test(Q) ? "local" : configured ? "firebase" : "peer";
  const SELF = (document.currentScript && document.currentScript.src) || location.href;

  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const token = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  const ABC = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const genCode = (n = 5) => Array.from({ length: n }, () => ABC[Math.floor(Math.random() * ABC.length)]).join("");
  const normalize = c => String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, "");

  function loadScript(file) {
    return new Promise((res, rej) => {
      let i = 0;
      const next = () => {
        if (i >= CDN.length) return rej(new Error("Не удалось загрузить сетевую библиотеку. Проверьте интернет."));
        const s = document.createElement("script");
        s.src = CDN[i++] + file;
        const t = setTimeout(() => { s.remove(); next(); }, 10000);
        s.onload = () => { clearTimeout(t); res(); };
        s.onerror = () => { clearTimeout(t); s.remove(); next(); };
        document.head.appendChild(s);
      };
      next();
    });
  }

  /* ---------------- Firebase ---------------- */
  let fbP = null, authP = null;
  function fbApp() {
    if (!fbP) fbP = (async () => {
      if (!window.firebase || !firebase.database) {
        if (!window.firebase) await loadScript("firebase-app-compat.js");
        await loadScript("firebase-database-compat.js");
      }
      if (!firebase.apps.length) firebase.initializeApp(cfg);
      return firebase;
    })();
    return fbP;
  }
  function fbAuth() {
    if (!authP) authP = fbApp().then(async f => { if (!f.auth) await loadScript("firebase-auth-compat.js"); return f.auth(); });
    return authP;
  }
  function fbDB(f) {
    const d = f.database();
    return {
      async get(p) { return (await d.ref(p).get()).val(); },
      set(p, v) { return d.ref(p).set(v); },
      remove(p) { return d.ref(p).remove(); },
      async push(p, v) { const r = d.ref(p).push(); await r.set(v); return r.key; },
      onValue(p, cb) { const r = d.ref(p), h = s => cb(s.val()); r.on("value", h); return () => r.off("value", h); },
      onChild(p, cb) { const r = d.ref(p), h = s => cb(s.key, s.val()); r.on("child_added", h); return () => r.off("child_added", h); },
      async tx(p, fn) { const r = await d.ref(p).transaction(fn); return { ok: r.committed, val: r.snapshot.val() }; },
      onDisc(p, v) { const o = d.ref(p).onDisconnect(); return v == null ? o.remove() : o.set(v); },
      cancelDisc(p) { return d.ref(p).onDisconnect().cancel(); },
      onConnected(cb) { const r = d.ref(".info/connected"), h = s => cb(!!s.val()); r.on("value", h); return () => r.off("value", h); },
    };
  }

  /* ---------------- Тестовый режим (между вкладками) ---------------- */
  function localDB() {
    const KEY = "robik-net-db";
    const bc = "BroadcastChannel" in window ? new BroadcastChannel("robik-net") : null;
    const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { return {}; } };
    const write = t => { try { localStorage.setItem(KEY, JSON.stringify(t)); } catch (e) {} };
    const parts = p => p.split("/").filter(Boolean);
    const getAt = (t, p) => parts(p).reduce((o, k) => (o == null || o[k] === undefined ? null : o[k]), t);
    const prune = o => { for (const k in o) if (o[k] && typeof o[k] === "object") { prune(o[k]); if (!Object.keys(o[k]).length) delete o[k]; } };
    const setAt = (t, p, v) => {
      const ks = parts(p); let o = t;
      for (let i = 0; i < ks.length - 1; i++) { if (typeof o[ks[i]] !== "object" || o[ks[i]] === null) o[ks[i]] = {}; o = o[ks[i]]; }
      const last = ks[ks.length - 1];
      if (v == null) delete o[last]; else o[last] = JSON.parse(JSON.stringify(v));
      prune(t);
    };
    const listeners = new Set();
    const notify = () => listeners.forEach(l => l());
    if (bc) bc.onmessage = notify;
    addEventListener("storage", e => { if (e.key === KEY) notify(); });
    const changed = () => { if (bc) bc.postMessage(1); setTimeout(notify, 0); };
    let n = 0;
    const pushId = () => Date.now().toString(36).padStart(9, "0") + (n++).toString(36).padStart(4, "0") + Math.random().toString(36).slice(2, 6);
    const disc = [];
    addEventListener("pagehide", () => {
      if (!disc.length) return;
      const t = read(); disc.forEach(([p, v]) => setAt(t, p, v)); write(t); if (bc) bc.postMessage(1);
    });
    const op = fn => { const t = read(); const r = fn(t); write(t); changed(); return r; };
    return {
      async get(p) { return getAt(read(), p); },
      async set(p, v) { op(t => setAt(t, p, v)); },
      async remove(p) { op(t => setAt(t, p, null)); },
      async push(p, v) { const k = pushId(); op(t => setAt(t, p + "/" + k, v)); return k; },
      onValue(p, cb) {
        let last;
        const l = () => { const v = getAt(read(), p), s = JSON.stringify(v); if (s !== last) { last = s; cb(v); } };
        listeners.add(l); setTimeout(l, 0); return () => listeners.delete(l);
      },
      onChild(p, cb) {
        const seen = new Set();
        const l = () => { const v = getAt(read(), p) || {}; Object.keys(v).sort().forEach(k => { if (!seen.has(k)) { seen.add(k); cb(k, v[k]); } }); };
        listeners.add(l); setTimeout(l, 0); return () => listeners.delete(l);
      },
      async tx(p, fn) {
        return op(t => {
          const cur = getAt(t, p);
          const nv = fn(cur == null ? null : JSON.parse(JSON.stringify(cur)));
          if (nv === undefined) return { ok: false, val: cur };
          setAt(t, p, nv); return { ok: true, val: nv == null ? null : JSON.parse(JSON.stringify(nv)) };
        });
      },
      onDisc(p, v) { disc.push([p, v == null ? null : v]); },
      cancelDisc(p) { for (let i = disc.length - 1; i >= 0; i--) if (disc[i][0] === p) disc.splice(i, 1); },
      onConnected(cb) { setTimeout(() => cb(true), 0); return () => {}; },
    };
  }

  /* ---------------- Режим relay: локальный сервер-посредник (разные браузеры на одном компьютере) ---------------- */
  function relayDB() {
    let tree = {}, ver = 0, n = 0;
    const listeners = new Set(), disc = [];
    const parts = p => p.split("/").filter(Boolean);
    const getAt = (t, p) => parts(p).reduce((o, k) => (o == null || o[k] === undefined ? null : o[k]), t);
    const notify = () => listeners.forEach(l => l());
    let busy = false, again = false;
    async function refresh() {
      if (busy) { again = true; return; } busy = true;
      try { const j = await (await fetch("/__db", { cache: "no-store" })).json(); tree = j.d; ver = j.v; notify(); } catch (e) {}
      busy = false; if (again) { again = false; refresh(); }
    }
    const es = new EventSource("/__db/events"); es.onmessage = () => refresh();
    const ready = refresh();
    const apply = async (ops, base) => {
      const r = await fetch("/__db/apply", { method: "POST", body: JSON.stringify({ ops, base }) });
      const j = await r.json();
      if (r.status === 409) { tree = j.d; ver = j.v; return false; }
      return true;
    };
    const pushId = () => Date.now().toString(36).padStart(9, "0") + (n++).toString(36).padStart(4, "0") + Math.random().toString(36).slice(2, 6);
    addEventListener("pagehide", () => { if (disc.length) navigator.sendBeacon("/__db/apply", JSON.stringify({ ops: disc })); });
    return {
      async get(p) { await ready; await refresh(); return getAt(tree, p); },
      async set(p, v) { await apply([[p, v]]); },
      async remove(p) { await apply([[p, null]]); },
      async push(p, v) { const k = pushId(); await apply([[p + "/" + k, v]]); return k; },
      onValue(p, cb) { let last; const l = () => { const v = getAt(tree, p), s = JSON.stringify(v); if (s !== last) { last = s; cb(v); } }; listeners.add(l); ready.then(l); return () => listeners.delete(l); },
      onChild(p, cb) { const seen = new Set(); const l = () => { const v = getAt(tree, p) || {}; Object.keys(v).sort().forEach(k => { if (!seen.has(k)) { seen.add(k); cb(k, v[k]); } }); }; listeners.add(l); ready.then(l); return () => listeners.delete(l); },
      async tx(p, fn) {
        await ready;
        for (let i = 0; i < 20; i++) {
          await refresh();
          const cur = getAt(tree, p), nv = fn(cur == null ? null : JSON.parse(JSON.stringify(cur)));
          if (nv === undefined) return { ok: false, val: cur };
          if (await apply([[p, nv]], ver)) return { ok: true, val: nv == null ? null : JSON.parse(JSON.stringify(nv)) };
        }
        throw new Error("Сервер занят, попробуйте ещё раз");
      },
      onDisc(p, v) { disc.push([p, v == null ? null : v]); },
      cancelDisc(p) { for (let i = disc.length - 1; i >= 0; i--) if (disc[i][0] === p) disc.splice(i, 1); },
      onConnected(cb) { setTimeout(() => cb(true), 0); return () => {}; },
    };
  }

  let dbP = null;
  const db = () => dbP || (dbP = mode === "firebase" ? fbApp().then(fbDB) : Promise.resolve(mode === "relay" ? relayDB() : localDB())); // peer: сохранения/новости — в этом браузере

  /* ---------------- Комнаты на двоих: два канала сразу ----------------
     1) PeerJS — прямое соединение (быстрее всего, но в части сетей в России заблокировано);
     2) MQTT — бесплатные открытые серверы сообщений (EMQX, HiveMQ, Mosquitto), подключаемся ко всем сразу,
        шлём во все — если какой-то заблокирован, сообщения дойдут через другие. Без регистрации.
     Игра не замечает разницы: у комнаты одинаковые on/send/state/close. */
  const NOPEER = /[?&]nopeer\b/.test(Q), NOMQ = /[?&]nomq\b/.test(Q);
  const PEER_SRC = [new URL("../vendor/peerjs-1.5.4/peerjs.min.js", SELF).href, "https://cdnjs.cloudflare.com/ajax/libs/peerjs/1.5.4/peerjs.min.js", "https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js"];
  let peerLibP = null;
  function peerLib() {
    if (NOPEER) return Promise.reject(new Error("peer off"));
    if (window.Peer) return Promise.resolve();
    if (!peerLibP) peerLibP = new Promise((res, rej) => {
      let i = 0;
      const next = () => {
        if (window.Peer) return res();
        if (i >= PEER_SRC.length) { peerLibP = null; return rej(new Error("Не удалось загрузить сетевую библиотеку. Проверьте интернет.")); }
        const sc = document.createElement("script"); sc.src = PEER_SRC[i++];
        const t = setTimeout(() => { sc.remove(); next(); }, 8000);
        sc.onload = () => { clearTimeout(t); window.Peer ? res() : next(); };
        sc.onerror = () => { clearTimeout(t); sc.remove(); next(); };
        document.head.appendChild(sc);
      };
      next();
    });
    return peerLibP;
  }
  const NOCONN = "Не удалось соединиться. Проверьте интернет и попробуйте ещё раз (или другую сеть: Wi-Fi / мобильный интернет).";
  const pid = (game, code) => "robik-" + game.replace(/[^a-z0-9]/gi, "") + "-" + code;

  /* ----- крошечный MQTT-клиент (MQTT 3.1.1 поверх WebSocket, QoS 0) ----- */
  const BROKERS = ["wss://broker.hivemq.com:8884/mqtt", "wss://broker.emqx.io:8084/mqtt", "wss://test.mosquitto.org:8081/mqtt"];
  const TE = new TextEncoder(), TD = new TextDecoder();
  const mStr = str => { const b = TE.encode(str), o = new Uint8Array(b.length + 2); o[0] = b.length >> 8; o[1] = b.length & 255; o.set(b, 2); return o; };
  const cat = (...p) => { const o = new Uint8Array(p.reduce((n, x) => n + x.length, 0)); let k = 0; p.forEach(x => { o.set(x, k); k += x.length; }); return o; };
  const mPkt = (h, body) => { const l = []; let n = body.length; do { let d = n % 128; n = Math.floor(n / 128); if (n) d |= 128; l.push(d); } while (n); return cat(Uint8Array.of(h, ...l), body); };
  function mqBroker(url, onMsg) {
    return new Promise((res, rej) => {
      let ws; try { ws = new WebSocket(url, ["mqtt"]); } catch (e) { return rej(e); }
      ws.binaryType = "arraybuffer";
      let buf = new Uint8Array(0), ok = false, pid = 1, ping = null;
      const subs = new Set(), b = {
        url, get up() { return ok && ws.readyState === 1; },
        sub(t) { subs.add(t); if (b.up) ws.send(mPkt(0x82, cat(Uint8Array.of(0, pid++ & 255 || 1), mStr(t), Uint8Array.of(0)))); },
        unsub(t) { subs.delete(t); if (b.up) ws.send(mPkt(0xA2, cat(Uint8Array.of(0, pid++ & 255 || 1), mStr(t)))); },
        pub(t, str) { if (b.up) try { ws.send(mPkt(0x30, cat(mStr(t), TE.encode(str)))); } catch (e) {} },
        close() { clearInterval(ping); try { ws.close(); } catch (e) {} },
      };
      const to = setTimeout(() => { if (!ok) { b.close(); rej(new Error("timeout")); } }, 7000);
      ws.onopen = () => ws.send(mPkt(0x10, cat(mStr("MQTT"), Uint8Array.of(4, 2, 0, 30), mStr("rbk" + token()))));
      ws.onmessage = e => {
        buf = cat(buf, new Uint8Array(e.data));
        for (;;) {
          if (buf.length < 2) return;
          let mul = 1, len = 0, i = 1, d;
          do { if (i >= buf.length) return; d = buf[i++]; len += (d & 127) * mul; mul *= 128; } while (d & 128);
          if (buf.length < i + len) return;
          const h = buf[0], body = buf.subarray(i, i + len); buf = buf.slice(i + len);
          if ((h & 0xF0) === 0x20) { ok = body[1] === 0; clearTimeout(to); if (!ok) { b.close(); return rej(new Error("refused")); } subs.forEach(t => b.sub(t)); ping = setInterval(() => { try { ws.send(Uint8Array.of(0xC0, 0)); } catch (x) {} }, 20000); res(b); }
          else if ((h & 0xF0) === 0x30) {
            const tl = (body[0] << 8) | body[1], topic = TD.decode(body.subarray(2, 2 + tl));
            const off = 2 + tl + ((h & 6) ? 2 : 0);
            try { onMsg(topic, TD.decode(body.subarray(off))); } catch (x) {}
          }
        }
      };
      ws.onclose = ws.onerror = () => { clearInterval(ping); ok = false; clearTimeout(to); rej(new Error("closed")); };
    });
  }
  // общий клиент страницы: подключён ко всем доступным серверам, повторяет подключение при обрыве
  let mqP = null, mqC = null;
  function mq() {
    if (NOMQ) return Promise.reject(new Error("mq off"));
    if (mqP) return mqP;
    const hs = new Map(), live = [], seen = new Map();
    const dispatch = (topic, str) => {
      let m; try { m = JSON.parse(str); } catch (e) { return; }
      if (m && m.u) { if (seen.has(m.u)) return; seen.set(m.u, 1); if (seen.size > 3000) seen.delete(seen.keys().next().value); } // одно и то же сообщение приходит через разные серверы
      (hs.get(topic) || []).slice().forEach(f => { try { f(m); } catch (e) { console.error(e); } });
    };
    const C = {
      get count() { return live.filter(x => x.up).length; },
      on(topic, f) { if (!hs.has(topic)) { hs.set(topic, []); live.forEach(x => x.sub(topic)); } hs.get(topic).push(f); return () => { const l = hs.get(topic) || []; const i = l.indexOf(f); if (i >= 0) l.splice(i, 1); if (!l.length) { hs.delete(topic); live.forEach(x => x.unsub(topic)); } }; },
      pub(topic, m) { const str = JSON.stringify(Object.assign({ u: token() }, m)); live.forEach(x => x.pub(topic, str)); },
    };
    const connect = (url, first) => mqBroker(url, dispatch).then(b => {
      live.push(b); hs.forEach((_, t) => b.sub(t));
      const watch = setInterval(() => { if (!b.up) { clearInterval(watch); live.splice(live.indexOf(b), 1); b.close(); setTimeout(() => connect(url).catch(() => {}), 3000); } }, 2000);
      return b;
    });
    mqC = C;
    mqP = new Promise((res, rej) => {
      let fails = 0;
      BROKERS.forEach(u => connect(u).then(() => res(C), () => { if (++fails === BROKERS.length) { mqP = null; rej(new Error(NOCONN)); } }));
    });
    return mqP;
  }
  const TOP = (game, code, who) => "robikgames/k7p2v9/" + game.replace(/[^a-z0-9]/gi, "") + "/" + code + "/" + who;

  // MQTT-«провод», похожий на соединение PeerJS (on data/close, send, close)
  function mqChan(C, outTopic, me) {
    const h = {}; let closed = false;
    const ch = {
      on(e, f) { (h[e] = h[e] || []).push(f); return ch; },
      send(m) { if (!closed) C.pub(outTopic, { f: me, x: m }); },
      close() { if (closed) return; closed = true; C.pub(outTopic, { f: me, bye: 1 }); (h.close || []).forEach(f => f()); },
      _in(m) { if (closed) return; if (m.bye) { closed = true; (h.close || []).forEach(f => f()); } else if (m.x !== undefined) (h.data || []).forEach(f => f(m.x)); },
      via: "mq",
    };
    return ch;
  }

  // общая «комната»: одинаковая для хоста и гостя (on open/data/state/close, send, state, close)
  function makeRoom(game, code, host) {
    const h = {}; let open = false, closed = false, dc = null, last = 0, hb = null, lastS = 0, stT = null, stQ = null, hidAt = 0;
    const cleanup = [];
    const emit = (e, ...a) => (h[e] || []).slice().forEach(f => { try { f(...a); } catch (err) { console.error(err); } });
    const drop = () => { if (dc) { const c = dc; dc = null; try { c.close(); } catch (e) {} } if (open) { open = false; emit("close"); } };
    const conn = {
      game, code, host,
      get open() { return open; },
      get via() { return dc ? (dc.via || "peer") : ""; },
      on(e, f) { (h[e] = h[e] || []).push(f); if (e === "open" && open) setTimeout(() => f(), 0); return conn; },
      off(e, f) { h[e] = (h[e] || []).filter(x => x !== f); return conn; },
      send(m) { if (open && dc) try { dc.send({ d: m }); } catch (e) {} },
      state(o) {
        if (!open || !dc) return;
        // через сервер сообщений — не чаще 12 раз в секунду (прямое соединение — без ограничений)
        const gap = dc.via === "mq" ? 80 : 0, now = performance.now();
        if (now - lastS >= gap) { lastS = now; try { dc.send({ s: o }); } catch (e) {} }
        else { stQ = o; if (!stT) stT = setTimeout(() => { stT = null; if (stQ && dc) { lastS = performance.now(); try { dc.send({ s: stQ }); } catch (e) {} stQ = null; } }, gap - (now - lastS)); }
      },
      close() { if (closed) return; closed = true; clearInterval(hb); drop(); cleanup.forEach(f => { try { f(); } catch (e) {} }); },
      _attach(c) {
        dc = c; last = performance.now();
        c.on("data", m => {
          if (c !== dc || !m) return; last = performance.now();
          if (m.full) { conn._fail && conn._fail(new Error("В этой комнате уже двое игроков")); return; }
          if (m.d !== undefined) emit("data", m.d); else if (m.s !== undefined) emit("state", m.s);
        });
        c.on("close", () => { if (c === dc) { dc = null; if (open) { open = false; emit("close"); } } });
        c.on("error", () => { if (c === dc) drop(); });
        open = true; emit("open");
      },
      _busy() { return !!(dc && open); },
      _cleanup: f => cleanup.push(f),
    };
    hb = setInterval(() => {   // пульс: обрыв замечаем за ~10 секунд
      if (!open || !dc) return;
      try { dc.send({ p: 1 }); } catch (e) {}
      if (document.hidden) { hidAt = performance.now(); return; }
      if (performance.now() - hidAt < 15000) return;          // только что вернулись в игру — даём связи восстановиться
      if (performance.now() - last > 25000) drop();
    }, 2500);
    document.addEventListener("visibilitychange", () => { hidAt = performance.now(); if (!document.hidden && open && dc) try { dc.send({ p: 1 }); } catch (e) {} });
    addEventListener("pagehide", () => conn.close());
    return conn;
  }

  // ---- хост: слушает сразу оба канала; комната готова, как только заработал хотя бы один ----
  function peerCreate(game) {
    const code = genCode(), conn = makeRoom(game, code, true);
    const viaPeer = peerLib().then(() => new Promise((res, rej) => {
      const peer = new Peer(pid(game, code), { debug: 0 });
      conn._cleanup(() => peer.destroy());
      const t = setTimeout(() => rej(new Error("peer timeout")), 12000);
      peer.on("open", () => { clearTimeout(t); res(); });
      peer.on("connection", c => c.on("open", () => {
        if (conn._busy()) { try { c.send({ full: 1 }); } catch (e) {} setTimeout(() => c.close(), 300); return; }
        try { c.send({ w: 1 }); } catch (e) {}
        conn._attach(c);
      }));
      peer.on("disconnected", () => { try { peer.reconnect(); } catch (e) {} });
      peer.on("error", e => { if (!peer.open) { clearTimeout(t); rej(e); } });
    }));
    const viaMq = mq().then(C => {
      const chans = new Map();
      const off = C.on(TOP(game, code, "h"), m => {
        if (!m || !m.f) return;
        if (m.j) {
          if (conn._busy() && !chans.has(m.f)) { C.pub(TOP(game, code, "g" + m.f), { full: 1 }); return; }
          if (!chans.has(m.f)) { const ch = mqChan(C, TOP(game, code, "g" + m.f), "H"); chans.set(m.f, ch); ch.on("close", () => chans.delete(m.f)); C.pub(TOP(game, code, "g" + m.f), { w: 1 }); conn._attach(ch); }
          else C.pub(TOP(game, code, "g" + m.f), { w: 1 });
          return;
        }
        const ch = chans.get(m.f); if (ch) ch._in(m);
      });
      conn._cleanup(() => { chans.forEach(ch => ch.close()); off(); });
    });
    return new Promise((res, rej) => {
      let fails = 0;
      const fail = () => { if (++fails === 2) { conn.close(); rej(new Error(NOCONN)); } };
      viaPeer.then(() => res(conn), fail); viaMq.then(() => res(conn), fail);
    });
  }

  // ---- гость: сначала пробует прямое соединение, через 2,5 с параллельно — через серверы сообщений ----
  function peerJoin(game, code) {
    code = normalize(code);
    if (code.length < 4) return Promise.reject(new Error("Введите код комнаты"));
    const conn = makeRoom(game, code, false);
    return new Promise((res, rej) => {
      let done = false, fails = 0, full = false, notFound = 0;
      const win = c => { if (done) { try { c.close(); } catch (e) {} return; } done = true; clearTimeout(T); conn._attach(c); res(conn); };
      const lose = err => { if (done) return; if (err === "full") full = true; if (err === "nf") notFound++; if (++fails === 2) finish(); };
      const finish = () => { if (done) return; done = true; clearTimeout(T); conn.close(); rej(new Error(full ? "В этой комнате уже двое игроков" : notFound ? "Комната не найдена — проверьте код" : NOCONN)); };
      const T = setTimeout(finish, 16000);
      conn._fail = err => { if (!done) lose("full"); else conn.close(); };
      // 1) PeerJS
      peerLib().then(() => {
        const peer = new Peer({ debug: 0 }); conn._cleanup(() => peer.destroy());
        peer.on("open", () => {
          const c = peer.connect(pid(game, code), { reliable: true, serialization: "json" });
          let got = false;
          c.on("data", m => { if (got || !m) return; if (m.full) { got = true; lose("full"); } else if (m.w) { got = true; win(c); } });
        });
        peer.on("error", e => lose(e.type === "peer-unavailable" ? "nf" : "net"));
      }, () => lose("net"));
      // 2) MQTT
      setTimeout(() => {
        if (done) return;
        mq().then(C => {
          if (done) return;
          const me = token(), inT = TOP(game, code, "g" + me), outT = TOP(game, code, "h");
          let ch = null, tries = 0;
          const off = C.on(inT, m => {
            if (!m) return;
            if (m.full) { clearInterval(knock); lose("full"); return; }
            if (m.w) { clearInterval(knock); if (!ch) { ch = mqChan(C, outT, me); win(ch); } return; }
            if (ch) ch._in(m);
          });
          conn._cleanup(() => { clearInterval(knock); if (ch) ch.close(); off(); });
          const knock = setInterval(() => { if (done && !ch) return clearInterval(knock); if (++tries > 8) { clearInterval(knock); lose("nf"); return; } C.pub(outT, { f: me, j: 1 }); }, 1000);
          C.pub(outT, { f: me, j: 1 });
        }, () => lose("net"));
      }, NOPEER || /[?&]mqfast/.test(Q) ? 0 : 2500);
    });
  }

  // ---- случайный соперник: ждущие игроки объявляют код комнаты (через MQTT мгновенно, запасной — ntfy.sh) ----
  const MM = game => "https://ntfy.sh/robik-mm-" + game.replace(/[^a-z0-9]/gi, "") + "-k7p2v9";
  const LOBBY = game => "robikgames/k7p2v9/" + game.replace(/[^a-z0-9]/gi, "") + "/lobby";
  async function mmWaiting(game) {
    const codes = [];
    const viaMq = mq().then(C => new Promise(r => { const off = C.on(LOBBY(game), m => { if (m && /^[A-Z0-9]{5}$/.test(m.c) && m.t > Date.now() - 15000) codes.push(m.c); }); setTimeout(() => { off(); r(); }, 3500); })).catch(() => {});
    const viaNtfy = fetch(MM(game) + "/json?poll=1&since=30s", { cache: "no-store" }).then(r => r.text()).then(txt => {
      txt.split("\n").filter(Boolean).map(l => { try { return JSON.parse(l); } catch (e) { return null; } })
        .filter(m => m && m.event === "message" && /^[A-Z0-9]{5}$/.test(m.message)).sort((a, b) => b.time - a.time).forEach(m => codes.push(m.message));
    }).catch(() => {});
    await Promise.all([viaMq, viaNtfy]);
    return codes.filter((c, i) => codes.indexOf(c) === i);
  }
  let ntfyAt = 0;
  function mmAnnounce(game, code) {
    mq().then(C => C.pub(LOBBY(game), { c: code, t: Date.now() })).catch(() => {});
    if (Date.now() - ntfyAt > 30000) { ntfyAt = Date.now(); fetch(MM(game), { method: "POST", body: code }).catch(() => {}); } // ntfy — редко: там лимит сообщений
  }
  function peerQuick(game, onStatus) {
    let cancelled = false, mine = null;
    const say = t => { try { onStatus && onStatus(t); } catch (e) {} };
    const promise = (async () => {
      const tried = new Set();
      say("Ищем соперника…");
      for (const code of (await mmWaiting(game)).slice(0, 4)) {
        if (cancelled) break; tried.add(code);
        say("Соперник найден, подключаемся…");
        try { return await peerJoin(game, code); } catch (e) {}
      }
      if (cancelled) throw new Error("Поиск отменён");
      mine = await peerCreate(game);
      let wake = null; mine.on("open", () => wake && wake());
      while (!cancelled && !mine.open) {
        mmAnnounce(game, mine.code);
        say("Ждём второго игрока… (позовите друга тоже нажать «Случайный соперник»)");
        await new Promise(r => { wake = r; setTimeout(r, 3000); });
        wake = null;
        if (mine.open) break;
      }
      if (cancelled) throw new Error("Поиск отменён");
      return mine;
    })();
    return { promise, async cancel() { cancelled = true; if (mine && !mine.open) mine.close(); } };
  }

  // проверка связи для окна онлайна: прямое соединение (сервер PeerJS) и сколько серверов сообщений доступно
  const NETVER = 5, DG = { peer: "проверяем…", probing: false };
  function diag() {
    if (!DG.probing) {
      DG.probing = true;
      mq().catch(() => {});
      peerLib().then(() => {
        const p = new Peer({ debug: 0 }), t = setTimeout(() => { DG.peer = "нет"; p.destroy(); }, 10000);
        p.on("open", () => { clearTimeout(t); DG.peer = "да"; setTimeout(() => p.destroy(), 300); });
        p.on("error", () => { clearTimeout(t); DG.peer = "нет"; p.destroy(); });
      }).catch(() => { DG.peer = "нет"; });
    }
    const n = mqC ? mqC.count : 0, ok = DG.peer === "да" || n > 0;
    return { ok, text: "Связь (версия " + NETVER + "): прямое — " + DG.peer + " · запасные серверы — " + n + " из " + BROKERS.length + (DG.peer === "нет" && !n ? " ⚠ нет связи: смените сеть (Wi-Fi/мобильный) или включите VPN" : "") };
  }

  /* ---------------- Комнаты на двоих (Firebase / тест) ---------------- */
  function makeConn(D, game, code, host) {
    const base = `rooms/${game}/${code}`, me = host ? "H" : "G", other = host ? "G" : "H";
    const h = {}, offs = [];
    let open = false, closed = false;
    const emit = (e, ...a) => (h[e] || []).slice().forEach(f => { try { f(...a); } catch (err) { console.error(err); } });
    const conn = {
      game, code, host,
      get open() { return open; },
      on(e, f) { (h[e] = h[e] || []).push(f); if (e === "open" && open) setTimeout(() => f(), 0); return conn; },
      off(e, f) { h[e] = (h[e] || []).filter(x => x !== f); return conn; },
      send(m) { if (!closed) D.push(`${base}/to${other}`, JSON.stringify(m)).catch(() => {}); },
      state(o) { if (!closed) Promise.resolve(D.set(`${base}/s${me}`, JSON.stringify(o))).catch(() => {}); },
      close() {
        if (closed) return; closed = true; offs.forEach(f => f());
        const p = host ? base : `${base}/g`;
        Promise.resolve(D.cancelDisc(p)).catch(() => {});
        Promise.resolve(D.remove(p)).catch(() => {});
        if (open) { open = false; emit("close"); }
      },
    };
    offs.push(D.onChild(`${base}/to${me}`, (k, v) => {
      Promise.resolve(D.remove(`${base}/to${me}/${k}`)).catch(() => {});
      let m; try { m = JSON.parse(v); } catch (e) { return; }
      emit("data", m);
    }));
    offs.push(D.onValue(`${base}/s${other}`, v => { if (v == null) return; try { emit("state", JSON.parse(v)); } catch (e) {} }));
    offs.push(D.onValue(`${base}/${host ? "g" : "h"}`, v => {
      if (closed) return;
      if (v) { if (!open) { open = true; emit("open"); } }
      else if (open) { open = false; emit("close"); }
    }));
    return conn;
  }

  async function createRoom(game) {
    if (mode === "peer") return peerCreate(game);
    const D = await db();
    for (let i = 0; i < 10; i++) {
      const code = genCode(), tok = token();
      const r = await D.tx(`rooms/${game}/${code}`, cur => (cur ? cur : { h: tok, t: Date.now() }));
      if (r.val && r.val.h === tok) {
        await D.onDisc(`rooms/${game}/${code}`, null);
        return makeConn(D, game, code, true);
      }
    }
    throw new Error("Не удалось создать комнату, попробуйте ещё раз");
  }

  async function joinRoom(game, code) {
    if (mode === "peer") return peerJoin(game, code);
    code = normalize(code);
    if (code.length < 4) throw new Error("Введите код комнаты");
    const D = await db(), tok = token();
    const r = await D.tx(`rooms/${game}/${code}`, cur => {
      if (!cur || !cur.h || (cur.g && cur.g !== tok)) return cur;
      cur.g = tok; return cur;
    });
    if (!r.val || !r.val.h) throw new Error("Комната не найдена — проверьте код");
    if (r.val.g !== tok) throw new Error("В этой комнате уже двое игроков");
    await D.onDisc(`rooms/${game}/${code}/g`, null);
    return makeConn(D, game, code, false);
  }

  // Случайный соперник: общая «очередь» из одной записи на игру.
  function quickMatch(game, onStatus) {
    if (mode === "peer") return peerQuick(game, onStatus);
    let cancelled = false, mine = null;
    const say = t => { try { onStatus && onStatus(t); } catch (e) {} };
    const promise = (async () => {
      const D = await db();
      mine = await createRoom(game);
      let joined = false, wake = null;
      mine.on("open", () => { joined = true; if (wake) wake(); });
      say("Ищем соперника…");
      while (!cancelled) {
        if (joined) {
          await D.tx(`queue/${game}`, cur => (cur && cur.c === mine.code ? null : cur));
          return mine;
        }
        let taken = null;
        await D.tx(`queue/${game}`, cur => {
          taken = null;
          if (cur && cur.c && cur.c !== mine.code && cur.t > Date.now() - 20000) { taken = cur.c; return null; }
          return { c: mine.code, t: Date.now() };
        });
        if (cancelled) break;
        if (taken && !joined) {
          say("Соперник найден, подключаемся…");
          try { const c = await joinRoom(game, taken); mine.close(); mine = null; return c; }
          catch (e) { say("Ищем соперника…"); continue; }
        }
        say("Ждём второго игрока… (позовите друга тоже нажать «Случайный соперник»)");
        await new Promise(r => { wake = r; setTimeout(r, 4000); });
        wake = null;
      }
      throw new Error("Поиск отменён");
    })();
    return {
      promise,
      async cancel() {
        cancelled = true;
        try {
          const D = await db();
          if (mine) { const code = mine.code; mine.close(); await D.tx(`queue/${game}`, cur => (cur && cur.c === code ? null : cur)); }
        } catch (e) {}
      },
    };
  }

  /* ---------------- Облачные сохранения ---------------- */
  async function saveCloud(game, data) {
    const D = await db(), d = JSON.stringify(data);
    if (d.length > 900000) throw new Error("Сохранение слишком большое");
    for (let i = 0; i < 8; i++) {
      const code = genCode(6);
      if (await D.get(`saves/${game}/${code}`)) continue;
      await D.set(`saves/${game}/${code}`, { d, t: Date.now() });
      return code;
    }
    throw new Error("Не удалось сохранить, попробуйте ещё раз");
  }
  async function loadCloud(game, code) {
    const D = await db(), v = await D.get(`saves/${game}/${normalize(code)}`);
    if (!v || typeof v.d !== "string") throw new Error("Сохранение с таким кодом не найдено");
    return JSON.parse(v.d);
  }

  /* ---------------- Новости и админ ---------------- */
  const news = {
    watch(cb) {
      let off = () => {}, stop = false;
      db().then(D => { if (!stop) off = D.onValue("news", v => cb(v ? Object.keys(v).map(id => Object.assign({ id }, v[id])) : [])); }).catch(() => cb(null));
      return () => { stop = true; off(); };
    },
    async add(n) { const D = await db(); return D.push("news", n); },
    async save(id, n) { const D = await db(); return D.set("news/" + id, n); },
    async remove(id) { const D = await db(); return D.remove("news/" + id); },
  };
  const authCbs = new Set();
  const localUser = () => { try { const e = sessionStorage.getItem("robik-admin"); return e ? { email: e } : null; } catch (e) { return null; } };
  const auth = {
    async signIn(email, pass) {
      if (mode === "local" || mode === "peer") {
        try { sessionStorage.setItem("robik-admin", email || "test@local"); } catch (e) {}
        authCbs.forEach(cb => cb(localUser())); return localUser();
      }
      const a = await fbAuth();
      const c = await a.signInWithEmailAndPassword(email, pass);
      return { email: c.user.email };
    },
    async signOut() {
      if (mode === "local" || mode === "peer") { try { sessionStorage.removeItem("robik-admin"); } catch (e) {} authCbs.forEach(cb => cb(null)); return; }
      (await fbAuth()).signOut();
    },
    onChange(cb) {
      if (mode === "local" || mode === "peer") { authCbs.add(cb); setTimeout(() => cb(localUser()), 0); return () => authCbs.delete(cb); }
      let off = () => {};
      fbAuth().then(a => { off = a.onAuthStateChanged(u => cb(u ? { email: u.email } : null)); }).catch(() => cb(null));
      return () => off();
    },
  };

  /* ---------------- Счётчик сайта: онлайн сейчас, сегодня, всего ----------------
     stats/online/{id} = { t, app } — отметка «я на сайте» (удаляется при уходе, обновляется раз в минуту)
     stats/days/{ГГГГ-ММ-ДД}/v — визиты за день; stats/total/v — визиты за всё время (визит = открытие сайта во вкладке) */
  const stats = (() => {
    let started = false;
    const day = () => new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10); // день по Москве
    const ss = { get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} } };
    const inc = v => (typeof v === "number" ? v : 0) + 1;
    async function track() {
      if (started || mode !== "firebase") return; started = true;
      const D = await db();
      let id = ss.get("robik-sid"); if (!id) { id = Math.random().toString(36).slice(2, 12) + Date.now().toString(36).slice(-4); ss.set("robik-sid", id); }
      const app = matchMedia("(display-mode: standalone)").matches || /[?&]source=app\b/.test(location.search) || ss.get("robik-app") === "1";
      if (app) ss.set("robik-app", "1");
      const me = "stats/online/" + id, mark = () => D.set(me, { t: Date.now(), app: !!app }).catch(() => {});
      D.onConnected(on => { if (on) { D.onDisc(me, null); mark(); } });
      setInterval(mark, 60e3);
      addEventListener("pagehide", () => { D.remove(me).catch(() => {}); });
      if (!ss.get("robik-visit")) {
        ss.set("robik-visit", "1");
        D.tx("stats/total/v", inc).catch(() => {});
        D.tx("stats/days/" + day() + "/v", inc).catch(() => {});
      }
    }
    async function watch(cb) {
      if (mode !== "firebase") return () => {};
      const D = await db(); let s = { online: 0, app: 0, today: 0, total: 0 };
      const emit = () => cb({ ...s });
      const offs = [
        D.onValue("stats/online", v => { const now = Date.now(), a = Object.values(v || {}).filter(x => x && now - x.t < 150e3); s.online = a.length; s.app = a.filter(x => x.app).length; emit(); }),
        D.onValue("stats/days/" + day() + "/v", v => { s.today = v || 0; emit(); }),
        D.onValue("stats/total/v", v => { s.total = v || 0; emit(); }),
      ];
      const t = setInterval(() => D.get("stats/online").then(v => { const now = Date.now(), a = Object.values(v || {}).filter(x => x && now - x.t < 150e3); s.online = a.length; s.app = a.filter(x => x.app).length; emit(); }).catch(() => {}), 60e3);
      return () => { offs.forEach(o => o()); clearInterval(t); };
    }
    return { track, watch, on: mode === "firebase" };
  })();

  async function onConnected(cb) { const D = await db(); return D.onConnected(cb); }

  // ready — онлайн включён для игроков: настроен Firebase, или явно включён тестовый режим (?net=local).
  // Пока не настроен — игры и сайт показывают онлайн как «скоро».
  const ready = true; // peer работает без настройки
  window.RobikNet = { mode, configured, ready, normalize, peerLib, diag, createRoom, joinRoom, quickMatch, saveCloud, loadCloud, news, auth, onConnected, stats };
  if (stats.on) setTimeout(() => stats.track().catch(() => {}), 800);
})();
