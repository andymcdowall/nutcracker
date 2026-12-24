/* The Snow Forest: the clearing, the torches, the snow fairies, the rats in the dark and the portal the angels are opening.
   Runs on the shared engine (engine/*.js); settings and text are in data.js. */

/* ---------- basics ---------- */
const LANES = [-Math.PI / 2, -Math.PI / 2 + 1.05, -Math.PI / 2 - 1.05], LANEW = .2;
const angDiff = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
const BOUND = 6.6, LOGR = 7.7, TORCHR = 5.2, FR = 11, GLOW_T = 9, FAIRY_RECHARGE = 16, PORTAL_Z = 10.8;
let seed = 7331;
const srnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };


const NIGHT = new THREE.Color(0x03050b), DAWNC = new THREE.Color(0x5a2f78); // the portal's glow at midnight


/* ---------- lights ---------- */
const hemi = new THREE.HemisphereLight(0x5a6cb0, 0x0a0c16, .26); scene.add(hemi);
const moonL = new THREE.DirectionalLight(0x9fb4ff, .14); moonL.position.set(-40, 60, -80); scene.add(moonL);

/* ---------- ground, sky ---------- */
const snowTex = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#dfe7f4'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { g.fillStyle = 'hsla(220,35%,80%,.35)'; g.beginPath(); g.ellipse(rnd(0, w), rnd(0, h), rnd(6, 22), rnd(3, 8), rnd(0, 3), 0, 7); g.fill(); }
  for (let i = 0; i < 1400; i++) { g.fillStyle = `hsla(215,40%,${rnd(78, 100)}%,.55)`; g.fillRect(rnd(0, w), rnd(0, h), rnd(1, 3), rnd(1, 3)); }
}, [40, 40]);
const ground = mesh(new THREE.PlaneGeometry(240, 240), new THREE.MeshStandardMaterial({ map: snowTex, roughness: 1 }));
ground.rotation.x = -Math.PI / 2;
const trampled = mesh(new THREE.CircleGeometry(8.4, 36), new THREE.MeshStandardMaterial({ color: 0xb9c4da, roughness: 1, transparent: true, opacity: .55, depthWrite: false }), 0, .012, 0);
trampled.rotation.x = -Math.PI / 2;

const moon = mesh(new THREE.CircleGeometry(7, 24), B(0xdfe6ff, { fog: false }), -70, 70, -150); moon.lookAt(0, 0, 0);
const moonGlow = glowSprite(0x6f86d8, 70, .45); moonGlow.position.copy(moon.position); scene.add(moonGlow);
{
  const n = 320, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, e = rnd(.25, 1.45), r = 200; pos.set([Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xcfdcff, size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: .8 })));
}
// falling snow around the player
const flakeN = 700, flakePos = new Float32Array(flakeN * 3), flakeV = new Float32Array(flakeN);
for (let i = 0; i < flakeN; i++) { flakePos.set([rnd(-30, 30), rnd(0, 22), rnd(-30, 30)], i * 3); flakeV[i] = rnd(.8, 1.8); }
const flakeGeo = new THREE.BufferGeometry(); flakeGeo.setAttribute('position', new THREE.BufferAttribute(flakePos, 3));
const flakes = new THREE.Points(flakeGeo, new THREE.PointsMaterial({ color: 0xeef4ff, size: .09, transparent: true, opacity: .85, depthWrite: false }));
flakes.frustumCulled = false; scene.add(flakes);

/* ---------- forest ---------- */
const trees = [], CELL = 8, tgrid = new Map();
const gk = (ix, iz) => (ix + 200) * 1000 + iz + 200;
for (let tries = 0; trees.length < 250 && tries < 6000; tries++) {
  const a = srnd() * 6.283, r = 12 + Math.pow(srnd(), .85) * 62, s = .8 + srnd() * .9;
  const x = Math.cos(a) * r, z = Math.sin(a) * r;
  if (Math.abs(x) < 4 && z > 8 && z < 15) continue; // the gate
  if (r < 32 && LANES.some(l => angDiff(a, l) < .24)) continue; // keep the lanes clear
  if (trees.some(t => Math.hypot(t.x - x, t.z - z) < (t.s + s) * 1.55)) continue;
  const t = { x, z, s, r: .5 * s }; trees.push(t);
  const k = gk(Math.floor(x / CELL), Math.floor(z / CELL)); if (!tgrid.has(k)) tgrid.set(k, []); tgrid.get(k).push(t);
}
{
  const N = trees.length, cone = new THREE.ConeGeometry(1, 1, 7), cyl = new THREE.CylinderGeometry(1, 1, 1, 6);
  const iTrunk = new THREE.InstancedMesh(cyl, L(0x2a1a12), N), iFol = new THREE.InstancedMesh(cone, L(0x10301f), N * 3), iCap = new THREE.InstancedMesh(cone, L(0xe6edf8), N * 3);
  const dm = new THREE.Object3D(), CS = .45;
  trees.forEach((t, i) => {
    const s = t.s; dm.rotation.set(0, srnd() * 6, 0);
    dm.position.set(t.x, .9 * s, t.z); dm.scale.set(.3 * s, 1.8 * s, .3 * s); dm.updateMatrix(); iTrunk.setMatrixAt(i, dm.matrix);
    [[2.0, 2.8, 2.6], [1.55, 2.4, 4.1], [1.05, 2.0, 5.5]].forEach(([r, h, y], k) => {
      dm.position.set(t.x, y * s, t.z); dm.scale.set(r * s, h * s, r * s); dm.updateMatrix(); iFol.setMatrixAt(i * 3 + k, dm.matrix);
      dm.position.set(t.x, (y + h / 2 - CS * h / 2 + .03) * s, t.z); dm.scale.set(r * CS * s * 1.05, h * CS * s, r * CS * s * 1.05); dm.updateMatrix(); iCap.setMatrixAt(i * 3 + k, dm.matrix);
    });
  });
  scene.add(iTrunk, iFol, iCap);
  const mounds = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 5), L(0xdde5f2), 70);
  for (let i = 0; i < 70; i++) { const a = srnd() * 6.283, r = 10 + srnd() * 60; dm.position.set(Math.cos(a) * r, -.1, Math.sin(a) * r); dm.rotation.set(0, srnd() * 3, 0); const w = 1 + srnd() * 2.4; dm.scale.set(w, .3 + srnd() * .4, w * (.6 + srnd() * .6)); dm.updateMatrix(); mounds.setMatrixAt(i, dm.matrix); }
  scene.add(mounds);
}

