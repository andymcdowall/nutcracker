/* Mission: Clara's Sleigh. The winding road, Clara's sleigh, your rocking horse, the gingerbread sleds,
   the ravine bombers and the war sled. Runs on the shared engine (engine/*.js); settings and text are in data.js. */

/* ---------- basics ---------- */
const pick = a => a[Math.floor(Math.random() * a.length)];
const SKY = 0x8ea3c4, SEAT_EYE = 4.35, GRAV = 18, LANE = 22; // SEAT_EYE: the rider's eye height, well above the horse's head




/* ---------- lights ---------- */
scene.add(new THREE.HemisphereLight(0xe4ecff, 0x6a7a99, .95));
const sun = new THREE.DirectionalLight(0xfff0dd, .6); sun.position.set(-50, 80, 30); scene.add(sun);

/* ---------- the road (a winding path, sampled every 1 unit) ---------- */
const PX = [], PZ = [];
{
  const f = u => 64 * Math.sin(u * .0047) + 22 * Math.sin(u * .013 + 1) + 26 * Math.sin(u * .022 + 2) + 10 * Math.sin(u * .037 + .5) - 22 * Math.sin(1) - 26 * Math.sin(2) - 10 * Math.sin(.5);
  let lx = 0, lz = 0, acc = 0; PX.push(0); PZ.push(0);
  for (let u = .25; u <= 1560; u += .25) {
    const x = f(u), z = -u; acc += Math.hypot(x - lx, z - lz); lx = x; lz = z;
    while (acc >= 1) { acc -= 1; PX.push(x); PZ.push(z); }
  }
}
const RL = PX.length - 1; // the road's length in steps of 1
const TX = new Float32Array(RL + 1), TZ = new Float32Array(RL + 1);
for (let i = 0; i <= RL; i++) {
  const a = Math.max(0, i - 2), b = Math.min(RL, i + 2); const dx = PX[b] - PX[a], dz = PZ[b] - PZ[a], l = Math.hypot(dx, dz);
  TX[i] = dx / l; TZ[i] = dz / l;
}
// position at arc length s, lateral offset d (positive = right of travel)
function pathPos(s, d = 0, out = {}) {
  const i = clamp(Math.floor(s), 0, RL - 1), f = s - i;
  const tx = TX[i] + (TX[i + 1] - TX[i]) * clamp(f, 0, 1), tz = TZ[i] + (TZ[i + 1] - TZ[i]) * clamp(f, 0, 1);
  const x = PX[i] + (PX[i + 1] - PX[i]) * f, z = PZ[i] + (PZ[i + 1] - PZ[i]) * f;
  out.x = x - tz * d; out.z = z + tx * d; out.tx = tx; out.tz = tz; return out;
}
// nearest arc length and offset for a world point, searching near a guess
function locate(x, z, guess, out = {}) {
  let bi = 0, bd = 1e18; const g = Math.round(guess);
  for (let i = Math.max(0, g - 40); i <= Math.min(RL, g + 40); i++) { const dx = x - PX[i], dz = z - PZ[i], dd = dx * dx + dz * dz; if (dd < bd) { bd = dd; bi = i; } }
  const dx = x - PX[bi], dz = z - PZ[bi];
  let s = bi + dx * TX[bi] + dz * TZ[bi];
  // settle onto the smooth road line, so the arc length doesn't step as you ride wide of a bend (that made the view twitch)
  for (let it = 0; it < 3; it++) { pathPos(clamp(s, 0, RL), 0, _lq); s += (x - _lq.x) * _lq.tx + (z - _lq.z) * _lq.tz; }
  s = clamp(s, 0, RL); pathPos(s, 0, _lq);
  out.s = s; out.d = -(x - _lq.x) * _lq.tz + (z - _lq.z) * _lq.tx; return out;
}
const _lq = {};
const yawAlong = (tx, tz) => Math.atan2(tx, tz); // for models whose front is local +z

const RIVER_S = RL - 50, END_S = RL - 14, WAR_S = Math.round(RL * .76), HOLD_S = RIVER_S - 22;
// the bomber stretch: rats with sugar cranberry bombs beside the road, then two ravines with bombers on the cliff tops
const BOMB_S0 = Math.round(RL * .318), BOMB_S1 = Math.round(RL * .63);
const RAVINES = [[Math.round(RL * .358), Math.round(RL * .46)], [Math.round(RL * .514), Math.round(RL * .602)]], RAV_W = 12, RAV_RAMP = 26;
// how deep the cut is at arc length s: k 0..1 (0 outside), hw = distance from the road's middle to the cliff foot, h = cliff height
function ravAt(s, out = {}) {
  out.k = 0; out.hw = 40; out.h = 0;
  for (let i = 0; i < RAVINES.length; i++) {
    const [a, b] = RAVINES[i]; if (s < a || s > b) continue;
    const t = clamp(Math.min(s - a, b - s) / RAV_RAMP, 0, 1), k = t * t * (3 - 2 * t);
    out.k = k; out.hw = 34 + (RAV_W - 34) * k; out.h = k * (11 + 1.6 * Math.sin(s * .045 + i * 2)); break;
  }
  return out;
}
const _rv = {};
// the snow's height at (s, d): the road floor, the cliff face, the rim and the slope behind it
function groundSD(s, d) {
  ravAt(s, _rv); if (_rv.h <= 0) return 0;
  const ad = Math.abs(d), hw = _rv.hw, h = _rv.h, top = hw + 2.2, rim = hw + 9, foot = rim + h * 1.4;
  return ad <= hw ? 0 : ad < top ? h * (ad - hw) / 2.2 : ad < rim ? h : ad < foot ? h * (1 - (ad - rim) / (foot - rim)) : 0;
}
const _gl = {};
function groundAt(x, z, guess) { locate(x, z, guess, _gl); return groundSD(_gl.s, _gl.d); }
// how far from the middle you and the sleds may ride: the cliffs close in through a ravine; only the bridge crosses the river
function laneAt(s, w = 0, river = true) {
  let lim = Math.min(LANE, ravAt(s, _rv).hw - 1.4 - w);
  const r = Math.abs(s - RIVER_S); if (river && r < 26) lim = Math.min(lim, r < 12 ? 4.4 : 4.4 + (LANE - 4.4) * (r - 12) / 14); // the bank narrows onto the bridge
  return lim;
}

/* ---------- ground, road, trees ---------- */
const snowTex = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#eef3fb'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${rnd(170, 210)},${rnd(190, 220)},255,${rnd(.08, .22)})`; g.fillRect(rnd(0, w), rnd(0, h), rnd(1, 4), rnd(1, 3)); }
  for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(rnd(0, w), rnd(0, h), 1.5, 1.5); }
}, [260, 260]);
const mid = pathPos(RL / 2);
const ground = mesh(new THREE.PlaneGeometry(2600, 2600), new THREE.MeshStandardMaterial({ map: snowTex, roughness: 1 }), mid.x, 0, mid.z);
ground.rotation.x = -Math.PI / 2;

{ // packed-snow road ribbon with sleigh tracks, skipping the river
  const tex = canvasTex(128, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, 0);
    gr.addColorStop(0, 'rgba(200,212,232,0)'); gr.addColorStop(.18, 'rgba(200,212,232,.85)'); gr.addColorStop(.82, 'rgba(200,212,232,.85)'); gr.addColorStop(1, 'rgba(200,212,232,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(140,158,190,.55)'; [.36, .64].forEach(p => g.fillRect(p * w - 2, 0, 4, h));
    for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(150,168,198,.35)'; g.beginPath(); g.ellipse(rnd(.25, .75) * w, rnd(0, h), 4, 6, 0, 0, 7); g.fill(); }
  });
  tex.wrapT = THREE.RepeatWrapping;
  const pos = [], uv = [], idx = []; const p = {};
  const segs = [[0, RIVER_S - 16], [RIVER_S + 16, RL]];
  for (const [a, b] of segs) {
    const base = pos.length / 3;
    let n = 0;
    for (let s = a; s <= b; s += 2) {
      pathPos(s, -8, p); pos.push(p.x, .04, p.z); pathPos(s, 8, p); pos.push(p.x, .04, p.z);
      uv.push(0, s / 12, 1, s / 12);
      if (n) { const k = base + (n - 1) * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
      n++;
    }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  const road = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, roughness: 1 })); road.renderOrder = 1; scene.add(road);
}

{ // pine forest (instanced) kept clear of the road
  const spots = [];
  const farFromRoad = (x, z) => { for (let i = 0; i <= RL; i += 6) { const dx = x - PX[i], dz = z - PZ[i]; if (dx * dx + dz * dz < 25 * 25) return false; } return true; };
  const p = {};
  for (let s = -60; s < RL + 80; s += 3.6) for (const side of [-1, 1]) for (let k = 0; k < 2; k++) {
    const d = side * (25 + Math.pow(Math.random(), 1.7) * 85);
    pathPos(clamp(s + rnd(-2, 2), 0, RL), d, p);
    if (s < 0) { p.x += TX[0] * s; p.z += TZ[0] * s; }
    if (s > RL) { p.x += TX[RL] * (s - RL); p.z += TZ[RL] * (s - RL); }
    if (Math.abs(s - RIVER_S) < 18 && Math.random() < .8) continue;
    const sc = clamp(s, 0, RL), gy = groundSD(sc, d); ravAt(sc, _rv);
    if (_rv.k > .02 && Math.abs(d) < _rv.hw + 3) continue; // nothing grows on the cliff face
    if (farFromRoad(p.x, p.z)) spots.push([p.x, p.z, rnd(.8, 1.7), rnd(0, 6.28), gy]);
  }
  const birchTex = canvasTex(32, 128, (g, w, h) => { g.fillStyle = '#eeeae2'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a2622'; for (let i = 0; i < 22; i++) g.fillRect(rnd(0, w - 8), rnd(0, h), rnd(4, 12), rnd(1.5, 3.5)); });
  const snowM = M(0xf3f7ff), cyl = (r1, r2, h, x, y, z, rz = 0, rx = 0) => new THREE.CylinderGeometry(r1, r2, h, 6).rotateZ(rz).rotateX(rx).translate(x, y, z);
  const ico = (r, x, y, z, sy = 1) => new THREE.IcosahedronGeometry(r, 0).scale(1, sy, 1).translate(x, y, z);
  const cone = (r, h, y) => new THREE.ConeGeometry(r, h, 7).translate(0, y, 0);
  const TYPES = [
    { w: .34, name: 'pine', parts: [[cyl(.7, 1, 7, 0, 3.5, 0), M(0x5a3a22)], [cone(6, 11, 10), M(0x1f4d3a)], [cone(4.2, 8, 16), M(0x24583f)], [cone(2.5, 5.5, 21), M(0x2b6347)], [cone(1.5, 2.8, 23.4), snowM], [cyl(4.9, 6.1, 1, 0, 5.2, 0), snowM]] },
    { w: .24, name: 'spruce', parts: [[cyl(.4, .6, 6, 0, 3, 0), M(0x4a3020)], [cone(3.4, 9, 8), M(0x183a3c)], [cone(2.8, 8, 13), M(0x1d4446)], [cone(2.1, 7, 18), M(0x1d4446)], [cone(1.3, 6, 23), M(0x22504f)], [cone(.8, 2.6, 26.6), snowM], [cyl(2.6, 3.3, .7, 0, 4.6, 0), snowM]] },
    { w: .14, name: 'birch', parts: [[cyl(.42, .55, 18, 0, 9, 0), new THREE.MeshStandardMaterial({ map: birchTex, roughness: .9 })], [cyl(.14, .22, 6, 1.6, 12, 0, -.7), M(0x3a3430)], [cyl(.14, .22, 5, -1.4, 14, .3, .8), M(0x3a3430)],
      [ico(3.4, 0, 18.5, 0, .8), M(0xc9b46a)], [ico(2.6, 2.4, 16, .8, .8), M(0xd8c47a)], [ico(2.4, -2.2, 16.6, -.8, .8), M(0xbfa85a)], [ico(2.2, 0, 20.4, .3, .45), snowM]] },
    { w: .1, name: 'oak', parts: [[cyl(1, 1.6, 10, 0, 5, 0), M(0x3a2a20)], [cyl(.35, .7, 9, 3, 12, 0, -.75), M(0x3a2a20)], [cyl(.35, .7, 8, -2.8, 12.5, .5, .8), M(0x3a2a20)], [cyl(.3, .6, 7, 0, 13, 2.4, 0, .7), M(0x3a2a20)],
      [ico(1.1, 6, 15.2, 0, .5), snowM], [ico(1, -5.6, 15.4, .5, .5), snowM], [ico(.9, 0, 15.6, 4.8, .5), snowM], [ico(1.2, 0, 10.3, 0, .4), snowM]] },
    { w: .18, name: 'snow ghost', parts: [[ico(5.2, 0, 5, 0, 1.1), M(0xe6eef9)], [ico(4.1, .3, 11, 0, 1.15), M(0xeef3fc)], [ico(2.9, -.2, 16, .2, 1.2), M(0xf3f7ff)], [ico(1.6, 0, 19.6, 0, 1.3), snowM], [ico(1.8, 2.6, 7.5, 2, .9), M(0x2b5a45)]] }
  ];
  const dummy = new THREE.Object3D();
  const byType = TYPES.map(() => []);
  spots.forEach(sp => { let r = Math.random(), t = 0; while (t < TYPES.length - 1 && (r -= TYPES[t].w) > 0) t++; byType[t].push(sp); });
  TYPES.forEach((T, ti) => {
    const list = byType[ti]; if (!list.length) return;
    const mats = list.map(([x, z, sc, r, gy]) => { dummy.position.set(x, gy - .3, z); dummy.rotation.y = r; dummy.scale.set(sc, sc * rnd(.9, 1.1), sc); dummy.updateMatrix(); return dummy.matrix.clone(); });
    for (const [geo, mat] of T.parts) { const im = new THREE.InstancedMesh(geo, mat, list.length); im.frustumCulled = false; mats.forEach((m, i) => im.setMatrixAt(i, m)); scene.add(im); }
  });
  // low snowy shrubs at the forest edge
  const shrubSpots = [];
  for (let s = 0; s < RL; s += 7) for (const side of [-1, 1]) { if (Math.abs(s - RIVER_S) < 22 || Math.random() < .35) continue; const ss = s + rnd(-3, 3), sd = side * rnd(24, 30); if (ravAt(ss, _rv).k > .02) continue; pathPos(ss, sd, p); if (farFromRoad(p.x, p.z)) shrubSpots.push([p.x, p.z]); }
  [[ico(1.6, 0, .9, 0, .7), M(0x2e5a40)], [ico(1.2, .8, 1.5, .3, .45), snowM], [ico(1.1, -1.2, .8, .6, .7), M(0x35664a)]].forEach(([geo, mat]) => {
    const im = new THREE.InstancedMesh(geo, mat, shrubSpots.length); im.frustumCulled = false;
    shrubSpots.forEach(([x, z], i) => { dummy.position.set(x, 0, z); dummy.rotation.y = (x * 7 + z) % 6; dummy.scale.setScalar(1 + ((x * 13 + z * 3) % 1 + 1) % 1); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); });
    scene.add(im);
  });
  // snow drifts along the road edge
  const drift = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), M(0xf4f8ff), 260); drift.frustumCulled = false;
  for (let i = 0; i < 260; i++) { const s = rnd(0, RL); if (Math.abs(s - RIVER_S) < 20 || ravAt(s, _rv).k > 0) { dummy.scale.set(0, 0, 0); } else { pathPos(s, (Math.random() < .5 ? -1 : 1) * rnd(19, 24), p); dummy.position.set(p.x, -.3, p.z); dummy.scale.set(rnd(2, 4), rnd(.7, 1.4), rnd(2, 5)); dummy.rotation.y = rnd(0, 6); } dummy.updateMatrix(); drift.setMatrixAt(i, dummy.matrix); }
  scene.add(drift);
}

