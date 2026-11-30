/* =====================================================================
   Общая панель для игр Робика:
   • выбор интерфейса «📱 Телефон / 💻 Компьютер» (при первом запуске
     и в любой момент из меню ☰);
   • меню ☰: «← Все игры», смена интерфейса, полный экран;
   • телефонный режим для каждой игры (экранные кнопки, крупный UI).
   Подключение: <script src="../shared/gamebar.js" data-game="day-city"></script>
   Параметр data-picker="off" — без выбора интерфейса (если он есть в игре).
   ===================================================================== */
(function () {
  "use strict";
  const me = document.currentScript;
  const GAME = (me && me.dataset.game) || "game";
  const PICKER = !(me && me.dataset.picker === "off");
  const KEY = "robik-ui:" + GAME;
  const html = document.documentElement;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  };
  const isTouchDevice = matchMedia("(pointer: coarse)").matches || ("ontouchstart" in window && Math.min(screen.width, screen.height) < 820);
  let mode = PICKER ? store.get(KEY) : null;
  const listeners = [];
  function apply(m) {
    mode = m;
    html.classList.toggle("ui-phone", m === "phone");
    html.classList.toggle("ui-pc", m === "pc");
    listeners.forEach(f => { try { f(m); } catch (e) { console.error(e); } });
    const b = document.getElementById("rgbUi");
    if (b) b.innerHTML = m === "phone" ? "📱 Интерфейс: телефон" : "💻 Интерфейс: компьютер";
  }
  window.RobikUI = { get mode() { return mode; }, set(m) { store.set(KEY, m); apply(m); }, on(f) { listeners.push(f); if (mode) f(mode); } };

  /* ---------- Общие стили ---------- */
  const css = `
  #rgb{position:fixed;z-index:2147483000;top:50%;right:0;transform:translateY(-50%);font:600 15px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#fff}
  #rgb.left{right:auto;left:0}
  #rgbBtn{width:34px;height:52px;border:1px solid #ffffff2e;border-right:0;border-radius:14px 0 0 14px;background:rgba(14,16,24,.72);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:#fff;font-size:18px;cursor:pointer;display:grid;place-items:center;opacity:.75;transition:opacity .2s,width .2s}
  #rgb.left #rgbBtn{border-radius:0 14px 14px 0;border:1px solid #ffffff2e;border-left:0}
  #rgbBtn:hover,#rgb.open #rgbBtn{opacity:1;width:40px}
  #rgbMenu{position:absolute;top:50%;right:46px;transform:translateY(-50%) scale(.96);opacity:0;pointer-events:none;transition:opacity .16s,transform .16s;display:flex;flex-direction:column;gap:6px;min-width:230px;padding:10px;border-radius:16px;background:rgba(14,16,24,.92);border:1px solid #ffffff26;box-shadow:0 20px 50px #0009;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
  #rgb.left #rgbMenu{right:auto;left:46px}
  #rgb.open #rgbMenu{opacity:1;transform:translateY(-50%);pointer-events:auto}
  #rgbMenu a,#rgbMenu button{display:flex;align-items:center;gap:8px;text-align:left;width:100%;padding:11px 12px;border-radius:10px;border:0;background:#ffffff0d;color:#fff;font:inherit;text-decoration:none;cursor:pointer}
  #rgbMenu a:hover,#rgbMenu button:hover{background:#ffffff1f}
  #rgbMenu small{display:block;color:#9aa6b8;font-size:12px;padding:2px 4px 0}
  #rgp{position:fixed;inset:0;z-index:2147483001;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(5,6,12,.72);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);font:16px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;color:#fff}
  #rgp .bx{width:min(560px,100%);background:linear-gradient(160deg,#171a2a,#0e1018);border:1px solid #ffffff22;border-radius:22px;padding:24px;box-shadow:0 30px 90px #000b}
  #rgp h2{margin:0 0 4px;font-size:24px;font-weight:900}
  #rgp p{margin:0 0 18px;color:#a4adc0;font-size:14px}
  #rgp .cs{display:grid;grid-template-columns:1fr 1fr;gap:12px}
  #rgp .c{position:relative;text-align:left;cursor:pointer;border-radius:16px;padding:18px 16px;background:#ffffff0b;border:1.5px solid #ffffff1f;color:#fff;font:inherit;transition:transform .15s,border-color .15s,background .15s}
  #rgp .c:hover{transform:translateY(-2px);border-color:#ffffff55;background:#ffffff14}
  #rgp .c.rec{border-color:#ff6b4a;background:linear-gradient(160deg,#ff6b4a22,#ffffff08)}
  #rgp .c b{display:block;font-size:19px;margin:8px 0 4px}
  #rgp .c span{font-size:34px}
  #rgp .c small{display:block;color:#a4adc0;font-size:13px}
  #rgp .c i{position:absolute;top:10px;right:10px;font-style:normal;font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;background:#ff6b4a;color:#fff;padding:3px 8px;border-radius:999px}
  #rgp .ft{margin-top:14px;color:#7d869a;font-size:12px;text-align:center}
  @media(max-width:480px){#rgp .cs{grid-template-columns:1fr}}
  /* Общий телефонный режим */
  html.ui-phone, html.ui-phone body{-webkit-tap-highlight-color:transparent}
  html.ui-phone button{touch-action:manipulation}
  `;
  const GAME_CSS = {
    "day-city": `
      html.ui-phone #hint{display:none!important}
      #rtc{display:none}
      html.ui-phone.dc-race #rtc{display:block}
      #rtc{position:fixed;inset:0;z-index:30;pointer-events:none;user-select:none;-webkit-user-select:none}
      #rtc .k{pointer-events:auto;position:absolute;display:grid;place-items:center;border-radius:20px;background:rgba(14,16,24,.42);border:1.5px solid #ffffff3a;color:#fff;font:900 15px system-ui,sans-serif;letter-spacing:.04em;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);touch-action:none}
      #rtc .k.on{background:rgba(255,122,61,.55);border-color:#ffb08a}
      #rtc .k span{font-size:26px;line-height:1}
      /* --s — размер кнопки, подстраивается под ширину экрана */
      #rtc{--s:clamp(64px,21vw,96px);--g:8px;--l:max(12px,env(safe-area-inset-left));--r:max(12px,env(safe-area-inset-right));--b:max(18px,env(safe-area-inset-bottom))}
      #rtcL{left:var(--l);bottom:var(--b);width:var(--s);height:var(--s)}
      #rtcR{left:calc(var(--l) + var(--s) + var(--g));bottom:var(--b);width:var(--s);height:var(--s)}
      #rtcG{right:var(--r);bottom:var(--b);width:var(--s);height:calc(var(--s) * 1.4);background:rgba(36,160,90,.45)!important}
      #rtcB{right:var(--r);bottom:calc(var(--b) + var(--s) * 1.4 + var(--g));width:var(--s);height:calc(var(--s) * .8);background:rgba(200,50,50,.42)!important;font-size:12px}
      #rtcB span{font-size:20px}
      #rtcN{right:calc(var(--r) + var(--s) + var(--g));bottom:var(--b);width:calc(var(--s) * .85);height:calc(var(--s) * .7);font-size:12px}
      #rtcH{right:calc(var(--r) + var(--s) + var(--g));bottom:calc(var(--b) + var(--s) * .7 + var(--g));width:calc(var(--s) * .85);height:calc(var(--s) * .62);font-size:12px}
      #rtcC,#rtcM,#rtcE{bottom:calc(var(--b) + var(--s) + var(--g));height:42px;font-size:14px;border-radius:14px}
      #rtcC{left:var(--l);width:calc(var(--s) * .62)}
      #rtcM{left:calc(var(--l) + var(--s) * .62 + var(--g));width:calc(var(--s) * .62)}
      #rtcE{left:calc(var(--l) + var(--s) * 1.24 + var(--g) * 2);width:calc(var(--s) * .76 - var(--g))}
      html.ui-phone #tools{display:none!important}
      html.ui-phone #menu .chip, html.ui-phone #menu .tab{min-height:40px}
    `,
    "my-city": `
      html.ui-phone #help{display:none!important}
      html.ui-phone #fab button{padding:11px 15px!important;font-size:18px!important;min-width:52px!important;border-radius:14px!important}
      html.ui-phone #top button{min-height:40px}
      html.ui-phone canvas{touch-action:none}
    `,
    "war-of-island": `
      html.ui-phone #hint{display:none!important}
      html.ui-phone canvas{touch-action:manipulation}
      /* Кнопки боя — под полем, а не поверх него */
      #battleBar{position:static!important;inset:auto!important;display:flex;flex-wrap:wrap;justify-content:center;gap:6px!important;margin:8px 0 2px;max-width:none!important}
      #battleBar.hidden{display:none!important}
      #battleBar button{flex:0 1 auto!important;min-height:38px!important;height:auto!important;padding:7px 14px!important;font-size:13px!important;line-height:1.2}
      @media (max-width:700px){
        #battleBar{gap:5px!important;margin-top:6px}
        #battleBar button{flex:1 1 28%!important;min-height:40px!important;font-size:12px!important;padding:6px 8px!important}
      }
      /* Телефон горизонтально: поле по высоте экрана, чтобы кнопки помещались под ним */
      @media (max-height:520px) and (orientation:landscape){
        #stage{text-align:center}
        #cv{width:auto!important;max-width:100%!important;height:calc(100vh - 60px)!important;max-height:none!important;margin:0 auto}
        #battleBar{margin-top:5px}
        #battleBar button{min-height:36px!important;padding:5px 12px!important}
      }
    `,
    "tribe-kingdom": `
      html.ui-phone #c{touch-action:none}
      #tkHandle::before,#tkHandle::after,#tkTabs button::before,#tkTabs button::after,#rgb button::before,#rgb button::after,#rgp button::before,#rgp button::after{content:none!important;display:none!important}
      /* ПК: ручка «Свернуть панель» — чтобы во время боя видеть всё поле */
      #tkHandle{all:unset;box-sizing:border-box;position:fixed;z-index:7;left:50%;transform:translateX(-50%);bottom:280px;padding:4px 18px;border-radius:10px 10px 0 0;background:linear-gradient(180deg,rgba(48,20,22,.98),rgba(30,12,14,.98));border:2px solid #8a6a3a;border-bottom:0;color:#f0c674;font:800 12px system-ui,sans-serif;cursor:pointer;white-space:nowrap;box-shadow:0 -4px 12px rgba(0,0,0,.4)}
      #tkHandle:hover{color:#ffe29a}
      html.tk-fold #pn{display:none!important}
      html.tk-fold #tkHandle{bottom:max(10px,env(safe-area-inset-bottom));border-radius:12px;border-bottom:2px solid #8a6a3a;padding:9px 20px}
      html.tk-fold #minimap{bottom:60px!important}
      html.ui-phone #tkHandle{display:none}
      /* Телефон: вместо большой панели — строка вкладок, раздел выезжает снизу */
      #tkTabs{display:none}
      html.ui-phone #tkTabs{display:flex}
      #tkTabs{position:fixed;left:0;right:0;bottom:0;z-index:8;gap:4px;padding:5px 6px calc(5px + env(safe-area-inset-bottom,0px));background:linear-gradient(180deg,rgba(34,14,16,.97),rgba(8,4,6,.99));border-top:2px solid #8a6a3a;box-shadow:0 -6px 20px rgba(0,0,0,.5)}
      #tkTabs button{all:unset;box-sizing:border-box;flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 2px;border-radius:10px;color:#e8d8c0;font:700 10.5px system-ui,sans-serif;text-align:center;cursor:pointer;-webkit-tap-highlight-color:transparent}
      #tkTabs button b{font-size:18px;line-height:1.1;font-weight:400}
      #tkTabs button span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      #tkTabs button.on{background:rgba(201,162,39,.22);color:#ffd970}
      #tkTabs button.ord{background:#c9a227;color:#2a1a00}
      html.ui-phone #pn{display:none;bottom:var(--tkTabH,56px)!important;height:min(46vh,300px)!important;padding:10px 12px!important;border-radius:16px 16px 0 0;border:2px solid #8a6a3a;border-bottom:0}
      html.ui-phone.tk-sheet #pn{display:block}
      html.ui-phone #pn .shop-scroll{overflow:hidden}
      html.ui-phone #pn .shop-col{display:none!important;width:100%!important;min-width:0!important;flex:1 1 100%!important;border:0!important;padding:0!important}
      html.ui-phone #pn .shop-col.tk-on{display:flex!important}
      html.ui-phone #top{flex-wrap:nowrap;overflow-x:auto;pointer-events:auto;scrollbar-width:none;padding:4px 6px}
      html.ui-phone #top::-webkit-scrollbar{display:none}
      html.ui-phone #top > *{flex:0 0 auto;white-space:nowrap}
      html.ui-phone #top span{font-size:11px;padding:3px 7px}
      html.ui-phone #hudRight{display:none;top:calc(44px + env(safe-area-inset-top,0px))}
      html.ui-phone.tk-more #hudRight{display:flex}
      html.ui-phone #minimap{width:88px!important;height:88px!important;right:auto!important;left:8px!important;bottom:auto!important;top:calc(44px + env(safe-area-inset-top,0px))!important}
      @media (max-height:500px){
        html.ui-phone #pn{height:min(50vh,190px)!important;padding:6px 10px!important}
        #tkTabs button{flex-direction:row;justify-content:center;gap:5px;padding:7px 2px}
        #tkTabs button b{font-size:15px}
      }
    `,
    "bob": ``,
  };
  const st = document.createElement("style");
  st.textContent = css + (GAME_CSS[GAME] || "");
  (document.head || document.documentElement).appendChild(st);

  /* ---------- Меню ☰ ---------- */
  function buildBar() {
    const side = (me && me.dataset.side) === "left" ? "left" : "right";
    const fsOk = !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
    const bar = document.createElement("div");
    bar.id = "rgb"; if (side === "left") bar.className = "left";
    bar.innerHTML = `<button id="rgbBtn" type="button" aria-label="Меню" aria-expanded="false">☰</button>
      <div id="rgbMenu" role="menu">
        <a href="../../index.html" role="menuitem">← Все игры Робика</a>
        ${PICKER ? `<button type="button" id="rgbUi" role="menuitem"></button><small>Нажмите, чтобы сменить</small>` : ""}
        ${fsOk ? `<button type="button" id="rgbFs" role="menuitem">⛶ Полный экран</button>` : ""}
      </div>`;
    document.body.appendChild(bar);
    const btn = bar.querySelector("#rgbBtn");
    const toggle = o => { bar.classList.toggle("open", o); btn.setAttribute("aria-expanded", String(o)); };
    btn.addEventListener("click", e => { e.stopPropagation(); toggle(!bar.classList.contains("open")); });
    document.addEventListener("pointerdown", e => { if (!bar.contains(e.target)) toggle(false); }, true);
    bar.addEventListener("keydown", e => e.stopPropagation());
    if (PICKER) bar.querySelector("#rgbUi").addEventListener("click", () => { toggle(false); showPicker(); });
    if (fsOk) bar.querySelector("#rgbFs").addEventListener("click", () => {
      toggle(false);
      const d = document, el = d.documentElement;
      if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
      else (el.requestFullscreen || el.webkitRequestFullscreen).call(el);
    });
    if (mode) apply(mode);
  }

  /* ---------- Выбор интерфейса ---------- */
  function showPicker() {
    if (document.getElementById("rgp")) return;
    const rec = isTouchDevice ? "phone" : "pc";
    const p = document.createElement("div");
    p.id = "rgp";
    p.innerHTML = `<div class="bx" role="dialog" aria-label="Выбор интерфейса">
      <h2>Где будешь играть?</h2>
      <p>Подстроим управление и кнопки под твоё устройство.</p>
      <div class="cs">
        <button class="c ${rec === "phone" ? "rec" : ""}" data-m="phone">${rec === "phone" ? "<i>Рекомендуем</i>" : ""}<span>📱</span><b>Телефон</b><small>Крупные кнопки и управление пальцами</small></button>
        <button class="c ${rec === "pc" ? "rec" : ""}" data-m="pc">${rec === "pc" ? "<i>Рекомендуем</i>" : ""}<span>💻</span><b>Компьютер</b><small>Клавиатура и мышь</small></button>
      </div>
      <div class="ft">Сменить можно в любой момент: кнопка ☰ сбоку экрана</div>
    </div>`;
    p.addEventListener("click", e => {
      const b = e.target.closest("[data-m]"); if (!b) return;
      window.RobikUI.set(b.dataset.m); p.remove();
    });
    p.addEventListener("keydown", e => e.stopPropagation());
    document.body.appendChild(p);
  }

  /* ---------- Телефонный режим: Day City ---------- */
  function setupDayCity() {
    const keys = [
      ["rtcL", "ArrowLeft", "<span>◀</span>"], ["rtcR", "ArrowRight", "<span>▶</span>"],
      ["rtcG", "KeyW", "<span>⛽</span>ГАЗ"], ["rtcB", "KeyS", "<span>🛑</span>ТОРМОЗ"],
      ["rtcN", "ShiftLeft", "⚡ НИТРО"], ["rtcH", "Space", "✋ РУЧНИК"],
      ["rtcC", "KeyC", "🎥"], ["rtcM", "KeyM", "🗺"], ["rtcE", "Escape", "⏸"],
    ];
    const box = document.createElement("div");
    box.id = "rtc";
    box.innerHTML = keys.map(([id, , label]) => `<div class="k" id="${id}">${label}</div>`).join("");
    document.body.appendChild(box);
    const keyName = c => c === "Space" ? " " : c === "Escape" ? "Escape" : c.startsWith("Key") ? c.slice(3).toLowerCase() : c;
    const send = (type, code) => window.dispatchEvent(new KeyboardEvent(type, { code, key: keyName(code), bubbles: true }));
    keys.forEach(([id, code]) => {
      const el = document.getElementById(id);
      const tap = code === "KeyC" || code === "KeyM" || code === "Escape";
      let down = false;
      const press = e => { e.preventDefault(); if (down) return; down = true; el.classList.add("on"); try { el.setPointerCapture(e.pointerId); } catch (x) {} send("keydown", code); if (tap) setTimeout(() => release(), 60); };
      const release = () => { if (!down) return; down = false; el.classList.remove("on"); send("keyup", code); };
      el.addEventListener("pointerdown", press);
      ["pointerup", "pointercancel", "lostpointercapture"].forEach(t => el.addEventListener(t, release));
      el.addEventListener("contextmenu", e => e.preventDefault());
    });
    // Кнопки показываем только во время заезда
    setInterval(() => {
      let racing = false;
      try { racing = (0, eval)("typeof mode!=='undefined'&&mode==='race'&&!(typeof FOOT!=='undefined'&&FOOT)"); } catch (e) {}
      html.classList.toggle("dc-race", racing);
    }, 250);
  }

  /* ---------- Телефонный режим: Племя и Королевство ---------- */
  function setupTribe() {
    // ПК: ручка «Свернуть / показать панель»
    const handle = document.createElement("button");
    handle.id = "tkHandle"; handle.type = "button";
    const syncHandle = () => { handle.textContent = html.classList.contains("tk-fold") ? "▴ Показать панель" : "▾ Свернуть панель"; };
    handle.addEventListener("click", () => { html.classList.toggle("tk-fold"); syncHandle(); });
    syncHandle(); document.body.appendChild(handle);

    // Телефон: строка вкладок внизу, раздел панели выезжает по нажатию
    const cols = [...document.querySelectorAll("#pn .shop-col")];
    const names = [["👥", "Работы"], ["⭐", "Эпоха"], ["🏗", "Стройка"], ["⚔", "Войско"]];
    const tabs = document.createElement("div");
    tabs.id = "tkTabs";
    tabs.innerHTML = `<button type="button" data-k="ord"><b>👆</b><span>Выбор</span></button>` +
      names.map((n, i) => `<button type="button" data-k="${i}"><b>${n[0]}</b><span>${n[1]}</span></button>`).join("") +
      `<button type="button" data-k="more"><b>⋯</b><span>Меню</span></button>`;
    document.body.appendChild(tabs);
    let order = false, active = -1;
    const setTab = i => {
      active = active === i ? -1 : i;
      cols.forEach((c, j) => c.classList.toggle("tk-on", j === active));
      html.classList.toggle("tk-sheet", active >= 0);
      tabs.querySelectorAll("[data-k]").forEach(b => { if (/^\d$/.test(b.dataset.k)) b.classList.toggle("on", +b.dataset.k === active); });
    };
    tabs.addEventListener("click", e => {
      const b = e.target.closest("[data-k]"); if (!b) return;
      const k = b.dataset.k;
      if (k === "ord") {
        order = !order; b.classList.toggle("ord", order);
        b.innerHTML = order ? "<b>🎯</b><span>Приказ</span>" : "<b>👆</b><span>Выбор</span>";
        return;
      }
      if (k === "more") { b.classList.toggle("on", html.classList.toggle("tk-more")); return; }
      setTab(+k);
    });
    // Выбрали здание в «Стройке» — прячем раздел, чтобы было куда поставить
    const bl = document.getElementById("bl");
    if (bl) bl.addEventListener("click", () => { if (html.classList.contains("ui-phone") && active === 2) setTimeout(() => setTab(2), 120); });
    const syncTabH = () => { if (tabs.offsetHeight) html.style.setProperty("--tkTabH", tabs.offsetHeight + "px"); };
    setInterval(syncTabH, 1000); syncTabH();
    // В режиме «Приказ» касание = правая кнопка мыши (двигать карту / отдать приказ)
    const cv = () => document.getElementById("c");
    const touches = new Map(); let pinch = 0;
    const copy = (e, extra) => new PointerEvent(e.type, Object.assign({
      bubbles: true, cancelable: true, clientX: e.clientX, clientY: e.clientY, screenX: e.screenX, screenY: e.screenY,
      pointerId: e.pointerId, pointerType: "mouse", isPrimary: true,
    }, extra));
    const handler = e => {
      const c = cv();
      if (!c || e.target !== c || !html.classList.contains("ui-phone") || e.pointerType === "mouse" || !e.isTrusted) return;
      // Щипок двумя пальцами — масштаб (колёсико)
      if (e.type === "pointerdown") touches.set(e.pointerId, e);
      if (e.type === "pointermove" && touches.has(e.pointerId)) touches.set(e.pointerId, e);
      if (e.type === "pointerup" || e.type === "pointercancel") touches.delete(e.pointerId);
      if (touches.size >= 2) {
        e.stopImmediatePropagation(); e.preventDefault();
        const [a, b] = [...touches.values()];
        const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
        if (pinch) c.dispatchEvent(new WheelEvent("wheel", { bubbles: true, cancelable: true, clientX: (a.clientX + b.clientX) / 2, clientY: (a.clientY + b.clientY) / 2, deltaY: (pinch - d) * 3 }));
        pinch = d; return;
      }
      pinch = 0;
      if (!order) return;
      e.stopImmediatePropagation(); e.preventDefault();
      if (e.type === "pointerdown") c.dispatchEvent(copy(e, { button: 2, buttons: 2 }));
      else if (e.type === "pointermove") c.dispatchEvent(copy(e, { button: -1, buttons: 2 }));
      else c.dispatchEvent(copy(e, { button: 2, buttons: 0 }));
    };
    ["pointerdown", "pointermove", "pointerup", "pointercancel"].forEach(t => window.addEventListener(t, handler, true));
  }

  function start() {
    buildBar();
    if (GAME === "day-city") setupDayCity();
    if (GAME === "tribe-kingdom") setupTribe();
    if (PICKER && !mode) showPicker();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