// a ring of rocks, fallen logs, stumps, toy blocks and snowbanks with three gaps,
// so the rats have to come at you down lanes instead of from every side
const blocks = [];
function addCol(x, z, r, h) { const t = { x, z, r, h, s: 0 }; const k = gk(Math.floor(x / CELL), Math.floor(z / CELL)); if (!tgrid.has(k)) tgrid.set(k, []); tgrid.get(k).push(t); blocks.push(t); }
{
  const rockM = [L(0x5b6270), L(0x4a505c), L(0x666b78)], snowM = L(0xe6edf8), barkM = L(0x3d2617), ringM = L(0xb08a5a);
  const rockGeo = new THREE.DodecahedronGeometry(1, 0), capGeo = new THREE.SphereGeometry(1, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2);
  const letters = 'NUTCRACKERSUGARPLUM', blockCols = ['#b3122e', '#2f5fbf', '#1f7a4a', '#e8a33a', '#6a2fbf'];
  const blockMats = letters.split('').map((ch, i) => new THREE.MeshLambertMaterial({ map: canvasTex(64, 64, (g) => { g.fillStyle = blockCols[i % 5]; g.fillRect(0, 0, 64, 64); g.strokeStyle = '#f6ecd9'; g.lineWidth = 5; g.strokeRect(4, 4, 56, 56); g.fillStyle = '#f6ecd9'; g.font = '900 40px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 32, 35); }) }));
  const boxGeo = new THREE.BoxGeometry(1.6, 1.6, 1.6);
  const tang = a => [-Math.sin(a), Math.cos(a)];
  function boulder(x, z, r) {
    const m = mesh(rockGeo, rockM[Math.floor(srnd() * 3)], x, r * .55, z); m.scale.set(r, r * .85, r * (.8 + srnd() * .4)); m.rotation.set(srnd() * 3, srnd() * 3, 0);
    const c = mesh(capGeo, snowM, x, r * .92, z); c.scale.set(r * .72, r * .32, r * .68);
    addCol(x, z, r * .95, r * 1.4);
  }
  function fallenLog(x, z, a, len) {
    const [tx, tz] = tang(a);
    const lg = mesh(new THREE.CylinderGeometry(.6, .72, len, 8), barkM, x, .62, z); lg.rotation.set(0, -a - Math.PI / 2, Math.PI / 2);
    [-1, 1].forEach(sg => { const e = mesh(new THREE.CircleGeometry(.62, 8), ringM, x + tx * sg * len / 2, .62, z + tz * sg * len / 2); e.lookAt(x + tx * sg * len, .62, z + tz * sg * len); });
    const sn = mesh(new THREE.BoxGeometry(len * .88, .14, .62), snowM, x, 1.24, z); sn.rotation.y = -a - Math.PI / 2;
    const br = mesh(new THREE.CylinderGeometry(.07, .14, 1.5, 5), barkM, x + tx * len * .2, 1.5, z + tz * len * .2); br.rotation.set(.3, 0, .7);
    for (let d = -len / 2 + .6; d <= len / 2 - .6 + 1e-6; d += 1.0) addCol(x + tx * d, z + tz * d, .85, 1.35);
  }
  function stump(x, z) {
    mesh(new THREE.CylinderGeometry(.85, 1.0, 1.3, 9), barkM, x, .65, z);
    const top = mesh(new THREE.CircleGeometry(.86, 9), ringM, x, 1.31, z); top.rotation.x = -Math.PI / 2;
    const c = mesh(capGeo, snowM, x + .15, 1.3, z); c.scale.set(.55, .18, .5);
    addCol(x, z, 1.05, 1.3);
  }
  function toyBlocks(x, z, a) {
    const [tx, tz] = tang(a), n = 2 + Math.floor(srnd() * 2);
    for (let i = 0; i < n; i++) {
      const up = i === 2, bx = x + tx * (up ? 0 : (i - .5) * 1.7), bz = z + tz * (up ? 0 : (i - .5) * 1.7);
      const b = mesh(boxGeo, blockMats[Math.floor(srnd() * blockMats.length)], bx, up ? 2.4 : .8, bz); b.rotation.y = -a + (srnd() - .5) * .5;
      if (!up) addCol(bx, bz, 1.15, n > 2 ? 3.2 : 1.6);
    }
  }
  function snowbank(x, z, a) {
    const [tx, tz] = tang(a);
    const m = mesh(new THREE.SphereGeometry(1, 10, 6), snowM, x, 0, z); m.scale.set(2.6, 1.15, 1.5); m.rotation.y = -a - Math.PI / 2;
    [-1.3, 0, 1.3].forEach(d => addCol(x + tx * d, z + tz * d, 1.25, 1.1));
  }
  // two staggered rows so nothing slips through between the pieces
  [[14, 1.4], [11.8, 1.0]].forEach(([R0, jit], row) => {
    let a = row * .13;
    while (a < Math.PI * 2 + row * .13) {
      const kind = srnd(), r = R0 + (srnd() - .5) * jit;
      const len = kind < .3 ? 5.2 : kind < .5 ? 3.6 : kind < .66 ? 2.2 : kind < .82 ? 3.4 : 4.4;
      const w = len / r, mid = a + w / 2;
      if (LANES.some(l => angDiff(mid, l) < LANEW + w / 2 + (row ? .02 : 0))) { a += .04; continue; }
      const x = Math.cos(mid) * r, z = Math.sin(mid) * r, [tx, tz] = tang(mid);
      if (Math.hypot(x, z - PORTAL_Z) < 3.4) { a += w * .7; continue; }
      if (kind < .3) fallenLog(x, z, mid, len);
      else if (kind < .5) { boulder(x - tx * .85, z - tz * .85, 1.2 + srnd() * .6); boulder(x + tx * .95, z + tz * .95, 1.0 + srnd() * .5); }
      else if (kind < .66) stump(x, z);
      else if (kind < .82) toyBlocks(x, z, mid);
      else snowbank(x, z, mid);
      a += w * .72;
    }
  });
  // a couple of boulders and stumps marking each lane mouth, so you know where to look
  LANES.forEach(l => [1, -1].forEach(sg => { const a = l + sg * (LANEW + .12), r = 17.5; boulder(Math.cos(a) * r, Math.sin(a) * r, 1.6 + srnd() * .4); }));
}
// log barricade (rats hop over it)
{
  const logM = L(0x4a2e1c), snowM = L(0xe6edf8);
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * 6.283 + .15, x = Math.cos(a) * LOGR, z = Math.sin(a) * LOGR;
    const lg = mesh(new THREE.CylinderGeometry(.34, .38, 3.6, 7), logM, x, .34, z); lg.rotation.set(0, -a - Math.PI / 2, Math.PI / 2);
    const sn = mesh(new THREE.BoxGeometry(3.2, .1, .4), snowM, x, .7, z); sn.rotation.y = -a - Math.PI / 2;
  }
}
// the Sugar Plum gate behind you
const portal = {};
{
  const stripe = canvasTex(64, 64, (g) => { g.fillStyle = '#f6f0f2'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#d4213a'; for (let i = -64; i < 128; i += 22) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 11, 0); g.lineTo(i + 75, 64); g.lineTo(i + 64, 64); g.fill(); } }, [1, 4]);
  const cane = new THREE.MeshStandardMaterial({ map: stripe, roughness: .5 });
  [-2.3, 2.3].forEach(x => mesh(new THREE.CylinderGeometry(.33, .38, 4.2, 10), cane, x, 2.1, PORTAL_Z));
  const arch = mesh(new THREE.TorusGeometry(2.3, .3, 8, 20, Math.PI), cane, 0, 4.2, PORTAL_Z);
  const shim = additive(0xff8ad8, { opacity: .3 });
  const p1 = mesh(new THREE.PlaneGeometry(4.0, 4.2), shim, 0, 2.1, PORTAL_Z);
  const p2 = mesh(new THREE.CircleGeometry(2.0, 18, 0, Math.PI), shim, 0, 4.2, PORTAL_Z);
  portal.mat = shim; portal.glow = glowSprite(0xff8ad8, 9, .35); portal.glow.position.set(0, 3, PORTAL_Z); scene.add(portal.glow);
}

/* ---------- torches ---------- */
const torches = [];
{
  const postM = L(0x3b2414), cupM = M(0x2b2f3a, { metalness: .6, roughness: .4 });
  const outerF = B(0xff7a1a), innerF = B(0xffe08a);
  for (let k = 0; k < 4; k++) {
    const a = Math.PI / 4 + k * Math.PI / 2, x = Math.cos(a) * TORCHR, z = Math.sin(a) * TORCHR;
    mesh(new THREE.CylinderGeometry(.08, .12, 2.3, 6), postM, x, 1.15, z);
    mesh(new THREE.CylinderGeometry(.22, .12, .3, 7), cupM, x, 2.38, z);
    const f1 = mesh(new THREE.ConeGeometry(.21, .75, 6), outerF, x, 2.85, z);
    const f2 = mesh(new THREE.ConeGeometry(.11, .45, 5), innerF, x, 2.74, z);
    const halo = glowSprite(0xff9a40, 2.6, .8); halo.position.set(x, 2.85, z); scene.add(halo);
    const light = new THREE.PointLight(0xff8a3a, 2.3, 16, 1.5); light.position.set(x, 2.95, z); scene.add(light);
    torches.push({ x, z, lit: true, f1, f2, halo, light, ph: k * 1.7 });
  }
}


/* ---------- audio ---------- */
Object.assign(sfx, {
  hiss(pan) { noise(.7, .3, 5000, 0, pan, 'highpass'); },
  whoosh() { noise(.45, .25, 900); tone(220, .4, 'triangle', .1, 520); },
  chime() { [1568, 1976, 2349, 2637, 3136].forEach((f, i) => tone(f, .6, 'sine', .05, null, i * .07)); },
  rustle(pan) { noise(.3, .14, 900, 0, pan); noise(.2, .1, 1400, .18, pan); },
  growl(pan = null) { tone(72, .7, 'sawtooth', .12, 48, 0, pan); tone(110, .5, 'square', .04, 60, .05, pan); },
  dawn() { for (let i = 0; i < 12; i++) tone(196, 1.3, 'sine', .14, null, i * .3); [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 1.2, 'triangle', .1, null, 3.6 + i * .16)); }
});
// a low wind drone under the music
let amb = null;
function startAmb() {
  if (!ac || muted || amb) return;
  amb = ac.createGain(); amb.gain.value = .0001; amb.connect(master);
  [[49, 'sine', .5], [73.4, 'sine', .35], [98.6, 'triangle', .12]].forEach(([f, t, v]) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = t; o.frequency.value = f; g.gain.value = v; o.connect(g); g.connect(amb); o.start(); });
  amb.gain.exponentialRampToValueAtTime(.09, ac.currentTime + 2);
}
function stopAmb() { if (!amb) return; const a = amb; amb = null; a.gain.setTargetAtTime(.0001, ac.currentTime, .4); setTimeout(() => a.disconnect(), 2500); }

/* ---------- the night's state ---------- */
let packT = 0, trickleT = 0, phase = 0, packs = 0, autoQ = [], fCharge = 1, dawnT = -1, relightT = 0, relightIdx = -1, endReason = '';







/* ---------- geometry helpers ---------- */
function nearTrees(x, z, fn) { const ix = Math.floor(x / CELL), iz = Math.floor(z / CELL); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const c = tgrid.get(gk(ix + a, iz + b)); if (c) for (const t of c) fn(t); } }
function pushTrees(e, r) {
  let hit = false;
  nearTrees(e.x, e.z, t => { const dx = e.x - t.x, dz = e.z - t.z, d = Math.hypot(dx, dz), rr = r + t.r; if (d < rr && d > 1e-4) { e.x = t.x + dx / d * rr; e.z = t.z + dz / d * rr; hit = true; } });
  return hit;
}
function sceneHit(o, d, maxT = 140) {
  let t = maxT;
  if (d.y < 0) t = Math.min(t, -o.y / d.y);
  for (const tr of trees) {
    const dx = tr.x - o.x, dz = tr.z - o.z; if (dx * dx + dz * dz > (t + 3) * (t + 3)) continue;
    let tt = rayCyl(o, d, tr.x, tr.z, .38 * tr.s, 0, 1.9 * tr.s, t); if (tt >= 0 && tt < t) t = tt;
    tt = rayCyl(o, d, tr.x, tr.z, 1.25 * tr.s, 1.6 * tr.s, 7 * tr.s, t); if (tt >= 0 && tt < t) t = tt;
  }
  for (const b of blocks) { const dx = b.x - o.x, dz = b.z - o.z; if (dx * dx + dz * dz > (t + 3) * (t + 3)) continue; const tt = rayCyl(o, d, b.x, b.z, b.r * .85, 0, b.h, t); if (tt >= 0 && tt < t) t = tt; }
  return t;
}
// where a direction sits relative to where the player faces
function relName(x, z) { const r = relAngle(x, z), a = Math.abs(r); return a < Math.PI / 4 ? 'ahead of you' : a > 3 * Math.PI / 4 ? 'behind you' : r > 0 ? 'to your right' : 'to your left'; }

/* ---------- effects ---------- */

/* ---------- snow fairies ---------- */
const patchTex = canvasTex(256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 4, 128, 128, 128);
  gr.addColorStop(0, 'rgba(225,242,255,1)'); gr.addColorStop(.55, 'rgba(170,215,255,.75)'); gr.addColorStop(.85, 'rgba(120,170,255,.25)'); gr.addColorStop(1, 'rgba(120,170,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 260; i++) { const a = Math.random() * 6.283, r = Math.pow(Math.random(), .7) * 110; g.fillStyle = `rgba(255,255,255,${rnd(.3, .9)})`; g.fillRect(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, rnd(1, 2.5), rnd(1, 2.5)); }
});
const fairies = [0, 1].map(() => {
  const g = new THREE.Group(); scene.add(g); g.visible = false;
  mesh(new THREE.SphereGeometry(.15, 8, 6), B(0xf2fbff, { fog: false }), 0, 0, 0, g);
  const halo = glowSprite(0xbfe6ff, 1.8, .9); g.add(halo);
  const wingM = additive(0xbfe6ff, { opacity: .75 });
  const wings = [-1, 1].map(s => { const w = new THREE.Group(); w.position.x = s * .05; g.add(w); const p = mesh(new THREE.CircleGeometry(.32, 8), wingM, s * .3, .08, 0, w); p.scale.set(1, .6, 1); p.rotation.y = Math.PI / 2 * 0; return w; });
  const light = new THREE.PointLight(0xcfeaff, 0, 24, 1.2); light.position.y = -.4; g.add(light);
  const patch = mesh(new THREE.PlaneGeometry(1, 1), additive(0xffffff, { map: patchTex, opacity: 0 }), 0, .025, 0); patch.rotation.x = -Math.PI / 2; patch.visible = false; patch.renderOrder = 2;
  return { g, halo, wings, light, patch, mode: 'idle', t: 0, glow: 0, x: 0, y: 0, z: 0, tx: 0, tz: 0, spark: 0 };
});
function callFairy(tx, tz) {
  const f = fairies.find(f => f.mode === 'idle'); if (!f) return false;
  Object.assign(f, { mode: 'fly', t: 0, glow: 0, tx, tz, x: rnd(-1, 1), y: 3.2, z: PORTAL_Z });
  f.g.visible = true; f.g.position.set(f.x, f.y, f.z); sfx.chime();
  return true;
}
function playerFairy() {
  if (state !== 'play' || dawnT >= 0) return;
  if (fCharge < 1) { hint('The fairies are still gathering'); return; }
  const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw);
  if (!callFairy(P.x + fx * 17, P.z + fz * 17)) { hint('Both fairies are already out'); return; }
  fCharge = 0; hint('A snow fairy flies out ahead of you');
}
function updateFairies(dt) {
  for (const f of fairies) {
    if (f.mode === 'idle') continue;
    f.t += dt;
    if (f.mode === 'fly') {
      const dx = f.tx - f.x, dy = 5.5 - f.y, dz = f.tz - f.z, d = Math.hypot(dx, dy, dz), st = 17 * dt;
      if (d <= st) { f.x = f.tx; f.y = 5.5; f.z = f.tz; f.mode = 'glow'; f.t = 0; sfx.chime(); }
      else { f.x += dx / d * st; f.y += dy / d * st; f.z += dz / d * st; }
    } else if (f.mode === 'glow') {
      f.glow = f.t < .6 ? f.t / .6 : f.t > GLOW_T - 1.5 ? Math.max(0, (GLOW_T - f.t) / 1.5) : 1;
      f.x = f.tx + Math.cos(f.t * 1.3) * 1.2; f.z = f.tz + Math.sin(f.t * 1.3) * 1.2; f.y = 5.5 + Math.sin(f.t * 3) * .3;
      const grow = 1 - Math.pow(1 - Math.min(1, f.t / .8), 3);
      f.patch.visible = true; f.patch.position.set(f.tx, .025, f.tz); f.patch.scale.set(FR * 2 * grow, FR * 2 * grow, 1); f.patch.material.opacity = f.glow * .8; f.patch.rotation.z = f.t * .05;
      if (f.t >= GLOW_T) { f.mode = 'leave'; f.t = 0; f.glow = 0; f.patch.visible = false; }
    } else if (f.mode === 'leave') {
      f.y += dt * 6; f.x += (f.x - P.x) * dt * .3; f.z += (f.z - P.z) * dt * .3;
      f.halo.material.opacity = Math.max(0, .9 - f.t * .45);
      if (f.t > 2) { f.mode = 'idle'; f.g.visible = false; f.halo.material.opacity = .9; }
    }
    f.light.intensity = f.glow * 1.5;
    f.g.position.set(f.x, f.y, f.z);
    const flap = Math.sin(performance.now() / 1000 * 28) * .7;
    f.wings[0].rotation.y = .3 + flap; f.wings[1].rotation.y = -.3 - flap;
    f.g.rotation.y = Math.atan2(P.x - f.x, P.z - f.z);
    if ((f.spark -= dt) <= 0 && f.mode !== 'idle') { f.spark = .06; burst(f.g.position.clone(), 0xcfeaff, 1, .6, .45, 1, 1.5); }
  }
}
// how brightly fairy light falls on a spot, and from where
function fairyLight(x, z) {
  let best = 0, bf = null, bd = 0;
  for (const f of fairies) if (f.glow > 0) { const d = Math.hypot(x - f.tx, z - f.tz); if (d < FR) { const a = f.glow * (1 - (d / FR) ** 2); if (a > best) { best = a; bf = f; bd = d; } } }
  return { a: best, f: bf, d: bd };
}

/* ---------- rats ---------- */
const TYPES = {
  rat: gruntType({ creep: 3.4, eyes: 1, as: { rush: 'spd' } }), // the melee grunt (tuning/foes.js); creeps at its own pace here
  creeper: { hp: 1, creep: 4.2, rush: 10.5, dmg: 4, pts: 150, s: .95, col: ROLE_COL.runnerDark, eyes: 0 },
  snuffer: minerType({ creep: 3.9, eyes: 1, snuff: 1, as: { rush: 'spd' } }), // the miner (tuning/foes.js); here it snuffs the torches
  brute: bruteType({ creep: 2.8, eyes: 1, as: { rush: 'spd' } }) // the brute rat (tuning/foes.js)
};
const furMats = {}, pinkM = M(0xc98a98), eyeM = B(0xff3030, { fog: false }), darkEyeM = B(0x050505), toothM = M(0xf3ead6), xM = B(0xf4f4f4), tongueM = M(0xff6f8c, { roughness: .5 }), tinM = M(0x8a929e, { metalness: .5, roughness: .4 }), collarM = M(0x5a1a2a), spikeM = M(0xc8ccd6, { metalness: .7, roughness: .3 });
const G = {
  body: new THREE.IcosahedronGeometry(.6, 0), ratBody: new THREE.IcosahedronGeometry(.6, 1), head: new THREE.ConeGeometry(.34, .95, 6), ear: new THREE.CylinderGeometry(.19, .19, .05, 7),
  eye: new THREE.SphereGeometry(.08, 5, 4), nose: new THREE.SphereGeometry(.08, 5, 4), tail: new THREE.CylinderGeometry(.02, .05, 1.7, 4),
  foot: new THREE.SphereGeometry(.12, 5, 4), leg: new THREE.CylinderGeometry(.05, .05, .28, 4), tooth: new THREE.BoxGeometry(.05, .09, .03),
  xbar: new THREE.BoxGeometry(.2, .035, .03), tongue: new THREE.BoxGeometry(.12, .03, .34)
};
G.head.rotateX(Math.PI / 2);
const shTex = canvasTex(64, 128, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(0,0,0,.95)'); gr.addColorStop(.6, 'rgba(0,0,0,.7)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.filter = 'blur(3px)'; g.beginPath(); g.moveTo(32, 4); g.bezierCurveTo(62, 10, 52, 70, 36, 122); g.lineTo(28, 122); g.bezierCurveTo(12, 70, 2, 10, 32, 4); g.fill();
});
const shGeo = new THREE.PlaneGeometry(1, 1); shGeo.rotateX(-Math.PI / 2); shGeo.translate(0, 0, .5);
function buildRat(type) {
  if (isShared(TYPES[type])) { const R = buildShared(TYPES[type], { eyeM }); return Object.assign(R, { sh: ratShadow() }); } // engine/bodies.js
  const T = TYPES[type], fur = furMats[type] || (furMats[type] = M(T.col));
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const b = mesh(G.ratBody, fur, 0, .62, -.08, body); b.scale.set(.92, .8, 1.5); // one rounded body, hips and all, so the rump never reads as a pack
  const tail = mesh(G.tail, pinkM, 0, .45, -1.5, body); tail.rotation.x = -1.35;
  const feet = [[-.32, .4], [.32, .4], [-.32, -.42], [.32, -.42]].map(([x, z]) => { const f = new THREE.Group(); f.position.set(x, .26, z); body.add(f); mesh(G.leg, fur, 0, -.05, 0, f); mesh(G.foot, pinkM, 0, -.17, 0, f); return f; });
  const head = new THREE.Group(); head.position.set(0, .86, .72); body.add(head);
  mesh(G.head, fur, 0, 0, .32, head); mesh(G.nose, pinkM, 0, 0, .8, head);
  [-1, 1].forEach(s => mesh(G.tooth, toothM, s * .03, -.12, .64, head));
  const eyes = [], xs = [];
  [-1, 1].forEach(s => {
    const e = mesh(G.ear, fur, s * .23, .3, .02, head); e.rotation.x = Math.PI / 2;
    const ei = mesh(G.ear, pinkM, s * .23, .3, .055, head); ei.rotation.x = Math.PI / 2; ei.scale.set(.62, 1, .62);
    eyes.push(mesh(G.eye, T.eyes ? eyeM : darkEyeM, s * .14, .12, .4, head));
    const x = new THREE.Group(); x.position.set(s * .15, .13, .45); head.add(x); x.visible = false;
    mesh(G.xbar, xM, 0, 0, 0, x).rotation.z = .785; mesh(G.xbar, xM, 0, 0, 0, x).rotation.z = -.785; x.rotation.y = s * .35; xs.push(x);
  });
  const tongue = mesh(G.tongue, tongueM, .08, -.14, .76, head); tongue.visible = false;
  if (type === 'snuffer') { const tin = mesh(new THREE.CylinderGeometry(.2, .15, .32, 8), tinM, 0, 1.28, -.2, body); mesh(new THREE.CylinderGeometry(.18, .18, .04, 8), B(0xe8eef8), 0, 1.44, -.2, body); tin.rotation.z = .15; }
  if (type === 'brute') { const c = mesh(new THREE.TorusGeometry(.36, .07, 5, 12), collarM, 0, .9, .45, body); c.rotation.x = 1.1; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; const sp = mesh(new THREE.ConeGeometry(.05, .16, 4), spikeM, Math.cos(a) * .4, .9 + Math.sin(a) * .18, .45 + Math.sin(a) * .3, body); sp.lookAt(sp.position.x * 3, sp.position.y * 1.2, 2); sp.rotateX(Math.PI / 2); } }
  g.scale.setScalar(T.s);
  return { g, body, head, feet, tail, eyes, xs, tongue, sh: ratShadow() };
}
function ratShadow() {
  const sh = new THREE.Mesh(shGeo, new THREE.MeshBasicMaterial({ map: shTex, color: 0x000000, transparent: true, opacity: 0, depthWrite: false, fog: false }));
  sh.renderOrder = 3; sh.visible = false; scene.add(sh);
  return sh;
}
const rats = [];
function spawnRat(type, a, r) {
  const T = TYPES[type], parts_ = buildRat(type); scene.add(parts_.g);
  const x = Math.cos(a) * r, z = Math.sin(a) * r;
  let tgt = -1;
  if (T.snuff) { let bd = 1e9; torches.forEach((t, i) => { if (!t.lit) return; const d = Math.hypot(t.x - x, t.z - z); if (d < bd) { bd = d; tgt = i; } }); }
  let lane = LANES[0]; LANES.forEach(l => { if (angDiff(a, l) < angDiff(a, lane)) lane = l; });
  const wp = [{ x: Math.cos(lane) * 25, z: Math.sin(lane) * 25 }, { x: Math.cos(lane) * 9.5, z: Math.sin(lane) * 9.5 }];
  const e = Object.assign(parts_, { type, T, x, z, wp, hp: T.hp, r: .55 * T.s, atk: .6, mode: 'creep', wait: 0, lurkR: rnd(13, 19), tgt, ph: Math.random() * 6, lunge: 0, hitT: 0, stuck: 0, side: 0, sideT: 0, dying: 0, vy: 0, py: 0, blink: rnd(1, 4), flee: 0, sway: rnd(.4, .9) * (Math.random() < .5 ? -1 : 1), kb: null });
  e.g.position.set(x, 0, z); rats.push(e);
  return e;
}