// the river, the bridge and the Sugar Plum beacon beyond it
const bridgeParts = [];
{
  const p = pathPos(RIVER_S), yaw = yawAlong(p.tx, p.tz);
  const g = new THREE.Group(); g.position.set(p.x, 0, p.z); g.rotation.y = yaw; scene.add(g);
  const river = mesh(new THREE.PlaneGeometry(900, 24), M(0x9cc7ea, { roughness: .15, metalness: .15 }), 0, .06, 0, g);
  river.rotation.x = -Math.PI / 2;
  const wood = M(0x7a4a22), cane = M(0xf4f4f4);
  mesh(new THREE.BoxGeometry(10, .7, 36), wood, 0, .55, 0, g);
  for (let z = -16; z <= 16; z += 4) { mesh(new THREE.BoxGeometry(10.4, .2, .5), M(0x5a3418), 0, .95, z, g); [-5, 5].forEach(x => mesh(new THREE.BoxGeometry(.5, 2.4, .5), wood, x, 1.9, z, g)); }
  [-5, 5].forEach(x => mesh(new THREE.BoxGeometry(.35, .35, 36), wood, x, 3, 0, g));
  [-18, 18].forEach(z => [-5.6, 5.6].forEach(x => { mesh(new THREE.CylinderGeometry(.45, .45, 6, 8), cane, x, 3, z, g); mesh(new THREE.TorusGeometry(.9, .45, 6, 10, Math.PI), M(0xd4213a), x + .9 * Math.sign(-x), 6, z, g).rotation.y = Math.PI / 2; }));
  for (let i = 0; i < 14; i++) { const c = mesh(new THREE.IcosahedronGeometry(rnd(1.4, 3), 0), M(0xe6f2ff, { roughness: .3 }), 0, .2, 0); const q = pathPos(RIVER_S + rnd(-8, 8), (Math.random() < .5 ? -1 : 1) * rnd(12, 120)); c.position.set(q.x, .15, q.z); c.scale.y = .25; }
  const e = pathPos(END_S + 40);
  const beamTex = canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, 'rgba(255,170,220,.9)'); gr.addColorStop(1, 'rgba(255,170,220,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const beam = mesh(new THREE.CylinderGeometry(6, 9, 260, 16, 1, true), new THREE.MeshBasicMaterial({ map: beamTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }), e.x, 130, e.z);
  window._beam = beam;
}

// the ravines: rock walls either side of the road with snow on the rims (the bombers stand up there)
{
  const pos = [], col = [], idx = [], p = {}, cR = new THREE.Color(), hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return v - Math.floor(v); };
  const ROCK = [0x4e5668, 0x434b5c, 0x5a6377], SNOW = 0xeef3fb, SLOPE = 0xe3eaf6, NP = 8;
  for (const [a, b] of RAVINES) for (const side of [-1, 1]) {
    const base = pos.length / 3; let rows = 0;
    for (let s = a; s <= b + .01; s += 2.5) {
      ravAt(s, _rv); const hw = _rv.hw, h = _rv.h, j = k => (hash(s, k + side * 7) - .5);
      const prof = [[hw - .3, -.3, 0], [hw + .2 + j(1) * 1.1, h * .3, 0], [hw + .7 + j(2) * 1.1, h * .56, 1], [hw + 1.3 + j(6) * .9, h * .82, 2], [hw + 2.2, h + j(3) * .5, 3], [hw + 5.5, h + .4 + j(4) * .5, 3], [hw + 9, h + j(5) * .4, 3], [hw + 9 + h * 1.4, -.2, 4]];
      for (const [d, y, c] of prof) {
        pathPos(s, side * d, p); pos.push(p.x, Math.max(-.3, y), p.z);
        cR.setHex(c < 3 ? ROCK[Math.floor(hash(s, c + d) * 3)] : c === 3 ? SNOW : SLOPE); col.push(cR.r, cR.g, cR.b);
      }
      if (rows) { const k0 = base + (rows - 1) * NP, k1 = base + rows * NP; for (let q = 0; q < NP - 1; q++) idx.push(k0 + q, k1 + q, k0 + q + 1, k0 + q + 1, k1 + q, k1 + q + 1); }
      rows++;
    }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  scene.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, side: THREE.DoubleSide })));
  // icicles along the rim edge
  const ice = new THREE.InstancedMesh(new THREE.ConeGeometry(.22, 1.4, 5).rotateX(Math.PI), M(0xdcefff, { roughness: .2 }), 120), dm = new THREE.Object3D(); let n = 0;
  for (const [a, b] of RAVINES) for (let s = a + 30; s < b - 30 && n < 120; s += 3.1) { const side = n % 2 ? 1 : -1; ravAt(s, _rv); pathPos(s, side * (_rv.hw + 2.1), p); dm.position.set(p.x, _rv.h - .7, p.z); dm.scale.set(1, .6 + (n * 7 % 5) * .25, 1); dm.updateMatrix(); ice.setMatrixAt(n++, dm.matrix); }
  ice.count = n; scene.add(ice);
}

/* ---------- snowfall ---------- */
const SNOW = 1400, snowGeo = new THREE.BufferGeometry(), snowPos = new Float32Array(SNOW * 3);
for (let i = 0; i < SNOW; i++) { snowPos[i * 3] = rnd(-40, 40); snowPos[i * 3 + 1] = rnd(0, 30); snowPos[i * 3 + 2] = rnd(-40, 40); }
snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
const snow = new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: 0xffffff, size: .16, transparent: true, opacity: .9, depthWrite: false }));
snow.frustumCulled = false; scene.add(snow);
let blizzard = 0;

/* ---------- the rocking horse you ride ---------- */
const horse = new THREE.Group(); scene.add(horse);
const horseRock = new THREE.Group(); horse.add(horseRock);
{
  const red = M(0xb3122e), gold = M(0xe8b84a, { metalness: .5, roughness: .4 }), dapple = M(0xf3ead6), mane = M(0x3a2414), saddle = M(0x1d2a5a);
  const rockGeo = new THREE.TorusGeometry(5, .16, 5, 24, 1.15); rockGeo.rotateZ(-Math.PI / 2 - .575); rockGeo.rotateY(Math.PI / 2);
  [-.55, .55].forEach(x => { const r = mesh(rockGeo, red, x, 5, 0, horseRock); });
  mesh(new THREE.BoxGeometry(1.3, .12, .3), gold, 0, .4, 1.7, horseRock); mesh(new THREE.BoxGeometry(1.3, .12, .3), gold, 0, .4, -1.7, horseRock);
  [[-.35, 1], [.35, 1], [-.35, -1], [.35, -1]].forEach(([x, z]) => { const l = mesh(new THREE.BoxGeometry(.22, 1.8, .22), dapple, x, .95, z, horseRock); l.rotation.x = z * .2; });
  mesh(new THREE.BoxGeometry(.95, .9, 2.6), dapple, 0, 2.05, 0, horseRock);
  mesh(new THREE.BoxGeometry(1.0, .25, 1.0), saddle, 0, 2.55, -.15, horseRock);
  mesh(new THREE.BoxGeometry(1.05, .5, .12), red, 0, 2.2, -.15, horseRock);
  const neck = mesh(new THREE.BoxGeometry(.6, 1.4, .7), dapple, 0, 2.85, 1.35, horseRock); neck.rotation.x = .5;
  const head = mesh(new THREE.BoxGeometry(.55, .6, 1.2), dapple, 0, 3.45, 1.95, horseRock); head.rotation.x = .25;
  mesh(new THREE.BoxGeometry(.5, .35, .2), M(0x2a1a10), 0, 3.3, 2.55, horseRock);
  [-.18, .18].forEach(x => { mesh(new THREE.ConeGeometry(.1, .35, 4), dapple, x, 3.85, 1.7, horseRock); mesh(new THREE.SphereGeometry(.07, 5, 4), B(0x111111), x * 1.6, 3.55, 2.15, horseRock); });
  for (let i = 0; i < 6; i++) { const m = mesh(new THREE.BoxGeometry(.18, .32, .28), mane, 0, 3.55 - i * .2, 1.6 - i * .2, horseRock); m.rotation.x = .5; }
  const tail = mesh(new THREE.BoxGeometry(.2, .9, .25), mane, 0, 1.95, -1.45, horseRock); tail.rotation.x = -.5;
  [0x3a6be0, 0xd4213a, 0x1f7a4a].forEach((c, i) => { const s = mesh(new THREE.SphereGeometry(.13, 6, 4), M(c), .49, 1.9 + (i % 2) * .3, -.7 + i * .6, horseRock); });
  const rein = mesh(new THREE.BoxGeometry(.6, .05, 1.1), gold, 0, 3.0, 1.45, horseRock); rein.rotation.x = .5;
}

