// Общее обучение с Робиком для всех игр: предложение пройти (можно отказаться) + вкладка «Справка Робика».
// Настройки игры — window.ROBIK_TUTOR = { key, steps:[{el, t, x, pose}], help:{вкладка: html}, ready(), subtitle, done, after() }
(() => {
  const CFG = window.ROBIK_TUTOR || {}; const KEY = CFG.key || ("tutor-" + location.pathname);
  const store = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
  const $ = id => document.getElementById(id);
  const css = `
  .rt-veil{position:fixed;inset:0;z-index:9000;pointer-events:auto}
  .rt-spot{position:fixed;z-index:9001;border-radius:14px;box-shadow:0 0 0 3px #9ec5ff,0 0 0 9999px rgba(8,12,22,.62);transition:all .45s cubic-bezier(.2,.7,.1,1);pointer-events:none}
  .rt-card{position:fixed;z-index:9002;width:min(380px,92vw);background:#151b28;color:#e7edf7;border:2px solid #9ec5ff;border-radius:18px;padding:14px 16px 14px 14px;font:500 15px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;box-shadow:0 24px 60px rgba(0,0,0,.6);display:flex;gap:12px;transition:top .45s cubic-bezier(.2,.7,.1,1),left .45s cubic-bezier(.2,.7,.1,1),opacity .3s}
  .rt-card canvas{width:84px;height:56px;image-rendering:pixelated;flex:none;align-self:flex-start}
  .rt-card b{display:block;font-size:16px;margin-bottom:4px}
  .rt-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;align-items:center}
  .rt-btn{font:800 14px system-ui,sans-serif;border:0;border-radius:12px;padding:9px 14px;cursor:pointer;background:#9ec5ff;color:#121722}
  .rt-btn.alt{background:#283146;color:#e7edf7}
  .rt-dots{margin-left:auto;font-size:12px;color:#8a96ab}
  .rt-help{position:fixed;z-index:8000;right:10px;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;align-items:center;gap:2px;background:#151b28;border:2px solid #9ec5ff;border-radius:16px;padding:6px 6px 4px;cursor:pointer;color:#e7edf7;font:800 11px system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.45)}
  .rt-help canvas{width:54px;height:36px;image-rendering:pixelated}
  .rt-help:hover{border-color:#fff}
  .rt-help.rt-left{right:auto;left:10px}
  .rt-help.rt-bottom{top:auto;bottom:12px;transform:none}
  @media (max-width:700px){.rt-help{top:150px;transform:none;padding:4px 4px 2px;font-size:10px}.rt-help canvas{width:44px;height:29px}}
  .rt-panel{position:fixed;z-index:9003;inset:0;background:rgba(8,12,22,.7);display:none;align-items:center;justify-content:center}
  .rt-panel.on{display:flex}
  .rt-box{width:min(640px,94vw);max-height:88vh;display:flex;flex-direction:column;background:#151b28;color:#e7edf7;border:2px solid #9ec5ff;border-radius:20px;overflow:hidden;font:500 15px/1.55 system-ui,-apple-system,"Segoe UI",sans-serif}
  .rt-head{display:flex;align-items:center;gap:12px;padding:12px 14px;border-bottom:1px solid #283146}
  .rt-head canvas{width:72px;height:48px;image-rendering:pixelated}
  .rt-head b{font-size:18px}
  .rt-head button{margin-left:auto;width:36px;height:36px;border-radius:50%;border:0;background:#283146;color:#fff;font-size:20px;cursor:pointer}
  .rt-tabs{display:flex;gap:6px;padding:10px 12px;overflow-x:auto;border-bottom:1px solid #283146;flex:none}
  .rt-tabs button{flex:none;font:800 13px system-ui,sans-serif;border:1px solid #35415a;background:#1a2130;color:#e7edf7;border-radius:12px;padding:7px 11px;cursor:pointer}
  .rt-tabs button.on{background:#9ec5ff;color:#121722;border-color:#9ec5ff}
  .rt-body{padding:14px 18px 18px;overflow:auto}
  .rt-body h4{margin:12px 0 6px;font-size:16px}
  .rt-body ul{margin:6px 0;padding-left:20px}
  .rt-body li{margin:3px 0}
  .rt-plus{color:#7ee08a;font-weight:800}.rt-minus{color:#ff7a7a;font-weight:800}
  `;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  // пиксельный Робик (общий рисунок сайта)
  let PX = null;
  const loadPX = () => new Promise(res => { if (window.RobikPX) return res(window.RobikPX); const s = document.createElement("script"); s.src = "../../robik-px.js"; s.onload = () => res(window.RobikPX); s.onerror = () => res(null); document.head.appendChild(s); });
  const robikCanvas = () => { const c = document.createElement("canvas"); c.width = 36; c.height = 24; return c; };
  const draw = (c, pose) => { if (PX) PX.draw(c, pose); };

  // ---------- шаги обучения ----------
  const vis = e => e && e.getClientRects().length && getComputedStyle(e).visibility !== "hidden";
  const find = el => { try { if (!el) return null; if (typeof el === "function") return el(); if (el.text) return [...document.querySelectorAll(el.in || "button,a,[role=button],.tb,.st,label,h2,h3")].find(e => vis(e) && e.textContent.includes(el.text)) || null; return [...document.querySelectorAll(el)].find(vis) || null; } catch (e) { return null; } };
  const STEPS = (CFG.steps || []).map(st => Object.assign({}, st, { el: st.el ? () => find(st.el) : null }));
  STEPS.push({ el: () => document.querySelector(".rt-help"), t: "Готово! 🎉", x: CFG.done || "Если что-то забудешь — нажми на меня справа: там вся справка по игре. Удачи!", pose: "star" });

  let veil, spot, card, cv, step = 0, timer = 0;
  function place() {
    if (!card || !card.isConnected) return;
    const s = STEPS[step], el = s.el && s.el();
    const vw = innerWidth, vh = innerHeight, cw = card.offsetWidth, ch = card.offsetHeight;
    if (el && el.getBoundingClientRect().width) {
      const r = el.getBoundingClientRect(), pad = 6;
      Object.assign(spot.style, { left: r.left - pad + "px", top: r.top - pad + "px", width: r.width + pad * 2 + "px", height: r.height + pad * 2 + "px", opacity: 1 });
      let top = r.bottom + 14; if (top + ch > vh - 10) top = r.top - ch - 14; top = Math.max(10, Math.min(vh - ch - 10, top));
      let left = r.left + r.width / 2 - cw / 2; left = Math.max(10, Math.min(vw - cw - 10, left));
      card.style.left = left + "px"; card.style.top = top + "px";
    } else {
      Object.assign(spot.style, { left: vw / 2 + "px", top: vh / 2 + "px", width: "0px", height: "0px" });
      card.style.left = (vw - cw) / 2 + "px"; card.style.top = (vh - ch) / 2 + "px";
    }
  }
  function render() {
    const s = STEPS[step];
    card.querySelector(".rt-t").textContent = s.t; card.querySelector(".rt-x").textContent = s.x;
    card.querySelector(".rt-dots").textContent = step === 0 ? "" : `${step} / ${STEPS.length - 1}`;
    const next = card.querySelector(".rt-next"), skip = card.querySelector(".rt-skip");
    if (step === 0) { next.textContent = "Пройти обучение"; skip.textContent = "Нет, я сам"; }
    else { next.textContent = step === STEPS.length - 1 ? "Начать играть" : "Дальше →"; skip.textContent = "Пропустить"; }
    const el = s.el && s.el(); if (el && el.scrollIntoView) el.scrollIntoView({ block: "nearest", inline: "center" });
    clearInterval(timer); let k = 0; const pose = s.pose || "happy";
    timer = setInterval(() => { k++; draw(cv, pose === "wave" ? (k % 2 ? "wave0" : "wave1") : k % 6 === 0 ? "blink" : pose === "happy" ? (k % 3 ? "happy" : "talkh") : pose); }, 220);
    requestAnimationFrame(place);
  }
  function close() { clearInterval(timer); store.set(KEY, "1"); [veil, spot, card].forEach(e => e && e.remove()); veil = spot = card = null; removeEventListener("resize", place); }
  function startTour() {
    if (card) return;
    step = 0;
    veil = document.createElement("div"); veil.className = "rt-veil";
    spot = document.createElement("div"); spot.className = "rt-spot";
    card = document.createElement("div"); card.className = "rt-card"; card.setAttribute("role", "dialog"); card.setAttribute("aria-label", "Обучение Робика");
    cv = robikCanvas(); card.appendChild(cv);
    const body = document.createElement("div"); body.innerHTML = `<b class="rt-t"></b><div class="rt-x"></div><div class="rt-row"><button class="rt-btn rt-next" type="button"></button><button class="rt-btn alt rt-skip" type="button"></button><span class="rt-dots"></span></div>`; card.appendChild(body);
    document.body.append(veil, spot, card);
    card.querySelector(".rt-next").onclick = () => { if (step >= STEPS.length - 1) { close(); if (CFG.after) try { CFG.after(); } catch (e) {} } else { step++; render(); } };
    card.querySelector(".rt-skip").onclick = close;
    addEventListener("resize", place);
    render();
  }

  // ---------- справка ----------
  const HELP = CFG.help || {};
  let panel, helpCv;
  function openHelp(tab) {
    if (!panel) {
      panel = document.createElement("div"); panel.className = "rt-panel";
      panel.innerHTML = `<div class="rt-box" role="dialog" aria-label="Справка Робика"><div class="rt-head"><canvas width="36" height="24"></canvas><div><b>Справка Робика</b><div style="color:#8a96ab;font-size:13px">${CFG.subtitle || "как играть"}</div></div><button type="button" aria-label="Закрыть">×</button></div><div class="rt-tabs"></div><div class="rt-body"></div><div style="padding:0 18px 16px"><button class="rt-btn alt" type="button" id="rtAgain">🎓 Пройти обучение заново</button></div></div>`;
      document.body.appendChild(panel);
      helpCv = panel.querySelector("canvas"); draw(helpCv, "happy");
      panel.querySelector(".rt-head button").onclick = () => panel.classList.remove("on");
      panel.addEventListener("click", e => { if (e.target === panel) panel.classList.remove("on"); });
      panel.querySelector("#rtAgain").onclick = () => { panel.classList.remove("on"); startTour(); };
      const tabs = panel.querySelector(".rt-tabs");
      Object.keys(HELP).forEach(k => { const b = document.createElement("button"); b.type = "button"; b.textContent = k; b.onclick = () => show(k); tabs.appendChild(b); });
    }
    const show = k => { panel.querySelector(".rt-body").innerHTML = HELP[k]; panel.querySelectorAll(".rt-tabs button").forEach(b => b.classList.toggle("on", b.textContent === k)); draw(helpCv, /Пожар|Опасн|Бой/.test(k) ? "shock" : /Счастье|Совет/.test(k) ? "love" : "happy"); };
    show(tab || Object.keys(HELP)[0]); panel.classList.add("on");
  }

  async function init() {
    PX = await loadPX();
    const hb = document.createElement("div"); hb.className = "rt-help"; { const gb = document.querySelector('script[src*="gamebar.js"]'); if (gb && gb.dataset.side === "right") hb.classList.add("rt-left"); if (CFG.helpPos === "bottom") hb.classList.add("rt-bottom"); } hb.title = "Справка Робика"; hb.setAttribute("role", "button"); hb.tabIndex = 0;
    const hc = robikCanvas(); hb.append(hc, document.createTextNode("Справка")); document.body.appendChild(hb);
    let k = 0; setInterval(() => { k++; draw(hc, k % 14 === 0 ? "blink" : k % 40 < 3 ? (k % 2 ? "wave0" : "wave1") : "idle"); }, 180);
    hb.onclick = () => openHelp(); hb.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openHelp(); } };
    window.RobikTutor = { start: startTour, help: openHelp };
    // первый запуск: Робик предлагает обучение, когда интерфейс игры готов и экран выбора устройства закрыт
    if (!store.get(KEY)) {
      let tries = 0;
      const wait = setInterval(() => {
        tries++;
        const ready = tries > 4 && !document.getElementById("rgp") && (!CFG.ready || CFG.ready());
        if (ready || tries > 200) { clearInterval(wait); setTimeout(startTour, 900); }
      }, 300);
    }
  }
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", init); else init();
})();