/* ---------- pickups ---------- */

/* ---------- combat ---------- */
function damage(e, n, at, info) {
  knock(e, info, info && info.kind === 'pellet' ? 5 : 1);
  e.hp -= n; e.hitT = .12; burst(at, 0x6a1a22, 6, 4, .7);
  if (e.mode !== 'rush' && e.mode !== 'flee') { e.mode = 'rush'; }
  if (e.hp <= 0) kill(e);
}
// death: pop up, flip onto its back, feet in the air, X eyes, tongue out, then fade
function kill(e, quiet) {
  if (e.dying) return;
  e.dying = 2.6; e.vy = 5.5 + Math.random() * 1.5; e.py = 0; e.rollDir = Math.random() < .5 ? -1 : 1;
  if (!quiet) { score += e.T.pts; kills++; sfx.squeak(panOf(e.x, e.z)); }
  e.eyes.forEach(m => m.visible = false); e.xs.forEach(x => x.visible = true); e.tongue.visible = true; e.sh.visible = false;
  e.g.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; } });
  burst(new THREE.Vector3(e.x, .6 * e.T.s, e.z), 0xe8eef8, 8, 4, .8);
  if (!quiet && Math.random() < .12) dropPlum(e.x, e.z, 0);
  if (!quiet) KIT.drop(e);
  updHud();
}
function snuff(i, by) {
  const t = torches[i]; if (!t.lit) return;
  t.lit = false; t.f1.visible = t.f2.visible = t.halo.visible = false; t.light.intensity = 0;
  sfx.hiss(panOf(t.x, t.z)); burst(new THREE.Vector3(t.x, 2.7, t.z), 0x8a8f99, 10, 1.5, .8, 1, -2);
  const left = torches.filter(t => t.lit).length;
  updHud();
  if (!left) { endGame(false, 'dark'); return; }
  banner('A torch went out', `Stand next to it to light it again. ${left} still burning.`, 2.6);
}
function relightTorch(i) {
  const t = torches[i]; t.lit = true; t.f1.visible = t.f2.visible = t.halo.visible = true;
  sfx.whoosh(); burst(new THREE.Vector3(t.x, 2.8, t.z), 0xffb040, 12, 2.5, .7); hint('Torch relit'); updHud();
}