/* ---------- Clara's sleigh ---------- */
const sleighG = new THREE.Group(); scene.add(sleighG);
const sleighBody = M(0xc4183a), reindeerLegs = [];
{
  const gold = M(0xe8b84a, { metalness: .5, roughness: .35 }), plush = M(0x1d2a5a);
  const runGeo = new THREE.TorusGeometry(.8, .1, 5, 10, Math.PI * 1.2);
  [-1.15, 1.15].forEach(x => { mesh(new THREE.BoxGeometry(.18, .18, 4.6), gold, x, .15, 0, sleighG); const c = mesh(runGeo, gold, x, .95, 2.3, sleighG); c.rotation.y = Math.PI / 2; c.rotation.z = -.4; [-1.4, 0, 1.4].forEach(z => mesh(new THREE.BoxGeometry(.12, .7, .12), gold, x, .55, z, sleighG)); });
  mesh(new THREE.BoxGeometry(2.4, 1.1, 3.8), sleighBody, 0, 1.4, -.1, sleighG);
  mesh(new THREE.BoxGeometry(2.45, .14, 3.85), gold, 0, 1.98, -.1, sleighG);
  mesh(new THREE.BoxGeometry(2.4, 1.8, .5), sleighBody, 0, 2.3, -1.85, sleighG);
  const curl = mesh(new THREE.TorusGeometry(.6, .22, 6, 10, Math.PI), sleighBody, 0, 2.0, 1.8, sleighG); curl.rotation.y = Math.PI / 2;
  mesh(new THREE.BoxGeometry(2.1, .4, 1.6), plush, 0, 2.05, -.8, sleighG);
  // Clara
  mesh(new THREE.ConeGeometry(.62, 1.4, 8), M(0xf2c6d8), 0, 2.8, -.8, sleighG);
  mesh(new THREE.BoxGeometry(1.9, .35, 1.2), M(0x7a4ab8), 0, 2.35, -.2, sleighG);
  mesh(new THREE.SphereGeometry(.33, 10, 8), M(0xf3d2b8, { flatShading: false }), 0, 3.7, -.8, sleighG);
  mesh(new THREE.SphereGeometry(.36, 10, 8), M(0x6a3a1a), 0, 3.82, -.92, sleighG);
  mesh(new THREE.BoxGeometry(.35, .5, .3), M(0x6a3a1a), 0, 3.4, -1.1, sleighG);
  mesh(new THREE.TorusGeometry(.18, .06, 5, 8), M(0xd4213a), 0, 4.08, -.95, sleighG);
  // lantern on a pole
  mesh(new THREE.BoxGeometry(.1, 2, .1), gold, 1.05, 3, 1.5, sleighG);
  mesh(new THREE.BoxGeometry(.35, .45, .35), new THREE.MeshBasicMaterial({ color: 0xffd27a }), 1.05, 4.1, 1.5, sleighG);
  const lamp = new THREE.PointLight(0xffc070, 1.6, 34, 1.5); lamp.position.set(1.05, 4.2, 1.5); sleighG.add(lamp);
  // a wooden toy reindeer pulling it
  const deer = new THREE.Group(); deer.position.set(0, 0, 5); sleighG.add(deer);
  const brown = M(0x8a5a2e);
  mesh(new THREE.BoxGeometry(.9, .9, 2.2), brown, 0, 1.9, 0, deer);
  const dn = mesh(new THREE.BoxGeometry(.5, 1.2, .55), brown, 0, 2.6, 1.05, deer); dn.rotation.x = .45;
  mesh(new THREE.BoxGeometry(.5, .5, .9), brown, 0, 3.2, 1.45, deer);
  mesh(new THREE.SphereGeometry(.14, 6, 4), B(0xff2a2a), 0, 3.15, 1.95, deer);
  [-1, 1].forEach(s => { const a = mesh(new THREE.BoxGeometry(.07, .8, .07), gold, s * .2, 3.8, 1.3, deer); a.rotation.z = s * .5; const b = mesh(new THREE.BoxGeometry(.07, .45, .07), gold, s * .45, 4.1, 1.3, deer); b.rotation.z = -s * .4; });
  [[-.3, .8], [.3, .8], [-.3, -.8], [.3, -.8]].forEach(([x, z]) => { const lg = new THREE.Group(); lg.position.set(x, 1.5, z); deer.add(lg); mesh(new THREE.BoxGeometry(.2, 1.5, .2), brown, 0, -.75, 0, lg); reindeerLegs.push(lg); });
  [-.6, .6].forEach(x => { const r = mesh(new THREE.BoxGeometry(.05, .05, 3.6), gold, x, 1.9, -1.8, deer); });
}


/* ---------- audio ---------- */
Object.assign(sfx, {
  splat() { noise(.25, .45, 1400); tone(420, .18, 'triangle', .15, 180); },
  bat() { tone(700, .08, 'square', .12, 1400); tone(1400, .18, 'triangle', .14, 2100, .05); },
  whistle() { tone(1500, .9, 'sine', .05, 500); },
  bells() { [0, .07, .16].forEach((d, i) => tone([2637, 3136, 2794][i], .18, 'triangle', .035, null, d)); }
});
let bellT = 0;

/* ---------- the ride's state ---------- */
let wrecked = 0, subT = 0, phase = 'ride1';






const said = {};
function clara(line, key, dur = 3.2) {
  if (key) { if (said[key]) return; said[key] = 1; }
  const s = $('sub'); s.innerHTML = '<b>Clara:</b> '; s.append(line); s.style.opacity = 1; subT = dur;
}

/* ---------- effects ---------- */
const flashes = [];
const flashGeo = new THREE.SphereGeometry(1, 10, 8);
function blast(p, r, color) {
  const m = mesh(flashGeo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .8, depthWrite: false }), p.x, Math.max(.5, p.y), p.z);
  flashes.push({ m, t: 0, r });
}

/* ---------- rats ---------- */
const pinkM = M(0xe99aac), eyeM = B(0xff2230), steelM = M(0xc8ccd6, { metalness: .7, roughness: .3 }), shakoM = M(0x1d2a5a);
const cranM = M(0xc0102a, { roughness: .35, emissive: 0x3a0008 }), sugarM = M(0xffffff);
const furMats = {};
const G = {
  body: new THREE.IcosahedronGeometry(.6, 0), head: new THREE.ConeGeometry(.38, .85, 6), ear: new THREE.CylinderGeometry(.26, .26, .06, 8),
  eye: new THREE.SphereGeometry(.065, 5, 4), nose: new THREE.SphereGeometry(.09, 5, 4), tail: new THREE.CylinderGeometry(.025, .05, 1.3, 4),
  foot: new THREE.SphereGeometry(.12, 5, 4), sword: new THREE.BoxGeometry(.04, .05, .7), bomb: new THREE.IcosahedronGeometry(.32, 1),
  xbar: new THREE.BoxGeometry(.2, .045, .03), tongue: new THREE.BoxGeometry(.13, .04, .32).translate(0, 0, .16)
};
const xM = B(0x111111), tongueM = M(0xff5a7a);
G.head.rotateX(Math.PI / 2);
function buildRat(col, role) {
  const fur = furMats[col] || (furMats[col] = M(col));
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const b = mesh(G.body, fur, 0, .62, 0, body); b.scale.set(.85, .85, 1.1);
  const tail = mesh(G.tail, pinkM, 0, .5, -1.1, body); tail.rotation.x = -1.2;
  [[-.3, .3], [.3, .3], [-.3, -.35], [.3, -.35]].forEach(([x, z]) => mesh(G.foot, pinkM, x, .1, z, body));
  const h = new THREE.Group(); h.position.set(0, 1.0, .55); body.add(h);
  mesh(G.head, fur, 0, 0, .3, h); mesh(G.nose, pinkM, 0, 0, .74, h);
  const eyes = [], xs = [];
  [-1, 1].forEach(s => { const e = mesh(G.ear, fur, s * .24, .3, .05, h); e.rotation.x = Math.PI / 2; const ei = mesh(G.ear, pinkM, s * .24, .3, .09, h); ei.rotation.x = Math.PI / 2; ei.scale.set(.65, 1, .65); eyes.push(mesh(G.eye, eyeM, s * .14, .11, .38, h));
    [-1, 1].forEach(t => { const x = mesh(G.xbar, xM, s * .15, .12, .43, h); x.rotation.z = t * .785; x.rotation.y = s * .35; x.visible = false; xs.push(x); }); });
  const tongue = mesh(G.tongue, tongueM, .05, -.13, .72, h); tongue.rotation.x = .9; tongue.visible = false;
  if (role === 'gunner' || role === 'bomber') { mesh(new THREE.CylinderGeometry(.2, .22, .34, 6), shakoM, 0, 1.42, .55, body); const c = mesh(G.bomb, cranM, .46, .95, .45, body); c.scale.setScalar(.8); }
  else mesh(G.sword, steelM, .42, .72, .6, body);
  g.userData.dead = { eyes, xs, tongue, body };
  return { g, body };
}
// death: pop up, flip onto the back with feet in the air, X eyes, tongue out, then fade away
const corpses = [];
function ratDeath(g, vx = 0, vz = 0, ground = null) {
  scene.attach(g);
  const u = g.userData.dead; if (!u || u.done) return; u.done = true;
  u.eyes.forEach(e => e.visible = false); u.xs.forEach(x => x.visible = true); u.tongue.visible = true;
  u.body.position.set(0, 0, 0); u.body.rotation.set(0, 0, 0); u.body.scale.setScalar(1);
  const mats = [];
  g.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; mats.push(o.material); } });
  const sc = g.scale.x;
  corpses.push({ g, mats, sc, ground, vx: vx + rnd(-2, 2), vz: vz + rnd(-2, 2), vy: rnd(6.5, 8), t: 0, roll: Math.random() < .5 ? -1 : 1, rest: 1.05 * sc, ph: Math.random() * 6, feet: u.body.children.filter(c => c.geometry === G.foot) });
}
function updateCorpses(dt) {
  for (let i = corpses.length - 1; i >= 0; i--) {
    const c = corpses[i]; c.t += dt; const g = c.g;
    const flip = Math.min(1, c.t / .55);
    g.rotation.z = c.roll * Math.PI * (1 - Math.pow(1 - flip, 3));
    const floor = (c.ground ? c.ground(g.position.x, g.position.z) : 0) + c.rest * flip;
    c.vy -= 22 * dt; g.position.y += c.vy * dt;
    if (g.position.y <= floor) { g.position.y = floor; if (c.vy < -3) { c.vy *= -.25; } else c.vy = 0; c.vx *= .8; c.vz *= .8; }
    g.position.x += c.vx * dt; g.position.z += c.vz * dt;
    if (c.t > .6 && c.t < 1.6) c.feet.forEach((f, k) => f.position.y = .1 - Math.abs(Math.sin(c.t * 18 + k)) * .08 * (1.6 - c.t));
    if (c.t > 1.7) { const o = Math.max(0, 1 - (c.t - 1.7) / .9); c.mats.forEach(m => m.opacity = o); }
    if (c.t > 2.6) { scene.remove(g); c.mats.forEach(m => m.dispose()); corpses.splice(i, 1); }
  }
}

