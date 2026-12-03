// Робик — маскот сайта: анимации, реакции на нажатие и бот-помощник с готовыми вопросами.
(() => {
  const BASE = (document.currentScript && document.currentScript.src.replace(/robik\.js.*$/, "")) || "";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SITE = window.SITE || {}, GAMES = window.GAMES || [];


  const css = `
  .rb { position: relative; display: inline-block; width: var(--rb-w, 120px); aspect-ratio: 36 / 24; cursor: pointer; -webkit-tap-highlight-color: transparent; user-select: none; }
  .rb .rb-body { position: absolute; inset: 0; transform-origin: 50% 100%; animation: rbBreath 2.8s ease-in-out infinite; }
  .rb canvas { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; image-rendering: crisp-edges; pointer-events: none; }
  .rb .rb-shadow { position: absolute; left: 16%; right: 20%; bottom: 7%; height: 9%; border-radius: 50%; background: rgba(0,0,0,.35); filter: blur(3px); animation: rbShadow 2.8s ease-in-out infinite; }
  .rb .rb-fx { position: absolute; left: 50%; top: -6%; font-size: calc(var(--rb-w, 120px) * .2); pointer-events: none; }
  .rb .rb-fx i { position: absolute; font-style: normal; animation: rbFx 1.3s cubic-bezier(.2,.7,.1,1) forwards; }
  .rb.hop .rb-body { animation: rbHop .55s cubic-bezier(.3,.7,.2,1); }
  .rb.shake .rb-body { animation: rbShake .45s linear; }
  .rb.walk .rb-body { animation: rbWalk 2.4s ease-in-out; }
  @keyframes rbWalk { 0%,100% { transform: none; } 25% { transform: translateX(-22%); } 50% { transform: translateX(-22%) scaleX(-1); } 75% { transform: translateX(12%) scaleX(-1); } }
  .rb.dash .rb-body { animation: rbDash .8s cubic-bezier(.5,0,.2,1); }
  .rb.spin .rb-body { animation: rbSpin .7s cubic-bezier(.3,.7,.2,1); }
  .rb.sleepy .rb-body { animation: rbBreath 4.5s ease-in-out infinite; }
  @keyframes rbBreath { 0%,100% { transform: scale(1, 1); } 50% { transform: scale(1.025, .97); } }
  @keyframes rbShadow { 0%,100% { transform: scaleX(1); } 50% { transform: scaleX(1.05); } }
  @keyframes rbHop { 0% { transform: scale(1.1,.88); } 35% { transform: translateY(-28%) scale(.94,1.08); } 70% { transform: translateY(0) scale(1.12,.86); } 100% { transform: none; } }
  @keyframes rbShake { 0%,100% { transform: none; } 20% { transform: translateX(-5%) rotate(-4deg); } 40% { transform: translateX(5%) rotate(4deg); } 60% { transform: translateX(-3%) rotate(-2deg); } 80% { transform: translateX(3%); } }
  @keyframes rbDash { 0% { transform: none; } 40% { transform: translateX(-14%) scaleX(1.12); } 100% { transform: none; } }
  @keyframes rbSpin { 0% { transform: scale(1); } 50% { transform: translateY(-18%) rotate(180deg) scale(.9); } 100% { transform: rotate(360deg); } }
  @keyframes rbWave { from { transform: rotate(-35deg); } to { transform: rotate(20deg); } }
  @keyframes rbFx { 0% { opacity: 0; transform: translate(-50%, 20%) scale(.4); } 25% { opacity: 1; transform: translate(-50%, -40%) scale(1.15); } 100% { opacity: 0; transform: translate(calc(-50% + var(--x, 0px)), -220%) scale(.9); } }
  @keyframes rbIn { from { transform: translateY(140%) rotate(-12deg); } 60% { transform: translateY(-8%) rotate(3deg); } to { transform: none; } }

  /* плавающий Робик в углу */
  .rb-dock { position: fixed; right: 18px; bottom: 14px; z-index: 70; display: flex; flex-direction: column; align-items: flex-end; gap: 8px; pointer-events: none; transition: transform .6s cubic-bezier(.2,.7,.1,1), opacity .4s; }
  .rb-dock.off { transform: translateY(160%); opacity: 0; }
  .rb-dock > * { pointer-events: auto; }
  .rb-dock .rb { --rb-w: 104px; animation: rbIn .9s cubic-bezier(.2,.7,.1,1) both; }
  .rb-say { position: relative; max-width: 230px; background: #e7edf7; color: #121722; font: 700 14px/1.35 Onest, system-ui, sans-serif; padding: 10px 14px; border-radius: 14px 14px 4px 14px; box-shadow: 0 14px 34px rgba(0,0,0,.45); opacity: 0; transform: translateY(8px) scale(.9); transform-origin: 100% 100%; transition: opacity .3s, transform .45s cubic-bezier(.2,.7,.1,1); cursor: pointer; }
  .rb-say.on { opacity: 1; transform: none; }

  /* окно помощника */
  .rb-chat { position: fixed; right: 18px; bottom: 120px; z-index: 71; width: min(370px, calc(100vw - 24px)); max-height: min(560px, calc(100vh - 150px)); display: flex; flex-direction: column; background: #1a2130; color: #e7edf7; border: 1px solid #35415a; border-radius: 20px; box-shadow: 0 30px 70px rgba(0,0,0,.65); overflow: hidden; font: 500 15px/1.45 Onest, system-ui, sans-serif; opacity: 0; transform: translateY(16px) scale(.96); transform-origin: 100% 100%; pointer-events: none; transition: opacity .3s, transform .5s cubic-bezier(.2,.7,.1,1); }
  .rb-chat.open { opacity: 1; transform: none; pointer-events: auto; }
  .rb-chat header { display: flex; align-items: center; gap: 12px; padding: 12px 14px; border-bottom: 1px solid #283146; background: linear-gradient(135deg, rgba(133,180,245,.18), transparent); }
  .rb-chat header .rb { --rb-w: 56px; cursor: default; }
  .rb-chat header b { display: block; font-weight: 800; font-size: 16px; }
  .rb-chat header small { color: #9fd36a; font-size: 12px; }
  .rb-chat header small::before { content: "● "; }
  .rb-chat header button { margin-left: auto; width: 34px; height: 34px; border-radius: 50%; background: #283146; color: #e7edf7; border: 0; font-size: 20px; cursor: pointer; }
  .rb-log { flex: 1; overflow: auto; padding: 14px; display: flex; flex-direction: column; gap: 8px; overscroll-behavior: contain; }
  .rb-m { max-width: 85%; padding: 9px 13px; border-radius: 16px; animation: rbMsg .45s cubic-bezier(.2,.7,.1,1) both; white-space: pre-line; }
  .rb-m.bot { background: #283146; border-bottom-left-radius: 4px; align-self: flex-start; }
  .rb-m.me { background: #9ec5ff; color: #121722; font-weight: 700; border-bottom-right-radius: 4px; align-self: flex-end; }
  .rb-m a { color: #9ec5ff; text-decoration: underline; text-underline-offset: 3px; }
  .rb-typing { display: inline-flex; gap: 4px; padding: 4px 2px; }
  .rb-typing i { width: 7px; height: 7px; border-radius: 50%; background: #888; animation: rbDot 1s infinite; }
  .rb-typing i:nth-child(2) { animation-delay: .15s; } .rb-typing i:nth-child(3) { animation-delay: .3s; }
  @keyframes rbDot { 0%,60%,100% { transform: none; opacity: .5; } 30% { transform: translateY(-4px); opacity: 1; } }
  @keyframes rbMsg { from { opacity: 0; transform: translateY(10px) scale(.96); } to { opacity: 1; transform: none; } }
  .rb-q { display: flex; flex-wrap: wrap; gap: 6px; padding: 10px 12px 14px; border-top: 1px solid #283146; }
  .rb-q button { font: 700 13px/1.2 Onest, system-ui, sans-serif; color: #e7edf7; background: #222a3b; border: 1px solid #35415a; padding: 8px 11px; border-radius: 14px; cursor: pointer; transition: background .2s, border-color .2s, transform .3s cubic-bezier(.2,.7,.1,1); }
  .rb-q button:hover { border-color: #9ec5ff; transform: translateY(-2px); }
  @media (max-width: 680px) { .rb-dock { right: 10px; bottom: 8px; } .rb-dock .rb { --rb-w: 84px; } .rb-chat { right: 12px; bottom: 96px; } }
  @media (prefers-reduced-motion: reduce) { .rb *, .rb, .rb-dock, .rb-chat, .rb-say { animation: none !important; transition: none !important; } }
  `;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  // ---------- Сам Робик ----------
  function make(opts = {}) {
    const PX = window.RobikPX;
    const el = document.createElement("div");
    el.className = "rb"; if (opts.w) el.style.setProperty("--rb-w", opts.w + "px");
    el.innerHTML = `<div class="rb-shadow"></div><div class="rb-body"><canvas width="${PX.W}" height="${PX.H}" role="img" aria-label="Робик"></canvas></div><div class="rb-fx"></div>`;
    const cv = el.querySelector("canvas"), fx = el.querySelector(".rb-fx");
    let base = opts.pose || "idle", cur = "", tm = 0, loop = 0;
    const show = n => { if (n !== cur) { cur = n; PX.draw(cv, n); } };
    // покадровые анимации: махание, шаги, бег
    const LOOPS = { wave: [["wave0", 200], ["wave1", 200]], walk: [["walk0", 220], ["walk1", 220]], run: [["run0", 110], ["run1", 110]], wig: [["wig", 160], ["happy", 160]] };
    const stopLoop = () => { clearInterval(loop); loop = 0; };
    const playLoop = name => { stopLoop(); const f = LOOPS[name]; let i = 0; show(f[0][0]); if (reduce) return; loop = setInterval(() => { i = (i + 1) % f.length; show(f[i][0]); }, f[0][1]); };
    const pose = n => { stopLoop(); if (LOOPS[n]) playLoop(n); else show(n); };
    show(base);
    const api = {
      el,
      pose,
      base(n) { base = n; pose(n); },
      react(p, move, emo, ms = 1400) {
        clearTimeout(tm); pose(p);
        el.classList.remove("hop", "shake", "dash", "spin", "walk"); void el.offsetWidth;
        if (move && !reduce) el.classList.add(move);
        if (emo) [...emo].forEach((e, i) => { const s = document.createElement("i"); s.textContent = e; s.style.setProperty("--x", ((i - (emo.length - 1) / 2) * 26) + "px"); s.style.animationDelay = i * .12 + "s"; fx.appendChild(s); setTimeout(() => s.remove(), 1600 + i * 120); });
        tm = setTimeout(() => { pose(base); el.classList.remove("hop", "shake", "dash", "spin", "walk"); }, ms);
      },
      wave(ms = 2600) { clearTimeout(tm); playLoop("wave"); tm = setTimeout(() => pose(base), ms); },
      get busy() { return !!loop || cur !== base; },
    };
    // моргание
    if (!reduce) (function blink() { setTimeout(() => { if (cur === "idle" && !loop) { show("blink"); setTimeout(() => { if (cur === "blink") show("idle"); }, 130); if (Math.random() < .3) setTimeout(() => { if (cur === "idle") { show("blink"); setTimeout(() => { if (cur === "blink") show("idle"); }, 110); } }, 260); } blink(); }, 2200 + Math.random() * 2800); })();
    // иногда сам по себе шевелит лапками или прохаживается
    if (!reduce && opts.alive !== false) (function fidget() { setTimeout(() => { if (cur === base && base === "idle" && !loop && !el.matches(":hover")) { const r = Math.random(); if (r < .45) { pose("wig"); tm = setTimeout(() => pose(base), 900); } else { el.classList.add("walk"); pose("walk"); tm = setTimeout(() => { el.classList.remove("walk"); pose(base); }, 2400); } } fidget(); }, 6000 + Math.random() * 6000); })();
    return api;
  }

  const REACT = [
    ["love", "hop", null], ["shock", "shake", null], ["star", "spin", null], ["gamer", "hop", "🎮"],
    ["what", null, null], ["run", "dash", "💨"], ["wave", null, "👋"], ["squint", "shake", "😏"], ["walk", "walk", null], ["wig", "hop", null],
  ];
  let ri = 0;
  const RA = (...a) => (window.RA = window.RA || []).push(a);
  const randomReact = r => { RA("tap"); RA("react", ri % REACT.length); const [p, m, e] = REACT[ri++ % REACT.length]; r.react(p, m, e, m === "walk" ? 2400 : 1400); };

  // ---------- Помощник ----------
  const link = (href, t) => `<a href="${href}" target="_blank" rel="noopener">${t}</a>`;
  const gameUrl = g => `${BASE}games/${encodeURIComponent(g.id)}/index.html`;
  const channels = () => [SITE.telegram && link(SITE.telegram, "Telegram"), SITE.max && link(SITE.max, "Max"), SITE.tiktok && link(SITE.tiktok, "TikTok")].filter(Boolean).join(", ");
  const FAQ = [
    { q: "Во что поиграть? 🎲", pose: "gamer", a: () => { const g = GAMES[Math.floor(Math.random() * GAMES.length)]; return g ? `Попробуй «${g.title}»!\n${g.desc}\n\n${link(gameUrl(g), "Играть →")}` : "Скоро тут будут игры!"; } },
    { q: "Это бесплатно?", pose: "happy", a: () => "Да! Все игры бесплатные и без регистрации. Просто нажимай на игру — она откроется в новой вкладке." },
    { q: "Как играть на телефоне? 📱", pose: "what", a: () => "В каждой игре при запуске можно выбрать 📱 телефон или 💻 компьютер. На телефоне появятся кнопки на экране.\nА в меню ☰ можно включить полный экран." },
    { q: "Куда сохраняется прогресс?", pose: "squint", a: () => "Прогресс хранится в твоём браузере на этом устройстве. Если очистить данные сайта или зайти с другого телефона — начнёшь заново.\nОблачные сохранения скоро будут!" },
    { q: "Когда онлайн? 🌐", pose: "run", a: () => "Готовлю онлайн-гонки 1 на 1 в Day City и общий «Мой город». Следи за разделом «Скоро» и новостями!" },
    { q: "Игра тормозит 🐢", pose: "shock", a: () => "Попробуй так:\n• закрой лишние вкладки;\n• в Day City выбери графику пониже в настройках;\n• обнови страницу (на компьютере Ctrl+F5).\nЕсли не помогло — напиши в канал, разберусь!" },
    { q: "Нашёл баг 🐞", pose: "what", a: () => `Спасибо! Напиши, в какой игре и что случилось, в ${channels() || "канал"} — я починю.` },
    { q: "Где новости?", pose: "love", a: () => `Все новости — на этой странице в разделе «Новости» и в колокольчике 🔔.\nА ещё подписывайся: ${channels()}` },
    { q: "Кто ты такой? 🦎", pose: "love", a: () => "Я Робик — аксолотль и талисман этих игр! Помогаю найти игру и отвечаю на вопросы. Нажми на меня — увидишь, что я умею 💙" },
  ];

  let dockR, chatEl, logEl, qEl, sayEl, open = false, typing = false;
  function buildChat() {
    chatEl = document.createElement("div");
    chatEl.className = "rb-chat"; chatEl.setAttribute("role", "dialog"); chatEl.setAttribute("aria-label", "Помощник Робик");
    chatEl.innerHTML = `<header><div class="rb-av"></div><div><b>Робик</b><small>на связи</small></div><button type="button" aria-label="Закрыть">×</button></header><div class="rb-log" aria-live="polite" data-lenis-prevent></div><div class="rb-q"></div>`;
    const av = make({ w: 56, pose: "happy" }); av.el.style.cursor = "default"; chatEl.querySelector(".rb-av").replaceWith(av.el);
    chatEl._av = av;
    logEl = chatEl.querySelector(".rb-log"); qEl = chatEl.querySelector(".rb-q");
    chatEl.querySelector("header button").onclick = () => toggle(false);
    qEl.innerHTML = FAQ.map((f, i) => `<button type="button" data-i="${i}">${f.q}</button>`).join("");
    qEl.addEventListener("click", e => { const b = e.target.closest("button"); if (b) ask(FAQ[+b.dataset.i]); });
    document.body.appendChild(chatEl);
    say("Привет! Я Робик 👋\nВыбери вопрос внизу — я отвечу.");
  }
  const msg = (html, who) => { const m = document.createElement("div"); m.className = "rb-m " + who; m.innerHTML = html; logEl.appendChild(m); logEl.scrollTop = logEl.scrollHeight; return m; };
  function say(t) { msg(t, "bot"); }
  function ask(f) {
    if (typing) return; typing = true;
    msg(f.q.replace(/[<>&]/g, ""), "me"); RA("faq", FAQ.indexOf(f));
    const t = msg(`<span class="rb-typing"><i></i><i></i><i></i></span>`, "bot");
    chatEl._av.pose("gamer");
    setTimeout(() => { t.innerHTML = f.a(); logEl.scrollTop = logEl.scrollHeight; chatEl._av.react(f.pose || "happy", "hop", null, 1600); if (dockR) dockR.react(f.pose || "happy", "hop", null, 1600); typing = false; }, 700 + Math.random() * 500);
  }
  function toggle(o) {
    open = o ?? !open; if (open && !chatEl) buildChat();
    if (chatEl) chatEl.classList.toggle("open", open);
    if (open) hideSay();
  }
  let sayT = 0;
  function bubble(t, ms = 4200) { if (!sayEl) return; sayEl.textContent = t; sayEl.classList.add("on"); clearTimeout(sayT); sayT = setTimeout(hideSay, ms); }
  function hideSay() { if (sayEl) sayEl.classList.remove("on"); }

  function dock() {
    const d = document.createElement("div"); d.className = "rb-dock";
    sayEl = document.createElement("div"); sayEl.className = "rb-say"; sayEl.onclick = () => toggle(true);
    dockR = make({ w: 104 });
    dockR.el.setAttribute("role", "button"); dockR.el.setAttribute("tabindex", "0"); dockR.el.setAttribute("aria-label", "Робик-помощник: открыть вопросы");
    const tap = () => { randomReact(dockR); toggle(); };
    dockR.el.addEventListener("click", tap);
    dockR.el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(); } });
    dockR.el.addEventListener("mouseenter", () => { if (!open) dockR.react("happy", null, null, 900); });
    d.append(sayEl, dockR.el); document.body.appendChild(d);
    // засыпает, если долго ничего не происходит
    let idleT = 0;
    const wake = () => { if (dockR._sleep) { dockR._sleep = false; dockR.el.classList.remove("sleepy"); dockR.base("idle"); dockR.react("shock", "hop", "!", 900); } clearTimeout(idleT); idleT = setTimeout(() => { if (!open) { dockR._sleep = true; dockR.el.classList.add("sleepy"); dockR.base("sleep"); } }, 45000); };
    ["pointermove", "keydown", "scroll", "touchstart"].forEach(e => addEventListener(e, wake, { passive: true })); wake();
    // быстрая прокрутка — бежит
    let ly = scrollY, st = 0;
    addEventListener("scroll", () => { const v = Math.abs(scrollY - ly); ly = scrollY; if (v > 60 && !open && !dockR._sleep) { dockR.pose("run"); clearTimeout(st); st = setTimeout(() => dockR.pose("idle"), 350); } }, { passive: true });
    return d;
  }

  window.Robik = { make, react: randomReact, open: () => toggle(true), bubble, mount: () => {
    const d = dock();
    // в углу появляется, когда большой Робик с первого экрана ушёл из вида
    const hero = document.querySelector("[data-robik-hero]");
    if (hero && "IntersectionObserver" in window) {
      d.classList.add("off");
      new IntersectionObserver(es => es.forEach(e => { d.classList.toggle("off", e.isIntersecting && !open); }), { threshold: .15 }).observe(hero);
    } else {
      setTimeout(() => { dockR.wave(); bubble("Привет! Я Робик 👋 Нажми, если нужна помощь"); }, 900);
    }
    let shown = false;
    addEventListener("scroll", () => { if (!shown && scrollY > innerHeight * .9) { shown = true; setTimeout(() => { dockR.wave(1800); bubble("Есть вопрос? Жми на меня!"); }, 500); } }, { passive: true });
  } };
})();