/* ---------- the night: a director instead of waves ---------- */
function spawnPack(prog, a) {
  const alive = rats.filter(r => !r.dying).length; if (alive > 20) return;
  if (a == null) a = LANES[Math.floor(Math.random() * LANES.length)] + rnd(-.5, .5);
  const n = 2 + Math.floor(prog * 3 + Math.random() * 1.5);
  for (let i = 0; i < n; i++) {
    let type = 'rat';
    if (prog > .5 && i === 0 && Math.random() < .45) type = 'brute';
    else if (prog > .1 && Math.random() < .22) type = 'snuffer';
    else if (prog > .15 && Math.random() < .35) type = 'creeper';
    spawnRat(type, a + rnd(-.35, .35), rnd(38, 46));
  }
  if (packs === 0 || Math.random() < (phase >= 2 ? .4 : .55)) autoQ.push({ t: packs === 0 ? 3.5 : rnd(2.5, 4.5), a });
  packs++;
}
function director(dt) {
  const prog = time / MISSION, ph0 = phase;
  if (phase < 1 && prog > .22) { phase = 1; banner('Eyes in the trees', 'Some of them are very hard to see'); }
  if (phase < 2 && prog > .5) { phase = 2; banner('The big ones come', 'Rats take six musket balls, or a few bayonet stabs'); sfx.growl(); }
  if (phase < 3 && prog > .8) { phase = 3; banner('The last rush', 'Hold on, the portal is nearly open'); }
  if (phase !== ph0) dropPlum(rnd(-2, 2), rnd(1, 4), 0);
  if ((packT -= dt) <= 0) {
    // the first pack comes from straight ahead so you can see how the fairy light works
    spawnPack(prog, packs === 0 ? LANES[0] : null);
    packT = lerp(12, 6.5, prog) * rnd(.85, 1.15) * (phase === 3 ? .8 : 1);
  }
  if (prog > .5 && (trickleT -= dt) <= 0) {
    trickleT = rnd(4, 7) * (1.2 - prog * .5);
    if (rats.filter(r => !r.dying).length < 22) spawnRat(Math.random() < .4 ? 'creeper' : 'rat', LANES[Math.floor(Math.random() * LANES.length)] + rnd(-.6, .6), rnd(38, 46));
  }
  for (let i = autoQ.length - 1; i >= 0; i--) {
    const q = autoQ[i];
    if ((q.t -= dt) <= 0) {
      autoQ.splice(i, 1);
      let lane = LANES[0]; LANES.forEach(l => { if (angDiff(q.a, l) < angDiff(q.a, lane)) lane = l; });
      const x = Math.cos(lane) * 19, z = Math.sin(lane) * 19;
      if (callFairy(x, z)) { if (packs <= 1) banner('A snow fairy lights the snow', 'Rats in the light cast long shadows. Look ' + relName(x, z).replace(' of you', ''), 4); else hint('A snow fairy lights the snow ' + relName(x, z)); }
    }
  }
  if (time >= MISSION) startDawn();
}
function startDawn() {
  dawnT = 0; firing = false; banner('The Portal Opens!', 'The rats run from its light', 3.5); sfx.dawn();
  for (const e of rats) if (!e.dying) e.mode = 'flee';
}