/* ---------- gingerbread sleds ---------- */
const sledStripe = canvasTex(64, 16, (g) => { for (let x = 0; x < 64; x += 16) { g.fillStyle = '#f4f4f4'; g.fillRect(x, 0, 8, 16); g.fillStyle = '#d4213a'; g.fillRect(x + 8, 0, 8, 16); } });
const ginger = M(0xa0602a), icing = M(0xfdfdfd), candyCols = [0xd4213a, 0x2fbf6a, 0xffd23a, 0x3a8bff, 0xff7ad8];
const flameMat = new THREE.MeshBasicMaterial({ color: 0xffa030 });
function buildSled(kind) {
  const g = new THREE.Group(), tilt = new THREE.Group(); g.add(tilt);
  const W = kind === 'war' ? 4.6 : kind === 'ram' ? 1.8 : 2.4, Lg = kind === 'war' ? 8.5 : kind === 'ram' ? 3.2 : 4.2;
  mesh(new THREE.BoxGeometry(W, .4, Lg), ginger, 0, .55, 0, tilt);
  [-1, 1].forEach(s => { mesh(new THREE.BoxGeometry(.12, .1, Lg), icing, s * W / 2, .78, 0, tilt); mesh(new THREE.BoxGeometry(.2, .2, Lg + .4), M(0xd4213a), s * (W / 2 - .25), .15, 0, tilt); });
  for (let z = -Lg / 2 + .5; z < Lg / 2; z += .9) mesh(new THREE.BoxGeometry(W - .3, .06, .1), icing, 0, .77, z, tilt);
  const curl = mesh(new THREE.TorusGeometry(.55, .2, 6, 10, Math.PI), ginger, 0, 1.0, Lg / 2, tilt); curl.rotation.y = Math.PI / 2;
  for (let i = 0; i < (kind === 'war' ? 8 : 3); i++) mesh(new THREE.ConeGeometry(.2, .3, 6), M(candyCols[i % 5], { roughness: .3 }), (i % 2 ? 1 : -1) * (W / 2 - .1), .95, -Lg / 2 + .6 + i * (Lg - 1.2) / Math.max(1, (kind === 'war' ? 7 : 2)), tilt);
  // a sparkler rocket pushes it along
  const rk = mesh(new THREE.CylinderGeometry(.22, .22, 1.1, 8), new THREE.MeshStandardMaterial({ map: sledStripe }), 0, 1.0, -Lg / 2 - .2, tilt); rk.rotation.x = Math.PI / 2;
  const fl = mesh(new THREE.ConeGeometry(.24, 1.1, 6), flameMat, 0, 1.0, -Lg / 2 - 1.2, tilt); fl.rotation.x = -Math.PI / 2;
  const sled = { kind, g, tilt, flame: fl, W, Lg, riders: [], spheres: [] };
  if (kind === 'war') {
    [-1, 1].forEach(s => { mesh(new THREE.BoxGeometry(.3, 1.2, Lg - 1), ginger, s * (W / 2 - .2), 1.35, 0, tilt); mesh(new THREE.BoxGeometry(.34, .14, Lg - 1), icing, s * (W / 2 - .2), 2.0, 0, tilt); });
    mesh(new THREE.BoxGeometry(W - .4, 1.2, .3), ginger, 0, 1.35, Lg / 2 - .6, tilt);
    const cannon = mesh(new THREE.CylinderGeometry(.35, .5, 2.4, 10), M(0x2b2f3a, { metalness: .6 }), 0, 2.2, .8, tilt); cannon.rotation.x = Math.PI / 2 - .5;
    mesh(new THREE.BoxGeometry(1.2, .8, 1.2), M(0x6a2a18), 0, 1.4, .4, tilt);
    const flag = mesh(new THREE.PlaneGeometry(1.4, .9), new THREE.MeshBasicMaterial({ color: 0x4a1a6a, side: THREE.DoubleSide }), .7, 4.2, -3.2, tilt);
    mesh(new THREE.BoxGeometry(.08, 3.4, .08), M(0x3a2010), 0, 3, -3.2, tilt);
    sled.cannon = cannon;
  }
  if (kind === 'ram') {
    const ch = mesh(new THREE.CylinderGeometry(.55, .55, 1.7, 12), new THREE.MeshStandardMaterial({ map: sledStripe, roughness: .4 }), 0, 1.25, 1.15, tilt); ch.rotation.z = Math.PI / 2;
    const fuse = mesh(new THREE.SphereGeometry(.12, 6, 4), new THREE.MeshBasicMaterial({ color: 0xfff0a0 }), 0, 1.9, 1.15, tilt);
    sled.fuse = fuse;
  }
  return sled;
}
/* a sled's gunner is the musket mouse (tuning/foes.js): its numbers, its model and its carbine */
const GUNNER = shooterType(), BOMBER = bomberType(), BOMB = BOMBER.bomb; // and the bomber, with its cherry bombs
function addGunner(sled, lx, lz) {
  const R = buildShooter(GUNNER); R.g.position.set(lx, .72, lz); sled.tilt.add(R.g);
  R.g.userData.dead = { eyes: R.eyes, xs: R.xs, tongue: R.tongue, body: R.body };
  const r = { role: 'gunner', T: GUNNER, g: R.g, body: R.body, bits: R.bits, hp: GUNNER.hp, alive: true, sc: GUNNER.s, lx, lz, shoot: rnd(1.8, 3.2), ph: Math.random() * 6 };
  sled.riders.push(r); return r;
}
/* a carbine bullet at you or at Clara's sleigh */
function fireBullet(from, T, S_) {
  const sp = S_.speed, dx = T.x - from.x, dz = T.z - from.z, t = Math.hypot(dx, dz) / sp;
  v3.set(T.x + T.vx * t - from.x, T.y - from.y, T.z + T.vz * t - from.z).normalize();
  v3.x += rnd(-S_.spread, S_.spread); v3.y += rnd(-S_.spread, S_.spread) * .6; v3.z += rnd(-S_.spread, S_.spread); v3.normalize();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .4, 5).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd27a })); m.position.copy(from); m.lookAt(from.clone().add(v3)); scene.add(m);
  shots.push({ kind: 'nut', bullet: true, dmg: S_.dmg, m, v: v3.clone().multiplyScalar(sp), g: 0, life: S_.range / sp + .3, r: .25 });
  burst(from.clone(), 0xffc060, 5, 3, .7); sfx.ratShot(panOf(from.x, from.z));
}
/* the war sled's bomber is the bomber (tuning/foes.js), with its cherry bomb */
function addBomber(sled, lx, lz) {
  const R = buildBomber(BOMBER); R.g.position.set(lx, .72, lz); sled.tilt.add(R.g);
  R.g.userData.dead = { eyes: R.eyes, xs: R.xs, tongue: R.tongue, body: R.body };
  const r = { role: 'bomber', T: null, g: R.g, body: R.body, hp: BOMBER.hp, alive: true, sc: BOMBER.s, lx, lz, shoot: rnd(1.8, 3.2), ph: Math.random() * 6 };
  sled.riders.push(r); return r;
}
function addRider(sled, role, lx, lz, sc, hp = 1) {
  if (role === 'gunner') return addGunner(sled, lx, lz);
  if (role === 'bomber') return addBomber(sled, lx, lz);
  const col = role === 'driver' ? ROLE_COL.grunt : role === 'ram' || role === 'bomber' ? ROLE_COL.bomber : ROLE_COL.shooter; // fur by role (tuning/roles.js)
  const { g, body } = buildRat(col, role === 'ram' ? 'driver' : role);
  g.scale.setScalar(sc); g.position.set(lx, .72, lz); sled.tilt.add(g);
  const r = { role, g, body, hp, alive: true, sc, lx, lz, shoot: rnd(1.8, 3.2), ph: Math.random() * 6 };
  sled.riders.push(r); return r;
}

const sleds = [], footRats = [];
let war = null, rampFlash = 0;
const tmpP = {};
function spawnSled(kind, from) {
  const S = buildSled(kind); scene.add(S.g);
  const side = Math.random() < .5 ? -1 : 1;
  Object.assign(S, { side, hp: kind === 'war' ? 26 : kind === 'ram' ? 2 : 4, maxHp: kind === 'war' ? 26 : 4, crash: 0, slotT: 0, relS: 0, laneD: 0, vs: 0, vd: 0, spin: 0, gone: false, life: 0, from });
  if (kind === 'raider') { addRider(S, 'driver', 0, 1.0, 1.15, 1); addRider(S, 'gunner', 0, -1.0, 1.15, 1); }
  if (kind === 'ram') addRider(S, 'ram', 0, -.6, 1.3, 1);
  if (kind === 'war') { addRider(S, 'driver', 0, 2.8, 1.25, 2); addRider(S, 'gunner', -1.2, -1.4, 1.2, 1); addRider(S, 'gunner', 1.2, -1.4, 1.2, 1); addRider(S, 'bomber', 0, -3.0, 1.2, 1); S.cannonT = 3; }
  if (from === 'behind') { S.s = sleigh.s - rnd(60, 80); S.d = side * rnd(5, 13); S.vs = sleigh.speed + 6; }
  else if (from === 'ahead') { S.s = sleigh.s + rnd(35, 45); S.d = side * 26; S.vs = sleigh.speed * .6; }
  else { S.s = sleigh.s + rnd(-6, 30); S.d = side * 27; S.vs = sleigh.speed; }
  S.s = Math.max(1, S.s);
  reslot(S); sleds.push(S);
  if (kind === 'war') { war = S; updBoss(); }
  placeSled(S, 0);
  return S;
}
function reslot(S) {
  if (S.kind === 'war') { S.relS = rnd(2, 8); S.laneD = S.side * rnd(13, 16); S.slotT = rnd(6, 9); return; }
  if (S.kind === 'ram') { S.relS = 0; S.laneD = S.side * 2.6; S.slotT = 99; return; }
  S.relS = pick([-16, -9, -4, 5, 11]); S.laneD = S.side * rnd(8, 16); S.slotT = rnd(5, 9);
  if (Math.random() < .25) S.side *= -1;
}
function placeSled(S, dt) {
  pathPos(S.s, S.d, tmpP);
  const wx = tmpP.tx * S.vs - tmpP.tz * S.vd, wz = tmpP.tz * S.vs + tmpP.tx * S.vd;
  S.g.position.set(tmpP.x, 0, tmpP.z);
  if (!S.crash) S.g.rotation.y = Math.atan2(wx, wz);
  S.wx = wx; S.wz = wz;
}
function updBoss() { bossBar(war ? Math.max(0, war.hp / war.maxHp) : null); }

/* ---------- Clara's sleigh state ---------- */
const sleigh = { s: 12, d: 0, speed: 0, hp: 100, hitT: 0, wx: 0, wz: 0, x: 0, z: 0 };

/* ---------- projectiles: nuts, sugar cranberry bombs, cheese cannonballs ---------- */
const shots = [], nutGeo = new THREE.IcosahedronGeometry(.26, 0), nutM = M(0x7a4a22, { emissive: 0x401800 }), cheeseGeo = new THREE.CylinderGeometry(.6, .6, .45, 3), cheeseM = M(0xf2c230);
const ringGeo = new THREE.RingGeometry(.85, 1, 28);
function targetOf(S) { // the rats pick Clara most of the time, you when you're close
  const dP = Math.hypot(P.x - S.g.position.x, P.z - S.g.position.z);
  return (dP < 28 && Math.random() < .45) ? { x: P.x, z: P.z, y: P.y + 2.9, vx: P.vx, vz: P.vz, who: 'player' } : { x: sleigh.x, z: sleigh.z, y: 1.6, vx: sleigh.wx, vz: sleigh.wz, who: 'sleigh' };
}
function fireNut(from, T) {
  const sp = 36, dx = T.x - from.x, dz = T.z - from.z, t = Math.hypot(dx, dz) / sp;
  v3.set(T.x + T.vx * t - from.x, T.y - from.y, T.z + T.vz * t - from.z).normalize();
  v3.applyAxisAngle(new THREE.Vector3(0, 1, 0), rnd(-.05, .05)); v3.y += rnd(-.03, .03);
  const m = mesh(nutGeo, nutM, from.x, from.y, from.z);
  shots.push({ kind: 'nut', m, v: v3.clone().multiplyScalar(sp), g: 0, life: 3, r: .3 });
  sfx.nut();
}
function lob(from, T, kind = 'bomb', friendly = false, owner = null) {
  const tt = kind === 'cheese' ? rnd(1.4, 1.8) : rnd(1.35, 1.75);
  const err = friendly ? .6 : 2.2;
  const tx = T.x + T.vx * tt + rnd(-err, err), tz = T.z + T.vz * tt + rnd(-err, err), ty = friendly ? (T.y || 0) : 0;
  const v = new THREE.Vector3((tx - from.x) / tt, (ty - from.y + .5 * GRAV * tt * tt) / tt, (tz - from.z) / tt);
  const m = mesh(kind === 'cheese' ? cheeseGeo : CHERRY_GEO, kind === 'cheese' ? cheeseM : _cherryMats.bomb, from.x, from.y, from.z); // a bomb is the bomber's cherry bomb (engine/bodies.js)
  if (kind === 'bomb') { const sp = glowSprite(0xffa030, .7, 1); sp.position.set(.1, .4, 0); m.add(sp); m.scale.setScalar(1.3); }
  let ring = null;
  if (!friendly) { ring = mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xff3050, transparent: true, opacity: .7, side: THREE.DoubleSide, depthWrite: false }), tx, .12, tz); ring.rotation.x = -Math.PI / 2; ring.scale.setScalar(kind === 'cheese' ? 3.4 : 4.2); }
  const s = { kind, m, v, g: GRAV, life: 6, r: kind === 'cheese' ? .7 : .55, ring, friendly, owner, tt: 0 };
  shots.push(s);
  if (kind === 'bomb' && !friendly) { sfx.whistle(); clara('Cherry bombs! Shoot them down or bat them back!', 'bomb', 3.6); }
  return s;
}
function blowUp(p, radius, dmgP, dmgS, color = 0xd4213a, friendly = false) {
  blast(p, radius, color); burst(new THREE.Vector3(p.x, Math.max(.5, p.y), p.z), color, 16, 8, 1.2); burst(new THREE.Vector3(p.x, .8, p.z), 0xffffff, 10, 6, .9);
  sfx.boom((radius > 5) ? 1.2 : .7);
  const dp = Math.hypot(P.x - p.x, P.z - p.z, (P.y + 2.4) - p.y);
  if (dmgP && dp < radius) { hurtPlayer(dmgP * (1 - dp / radius * .6)); }
  const ds = Math.hypot(sleigh.x - p.x, sleigh.z - p.z);
  if (dmgS && ds < radius + 1.5) hurtSleigh(dmgS * (1 - ds / (radius + 1.5) * .5));
  if (friendly || dmgS === 0) for (const S of sleds) {
    if (S.crash || S.gone) continue;
    const d = Math.hypot(S.g.position.x - p.x, S.g.position.z - p.z);
    if (d < radius + S.Lg * .4) {
      if (S.kind === 'war') { S.hp -= friendly ? 7 : 3; updBoss(); S.riders.filter(r => r.alive && r.role !== 'driver').slice(0, 1).forEach(r => killRider(S, r)); if (S.hp <= 0) wreck(S); }
      else wreck(S);
    }
  }
  for (const f of footRats) if (!f.dead && Math.hypot(f.x - p.x, f.y + 1 - p.y, f.z - p.z) < radius + .8) killFoot(f);
}

