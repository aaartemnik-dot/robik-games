/* ===== Реализм 2: тяжесть и сроки болезней, возраст, температура/пульс/дыхание, возрастная модель Боба, анимации органов =====
   Учебная модель: цифры — ориентиры по типичному течению, а не медицинский прогноз. */
(function () {
  'use strict';
  if (typeof DZ === 'undefined') return;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const ez = t => { t = cl(t, 0, 1); return t * t * (3 - 2 * t); };
  const byName = n => DZ.find(d => d.n === n);
  const AGE = () => (typeof PERSON !== 'undefined' && PERSON && PERSON.age) || 18;
  window.AGE_OF = AGE;

  /* ---------- 1. Тяжесть (str: <1 — организм может справиться сам, >1 — без лечения не пройдёт) и сроки (часы) ---------- */
  // [str, длительность в часах, сам проходит?]
  const SEV = {
    'Простуда': [.4, 192, 1], 'ОРВИ': [.55, 168, 1], 'Грипп с осложнениями': [.75, 192, 1], 'COVID-19': [.72, 336, 0],
    'Ангина': [.8, 168], 'Фарингит': [.5, 168, 1], 'Ларингит': [.5, 168, 1], 'Синусит': [.55, 240, 1], 'Гайморит': [.7, 336],
    'Острый бронхит': [.6, 432, 1], 'Пневмония': [.95, 336], 'Бронхиолит (РСВ)': [.7, 216],
    'Ветрянка': [.55, 216, 1], 'Корь': [.8, 288, 1], 'Краснуха': [.4, 96, 1], 'Паротит (свинка)': [.5, 240, 1], 'Скарлатина': [.75, 216],
    'Мононуклеоз': [.55, 504, 1], 'Коклюш': [.8, 1440], 'Отит (средний)': [.5, 120, 1], 'Цистит': [.5, 120, 1],
    'Конъюнктивит': [.4, 168, 1], 'Герпес губ': [.45, 216, 1], 'Стоматит': [.5, 216, 1], 'Опоясывающий лишай': [.6, 504, 1],
    'Кишечное расстройство': [.25, 48, 1], 'Пищевое отравление': [.45, 48, 1], 'Норовирусный гастроэнтерит': [.5, 60, 1],
    'Кишечный грипп (ротавирус)': [.55, 144, 1], 'Сальмонеллёз': [.7, 168, 1], 'Гастрит острый': [.5, 120, 1],
    'Холера': [.95, 120], 'Брюшной тиф': [.95, 672], 'Аппендицит': [1.6, 72], 'Острый холецистит': [1.05, 168],
    'Сепсис': [1.5, 240], 'Менингит': [1.4, 336], 'Чума': [1.6, 336], 'Столбняк': [1.3, 720], 'Ботулизм': [1.15, 1440],
    'Лихорадка Ласса': [.9, 336], 'Марбургская лихорадка': [1.5, 336], 'Натуральная оспа': [.95, 504], 'Лихорадка Эбола': [1.3, 504],
    'Лихорадка денге': [.75, 192, 1], 'Лихорадка чикунгунья': [.45, 240, 1], 'Лихорадка Западного Нила': [.6, 192, 1],
    'Жёлтая лихорадка': [1.0, 336], 'Малярия': [1.05, 336], 'Вирусный гепатит': [.75, 1440], 'Клещевой энцефалит': [.95, 720],
    'Рожа': [.85, 240], 'Инфаркт миокарда': [1.0, 504], 'Ишемический инсульт': [.95, 720], 'Тромбоэмболия лёгочной артерии': [1.1, 168], 'Лептоспироз': [.95, 336], 'Легионеллёз': [1.15, 336], 'Дифтерия': [1.1, 336]
  };
  for (const n in SEV) { const d = byName(n); if (!d) continue; const [s, dur, self] = SEV[n]; d.str = s; d.duration = dur; if (self === 1) d.selfLimited = true; else if (self === 0 || s >= 1) d.selfLimited = false; }
  // Темп поражения органов: во сколько раз медленнее, чем было (реальные сроки без лечения).
  // Острые состояния (инфаркт, инсульт, анафилаксия, кровотечение, угарный газ) остаются быстрыми.
  const TS = {
    'COVID-19': 14, 'Лихорадка Ласса': 11, 'Марбургская лихорадка': 10, 'Простуда': 4, 'ОРВИ': 4, 'Натуральная оспа': 8, 'Столбняк': 8,
    'Брюшной тиф': 7, 'Туберкулёз': 10, 'Проказа (лепра)': 15, 'Сонная болезнь (трипаносомоз)': 15, 'Скорбут (цинга)': 8,
    'Дифтерия': 6, 'Легионеллёз': 6, 'Фарингит': 6, 'Ларингит': 6, 'Стоматит': 6, 'Герпес губ': 6, 'Синдром Гийена–Барре': 6, 'Лучевая болезнь': 5,
    'Малярия': 5, 'Сибирская язва (лёгочная)': 5, 'Хантавирусная лихорадка': 5, 'Гайморит': 5, 'Бери-бери': 5, 'Сердечная недостаточность': 5,
    'Пневмония': 4, 'Чума': 4, 'Ботулизм': 4, 'Ку-лихорадка': 4, 'Клещевой энцефалит': 4, 'Герпетический энцефалит': 4, 'Скарлатина': 4,
    'Конъюнктивит': 4, 'Острый бронхит': 4, 'Коклюш': 4, 'Токсоплазмоз (тяжёлый)': 4, 'Амебная дизентерия': 4,
    'Сепсис': 3, 'Грипп с осложнениями': 3, 'Паротит (свинка)': 3, 'Полиомиелит': 3, 'Мононуклеоз': 3, 'Лихорадка денге': 3, 'Аспергиллёз лёгких': 3, 'Острая почечная недостаточность': 3,
    'Лихорадка Эбола': 2.7, 'Аппендицит': 2.5, 'Корь': 2.5, 'Лептоспироз': 2.5, 'Жёлтая лихорадка': 2.5, 'Токсический шок (стафилококк)': 2.5,
    'Пищевое отравление': 2, 'Ангина': 2, 'Миокардит': 2, 'Бронхиолит (РСВ)': 2, 'Некротизирующий фасциит': 2, 'Норовирусный гастроэнтерит': 2,
    'Сальмонеллёз': 2, 'Рожа': 2, 'Лихорадка Западного Нила': 2, 'Менингит': 1.8, 'Инфаркт миокарда': 3, 'Ишемический инсульт': 3, 'Тромбоэмболия лёгочной артерии': 2, 'Кетоацидоз (диабет)': 1.5, 'Газовая гангрена': 1.5
  };
  DZ.forEach(d => {
    const k = TS[d.n]; if (!k || d._ts || !d.T || typeof d.T !== 'object') return; d._ts = k;
    for (const o in d.T) if (Array.isArray(d.T[o])) d.T[o] = [d.T[o][0] * k, d.T[o][1]];
    d.pk *= k; if (d.win != null && d.win > 0) d.win *= k; if (d.rt != null && !d.silentUntilBrain) d.rt *= k;
  });

  /* ---------- 2. Возраст × болезнь ---------- */
  // правила: [регэксп названия, (возраст) => [множитель тяжести, множитель иммунитета], пояснение]
  const AR = [
    [/Ветрянка/, a => a < 13 ? [.8, 1.1] : a < 18 ? [1.1, 1] : a < 60 ? [1.5, .85] : [1.8, .75], 'Ветрянка у детей обычно лёгкая, у взрослых тяжелее и чаще с пневмонией.'],
    [/Корь/, a => a < 5 ? [1.4, .85] : a < 20 ? [1, 1] : [1.3, .9], 'Корь опаснее всего для малышей и взрослых.'],
    [/COVID/, a => a < 18 ? [.55, 1.2] : a < 50 ? [1, 1] : a < 65 ? [1.3, .9] : a < 80 ? [1.8, .75] : [2.3, .6], 'COVID-19 сильно тяжелее у пожилых, у детей обычно лёгкий.'],
    [/Грипп/, a => a < 2 ? [1.4, .85] : a < 65 ? [1, 1] : [1.6, .8], 'Грипп опасен для малышей и людей старше 65.'],
    [/Пневмония/, a => a < 2 ? [1.3, .9] : a < 65 ? [1, 1] : [1.6, .8], 'Пневмония тяжелее у малышей и пожилых.'],
    [/Ротавирус|Норовирус|Кишечное|Пищевое|Сальмонелл|Холера/, a => a < 3 ? [1.5, .9] : a < 70 ? [1, 1] : [1.4, .9], 'Малыши и пожилые быстро теряют воду, поэтому кишечные инфекции им опаснее.'],
    [/Бронхиолит/, a => a < 2 ? [1.6, .85] : a < 70 ? [.5, 1.2] : [1.4, .85], 'РСВ тяжёлый у младенцев и стариков, у школьников и взрослых обычно как простуда.'],
    [/Коклюш/, a => a < 2 ? [2, .8] : a < 13 ? [1, 1] : [.7, 1.1], 'Коклюш смертельно опасен для младенцев, у взрослых это долгий кашель.'],
    [/Мононуклеоз/, a => a < 10 ? [.6, 1.15] : a < 30 ? [1, 1] : [1.3, .9], 'У маленьких детей мононуклеоз часто почти незаметен.'],
    [/Вирусный гепатит/, a => a < 6 ? [.5, 1.15] : a < 40 ? [1, 1] : [1.3, .9], 'Гепатит A у малышей обычно без желтухи, у взрослых тяжелее.'],
    [/Полиомиелит/, a => a < 13 ? [1, 1] : [1.4, .9], 'Полиомиелит у взрослых чаще даёт паралич.'],
    [/Паротит|Краснуха/, a => a < 13 ? [.9, 1.05] : [1.3, .9], 'Свинка и краснуха у взрослых протекают тяжелее, чем у детей.'],
    [/Опоясывающий/, a => a < 30 ? [.7, 1.1] : a < 60 ? [1, 1] : [1.4, .85], 'Опоясывающий лишай тяжелее и болезненнее после 60.'],
    [/Менингит/, a => a < 5 ? [1.3, .85] : [1, 1], 'Бактериальный менингит особенно опасен для детей до 5 лет.'],
    [/Западного Нила/, a => a < 40 ? [.6, 1.1] : a < 60 ? [1, 1] : [1.8, .8], 'Лихорадка Западного Нила почти всегда лёгкая у молодых и опасна после 60.'],
    [/денге/, a => a < 13 ? [1.2, .95] : [1, 1], 'Тяжёлая денге чаще бывает у детей.'],
    [/Тепловой удар|угарным газом/, a => a < 5 ? [1.5, .9] : a < 70 ? [1, 1] : [1.5, .85], 'Малыши и пожилые хуже переносят жару и угарный газ.'],
    [/Инфаркт|инсульт|Тромбоэмболия|Тромбоз|Гипертонический криз|Расслоение аорты|Сердечная недостаточность/i, a => a < 40 ? [.65, 1.15] : a < 65 ? [1, 1] : a < 80 ? [1.4, .85] : [1.7, .75], 'Болезни сердца и сосудов с возрастом протекают намного тяжелее.'],
    [/Скарлатина|Ангина|Отит/, a => a < 13 ? [1, 1] : [.9, 1.05], ''],
  ];
  window.DZAGE = function (d, age) {
    if (!d) return { sev: 1, imm: 1, note: '' };
    // тяжесть почти не ускоряет болезнь (иначе она проходит за сутки), а в основном ослабляет защиту организма
    for (const [re, f, note] of AR) if (re.test(d.n)) { const [s, i] = f(age); return { sev: 1 + (s - 1) * .25, imm: i / (1 + (s - 1) * .45), note, raw: s }; }
    return { sev: 1, imm: 1, note: '' };
  };

  /* ---------- 3. Температура, пульс, частота дыхания ---------- */
  // [пик °C, тип кривой]
  const FEV = [
    [/Тепловой удар/, 41.2, 'hyper'], [/Малярия/, 40.6, 'malaria'], [/Брюшной тиф/, 40, 'step'],
    [/Корь|оспа|денге|Жёлтая|Полиомиелит|Клещевой|Лептоспироз/, 40, 'biphasic'],
    [/Бруцелл|Сонная|эндокардит/i, 39.3, 'undulant'],
    [/Грипп/, 39.6, 'early'], [/COVID/, 38.8, 'early'], [/ОРВИ/, 38.3, 'early'], [/Простуда/, 37.6, 'low'],
    [/Ангина|Скарлатина|Рожа|Чикунгунья/, 39.6, 'early'], [/Ветрянка|Паротит|Отит|Стоматит|Фарингит|Ротавирус|Западного Нила/, 38.6, 'early'],
    [/Сепсис|Токсический шок/, 39.8, 'septic'], [/Менингит|Чума|Эбола|Марбург|Хантавирус|Легионелл|Туляремия|Ку-лихорадка/, 40.2, 'sustained'],
    [/Пневмония|Сальмонелл|Мононуклеоз|Ласса|энцефалит|фасциит|гангрена|Аспергил|Кандидоз|Листериоз|Токсоплазм|Холецистит/i, 39.3, 'sustained'],
    [/Бронхит|Синусит|Гайморит|Ларингит|Краснуха|Бронхиолит|Опоясывающий|Лайма|Пищевое|Норовирус|Аппендицит|Панкреатит|Дифтерия|Столбняк|Миокардит|Васкулит|Амебн|Криптококк|Бешенство/i, 38.1, 'low'],
    [/Туберкулёз|Кишечное|Цистит|Герпес губ|Инфаркт|Тромбоэмболия|Тромбоз|инсульт|Конъюнктивит|Коклюш/i, 37.5, 'low'],
    [/Лучевая/, 38.4, 'early'], [/Холера/, 36.0, 'cold'],
  ];
  function fevOf(d) {
    if (d._fev) return d._fev;
    let r = null; for (const [re, pk, pat] of FEV) if (re.test(d.n)) { r = { pk, pat }; break; }
    if (!r) r = d.pt === 'virus' ? { pk: 38.5, pat: 'early' } : /rod|cocci|vibrio|fung/.test(d.pt) ? { pk: 39, pat: 'sustained' } : d.pt === 'para' ? { pk: 38.6, pat: 'undulant' } : { pk: 36.7, pat: 'none' };
    return (d._fev = r);
  }
  const RELBRADY = /Брюшной тиф|Легионелл|Ку-лихорадка|Жёлтая|Бруцелл|Лептоспироз/;
  // инкубационный период (часы от заражения до первых симптомов; длинные сокращены до 5 суток, чтобы не ждать неделями)
  const INC = [[/Пищевое|Кишечное|отравление|Тепловой|угарным|шок|кровотечение|Инфаркт|инсульт|Тромб|криз|Расслоение|Аппендицит|Панкреатит|Холецистит/i, 4],
    [/Норовирус|Сепсис|Отит|Цистит|Пневмония|Сальмонелл|Холера|Рожа|фасциит|гангрена/i, 20], [/Простуда|Грипп|ОРВИ|Скарлатина|Ангина|Ротавирус|Конъюнктивит|Менингит|Фарингит|Ларингит|Бронхит|Синусит/i, 36],
    [/Чума|Дифтерия|Стоматит|Герпес|Ку-лихорадка/i, 72], [/COVID|Ветрянка|Корь|Краснуха|Паротит|Мононуклеоз|Малярия|денге|тиф|Эбола|Марбург|Ласса|оспа|Легионелл|Лептоспироз|Жёлтая|Западного|Хантавирус|энцефалит|Полиомиелит|Коклюш/i, 110]];
  function incOf(d) { if (d._inc != null) return d._inc; let h = d.pt === 'virus' ? 60 : /rod|cocci|vibrio/.test(d.pt) ? 36 : 0; for (const [re, x] of INC) if (re.test(d.n)) { h = x; break; } return (d._inc = h); }
  function feverK(d, v) {
    const F = fevOf(d), R2 = S.r2 || (S.r2 = {});
    if (R2.nt == null && (S.noticed || S.t >= incOf(d))) R2.nt = S.t;
    const ts = R2.nt == null ? 0 : S.t - R2.nt, L = S.L || 0, sev = 1 - v.w / 100;
    if (R2.nt == null) return 0;
    let k = 0;
    switch (F.pat) {
      case 'early': k = ez(ts / 10) * (.55 + .45 * cl(L * 1.5, 0, 1)) * (ts < 72 ? 1 : 1 - .7 * ez((ts - 72) / 72)); k = Math.max(k, sev * .8); break;
      case 'sustained': k = ez(ts / 8) * cl(.45 + L * .8 + sev * .4, 0, 1); break;
      case 'septic': k = ez(ts / 6) * cl(.55 + L * .7, 0, 1); break;
      case 'step': k = cl(.25 + ts / 130, 0, 1) * (.6 + .4 * cl(L * 1.4, 0, 1)); break;
      case 'malaria': { const ph = ts % 48; k = .12 + (ph < 9 ? Math.sin(ph / 9 * Math.PI) : 0) * cl(.6 + L, 0, 1); break; }
      case 'undulant': k = cl(.25 + .5 * (.5 + .5 * Math.sin(ts / 168 * 6.283)) + sev * .3, 0, 1); break;
      case 'biphasic': k = ts < 72 ? ez(ts / 10) * .85 : ts < 108 ? .2 : cl(.6 + L * .5 + sev * .3, 0, 1); break;
      case 'hyper': k = cl(.3 + L * 1.2, 0, 1); break;
      case 'low': k = ez(ts / 12) * cl(.55 + L * .6, 0, 1) * (ts < 96 ? 1 : 1 - .6 * ez((ts - 96) / 72)); k = Math.max(k, sev * .7); break;
      case 'cold': k = -cl(sev * 1.2, 0, 1); break;
      default: k = 0;
    }
    if (S.saved || S.rec) k *= .3;
    return k;
  }
  const basePulse = a => a < 1 ? 130 : a < 3 ? 115 : a < 6 ? 100 : a < 12 ? 88 : a < 18 ? 78 : a < 70 ? 72 : 70;
  const baseRR = a => a < 1 ? 38 : a < 3 ? 30 : a < 6 ? 24 : a < 12 ? 20 : a < 18 ? 17 : a < 70 ? 15 : 16;
  const _rv = window.realVit;
  window.realVit = realVit = function (v, d, H, L) {
    let o = { ...v };
    const manual = !S || S.free || d.free || (S.forceTemp != null) || S.dead;
    if (!manual) {
      const F = fevOf(d), a = AGE();
      let el = (F.pk - 36.6) * feverK(d, v);
      if (el > 0) el *= a >= 70 ? .75 : a < 3 ? 1.1 : 1;        // у пожилых лихорадка слабее, у малышей выше
      let t = 36.6 + el;
      if (v.w < 22 && F.pat !== 'hyper') t -= (22 - v.w) * .055;  // шок: тело остывает
      o.temp = Math.round(cl(t, 33, 42.2) * 10) / 10;
      // жар сам по себе выматывает: ломота, слабость (как при гриппе), даже если органы целы
      if (o.temp > 37.1) o.w = Math.min(o.w, Math.round(100 - (o.temp - 37.1) * 12));
      if (S.forcePulse == null && !S.arrhythmia && !S.holdBreath) {
        let p = basePulse(a) + Math.max(0, o.temp - 37) * (RELBRADY.test(d.n) ? 4 : 10) + (100 - v.w) * .45;
        if (/Аппендицит|Панкреатит|Инфаркт|Расслоение|Холецистит/.test(d.n) && S.noticed) p += 8;
        if (o.temp < 36) p -= (36 - o.temp) * 8;
        if (H.he < 30) p *= H.he / 30;
        o.pulse = Math.round(cl(p, 0, 210));
      }
    }
    o = _rv ? _rv(o, d, H, L) : o;
    // частота дыхания
    const a = AGE(); let rr = baseRR(a) + Math.max(0, o.temp - 37) * 3 + (100 - (H.lu == null ? 100 : H.lu)) * .22 + Math.max(0, 97 - o.sp) * .6 + (100 - o.w) * .06;
    if (/Кетоацидоз/.test(d.n)) rr += 12 * (S.L || 0);
    if ((H.sp != null && H.sp < 35) || (H.mu != null && H.mu < 30)) rr *= .6;
    if (o.cons < 25) rr *= .7;
    o.rr = S.dead ? 0 : Math.round(cl(rr, 4, 70));
    return o;
  };

  /* ---------- 4. Возрастной облик ---------- */
  window.ageStage = a => a < 3 ? 'baby' : a < 13 ? 'child' : a < 18 ? 'teen' : a < 45 ? 'adult' : a < 65 ? 'middle' : 'old';
  window.ageHair = a => a < 3 ? '#C9A070' : a < 50 ? null : a < 65 ? '#6F6862' : a < 80 ? '#B5BAC0' : '#E3E5E8';
  window.ageHl = a => a >= 80 ? .45 : a >= 70 ? .3 : 0;
  window.ageShirt = a => a < 3 ? '#F2D46B' : a < 13 ? '#E8774A' : a < 18 ? '#5B5F97' : a >= 65 ? '#8C6A4F' : null;
  window.ageFace = function (a, D, L, SK, BR, HC) {
    let s = '';
    const ln = (d, w, op, c) => '<path d="' + d + '" stroke="' + (c || D) + '" stroke-width="' + w + '" fill="none" stroke-linecap="round" opacity="' + op + '"/>';
    // малыш: вместо причёски лысая головка и светлый хохолок
    if (a < 3) s += '<path d="M24 40C22 14 38 6 50 6s28 8 26 34C74 28 68 22 62 20C54 24 44 24 38 20C32 22 26 28 24 40Z" fill="' + SK + '"/><path d="M24 42C23 20 36 10 50 10S77 20 76 42" fill="none" stroke="' + D + '" stroke-width=".6" opacity=".25"/>' +
      '<path d="M49 16Q46 9 51 9.5Q55 10.5 52 14Q50 16 52 17" stroke="' + HC + '" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M44 17Q43 12 46 11" stroke="' + HC + '" stroke-width="1.2" fill="none" stroke-linecap="round"/>' + (BR ? '<path d="' + BR + '" stroke="' + SK + '" stroke-width="4" fill="none" stroke-linecap="round"/><path d="' + BR + '" stroke="' + HC + '" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".8"/>' : '');
    // залысины после 50, лысеющая макушка после 75
    if (a >= 50) s += '<ellipse cx="34" cy="23" rx="4.5" ry="7" transform="rotate(30 34 23)" fill="' + SK + '"/><ellipse cx="66" cy="23" rx="4.5" ry="7" transform="rotate(-30 66 23)" fill="' + SK + '"/>';
    if (a >= 75) s += '<ellipse cx="50" cy="13" rx="15" ry="7.5" fill="' + SK + '"/><ellipse cx="46" cy="11" rx="5" ry="2" fill="#fff" opacity=".25"/>';
    // густые седые брови
    if (a >= 65 && BR) s += '<path d="' + BR + '" stroke="' + HC + '" stroke-width="3.6" fill="none" stroke-linecap="round" opacity=".95"/>';
    if (a < 6) s += '<ellipse cx="32" cy="56" rx="8" ry="5.5" fill="#F08C8C" opacity=".35"/><ellipse cx="68" cy="56" rx="8" ry="5.5" fill="#F08C8C" opacity=".35"/>';
    if (a >= 5 && a < 13) s += [[33, 53], [36, 55.5], [31, 57], [64, 53], [67, 55.5], [69, 52.5], [47, 50], [53, 50.5]].map(q => '<circle cx="' + q[0] + '" cy="' + q[1] + '" r=".75" fill="#B0703F" opacity=".55"/>').join('');
    if (a >= 13 && a < 18) s += [[34, 30], [63, 56], [57, 28]].map(q => '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="1.1" fill="#D9606A" opacity=".6"/>').join('');
    if (a >= 35) s += ln('M38 24Q50 22 62 24', .6, cl((a - 35) / 30, .15, .55));
    if (a >= 45) s += ln('M36 28Q50 25.6 64 28', .6, cl((a - 45) / 25, .15, .55)) + ln('M41 58Q38.5 64 41 69M59 58Q61.5 64 59 69', .9, cl((a - 45) / 30, .15, .5));
    if (a >= 60) s += ln('M27 40l-3-1.5M27 43l-3.4 .4M27 46l-2.8 1.6M73 40l3-1.5M73 43l3.4 .4M73 46l2.8 1.6', .6, .55) + ln('M33 48.5Q38 50.5 43 48.5M57 48.5Q62 50.5 67 48.5', .6, .5) + ln('M33 20Q50 17.4 67 20', .55, .45) + ln('M31 66Q33 74 39 77M69 66Q67 74 61 77', .8, .35);
    if (a >= 70) s += '<circle cx="33" cy="30" r="1.2" fill="#9A7452" opacity=".35"/><circle cx="66" cy="62" r="1.5" fill="#9A7452" opacity=".3"/>' +
      '<g fill="none" stroke="#3A3A44" stroke-width="1.2" opacity=".9"><circle cx="38" cy="42.5" r="8.2"/><circle cx="62" cy="42.5" r="8.2"/><path d="M46.2 42Q50 39.5 53.8 42M29.8 41L24.5 39.5M70.2 41L75.5 39.5"/></g><g fill="#BFD8EE" opacity=".18"><circle cx="38" cy="42.5" r="7.6"/><circle cx="62" cy="42.5" r="7.6"/></g>';
    return s;
  };
  function ageBody() {
    const g = document.getElementById('ageG'); if (!g) return;
    const a = AGE(), st = ageStage(a);
    const sc = { baby: .8, child: .88, teen: .96, adult: 1, middle: 1, old: .97 }[st];
    const rot = a >= 75 ? 4 : a >= 65 ? 2 : 0;
    g.setAttribute('transform', 'translate(120 549) rotate(' + rot + ') scale(' + sc + ') translate(-120 -549)');
    let cane = document.getElementById('ageCane');
    if (a >= 75 && !cane) { const ns = 'http://www.w3.org/2000/svg'; cane = document.createElementNS(ns, 'g'); cane.id = 'ageCane'; cane.innerHTML = '<path d="M200 300V548" stroke="#6B4A2E" stroke-width="4" stroke-linecap="round"/><path d="M200 302Q200 290 190 291" stroke="#6B4A2E" stroke-width="4" fill="none" stroke-linecap="round"/>'; g.appendChild(cane); }
    if (cane) cane.style.display = a >= 75 ? '' : 'none';
    const hc = document.getElementById('hairCap'), hcol = ageHair(a); if (hc && hcol) hc.setAttribute('fill', hcol);
  }

  /* ---------- 5. Анимации органов ---------- */
  const css = document.createElement('style');
  css.textContent = `
#a-he{animation-name:hb2!important}
@keyframes hb2{0%,100%{transform:scale(1)}8%{transform:scale(1.12,1.07)}16%{transform:scale(.97)}26%{transform:scale(1.07,1.04)}38%{transform:scale(1)}}
#a-he.arr{animation-name:hbArr!important}
@keyframes hbArr{0%,100%{transform:scale(1)}6%{transform:scale(1.1)}13%{transform:scale(.97)}20%{transform:scale(1.06)}30%{transform:scale(1)}52%{transform:scale(1.04)}57%{transform:scale(1)}}
#a-he.fib{animation-name:hbFib!important;animation-duration:.12s!important}
@keyframes hbFib{0%,100%{transform:scale(1) translate(0,0)}50%{transform:scale(1.025,.985) translate(.4px,-.3px)}}
.og.sw{transform-box:fill-box;transform-origin:center}
.nsp{animation:nsp var(--nsd,1.6s) ease-in-out infinite;opacity:0}
@keyframes nsp{0%,100%{opacity:0;transform:scale(.4)}45%{opacity:.95;transform:scale(1.2)}60%{opacity:0}}
.nsp{transform-box:fill-box;transform-origin:center}
.peri{fill:none;stroke:#fff;stroke-opacity:.42;stroke-linecap:round;stroke-dasharray:2.5 11;animation:peri var(--pd,3s) linear infinite}
@keyframes peri{to{stroke-dashoffset:-27}}
.kdrop{animation:kdrop var(--kd,2.4s) ease-in infinite}
@keyframes kdrop{0%{transform:translateY(0);opacity:0}15%{opacity:.9}100%{transform:translateY(40px);opacity:0}}
.lvsh{animation:lvsh 4s ease-in-out infinite}
@keyframes lvsh{0%,100%{opacity:.0}50%{opacity:.22}}
.dead-s .nsp,.dead-s .peri,.dead-s .kdrop,.dead-s .lvsh{animation:none!important;opacity:0!important}
@media (prefers-reduced-motion:reduce){.nsp,.peri,.kdrop,.lvsh{animation:none!important}}
#rlRR{font-variant-numeric:tabular-nums}`;
  document.head.appendChild(css);
  const NS = 'http://www.w3.org/2000/svg';
  function addOrganFx() {
    const br = document.getElementById('a-br');
    if (br && !br.querySelector('.nsp')) {
      const pts = [[108, 34], [116, 28], [124, 36], [131, 30], [112, 41], [127, 42], [120, 31], [134, 38]];
      pts.forEach((p, i) => { const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', p[0]); c.setAttribute('cy', p[1]); c.setAttribute('r', 1.6); c.setAttribute('fill', '#FFF4B0'); c.setAttribute('class', 'nsp'); c.style.animationDelay = (i * .23) + 's'; br.appendChild(c); });
    }
    for (const k of ['si', 'la']) {
      const a = document.getElementById('a-' + k); if (!a || a.querySelector('.peri')) continue;
      const src = a.querySelector('path'); if (!src) continue;
      const p = document.createElementNS(NS, 'path'); p.setAttribute('d', src.getAttribute('d')); p.setAttribute('class', 'peri'); p.setAttribute('stroke-width', k === 'si' ? 2.2 : 3); a.appendChild(p);
    }
    const ki = document.getElementById('a-ki');
    if (ki && !ki.querySelector('.kdrop')) {
      [[95, 282], [145, 282]].forEach(([x, y], i) => { const c = document.createElementNS(NS, 'ellipse'); c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('rx', 1.3); c.setAttribute('ry', 2); c.setAttribute('fill', '#F3E07A'); c.setAttribute('class', 'kdrop'); c.style.animationDelay = (i * .8) + 's'; ki.appendChild(c); });
    }
    const li = document.getElementById('a-li');
    if (li && !li.querySelector('.lvsh')) { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', 'M70 204C70 191 88 184 112 186C132 188 150 194 158 203C152 213 138 219 121 223C104 229 84 231 74 221C70 216 70 210 70 204Z'); p.setAttribute('fill', '#fff'); p.setAttribute('class', 'lvsh'); li.appendChild(p); }
  }
  function organFx(v) {
    if (!S) return;
    const H = S.H, d = S.d, ep = S.ep && S.ep.n > S.n ? S.ep.k : null;
    // сердце: нормальный «тук-тук», аритмия, фибрилляция
    const he = document.getElementById('a-he');
    if (he) { const h = H.he == null ? 100 : H.he; he.classList.toggle('arr', !S.dead && h < 45 && h >= 15); he.classList.toggle('fib', !S.dead && h < 15 && h > 0); }
    // лёгкие: в такт частоте дыхания
    const lu = document.getElementById('a-lu');
    if (lu && v.rr && !lu.classList.contains('stopped')) { const dur = cl(60 / v.rr, .8, 6).toFixed(2) + 's'; lu.style.animationDuration = dur; lu.querySelectorAll('.lu-air').forEach(e => e.style.animationDuration = dur); }
    // отёк воспалённых органов
    ORG.forEach(([k]) => { const o = document.getElementById('o-' + k); if (!o || ['bd', 'sp', 'mu', 'sk'].includes(k)) return; const dm = (100 - (H[k] == null ? 100 : H[k])) / 100; const swell = !S.dead && dm > .12 && dm < .8 ? 1 + Math.min(.08, dm * .12) : 1; o.classList.add('sw'); o.style.transform = swell > 1 ? 'scale(' + swell.toFixed(3) + ')' : ''; });
    // мозг: вспышки нейронов
    const br = document.getElementById('o-br');
    if (br) { const b = H.br == null ? 100 : H.br; br.style.setProperty('--nsd', (ep === 'seiz' ? .25 : S.coma ? 5 : 1.1 + (100 - b) / 30).toFixed(2) + 's'); br.querySelectorAll('.nsp').forEach((c, i) => c.style.display = S.dead || i >= Math.max(1, Math.round(b / 12.5)) ? 'none' : ''); }
    // кишечник: перистальтика
    const gi = !!d.gi && S.noticed && !S.saved && !S.rec;
    const pd = S.dead ? 0 : gi ? 1.1 : (H.si != null && H.si < 40) ? 7 : 3.2;
    ['si', 'la'].forEach(k => { const a = document.getElementById('a-' + k); if (a) { a.style.setProperty('--pd', pd + 's'); a.querySelectorAll('.peri').forEach(p => p.style.display = pd ? '' : 'none'); } });
    // почки: капли мочи, реже при обезвоживании и поражении
    const ki = document.getElementById('a-ki');
    if (ki) { const hy = S.rl ? S.rl.hy : 100, kh = H.ki == null ? 100 : H.ki; ki.style.setProperty('--kd', cl(2.4 * (100 / Math.max(15, Math.min(hy, kh))), 2.4, 12).toFixed(1) + 's'); ki.querySelectorAll('.kdrop').forEach(e => e.style.display = kh < 15 || hy < 20 ? 'none' : ''); }
  }

  /* ---------- 6. Подключение к игре ---------- */
  const _bb = window.buildBody;
  window.buildBody = buildBody = function () {
    _bb.apply(this, arguments);
    const bw = document.getElementById('bw');
    if (bw && !document.getElementById('ageG')) { const g = document.createElementNS(NS, 'g'); g.id = 'ageG'; bw.parentNode.insertBefore(g, bw); g.appendChild(bw); }
    addOrganFx(); ageBody();
  };
  const _render = window.render;
  window.render = render = function (v) {
    v = v || vit(S.d, S.H, S.L);
    _render.call(this, v);
    try {
      let rrEl = document.getElementById('rlRR');
      if (!rrEl) { const x = document.getElementById('vtX'); if (x) { const dv = document.createElement('div'); dv.innerHTML = '<small>Дыхание (вдохов/мин)</small><b id="rlRR">—</b>'; x.appendChild(dv); rrEl = dv.querySelector('b'); } }
      if (rrEl) { const a = AGE(), n = baseRR(a); rrEl.textContent = S.dead ? '—' : v.rr; rrEl.style.color = !S.dead && (v.rr > n * 1.6 || v.rr < n * .6) ? '#C0392B' : ''; }
      const hc = document.getElementById('hairCap'), hcol = ageHair(AGE()); if (hc && hcol) hc.setAttribute('fill', hcol);
      organFx(v);
    } catch (e) { }
  };
  const _start = window.start;
  window.start = start = function () {
    const r = _start.apply(this, arguments);
    try {
      ageBody();
      const a = AGE(), z = DZAGE(S.d, a);
      if (z.note && (z.raw >= 1.2 || z.raw <= .8)) newsP((z.raw >= 1.2 ? 'В ' + a + ' лет болезнь протекает тяжелее. ' : 'В ' + a + ' лет болезнь обычно легче. ') + z.note, 'n');
      const F = fevOf(S.d); const pat = { early: 'температура резко поднимается в первые дни и потом спадает', sustained: 'температура держится высокой весь разгар', septic: 'высокий жар, а при шоке тело наоборот остывает', step: 'температура растёт ступеньками день за днём', malaria: 'приступы жара повторяются примерно каждые 48 часов', undulant: 'температура то поднимается, то спадает волнами по несколько дней', biphasic: 'жар, затем короткое улучшение и вторая волна', hyper: 'тело перегревается выше 40 °C', low: 'температура невысокая, обычно до 38 °C', cold: 'температура нормальная или ниже из-за потери воды', none: 'температура обычно не поднимается' }[F.pat];
      if (pat) newsP('Как реагирует тело: ' + pat + '.', 'f');
    } catch (e) { }
    return r;
  };
  document.getElementById('agePick') && document.getElementById('agePick').addEventListener('input', () => { if (window.S && S.run) { ageBody(); fk = ''; } });
})();
