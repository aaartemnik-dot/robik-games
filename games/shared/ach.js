/* Достижения «Игр Робика» — для всего сайта и всех игр.
   Прогресс хранится в браузере (localStorage), общий для сайта и игр.
   «Есть у N игроков» — бесплатный счётчик abacus.jasoncameron.dev (каждое устройство отмечается один раз).
   Подключается из metrika.js. Другие скрипты сообщают о событиях так:
     (window.RA = window.RA || []).push(["tap"]);   // см. EV ниже
   Важно: внутри не используем имена S, G, car, mode, heat, ci, CARS, PLACES, scene, wins, counts —
   это глобальные переменные игр, мы их читаем. */
(function () {
  "use strict";
  if (window.RobikAch) return;
  const LSK = "robik-ach-v1";
  const ME = (document.currentScript && document.currentScript.src) || location.href;
  const ROOT = new URL("../../", ME).href;
  const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !/[?&]achnet\b/.test(location.search);
  const PM = location.pathname.match(/\/games\/([a-z0-9-]+)\//i);
  const GAME = PM ? PM[1] : null;
  const HOME = !GAME && !!document.getElementById("grid");
  const PLAY = ["day-city", "war-of-island", "my-city", "tribe-kingdom", "bob"];   // игры, которые идут в браузере
  const today = (d = new Date()) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");

  /* ---------------- хранилище: счётчики складываются, максимумы и множества объединяются (несколько вкладок не мешают) ---------------- */
  const blank = () => ({ c: {}, m: {}, s: {}, v: {}, u: {} });
  function read() { try { const o = JSON.parse(localStorage.getItem(LSK)); if (o && o.c) { ["m", "s", "v", "u"].forEach(k => o[k] = o[k] || {}); return o; } } catch (e) {} return blank(); }
  let RS = read(), D = {}, saveT = 0;
  function save() {
    clearTimeout(saveT); saveT = 0;
    const d = read();
    for (const k in D) d.c[k] = (d.c[k] || 0) + D[k];
    for (const k in RS.m) if (!(d.m[k] >= RS.m[k])) d.m[k] = RS.m[k];
    for (const k in RS.s) { const a = d.s[k] = d.s[k] || {}; for (const x in RS.s[k]) a[x] = 1; }
    for (const k in RS.v) d.v[k] = RS.v[k];
    for (const k in RS.u) if (!d.u[k]) d.u[k] = RS.u[k];
    const old = today(new Date(Date.now() - 8 * 864e5));
    for (const k in d.c) { const m = k.match(/^(site|play):(.+)$/); if (m && m[2] < old) delete d.c[k]; }
    D = {}; RS = d;
    try { localStorage.setItem(LSK, JSON.stringify(d)); } catch (e) {}
  }
  const later = () => { if (!saveT) saveT = setTimeout(save, 2500); };
  const inc = (k, n = 1) => { RS.c[k] = (RS.c[k] || 0) + n; D[k] = (D[k] || 0) + n; later(); };
  const max = (k, n) => { if (!(RS.m[k] >= n)) { RS.m[k] = n; later(); } };
  const add = (k, x) => { const a = RS.s[k] = RS.s[k] || {}; if (!a[x]) { a[x] = 1; later(); return true; } return false; };
  const C = k => RS.c[k] || 0, M = k => RS.m[k] || 0, N = k => Object.keys(RS.s[k] || {}).length, has = (k, x) => !!(RS.s[k] && RS.s[k][x]);
  addEventListener("pagehide", save);
  document.addEventListener("visibilitychange", () => { if (document.hidden) save(); });

  /* ---------------- список достижений ---------------- */
  // g — группа, i — иконка, x — опыт, ok — условие, p — прогресс [сейчас, нужно]
  const GR = {
    site: { n: "Сайт", c: "#9ec5ff" }, robik: { n: "Робик", c: "#ff9ed2" }, tk: { n: "Племя", c: "#ffb35c" }, dc: { n: "Day City", c: "#ff6b6b" },
    bob: { n: "Боб", c: "#7ce0a0" }, mc: { n: "Мой город", c: "#6fd3ff" }, wi: { n: "Армия", c: "#c9a6ff" }, all: { n: "Общие", c: "#ffd23a" },
  };
  const streakMax = () => { const d = Object.keys(RS.s.days || {}).sort(); let best = 0, run = 0, prev = 0; for (const k of d) { const t = Date.parse(k + "T12:00:00"); run = prev && Math.round((t - prev) / 864e5) === 1 ? run + 1 : 1; prev = t; if (run > best) best = run; } return best; };
  const P = (cur, need) => [Math.min(cur, need), need];
  const HOURS = h => h * 3600;
  const A = [
    // --- сайт (16) ---
    { id: "s_first", g: "site", i: "🎮", n: "Новичок", d: "Открой свою первую игру", x: 10, p: () => P(N("open"), 1) },
    { id: "s_visit", g: "site", i: "👋", n: "Первый визит", d: "Зайди на сайт «Игры Робика»", x: 10, p: () => P(C("visits"), 1) },
    { id: "s_back", g: "site", i: "🔁", n: "Возвращение", d: "Заходи на сайт 2 дня подряд", x: 15, p: () => P(M("streak"), 2) },
    { id: "s_guest", g: "site", i: "📅", n: "Постоянный гость", d: "Заходи 7 дней подряд", x: 40, p: () => P(M("streak"), 7) },
    { id: "s_local", g: "site", i: "🏡", n: "Местный житель", d: "Заходи 30 дней подряд", x: 100, p: () => P(M("streak"), 30) },
    { id: "s_explore", g: "site", i: "🧭", n: "Исследователь", d: "Посмотри все разделы главной: Свежее, Игры, Новости, Скоро", x: 15, p: () => P(["fresh", "games", "news", "soon"].filter(x => has("sec", x)).length, 4) },
    { id: "s_windows", g: "site", i: "🪟", n: "Знаток сайта", d: "Открой все окна: приложение, уведомления, ролик и достижения", x: 25, p: () => P(["app", "bell", "video", "ach"].filter(x => has("win", x)).length, 4) },
    { id: "s_news_all", g: "site", i: "📰", n: "Любитель новостей", d: "Прочитай все новости на сайте", x: 25, p: () => P(N("news"), Math.max(M("newsTotal"), 1)) },
    { id: "s_news10", g: "site", i: "🗞️", n: "В курсе событий", d: "Прочитай 10 новостей", x: 15, p: () => P(N("news"), 10) },
    { id: "s_fav3", g: "site", i: "⭐", n: "Коллекционер", d: "Добавь 3 игры в избранное (звёздочка на карточке)", x: 15, p: () => P(M("fav"), 3) },
    { id: "s_favall", g: "site", i: "💖", n: "Свой список", d: "Добавь в избранное все игры", x: 25, p: () => P(M("favAll"), 1) },
    { id: "s_search", g: "site", i: "🔍", n: "Искатель", d: "Воспользуйся поиском игр 20 раз", x: 15, p: () => P(C("search"), 20) },
    { id: "s_random", g: "site", i: "🎲", n: "Счастливый случай", d: "Нажми «Случайная игра» 10 раз", x: 15, p: () => P(C("rand"), 10) },
    { id: "s_travel", g: "site", i: "🗺️", n: "Путешественник", d: "Играй в 10 разных дней", x: 40, p: () => P(N("pdays"), 10) },
    { id: "s_nonstop", g: "site", i: "⏳", n: "Без остановки", d: "Проведи на сайте и в играх 3 часа за один день", x: 40, p: () => P(Math.floor(M("siteDay") / 60), 180) },
    { id: "s_egg", g: "site", i: "🥚", n: "Секрет сайта", d: "Найди пасхалку на главной странице", x: 25, p: () => P(N("egg"), 1) },
    // --- Робик (10) ---
    { id: "r_tap1", g: "robik", i: "👆", n: "Привет, Робик!", d: "Нажми на Робика", x: 10, p: () => P(C("taps"), 1) },
    { id: "r_tap10", g: "robik", i: "🤚", n: "Друг Робика", d: "Нажми на Робика 10 раз", x: 10, p: () => P(C("taps"), 10) },
    { id: "r_tap100", g: "robik", i: "💯", n: "Лучший друг", d: "Нажми на Робика 100 раз", x: 25, p: () => P(C("taps"), 100) },
    { id: "r_tap500", g: "robik", i: "🔥", n: "Фанат Робика", d: "Нажми на Робика 500 раз", x: 50, p: () => P(C("taps"), 500) },
    { id: "r_tap1000", g: "robik", i: "👑", n: "Повелитель кликов", d: "Нажми на Робика 1000 раз", x: 100, p: () => P(C("taps"), 1000) },
    { id: "r_fast", g: "robik", i: "⚡", n: "Скоростное нажатие", d: "20 нажатий на Робика за 10 секунд", x: 25, p: () => P(M("burst"), 20) },
    { id: "r_listen", g: "robik", i: "👂", n: "Терпеливый слушатель", d: "Услышь все фразы Робика: на главной и в помощнике", x: 25, p: () => P(N("lines"), 15) },
    { id: "r_secret", g: "robik", i: "🤫", n: "Секретный диалог", d: "Услышь редкую секретную фразу Робика", x: 40, p: () => P(M("secret"), 1) },
    { id: "r_react", g: "robik", i: "🥰", n: "Робик одобряет", d: "Увидь все 10 реакций Робика", x: 25, p: () => P(N("react"), 10) },
    { id: "r_days", g: "robik", i: "💞", n: "Неразлучные", d: "Общайся с Робиком 7 разных дней", x: 40, p: () => P(N("rdays"), 7) },
    // --- Племя (11) ---
    { id: "tk_knight", g: "tk", i: "🛡️", n: "Рыцарь", d: "Победи бота в режиме войны", x: 25, p: () => P(C("tk_win"), 1) },
    { id: "tk_marshal", g: "tk", i: "⚔️", n: "Маршал", d: "Победи 5 раз на тяжёлой сложности", x: 100, p: () => P(C("tk_hard"), 5) },
    { id: "tk_settle", g: "tk", i: "🛖", n: "Первое поселение", d: "Построй первое здание", x: 10, p: () => P(M("tk_build"), 1) },
    { id: "tk_lands", g: "tk", i: "🏰", n: "Хозяин земель", d: "Пусть в твоём королевстве будет 25 построек", x: 25, p: () => P(M("tk_build"), 25) },
    { id: "tk_econ", g: "tk", i: "💰", n: "Экономист", d: "Добудь 10 000 ресурсов", x: 40, p: () => P(Math.floor(C("tk_res")), 10000) },
    { id: "tk_ally", g: "tk", i: "🤝", n: "Дипломат", d: "Заключи первый союз", x: 15, p: () => P(M("tk_ally"), 1) },
    { id: "tk_battles", g: "tk", i: "🗡️", n: "Полководец", d: "Проведи 10 сражений", x: 40, p: () => P(C("tk_battle"), 10) },
    { id: "tk_conq", g: "tk", i: "🏴", n: "Завоеватель", d: "Уничтожь или захвати 3 вражеские державы", x: 40, p: () => P(C("tk_conq"), 3) },
    { id: "tk_emperor", g: "tk", i: "👑", n: "Император", d: "Дойди до последней эпохи", x: 50, p: () => P(M("tk_top"), 1) },
    { id: "tk_streak", g: "tk", i: "🔥", n: "Непобедимый", d: "Выиграй 5 войн подряд", x: 100, p: () => P(M("tk_streak"), 5) },
    { id: "tk_vet", g: "tk", i: "🎖️", n: "Ветеран Племени", d: "Сыграй 10 партий", x: 25, p: () => P(C("tk_games"), 10) },
    // --- Day City (8) ---
    { id: "dc_first", g: "dc", i: "🚗", n: "Первый выезд", d: "Сядь за руль и поезжай", x: 10, p: () => P(M("dc_drive"), 1) },
    { id: "dc_speed", g: "dc", i: "💨", n: "Уличный гонщик", d: "Разгонись почти до максимальной скорости машины", x: 15, p: () => P(M("dc_fast"), 1) },
    { id: "dc_clean", g: "dc", i: "✨", n: "Без царапин", d: "Проедь 10 минут без единой аварии", x: 40, p: () => P(Math.floor(M("dc_clean") / 60), 10) },
    { id: "dc_heat1", g: "dc", i: "🚨", n: "Нарушитель", d: "Получи первую звезду розыска", x: 10, p: () => P(M("dc_heat"), 1) },
    { id: "dc_heat5", g: "dc", i: "⭐", n: "Особо опасен", d: "Получи 5 звёзд розыска", x: 40, p: () => P(M("dc_heat"), 5) },
    { id: "dc_100km", g: "dc", i: "🛣️", n: "Король дорог", d: "Проедь 100 км", x: 50, p: () => P(Math.floor(C("dc_dist") / 1000), 100) },
    { id: "dc_tourist", g: "dc", i: "📍", n: "Турист", d: "Побывай во всех важных местах города", x: 40, p: () => P(N("dc_places"), 11) },
    { id: "dc_escape", g: "dc", i: "🏃", n: "Неуловимый", d: "Оторвись от полиции при 5 звёздах", x: 100, p: () => P(C("dc_esc5"), 1) },
    // --- Боб (7) ---
    { id: "bob_first", g: "bob", i: "🧑‍⚕️", n: "Первый пациент", d: "Начни наблюдение за Бобом", x: 10, p: () => P(C("bob_sims"), 1) },
    { id: "bob_diag", g: "bob", i: "🩺", n: "Диагност", d: "Заметь болезнь у Боба", x: 15, p: () => P(M("bob_noticed"), 1) },
    { id: "bob_doc", g: "bob", i: "💊", n: "Начинающий врач", d: "Начни лечение", x: 15, p: () => P(M("bob_saved"), 1) },
    { id: "bob_10", g: "bob", i: "📚", n: "Медицинская энциклопедия", d: "Пронаблюдай 10 разных болезней до конца", x: 50, p: () => P(N("bob_out"), 10) },
    { id: "bob_all", g: "bob", i: "🎓", n: "Медицинский эксперт", d: "Попробуй все болезни", x: 100, p: () => P(N("bob_tried"), Math.max(M("bob_total"), 22)) },
    { id: "bob_24h", g: "bob", i: "🕰️", n: "Долгое наблюдение", d: "Наблюдай за одним пациентом 7 игровых дней", x: 25, p: () => P(Math.floor(M("bob_hrs") / 24), 7) },
    { id: "bob_5", g: "bob", i: "🧪", n: "Экспериментатор", d: "Попробуй 5 разных болезней", x: 25, p: () => P(N("bob_tried"), 5) },
    // --- Мой город (9) ---
    { id: "mc_first", g: "mc", i: "🏠", n: "Первый дом", d: "Построй первое здание", x: 10, p: () => P(M("mc_b"), 1) },
    { id: "mc_10", g: "mc", i: "🏘️", n: "Посёлок", d: "Построй 10 зданий", x: 15, p: () => P(M("mc_b"), 10) },
    { id: "mc_lv5", g: "mc", i: "📈", n: "Растущий город", d: "Дойди до 5 уровня города", x: 25, p: () => P(M("mc_lv"), 5) },
    { id: "mc_50", g: "mc", i: "🌆", n: "Мегаполис", d: "Построй 50 зданий", x: 40, p: () => P(M("mc_b"), 50) },
    { id: "mc_sky", g: "mc", i: "🏙️", n: "Город будущего", d: "Построй первый небоскрёб", x: 25, p: () => P(M("mc_sky"), 1) },
    { id: "mc_tall", g: "mc", i: "🏢", n: "Высотный район", d: "Построй 10 высоких зданий", x: 40, p: () => P(M("mc_tall"), 10) },
    { id: "mc_mayor", g: "mc", i: "🎩", n: "Мэр", d: "Пусть в городе живёт 1000 жителей", x: 40, p: () => P(M("mc_pop"), 1000) },
    { id: "mc_infra", g: "mc", i: "⚡", n: "Городская инфраструктура", d: "Обеспечь город светом и водой, построй службы и общественные здания", x: 25, p: () => P(M("mc_infra"), 1) },
    { id: "mc_happy", g: "mc", i: "😊", n: "Идеальный город", d: "Сделай жителей счастливыми на 95%", x: 50, p: () => P(Math.floor(M("mc_happy")), 95) },
    // --- Армия: Война с высоты (6) ---
    { id: "wi_first", g: "wi", i: "🪖", n: "Первое сражение", d: "Проведи первый бой", x: 10, p: () => P(Math.max(C("wi_battles"), M("wi_wins")), 1) },
    { id: "wi_win1", g: "wi", i: "🎖️", n: "Командир", d: "Одержи первую победу", x: 15, p: () => P(M("wi_wins"), 1) },
    { id: "wi_win5", g: "wi", i: "🧠", n: "Тактик", d: "Одержи 5 побед", x: 25, p: () => P(M("wi_wins"), 5) },
    { id: "wi_win20", g: "wi", i: "⭐", n: "Генерал", d: "Одержи 20 побед", x: 50, p: () => P(M("wi_wins"), 20) },
    { id: "wi_strong", g: "wi", i: "♟️", n: "Стратег", d: "Победи армию, которая больше твоей", x: 40, p: () => P(M("wi_strong"), 1) },
    { id: "wi_streak", g: "wi", i: "🔥", n: "Мастер войны", d: "Выиграй 10 боёв подряд", x: 100, p: () => P(M("wi_streak"), 10) },
    // --- общие (12) ---
    { id: "a_5", g: "all", i: "🥉", n: "Первые шаги", d: "Получи 5 достижений", x: 10, p: () => P(got(), 5) },
    { id: "a_10", g: "all", i: "🥈", n: "Собиратель", d: "Получи 10 достижений", x: 15, p: () => P(got(), 10) },
    { id: "a_15", g: "all", i: "🥇", n: "Охотник за наградами", d: "Получи 15 достижений", x: 25, p: () => P(got(), 15) },
    { id: "a_30", g: "all", i: "🏅", n: "Легенда", d: "Получи 30 достижений", x: 50, p: () => P(got(), 30) },
    { id: "a_all", g: "all", i: "🏆", n: "Абсолютный чемпион", d: "Получи все остальные достижения", x: 200, p: () => P(got("a_all"), A.length - 1) },
    { id: "a_univ", g: "all", i: "🎯", n: "Универсал", d: "Запусти каждую игру на сайте", x: 25, p: () => P(PLAY.filter(g => has("open", g)).length, PLAY.length) },
    { id: "a_uniplay", g: "all", i: "🕹️", n: "Универсальный игрок", d: "Поиграй по 30 минут в каждую игру", x: 50, p: () => P(PLAY.filter(g => C("gt:" + g) >= 1800).length, PLAY.length) },
    { id: "a_marathon", g: "all", i: "🏃", n: "Игровой марафон", d: "Играй 5 часов за один день", x: 50, p: () => P(Math.floor(M("playDay") / 60), 300) },
    { id: "a_veteran", g: "all", i: "🎗️", n: "Ветеран", d: "Наиграй 50 часов", x: 100, p: () => P(Math.floor(C("playTotal") / 3600), 50) },
    { id: "a_pioneer", g: "all", i: "🚩", n: "Первооткрыватель", d: "Получи достижение в каждой игре", x: 40, p: () => P(["tk", "dc", "bob", "mc", "wi"].filter(g => A.some(a => a.g === g && RS.u[a.id])).length, 5) },
    { id: "a_eggs", g: "all", i: "🔐", n: "Секретный коллекционер", d: "Найди все 3 пасхалки на главной", x: 50, p: () => P(N("egg"), 3) },
    { id: "a_fan", g: "all", i: "💙", n: "Верный поклонник", d: "Заходи на сайт 100 разных дней", x: 100, p: () => P(N("days"), 100) },
  ];
  const BY = {}; A.forEach(a => BY[a.id] = a);
  function got(except) { let n = 0; for (const a of A) if (a.id !== except && RS.u[a.id]) n++; return n; }
  const xpOf = () => A.reduce((s, a) => s + (RS.u[a.id] ? a.x : 0), 0);
  const level = xp => { let lv = 1, need = 60, left = xp; while (left >= need) { left -= need; lv++; need = Math.round(need * 1.15); } return { lv, cur: left, need }; };

  /* ---------------- общий счётчик «есть у N игроков» ---------------- */
  const NS = "robikgames-k7p2", API = "https://abacus.jasoncameron.dev";
  const hitQ = [];
  function hit(key) {
    if (LOCAL || has("hit", key)) return;
    fetch(`${API}/hit/${NS}/${key}`, { cache: "no-store" }).then(r => { if (r.ok) { add("hit", key); save(); bumpCache(key); } }).catch(() => {});
  }
  const CK = "robik-ach-counts";
  function cache() { try { return JSON.parse(localStorage.getItem(CK)) || {}; } catch (e) { return {}; } }
  function bumpCache(key) { const c = cache(); if (c.v && c.v[key] != null) { c.v[key]++; try { localStorage.setItem(CK, JSON.stringify(c)); } catch (e) {} } }
  // сервис пускает 30 запросов за 10 секунд — поэтому читаем по одному, не спеша, сначала открытый раздел; итог кэшируем на 30 минут
  let fetching = false;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  function counts(first, onPart) {
    const c = cache(), v = Object.assign({}, c.v || {}), stamp = c.s || {};
    const fresh = k => stamp[k] && Date.now() - stamp[k] < 30 * 60e3;
    const prio = first && first !== "all_" ? A.filter(a => a.g === first) : [];
    const keys = ["players", ...prio.map(a => "a-" + a.id), ...A.map(a => "a-" + a.id)].filter((k, n, arr) => arr.indexOf(k) === n && !fresh(k));
    if (fetching || !keys.length) return Promise.resolve(v);
    fetching = true;
    return (async () => {
      let n = 0;
      for (const k of keys) {
        if (modal && modal.hidden && n > 0) break;                // окно закрыли — дочитаем в следующий раз
        let r = null; try { r = await fetch(`${API}/get/${NS}/${k}`, { cache: "no-store" }); } catch (e) {}
        if (r && r.status === 429) { await sleep(10500); continue; }
        if (r && (r.ok || r.status === 404)) { let val = 0; try { const j = await r.json(); if (typeof j.value === "number") val = j.value; } catch (e) {} v[k] = val; stamp[k] = Date.now(); }
        if (++n % 4 === 0) { try { localStorage.setItem(CK, JSON.stringify({ v, s: stamp })); } catch (e) {} onPart && onPart(v); }
        await sleep(380);
      }
      try { localStorage.setItem(CK, JSON.stringify({ v, s: stamp })); } catch (e) {}
      fetching = false; onPart && onPart(v); return v;
    })().catch(() => { fetching = false; return v; });
  }

  /* ---------------- проверка и всплывашка ---------------- */
  let checkT = 0, booted = false;
  const check = () => { if (!checkT) checkT = setTimeout(runCheck, 250); };
  function runCheck() {
    checkT = 0;
    max("streak", streakMax());
    const fresh = [];
    for (let pass = 0; pass < 3; pass++) {           // общие достижения зависят от других — несколько проходов
      let any = false;
      for (const a of A) {
        if (RS.u[a.id]) continue;
        let ok = false; try { const [c, n] = a.p(); ok = c >= n; } catch (e) {}
        if (ok) { RS.u[a.id] = Date.now(); fresh.push(a); any = true; }
      }
      if (!any) break;
    }
    if (!fresh.length) return;
    save();
    fresh.forEach(a => hit("a-" + a.id));
    const show = fresh.slice(0, 3);
    show.forEach(toast);
    if (fresh.length > show.length) toast({ i: "🏆", n: "И ещё " + (fresh.length - show.length) + " " + plural(fresh.length - show.length, "достижение", "достижения", "достижений") + "!", x: 0, g: "all", more: 1 });
    renderHome();
  }
  const plural = (n, a, b, c) => { const m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 10 || h >= 20) ? b : c; };

  let css = false;
  function addCss() {
    if (css) return; css = true;
    const st = document.createElement("style");
    st.textContent = `
.ra-toasts{position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:2147483000;display:flex;flex-direction:column;gap:8px;pointer-events:none;width:min(360px,calc(100vw - 20px));font:500 14px/1.35 "Onest",system-ui,-apple-system,"Segoe UI",sans-serif}
.ra-t{display:flex;align-items:center;gap:12px;padding:10px 14px 10px 10px;border-radius:16px;background:rgba(20,25,38,.94);color:#e7edf7;border:1px solid var(--rc,#ffd23a);box-shadow:0 10px 30px rgba(0,0,0,.45),0 0 24px color-mix(in srgb,var(--rc,#ffd23a) 35%,transparent);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);animation:ra-in .5s cubic-bezier(.2,.9,.2,1.2) both;pointer-events:auto;cursor:pointer}
.ra-t.out{animation:ra-out .4s ease both}
.ra-t .ri{flex:none}
.ra-t small{display:block;color:var(--rc,#ffd23a);font-size:11px;letter-spacing:.08em;text-transform:uppercase;font-weight:700}
.ra-t b{display:block;font-size:15px}
.ra-t em{margin-left:auto;font-style:normal;color:#ffd23a;font-weight:700;white-space:nowrap}
@keyframes ra-in{from{opacity:0;transform:translateY(-24px) scale(.9)}to{opacity:1;transform:none}}
@keyframes ra-out{to{opacity:0;transform:translateY(-16px) scale(.95)}}
.ri{--rc:#ffd23a;width:48px;height:48px;border-radius:14px;display:grid;place-items:center;font-size:26px;position:relative;background:radial-gradient(circle at 30% 25%,color-mix(in srgb,var(--rc) 55%,#fff 10%),color-mix(in srgb,var(--rc) 30%,#121722) 70%);box-shadow:inset 0 1px 0 rgba(255,255,255,.35),inset 0 -3px 0 rgba(0,0,0,.25),0 4px 12px color-mix(in srgb,var(--rc) 30%,transparent)}
.ri.lk{background:#1f2636;box-shadow:inset 0 0 0 1px #35415a;filter:grayscale(1);opacity:.55}
.ri.lk::after{content:"🔒";position:absolute;right:-5px;bottom:-5px;font-size:14px;filter:none}
.ra-m{position:fixed;inset:0;z-index:2147482000;background:rgba(6,9,15,.72);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:12px;font:500 14px/1.45 "Onest",system-ui,-apple-system,"Segoe UI",sans-serif;color:#e7edf7}
.ra-m[hidden]{display:none}
.ra-box{width:min(980px,100%);max-height:calc(100dvh - 24px);display:flex;flex-direction:column;background:#151b28;border:1px solid #283146;border-radius:22px;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.5)}
.ra-hd,.ra-tabs{flex:none}
.ra-hd{padding:18px 20px 12px;border-bottom:1px solid #283146;display:grid;grid-template-columns:auto 1fr auto;gap:14px;align-items:center}
.ra-lv{width:58px;height:58px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(#ffd23a var(--p,0%),#283146 0);position:relative;font-weight:800;font-size:20px}
.ra-lv::before{content:"";position:absolute;inset:5px;border-radius:50%;background:#151b28}
.ra-lv span{position:relative}
.ra-hd h2{margin:0;font-size:22px;line-height:1.1}
.ra-hd p{margin:3px 0 0;color:#a6b2c6;font-size:13px}
.ra-x{width:40px;height:40px;border-radius:12px;border:1px solid #35415a;background:#1a2130;color:#e7edf7;font-size:18px;cursor:pointer}
.ra-tabs{display:flex;gap:6px;padding:10px 16px;overflow-x:auto;border-bottom:1px solid #283146;scrollbar-width:none}
.ra-tabs button{flex:none;border:1px solid #35415a;background:#1a2130;color:#a6b2c6;border-radius:999px;padding:6px 12px;font:inherit;font-size:13px;cursor:pointer;white-space:nowrap}
.ra-tabs button[aria-pressed=true]{background:#9ec5ff;color:#121722;border-color:#9ec5ff;font-weight:700}
.ra-list{overflow:auto;padding:14px 16px 20px;display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:10px;overscroll-behavior:contain}
.ra-c{display:flex;gap:12px;align-items:flex-start;padding:12px;border-radius:16px;background:#1a2130;border:1px solid #283146}
.ra-c.on{border-color:color-mix(in srgb,var(--rc) 55%,#283146);background:linear-gradient(180deg,color-mix(in srgb,var(--rc) 10%,#1a2130),#1a2130)}
.ra-c .ri{width:52px;height:52px;flex:none;font-size:28px}
.ra-c h3{margin:0;font-size:15px;line-height:1.25}
.ra-c p{margin:2px 0 6px;color:#a6b2c6;font-size:12.5px;line-height:1.35}
.ra-c .ra-b{height:6px;border-radius:9px;background:#283146;overflow:hidden;margin:2px 0 5px}
.ra-c .ra-b i{display:block;height:100%;background:var(--rc);border-radius:9px}
.ra-c .ra-f{display:flex;flex-wrap:wrap;justify-content:space-between;gap:2px 10px;font-size:11.5px;color:#76839a}
.ra-c .ra-f b{color:#ffd23a;font-weight:700}
.ra-c.on .ra-f .ra-ok{color:var(--rc)}
.ra-sum{display:flex;flex-wrap:wrap;align-items:center;gap:16px;padding:18px;border:1px solid var(--line,#283146);border-radius:20px;background:var(--bg-2,#1a2130)}
.ra-sum .ra-lv{width:68px;height:68px;font-size:24px}
.ra-sum .ra-lv::before{background:var(--bg-2,#1a2130)}
.ra-sum .ra-txt{flex:1 1 220px;min-width:0}
.ra-sum h3{margin:0 0 4px;font-size:20px}
.ra-sum p{margin:0;color:var(--ink-2,#a6b2c6);font-size:14px}
.ra-sum .ra-row{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}
.ra-sum .ra-row .ri{width:38px;height:38px;font-size:20px;border-radius:11px}
.ra-btn{border:0;border-radius:999px;padding:12px 18px;background:var(--acc,#9ec5ff);color:var(--acc-ink,#121722);font:700 15px/1 "Onest",system-ui,sans-serif;cursor:pointer}
.ra-rain{position:fixed;top:-60px;z-index:2147483001;pointer-events:none;font-size:34px;animation:ra-fall linear forwards}
@keyframes ra-fall{to{transform:translateY(calc(100vh + 120px)) rotate(540deg)}}
@media (max-width:560px){.ra-hd{padding:14px 14px 10px}.ra-list{grid-template-columns:1fr;padding:12px}.ra-hd h2{font-size:19px}.ra-lv{width:50px;height:50px;font-size:17px}}
@media (prefers-reduced-motion:reduce){.ra-t,.ra-t.out{animation:none}}`;
    document.head.appendChild(st);
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const icon = (a, locked) => `<span class="ri${locked ? " lk" : ""}" style="--rc:${GR[a.g].c}" aria-hidden="true">${a.i}</span>`;
  let tBox = null, tQ = [], tBusy = 0;
  function toast(a) {
    if (!document.body) return;
    addCss();
    if (!tBox) { tBox = document.createElement("div"); tBox.className = "ra-toasts"; tBox.setAttribute("aria-live", "polite"); document.body.appendChild(tBox); }
    tQ.push(a); pump();
  }
  function pump() {
    if (tBusy >= 2 || !tQ.length) return;
    const a = tQ.shift(); tBusy++;
    const el = document.createElement("div");
    el.className = "ra-t"; el.style.setProperty("--rc", GR[a.g].c);
    el.innerHTML = `${icon(a)}<div><small>${a.more ? "Достижения" : "Достижение получено!"}</small><b>${esc(a.n)}</b></div>${a.x ? `<em>+${a.x} XP</em>` : ""}`;
    el.onclick = () => openPanel(a.id ? a.g : "all");
    tBox.appendChild(el);
    if (window.Robik && window.Robik.bubble && HOME && !a.more) try { window.Robik.bubble("Ура! Новое достижение: «" + a.n + "» 🏆", 3800); } catch (e) {}
    setTimeout(() => { el.classList.add("out"); setTimeout(() => { el.remove(); tBusy--; pump(); }, 400); }, 4200);
  }

  /* ---------------- окно со всеми достижениями ---------------- */
  let modal = null, tab = "all_";
  function openPanel(g) {
    addCss();
    add("win", "ach"); check();
    if (g && GR[g]) tab = g;
    if (!modal) {
      modal = document.createElement("div"); modal.className = "ra-m"; modal.hidden = true;
      modal.setAttribute("role", "dialog"); modal.setAttribute("aria-modal", "true"); modal.setAttribute("aria-label", "Достижения");
      modal.innerHTML = `<div class="ra-box"><div class="ra-hd"><div class="ra-lv"><span></span></div><div><h2>🏆 Достижения</h2><p class="ra-st"></p></div><button class="ra-x" type="button" aria-label="Закрыть">✕</button></div><div class="ra-tabs" role="group" aria-label="Разделы"></div><div class="ra-list" data-lenis-prevent></div></div>`;
      modal.addEventListener("click", e => { if (e.target === modal || e.target.closest(".ra-x")) closePanel(); const b = e.target.closest(".ra-tabs button"); if (b) { tab = b.dataset.g; drawPanel(); counts(tab, v => { CNT = v; if (!modal.hidden) drawPanel(); }); } });
      addEventListener("keydown", e => { if (e.key === "Escape" && modal && !modal.hidden) closePanel(); });
      document.body.appendChild(modal);
    }
    modal.hidden = false; document.documentElement.style.overflow = "hidden";
    drawPanel();
    counts(tab, v => { CNT = v; if (!modal.hidden) drawPanel(); });
  }
  function closePanel() { if (modal) modal.hidden = true; document.documentElement.style.overflow = ""; }
  let CNT = (cache().v) || null;
  function drawPanel() {
    if (!modal) return;
    const xp = xpOf(), L = level(xp), n = got(), pl = CNT && CNT.players && Math.max(CNT.players, 1);
    modal.querySelector(".ra-lv").style.setProperty("--p", Math.round(L.cur / L.need * 100) + "%");
    modal.querySelector(".ra-lv span").textContent = L.lv;
    modal.querySelector(".ra-st").textContent = `Уровень ${L.lv} · ${L.cur}/${L.need} XP до следующего · получено ${n} из ${A.length}` + (pl ? ` · игроков на сайте: ${pl}` : "");
    const tabs = [["all_", "Все"], ...Object.keys(GR).map(k => [k, GR[k].n])];
    modal.querySelector(".ra-tabs").innerHTML = tabs.map(([k, t]) => { const list = k === "all_" ? A : A.filter(a => a.g === k); const h = list.filter(a => RS.u[a.id]).length; return `<button type="button" data-g="${k}" aria-pressed="${tab === k}">${esc(t)} ${h}/${list.length}</button>`; }).join("");
    const list = (tab === "all_" ? A : A.filter(a => a.g === tab)).slice().sort((a, b) => (!!RS.u[b.id]) - (!!RS.u[a.id]));
    modal.querySelector(".ra-list").innerHTML = list.map(a => {
      const on = !!RS.u[a.id]; let c = 0, need = 1; try { [c, need] = a.p(); } catch (e) {}
      const k0 = CNT && CNT["a-" + a.id], k = on && k0 === 0 ? 1 : k0, pct = k != null && pl ? Math.max(k ? 1 : 0, Math.round(k / pl * 100)) : null;
      const who = k == null ? "есть у … игроков" : k === 0 ? "пока ни у кого — будь первым!" : `есть у ${k} ${plural(k, "игрока", "игроков", "игроков")}` + (pct != null ? ` (${Math.min(100, pct)}%)` : "");
      const prog = on ? `<span class="ra-ok">✓ получено ${new Date(RS.u[a.id]).toLocaleDateString("ru-RU")}</span>` : need > 1 ? `<span>${fmt(c)} / ${fmt(need)}</span>` : `<span>не получено</span>`;
      return `<div class="ra-c${on ? " on" : ""}" style="--rc:${GR[a.g].c}">${icon(a, !on)}<div style="flex:1;min-width:0"><h3>${esc(a.n)}</h3><p>${esc(a.d)}</p>${!on && need > 1 ? `<div class="ra-b"><i style="width:${Math.round(c / need * 100)}%"></i></div>` : ""}<div class="ra-f">${prog}<span>👥 ${who} · <b>${a.x} XP</b></span></div></div></div>`;
    }).join("");
  }
  const fmt = n => n >= 10000 ? Math.round(n / 1000) + " тыс." : String(n);

  // карточка на главной
  function renderHome() {
    const box = document.getElementById("achBox"); if (!box) return;
    addCss();
    const xp = xpOf(), L = level(xp), n = got();
    const last = A.filter(a => RS.u[a.id]).sort((a, b) => RS.u[b.id] - RS.u[a.id]).slice(0, 10);
    const next = A.filter(a => !RS.u[a.id]).map(a => { let r = 0; try { const [c, nd] = a.p(); r = c / nd; } catch (e) {} return [a, r]; }).sort((a, b) => b[1] - a[1]).slice(0, Math.max(0, 10 - last.length) || 3);
    box.innerHTML = `<div class="ra-sum"><div class="ra-lv" style="--p:${Math.round(L.cur / L.need * 100)}%"><span>${L.lv}</span></div>
      <div class="ra-txt"><h3>Уровень ${L.lv} · ${n} из ${A.length}</h3><p>${n ? "Последние награды и ближайшие цели:" : "Играй, заходи каждый день, нажимай на Робика — и собирай награды!"}</p>
      <div class="ra-row">${last.map(a => `<span title="${esc(a.n)}">${icon(a)}</span>`).join("")}${next.map(([a]) => `<span title="${esc(a.n + " — " + a.d)}">${icon(a, true)}</span>`).join("")}</div></div>
      <button class="ra-btn" type="button" id="achOpen">Все достижения →</button></div>`;
    box.querySelector("#achOpen").onclick = () => openPanel();
  }

  /* ---------------- события от сайта и Робика ---------------- */
  const tapTimes = [];
  const EV = {
    tap() { inc("taps"); add("rdays", today()); const n = performance.now(); tapTimes.push(n); while (tapTimes.length && n - tapTimes[0] > 10000) tapTimes.shift(); max("burst", tapTimes.length); },
    react(i) { add("react", "r" + i); },
    line(i) { add("lines", "h" + i); },
    faq(i) { add("lines", "f" + i); add("rdays", today()); },
    secret() { max("secret", 1); },
    fav(n, all) { max("fav", n); if (all) max("favAll", 1); },
    search() { inc("search"); },
    rand() { inc("rand"); },
    egg(id) { if (add("egg", id)) { rain(["🥚", "🐣", "✨", "🎉"]); if (window.Robik && Robik.bubble) try { Robik.bubble("Ого! Ты нашёл пасхалку 🥚 (" + N("egg") + " из 3)", 4500); } catch (e) {} } },
    open(g) { add("open", g); },
  };
  function ev(name, ...a) { const f = EV[name]; if (f) { try { f(...a); } catch (e) {} check(); } }
  function rain(list) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    addCss();
    for (let i = 0; i < 26; i++) {
      const s = document.createElement("span"); s.className = "ra-rain"; s.textContent = list[i % list.length];
      s.style.left = Math.random() * 100 + "vw"; s.style.animationDuration = 1.8 + Math.random() * 1.6 + "s"; s.style.animationDelay = Math.random() * .8 + "s";
      document.body.appendChild(s); setTimeout(() => s.remove(), 4500);
    }
  }

  /* ---------------- время на сайте и в играх ---------------- */
  let lastAct = Date.now();
  ["pointerdown", "keydown", "touchstart", "wheel", "mousemove"].forEach(e => addEventListener(e, () => { lastAct = Date.now(); }, { passive: true, capture: true }));
  setInterval(() => {
    if (document.hidden || Date.now() - lastAct > 150000) return;
    const d = today();
    inc("site:" + d, 10); max("siteDay", RS.c["site:" + d]);
    if (GAME && PLAY.includes(GAME)) { inc("gt:" + GAME, 10); inc("playTotal", 10); inc("play:" + d, 10); max("playDay", RS.c["play:" + d]); add("pdays", d); }
    check();
  }, 10000);

  /* ---------------- наблюдатели за играми (читают переменные игры раз в секунду) ---------------- */
  const W = {};
  const glob = name => { try { return (0, eval)("typeof " + name + "!=='undefined'?" + name + ":undefined"); } catch (e) { return undefined; } };
  const WATCH = {
    "day-city"() {
      const car_ = glob("car"), md = glob("mode"); if (!car_ || md == null) return;
      // аварии и побег — оборачиваем функции игры
      if (!W.wrapped) {
        const hf = glob("hitFx"), ec = glob("endChase"); W.wrapped = 1;
        if (typeof hf === "function") { window.hitFx = function () { W.clean = 0; return hf.apply(this, arguments); }; }
        if (typeof ec === "function") window.endChase = function (t) { try { if (/ОТОРВАЛ/i.test(String(t)) && glob("heat") >= 5) inc("dc_esc5"); } catch (e) {} return ec.apply(this, arguments); };
      }
      const foot = glob("FOOT"), drv = md !== "menu" && md !== "cut";
      const kmh = Math.abs(car_.vf || 0) * 3.6;
      if (drv && !foot && kmh > 10) max("dc_drive", 1);
      const cars = glob("CARS"), cid = glob("ci");
      if (drv && !foot && cars && cars[cid] && cars[cid][7] > 0 && kmh >= cars[cid][7] * 0.95) max("dc_fast", 1);
      if (drv && !foot && kmh > 5) { W.clean = (W.clean || 0) + 1; max("dc_clean", W.clean); }
      if (drv && !foot && W.lx != null) { const d = Math.hypot(car_.x - W.lx, car_.z - W.lz); if (d < 150) inc("dc_dist", d); }
      W.lx = car_.x; W.lz = car_.z;
      const h = glob("heat"); if (h > 0) max("dc_heat", h);
      const pl = glob("PLACES"), px = foot ? foot.x : car_.x, pz = foot ? foot.z : car_.z;
      if (drv && pl) pl.forEach(p => { if (!/^(market|paint)/.test(p[0]) && Math.hypot(px - p[2], pz - p[3]) < 45) add("dc_places", p[0]); });
    },
    "bob"() {
      const s = glob("S"), dz = glob("DZ");
      if (dz && dz.length) max("bob_total", dz.length - 1);
      if (!s || !s.d) return;
      const name = s.d.n, free = /Свободный/.test(name);
      if (W.sim !== s) { W.sim = s; W.counted = false; }
      if (!W.counted && (s.t || 0) > 0.05) { W.counted = true; inc("bob_sims"); if (!free) add("bob_tried", name); }
      if (s.noticed) max("bob_noticed", 1);
      if (s.saved) max("bob_saved", 1);
      if ((s.rec || s.dead || s.done) && !free) add("bob_out", name);
      if (s.t) max("bob_hrs", s.t);
    },
    "my-city"() {
      const c = window.CITY; if (!c || !c.grid || !c.B) return;
      if (c.ONLINE) return;                           // в онлайне считаем только свой город
      const seen = new Set(), cats = new Set(); let n = 0, sky = 0, tall = 0;
      for (const row of c.grid) for (const k of row) {
        if (!k || seen.has(k)) continue; seen.add(k);
        const d = c.B[k.t]; if (!d || /^(road|nature|tool|hid)$/.test(d.k) || k.cb > 0) continue;
        n++; cats.add(d.k); const h = d.h || 0; if (h >= 10) sky++; if (h >= 4) tall++;
      }
      max("mc_b", n); max("mc_sky", sky); max("mc_tall", tall);
      if (c.pop > 0) max("mc_pop", c.pop);
      if (c.happy > 0) max("mc_happy", c.happy);
      try { const lv = typeof c.curLevel === "function" ? c.curLevel() : c.curLevel; if (lv > 0) max("mc_lv", lv); } catch (e) {}
      if (c.eR >= 1 && c.wR >= 1 && cats.has("util") && cats.has("civic") && n >= 5) max("mc_infra", 1);
    },
    "tribe-kingdom"() {
      const g = glob("G"); if (!g || !g.P || !g.P[0]) return;
      const menu = document.getElementById("menu"), playing = menu && menu.hidden;
      if (W.g !== g) { W.g = g; W.started = false; W.over = !!g.over; W.sum = null; W.alive = null; W.units = new WeakSet(); }
      if (!playing) return;
      if (!W.started && g.t > 5) { W.started = true; inc("tk_games"); }
      const B = g.B || [];
      let b = 0; for (const x of B) if (x.own === 0 && !x.dead && x.s >= 1 && x.t !== "tc" && x.t !== "wall" && x.t !== "fence") b++;
      max("tk_build", b);
      const r = g.P[0].res || {}, sum = (r.w || 0) + (r.s || 0) + (r.f || 0) + (r.g || 0) + (r.i || 0) + (r.d || 0);
      if (W.sum != null && sum > W.sum) inc("tk_res", Math.min(sum - W.sum, 3000));
      W.sum = sum;
      if (g.allies && g.allies.size) max("tk_ally", 1);
      const ages = glob("AGES"); if (ages && g.age >= ages.length - 1) max("tk_top", 1);
      // сражения: враги гибнут — это бой; новая волна потерь через 20 с — новый бой
      if (g.mode === "war") {
        let dead = 0; for (const u of g.U || []) { if (u.own > 0 && u.dead && !W.units.has(u)) { W.units.add(u); dead++; } }
        if (dead && W.alive) { const now = Date.now(); if (!W.lastKill || now - W.lastKill > 20000) inc("tk_battle"); W.lastKill = now; }
        const alive = g.P.filter(p => p.own > 0 && p.alive).length;
        if (W.alive != null && alive < W.alive) inc("tk_conq", W.alive - alive);
        W.alive = alive;
        if (!W.alive0) { W.alive0 = 1; for (const u of g.U || []) if (u.own > 0 && u.dead) W.units.add(u); }
      }
      if (g.over && !W.over) {
        W.over = true;
        const et = document.getElementById("et"), win = et && /Победа/.test(et.textContent);
        if (g.mode === "war") {
          if (win) { inc("tk_win"); if (g.mult >= 1.3) inc("tk_hard"); RS.v.tk_cur = (RS.v.tk_cur || 0) + 1; max("tk_streak", RS.v.tk_cur); }
          else RS.v.tk_cur = 0;
          later();
        }
      }
      if (!g.over) W.over = false;
    },
    "war-of-island"() {
      const sc = glob("scene"), w = glob("wins"); if (sc == null || w == null) return;
      max("wi_wins", w);
      const bm = glob("botMemory"); if (bm && bm.streak) max("wi_streak", bm.streak);
      if (sc === "battle" && W.sc !== "battle") {
        inc("wi_battles");
        const ec = glob("enemyComp") || [], cn = glob("counts") || [];
        W.es = ec.length; W.ps = cn.reduce((a, b) => a + (b || 0), 0); W.boss = !!glob("bossWave"); W.w0 = w;
      }
      if (sc !== "battle" && W.sc === "battle" && w > (W.w0 || 0)) { if (W.boss || W.es > W.ps * 1.25) max("wi_strong", 1); }
      W.sc = sc;
    },
  };

  /* ---------------- главная: разделы, окна, новости, пасхалки ---------------- */
  function homeWatch() {
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { add("sec", e.target.id); check(); io.unobserve(e.target); } }), { threshold: 0.25 });
      ["fresh", "games", "news", "soon"].forEach(id => { const el = document.getElementById(id); if (el) io.observe(el); });
    }
    if (window.NEWS) max("newsTotal", window.NEWS.length);
    setInterval(() => {
      const app = document.getElementById("appM"), pan = document.getElementById("panel"), vm = document.getElementById("vmodal");
      let ch = false;
      if (app && !app.hidden) ch = add("win", "app") || ch;
      if (pan && pan.classList.contains("open")) ch = add("win", "bell") || ch;
      if (vm && !vm.hidden) ch = add("win", "video") || ch;
      document.querySelectorAll(".ni.in[id^='n-']").forEach(el => { ch = add("news", el.id.slice(2)) || ch; });
      if (ch) check();
    }, 1200);
    // открыл новость из колокольчика — тоже прочитал
    document.addEventListener("click", e => { const a = e.target.closest("#panelList a[data-id]"); if (a) { add("news", a.dataset.id); check(); } }, true);
    // пасхалка 1: семь раз нажать на логотип
    const clicks = (sel, need, id) => { let t = []; document.addEventListener("click", e => { if (!e.target.closest(sel)) return; const n = Date.now(); t = t.filter(x => n - x < 4000); t.push(n); if (t.length >= need) { t = []; ev("egg", id); } }, true); };
    clicks(".logo", 7, "logo");
    // пасхалка 2: пять раз нажать на бегущую строку (или код ↑↑↓↓←→←→BA на клавиатуре)
    clicks(".marquee", 5, "marq");
    const KON = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"]; let kp = 0;
    addEventListener("keydown", e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; kp = k === KON[kp] ? kp + 1 : k === KON[0] ? 1 : 0; if (kp === KON.length) { kp = 0; ev("egg", "marq"); } });
    // пасхалка 3: подержать палец (или кнопку мыши) на Робике 3 секунды
    const hero = document.getElementById("heroRobik");
    if (hero) {
      let ht = 0;
      const stop = () => clearTimeout(ht);
      hero.addEventListener("pointerdown", () => { stop(); ht = setTimeout(() => { ev("egg", "hold"); try { window.Robik && Robik.bubble("Ой, ты меня держишь! Это секрет 🤫", 4000); } catch (e) {} }, 3000); });
      ["pointerup", "pointerleave", "pointercancel"].forEach(e => hero.addEventListener(e, stop));
      hero.addEventListener("contextmenu", e => e.preventDefault());
    }
    renderHome();
    if (location.hash === "#ach-open") setTimeout(() => openPanel(), 300);
  }

  /* ---------------- запуск ---------------- */
  function boot() {
    if (booted) return; booted = true;
    inc("visits"); add("days", today());
    if (GAME) ev("open", GAME);
    if (!has("hit", "players")) hit("players");
    // отметки «есть у N», которые не ушли раньше (не было интернета)
    let k = 0; for (const a of A) if (RS.u[a.id] && !has("hit", "a-" + a.id) && k++ < 6) hit("a-" + a.id);
    if (HOME) homeWatch();
    const w = GAME && WATCH[GAME];
    if (w) setInterval(() => { try { w(); } catch (e) {} check(); }, 1000);
    check();
  }
  // очередь событий, пришедших до загрузки
  const q = Array.isArray(window.RA) ? window.RA : [];
  window.RA = { push: a => { if (Array.isArray(a)) ev(...a); return 0; } };
  window.RobikAch = { ev, open: openPanel, list: A, groups: GR, state: () => RS, check, counts, render: renderHome, _save: save };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
  q.forEach(a => { if (Array.isArray(a)) ev(...a); });
})();