/* ---------- sugar plums ---------- */

/* ---------- combat ---------- */
const wp = new THREE.Vector3();
function targets() { // every shootable thing as a sphere
  const out = [];
  scene.updateMatrixWorld();
  for (const S of sleds) {
    if (S.crash || S.gone) continue;
    for (const r of S.riders) if (r.alive) { r.g.getWorldPosition(wp); out.push({ p: wp.clone().setY(wp.y + .85 * r.sc), r: .75 * r.sc, cut: true, hit: at => hitRider(S, r, at) }); }
    const n = S.kind === 'war' ? 3 : 1, step = S.kind === 'war' ? 2.8 : 0;
    for (let k = 0; k < n; k++) { wp.set(0, .9, (k - (n - 1) / 2) * step); S.tilt.localToWorld(wp); out.push({ p: wp.clone(), r: S.kind === 'war' ? 2.3 : 1.35, board: true, hit: at => hitBoard(S, at) }); }
    if (S.kind === 'ram') { wp.set(0, 1.25, 1.15); S.tilt.localToWorld(wp); out.push({ p: wp.clone(), r: 1, hit: () => rammerBoom(S) }); }
  }
  for (const s of shots) if (s.kind === 'bomb' && !s.friendly) out.push({ p: s.m.position.clone(), r: 1.0, hit: () => popBomb(s) });
  for (const f of footRats) if (!f.dead) {
    out.push({ p: new THREE.Vector3(f.x, f.y + 1 * f.sc, f.z), r: (f.perch === 'rim' ? .95 : .8) * f.sc, cut: true, hit: at => { burst(at, 0xf3ead6, 7, 4, .8); if (--f.hp <= 0) killFoot(f); } });
    if (f.pile && f.pile.visible) out.push({ p: f.pile.position.clone().setY(f.pile.position.y + .4), r: .85, hit: () => pileBoom(f) });
  }
  return out;
}
// does a shot along this line hit Clara's sleigh (or her reindeer) first? returns distance or -1
const cA = new THREE.Vector3(), cB = new THREE.Vector3();
function claraHit(o, d) {
  sleighG.updateMatrixWorld(); cA.set(0, 2, -.3); sleighG.localToWorld(cA); cB.set(0, 2.3, 5); sleighG.localToWorld(cB);
  const a = raySphere(o, d, cA, 2.3), b = raySphere(o, d, cB, 1.3);
  return a < 0 ? b : b < 0 ? a : Math.min(a, b);
}
let blockedT = 0;
function hitRider(S, r, at) { burst(at, 0xf3ead6, 7, 4, .8); if (--r.hp <= 0) killRider(S, r); }
function killRider(S, r) {
  if (!r.alive) return;
  r.alive = false; sfx.squeak(); score += 100; kills++;
  if (r.T) shooterStop(r);
  r.g.getWorldPosition(wp); burst(wp.clone().setY(wp.y + .8), 0xffffff, 8, 5, .8);
  ratDeath(r.g, (S.wx || 0) * .6, (S.wz || 0) * .6);
  KIT.drop({ x: wp.x, y: 0, z: wp.z });
  if (S.kind === 'raider') { if (r.role === 'driver') wreck(S); else { S.peel = true; S.laneD = S.side * 21; S.relS = -60; } }
  if (S.kind === 'ram') rammerBoom(S);
  if (S.kind === 'war' && !S.riders.some(x => x.alive && x.role !== 'driver')) clara('The gunners are down! Now break that sled apart!', 'wargun');
}
function hitBoard(S, at) {
  burst(at, 0xa0602a, 6, 4, .9);
  S.hp -= 1; if (S === war) updBoss();
  if (S.hp <= 0) wreck(S);
}
function wreck(S) {
  if (S.crash || S.gone) return;
  S.crash = 1; S.spin = (Math.random() < .5 ? -1 : 1) * rnd(4, 7); wrecked++; score += S.kind === 'war' ? 2000 : 250;
  S.riders.forEach(r => { if (r.alive) { r.alive = false; ratDeath(r.g, (S.wx || 0) * .5, (S.wz || 0) * .5); } });
  burst(S.g.position.clone().setY(1), 0xa0602a, 18, 7, 1.3); burst(S.g.position.clone().setY(1), 0xffffff, 10, 5, 1);
  S.flame.visible = false; sfx.boom((S.kind === 'war') ? 1.2 : .7);
  if (S.kind !== 'ram' && Math.random() < .3) dropPlum(S.g.position.x, S.g.position.z, 0);
  KIT.drop({ x: S.g.position.x, y: 0, z: S.g.position.z });
  if (S === war) {
    blast(S.g.position.clone().setY(2), 9, 0xffa040); war = null; bossBar(null);
    banner('War sled wrecked!', 'The road to the bridge is open', 3); clara('You did it! Over the bridge, quick!', 'warwin');
    sleds.forEach(o => o !== S && !o.crash && wreck(o));
  }
  updHud();
}
function rammerBoom(S) {
  if (S.crash || S.gone) return;
  const p = S.g.position.clone().setY(1.2);
  S.riders.forEach(r => r.alive && (r.alive = false, ratDeath(r.g, (S.wx || 0) * .5, (S.wz || 0) * .5)));
  wreck(S);
  blowUp(p, 6, 0, 0, 0xff3a50, true);
}
function popBomb(s) { // shot down in the air
  s.dead = true; blowUp(s.m.position.clone(), 3.6, 0, 0, 0xd4213a, true); sfx.splat();
}
function hurtSleigh(n) {
  if (state !== 'play') return;
  sleigh.hp = Math.max(0, sleigh.hp - n); sleigh.hitT = .2;
  if (sleigh.hp < 35) clara("The sleigh can't take much more!", 'low');
  updHud(); if (sleigh.hp <= 0) endGame(false, 'sleigh');
}

/* ---------- the sabre ---------- */
const fwdV = new THREE.Vector3();
function sabreCheck() { // while the blade is moving, bat back any bomb in reach and cut rats close by
  camera.getWorldDirection(fwdV);
  const o = camera.position;
  for (const s of shots) {
    if (s.dead || s.friendly || s.kind === 'nut') continue;
    v3.subVectors(s.m.position, o); const d = v3.length();
    const inFront = v3.normalize().dot(fwdV);
    if ((d < 6.5 && inFront > .25) || d < 3.2) batBack(s);
  }
  for (const S of sleds) {
    if (S.crash || S.gone) continue;
    for (const r of S.riders) { if (!r.alive) continue; r.g.getWorldPosition(wp); v3.subVectors(wp, o); const d = v3.length(); if (d < 4.2 && v3.normalize().dot(fwdV) > .3) { killRider(S, r); } }
  }
}
function batBack(s) {
  if (s.ring) { scene.remove(s.ring); s.ring = null; }
  s.friendly = true; s.life = 5; s.tt = 0;
  // fly back at the rats: the one who threw it if it is still riding, else the closest sled
  let tgt = s.owner && !s.owner.crash && !s.owner.gone && !s.owner.dead ? s.owner : null;
  if (!tgt) {
    let bd = 1e9; for (const S of sleds) { if (S.crash || S.gone) continue; const d = Math.hypot(S.g.position.x - P.x, S.g.position.z - P.z); if (d < bd) { bd = d; tgt = S; } }
    for (const f of footRats) { if (f.dead) continue; const d = Math.hypot(f.x - P.x, f.z - P.z); if (d < bd && d < 60) { bd = d; tgt = f; } }
  }
  const from = s.m.position, tt = .9;
  let tx, tz, ty = .9;
  if (tgt && tgt.perch) { tx = tgt.x; tz = tgt.z; ty = tgt.y + 1.2; } // a bomber on a cliff top or beside the road
  else if (tgt) { tx = tgt.g.position.x + (tgt.wx || 0) * tt; tz = tgt.g.position.z + (tgt.wz || 0) * tt; }
  else { camera.getWorldDirection(fwdV); tx = from.x + fwdV.x * 25; tz = from.z + fwdV.z * 25; ty = 0; }
  s.v.set((tx - from.x) / tt, (ty - from.y + .5 * GRAV * tt * tt) / tt, (tz - from.z) / tt);
  s.batTarget = tgt;
  sfx.bat(); score += 50; hint('Batted it back!'); burst(from.clone(), 0xffffff, 10, 5, .8);
  if (!said.batted) clara('Ha! Send it right back to them!', 'batted', 2.6);
}

/* ---------- cranberry bombers: beside the road and on the ravine cliff tops ---------- */
const BOMBER_SPOTS = []; // [s, side, perch] chosen once per page load
{
  for (let s = BOMB_S0 + 12; s < BOMB_S1 - 6; s += rnd(17, 24)) {
    const k = ravAt(s, _rv).k, near = RAVINES.some(([a, b]) => s > a - 14 && s < b + 14);
    if (k > .95) BOMBER_SPOTS.push([s, BOMBER_SPOTS.length % 2 ? 1 : -1, 'rim']);
    else if (!near) BOMBER_SPOTS.push([s, Math.random() < .5 ? -1 : 1, 'side']);
  }
}
const moundGeo = new THREE.IcosahedronGeometry(2.2, 1).scale(1, .42, 1), moundM = M(0xf1f5fd), mounds = [];
function heldBomb(body) { return body.children.find(o => o.geometry === G.bomb) || null; }
function spawnBombers() {
  for (const [s, side, perch] of BOMBER_SPOTS) {
    ravAt(s, _rv);
    const d = perch === 'rim' ? side * (_rv.hw + 4.2) : side * 24.5, y = perch === 'rim' ? groundSD(s, d) : .75;
    const R = buildBomber(BOMBER), g = R.g, body = R.body, sc = BOMBER.s; g.userData.dead = { eyes: R.eyes, xs: R.xs, tongue: R.tongue, body }; // the bomber (tuning/foes.js)
    pathPos(s, d, tmpP); g.position.set(tmpP.x, y, tmpP.z); scene.add(g);
    if (perch === 'side') { const m = mesh(moundGeo, moundM, tmpP.x, .1, tmpP.z); mounds.push(m); }
    // a little pile of spare bombs beside it: shoot it and the whole lot goes up
    const pile = new THREE.Group(); pathPos(s - 1.6, d - side * .2, tmpP); pile.position.set(tmpP.x, y, tmpP.z); scene.add(pile);
    [[0, .3, 0], [.5, .3, .2], [.25, .72, .1]].forEach(([x, py, z]) => mesh(G.bomb, cranM, x, py, z, pile));
    const hb = R.cherry;
    footRats.push({ g, body, x: g.position.x, y, z: g.position.z, s, d, side, perch, sc, hp: BOMBER.hp, dead: 0, role: 'bomber', shoot: rnd(.8, 1.8), ph: Math.random() * 6, pile, hb, hbY: hb ? hb.position.y : 0, on: false });
  }
}
function killFoot(f) {
  if (f.dead) return; f.dead = true; sfx.squeak(); score += BOMBER.pts; kills++;
  if (f.hb && f.hb.visible) { f.hb.visible = false; blowUp(new THREE.Vector3(f.x, f.y + 1, f.z), BOMB.radius, 0, 0, 0xd4213a, true); } // the bomb it was carrying goes off burst(new THREE.Vector3(f.x, f.y + 1, f.z), 0xffffff, 8, 5, .9);
  // a bomber on a cliff top topples over the edge into the ravine
  pathPos(f.s, 0, tmpP); const nx = -tmpP.tz * f.side, nz = tmpP.tx * f.side, push = f.perch === 'rim' ? -3.5 : 0;
  ratDeath(f.g, nx * push, nz * push, f.perch === 'rim' ? (x, z) => groundAt(x, z, f.s) : null);
  if (Math.random() < .35) dropPlum(f.x, f.z, 0);
  KIT.drop({ x: f.perch === 'rim' ? tmpP.x - nx * 6 : f.x, y: 0, z: f.perch === 'rim' ? tmpP.z - nz * 6 : f.z });
}
function pileBoom(f) { if (!f.pile.visible) return; f.pile.visible = false; blowUp(f.pile.position.clone().setY(f.pile.position.y + .6), 4, 0, 0, 0xd4213a, true); sfx.splat(); hint('Their bombs went up!'); }

