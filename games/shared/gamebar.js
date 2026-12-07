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
  // интерфейс выбирается сам по устройству; ручной выбор помним только для этого типа устройства
  // (раньше «Компьютер», выбранный один раз, оставался и на телефоне — и кнопок не было)
  const DEV = isTouchDevice ? "touch" : "mouse";
  let mode = null;
  if (PICKER) { const sv = store.get(KEY + ":" + DEV); mode = sv === "phone" || sv === "pc" ? sv : (isTouchDevice ? "phone" : "pc"); }
  const listeners = [];
  function apply(m) {
    mode = m;
    html.classList.toggle("ui-phone", m === "phone");
    html.classList.toggle("ui-pc", m === "pc");
    listeners.forEach(f => { try { f(m); } catch (e) { console.error(e); } });
    const b = document.getElementById("rgbUi");
    if (b) b.innerHTML = m === "phone" ? "📱 Интерфейс: телефон" : "💻 Интерфейс: компьютер";
  }
  window.RobikUI = { get mode() { return mode; }, set(m) { store.set(KEY + ":" + DEV, m); apply(m); }, on(f) { listeners.push(f); if (mode) f(mode); } };
  if (mode) apply(mode);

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
  /* телефон: ☰ поуже и под окнами игр (обучение, меню), чтобы не закрывал кнопки и текст */
  html.ui-phone #rgb{z-index:7000}
  html.ui-phone .rt-help{transform:translateY(-50%) scale(.78);opacity:.85}
  html.ui-phone #rgbBtn{width:26px;height:46px;font-size:15px;opacity:.6}
  html.ui-phone #rgb.open #rgbBtn{width:34px;opacity:1}
  /* Общий телефонный режим */
  html.ui-phone, html.ui-phone body{-webkit-tap-highlight-color:transparent}
  html.ui-phone button{touch-action:manipulation}
  `;
  const GAME_CSS = {
    "day-city": `
      html.ui-phone #hint{display:none!important}
      html.ui-phone #tools{display:none!important}
      html.ui-phone #menu .chip, html.ui-phone #menu .tab{min-height:40px}
      /* во время игры на телефоне прячем ☰ и «Справку» — пауза через ⏸ */
      html.ui-phone.dc-play #rgb, html.ui-phone.dc-play .rt-help{display:none!important}
      #rtc{display:none;position:fixed;inset:0;z-index:30;pointer-events:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;
        --k:1;--s:calc(clamp(60px,24vh,100px) * var(--k));--g:8px;--l:max(12px,env(safe-area-inset-left));--r:max(12px,env(safe-area-inset-right));--b:max(14px,env(safe-area-inset-bottom));--a:.42}
      @media (orientation:portrait){#rtc{--s:calc(clamp(60px,21vw,96px) * var(--k))}}
      html.ui-phone.dc-play #rtc{display:block}
      #rtc .k{pointer-events:auto;position:absolute;display:grid;place-items:center;align-content:center;gap:2px;border-radius:20px;background:rgba(14,16,24,var(--a));border:1.5px solid #ffffff40;color:#fff;font:900 13px system-ui,sans-serif;letter-spacing:.04em;text-shadow:0 1px 3px #000a;touch-action:none;box-sizing:border-box;transition:transform .06s,background .06s}
      #rtc .k.on{background:rgba(255,122,61,.6);border-color:#ffb08a;transform:scale(.95)}
      #rtc .k span{font-size:24px;line-height:1}
      #rtc .dv,#rtc .ft{display:none}
      html.dc-drive #rtc .dv, html.dc-foot #rtc .ft{display:grid}
      html.dc-drive #rtc #tTop, html.dc-foot #rtc #tTop{display:flex}
      /* езда: руль-слайдер слева, педали справа */
      #tSt{left:var(--l);bottom:var(--b);width:min(42vw,calc(var(--s) * 3.3));height:calc(var(--s) * 1.05);border-radius:999px!important}
      #tSt .rail{position:absolute;left:14%;right:14%;top:50%;height:6px;margin-top:-3px;border-radius:3px;background:#ffffff30}
      #tSt .knob{position:absolute;left:50%;top:50%;width:calc(var(--s) * .78);height:calc(var(--s) * .78);margin:calc(var(--s) * -.39) 0 0 calc(var(--s) * -.39);border-radius:50%;background:rgba(255,255,255,.22);border:2px solid #ffffffaa;display:grid;place-items:center;font-size:26px}
      #tSt .lbl{position:absolute;bottom:4px;left:0;right:0;text-align:center;font-size:10px;font-weight:800;opacity:.7}
      #tSL,#tSR{bottom:var(--b);width:var(--s);height:var(--s)}
      #tSL{left:var(--l)} #tSR{left:calc(var(--l) + var(--s) + var(--g))}
      html.st-btn #tSt, html:not(.st-btn) #tSL, html:not(.st-btn) #tSR{display:none!important}
      html.st-tilt #tSt .lbl::after{content:" · наклон"}
      #tGas{right:var(--r);bottom:var(--b);width:var(--s);height:calc(var(--s) * 1.4);background:rgba(36,160,90,.5)!important}
      #tBrk{right:calc(var(--r) + var(--s) + var(--g));bottom:var(--b);width:var(--s);height:calc(var(--s) * .9);background:rgba(200,50,50,.45)!important}
      #tHb{right:calc(var(--r) + var(--s) + var(--g));bottom:calc(var(--b) + var(--s) * .9 + var(--g));width:var(--s);height:calc(var(--s) * .62)}
      #tNit{right:var(--r);bottom:calc(var(--b) + var(--s) * 1.4 + var(--g));width:var(--s);height:calc(var(--s) * .62);background:rgba(60,110,255,.45)!important}
      /* пешком: стик слева, огонь справа */
      #tJoy{left:var(--l);bottom:var(--b);width:calc(var(--s) * 1.6);height:calc(var(--s) * 1.6);border-radius:50%!important}
      #tJoy .knob{position:absolute;left:50%;top:50%;width:44%;height:44%;margin:-22% 0 0 -22%;border-radius:50%;background:rgba(255,255,255,.25);border:2px solid #ffffffaa}
      #tFire{right:var(--r);bottom:var(--b);width:calc(var(--s) * 1.15);height:calc(var(--s) * 1.15);border-radius:50%!important;background:rgba(220,60,50,.5)!important}
      #tEnt{right:var(--r);bottom:calc(var(--b) + var(--s) * 1.15 + var(--g));width:calc(var(--s) * 1.15);height:calc(var(--s) * .6)}
      #tWpn{right:calc(var(--r) + var(--s) * 1.15 + var(--g));bottom:var(--b);width:calc(var(--s) * .75);height:calc(var(--s) * .75);border-radius:50%!important}
      /* верхний ряд маленьких кнопок */
      #tTop{display:none;position:absolute;left:var(--l);top:calc(66px + env(safe-area-inset-top,0px));gap:6px;pointer-events:none}
      #tTop .k{position:static;width:44px;height:44px;border-radius:13px;font-size:20px}
      html.dc-foot #tTop .dvo{display:none}
      html.dc-mapopen #rtc .dv, html.dc-mapopen #rtc .ft, html.dc-mapopen #tTop .k:not(#tMap){display:none!important}
      html.dc-mapopen #rtc #tTop{display:flex}
      /* HUD под кнопки: спидометр — сверху по центру, мини-карта и звёзды — компактно справа */
      html.ui-phone.dc-play #spd{top:6px!important;bottom:auto!important;right:auto!important;left:50%!important;transform:translateX(-50%) scale(.62);transform-origin:top center}
      html.ui-phone.dc-play #mm{transform:scale(.6);transform-origin:top right}
      html.ui-phone.dc-play #wst{top:128px!important;bottom:auto!important;transform:scale(.8);transform-origin:top right}
      html.ui-phone.dc-play #dmg{top:calc(118px + env(safe-area-inset-top,0px))!important;bottom:auto!important;left:var(--l,14px)!important;right:auto!important;transform:scale(.55);transform-origin:top left}
      html.ui-phone.dc-play #nos{bottom:calc(var(--b,14px) + 4px)!important}
      html.ui-phone.dc-play #nosl{bottom:calc(var(--b,14px) + 20px)!important}
      @media (orientation:portrait){
        html.ui-phone.dc-play #spd{transform:translateX(-50%) scale(.5)}
        html.ui-phone.dc-play #mm{transform:scale(.5)}
        html.ui-phone.dc-play #wst{top:104px!important}
        #tTop{flex-direction:column}
        #tTop .k{width:42px;height:42px;font-size:18px}
        #tSt{width:min(48vw,calc(var(--s) * 3.3))}
        html.ui-phone.dc-play #dmg{top:156px!important;left:auto!important;right:14px!important;transform-origin:top right}
        html.ui-phone.dc-play #nos{bottom:calc(var(--b,14px) + 190px)!important;width:60vw!important;left:50%!important}
        html.ui-phone.dc-play #nosl{bottom:calc(var(--b,14px) + 206px)!important}
      }
      /* настройки управления */
      #tSet{position:fixed;inset:0;z-index:2147483002;display:none;align-items:center;justify-content:center;background:rgba(5,6,12,.6);font:15px/1.4 system-ui,sans-serif;color:#fff;padding:12px}
      #tSet.open{display:flex}
      #tSet .bx{width:min(440px,100%);max-height:100%;overflow:auto;background:#151826;border:1px solid #ffffff26;border-radius:18px;padding:16px 16px 12px;box-shadow:0 20px 60px #000b}
      #tSet h3{margin:0 0 10px;font-size:18px}
      #tSet .r{margin:0 0 12px}
      #tSet .r b{display:block;font-size:12px;color:#9aa6b8;text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px}
      #tSet .r div{display:flex;gap:6px;flex-wrap:wrap}
      #tSet button{flex:1 1 0;min-height:40px;border-radius:11px;border:1px solid #ffffff26;background:#ffffff0d;color:#fff;font:700 14px system-ui,sans-serif;cursor:pointer}
      #tSet button.on{background:#ff7a3d;border-color:#ffb08a}
      #tSet .x{width:100%;margin-top:4px;background:#ffffff1a}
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
      else goFull();
    });
    if (mode) apply(mode);
  }
  // На телефоне игры — горизонтально и на весь экран: с первого касания (отключить: data-landscape="off")
  function goFull() {
    const d = document, el = d.documentElement;
    if (d.fullscreenElement || d.webkitFullscreenElement) return lockLand();
    const r = (el.requestFullscreen || el.webkitRequestFullscreen);
    if (!r) return;
    try { const p = r.call(el, { navigationUI: "hide" }); if (p && p.then) p.then(lockLand, () => {}); else lockLand(); } catch (e) {}
  }
  function lockLand() { try { const o = screen.orientation; if (o && o.lock) o.lock("landscape").catch(() => {}); } catch (e) {} }
  if (matchMedia("(pointer:coarse)").matches && !(me && me.dataset.landscape === "off")) {
    const first = e => { if (e.target && e.target.closest && e.target.closest("#rgbBar,.rgb-bar")) return; removeEventListener("pointerup", first, true); goFull(); };
    addEventListener("pointerup", first, true);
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
    // Сенсорное управление Day City: руль-слайдер (или кнопки/наклон) и педали в машине, стик и «огонь» пешком.
    // Аналоговые руль/газ/тормоз идут в игру через window.TCH (читается вместо геймпада), остальное — нажатиями клавиш.
    const SKEY = "robik-dc-touch";
    const S = Object.assign({ steer: "slide", size: 1 }, (() => { try { return JSON.parse(store.get(SKEY)) || {}; } catch (e) { return {}; } })());
    const save = () => store.set(SKEY, JSON.stringify(S));
    const T = window.TCH = { s: 0, t: 0, b: 0, h: 0 };
    const box = document.createElement("div");
    box.id = "rtc";
    box.innerHTML = `
      <div class="k dv" id="tSt"><div class="rail"></div><div class="knob">🎮</div><div class="lbl">РУЛЬ</div></div>
      <div class="k dv" id="tSL"><span>◀</span></div><div class="k dv" id="tSR"><span>▶</span></div>
      <div class="k dv" id="tGas"><span>⛽</span>ГАЗ</div><div class="k dv" id="tBrk"><span>🛑</span>ТОРМОЗ</div>
      <div class="k dv" id="tHb"><span>✋</span>РУЧНИК</div><div class="k dv" id="tNit"><span>⚡</span>НИТРО</div>
      <div class="k ft" id="tJoy"><div class="knob"></div></div>
      <div class="k ft" id="tFire"><span>🔫</span>ОГОНЬ</div><div class="k ft" id="tEnt"><span>🚗</span>СЕСТЬ</div><div class="k ft" id="tWpn"><span>🔄</span></div>
      <div id="tTop"><div class="k" id="tPause">⏸</div><div class="k" id="tMap">🗺</div><div class="k dvo" id="tCam">🎥</div><div class="k dvo" id="tOut">🚪</div><div class="k dvo" id="tShoot">🔫</div><div class="k" id="tCfg">⚙</div></div>`;
    document.body.appendChild(box);
    const $ = id => document.getElementById(id);
    const buzz = () => { try { navigator.vibrate && navigator.vibrate(8); } catch (e) {} };
    const keyName = c => c === "Space" ? " " : c === "Escape" ? "Escape" : c.startsWith("Key") ? c.slice(3).toLowerCase() : c.startsWith("Digit") ? c.slice(5) : c;
    const send = (type, code) => window.dispatchEvent(new KeyboardEvent(type, { code, key: keyName(code), bubbles: true }));
    const held = {};
    const hold = (code, on) => { if (!!held[code] === on) return; held[code] = on; send(on ? "keydown" : "keyup", code); };
    const tap = code => { send("keydown", code); setTimeout(() => send("keyup", code), 50); };
    // кнопка: на время нажатия — onDown/onUp
    function btn(id, onDown, onUp) {
      const el = $(id); let pid = null;
      el.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); if (pid !== null) return; pid = e.pointerId; try { el.setPointerCapture(pid); } catch (x) {} el.classList.add("on"); buzz(); onDown && onDown(); });
      const up = e => { if (pid === null || (e && e.pointerId !== pid)) return; pid = null; el.classList.remove("on"); onUp && onUp(); };
      ["pointerup", "pointercancel", "lostpointercapture"].forEach(t => el.addEventListener(t, up));
      el.addEventListener("contextmenu", e => e.preventDefault());
    }
    btn("tGas", () => T.t = 1, () => T.t = 0);
    btn("tBrk", () => T.b = 1, () => T.b = 0);
    btn("tHb", () => T.h = 1, () => T.h = 0);
    btn("tNit", () => hold("ShiftLeft", true), () => hold("ShiftLeft", false));
    btn("tShoot", () => hold("KeyJ", true), () => hold("KeyJ", false));
    btn("tFire", () => hold("KeyJ", true), () => hold("KeyJ", false));
    btn("tPause", () => tap("Escape")); btn("tMap", () => tap("KeyM")); btn("tCam", () => tap("KeyC"));
    btn("tOut", () => tap("KeyF")); btn("tEnt", () => tap("KeyF"));
    let wpn = 0; btn("tWpn", () => { wpn = (wpn + 1) % 3; tap("Digit" + (wpn + 1)); });
    // руль кнопками: плавный довод, а не резкий рывок
    let bl = 0, br = 0;
    btn("tSL", () => bl = 1, () => bl = 0); btn("tSR", () => br = 1, () => br = 0);
    // руль-слайдер: тянешь палец влево-вправо от места касания
    { const el = $("tSt"), kn = el.querySelector(".knob"); let pid = null, x0 = 0;
      const R = () => el.clientWidth * .3;
      el.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); if (pid !== null || S.steer !== "slide") return; pid = e.pointerId; x0 = e.clientX; try { el.setPointerCapture(pid); } catch (x) {} el.classList.add("on"); buzz(); });
      el.addEventListener("pointermove", e => { if (e.pointerId !== pid) return; let d = e.clientX - x0; const r = R(); if (Math.abs(d) > r) { x0 = e.clientX - Math.sign(d) * r; d = Math.sign(d) * r; } T.s = d / r; });
      const up = e => { if (e.pointerId !== pid) return; pid = null; T.s = 0; el.classList.remove("on"); };
      ["pointerup", "pointercancel", "lostpointercapture"].forEach(t => el.addEventListener(t, up));
      setInterval(() => { kn.style.transform = `translateX(${T.s * R()}px) rotate(${T.s * 50}deg)`; }, 33); }
    // наклон телефона
    let tilt = null, tilt0 = null;
    const onTilt = e => { const a = (screen.orientation && screen.orientation.angle) || window.orientation || 0; const v = a === 90 ? e.beta : (a === -90 || a === 270) ? -e.beta : e.gamma; if (v == null) return; if (tilt0 === null) tilt0 = v; tilt = v - tilt0; };
    function useTilt(on) {
      if (on) { tilt0 = null; const go = () => window.addEventListener("deviceorientation", onTilt);
        if (window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission) DeviceOrientationEvent.requestPermission().then(r => r === "granted" ? go() : null).catch(() => {}); else go(); }
      else { window.removeEventListener("deviceorientation", onTilt); tilt = null; }
    }
    setInterval(() => {
      if (S.steer === "btn") { const want = br - bl; T.s += (want - T.s) * (want ? .22 : .35); if (Math.abs(T.s) < .02) T.s = 0; }
      else if (S.steer === "tilt" && tilt !== null) T.s = Math.max(-1, Math.min(1, tilt / 22));
    }, 33);
    // стик пешком: вперёд/назад/вбок, до упора — бег
    { const el = $("tJoy"), kn = el.querySelector(".knob"); let pid = null, cx = 0, cy = 0;
      const set = (x, y) => { kn.style.transform = `translate(${x * el.clientWidth * .32}px,${y * el.clientWidth * .32}px)`;
        hold("KeyW", y < -.35); hold("KeyS", y > .35); hold("KeyA", x < -.35); hold("KeyD", x > .35); hold("ShiftLeft", Math.hypot(x, y) > .92); };
      el.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); if (pid !== null) return; pid = e.pointerId; const r = el.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; try { el.setPointerCapture(pid); } catch (x) {} el.classList.add("on"); move(e); });
      const move = e => { if (e.pointerId !== pid) return; const R = el.clientWidth * .32; let x = (e.clientX - cx) / R, y = (e.clientY - cy) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } set(x, y); };
      el.addEventListener("pointermove", move);
      const up = e => { if (e.pointerId !== pid) return; pid = null; el.classList.remove("on"); set(0, 0); };
      ["pointerup", "pointercancel", "lostpointercapture"].forEach(t => el.addEventListener(t, up)); }
    // обзор: тянешь пальцем по свободной части экрана — поворот камеры (пешком — поворот героя)
    { let pid = null, lx = 0;
      window.addEventListener("pointerdown", e => { if (!html.classList.contains("ui-phone") || !html.classList.contains("dc-play") || e.pointerType === "mouse" || pid !== null) return; if (e.target.id !== "c" && !(e.target.closest && e.target.closest("#hud")) ) return; pid = e.pointerId; lx = e.clientX; }, true);
      window.addEventListener("pointermove", e => { if (e.pointerId !== pid) return; const d = e.clientX - lx; lx = e.clientX; if (window.DCX) window.DCX.look(d * 1.4); }, true);
      ["pointerup", "pointercancel"].forEach(t => window.addEventListener(t, e => { if (e.pointerId === pid) pid = null; }, true)); }
    // настройки управления
    const set = document.createElement("div"); set.id = "tSet";
    const opt = (k, v, t) => `<button data-k="${k}" data-v="${v}">${t}</button>`;
    set.innerHTML = `<div class="bx"><h3>⚙ Управление</h3>
      <div class="r"><b>Руль</b><div>${opt("steer", "slide", "Слайдер")}${opt("steer", "btn", "Кнопки ◀ ▶")}${opt("steer", "tilt", "Наклон")}</div></div>
      <div class="r"><b>Размер кнопок</b><div>${opt("size", .85, "Мелкие")}${opt("size", 1, "Обычные")}${opt("size", 1.18, "Крупные")}</div></div>
      <div class="r"><b>Графика</b><div>${opt("gfx", "a", "Авто")}${opt("gfx", 0, "Низкая")}${opt("gfx", 1, "Средняя")}${opt("gfx", 2, "Высокая")}</div></div>
      <button class="x" type="button">Готово</button></div>`;
    document.body.appendChild(set);
    const gfxNow = () => { try { return localStorage.getItem("dc_q") || "a"; } catch (e) { return "a"; } };
    const paint = () => { set.querySelectorAll("[data-k]").forEach(b => { const k = b.dataset.k, v = b.dataset.v; b.classList.toggle("on", k === "gfx" ? v === gfxNow() : String(S[k]) === v); });
      html.classList.toggle("st-btn", S.steer === "btn"); html.classList.toggle("st-tilt", S.steer === "tilt"); box.style.setProperty("--k", S.size); };
    set.addEventListener("click", e => {
      if (e.target === set || e.target.classList.contains("x")) { set.classList.remove("open"); return; }
      const b = e.target.closest("[data-k]"); if (!b) return; const k = b.dataset.k, v = b.dataset.v;
      if (k === "gfx") { try { (0, eval)("setGfx")(v === "a" ? "a" : +v); } catch (x) {} }
      else { S[k] = k === "size" ? +v : v; save(); if (k === "steer") useTilt(v === "tilt"); T.s = 0; }
      paint();
    });
    set.addEventListener("keydown", e => e.stopPropagation());
    btn("tCfg", () => { paint(); set.classList.add("open"); });
    paint(); if (S.steer === "tilt") useTilt(true);
    // что показывать: машина / пешком / карта / ничего
    setInterval(() => {
      let st = null; try { st = window.DCX && window.DCX.st(); } catch (e) {}
      const play = !!(st && st.race && !st.cut);
      html.classList.toggle("dc-play", play);
      html.classList.toggle("dc-drive", play && !st.foot && !st.map);
      html.classList.toggle("dc-foot", play && st.foot && !st.map);
      html.classList.toggle("dc-mapopen", play && st.map);
      if (!play || st.foot) { T.s = T.t = T.b = T.h = 0; }
      if (!play) Object.keys(held).forEach(c => hold(c, false));
      const out = $("tOut"); if (out) out.textContent = "🚪";
    }, 150);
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
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
