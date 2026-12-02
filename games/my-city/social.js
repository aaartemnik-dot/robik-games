/* ===== «Горожане» — городская соцсеть «Моего города» =====
   Жители пишут посты о том, что реально происходит у их дома и в городе:
   хвалят мэра и новые здания, жалуются на дым заводов, отключения света и воды,
   налоги, пожары и на то, что рядом чего-то не хватает. Клик по посту — камера к дому. */
(function () {
  'use strict';
  const C = window.CITY; if (!C) return;
  let grid, B, N, nearest, curLevel, PAUSED, pop, happy, eR, wR, tax, money, fires, toast, tg, pos, camUp;
  const sync = () => { ({ grid, B, N, nearest, curLevel, PAUSED, pop, happy, eR, wR, tax, money, fires, toast, tg, pos, camUp } = C); };
  sync();
  const rnd = a => a[Math.floor(Math.random() * a.length)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const NAMES = [['👩', 'Анна', 'anna_k'], ['👨', 'Игорь', 'igor.dom'], ['👵', 'Бабушка Валя', 'baba_valya'], ['👴', 'Дед Миша', 'ded_misha'], ['🧑', 'Кирилл', 'kir_kir'], ['👧', 'Соня', 'sonya_2014'], ['👦', 'Тёма', 'tema_gamer'],
    ['👩‍🦰', 'Ольга', 'olya_mama'], ['🧔', 'Денис', 'den_stroit'], ['👩‍💼', 'Марина', 'marina_office'], ['👨‍🍳', 'Шеф Алик', 'chef_alik'], ['👮', 'Сержант Петров', 'petrov_police'], ['👩‍⚕️', 'Доктор Лена', 'dr_lena'],
    ['🧑‍🎓', 'Стас', 'stas_student'], ['👩‍🎨', 'Вика', 'vika_art'], ['🧑‍🔧', 'Гоша', 'gosha_master'], ['🐱', 'Кот Барсик', 'barsik_official'], ['👨‍🦳', 'Пётр Ильич', 'petr_ilich'], ['👱‍♀️', 'Даша', 'dasha_run'], ['🧑‍🌾', 'Фермер Лёша', 'farm_lesha']];
  const T = {
    pol: ['Дышать нечем: «{n}» дымит прямо под окнами 🏭', 'Бельё на балконе опять серое. Спасибо, «{n}»…', 'Кашляю уже неделю. Уберите «{n}» подальше от домов! 😷', 'Ребёнок спрашивает, почему небо серое. Из-за «{n}», сынок.'],
    miss: ['Рядом с домом ни одного здания «{n}». Мэр, ну как так?', 'До «{n}» полчаса пешком. Постройте поближе! 🙏', 'Дети спрашивают, где у нас «{n}». А я не знаю, что ответить 😕', 'Хочу в «{n}», а у нас в районе его нет. Грустно.'],
    near: ['Обожаю, что «{n}» прямо по соседству ❤️', 'Сходили всей семьёй в «{n}» — супер!', 'Переехали сюда из-за «{n}» рядом и ни капли не жалеем 😊', 'Каждый вечер гуляю до «{n}». Спасибо мэру!'],
    road: ['К моему дому даже дороги нет, хожу по траве 🥾', 'Курьер не может найти мой дом: дороги-то нет! 📦'],
    power: ['Опять свет отключили! Сижу со свечкой 🕯️', 'Холодильник потёк, интернет пропал. Электричества не хватает ⚡', 'Мэр, постройте уже электростанцию, телефон сел 🔋', 'Лифт застрял между этажами из-за отключения света 😡'],
    water: ['Из крана ни капли 💧 Как помыть посуду?', 'Воду дают по часам. Мы что, в пустыне? 🏜️', 'Чайник вскипятить не могу — воды нет!'],
    taxHi: ['Налог {tax}% — это грабёж! 💸', 'Опять налоги подняли? Скоро на хлеб не хватит 🍞', 'С таким налогом ({tax}%) я лучше в соседний город уеду.'],
    taxLo: ['Налог всего {tax}% — можно и на море накопить 😎', 'Мэр, спасибо за низкие налоги! 👍'],
    fire: ['🔥 Пожар! Дым видно с моего балкона!', 'Где пожарные?! Горит дом в нашем районе 🚒', 'Сирены всю ночь — опять пожар 😨'],
    happy: ['Лучший город на свете 🏙️', 'Мэр, вы молодец! 👏', 'Вечером город такой красивый — огни, машины ✨', 'Утро, кофе, вид на город. Счастье ☕', 'Вчера встретил мэра — нормальный человек!'],
    sad: ['Думаю переехать в другой город…', 'Мэр, вы вообще здесь живёте?', 'Раньше было лучше. #ностальгия', 'Город катится вниз 📉'],
    newb: ['Ура, открылся «{n}»! 🎉', 'Наконец-то построили «{n}»!', 'Видели новый «{n}»? Уже сходил(а) 👀', 'Мэр не обманул — «{n}» готов!'],
    newInd: ['Построили «{n}». Работа будет, а вот экология… 🤔', 'Новый «{n}» — это рабочие места! Но дым… 🏭'],
    newHome: ['Переехали в новый дом! Соседи, привет 👋', 'Новоселье! Ключи получены 🔑🏠'],
    grow: ['Нас уже {pop}! Город растёт 📈', '{pop} жителей! Помню, когда тут было пусто 🌱'],
    money0: ['Говорят, в казне пусто. Это правда? 🤨']
  };
  const GRP = [
    [/Полиц|Пожарн|МЧС|Охран/i, { near: ['Спокойно, когда «{n}» рядом 👮', 'С «{n}» по соседству не страшно гулять вечером 🌙'], miss: ['Рядом нет здания «{n}» — вечером страшно выходить 😟', 'Если что случится, «{n}» далеко. Мэр, подумайте!'] }],
    [/Больниц|Поликлин|Аптек|Клиник|Госпитал|Скорая/i, { near: ['«{n}» в двух шагах — это очень удобно 🏥', 'Сходил(а) в «{n}» без очередей. Спасибо!'], miss: ['До «{n}» ехать целый час. А если что-то срочное? 🚑', 'Бабушке тяжело добираться до «{n}». Нужна поближе!'] }],
    [/Школ|Детск|Сад|Универс|Колледж|Библиот|Лицей/i, { near: ['Ребёнок ходит в «{n}» сам — она совсем рядом 🎒', 'Отличное здание «{n}» рядом с домом. Дети довольны 📚'], miss: ['Каждый день возим детей в «{n}» через весь город 😩', 'Рядом нет здания «{n}». Где учиться детям?'] }],
    [/Станц|Остановк|Вокзал|Метро|Аэропорт|Порт|Трамв|Автобус/i, { near: ['До «{n}» две минуты — на работу добираюсь быстро 🚇', 'Удобно, что «{n}» у дома: машина больше не нужна 🙌'], miss: ['До ближайшего здания «{n}» идти далеко, опаздываю на работу 😤', 'Без «{n}» рядом приходится стоять в пробках 🚗🚗🚗'] }],
    [/Банк|Почт|Мэри|Суд|ЗАГС/i, { near: ['Удобно: «{n}» за углом, всё успеваю 👍'], miss: ['Чтобы попасть в «{n}», надо полдня ехать 🙄'] }]
  ];
  const grp = n => { for (const [re, g] of GRP) if (re.test(n)) return g; return null; };
  const fill = (s, n) => s.replace(/\{n\}/g, n || '').replace(/\{tax\}/g, tax).replace(/\{pop\}/g, Math.floor(pop));

  /* --- данные --- */
  const posts = [];
  let unread = 0, open = false, lastPop = 0, lastCnt = null, cool = 6, lastFire = 0, milestone = 0;
  const unlocked = t => (B[t].lv || 0) <= (typeof curLevel === 'function' ? curLevel() : 0);
  function homes() { const out = []; for (let a = 0; a < N; a++) for (let c = 0; c < N; c++) { const k = grid[a][c]; if (k && k.i === a && k.j === c && !(k.cb > 0) && B[k.t] && B[k.t].res) out.push(k); } return out; }
  function counts() { const m = {}; for (let a = 0; a < N; a++) for (let c = 0; c < N; c++) { const k = grid[a][c]; if (k && k.i === a && k.j === c && !(k.cb > 0)) m[k.t] = (m[k.t] || 0) + 1; } return m; }
  function diagnose(k) {
    const a = k.i, c = k.j, r = { miss: [], near: [], pol: null };
    for (const t in B) { const s = B[t].sv; if (!s || !(s[0] > 0) || !unlocked(t)) continue; const d = nearest(a, c, t); if (d > s[1]) r.miss.push(t); else if (d < s[1] * .6) r.near.push(t); }
    let best = 0; for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) { const g = grid[x][y]; if (!g || g.i !== x || g.j !== y || !B[g.t].poll) continue; const d = Math.hypot(x - a, y - c); if (d < 7) { const p = (1 - d / 7) * B[g.t].poll; if (p > best) { best = p; r.pol = g.t; } } }
    r.road = nearest(a, c, 'road') > 3.5;
    return r;
  }
  function add(kind, text, at, mood) {
    if (posts.slice(0, 8).some(p => p.text === text)) return;
    const who = rnd(NAMES);
    posts.unshift({ who, text, at, mood, t: Date.now(), likes: Math.max(0, Math.round(Math.random() * Math.sqrt(pop + 4) * (mood === 'bad' ? 1.6 : 1))), liked: false, kind });
    if (posts.length > 60) posts.pop();
    if (at && C.bubble) try { C.bubble(at, mood); } catch (e) { }
    if (!open) unread++;
    render();
    if (mood === 'bad' && Math.random() < .5 && typeof toast === 'function' && !open) toast('📱 ' + who[1] + ': ' + text.slice(0, 70));
  }
  function step() {
    sync();
    if (typeof PAUSED !== 'undefined' && PAUSED) return;
    if (!(pop > 0)) { lastCnt = counts(); return; }
    // события: новые здания, рост населения, пожары
    const cnt = counts();
    if (lastCnt) for (const t in cnt) if ((cnt[t] || 0) > (lastCnt[t] || 0) && B[t]) {
      const d = B[t]; if (d.rd || d.k === 'tool' || Math.random() < .5) continue;
      if (d.res) { if (Math.random() < .35) add('newHome', rnd(T.newHome), null, 'good'); }
      else if (d.k === 'ind' || d.poll) add('newInd', fill(rnd(T.newInd), d.n), null, 'mix');
      else if (d.sv || d.inc) add('newb', fill(rnd(T.newb), d.n), null, 'good');
      break;
    }
    lastCnt = cnt;
    const ms = [50, 100, 250, 500, 1000, 2500, 5000, 10000, 25000, 50000].find(v => pop >= v && v > milestone);
    if (ms) { milestone = ms; add('grow', fill(rnd(T.grow)), null, 'good'); }
    if (fires.length && Date.now() - lastFire > 20000) { lastFire = Date.now(); const f = fires[0]; add('fire', rnd(T.fire), [f.i, f.j], 'bad'); return; }
    if (--cool > 0) return;
    cool = 5 + Math.floor(Math.random() * 7);
    // голос случайного жителя
    const hs = homes(); if (!hs.length) return;
    const k = rnd(hs), h = k.h == null ? happy : k.h, r = diagnose(k), at = [k.i, k.j];
    const opts = [];
    if (eR < .95) opts.push(['power', 3, 'bad']);
    if (wR < .95) opts.push(['water', 3, 'bad']);
    if (r.pol) opts.push(['pol', 2.5 * (1 - h / 120), 'bad']);
    if (r.road) opts.push(['road', 2, 'bad']);
    if (r.miss.length && h < 70) opts.push(['miss', 2 * (1 - h / 100) + .3, 'bad']);
    if (tax >= 15) opts.push(['taxHi', (tax - 12) * .25, 'bad']);
    if (tax <= 6) opts.push(['taxLo', 1, 'good']);
    if (r.near.length && h >= 55) opts.push(['near', 1.5 * h / 100, 'good']);
    if (h >= 75) opts.push(['happy', 1.2, 'good']);
    if (h < 35) opts.push(['sad', 1.4, 'bad']);
    if (money < 50) opts.push(['money0', .6, 'bad']);
    if (!opts.length) opts.push(['happy', 1, 'good']);
    let sum = opts.reduce((s, o) => s + o[1], 0), x = Math.random() * sum, o = opts[0];
    for (const q of opts) { x -= q[1]; if (x <= 0) { o = q; break; } }
    const n = o[0] === 'pol' ? B[r.pol].n : o[0] === 'miss' ? B[rnd(r.miss)].n : o[0] === 'near' ? B[rnd(r.near)].n : '';
    const g = n && (o[0] === 'near' || o[0] === 'miss') ? grp(n) : null;
    add(o[0], fill(rnd(g ? g[o[0]] : T[o[0]]), n), ['pol', 'miss', 'near', 'road', 'sad', 'happy'].includes(o[0]) ? at : null, o[2]);
  }

  /* --- интерфейс --- */
  const css = document.createElement('style');
  css.textContent = `
#socb{position:relative}#socb .bd{position:absolute;top:-6px;right:-6px;min-width:18px;height:18px;border-radius:9px;background:#ff4d5e;color:#fff;font-size:11px;font-weight:800;display:none;align-items:center;justify-content:center;padding:0 4px;box-shadow:0 0 0 2px #0f141a}
#soc{position:fixed;right:10px;top:66px;bottom:calc(var(--dock,190px) + 12px);width:min(340px,calc(100vw - 20px));z-index:60;display:none;flex-direction:column;background:rgba(14,19,27,.94);border:1px solid var(--bd,#2a3441);border-radius:16px;backdrop-filter:blur(10px);box-shadow:0 12px 40px #0008;overflow:hidden;animation:socIn .25s ease-out}
#soc.on{display:flex}@keyframes socIn{from{opacity:0;transform:translateX(20px)}to{opacity:1;transform:none}}
#soc header{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid #ffffff14;font-weight:800}
#soc header .mood{margin-left:auto;font-size:12px;font-weight:600;color:#9aa8b6}#soc header button{background:none;border:0;color:#9aa8b6;font-size:18px;cursor:pointer}
#soc .tabs{display:flex;gap:6px;padding:8px 12px 0}#soc .tabs button{flex:1;border:1px solid #ffffff1a;background:#ffffff08;color:#cfd8e3;border-radius:999px;padding:4px 0;font-size:12px;cursor:pointer}#soc .tabs button.on{background:#3b82f6;border-color:#3b82f6;color:#fff}
#socl{overflow:auto;padding:8px 10px 12px;display:flex;flex-direction:column;gap:8px}
.sp{background:#ffffff09;border:1px solid #ffffff10;border-radius:12px;padding:8px 10px;cursor:default;animation:spIn .35s ease-out}.sp.at{cursor:pointer}.sp.at:hover{border-color:#3b82f6aa}
@keyframes spIn{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}
.sp .h{display:flex;align-items:center;gap:7px;font-size:13px}.sp .av{width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:18px;background:#ffffff12}
.sp .h small{color:#7d8ba0}.sp .h .tg{margin-left:auto;font-size:10px;padding:2px 7px;border-radius:999px;font-weight:700}
.sp.bad .tg{background:#ff4d5e26;color:#ff8a95}.sp.good .tg{background:#22c55e26;color:#6fe39a}.sp.mix .tg{background:#f59e0b26;color:#fbbf5a}
.sp p{margin:6px 0 6px;font-size:13.5px;line-height:1.35}.sp .f{display:flex;gap:12px;font-size:12px;color:#8a97aa}.sp .f button{background:none;border:0;color:inherit;cursor:pointer;padding:0;font-size:12px}.sp .f button.on{color:#ff5a72}
.sp .f .go{margin-left:auto;color:#6aa8ff}
#soc .empty{color:#7d8ba0;font-size:13px;text-align:center;padding:30px 10px}`;
  document.head.appendChild(css);
  const top = document.getElementById('top');
  const btn = document.createElement('div'); btn.className = 'st'; btn.id = 'socb'; btn.style.cssText = 'cursor:pointer;font-weight:600';
  btn.innerHTML = '📱<span class="lb"> Горожане</span><span class="bd"></span>';
  const anchor = document.getElementById('moreb'); top.insertBefore(btn, anchor || null);
  const box = document.createElement('div'); box.id = 'soc';
  box.innerHTML = '<header>📱 Горожане<span class="mood" id="socm"></span><button type="button" id="socx" title="Закрыть">✕</button></header><div class="tabs"><button type="button" data-f="all" class="on">Все</button><button type="button" data-f="good">👍 Хвалят</button><button type="button" data-f="bad">👎 Жалобы</button></div><div id="socl"></div>';
  document.body.appendChild(box);
  let filt = 'all';
  btn.onclick = () => { open = !open; box.classList.toggle('on', open); if (open) { unread = 0; render(); } badge(); };
  box.querySelector('#socx').onclick = () => { open = false; box.classList.remove('on'); };
  box.querySelector('.tabs').onclick = e => { const b = e.target.closest('button[data-f]'); if (!b) return; filt = b.dataset.f; box.querySelectorAll('.tabs button').forEach(x => x.classList.toggle('on', x === b)); render(); };
  function badge() { const b = btn.querySelector('.bd'); b.textContent = unread > 9 ? '9+' : unread; b.style.display = unread && !open ? 'flex' : 'none'; }
  function ago(t) { const s = Math.round((Date.now() - t) / 1000); return s < 60 ? 'только что' : s < 3600 ? Math.floor(s / 60) + ' мин' : Math.floor(s / 3600) + ' ч'; }
  function render() {
    sync();
    badge();
    const m = document.getElementById('socm');
    if (m) { const g = posts.filter(p => p.mood === 'good').length, b = posts.filter(p => p.mood === 'bad').length; m.textContent = posts.length ? '👍 ' + g + ' · 👎 ' + b : ''; }
    if (!open) return;
    const L = document.getElementById('socl'), list = posts.filter(p => filt === 'all' || p.mood === filt || (filt === 'bad' && p.mood === 'mix'));
    L.innerHTML = list.length ? list.map((p, i) => '<div class="sp ' + p.mood + (p.at ? ' at' : '') + '" data-i="' + posts.indexOf(p) + '"><div class="h"><span class="av">' + p.who[0] + '</span><span><b>' + esc(p.who[1]) + '</b> <small>@' + p.who[2] + ' · ' + ago(p.t) + '</small></span><span class="tg">' + (p.mood === 'bad' ? 'жалоба' : p.mood === 'good' ? 'хвалит' : 'спорно') + '</span></div><p>' + esc(p.text) + '</p><div class="f"><button type="button" class="lk' + (p.liked ? ' on' : '') + '">' + (p.liked ? '❤️' : '🤍') + ' ' + p.likes + '</button><span>💬 ' + Math.floor(p.likes / 3) + '</span>' + (p.at ? '<button type="button" class="go">📍 Показать дом</button>' : '') + '</div></div>').join('')
      : '<div class="empty">' + (pop > 0 ? 'Пока тихо… Жители скоро что-нибудь напишут.' : 'Постройте дома — и жители начнут писать о городе.') + '</div>';
  }
  document.getElementById('socl').onclick = e => {
    const el = e.target.closest('.sp'); if (!el) return; const p = posts[+el.dataset.i]; if (!p) return;
    if (e.target.closest('.lk')) { p.liked = !p.liked; p.likes += p.liked ? 1 : -1; render(); return; }
    if (p.at && typeof tg !== 'undefined' && typeof pos === 'function') { const [x, z] = pos(p.at[0], p.at[1]); tg.set(x, 0, z); C.setDist(Math.min(C.dist, 22)); }
  };
  setInterval(() => { try { step(); } catch (e) { } }, 1000);
  window.SOCIAL = { posts, step, add };
})();