/* ---------- the mission's hooks into the engine ---------- */
// every shootable thing, in the engine's terms: riders win over the sled they sit on; the sabre only cuts rats
LEVEL.targets = () => targets().map(t => ({ x: t.p.x, y: t.p.y, z: t.p.z, r: t.r, pri: t.board ? 0 : 1.2, noMelee: !t.cut, noAssist: !!t.board,
  hit: (n, at, info) => { const k = info && info.kind === 'blast' ? Math.max(1, Math.round(n / 2)) : 1; for (let i = 0; i < k; i++) t.hit(at); } }));
// the musket holds fire while Clara is in the line of fire
LEVEL.canFire = dir => { if (claraHit(camera.position, dir) >= 0) { if (time > blockedT) { blockedT = time + .6; sfx.click(); hint('Clara is in the way'); } return false; } };
LEVEL.world = { ground: () => 0, hit: (o, d, maxT = 300) => { let t = maxT; if (d.y < 0) t = Math.min(t, -o.y / d.y); const c = claraHit(o, d); if (c >= 0 && c < t) t = c; return t; } };
LEVEL.onSwing = k => { if (k > .15 && k < .75) sabreCheck(); };
Object.assign(LEVEL.kit, {
  spots: () => [{ x: sleigh.x, y: 2, z: sleigh.z }],
  follow: (it, dt) => { const k = Math.min(1, dt * 2.5); it.x += (P.vx || 0) * dt + (P.x - it.x) * k; it.z += (P.vz || 0) * dt + (P.z - it.z) * k; }
});
NUT.on('hud', () => { $('claraI').style.width = Math.max(0, sleigh.hp) + '%'; });
let spawnT = 0, plumGift = 0;
LEVEL.reset = (cpd) => {
  sleds.forEach(S => scene.remove(S.g)); sleds.length = 0; war = null; bossBar(null);
  shots.forEach(s => { scene.remove(s.m); if (s.ring) scene.remove(s.ring); }); shots.length = 0;
  footRats.forEach(f => { scene.remove(f.g); scene.remove(f.pile); }); footRats.length = 0; mounds.forEach(m => scene.remove(m)); mounds.length = 0;
  flashes.forEach(f => scene.remove(f.m)); flashes.length = 0;
  corpses.forEach(c => scene.remove(c.g)); corpses.length = 0;
  for (const k in said) delete said[k];
  sleigh.s = cpd ? cpd.s : 12; sleigh.d = 0; sleigh.speed = 0; sleigh.hp = cpd ? Math.max(60, cpd.sleighHp) : 100;
  phase = cpd ? 'ravine' : 'ride1'; spawnBombers();
  pathPos(sleigh.s - 4, 5, tmpP);
  Object.assign(P, { x: tmpP.x, z: tmpP.z, y: 0, vx: 0, vz: 0, vy: 0, s: sleigh.s - 4, d: 5, rock: 0, kick: 0, shake: 0, autoSide: 1, farT: 0, manual: false, idleT: 0, holdS: undefined, bumpT: 0, ground: true, roadA: undefined, fs: 0, ra: 0, dip: 0, dipV: 0, bob: 0 });
  P.heading = yawAlong(tmpP.tx, tmpP.tz); P.yaw = P.heading + Math.PI; P.pitch = -.05;
  wrecked = cpd ? cpd.wrecked : 0; spawnT = cpd ? 3 : 7; plumGift = 0; blizzard = 0;
  if (cpd) { banner('Back at the ravines', 'Shoot the bombers or bat their bombs back'); setTimeout(() => state === 'play' && clara('Rats on the cliffs again! Keep their bombs off us!'), 900); }
  else { banner('The Snow Forest', 'Escort Clara\'s sleigh to the river crossing', 3.2); setTimeout(() => state === 'play' && clara("Stay close, soldier. The river is past this forest."), 1200); }
  sfx.drum(); updHud();
};
LEVEL.endText = (won, why) => {
  const mins = Math.floor(time / 60), secs = String(Math.floor(time % 60)).padStart(2, '0');
  if (won) score += Math.round(sleigh.hp) * 20 + Math.round(P.hp) * 10;
  return won ? { title: 'Across the River!', text: `Clara made it across with ${Math.round(sleigh.hp)}% of her sleigh left. You wrecked ${wrecked} sleds in ${mins}:${secs}.` }
    : why === 'sleigh' ? { title: 'The Sleigh Is Wrecked', text: `The rats broke Clara's sleigh apart. You wrecked ${wrecked} sleds.` }
    : why === 'lost' ? { title: 'Lost in the Snow', text: `You fell too far from Clara and lost her in the snow. You wrecked ${wrecked} sleds.` }
    : { title: 'Unhorsed', text: `The rats knocked you off your rocking horse. You wrecked ${wrecked} sleds.` };
};
LEVEL.menuCam = t => { // slow orbit around the waiting sleigh
  t *= .12; pathPos(14, 0, tmpP); sleighG.position.set(tmpP.x, 0, tmpP.z); sleighG.rotation.y = yawAlong(tmpP.tx, tmpP.tz);
  camera.position.set(tmpP.x + Math.sin(t) * 13, 5 + Math.sin(t * 2) * 1, tmpP.z + Math.cos(t) * 13); camera.lookAt(tmpP.x, 2.2, tmpP.z);
};
LEVEL.debug = () => ({ sleigh, sleds, footRats, shots, spawnSled, wreck, killRider, batBack, lob, BOMB_S0, BOMB_S1, RAVINES, WAR_S, END_S, HOLD_S, get phase() { return phase; }, get war() { return war; }, get wrecked() { return wrecked; } });


/* ---------- director: what happens where along the road ---------- */
function director(dt) {
  const prog = sleigh.s / END_S;
  if (phase === 'ride1' && sleigh.s >= BOMB_S0) {
    phase = 'ravine'; SAVE.checkpoint({ s: sleigh.s, sleighHp: sleigh.hp, wrecked }, false);
    banner('Bombers!', 'Checkpoint: shoot them or bat their bombs back'); clara('Rats up ahead with bombs! Watch the cliffs!'); sfx.drum();
  }
  if (phase === 'ravine' && sleigh.s >= BOMB_S1) {
    phase = 'ride2'; banner('Through the ravines', 'Keep the sleds off Clara'); clara('We made it through! Hyah!'); blizzard = .3;
  }
  if (phase === 'ride2' && sleigh.s >= WAR_S) {
    phase = 'war'; spawnSled('war', 'ahead'); banner('Gingerbread war sled!', 'Wreck it before the bridge'); clara('What is that thing?!'); sfx.drum(); spawnT = 8;
  }
  if (phase === 'war' && !war) phase = 'final';
  if (phase === 'ride2') blizzard = Math.min(1, blizzard + dt * .01);
  if ((phase === 'war' || phase === 'final') && sleigh.s > HOLD_S - 40) { clara('The bridge! We are almost there!', 'bridge'); blizzard = Math.max(.2, blizzard - dt * .2); }
  // sleds
  const active = sleds.filter(S => !S.crash && !S.gone && !S.peel && S.kind !== 'war').length;
  const cfg = phase === 'ride1' ? { cap: prog < .08 ? 1 : 2, every: 5, ram: 0 }
    : phase === 'ravine' ? { cap: 1, every: 7, ram: .15 }
    : phase === 'ride2' ? { cap: 3, every: 3.6, ram: .3 }
    : phase === 'war' ? { cap: 1, every: 7, ram: .2 } : { cap: 0 };
  spawnT -= dt;
  if (cfg.cap && spawnT <= 0 && active < cfg.cap) {
    const kind = Math.random() < cfg.ram ? 'ram' : 'raider';
    const from = kind === 'ram' || phase === 'ravine' ? 'behind' : Math.random() < .5 ? 'behind' : 'side';
    spawnSled(kind, from); spawnT = cfg.every * rnd(.8, 1.2);
    if (kind === 'ram') { clara("That one's carrying a peppermint charge! Stop it!", 'ram'); hint('Ram sled coming from behind'); }
    else if (from === 'behind') clara('Behind us! Sleds!', 'behind');
    else clara("They're coming through the trees!", 'side');
  }
  // Clara tosses you a sugar plum when you're hurt
  plumGift -= dt;
  if (P.hp < 40 && plumGift <= 0) { plumGift = 22; pathPos(P.s + 7, P.d, tmpP); dropPlum(tmpP.x, tmpP.z, 0); clara('Catch!', null, 1.6); }
}