/* ---------- the mission's hooks into the engine ---------- */
const MISSION = LEVEL.mission;
LEVEL.targets = () => foeTargets(rats, { feet: () => 0 });
LEVEL.canShoot = () => dawnT < 0; // the rats are running at midnight: no need
// the clearing: torch posts to walk round, and the log ring you stay inside
LEVEL.world = {
  collide(e, r) {
    for (const t of torches) { const dx = e.x - t.x, dz = e.z - t.z, d = Math.hypot(dx, dz), rr = .3 + r; if (d < rr && d > 1e-4) { e.x = t.x + dx / d * rr; e.z = t.z + dz / d * rr; } }
    const pr = Math.hypot(e.x, e.z); if (pr > BOUND) { e.x *= BOUND / pr; e.z *= BOUND / pr; }
  },
  ground: () => 0, hit: (o, d, maxT) => sceneHit(o, d, maxT)
};
INPUT.on('use', playerFairy);
NUT.on('hud', () => { [...$('tor').children].forEach((s, i) => s.classList.toggle('out', !torches[i].lit)); });
LEVEL.reset = () => {
  rats.forEach(e => { scene.remove(e.g); scene.remove(e.sh); }); rats.length = 0;
  fairies.forEach(f => { f.mode = 'idle'; f.glow = 0; f.g.visible = false; f.patch.visible = false; f.light.intensity = 0; });
  torches.forEach((t, i) => { if (!t.lit) relightTorch(i); }); hint('');
  placePlayer(0, 0, 0, 0, 0);
  packT = 5; trickleT = 6; phase = 0; packs = 0; autoQ = []; fCharge = 1; dawnT = -1; relightT = 0; relightIdx = -1; lastHud = '';
  setSky(0);
  banner('Hold the torches', 'Until the angels open the portal', 3);
  updHud(); startAmb();
};
LEVEL.onEnd = () => stopAmb();
LEVEL.endText = (won, why) => {
  const lit = torches.filter(t => t.lit).length;
  if (won) score += lit * 500 + Math.round(P.hp) * 10;
  const mm = Math.floor(time / 60), ss = String(Math.floor(time % 60)).padStart(2, '0');
  return won ? { title: 'The Portal Opens!', text: `The angels sang the portal open, it blazed with light, and the rats scattered. You kept ${lit} of 4 torches burning. ${kills} rats routed.` }
    : why === 'dark' ? { title: 'The dark took you', text: `The last torch went out after ${mm}:${ss}, and the rats closed in.` }
    : { title: 'Overrun', text: `The rats dragged you into the snow after ${mm}:${ss}. ${kills} rats routed.` };
};
LEVEL.menuCam = t => { t *= .07; camera.position.set(Math.sin(t) * 3, 2.2 + Math.sin(t * 2) * .3, Math.cos(t) * 3); camera.rotation.set(-.05, t + Math.PI, 0); };
LEVEL.debug = () => ({ rats, torches, fairies, snuff, relightTorch, spawnRat, spawnPack, startDawn, playerFairy, get dawnT() { return dawnT; }, get fCharge() { return fCharge; } });
function setSky(k) {
  scene.background.copy(NIGHT).lerp(DAWNC, k); scene.fog.color.copy(scene.background);
  scene.fog.near = lerp(7, 30, k); scene.fog.far = lerp(34, 160, k);
  hemi.intensity = lerp(.26, 1.0, k); moonL.intensity = lerp(.14, .5, k); moonL.color.setHex(k > .5 ? 0xffd6c0 : 0x9fb4ff);
  vmHemi.intensity = lerp(.55, 1, k);
}
let lastHud = '';
function updHudFrame() {
  const left = Math.max(0, MISSION - time), txt = Math.floor(left / 60) + ':' + String(Math.floor(left % 60)).padStart(2, '0');
  if (txt !== lastHud) { lastHud = txt; $('dawnT').textContent = txt; $('dawnI').style.width = Math.min(100, time / MISSION * 100) + '%'; }
  const pct = Math.round(fCharge * 100), b = touchBtn('use');
  if (b) { b.classList.add('meter'); b.style.setProperty('--fill', pct + '%'); }
  $('fairyD').textContent = isTouch ? '' : fCharge >= 1 ? 'E or F: snow fairy ready' : `Snow fairy gathering ${pct}%`;
}

