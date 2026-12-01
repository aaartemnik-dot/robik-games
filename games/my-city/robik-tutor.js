// «Мой город»: Робик предлагает обучение (можно отказаться) + вкладка «Справка Робика».
(() => {
  const KEY = "mc-tutor-v1";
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
  const statOf = id => { const e = $(id); return e && e.closest(".st"); };
  const tabOf = word => [...document.querySelectorAll("#tabs .tb")].find(b => b.textContent.includes(word));
  const STEPS = [
    { t: "Привет! Я Робик 💙", x: "Сейчас покажу, как построить город, где жители будут счастливы. Это займёт минуту.", pose: "wave" },
    { el: () => statOf("m"), t: "Деньги", x: "На них строишь. Деньги приходят от налогов жителей и от магазинов и офисов — чем счастливее жители, тем больше доход." },
    { el: () => statOf("p"), t: "Население", x: "Люди сами заселяются в дома, если им хорошо. Чем больше жителей — тем выше уровень города и тем больше зданий открывается." },
    { el: () => statOf("h"), t: "Счастье — самое главное!", x: "Если оно выше 30% — жители приезжают. Если падает ниже 25% — начинают уезжать. От чего оно зависит — расскажу дальше, а всё подробно есть в моей справке.", pose: "love" },
    { el: () => tabOf("Дороги"), t: "1. Начни с дороги", x: "Открой «🛣 Дороги» и проведи улицу. Дом рядом с дорогой даёт жителям +8 к счастью, а дом без дороги — минус." },
    { el: () => tabOf("Дома"), t: "2. Дома — вдоль дороги", x: "Ставь дома так, чтобы они касались дороги. Начни с маленьких: высотки откроются на следующих уровнях." },
    { el: () => tabOf("Магазины"), t: "3. Магазины и парки рядом", x: "Магазины, кафе, скверы и детские площадки поднимают счастье домам вокруг себя. Чем ближе — тем сильнее эффект." },
    { el: () => statOf("pe"), t: "4. Свет и вода", x: "Первое число — сколько вырабатывается, второе — сколько нужно. Если не хватает — счастье сильно падает, а доход уменьшается." },
    { el: () => tabOf("Коммуналка"), t: "Ставь ветряки и колодцы", x: "Во вкладке «⚡ Коммуналка»: ветряк, солнечная ферма — без грязи; водонапорная башня — вода. Дизель и угольная ТЭС загрязняют — ставь их подальше от домов!", pose: "what" },
    { el: () => tabOf("Гражданские"), t: "5. Школа, больница, пожарная", x: "Школа и больница дают большой плюс к счастью. Пожарная тушит пожары: без неё рядом дом может сгореть. Полиция тоже радует жителей." },
    { el: () => statOf("tv") || ($("tax") && $("tax").closest(".st")), t: "6. Налог", x: "Выше налог — больше денег, но каждый процент сверх 10% немного снижает счастье. Начни с 10%." },
    { el: () => document.querySelector(".rt-help"), t: "Готово! 🎉", x: "Если что-то забудешь — нажми на меня справа: там вся справка про счастье, жителей, деньги и пожары. Удачи, мэр!", pose: "star" },
  ];

  let veil, spot, card, cv, step = 0, timer = 0;
  function place() {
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
    card.querySelector(".rt-next").onclick = () => { if (step >= STEPS.length - 1) close(); else { step++; render(); } };
    card.querySelector(".rt-skip").onclick = close;
    addEventListener("resize", place);
    render();
  }

  // ---------- справка ----------
  const HELP = {
    "😊 Счастье": `<p>Счастье считается для каждого жилого дома, а наверху показано среднее по городу. Начальное значение — <b>55%</b>.</p>
      <h4>Что повышает</h4><ul>
      <li><span class="rt-plus">+8</span> дорога прямо у дома (до 1–2 клеток); <span class="rt-plus">+3</span> если дорога чуть дальше</li>
      <li><span class="rt-plus">до +14</span> парки, пруд, сквер, площадь с фонтаном, детская и спортплощадка рядом</li>
      <li><span class="rt-plus">до +12</span> школа, больница, метро; <span class="rt-plus">до +10</span> детский сад, кинотеатр, супермаркет, мэрия</li>
      <li><span class="rt-plus">до +8</span> магазины, кафе, полиция, пожарная, библиотека, остановка</li>
      <li>Чем ближе здание к дому — тем больше бонус. Далеко — бонуса нет.</li></ul>
      <h4>Что понижает</h4><ul>
      <li><span class="rt-minus">−8</span> у дома нет дороги рядом</li>
      <li><span class="rt-minus">до −35</span> загрязнение: заводы, дизель-генератор, угольная и газовая станции ближе 7 клеток</li>
      <li><span class="rt-minus">до −80</span> нехватка электричества и воды</li>
      <li><span class="rt-minus">−1,2</span> за каждый процент налога выше 10%</li></ul>`,
    "👥 Жители": `<ul><li>Жители заселяются в свободные квартиры, если счастье <b>выше 30%</b>. Чем счастливее — тем быстрее.</li>
      <li>Если счастье <b>ниже 25%</b>, люди начинают уезжать.</li>
      <li>Вместимость — сумма квартир всех жилых домов. Высотки вмещают больше всего.</li>
      <li>Рекорд населения поднимает <b>уровень города</b>: на новых уровнях открываются новые здания.</li></ul>`,
    "💰 Деньги": `<ul><li>Доход каждую секунду: налоги жителей + доход магазинов и офисов.</li>
      <li>Доход умножается на счастье: довольные жители платят больше.</li>
      <li>Если не хватает света или воды — доход падает почти вдвое.</li>
      <li>Налог: выше — больше денег, но ниже счастье. Золотая середина — около 10%.</li></ul>`,
    "⚡ Свет и вода": `<ul><li>Вверху два числа: <b>сколько вырабатывается / сколько нужно</b>.</li>
      <li>Свет и воду потребляют жители, магазины и службы — чем больше город, тем больше нужно.</li>
      <li><b>Без грязи:</b> ветряк, ветропарк, солнечная ферма, АЭС (почти). <b>Грязные:</b> дизель, угольная ТЭС, газовая станция — ставь подальше от домов.</li>
      <li>Вода: колодец, колонка, водонапорная башня, насосная и водоочистная станции.</li></ul>`,
    "🔥 Пожары и службы": `<ul><li>Когда в городе больше 100 жителей, иногда случаются пожары.</li>
      <li>Если пожарная станция ближе 8 клеток — пожар потушат за несколько секунд.</li>
      <li>Если пожарной рядом нет — через ~20 секунд здание сгорит.</li>
      <li>Полиция и больница не тушат, но сильно радуют жителей.</li></ul>`,
    "💡 Советы": `<ul><li>Строй кварталами: дорога — ряд домов — дорога. Так каждый дом у дороги.</li>
      <li>В центр квартала — парк или детскую площадку.</li>
      <li>На каждые несколько кварталов — школа, больница, пожарная и полиция.</li>
      <li>Электростанции и заводы — на окраину.</li>
      <li>Через реку дороги строй как <b>мост</b> (во вкладке «Дороги»).</li></ul>`,
  };
  let panel, helpCv;
  function openHelp(tab) {
    if (!panel) {
      panel = document.createElement("div"); panel.className = "rt-panel";
      panel.innerHTML = `<div class="rt-box" role="dialog" aria-label="Справка Робика"><div class="rt-head"><canvas width="36" height="24"></canvas><div><b>Справка Робика</b><div style="color:#8a96ab;font-size:13px">как сделать жителей счастливыми</div></div><button type="button" aria-label="Закрыть">×</button></div><div class="rt-tabs"></div><div class="rt-body"></div><div style="padding:0 18px 16px"><button class="rt-btn alt" type="button" id="rtAgain">🎓 Пройти обучение заново</button></div></div>`;
      document.body.appendChild(panel);
      helpCv = panel.querySelector("canvas"); draw(helpCv, "happy");
      panel.querySelector(".rt-head button").onclick = () => panel.classList.remove("on");
      panel.addEventListener("click", e => { if (e.target === panel) panel.classList.remove("on"); });
      panel.querySelector("#rtAgain").onclick = () => { panel.classList.remove("on"); startTour(); };
      const tabs = panel.querySelector(".rt-tabs");
      Object.keys(HELP).forEach(k => { const b = document.createElement("button"); b.type = "button"; b.textContent = k; b.onclick = () => show(k); tabs.appendChild(b); });
    }
    const show = k => { panel.querySelector(".rt-body").innerHTML = HELP[k]; panel.querySelectorAll(".rt-tabs button").forEach(b => b.classList.toggle("on", b.textContent === k)); draw(helpCv, k.includes("Пожар") ? "shock" : k.includes("Счастье") ? "love" : "happy"); };
    show(tab || Object.keys(HELP)[0]); panel.classList.add("on");
  }

  async function init() {
    PX = await loadPX();
    const hb = document.createElement("div"); hb.className = "rt-help"; hb.title = "Справка Робика"; hb.setAttribute("role", "button"); hb.tabIndex = 0;
    const hc = robikCanvas(); hb.append(hc, document.createTextNode("Справка")); document.body.appendChild(hb);
    let k = 0; setInterval(() => { k++; draw(hc, k % 14 === 0 ? "blink" : k % 40 < 3 ? (k % 2 ? "wave0" : "wave1") : "idle"); }, 180);
    hb.onclick = () => openHelp(); hb.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openHelp(); } };
    window.RobikTutor = { start: startTour, help: openHelp };
    // первый запуск: Робик предлагает обучение, когда интерфейс игры готов и экран выбора устройства закрыт
    if (!store.get(KEY)) {
      let tries = 0;
      const wait = setInterval(() => {
        tries++;
        const ready = tries > 4 && document.querySelector("#tabs .tb") && !document.getElementById("rgp");
        if (ready || tries > 200) { clearInterval(wait); setTimeout(startTour, 900); }
      }, 300);
    }
  }
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", init); else init();
})();