/* ---------- main loop ---------- */
LEVEL.preUpdate = dt => {
  director(dt);

  // ----- Clara's sleigh -----
  let want = 12.5;
  if (P.s < sleigh.s - 30) want = 8.5;
  let stopAt = null;
  if (phase === 'war') stopAt = HOLD_S;
  if (stopAt !== null) { const gap = stopAt - sleigh.s; want = Math.min(want, Math.max(0, gap * .9)); }
  sleigh.speed += clamp(want - sleigh.speed, -10 * dt, 4 * dt);
  sleigh.s += sleigh.speed * dt;
  pathPos(sleigh.s, sleigh.d, tmpP);
  sleigh.x = tmpP.x; sleigh.z = tmpP.z; sleigh.wx = tmpP.tx * sleigh.speed; sleigh.wz = tmpP.tz * sleigh.speed;
  sleighG.position.set(sleigh.x, 0, sleigh.z); sleighG.rotation.y = yawAlong(tmpP.tx, tmpP.tz);
  const run = time * sleigh.speed * .9;
  reindeerLegs.forEach((l, i) => l.rotation.x = Math.sin(run + (i % 2 ? Math.PI : 0) + (i > 1 ? Math.PI / 2 : 0)) * .6 * Math.min(1, sleigh.speed / 4));
  sleighBody.emissive.setHex(sleigh.hitT > 0 ? 0x880000 : 0x000000); sleigh.hitT -= dt;
  if (sleigh.speed > 2 && (bellT -= dt) <= 0) { bellT = .55; sfx.bells(); }
  if (sleigh.s >= END_S) endGame(true);

};
const rf = {}, wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));
LEVEL.move = dt => {
  // ----- your rocking horse -----
  // the road's direction where you are: the view turns with the bends, as it would riding along beside the sleigh
  pathPos(P.s, 0, rf); const roadA = Math.atan2(rf.tx, rf.tz);
  if (P.roadA === undefined) P.roadA = roadA;
  const da = wrapA(roadA - P.roadA) * Math.min(1, dt * 8); P.roadA += da; P.yaw += da; // eased, so it never twitches
  let mf = 0, ms = 0;
  if (keys.KeyW || keys.ArrowUp) mf += 1; if (keys.KeyS || keys.ArrowDown) mf -= 1;
  if (keys.KeyD || keys.ArrowRight) ms += 1; if (keys.KeyA || keys.ArrowLeft) ms -= 1;
  if (joy.id !== null) { mf -= joy.y; ms += joy.x; }
  const ml = Math.hypot(mf, ms); if (ml > 1) { mf /= ml; ms /= ml; }
  const lane = laneAt(P.s);
  let dvx, dvz;
  if (ml > .05) {
    // steering is relative to the sleigh: hold sideways and you keep pace beside her
    const gallop = keys.ShiftLeft || keys.ShiftRight || (joy.id !== null && Math.hypot(joy.x, joy.y) > .95);
    const sp = gallop ? 16 : 12, sy = Math.sin(P.yaw), cy = Math.cos(P.yaw);
    dvx = sleigh.wx + (-sy * mf + cy * ms) * sp; dvz = sleigh.wz + (-cy * mf - sy * ms) * sp;
    P.manual = true; P.idleT = 0; P.holdS = undefined;
  } else {
    if (P.manual || P.holdS === undefined) { P.manual = false; P.idleT = 0; P.autoSide = Math.sign(P.d - sleigh.d) || 1; P.holdS = P.s - sleigh.s; P.holdD = P.d - sleigh.d; }
    P.idleT += dt;
    if (P.idleT > 1.75) { // after a short rest, ease gently back to a spot beside Clara
      if (war && !war.crash && sleigh.speed < 6) P.autoSide = Math.sign(war.d - sleigh.d) || 1; // swing round to face the war sled
      const e = Math.min(1, dt * .9 * Math.min(1, (P.idleT - 1.75) / 1.2));
      P.holdS += (-2.5 - P.holdS) * e; P.holdD += (P.autoSide * 5.2 - P.holdD) * e;
    }
    // hands off: the horse holds its place beside the moving sleigh
    pathPos(sleigh.s + P.holdS, clamp(sleigh.d + P.holdD, -lane + .5, lane - .5), tmpP);
    dvx = sleigh.wx + (tmpP.x - P.x) * 2; dvz = sleigh.wz + (tmpP.z - P.z) * 2;
    const l = Math.hypot(dvx - sleigh.wx, dvz - sleigh.wz); if (l > 12) { dvx = sleigh.wx + (dvx - sleigh.wx) * 12 / l; dvz = sleigh.wz + (dvz - sleigh.wz) * 12 / l; }
  }
  const k = Math.min(1, dt * (P.ground ? 2.8 : .8));
  P.vx += (dvx - P.vx) * k; P.vz += (dvz - P.vz) * k;
  { // ease to a stop as you near the edge, instead of thumping into it
    const sd = Math.sign(P.d) || 1, nx = -rf.tz * sd, nz = rf.tx * sd, out = P.vx * nx + P.vz * nz, room = Math.max(0, lane - Math.abs(P.d)) * 5;
    if (out > room) { P.vx -= (out - room) * nx; P.vz -= (out - room) * nz; }
  }
  P.x += P.vx * dt; P.z += P.vz * dt;
  locate(P.x, P.z, P.s, tmpP); P.s = clamp(tmpP.s, 1, RL - 1); P.d = tmpP.d;
  // the road edge, the cliffs and the river bank are soft walls: they stop the sideways push but not your ride along the road
  const lim = laneAt(P.s);
  if (Math.abs(P.d) > lim) {
    const sd = Math.sign(P.d), ex = P.d - sd * lim; pathPos(P.s, 0, tmpP); P.x += tmpP.tz * ex; P.z -= tmpP.tx * ex; P.d = sd * lim; // straight back out, sideways only
    const nx = -tmpP.tz * sd, nz = tmpP.tx * sd, out = P.vx * nx + P.vz * nz; if (out > 0) { P.vx -= out * nx; P.vz -= out * nz; }
  }
  // Clara's sleigh and her reindeer are solid: slide round them instead of jumping clear
  {
    const fx = Math.sin(sleighG.rotation.y), fz = Math.cos(sleighG.rotation.y), rx = P.x - sleigh.x, rz = P.z - sleigh.z;
    const t = clamp(rx * fx + rz * fz, -2.2, 6.2), cx = sleigh.x + fx * t, cz = sleigh.z + fz * t, dx = P.x - cx, dz = P.z - cz, d = Math.hypot(dx, dz), R = 2.6;
    if (d < R && d > .01) { const nx = dx / d, nz = dz / d; P.x = cx + nx * R; P.z = cz + nz * R; const rv = (P.vx - sleigh.wx) * nx + (P.vz - sleigh.wz) * nz; if (rv < 0) { P.vx -= rv * nx; P.vz -= rv * nz; } }
  }
  P.vy -= 24 * dt; P.y += P.vy * dt;
  if (P.y <= 0) { if (!P.ground && P.vy < -6) P.dipV = P.vy * .6; P.y = 0; P.vy = 0; P.ground = true; }
  const spd = Math.hypot(P.vx, P.vz);
  P.fs += (spd - P.fs) * Math.min(1, dt * 2); // smoothed speed: the rocking and the field of view follow this, not every little shove
  camera.fov += (clamp(74 + (P.fs - 12) * .5, 74, 82) * (1 - .3 * ARMS.aimK) - camera.fov) * Math.min(1, dt * 2); camera.updateProjectionMatrix(); // narrower down the sights
  // the horse faces along the road and leans a little the way you steer, rather than swinging round to every sideways step
  if (spd > 1.2) {
    const fwd = P.vx * rf.tx + P.vz * rf.tz, lean = fwd > 6 ? .4 : fwd > 1 ? .4 + (6 - fwd) / 5 * 2.7 : Math.PI;
    const want = roadA + clamp(wrapA(Math.atan2(P.vx, P.vz) - roadA), -lean, lean);
    P.heading += wrapA(want - P.heading) * Math.min(1, dt * 3);
  }
  // a smooth rock on the runners: slower and gentler than before, easing in and out with your speed
  P.rock += dt * (3 + P.fs * .3);
  P.ra += (Math.min(1, P.fs / 9) * (P.ground ? 1 : .4) - P.ra) * Math.min(1, dt * 3);
  const th = Math.sin(P.rock) * .085 * P.ra;
  horse.position.set(P.x, P.y, P.z); horse.rotation.y = P.heading;
  horseRock.rotation.x = th; horseRock.position.y = 5 * (1 - Math.cos(th));
  // too far from Clara?
  const gapC = Math.hypot(P.x - sleigh.x, P.z - sleigh.z);
  if (gapC > 62) { P.farT += dt; $('warn').style.opacity = 1; $('warn').textContent = `Get back to Clara! ${Math.max(0, Math.ceil(8 - P.farT))}`; if (P.farT > 8) { endGame(false, 'lost'); return 0; } }
  else { P.farT = 0; $('warn').style.opacity = 0; }

  // ----- camera: you sit in the saddle and sway with the horse, but the view barely tips so your aim holds steady -----
  P.shake = Math.max(0, P.shake - dt);
  const sh = P.shake * .6, nx = Math.sin(time * 53) * Math.cos(time * 31), ny = Math.sin(time * 41 + 1) * Math.cos(time * 23);
  const sw = th * .6, ey = SEAT_EYE * Math.cos(sw) + .2 * Math.sin(sw), ez = SEAT_EYE * Math.sin(sw) - .2 * Math.cos(sw); // the seat point, rocked
  P.dipV += (-196 * P.dip - 28 * P.dipV) * dt; P.dip += P.dipV * dt; const dip = P.dip; // a soft landing after a hop: the saddle gives a little
  const hs = Math.sin(P.heading), hc = Math.cos(P.heading);
  camera.position.set(P.x + hs * ez + nx * sh * .3, P.y + ey + horseRock.position.y + dip, P.z + hc * ez + ny * sh * .3);
  camera.rotation.set(P.pitch + P.kick * .035 - th * .15 + ny * sh * .05, P.yaw, 0);
  P.bob = P.rock * 2; // the gun in your hands bobs in time with the horse
  return P.ra;
};
LEVEL.update = (dt, moving) => {
  // red X on the crosshair while Clara is in the line of fire
  camera.getWorldDirection(dirV); $('cross').classList.toggle('no', claraHit(camera.position, dirV) >= 0 && claraHit(camera.position, dirV) < 140);

  // ----- sleds -----
  for (let i = sleds.length - 1; i >= 0; i--) {
    const S = sleds[i]; S.life += dt;
    if (S.crash) {
      S.crash += dt; S.vs = Math.max(0, S.vs - dt * 14); S.vd *= .9;
      S.s += S.vs * dt; S.d += S.vd * dt; placeSled(S, dt);
      S.g.rotation.y += S.spin * dt * Math.max(0, 1 - S.crash * .35); S.tilt.rotation.z = Math.min(1.2, S.crash * .9) * Math.sign(S.spin);
      if (S.crash > 2 && S.s < sleigh.s - 70 || S.crash > 25) { scene.remove(S.g); sleds.splice(i, 1); }
      continue;
    }
    if ((S.slotT -= dt) <= 0) reslot(S);
    let tS = sleigh.s + S.relS, tD = S.laneD;
    if (S.kind === 'ram') { tS = sleigh.s - .5; tD = sleigh.d + S.side * 2.4; }
    let wantV = sleigh.speed + clamp((tS - S.s) * .8, -9, S.kind === 'ram' ? 14 : 10);
    wantV = clamp(wantV, S.peel ? 3 : Math.min(5, sleigh.speed * .5), S.kind === 'ram' ? 28 : 24);
    S.vs += clamp(wantV - S.vs, -12 * dt, 10 * dt);
    const lim = Math.min(26, laneAt(S.s, S.W / 2 - .8, false)); tD = clamp(tD, -lim + 1, lim - 1);
    S.vd += clamp((tD - S.d) * 1.1 - S.vd, -6 * dt, 6 * dt);
    // keep clear of the sleigh and of each other
    if (S.kind !== 'ram') {
      const ds = S.s - sleigh.s, dd = S.d - sleigh.d;
      if (Math.abs(ds) < 6 && Math.abs(dd) < 5) S.vd += Math.sign(dd || S.side) * 14 * dt;
      for (const O of sleds) { if (O === S || O.crash) continue; const a = S.s - O.s, b = S.d - O.d; if (Math.abs(a) < 5 && Math.abs(b) < 3.4) S.vd += Math.sign(b || 1) * 10 * dt; }
    }
    S.s += S.vs * dt; S.d += S.vd * dt; { const l2 = Math.min(26, laneAt(S.s, S.W / 2 - .8, false)); if (Math.abs(S.d) > l2) { S.d = Math.sign(S.d) * l2; S.vd = 0; } }
    placeSled(S, dt);
    S.tilt.rotation.z = -clamp(S.vd * .05, -.25, .25);
    S.tilt.position.y = Math.abs(Math.sin(S.life * 9)) * .06;
    S.flame.scale.set(1, 1, 1); S.flame.scale.y = rnd(.7, 1.3);
    if (S.fuse) S.fuse.visible = Math.sin(time * 30) > 0;
    // bump into you
    const bx = P.x - S.g.position.x, bz = P.z - S.g.position.z, bd = Math.hypot(bx, bz);
    const bR = S.W * .5 + 1.6;
    if (bd < bR && bd > .01 && P.y < 1.5) {
      const nx = bx / bd, nz = bz / bd; P.x = S.g.position.x + nx * bR; P.z = S.g.position.z + nz * bR;
      const rv = (P.vx - (S.wx || 0)) * nx + (P.vz - (S.wz || 0)) * nz; if (rv < 0) { P.vx -= rv * nx; P.vz -= rv * nz; }
      if ((P.bumpT || 0) < time) { P.bumpT = time + 1; P.vx += nx * 6; P.vz += nz * 6; P.shake = Math.max(P.shake, .15); hurtPlayer(4); }
    }
    // ram sleds blow up on Clara
    if (S.kind === 'ram' && Math.hypot(S.g.position.x - sleigh.x, S.g.position.z - sleigh.z) < 3.3) {
      const p = S.g.position.clone().setY(1.2); wreck(S); wrecked--; blowUp(p, 6, 12, 15, 0xff3a50); clara('Ow! The charge hit us!', null, 2);
    }
    // gone off the road behind / peeled away
    if (S.s < sleigh.s - 110 || (S.peel && S.s < sleigh.s - 55)) { scene.remove(S.g); sleds.splice(i, 1); continue; }
    // riders face their targets and shoot
    for (const r of S.riders) {
      if (!r.alive) continue;
      r.ph += dt * 6; r.body.position.y = Math.abs(Math.sin(r.ph)) * .08;
      if (r.role === 'driver' || r.role === 'ram') continue;
      r.g.getWorldPosition(wp);
      const T = r.tgt || (r.tgt = targetOf(S));
      const want = Math.atan2(T.x - wp.x, T.z - wp.z) - S.g.rotation.y;
      r.g.rotation.y += Math.atan2(Math.sin(want - r.g.rotation.y), Math.cos(want - r.g.rotation.y)) * Math.min(1, dt * 8);
      if (r.T) { // a musket mouse: aim (red glint), then its carbine; now and then it lobs a cranberry bomb instead
        const dist = Math.hypot(T.x - wp.x, T.z - wp.z);
        shooterTick(r, dt, () => S.life > 1.5 && dist < r.T.shot.range, rr => {
          if (dist > 6 && Math.random() < (S.kind === 'war' ? .35 : .4)) lob(wp.clone().setY(wp.y + 1.3 * r.sc), T, 'bomb', false, S); else fireBullet(muzzleOf(rr), T, rr.T.shot);
          r.tgt = targetOf(S);
        });
        continue;
      }
      if ((r.shoot -= dt) <= 0 && S.life > 1.5) {
        const dist = Math.hypot(T.x - wp.x, T.z - wp.z);
        const from = wp.clone().setY(wp.y + 1.3 * r.sc);
        if (dist < 48) {
          const bombChance = r.role === 'bomber' ? 1 : S.kind === 'war' ? .35 : .4;
          if (Math.random() < bombChance && dist > 6) { lob(from, T, 'bomb', false, S); r.shoot = r.role === 'bomber' ? BOMB.every * rnd(.85, 1.15) : rnd(3.2, 4.6); }
          else { fireNut(from, T); r.shoot = rnd(2.2, 3.4); }
        } else r.shoot = .5;
        r.tgt = targetOf(S);
      }
    }
    if (S.kind === 'war' && S.cannon && (S.cannonT -= dt) <= 0) {
      S.cannonT = rnd(5, 6.5); wp.set(0, 2.6, 1.8); S.tilt.localToWorld(wp);
      lob(wp.clone(), { x: sleigh.x, z: sleigh.z, vx: sleigh.wx, vz: sleigh.wz }, 'cheese', false, S); sfx.boom((false) ? 1.2 : .7); burst(wp.clone(), 0x888888, 8, 4, 1);
    }
  }
  rampFlash = sleds.some(S => S.kind === 'ram' && !S.crash);

  // ----- cranberry bombers: they wake as Clara comes near and lob bombs down at her and at you -----
  for (const f of footRats) {
    if (f.dead) continue;
    f.ph += dt * 3; f.body.position.y = Math.abs(Math.sin(f.ph)) * .06;
    const rel = f.s - sleigh.s, dP = Math.hypot(P.x - f.x, P.z - f.z);
    const on = (rel > -16 && rel < 58) || dP < 34;
    if (on && !f.on) f.shoot = Math.max(f.shoot, rnd(.8, 1.6));
    f.on = on;
    const T = f.tgt || (f.tgt = dP < 40 && Math.random() < .45 ? { x: P.x, z: P.z, y: P.y + 2.9, vx: P.vx, vz: P.vz, who: 'player' } : { x: sleigh.x, z: sleigh.z, y: 1.6, vx: sleigh.wx, vz: sleigh.wz, who: 'sleigh' });
    const tp = T.who === 'player' ? P : sleigh; T.x = tp.x; T.z = tp.z; T.vx = T.who === 'player' ? P.vx : sleigh.wx; T.vz = T.who === 'player' ? P.vz : sleigh.wz;
    const want = Math.atan2(T.x - f.x, T.z - f.z); f.g.rotation.y += Math.atan2(Math.sin(want - f.g.rotation.y), Math.cos(want - f.g.rotation.y)) * Math.min(1, dt * 6);
    if (!on) { f.body.rotation.x = 0; if (f.hb) f.hb.position.y = f.hbY; continue; }
    f.shoot -= dt;
    const wind = clamp(1 - f.shoot / BOMB.wind, 0, 1); // wind-up: the bomb goes up over its head before the throw
    f.body.rotation.x = -.45 * wind; if (f.hb) f.hb.position.y = f.hbY + .7 * wind;
    if (f.shoot <= 0) {
      const from = new THREE.Vector3(f.x, f.y + 1.9 * f.sc, f.z);
      if (Math.hypot(T.x - f.x, T.z - f.z) < 62) { lob(from, T, 'bomb', false, f); f.shoot = BOMB.every * rnd(.85, 1.15); } else f.shoot = .6;
      f.tgt = null;
    }
  }

  // ----- projectiles -----
  const floorUnder = (s, p) => (phase === 'ravine' ? groundAt(p.x, p.z, (s.gs = s.gs || locate(p.x, p.z, sleigh.s, {}).s)) : 0); // cliff tops catch bombs too
  let incoming = false;
  for (let i = shots.length - 1; i >= 0; i--) {
    const s = shots[i]; if (s.dead) { scene.remove(s.m); if (s.ring) scene.remove(s.ring); shots.splice(i, 1); continue; }
    s.v.y -= s.g * dt; s.m.position.addScaledVector(s.v, dt); s.m.rotation.x += dt * 8; s.m.rotation.y += dt * 5; s.life -= dt; s.tt += dt;
    const p = s.m.position;
    if (s.ring) s.ring.material.opacity = .35 + Math.abs(Math.sin(time * 10)) * .5;
    if (s.kind === 'bomb' && !s.friendly && Math.hypot(p.x - camera.position.x, p.y - camera.position.y, p.z - camera.position.z) < 9) incoming = true;
    let dead = s.life <= 0;
    if (s.kind === 'nut') {
      if (Math.hypot(p.x - P.x, p.y - (P.y + 2.6), p.z - P.z) < s.r + 1.2) { hurtPlayer(s.dmg || 4, 'hp', s.bullet ? 'bullet' : 'nut'); dead = true; }
      else if (Math.hypot(p.x - sleigh.x, p.y - 1.6, p.z - sleigh.z) < s.r + 2.1) { hurtSleigh(1.8); burst(p.clone(), 0xc4183a, 5, 3, .7); dead = true; }
      else if (p.y < 0) dead = true;
      if (dead) { burst(p.clone(), s.bullet ? 0xffc060 : 0x7a4a22, 5, 3, .7); }
    } else if (s.friendly) {
      // batted back: hits the first sled it reaches
      let hitS = null;
      for (const S of sleds) if (!S.crash && !S.gone && Math.hypot(S.g.position.x - p.x, S.g.position.z - p.z) < S.Lg * .55 + 1 && p.y < 4) { hitS = S; break; }
      if (!hitS) for (const f of footRats) if (!f.dead && Math.hypot(f.x - p.x, f.y + 1 - p.y, f.z - p.z) < 1.9) { hitS = f; break; }
      if (hitS || p.y <= .2 + floorUnder(s, p)) { blowUp(p.clone(), 4.6, 0, 0, 0xd4213a, true); sfx.splat(); if (hitS) hint('Right back at them!'); dead = true; }
    } else if (p.y <= .2 + floorUnder(s, p)) {
      if (s.kind === 'cheese') blowUp(p.clone(), 3.6, 10, 5, 0xf2c230); else { blowUp(p.clone(), BOMB.radius, BOMB.dmg, 6, 0xd4213a); sfx.splat(); }
      dead = true;
    }
    if (dead) { scene.remove(s.m); if (s.ring) scene.remove(s.ring); shots.splice(i, 1); }
  }
  $('swingP').style.opacity = incoming ? 1 : 0;

  updateCorpses(dt);

  // ----- hud -----
  $('progI').style.width = clamp(sleigh.s / END_S, 0, 1) * 100 + '%';
  const left = Math.max(0, Math.round(END_S - sleigh.s));
  const ob = phase === 'ravine' ? `Get Clara past the bombers: ${footRats.filter(f => !f.dead && f.s > sleigh.s - 20).length} left`
    : phase === 'war' ? (sleigh.s > HOLD_S - 3 ? 'Clara is stuck at the bridge: wreck the war sled!' : 'Wreck the gingerbread war sled')
    : `Escort Clara to the river crossing: ${left} m`;
  if (ob !== $('objT').textContent) setObjective(ob);
  drawRadar();
};