/* ---------- main loop ---------- */
LEVEL.update = (dt, moving) => {
  fCharge = Math.min(1, fCharge + dt / FAIRY_RECHARGE);

  // relighting torches
  let near = -1; torches.forEach((t, i) => { if (!t.lit && Math.hypot(P.x - t.x, P.z - t.z) < 1.8) near = i; });
  if (near >= 0 && dawnT < 0) {
    if (near !== relightIdx) { relightIdx = near; relightT = 0; }
    relightT += dt / 1.4; useBar(relightT, 'Relighting torch');
    if (relightT >= 1) { relightTorch(near); relightIdx = -1; relightT = 0; useBar(null); }
  } else if (relightIdx >= 0) { relightIdx = -1; relightT = 0; useBar(null); }

  if (dawnT < 0) director(dt);
  else { dawnT += dt; setSky(Math.min(1, dawnT / 3.5)); if (dawnT > 4.2) endGame(true); }
  updateFairies(dt);
  updateRats(dt);

  updHudFrame();
};
function updateRats(dt) {
  for (let i = rats.length - 1; i >= 0; i--) {
    const e = rats[i], T = e.T, s = T.s;
    if (e.dying) {
      // pop up, roll onto its back, lie there twitching, then fade
      e.dying -= dt;
      const age = 2.6 - e.dying, roll = Math.min(1, age / .45);
      e.vy -= 20 * dt; e.py += e.vy * dt; if (e.py < 0) { e.py = 0; e.vy = Math.abs(e.vy) > 2 ? -e.vy * .3 : 0; }
      e.g.rotation.z = e.rollDir * Math.PI * (1 - Math.pow(1 - roll, 3));
      e.g.position.set(e.x, e.py + roll * .98 * s, e.z);
      e.body.position.set(0, 0, 0); e.body.scale.setScalar(1);
      e.feet.forEach((f, k) => { f.rotation.x = Math.sin(age * 22 + k * 1.7) * .5 * Math.max(0, 1 - age / 1.6); f.rotation.z = (k % 2 ? 1 : -1) * .5; });
      e.tail.rotation.x = -1.35 + Math.sin(age * 9) * .2 * Math.max(0, 1 - age / 1.2);
      e.head.rotation.x = -.25 * roll;
      if (e.dying < .8) { const op = Math.max(0, e.dying / .8); e.g.traverse(o => { if (o.isMesh) o.material.opacity = op; }); }
      if (e.dying <= 0) { scene.remove(e.g); scene.remove(e.sh); rats.splice(i, 1); }
      continue;
    }
    let tx = P.x, tz = P.z, way = false;
    while (e.wp.length && Math.hypot(e.wp[0].x - e.x, e.wp[0].z - e.z) < (e.wp.length > 1 ? 4 : 2)) e.wp.shift();
    if (e.wp.length && e.mode !== 'flee') { tx = e.wp[0].x; tz = e.wp[0].z; way = true; }
    else if (e.tgt >= 0) { const t = torches[e.tgt]; if (t.lit) { tx = t.x; tz = t.z; } else e.tgt = -1; }
    const pdx = P.x - e.x, pdz = P.z - e.z, pd = Math.hypot(pdx, pdz) || .001;
    const dx = tx - e.x, dz = tz - e.z, dist = Math.hypot(dx, dz) || .001;
    let ux = dx / dist, uz = dz / dist, sp = 0, mx = ux, mz = uz;
    if (e.mode === 'flee') {
      const r = Math.hypot(e.x, e.z) || 1; mx = e.x / r; mz = e.z / r; sp = T.rush * 1.2;
      e.flee += dt; if (e.flee > 3) { kill(e, true); continue; }
    } else if (e.mode === 'creep') {
      sp = T.creep; const sw = Math.sin(e.ph * .3) * e.sway; mx = ux - uz * sw; mz = uz + ux * sw;
      if (pd < e.lurkR) { e.mode = 'lurk'; e.wait = rnd(.5, 2.4) * (1 - Math.min(.6, time / MISSION * .6)); if (pd < 20 && Math.random() < .6) sfx.rustle(panOf(e.x, e.z)); }
    } else if (e.mode === 'lurk') {
      sp = 0; if ((e.wait -= dt) <= 0) { e.mode = 'rush'; if (Math.random() < .5) sfx.squeak(panOf(e.x, e.z)); if (T === TYPES.brute) sfx.growl(panOf(e.x, e.z)); }
    } else sp = T.rush;
    if (e.sideT > 0) { e.sideT -= dt; mx += -uz * e.side * 1.4; mz += ux * e.side * 1.4; }
    for (const o of rats) { if (o === e || o.dying) continue; const ox = e.x - o.x, oz = e.z - o.z, d = Math.hypot(ox, oz), rr = e.r + o.r; if (d < rr && d > .001) { mx += ox / d * (rr - d) * 1.5; mz += oz / d * (rr - d) * 1.5; } }
    const ll = Math.hypot(mx, mz) || 1; mx /= ll; mz /= ll;
    const meleeRange = e.r + P.r + .4;
    const px = e.x, pz = e.z;
    if (way || e.tgt >= 0 || pd > meleeRange) { e.x += mx * sp * dt; e.z += mz * sp * dt; }
    if (e.kb) { e.x += e.kb.x * dt; e.z += e.kb.z * dt; if ((e.kb.t -= dt) <= 0) e.kb = null; }
    // keep off the player
    { const ox = e.x - P.x, oz = e.z - P.z, d = Math.hypot(ox, oz), rr = e.r + P.r; if (d < rr && d > .001) { e.x = P.x + ox / d * rr; e.z = P.z + oz / d * rr; } }
    pushTrees(e, e.r);
    const moved = Math.hypot(e.x - px, e.z - pz);
    if (sp > 0 && moved < sp * dt * .3 && pd > meleeRange + .5) { if ((e.stuck += dt) > .35) { e.side = Math.random() < .5 ? -1 : 1; e.sideT = 1; e.stuck = 0; } } else e.stuck = 0;
    // hop over the log ring
    const cr = Math.hypot(e.x, e.z), hop = Math.max(0, 1 - ((cr - LOGR) / .75) ** 2) * .95;
    e.g.position.set(e.x, hop, e.z);
    const face = e.mode === 'flee' ? Math.atan2(mx, mz) : Math.atan2(e.mode === 'lurk' ? pdx : dx, e.mode === 'lurk' ? pdz : dz);
    let dr = face - e.g.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); e.g.rotation.y += dr * Math.min(1, dt * 10);
    e.ph += dt * Math.max(sp, 1.2) * 2.4;
    e.body.position.y = sp > 0 ? Math.abs(Math.sin(e.ph)) * .14 : Math.sin(e.ph * .5) * .03;
    e.body.rotation.z = sp > 0 ? Math.sin(e.ph) * .1 : 0;
    e.body.position.z = e.lunge > 0 ? Math.sin(e.lunge / .3 * Math.PI) * .5 : 0;
    e.head.rotation.x = e.mode === 'lurk' ? Math.sin(e.ph * 3) * .12 - .1 : 0; // sniffing
    if (e.lunge > 0) e.lunge -= dt;
    if (e.hitT > 0) { e.hitT -= dt; e.body.scale.setScalar(1 + e.hitT * 1.5); } else e.body.scale.setScalar(1);
    e.feet.forEach((f, k) => f.rotation.x = sp > 0 ? Math.sin(e.ph + k * Math.PI / 2 + (k > 1 ? Math.PI : 0)) * .6 : 0);
    // blinking eyes in the dark
    if ((e.blink -= dt) <= 0) e.blink = rnd(1.5, 5);
    const eyesOpen = e.blink > .12; e.eyes.forEach(m => m.visible = eyesOpen);
    // attack, snuff
    e.atk -= dt;
    if (e.mode !== 'flee' && T.dmg > 0 && pd < meleeRange + .2 && P.y < s * 1.3 && e.atk <= 0) { e.atk = T.bite || .95; e.lunge = .3; hurtPlayer(T.dmg, 'hp', e.type); e.kb = { x: -pdx / pd * 5, z: -pdz / pd * 5, t: .2 }; e.mode = 'lurk'; e.wait = rnd(.3, .7); }
    if (!way && e.tgt >= 0 && dist < 1.0 && e.mode !== 'flee') { snuff(e.tgt, e); e.tgt = -1; if (state !== 'play') return; if (T.miner) { e.mode = 'flee'; e.flee = 0; } } // a miner's job is done: back to the trees
    // the shadow the fairy light gives away
    const fl = fairyLight(e.x, e.z);
    if (fl.a > .02) {
      const sdx = e.x - fl.f.tx, sdz = e.z - fl.f.tz, sd = Math.hypot(sdx, sdz);
      e.sh.visible = true; e.sh.material.opacity = Math.min(.9, fl.a * 1.25);
      e.sh.position.set(e.x, .045, e.z);
      e.sh.rotation.y = sd > .05 ? Math.atan2(sdx, sdz) : 0;
      e.sh.scale.set(1.15 * s, 1, (1.2 + 6 * (fl.d / FR)) * s);
    } else e.sh.visible = false;
    // danger arrows for rats rushing you from outside your view
    if (e.mode === 'rush' && pd < 11) threat(e.x, e.z, 1 - pd / 11);
  }
}
LEVEL.always = (dt) => {
  const tt = performance.now() / 1000;
  for (const t of torches) {
    if (!t.lit) continue;
    const fl = Math.sin(tt * 13 + t.ph) * .12 + Math.sin(tt * 7.3 + t.ph * 2) * .15;
    t.light.intensity = 2.3 + fl * 1.6; t.f1.scale.set(1 + fl * .3, 1 + fl, 1 + fl * .3); t.f2.scale.y = 1 - fl * .6; t.halo.material.opacity = .7 + fl;
  }
  const po = dawnT >= 0 ? Math.min(1, dawnT / 2.5) : 0; portal.mat.opacity = .26 + Math.sin(tt * 2.2) * .08 + po * .6; portal.glow.material.opacity = .3 + Math.sin(tt * 1.7) * .08 + po * .5; portal.glow.scale.setScalar(9 * (1 + po * .8));
  // snowfall follows the player
  const pa = flakeGeo.attributes.position, arr = pa.array, cx = camera.position.x, cz = camera.position.z;
  for (let i = 0; i < flakeN; i++) {
    const j = i * 3; arr[j + 1] -= flakeV[i] * dt; arr[j] += Math.sin(tt * .7 + i) * .3 * dt;
    if (arr[j + 1] < 0) { arr[j + 1] = 22; arr[j] = cx + rnd(-30, 30); arr[j + 2] = cz + rnd(-30, 30); }
  }
  pa.needsUpdate = true;
};
