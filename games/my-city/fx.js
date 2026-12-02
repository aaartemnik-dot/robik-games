/* ===== «Мой город»: графические эффекты =====
   Небо-градиент, блики на воде, «пружинка» готовых зданий, эмоции жителей над домами,
   стаи птиц днём и салют ночью, когда горожане счастливы. */
(function () {
  'use strict';
  const C = window.CITY; if (!C || typeof THREE === 'undefined') return;
  const scene = C.scene, cam = C.cam;
  const rnd = (a, b) => a + Math.random() * (b - a);

  /* ---------- 1. Небо: градиент от горизонта к зениту ---------- */
  const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, glow: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0, 1, 0) } };
  const skyMat = new THREE.ShaderMaterial({
    uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform vec3 top;uniform vec3 hor;uniform vec3 glow;uniform vec3 sunDir;varying vec3 vP;void main(){float h=clamp(vP.y,0.,1.);vec3 c=mix(hor,top,pow(h,.55));float s=max(dot(normalize(vP),normalize(sunDir)),0.);c+=glow*(pow(s,8.)*.55+pow(s,64.)*.6)*(1.-h*.6);gl_FragColor=vec4(c,1.);}'
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), skyMat); dome.renderOrder = -10; dome.frustumCulled = false; scene.add(dome);
  const base = new THREE.Color(), white = new THREE.Color(0xffffff), deep = new THREE.Color(0x2f6fd0), nightTop = new THREE.Color(0x050a1c), dusk = new THREE.Color(0xff9a5c);
  function skyFx(dt, dd) {
    dome.position.copy(cam.position);
    base.copy(scene.background);
    // горизонт светлее и мягче, зенит — насыщеннее
    skyU.hor.value.copy(base).lerp(white, .22 * dd);
    skyU.top.value.copy(base).lerp(deep, .45 * dd).lerp(nightTop, .6 * (1 - dd));
    const a = C.tod * Math.PI * 2; skyU.sunDir.value.set(Math.cos(a), Math.sin(a), .35);
    const low = Math.max(0, 1 - Math.abs(Math.sin(a)) * 3.5);   // закат/рассвет
    skyU.glow.value.copy(dusk).multiplyScalar(low * .9 + .25 * dd);
    if (Math.sin(a) < 0) skyU.sunDir.value.set(-Math.cos(a), -Math.sin(a), -.35), skyU.glow.value.setRGB(.15, .18, .3).multiplyScalar(1 - dd); // лунный свет
  }

  /* ---------- 2. Блики на воде ---------- */
  let spk = null, spkN = -1;
  function buildSparkle() {
    const WT = C.WT, N = C.N, pts = [];
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (WT[i][j] && Math.random() < .35) { const [x, z] = C.pos(i, j); pts.push(x + rnd(-.45, .45), .05, z + rnd(-.45, .45)); }
    if (spk) { scene.remove(spk); spk.geometry.dispose(); }
    spk = null; if (!pts.length) return;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const ph = new Float32Array(pts.length / 3).map(() => Math.random() * 6.28); g.setAttribute('ph', new THREE.BufferAttribute(ph, 1));
    spk = new THREE.Points(g, new THREE.ShaderMaterial({
      uniforms: { t: { value: 0 }, day: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute float ph;uniform float t;varying float a;void main(){a=pow(max(0.,sin(t*1.7+ph*3.)),12.);vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=a*90./-mv.z;gl_Position=projectionMatrix*mv;}',
      fragmentShader: 'uniform float day;varying float a;void main(){vec2 d=gl_PointCoord-.5;float r=length(d);float s=max(0.,1.-r*2.)+max(0.,.08-abs(d.x))*4.*max(0.,.5-abs(d.y))+max(0.,.08-abs(d.y))*4.*max(0.,.5-abs(d.x));gl_FragColor=vec4(mix(vec3(.7,.8,1.),vec3(1.,.98,.9),day),s*a*(.25+.75*day));}'
    }));
    scene.add(spk);
  }
  function waterFx(dt, dd) {
    const WT = C.WT; let n = 0; for (let i = 0; i < WT.length; i += 3) for (let j = 0; j < WT.length; j += 3) if (WT[i][j]) n++;
    if (n !== spkN) { spkN = n; buildSparkle(); }
    if (spk) { spk.material.uniforms.t.value += dt; spk.material.uniforms.day.value = dd; }
    const wm = C.waterMesh; if (wm && wm.material.emissive) { const t = performance.now() / 1000; wm.material.emissive.setRGB(.02 + .02 * Math.sin(t * .8), .13 + .03 * Math.sin(t * .6 + 1), .24 + .04 * Math.sin(t * .7 + 2)); }
  }

  /* ---------- 3. «Пружинка» готового здания ---------- */
  const springs = [];
  C.onBuilt = k => { if (!k || !k.g) return; springs.push({ g: k.g, t: 0, s: k.g.scale.clone() }); };
  function springFx(dt) {
    for (let n = springs.length - 1; n >= 0; n--) {
      const p = springs[n]; p.t += dt; const t = p.t, e = Math.exp(-6 * t), w = Math.sin(t * 16);
      p.g.scale.set(p.s.x * (1 - .06 * w * e), p.s.y * (1 + .14 * w * e), p.s.z * (1 - .06 * w * e));
      if (t > 1) { p.g.scale.copy(p.s); springs.splice(n, 1); }
    }
  }

  /* ---------- 4. Эмоции жителей над домами ---------- */
  const emoTex = {};
  function tex(e) {
    if (emoTex[e]) return emoTex[e];
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.arc(64, 58, 50, 0, 6.283); g.fill(); g.beginPath(); g.moveTo(48, 100); g.lineTo(64, 124); g.lineTo(78, 100); g.fill();
    g.font = '64px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, 64, 62);
    return (emoTex[e] = new THREE.CanvasTexture(c));
  }
  const bubbles = [];
  C.bubble = (at, mood) => {
    if (!at || bubbles.length > 12) return;
    const k = C.grid[at[0]] && C.grid[at[0]][at[1]]; if (!k || !k.g) return;
    const e = mood === 'good' ? ['😊', '😍', '👍', '🥰'][Math.random() * 4 | 0] : mood === 'bad' ? ['😡', '😤', '😷', '😭'][Math.random() * 4 | 0] : '💬';
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(e), transparent: true, depthWrite: false, fog: false }));
    const y = (k.g.userData.ch || 1.5) + .6; sp.position.set(k.g.position.x, y, k.g.position.z); sp.scale.setScalar(.01); sp.renderOrder = 5;
    scene.add(sp); bubbles.push({ sp, t: 0, y });
  };
  function bubbleFx(dt) {
    for (let n = bubbles.length - 1; n >= 0; n--) {
      const b = bubbles[n]; b.t += dt; const t = b.t;
      const s = t < .35 ? 1.6 * (1 - Math.pow(1 - t / .35, 3)) * (1 + .25 * Math.sin(t / .35 * Math.PI)) : 1.6;
      b.sp.scale.setScalar(s); b.sp.position.y = b.y + t * .35 + Math.sin(t * 3) * .08; b.sp.material.opacity = t > 4 ? Math.max(0, 1 - (t - 4) / .8) : 1;
      if (t > 4.8) { scene.remove(b.sp); b.sp.material.dispose(); bubbles.splice(n, 1); }
    }
  }

  /* ---------- 5. Птицы днём ---------- */
  const birdMat = new THREE.MeshBasicMaterial({ color: 0x1e2430, side: THREE.DoubleSide, fog: true });
  const wingGeo = new THREE.BufferGeometry(); wingGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -.12, 0, 0, .12, .55, .05, 0], 3));
  const flocks = [];
  function mkFlock() {
    const g = new THREE.Group(), n = 5 + (Math.random() * 6 | 0), birds = [];
    for (let i = 0; i < n; i++) {
      const b = new THREE.Group(), l = new THREE.Mesh(wingGeo, birdMat), r = new THREE.Mesh(wingGeo, birdMat); r.scale.x = -1; b.add(l, r);
      const row = Math.ceil(i / 2), side = i % 2 ? 1 : -1; b.position.set(side * row * .9, rnd(-.3, .3), -row * .9); b.scale.setScalar(.9);
      g.add(b); birds.push({ l, r, ph: Math.random() * 6 });
    }
    const N = C.N, a = Math.random() * 6.283, R = N * .75; const from = new THREE.Vector3(Math.cos(a) * R, rnd(13, 22), Math.sin(a) * R), to = new THREE.Vector3(-from.x + rnd(-20, 20), from.y, -from.z + rnd(-20, 20));
    g.position.copy(from); g.lookAt(to); scene.add(g);
    flocks.push({ g, birds, v: to.clone().sub(from).normalize().multiplyScalar(rnd(5, 8)), life: from.distanceTo(to) / 6.5 + 4, t: 0 });
  }
  let birdT = 3;
  function birdFx(dt, dd) {
    birdT -= dt; if (birdT <= 0) { birdT = rnd(10, 25); if (dd > .6 && flocks.length < 3 && !C.ONLINE) mkFlock(); }
    for (let n = flocks.length - 1; n >= 0; n--) {
      const f = flocks[n]; f.t += dt; f.g.position.addScaledVector(f.v, dt); f.g.position.y += Math.sin(f.t * .8) * dt * .6;
      f.birds.forEach(b => { const w = Math.sin(f.t * 9 + b.ph) * .7; b.l.rotation.z = w; b.r.rotation.z = -w; });
      if (f.t > f.life) { scene.remove(f.g); flocks.splice(n, 1); }
    }
  }

  /* ---------- 6. Салют, когда горожане счастливы ---------- */
  const fws = [], COLS = [0xff4d6d, 0xffd23f, 0x3ddc97, 0x4dabf7, 0xc77dff, 0xff9f43, 0xffffff];
  function launch() {
    const homes = []; const G = C.grid, N = C.N;
    for (let tries = 0; tries < 40 && homes.length < 1; tries++) { const i = Math.random() * N | 0, j = Math.random() * N | 0, k = G[i][j]; if (k && k.g && C.B[k.t] && !C.B[k.t].rd) homes.push(k); }
    if (!homes.length) return;
    const k = homes[0], x = k.g.position.x + rnd(-2, 2), z = k.g.position.z + rnd(-2, 2), h = rnd(14, 22), col = new THREE.Color(COLS[Math.random() * COLS.length | 0]);
    const trail = new THREE.Mesh(new THREE.SphereGeometry(.12, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffe9b0, fog: false }));
    trail.position.set(x, 0, z); scene.add(trail);
    fws.push({ k: 'rise', m: trail, h, col, t: 0, x, z });
  }
  function burst(x, y, z, col) {
    const n = 90, p = new Float32Array(n * 3), v = [];
    for (let i = 0; i < n; i++) { p[i * 3] = x; p[i * 3 + 1] = y; p[i * 3 + 2] = z; const u = rnd(-1, 1), a = rnd(0, 6.283), s = Math.sqrt(1 - u * u), sp = rnd(5, 7.5); v.push(new THREE.Vector3(s * Math.cos(a) * sp, u * sp, s * Math.sin(a) * sp)); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const m = new THREE.Points(g, new THREE.PointsMaterial({ color: col, size: .55, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    scene.add(m); fws.push({ k: 'boom', m, v, t: 0 });
    const fl = new THREE.PointLight(col, 2.5, 40); fl.position.set(x, y, z); scene.add(fl); fws.push({ k: 'flash', m: fl, t: 0 });
  }
  let fwT = 2;
  function fireworkFx(dt, dd) {
    const party = dd < .25 && C.happy >= 80 && C.pop >= 150 && !C.PAUSED && !C.ONLINE;
    fwT -= dt; if (party && fwT <= 0) { fwT = rnd(.6, 2.2); launch(); }
    for (let n = fws.length - 1; n >= 0; n--) {
      const f = fws[n]; f.t += dt;
      if (f.k === 'rise') { f.m.position.y += dt * 16; f.m.position.x += Math.sin(f.t * 20) * .02; if (f.m.position.y >= f.h) { burst(f.m.position.x, f.m.position.y, f.m.position.z, f.col); scene.remove(f.m); f.m.geometry.dispose(); fws.splice(n, 1); } }
      else if (f.k === 'boom') {
        const a = f.m.geometry.attributes.position; for (let i = 0; i < f.v.length; i++) { const v = f.v[i]; v.y -= 4 * dt; v.multiplyScalar(1 - 1.4 * dt); a.array[i * 3] += v.x * dt; a.array[i * 3 + 1] += v.y * dt; a.array[i * 3 + 2] += v.z * dt; }
        a.needsUpdate = true; f.m.material.opacity = Math.max(0, 1 - f.t / 1.9); f.m.material.size = .55 * (1 - f.t / 2.4) + .1;
        if (f.t > 1.9) { scene.remove(f.m); f.m.geometry.dispose(); f.m.material.dispose(); fws.splice(n, 1); }
      } else if (f.k === 'flash') { f.m.intensity = Math.max(0, 2.5 * (1 - f.t / .5)); if (f.t > .5) { scene.remove(f.m); fws.splice(n, 1); } }
    }
  }

  C.fr.push((dt, dd) => { skyFx(dt, dd); waterFx(dt, dd); springFx(dt); bubbleFx(dt); birdFx(dt, dd); fireworkFx(dt, dd); });
  window.FX = { launch, mkFlock, bubble: C.bubble };
})();
