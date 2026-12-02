/* =====================================================================
   Day City — онлайн-заезд 1 на 1 с другом (через RobikNet / Firebase).
   Подключается после загрузки игры и использует её функции:
   машина друга — это «соперник», которым управляют данные из сети.
   ===================================================================== */
(function () {
  "use strict";
  const GAME = "day-city";
  const RN = window.RobikNet;
  if (!RN) return;

  // Ждём, пока загрузится код игры (он стартует асинхронно после three.js)
  const ready = () => typeof spawnAI === "function" && typeof aiStep === "function" && typeof CARS !== "undefined" && typeof PTS !== "undefined" && PTS && document.getElementById("go") && window.DC && window.DC.showSplash;
  (function wait() { if (ready()) init(); else setTimeout(wait, 300); })();

  function init() {
    const el = (h) => { const t = document.createElement("template"); t.innerHTML = h.trim(); return t.content.firstChild; };

    /* ---------- Стили ---------- */
    document.head.appendChild(el(`<style>
      #olTab{color:#7fe0ff!important;position:relative}
      #olTab.live::after{content:"";position:absolute;top:6px;right:4px;width:8px;height:8px;border-radius:50%;background:#3ee07a;box-shadow:0 0 0 3px #3ee07a44}
      #olm{position:fixed;inset:0;z-index:60;display:none;align-items:center;justify-content:center;padding:16px;background:rgba(4,6,10,.62);backdrop-filter:blur(6px)}
      #olm.on{display:flex}
      #olm .bx{width:min(520px,100%);max-height:calc(100vh - 32px);overflow:auto;background:linear-gradient(160deg,#141a26,#0d1118);border:1px solid #ffffff22;border-radius:20px;padding:22px;box-shadow:0 30px 80px #000a;color:#f2f4f8}
      #olm h3{margin:0 0 4px;font-size:22px;font-weight:900;letter-spacing:.02em}
      #olm .sub{color:#9aa6b8;font-size:14px;margin:0 0 16px;line-height:1.45}
      #olm .rw{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px}
      #olm button{font:inherit;font-weight:800;cursor:pointer;border-radius:12px;padding:11px 16px;border:1px solid #ffffff26;background:#ffffff10;color:#fff}
      #olm button:hover{background:#ffffff1c}
      #olm button.pr{background:linear-gradient(135deg,#ff7a3d,#ff3b30);border:0;box-shadow:0 8px 22px #ff3b3044}
      #olm button.gr{background:linear-gradient(135deg,#2bb673,#16935a);border:0}
      #olm .grow{flex:1;min-width:140px}
      #olm input{flex:1;min-width:120px;font:inherit;font-size:20px;font-weight:800;letter-spacing:.3em;text-transform:uppercase;padding:10px 14px;border-radius:12px;border:1px solid #ffffff26;background:#0a0d13;color:#fff}
      #olm .code{display:none;align-items:center;gap:12px;flex-wrap:wrap;background:#0a0d13;border:1px dashed #ffffff33;border-radius:14px;padding:12px 14px;margin-bottom:10px}
      #olm .code b{font-size:30px;letter-spacing:.25em}
      #olm .st{min-height:22px;color:#7fe29a;font-weight:700;font-size:14px;margin:6px 0 2px}
      #olm .md{color:#e0b45a;font-size:13px}
      #olm .lob{display:none;margin-top:12px;padding:14px;border-radius:14px;background:#0a0d13;border:1px solid #ffffff1a}
      #olm .vs{display:grid;grid-template-columns:1fr auto 1fr;gap:10px;align-items:center;text-align:center;margin-bottom:12px}
      #olm .vs div{background:#ffffff0c;border-radius:12px;padding:10px}
      #olm .vs small{display:block;color:#9aa6b8;font-size:12px;text-transform:uppercase;letter-spacing:.08em}
      #olm .vs i{font-style:normal;font-weight:900;color:#ff7a3d}
      #olm select{font:inherit;font-weight:700;padding:10px 12px;border-radius:12px;border:1px solid #ffffff26;background:#0a0d13;color:#fff;flex:1;min-width:160px}
      #olres{position:fixed;left:50%;top:26%;transform:translateX(-50%);z-index:55;display:none;text-align:center;background:rgba(10,13,20,.88);border:1px solid #ffffff26;border-radius:18px;padding:18px 26px;color:#fff;backdrop-filter:blur(8px)}
      #olres b{display:block;font-size:30px;font-weight:900}
      #olres span{color:#9aa6b8}
      #olbadge{position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:40;display:none;background:rgba(10,13,20,.8);border:1px solid #ffffff22;border-radius:999px;padding:6px 14px;font-weight:800;font-size:13px;color:#fff}
    </style>`));

    /* ---------- Разметка ---------- */
    const story = document.getElementById("story");
    const tab = el(`<button id="olTab" class="tab">🌐 С другом</button>`);
    story.after(tab);

    // Онлайн ещё не включён — показываем анонс «скоро»
    if (!RN.ready) {
      tab.textContent = "🌐 С другом · скоро";
      document.body.appendChild(el(`<div id="olm"><div class="bx">
        <h3>🌐 Онлайн-гонки 1 на 1 — скоро!</h3>
        <p class="sub">Скоро можно будет гонять с другом на одной трассе: создаёшь комнату, отправляешь другу короткий код — и старт. Следите за новостями на сайте.</p>
        <div class="rw"><button id="olClose" class="pr grow">Понятно</button></div>
      </div></div>`));
      tab.onclick = () => document.getElementById("olm").classList.add("on");
      document.getElementById("olClose").onclick = () => document.getElementById("olm").classList.remove("on");
      return;
    }
    document.body.appendChild(el(`<div id="olm"><div class="bx">
      <h3>🌐 Гонка с другом 1 на 1</h3>
      <p class="sub">Один создаёт комнату и отправляет другу код. Второй вводит код и жмёт «Войти». Хост выбирает маршрут и запускает заезд.</p>
      <div class="rw"><button id="olCreate" class="pr grow">➕ Создать комнату</button><button id="olQuick" class="grow">🎲 Случайный соперник</button></div>
      <div class="code" id="olCodeBox">Код: <b id="olCode"></b><button id="olCopy">📋 Копировать</button></div>
      <div class="rw"><input id="olJoin" placeholder="КОД" maxlength="8" autocomplete="off"><button id="olGo" class="gr">Войти</button></div>
      <div class="st" id="olSt"></div>
      <div class="md" id="olMd"></div>
      <button id="olRep" style="margin-top:6px;font-size:13px;padding:6px 10px">📋 Не работает? Отправить отчёт о связи</button>
      <div class="lob" id="olLob">
        <div class="vs"><div><small>Вы</small><span id="olMe"></span></div><i>VS</i><div><small>Друг</small><span id="olFr">…</span></div></div>
        <div id="olHost"><div class="rw"><select id="olRoute"></select></div><div class="rw"><button id="olStart" class="pr grow">🏁 Старт заезда</button></div></div>
        <div id="olGuest" style="color:#9aa6b8;font-weight:700">Ждём, пока друг запустит заезд…</div>
      </div>
      <div class="rw" style="margin-top:14px"><button id="olClose" class="grow">Закрыть</button><button id="olLeave" style="display:none">🚪 Выйти из комнаты</button></div>
    </div></div>`));
    document.body.appendChild(el(`<div id="olres"><b id="olResT"></b><span id="olResS"></span></div>`));
    document.body.appendChild(el(`<div id="olbadge"></div>`));

    const $ = id => document.getElementById(id);
    const st = t => { $("olSt").textContent = t || ""; };
    $("olRep").onclick = () => { if (RN.report) { RN.report("ручной отчёт · Day City"); $("olRep").textContent = "✅ Отчёт отправлен — напишите разработчику, что случилось"; $("olRep").disabled = true; } };
    setInterval(() => { const box = $("olm"); if (box && box.classList.contains("on") && RN.diag) { const g = RN.diag(); $("olMd").textContent = g.text; $("olMd").style.color = g.ok ? "#7fa6c4" : "#ff8a7a"; } }, 1000);
    if (RN.mode === "local") $("olMd").textContent = "⚙ Тестовый режим: сервер ещё не подключён — связь только между вкладками этого браузера.";
    const carName = k => (CARS[k] ? CARS[k][0] : "—");

    /* ---------- Состояние ---------- */
    let conn = null, qm = null, NR = null, remote = null, remoteK = -1, racing = false, sendT = 0, saved = null, resT = 0;

    function lobbyUI() {
      const live = !!(conn && conn.open);
      tab.classList.toggle("live", live);
      $("olLob").style.display = live ? "block" : "none";
      $("olHost").style.display = live && conn.host ? "block" : "none";
      $("olGuest").style.display = live && !conn.host ? "block" : "none";
      $("olLeave").style.display = conn ? "" : "none";
      $("olMe").textContent = carName(ci);
      $("olFr").textContent = remoteK >= 0 ? carName(remoteK) : "…";
      $("olRoute").innerHTML = ROUTES.map((r, i) => `<option value="${i}"${i === RI ? " selected" : ""}>Маршрут: ${r.n}</option>`).join("");
    }
    const open = () => { lobbyUI(); $("olm").classList.add("on"); };
    const close = () => $("olm").classList.remove("on");
    tab.onclick = open;
    $("olClose").onclick = close;
    $("olm").addEventListener("keydown", e => e.stopPropagation());
    $("olm").addEventListener("keyup", e => e.stopPropagation());

    function badge(t) { const b = $("olbadge"); b.textContent = t || ""; b.style.display = t ? "block" : "none"; }

    function useConn(c) {
      conn = c;
      c.on("open", () => {
        st("✅ Друг подключён! " + (c.host ? "Выберите маршрут и жмите «Старт заезда»." : "Ждём старта от друга."));
        c.send({ t: "hi", k: ci });
        lobbyUI();
      });
      c.on("close", () => {
        st(c.host ? "Друг вышел. Комната открыта — можно позвать снова." : "Соединение закрыто.");
        remoteK = -1; remote = null;
        if (racing) { msg("Друг отключился"); dropNR(); }
        if (!c.host) { conn = null; $("olCodeBox").style.display = "none"; }
        badge(""); lobbyUI();
      });
      c.on("data", m => {
        if (!m || typeof m.t !== "string") return;
        if (m.t === "hi" || m.t === "car") { remoteK = m.k | 0; lobbyUI(); if (m.t === "hi") c.send({ t: "car", k: ci }); }
        else if (m.t === "start" && !c.host) begin(m.ri | 0, m.tod | 0);
      });
      c.on("state", s => { remote = s; remote.at = performance.now(); if (s.k !== undefined && s.k !== remoteK) { remoteK = s.k; if (NR) { dropNR(); addNR(); } } });
      lobbyUI();
    }
    function leave() {
      if (qm) { qm.cancel(); qm = null; $("olQuick").textContent = "🎲 Случайный соперник"; }
      if (conn) { conn.close(); conn = null; }
      remoteK = -1; $("olCodeBox").style.display = "none"; st("Вы вышли из комнаты."); badge(""); lobbyUI();
    }
    $("olLeave").onclick = leave;

    $("olCreate").onclick = async () => {
      if (conn) { st(conn.open ? "Вы уже в комнате с другом" : "Комната уже создана — отправьте код другу"); return; }
      st("Создаём комнату…");
      try { const c = await RN.createRoom(GAME); $("olCode").textContent = c.code; $("olCodeBox").style.display = "flex"; st("Отправьте этот код другу и ждите."); useConn(c); }
      catch (e) { st("Ошибка: " + e.message); }
    };
    $("olCopy").onclick = () => { try { navigator.clipboard.writeText($("olCode").textContent); st("Код скопирован"); } catch (e) {} };
    $("olGo").onclick = async () => {
      const code = RN.normalize($("olJoin").value);
      if (!code) { st("Введите код друга"); return; }
      if (conn && conn.code === code) { st("Это код вашей же комнаты"); return; }
      if (conn) leave();
      st("Подключаемся…");
      try { useConn(await RN.joinRoom(GAME, code)); } catch (e) { st(e.message); }
    };
    $("olJoin").addEventListener("keydown", e => { if (e.key === "Enter") $("olGo").click(); });
    $("olQuick").onclick = async () => {
      if (qm) { qm.cancel(); qm = null; $("olQuick").textContent = "🎲 Случайный соперник"; st("Поиск отменён"); return; }
      if (conn) leave();
      $("olQuick").textContent = "✖ Отменить поиск";
      const q = qm = RN.quickMatch(GAME, st);
      try { const c = await q.promise; if (qm !== q) { c.close(); return; } qm = null; $("olQuick").textContent = "🎲 Случайный соперник"; useConn(c); }
      catch (e) { if (qm === q) { qm = null; st(e.message); $("olQuick").textContent = "🎲 Случайный соперник"; } }
    };
    $("olStart").onclick = () => {
      if (!(conn && conn.open)) { st("Друг ещё не подключился"); return; }
      const ri = +$("olRoute").value, tod = TOD;
      conn.send({ t: "start", ri, tod });
      setTimeout(() => begin(ri, tod), 350); // небольшая задержка — сообщение успевает дойти до друга
    };

    // Сообщаем другу, если сменили машину в гараже
    let lastCi = ci;
    setInterval(() => { if (ci !== lastCi) { lastCi = ci; if (conn && conn.open) conn.send({ t: "car", k: ci }); lobbyUI(); } }, 500);

    /* ---------- Заезд ---------- */
    function begin(ri, tod) {
      close();
      const sp = document.getElementById("splash"); if (sp) sp.style.display = "none";
      if (typeof mapOpen !== "undefined" && mapOpen && typeof closeFull === "function") closeFull();
      if (typeof STORY !== "undefined" && STORY && typeof stStop === "function") stStop();
      if (!saved) saved = { FR, RIVAL, POL };
      FR = false; RIVAL = 0; POL = false;
      if (RI !== ri || TOD !== tod) { RI = ri; TOD = tod; mmFor = -1; loadMap(mi); loadCar(ci); }
      if (typeof ui === "function") ui();
      $("olres").style.display = "none";
      document.getElementById("go").click();   // обычный старт заезда: отсчёт, машины, круги
      // разводим по полосам: хост слева, гость справа — иначе обе машины стоят в одной точке и выталкивают друг друга
      const t0 = TAN[0] || { x: 1, z: 0 }, side = conn && conn.host ? -1 : 1;
      car.x += -t0.z * 1.9 * side; car.z += t0.x * 1.9 * side;
      racing = true; remote = null;
      addNR();
      badge("🌐 Онлайн-заезд · " + ROUTES[RI].n);
      clearInterval(sendT);
      sendT = setInterval(sendState, 66);
    }
    function addNR() {
      const k = remoteK >= 0 && CARS[remoteK] ? remoteK : 0, d = CARS[k];
      const cs = RIV_CS[k] || (RIV_CS[k] = carShape(d, SPEC[k]));
      const V = makeVeh(d, SPEC[k], { cs });
      NR = { g: V.group, lb: [], V, len: d[10], wid: d[11], pol: false, riv: true, net: true, m: d[3], mode: "net", ri: 0, lap: 0, sp: 0, lo: -3, skill: 1, vx: 0, vz: 0, x: car.x, z: car.z, h: car.h, w: 0, t: 0, beh: "riv", name: "Друг" };
      // ставим машину друга рядом на старте
      const t0 = TAN[0] || { x: 1, z: 0 };
      const side = conn && conn.host ? 1 : -1;   // друг — на соседней полосе (зеркально своей)
      NR.x = car.x - t0.z * 3.8 * side; NR.z = car.z + t0.x * 3.8 * side; NR.h = car.h;
      scene.add(NR.g); AI.push(NR); RIV = NR;
    }
    function dropNR() {
      if (!NR) return;
      const i = AI.indexOf(NR); if (i >= 0) AI.splice(i, 1);
      scene.remove(NR.g); try { dispV(NR.V); } catch (e) {}
      if (RIV === NR) RIV = null;
      NR = null;
    }
    function sendState() {
      if (!racing || !conn || !conn.open || mode !== "race") return;
      const f0 = Math.cos(car.h), f1 = -Math.sin(car.h), r0 = Math.sin(car.h), r1 = Math.cos(car.h);
      conn.state({
        x: +car.x.toFixed(2), z: +car.z.toFixed(2), h: +car.h.toFixed(3),
        vx: +(f0 * car.vf + r0 * car.vl).toFixed(2), vz: +(f1 * car.vf + r1 * car.vl).toFixed(2),
        lap: car.lap | 0, pi: car.pi | 0, fin: car.fin ? 1 : 0, t: +(car.t || 0).toFixed(2), k: ci,
      });
    }
    function stepNR(a, dt) {
      const s = remote;
      a.mode = "net";
      if (s) {
        const age = Math.min(.35, (performance.now() - s.at) / 1000);
        const tx = s.x + s.vx * age, tz = s.z + s.vz * age;
        const dx = tx - a.x, dz = tz - a.z;
        if (dx * dx + dz * dz > 900) { a.x = tx; a.z = tz; }
        else { const k = Math.min(1, dt * 10); a.x += dx * k; a.z += dz * k; }
        a.h += ad(s.h, a.h) * Math.min(1, dt * 10);
        a.vx = s.vx; a.vz = s.vz; a.sp = Math.hypot(s.vx, s.vz);
        a.lap = s.lap; a.ri = s.pi;
        if (s.fin && !a.fin) {
          a.fin = 1;
          if (!car.fin) car.firstFin = false;
          if (!raceDone) { raceDone = true; msg("Друг финишировал первым!"); }
          result();
        }
      }
      a.g.position.set(a.x, 0, a.z); a.g.rotation.y = a.h; a.g.visible = true;
      if (a.V) { a.V.h = a.h; a.V.vx = a.vx; a.V.vz = a.vz; poseParts(a.V); vehLights(a.V, MAP.night ? 1 : 0, 0); }
    }
    function result() {
      const meFin = !!car.fin, frFin = !!(NR && NR.fin);
      if (!meFin && !frFin) return;
      let t, s;
      if (meFin && frFin) { t = car.firstFin ? "🏆 Победа!" : "🥈 2 место"; s = "Заезд окончен. Esc — в меню, потом «🌐 С другом» для реванша."; }
      else if (meFin) { t = "🏁 Вы финишировали первым!"; s = "Ждём друга…"; }
      else { t = "Друг уже на финише!"; s = "Доезжайте до конца"; }
      $("olResT").textContent = t; $("olResS").textContent = s; $("olres").style.display = "block";
      clearTimeout(resT); resT = setTimeout(() => { $("olres").style.display = "none"; }, meFin && frFin ? 9000 : 4000);
    }
    // Свой финиш: игра сама ставит car.fin — отслеживаем момент
    let wasFin = 0;
    setInterval(() => { if (racing && car.fin && !wasFin) { wasFin = 1; if (NR && !NR.fin) car.firstFin = true; result(); } if (!car.fin) wasFin = 0; }, 150);

    /* ---------- Встраивание в цикл игры ---------- */
    const origAI = aiStep;
    aiStep = function (dt) {
      const i = NR ? AI.indexOf(NR) : -1;
      if (i >= 0) AI.splice(i, 1);
      try { origAI(dt); } finally { if (i >= 0 && NR) AI.splice(i, 0, NR); }
      if (NR) stepNR(NR, dt);
    };
    const origMenu = toMenu;
    toMenu = function () {
      const wasRacing = racing;
      racing = false; clearInterval(sendT); NR = null; RIV = null; car.firstFin = false;
      $("olres").style.display = "none";
      if (wasRacing && saved) { FR = saved.FR; RIVAL = saved.RIVAL; POL = saved.POL; saved = null; }
      badge("");
      const r = origMenu.apply(this, arguments);
      if (wasRacing && conn && conn.open) { lobbyUI(); st("Заезд окончен. " + (conn.host ? "Можно запустить реванш." : "Ждём реванша от друга.")); }
      return r;
    };
    lobbyUI();
  }
})();
