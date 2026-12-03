// Робик в пикселях: рисуется по сетке, поэтому пиксели всегда чёткие.
window.RobikPX = (() => {
  const C = { o: "#162a66", L: "#d3e6fc", S: "#a9c8f3", G: "#6f9de8", g: "#9cc2f7", k: "#2b2f4a", r: "#e5484d", y: "#ffd23f" };
  const W = 36, H = 24, OY = 6; // 6 строк сверху — для сердечек, «!», «?» и «Z»
  // левая половина головы (x 0..15), правая — зеркально
  const LEFT = [
    "..oo............",
    ".oGGo...........",
    ".oGgo....ooooooo",
    "..oGGo..oLLLLLLL",
    "...oGGooLLLLLLLL",
    ".oooooooLLLLLLLL",
    "oGgGGGGoLLLLLLLL",
    "oGGGGGGoLLLLLLLL",
    ".oooooooLLLLLLLL",
    "...oGGooLLLLLLLL",
    "..oGGo.oLLLLLLLL",
    ".oGgo..oSSSSSSSS",
    ".oGGo...oSSSSSSS",
    "..oo.....ooLLooo",
    "..........oLLo..",
    "..........oooo..",
  ];
  const TAIL = { // правый хвост поверх нижних правых жабр (x от 24)
    8: ".....oooo...",
    9: "...ooGGGGo..",
    10: "oooGGGgGGGo.",
    11: "oGGGGGGGGGGo",
    12: "oGGGGGggGGo.",
    13: "ooooooooooo.",
  };
  function base() {
    const g = Array.from({ length: H }, () => Array(W).fill("."));
    LEFT.forEach((row, y) => [...row].forEach((c, x) => { if (c === ".") return; g[y + OY][x] = c; g[y + OY][31 - x] = c; }));
    // убрать нижние правые жабры под хвостом
    for (let y = 9; y <= 13; y++) for (let x = 24; x < 32; x++) g[y + OY][x] = ".";
    for (let y = 9; y <= 12; y++) g[y + OY][24] = "o";
    g[13 + OY][23] = "o"; g[13 + OY][24] = "o";
    for (const y in TAIL) [...TAIL[y]].forEach((c, i) => { if (c !== ".") g[+y + OY][24 + i] = c; });
    return g;
  }
  const put = (g, x, y, rows, col) => rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== "." && g[y + j] && x + i < W) g[y + j][x + i] = col || c; }));
  const EYES = {
    open: g => { for (let y = 6; y <= 8; y++) { g[y + OY][11] = "o"; g[y + OY][20] = "o"; } },
    closed: g => { [10, 11, 12, 19, 20, 21].forEach(x => g[8 + OY][x] = "o"); },
    happy: g => { [[10, 8], [11, 7], [12, 8], [19, 8], [20, 7], [21, 8]].forEach(([x, y]) => g[y + OY][x] = "o"); },
    squint: g => { [10, 11, 12].forEach(x => g[7 + OY][x] = "o"); [19, 20, 21].forEach(x => g[7 + OY][x] = "o"); g[8 + OY][12] = "o"; g[8 + OY][19] = "o"; },
    big: g => { for (let y = 5; y <= 8; y++) for (const x of [10, 11, 20, 21]) g[y + OY][x] = "o"; g[5 + OY][11] = "L"; g[5 + OY][21] = "L"; },
  };
  const MOUTH = {
    sad: g => { g[10 + OY][14] = "o"; g[9 + OY][15] = "o"; g[9 + OY][16] = "o"; g[10 + OY][17] = "o"; },
    big: g => { for (let y = 9; y <= 11; y++) for (let x = 14; x <= 17; x++) g[y + OY][x] = (y === 9 || y === 11 || x === 14 || x === 17) ? "o" : "r"; },
    flat: g => { for (let x = 14; x <= 17; x++) g[10 + OY][x] = "o"; },
    tears: g => { for (const x of [11, 20]) { g[9 + OY][x] = "G"; g[10 + OY][x] = "g"; g[11 + OY][x] = "G"; } MOUTH.sad(g); },
    brows: g => { g[4 + OY][10] = "o"; g[5 + OY][11] = "o"; g[5 + OY][12] = "o"; g[4 + OY][21] = "o"; g[5 + OY][20] = "o"; g[5 + OY][19] = "o"; MOUTH.flat(g); },
    o: g => { g[9 + OY][15] = "o"; g[9 + OY][16] = "o"; g[10 + OY][15] = "o"; g[10 + OY][16] = "o"; }, smile: g => { g[9 + OY][14] = "o"; g[10 + OY][15] = "o"; g[10 + OY][16] = "o"; g[9 + OY][17] = "o"; } };
  // поднятая лапка (две фазы для маханий) — вместо левой передней ноги
  function arm(g, phase) {
    // лапка поднята над головой («Привет!») и растёт из тела
    const A = [".oooo.", "oSSSSo", "oSSSSo", ".oSSo.", ".oSSo.", ".oSSo.", ".oSSo.", ".oSSo."];
    const B = [".oooo..", "oSSSSo.", "oSSSSo.", ".ooSSo.", "..oSSo.", "..oSSo.", "..oSSo."];
    if (phase) put(g, 6, OY - 3, B); else put(g, 7, OY - 4, A);
    for (let y = 2; y <= 4; y++) { g[y + OY][9] = "S"; g[y + OY][10] = "S"; }
  }
  // шаги: одна нога поджата, другая на земле
  function step(g, side) {
    const xs = side ? [18, 19, 20, 21] : [10, 11, 12, 13];
    for (const x of xs) g[15 + OY][x] = ".";
    g[14 + OY][xs[0]] = "o"; g[14 + OY][xs[1]] = "o"; g[14 + OY][xs[2]] = "o"; g[14 + OY][xs[3]] = "o";
  }
  // лапки чуть шевелятся: ноги разъезжаются на пиксель
  function wiggle(g) {
    for (let y = 13; y <= 15; y++) { for (const [a, b] of [[10, 13], [18, 21]]) { const row = g[y + OY]; const seg = row.slice(a, b + 1); for (let x = a; x <= b; x++) row[x] = y === 13 ? "o" : "."; seg.forEach((c, i) => { const nx = a + i + (a < 16 ? -1 : 1); if (c !== ".") row[nx] = c; }); } }
  }
  const FX = {
    heart: g => put(g, 15, 0, [".oo.oo.", "orroorro".slice(0, 7), "orrrrro", ".orrro.", "..oro..", "...o..."]),
    bang: g => put(g, 14, 0, ["oo.oo", "oo.oo", "oo.oo", "oo.oo", ".....", "oo.oo"]),
    ask: g => put(g, 14, 0, [".ooo.", "o...o", "...o.", "..o..", ".....", "..o.."]),
    zz: g => { put(g, 22, 0, ["oooo", "..o.", ".o..", "oooo"]); put(g, 27, 3, ["ooo", ".o.", "ooo"]); },
    pad: g => put(g, 10, 12 + OY, ["..kkkkkkkk..", ".kkykkkkrkk.", "kkyyykkrkrkk", ".kkykkkkrkk.", "..kk....kk.."]),
    speed: g => { [[0, 8, 4], [1, 11, 5], [0, 14, 3]].forEach(([x, y, l]) => { for (let i = 0; i < l; i++) g[y + OY][x + i] = "g"; }); },
    star: g => put(g, 14, 0, ["...y...", "..yyy..", "yyyyyyy", ".yyyyy.", ".yy.yy."]),
  };
  const POSES = {
    idle: ["open"], blink: ["closed"], happy: ["happy", "smile"], wave0: ["happy", "smile", 0], wave1: ["happy", "smile", 1],
    love: ["happy", "smile", null, "heart"], shock: ["big", "o", null, "bang"], what: ["open", null, null, "ask"],
    sleep: ["closed", null, null, "zz"], squint: ["squint", "smile"], gamer: ["open", null, null, "pad"],
    run: ["open", "o", null, "speed"], star: ["happy", "smile", null, "star"],
    walk0: ["open", null, null, null, 0], walk1: ["open", null, null, null, 1], wig: ["happy", "smile", null, null, 2],
    cry: ["closed", "tears"], shout: ["big", "big", null, "bang"], grit: ["open", "brows"], focus: ["open", "flat"], focus2: ["closed", "flat"],
    talk: ["open", "o"], talkh: ["happy", "o"], talk0: ["open", "smile"],
    run0: ["open", "o", null, "speed", 0], run1: ["open", "o", null, "speed", 1],
  };
  const cache = {};
  function frame(name) {
    if (cache[name]) return cache[name];
    const [eyes, mouth, wave, fx, legs] = POSES[name] || POSES.idle;
    const g = base(); EYES[eyes](g); if (mouth) MOUTH[mouth](g); if (wave != null) arm(g, wave); if (fx) FX[fx](g); if (legs === 0 || legs === 1) step(g, legs); if (legs === 2) wiggle(g);
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const x = cv.getContext("2d");
    g.forEach((r, y) => r.forEach((c, i) => { if (c !== ".") { x.fillStyle = C[c]; x.fillRect(i, y, 1, 1); } }));
    return (cache[name] = cv);
  }
  function draw(canvas, name) { const x = canvas.getContext("2d"); x.clearRect(0, 0, W, H); x.drawImage(frame(name), 0, 0); }
  return { W, H, OY, frame, draw, poses: Object.keys(POSES) };
})();
