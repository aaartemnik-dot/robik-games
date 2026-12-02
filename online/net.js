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
  const mode = /[?&]net=relay\b/.test(location.search) ? "relay" : configured && !/[?&]net=local\b/.test(location.search) ? "firebase" : "local";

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
  const db = () => dbP || (dbP = mode === "firebase" ? fbApp().then(fbDB) : Promise.resolve(mode === "relay" ? relayDB() : localDB()));

  /* ---------------- Комнаты на двоих ---------------- */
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
      if (mode === "local") {
        try { sessionStorage.setItem("robik-admin", email || "test@local"); } catch (e) {}
        authCbs.forEach(cb => cb(localUser())); return localUser();
      }
      const a = await fbAuth();
      const c = await a.signInWithEmailAndPassword(email, pass);
      return { email: c.user.email };
    },
    async signOut() {
      if (mode === "local") { try { sessionStorage.removeItem("robik-admin"); } catch (e) {} authCbs.forEach(cb => cb(null)); return; }
      (await fbAuth()).signOut();
    },
    onChange(cb) {
      if (mode === "local") { authCbs.add(cb); setTimeout(() => cb(localUser()), 0); return () => authCbs.delete(cb); }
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
  const ready = mode === "firebase" || mode === "relay" || /[?&]net=local\b/.test(location.search);
  window.RobikNet = { mode, configured, ready, normalize, createRoom, joinRoom, quickMatch, saveCloud, loadCloud, news, auth, onConnected, stats };
  if (stats.on) setTimeout(() => stats.track().catch(() => {}), 800);
})();