/* ---------- radar ---------- */
const rc = $('radar').getContext('2d');
function drawRadar() {
  const W = 112, c = W / 2, R = 70, k = (c - 6) / R;
  rc.clearRect(0, 0, W, W);
  const sy = Math.sin(P.yaw), cy = Math.cos(P.yaw);
  const map = (x, z) => { const dx = x - P.x, dz = z - P.z; const rx = dx * cy - dz * sy, fy = -dx * sy - dz * cy; let X = rx * k, Y = -fy * k; const l = Math.hypot(X, Y), m = c - 7; if (l > m) { X *= m / l; Y *= m / l; } return [c + X, c + Y]; };
  rc.strokeStyle = 'rgba(220,230,255,.35)'; rc.lineWidth = 5; rc.beginPath();
  for (let s = Math.max(0, P.s - 90); s < Math.min(RL, P.s + 110); s += 5) { const [x, y] = map(PX[Math.floor(s)], PZ[Math.floor(s)]); s === Math.max(0, P.s - 90) ? rc.moveTo(x, y) : rc.lineTo(x, y); }
  rc.stroke();
  const dot = (x, z, col, r) => { const [X, Y] = map(x, z); rc.fillStyle = col; rc.beginPath(); rc.arc(X, Y, r, 0, 7); rc.fill(); };
  for (const S of sleds) if (!S.crash) dot(S.g.position.x, S.g.position.z, S.kind === 'ram' ? (Math.sin(time * 14) > 0 ? '#fff' : '#ff3050') : S.kind === 'war' ? '#ff9a40' : '#ff4a5a', S.kind === 'war' ? 6 : 4);
  for (const f of footRats) if (!f.dead) dot(f.x, f.z, '#ff4a5a', 3.5);
  for (const s of shots) if (s.kind !== 'nut' && !s.friendly) dot(s.m.position.x, s.m.position.z, '#ffb0c0', 2.5);
  dot(sleigh.x, sleigh.z, '#ffd27a', 5.5);
  rc.fillStyle = '#fff'; rc.beginPath(); rc.moveTo(c, c - 7); rc.lineTo(c - 5, c + 5); rc.lineTo(c + 5, c + 5); rc.fill();
}

LEVEL.always = (dt) => {
  for (let i = flashes.length - 1; i >= 0; i--) { const f = flashes[i]; f.t += dt; f.m.scale.setScalar(f.r * Math.min(1, f.t * 6)); f.m.material.opacity = Math.max(0, .8 - f.t * 2.2); if (f.t > .4) { scene.remove(f.m); flashes.splice(i, 1); } }
  // snow follows the camera
  const wind = 3 + blizzard * 14, fall = 3 + blizzard * 3, cx = camera.position.x, cz = camera.position.z;
  for (let i = 0; i < SNOW; i++) {
    let x = snowPos[i * 3] - wind * dt * .6, y = snowPos[i * 3 + 1] - fall * dt, z = snowPos[i * 3 + 2] + wind * dt * .2;
    if (y < 0) y += 30; if (x < -40) x += 80; if (x > 40) x -= 80; if (z > 40) z -= 80; if (z < -40) z += 80;
    snowPos[i * 3] = x; snowPos[i * 3 + 1] = y; snowPos[i * 3 + 2] = z;
  }
  snowGeo.attributes.position.needsUpdate = true;
  snow.position.set(cx, 0, cz);
  snow.material.size = .16 + blizzard * .08;
  scene.fog.far = 190 - blizzard * 95; scene.fog.near = 40 - blizzard * 25;
  if (subT > 0 && (subT -= dt) <= 0) $('sub').style.opacity = 0;
  _beam.material.opacity = .7 + Math.sin(performance.now() / 600) * .2;
};
