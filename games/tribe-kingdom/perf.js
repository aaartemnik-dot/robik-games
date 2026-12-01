// Оптимизация «Племя и Королевство» для больших поздних игр (подключается после основного скрипта).
// 1) discoverCheck: проверяем «открытие» соседей не каждый кадр, а раз в ~0.6 с на жителя,
//    и совсем не проверяем, когда все страны уже открыты.
// 2) near: поиск ближайшего врага через сетку-указатель — смотрим только соседние клетки,
//    а не всех жителей и все здания карты.
(() => {
  if (typeof window.discoverCheck !== "function" || typeof window.near !== "function") return;

  const dc0 = window.discoverCheck;
  window.discoverCheck = function (u) {
    if (!u || u.own !== 0) return;
    if (u._dct > G.t) return;
    u._dct = G.t + 0.6 + Math.random() * 0.3;
    let all = true;
    if (G.P) for (const p of G.P) { if (p && p.own !== 0 && p.own < 100 && !G.known.has(p.own)) { all = false; break; } }
    if (all && G.P && G.P.length) return;
    return dc0(u);
  };

  // сетка-указатель: перестраивается один раз за шаг симуляции
  const CELL = 160;
  let sgT = NaN, sgU = null, sgB = null;
  const key = (cx, cy) => cx * 4096 + cy;
  function build() {
    sgU = new Map(); sgB = new Map();
    for (const o of G.U) { if (o.dead) continue; const p = pos(o), k = key(Math.floor(p[0] / CELL), Math.floor(p[1] / CELL)); let a = sgU.get(k); if (!a) sgU.set(k, a = []); a.push(o); }
    for (const o of G.B) { if (o.dead) continue; const p = pos(o), k = key(Math.floor(p[0] / CELL), Math.floor(p[1] / CELL)); let a = sgB.get(k); if (!a) sgB.set(k, a = []); a.push(o); }
    sgT = G.t;
  }
  const near0 = window.near;
  window.near = function (u, rng, onlyU) {
    const k0 = rng * 2 + (onlyU ? 1 : 0);
    if (u._nk === k0 && u._nt > G.t && (!u._nb || !u._nb.dead)) return u._nb;
    if (!(rng > 0) || rng > CELL * 10) return near0(u, rng, onlyU); // очень дальний поиск — как раньше
    if (sgT !== G.t) build();
    let best = null, bd = rng * rng; const row = hostRow(u.own), ux = u.x, uy = u.y, uo = u.own;
    const f = o => {
      if (o.dead || o.ab || o.own === uo) return;
      if (!row[o.own >= 100 ? 11 : o.own]) return;
      const p = pos(o), d = (p[0] - ux) ** 2 + (p[1] - uy) ** 2;
      if (d < bd) { bd = d; best = o; }
    };
    const x0 = Math.floor((ux - rng) / CELL), x1 = Math.floor((ux + rng) / CELL), y0 = Math.floor((uy - rng) / CELL), y1 = Math.floor((uy + rng) / CELL);
    for (let cx = x0; cx <= x1; cx++) for (let cy = y0; cy <= y1; cy++) {
      const kk = key(cx, cy), a = sgU.get(kk); if (a) a.forEach(f);
      if (!onlyU) { const b = sgB.get(kk); if (b) b.forEach(f); }
    }
    u._nk = k0; u._nb = best; u._nt = G.t + 0.2 + Math.random() * 0.1;
    return best;
  };
})();
