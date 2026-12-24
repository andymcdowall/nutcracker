/* Mission: Behind Rat Lines. The forest trail, the camps, the stealthy rats with their horns and kegs,
   the checkpoint and the portal. Runs on the shared engine (engine/*.js); settings and text are in data.js. */

/* ---------- basics ---------- */
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const CEYE = .95, HALFW = 4.2, ROAM = 26, CELL = 8;
let seed = 9113;
const srnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };


const NIGHT = new THREE.Color(0x04060e);


/* ---------- lights ---------- */
const hemi = new THREE.HemisphereLight(0x5a6cb0, 0x0a0c16, .3); scene.add(hemi);
const moonL = new THREE.DirectionalLight(0x9fb4ff, .18); moonL.position.set(-40, 60, -80); scene.add(moonL);
const boomL = new THREE.PointLight(0xffa040, 0, 26, 1.6); scene.add(boomL);
// a fixed pool of warm lights handed each frame to the nearest fires and lanterns
// (a fixed count keeps three.js from recompiling shaders mid-game)
const lightPool = [0, 1, 2, 3].map(() => { const l = new THREE.PointLight(0xff9a4a, 0, 15, 1.6); scene.add(l); return l; });
const emitters = []; // {x, y, z, i, r, ph, on()}

/* ---------- the trail ---------- */
// a winding trail up through the forest: a smooth curve through these points, cut into short straight steps.
// The forest is open on both sides, out to ROAM from the trail, so you can leave it and weave through the trees.
const PTS = [[0, 8], [0, -14], [-12, -32], [-28, -48], [-28, -72], [-8, -88], [20, -100], [34, -120], [30, -146], [8, -162], [-20, -174], [-34, -194], [-30, -220], [-8, -234], [20, -246], [34, -268], [28, -292], [6, -306], [-18, -320], [-28, -342], [-16, -362], [0, -374], [0, -392]];
const SEG = []; let PATHL = 0;
function polyline(pts, step = 2) { // a smooth curve through pts, as short straight steps with their distance along
  const c = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal');
  const sp = c.getSpacedPoints(Math.max(2, Math.round(c.getLength() / step))), out = []; let L = 0;
  for (let i = 0; i < sp.length - 1; i++) { const ax = sp[i].x, az = sp[i].z, bx = sp[i + 1].x, bz = sp[i + 1].z, l = Math.hypot(bx - ax, bz - az) || 1e-3; out.push({ ax, az, bx, bz, l, s0: L, dx: (bx - ax) / l, dz: (bz - az) / l }); L += l; }
  return { seg: out, len: L };
}
{ const p = polyline(PTS); SEG.push(...p.seg); PATHL = p.len; }
function pathAt(s) {
  s = clamp(s, 0, PATHL);
  let lo = 0, hi = SEG.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (SEG[m].s0 <= s) lo = m; else hi = m - 1; }
  const g = SEG[lo], u = s - g.s0; return { x: g.ax + g.dx * u, z: g.az + g.dz * u, dx: g.dx, dz: g.dz, yaw: Math.atan2(-g.dx, -g.dz) };
}
// a point beside the trail: off > 0 is to the right when walking toward the portal
function beside(s, off, fwd = 0) { const p = pathAt(s); return { x: p.x - p.dz * off + p.dx * fwd, z: p.z + p.dx * off + p.dz * fwd, yaw: p.yaw }; }
function nearSeg(segs, x, z) {
  let bd = 1e9, bs = 0, bx = 0, bz = 0;
  for (const q of segs) {
    const cx = (q.ax + q.bx) / 2 - x, cz = (q.az + q.bz) / 2 - z; if (cx * cx + cz * cz > (bd + q.l) * (bd + q.l)) continue; // too far to beat the best
    const u = clamp((x - q.ax) * q.dx + (z - q.az) * q.dz, 0, q.l), px = q.ax + q.dx * u, pz = q.az + q.dz * u, d = Math.hypot(x - px, z - pz); if (d < bd) { bd = d; bs = q.s0 + u; bx = px; bz = pz; }
  }
  return { d: bd, s: bs, x: bx, z: bz };
}
const nearPath = (x, z) => nearSeg(SEG, x, z);
const PORTAL = { x: 0, z: -400 };
const clearings = []; // {x, z, r}
function inClearing(x, z, pad = 0) { for (const c of clearings) if (Math.hypot(x - c.x, z - c.z) < c.r + pad) return true; return false; }
function allowed(x, z, pad = 0) { return nearPath(x, z).d < ROAM + pad || inClearing(x, z, pad); }
// side tracks: fainter deer paths that leave the trail and come back, round the far side of a camp
const TRACKS = [];
function track(list) { const p = polyline(list.map(([s, o]) => { const q = beside(s, o); return [q.x, q.z]; }), 1.5); TRACKS.push(p.seg); return p.seg; }
const nearTrack = (x, z) => { let d = 1e9; for (const t of TRACKS) d = Math.min(d, nearSeg(t, x, z).d); return d; };

/* ---------- ground, sky ---------- */
const snowTex = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#dfe7f4'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { g.fillStyle = 'hsla(220,35%,80%,.35)'; g.beginPath(); g.ellipse(rnd(0, w), rnd(0, h), rnd(6, 22), rnd(3, 8), rnd(0, 3), 0, 7); g.fill(); }
  for (let i = 0; i < 1400; i++) { g.fillStyle = `hsla(215,40%,${rnd(78, 100)}%,.55)`; g.fillRect(rnd(0, w), rnd(0, h), rnd(1, 3), rnd(1, 3)); }
}, [60, 150]);
const ground = mesh(new THREE.PlaneGeometry(240, 600), new THREE.MeshStandardMaterial({ map: snowTex, roughness: 1 }), 0, 0, -200);
ground.rotation.x = -Math.PI / 2;
// a flat ribbon along a line of steps, lying on the snow (the trodden trail and the deer paths)
function ribbon(segs, w, mat, y) {
  const pos = [], idx = [];
  const P0 = segs.map(q => [q.ax, q.az, q.dx, q.dz]); const lq = segs[segs.length - 1]; P0.push([lq.bx, lq.bz, lq.dx, lq.dz]);
  P0.forEach(([x, z, dx, dz], i) => { const wb = w * (.85 + .3 * Math.abs(Math.sin(i * 1.7))); pos.push(x + dz * wb / 2, y, z - dx * wb / 2, x - dz * wb / 2, y, z + dx * wb / 2); if (i) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.renderOrder = 1; scene.add(m); return m;
}
const trailM = new THREE.MeshStandardMaterial({ color: 0x9aa7c0, roughness: 1, transparent: true, opacity: .55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 });
const trackM = new THREE.MeshStandardMaterial({ color: 0xa9b5cc, roughness: 1, transparent: true, opacity: .32, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 });
ribbon(SEG, 3.4, trailM, .012);
// the frozen river and Clara's bridge behind the start
{
  const ice = mesh(new THREE.PlaneGeometry(360, 14), new THREE.MeshStandardMaterial({ color: 0x7f9ac4, roughness: .25, metalness: .2 }), 0, .02, 24); ice.rotation.x = -Math.PI / 2;
  const plank = L(0x5a3a22);
  for (let i = 0; i < 9; i++) mesh(new THREE.BoxGeometry(4.2, .25, 1.3), plank, 0, .6, 17.5 + i * 1.5);
  [-2.1, 2.1].forEach(x => mesh(new THREE.BoxGeometry(.25, 1.1, 14), plank, x, 1.1, 23.5));
}
const moon = mesh(new THREE.CircleGeometry(9, 24), B(0xdfe6ff, { fog: false }), -60, 80, -460); moon.lookAt(0, 0, -200);
const moonGlow = glowSprite(0x6f86d8, 80, .45); moonGlow.position.copy(moon.position); scene.add(moonGlow);
{
  const n = 360, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, e = rnd(.25, 1.45), r = 260; pos.set([Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r - 200], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xcfdcff, size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: .8 })));
}
const flakeN = 700, flakePos = new Float32Array(flakeN * 3), flakeV = new Float32Array(flakeN);
for (let i = 0; i < flakeN; i++) { flakePos.set([rnd(-30, 30), rnd(0, 22), rnd(-30, 30)], i * 3); flakeV[i] = rnd(.8, 1.8); }
const flakeGeo = new THREE.BufferGeometry(); flakeGeo.setAttribute('position', new THREE.BufferAttribute(flakePos, 3));
const flakes = new THREE.Points(flakeGeo, new THREE.PointsMaterial({ color: 0xeef4ff, size: .09, transparent: true, opacity: .85, depthWrite: false }));
flakes.frustumCulled = false; scene.add(flakes);

/* ---------- zones along the trail ---------- */
// s: distance along the trail, r: clearing radius. Rats are spawned when you get near.
// quiet zones are lone patrols walking the trail between the camps: no banner, no clearing.
const ZONES = [
  { id: 'camp', name: 'The fallen camp', s: 64, r: 13 },
  { id: 'trailA', name: 'The trail', s: 108, r: 0, quiet: true },
  { id: 'pond', name: 'The frozen pond', s: 150, r: 0, hint: 'Out on the open ice they can see you from far off. Keep to the trees.' },
  { id: 'ravine', name: 'The ravine', s: 205, r: 9, hint: 'They watch the cut. The paths behind the rock walls are quieter.' },
  { id: 'lookout', name: 'The lookout', s: 262, r: 18 },
  { id: 'toys', name: 'The toy graveyard', s: 318, r: 15 },
  { id: 'convoy', name: 'The sled convoy', s: 395, r: 17 },
  { id: 'trailB', name: 'The trail', s: 436, r: 0, quiet: true },
  { id: 'gauntlet', name: 'The stockade', s: 478, r: 12, hint: 'Riflemen watch the gate. Somewhere along the wall there is a gap.' },
  { id: 'portal', name: 'The portal', s: 0, r: 23 }
];
const Z = id => ZONES.find(z => z.id === id);
const CP_S = 352; // the checkpoint banner
ZONES.forEach(z => { if (z.id === 'portal') { z.s = PATHL - 4; z.x = PORTAL.x; z.z = PORTAL.z + 9; } else { const p = pathAt(z.s); z.x = p.x; z.z = p.z; } if (z.r) clearings.push({ x: z.x, z: z.z, r: z.r }); });
clearings.push({ x: 0, z: 8, r: 9 }); // the riverbank start
// the frozen pond, to the left of the trail: open ice where you are easy to see, with a deer path round its far shore
const POND = beside(Z('pond').s, -13); POND.r = 8.5;
clearings.push({ x: POND.x, z: POND.z, r: 11 });
const onIce = (x, z) => Math.hypot(x - POND.x, z - POND.z) < POND.r;
track([[126, -2], [134, -10], [142, -22], [150, -24.5], [158, -22], [166, -10], [173, -2]]);
// behind both rock walls of the ravine, a path through the trees
track([[170, 2], [177, 9], [183, 16], [192, 18.5], [205, 19.5], [218, 18.5], [227, 16], [233, 9], [240, 2]]);
track([[170, -2], [177, -9], [183, -16], [192, -18.5], [205, -19.5], [218, -18.5], [227, -16], [233, -9], [240, -2]]);
// round the back of the sled convoy, and the long way round to the gap in the stockade
track([[378, 4], [386, 21], [400, 23], [413, 20], [420, 4]]);
track([[458, -3], [466, -16], [478, -20], [490, -16], [498, -3]]);

/* ---------- drawing the forest in chunks ---------- */
// trees, rocks and bushes are drawn as instanced copies, gathered in squares of the map; a square far beyond the fog is
// hidden, so a phone only draws the trees around you
const CHUNK = 40, chunks = new Map(), IK = {};
function chunkAt(x, z) {
  const ix = Math.floor(x / CHUNK), iz = Math.floor(z / CHUNK), k = ix * 1000 + iz;
  let c = chunks.get(k); if (!c) { c = { g: new THREE.Group(), x: (ix + .5) * CHUNK, z: (iz + .5) * CHUNK, inst: {} }; scene.add(c.g); chunks.set(k, c); }
  return c;
}
const ikind = (name, geo, mat) => IK[name] = { geo, mat };
const _dm = new THREE.Object3D();
function copyAt(k, x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) {
  const c = chunkAt(x, z); _dm.position.set(x, y, z); _dm.rotation.set(rx, ry, rz); _dm.scale.set(sx, sy, sz); _dm.updateMatrix();
  (c.inst[k] || (c.inst[k] = [])).push(_dm.matrix.clone());
}
function buildChunks() {
  for (const c of chunks.values()) for (const k in c.inst) {
    const arr = c.inst[k], geo = IK[k].geo.clone();
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(c.x, 6, c.z), CHUNK * .75 + 10);
    const im = new THREE.InstancedMesh(geo, IK[k].mat, arr.length); arr.forEach((m, i) => im.setMatrixAt(i, m));
    im.userData.keepCull = true; c.g.add(im);
  }
}
function cullChunks() { const cx = camera.position.x, cz = camera.position.z; for (const c of chunks.values()) c.g.visible = Math.hypot(c.x - cx, c.z - cz) < 82; }

/* ---------- forest ---------- */
// three kinds of tree: tall pines with bare trunks you can walk between (their branches start above your head),
// young firs, bushy right down to the snow, that hide you and that you walk round, and the thick wall of old pines
// at the edge of the forest
const trees = [], tgrid = new Map(), blocks = [];
const gk = (ix, iz) => (ix + 200) * 1000 + iz + 200;
function gridAdd(t) { const k = gk(Math.floor(t.x / CELL), Math.floor(t.z / CELL)); if (!tgrid.has(k)) tgrid.set(k, []); tgrid.get(k).push(t); }
function addCol(x, z, r, h, y0 = 0) { const t = { x, z, r, h, y0, s: 0, blk: 1 }; gridAdd(t); blocks.push(t); return t; }
function nearTree(x, z, r) { let hit = false; const ix = Math.floor(x / CELL), iz = Math.floor(z / CELL); for (let a = -1; a <= 1 && !hit; a++) for (let b = -1; b <= 1 && !hit; b++) { const c = tgrid.get(gk(ix + a, iz + b)); if (c) for (const t of c) if (Math.hypot(x - t.x, z - t.z) < r + t.r) { hit = true; break; } } return hit; }
ikind('trunk', new THREE.CylinderGeometry(1, 1, 1, 6), L(0x2a1a12)); ikind('fol', new THREE.ConeGeometry(1, 1, 7), L(0x10301f)); ikind('tcap', new THREE.ConeGeometry(1, 1, 7), L(0xe6edf8));
ikind('fol2', new THREE.ConeGeometry(1, 1, 7), L(0x14382a));
const TIERS = [[2.0, 2.8, 2.6], [1.55, 2.4, 4.1], [1.05, 2.0, 5.5]];
// kind: 'pine' (tall, bare trunk), 'fir' (bushy to the ground), 'wall' (the edge of the forest)
function plantTree(x, z, s, k) {
  const lift = k === 'pine' ? 1.7 * s : k === 'fir' ? -1.0 * s : 0;
  const t = { x, z, s, k, r: k === 'fir' ? 1.45 * s : k === 'pine' ? .42 * s : .5 * s,
    tr: k === 'fir' ? 0 : .38 * s, th: k === 'fir' ? 0 : 1.9 * s + lift, fr: k === 'fir' ? 1.35 * s : 1.2 * s, fb: k === 'fir' ? 0 : 1.6 * s + lift, ft: 7 * s + lift };
  trees.push(t); gridAdd(t);
  const ry = srnd() * 6, CS = .45, fk = k === 'fir' ? 'fol2' : 'fol';
  if (k !== 'fir') copyAt('trunk', x, (.9 * s + lift / 2), z, .3 * s, 1.8 * s + lift, .3 * s, ry);
  TIERS.forEach(([r, h, y]) => {
    copyAt(fk, x, y * s + lift, z, r * s, h * s, r * s, ry);
    copyAt('tcap', x, (y + h / 2 - CS * h / 2 + .03) * s + lift, z, r * CS * s * 1.05, h * CS * s, r * CS * s * 1.05, ry);
  });
  return t;
}
function plantForest() {
  // the edge of the forest: dense old pines from ROAM out, so the open woods have a wall round them
  for (let gx = -96; gx <= 96; gx += 3.3) for (let gz = 46; gz >= -440; gz -= 3.3) {
    const x = gx + (srnd() - .5) * 2.6, z = gz + (srnd() - .5) * 2.6, d = nearPath(x, z).d;
    if (z > 15.5 && z < 33) continue; // the river
    if (d < ROAM + 1.2 || d > ROAM + 26 || inClearing(x, z, 1.4)) continue;
    if (srnd() < .14 || nearTree(x, z, .4)) continue;
    plantTree(x, z, .8 + srnd() * .8, 'wall');
  }
  // the open woods: tall pines far enough apart to walk between, and a few young firs
  for (let gx = -64; gx <= 64; gx += 4.3) for (let gz = 40; gz >= -430; gz -= 4.3) {
    const x = gx + (srnd() - .5) * 3, z = gz + (srnd() - .5) * 3, d = nearPath(x, z).d;
    if (z > 14 && z < 33) continue;
    if (d < HALFW + 1.2 || d > ROAM - .5 || inClearing(x, z, 1.6) || nearTrack(x, z) < 2.4) continue;
    const fir = srnd() < .2, s = fir ? .65 + srnd() * .3 : 1 + srnd() * .5;
    if (srnd() < (d < 9 ? .45 : .18)) continue; // thinner near the trail
    if (nearTree(x, z, fir ? 1.5 : 1.7) || bushes.some(b => Math.hypot(x - b.x, z - b.z) < b.r + 1)) continue;
    plantTree(x, z, s, fir ? 'fir' : 'pine');
  }
}

/* ---------- cover: rocks, logs, stumps, toy blocks, snowbanks, bushes ---------- */
const bushes = [];
const rockM = [L(0x5b6270), L(0x4a505c), L(0x666b78)], snowM = L(0xe6edf8), barkM = L(0x3d2617), ringM = L(0xb08a5a);
const rockGeo = new THREE.DodecahedronGeometry(1, 0), capGeo = new THREE.SphereGeometry(1, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2);
const letters = 'NUTCRACKERSUGARPLUM', blockCols = ['#b3122e', '#2f5fbf', '#1f7a4a', '#e8a33a', '#6a2fbf'];
const blockMats = letters.split('').map((ch, i) => new THREE.MeshLambertMaterial({ map: canvasTex(64, 64, (g) => { g.fillStyle = blockCols[i % 5]; g.fillRect(0, 0, 64, 64); g.strokeStyle = '#f6ecd9'; g.lineWidth = 5; g.strokeRect(4, 4, 56, 56); g.fillStyle = '#f6ecd9'; g.font = '900 40px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 32, 35); }) }));
const boxGeo = new THREE.BoxGeometry(1.6, 1.6, 1.6);
const tang = a => [Math.cos(a), Math.sin(a)];
const bushM = [L(0x16402a), L(0x1d4a30), L(0x123522)], bushGeo = new THREE.IcosahedronGeometry(1, 1);
ikind('rock0', rockGeo, rockM[0]); ikind('rock1', rockGeo, rockM[1]); ikind('rock2', rockGeo, rockM[2]); ikind('cap', capGeo, snowM);
ikind('bush0', bushGeo, bushM[0]); ikind('bush1', bushGeo, bushM[1]); ikind('bush2', bushGeo, bushM[2]);
function boulder(x, z, r) {
  copyAt('rock' + Math.floor(srnd() * 3), x, r * .55, z, r, r * .85, r * (.8 + srnd() * .4), srnd() * 3, srnd() * 3);
  copyAt('cap', x, r * .92, z, r * .72, r * .32, r * .68);
  return addCol(x, z, r * .95, r * 1.4);
}
function fallenLog(x, z, a, len) {
  const [tx, tz] = tang(a), par = chunkAt(x, z).g;
  const lg = mesh(new THREE.CylinderGeometry(.6, .72, len, 8), barkM, x, .62, z, par); lg.rotation.set(0, -a, Math.PI / 2);
  [-1, 1].forEach(sg => { const e = mesh(new THREE.CircleGeometry(.62, 8), ringM, x + tx * sg * len / 2, .62, z + tz * sg * len / 2, par); e.lookAt(x + tx * sg * len, .62, z + tz * sg * len); });
  const sn = mesh(new THREE.BoxGeometry(len * .88, .14, .62), snowM, x, 1.24, z, par); sn.rotation.y = -a;
  for (let d = -len / 2 + .6; d <= len / 2 - .6 + 1e-6; d += 1.0) addCol(x + tx * d, z + tz * d, .8, 1.3);
}
function stump(x, z) {
  const par = chunkAt(x, z).g;
  mesh(new THREE.CylinderGeometry(.85, 1.0, 1.3, 9), barkM, x, .65, z, par);
  const top = mesh(new THREE.CircleGeometry(.86, 9), ringM, x, 1.31, z, par); top.rotation.x = -Math.PI / 2;
  copyAt('cap', x + .15, 1.3, z, .55, .18, .5);
  addCol(x, z, 1.05, 1.3);
}
function toyBlock(x, z, y = .8, a = 0) { const b = mesh(boxGeo, blockMats[Math.floor(srnd() * blockMats.length)], x, y, z); b.rotation.y = a; return b; }
function snowbank(x, z, a) {
  const [tx, tz] = tang(a);
  const m = mesh(new THREE.SphereGeometry(1, 10, 6), snowM, x, 0, z, chunkAt(x, z).g); m.scale.set(2.6, 1.15, 1.5); m.rotation.y = -a;
  [-1.3, 0, 1.3].forEach(d => addCol(x + tx * d, z + tz * d, 1.2, 1.1));
}
function bush(x, z, r = 1.7) {
  for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283 + srnd(), d = i ? r * .45 : 0; copyAt('bush' + (i % 3), x + Math.cos(a) * d, r * .55, z + Math.sin(a) * d, r * .75, r * .62, r * .75, srnd() * 3); }
  for (let i = 0; i < 3; i++) { const a = srnd() * 6.283; copyAt('cap', x + Math.cos(a) * r * .3, r * .92, z + Math.sin(a) * r * .3, r * .45, r * .16, r * .4); }
  bushes.push({ x, z, r: r * 1.05 }); STEALTH.hide(x, z, r * 1.05);
}
const freeSpot = (x, z, r, clr = true) => !nearTree(x, z, r) && !bushes.some(b => Math.hypot(x - b.x, z - b.z) < b.r + r) && !(clr && inClearing(x, z, 1));
// cover along the trail, both sides, plus bushes to hide in
function scatterCover() {
  for (let s = 14; s < PATHL - 30; s += 7 + srnd() * 5) {
    const side = srnd() < .5 ? -1 : 1, off = side * (5 + srnd() * 4), p = beside(s, off);
    if (Math.hypot(p.x - pathAt(CP_S).x, p.z - pathAt(CP_S).z) < 4 || !freeSpot(p.x, p.z, 1.6, false)) continue;
    const k = srnd(), a = Math.atan2(pathAt(s).dz, pathAt(s).dx);
    if (k < .22) boulder(p.x, p.z, 1.1 + srnd() * .6);
    else if (k < .4) fallenLog(p.x, p.z, a + (srnd() - .5) * .6, 3.5 + srnd() * 2);
    else if (k < .52) stump(p.x, p.z);
    else if (k < .64) snowbank(p.x, p.z, a);
    else bush(p.x, p.z, 1.5 + srnd() * .5);
    const q = beside(s + 3, -side * (5 + srnd() * 3.5)); if (srnd() < .55 && freeSpot(q.x, q.z, 1.5, false)) bush(q.x, q.z, 1.4 + srnd() * .6);
  }
  // out in the woods: thickets of bushes and young firs to hide in, rocks, logs and stumps to duck behind
  for (let i = 0; i < 150; i++) {
    const s = 10 + srnd() * (PATHL - 40), side = srnd() < .5 ? -1 : 1, p = beside(s, side * (9 + srnd() * (ROAM - 12)));
    if (!freeSpot(p.x, p.z, 2.2) || nearTrack(p.x, p.z) < 2) continue;
    const k = srnd(), a = srnd() * 6.283;
    if (k < .34) { // a thicket: a ring of bushes round a little hollow
      const n = 2 + Math.floor(srnd() * 3);
      for (let j = 0; j < n; j++) { const b = j / n * 6.283 + a, q = { x: p.x + Math.cos(b) * 2.1, z: p.z + Math.sin(b) * 2.1 }; if (!nearTree(q.x, q.z, 1.2)) bush(q.x, q.z, 1.4 + srnd() * .5); }
      if (srnd() < .6) { const q = { x: p.x + Math.cos(a + 3) * 3.8, z: p.z + Math.sin(a + 3) * 3.8 }; if (!nearTree(q.x, q.z, 1.6)) plantTree(q.x, q.z, .7 + srnd() * .25, 'fir'); }
    }
    else if (k < .55) boulder(p.x, p.z, 1.2 + srnd() * .9);
    else if (k < .7) fallenLog(p.x, p.z, a, 4 + srnd() * 3);
    else if (k < .8) stump(p.x, p.z);
    else if (k < .88) { boulder(p.x, p.z, 1.6 + srnd() * .5); const q = { x: p.x + Math.cos(a) * 2.6, z: p.z + Math.sin(a) * 2.6 }; boulder(q.x, q.z, 1.1 + srnd() * .4); } // a pair of rocks
    else bush(p.x, p.z, 1.6 + srnd() * .4);
  }
}
// the trail's markers: the scouts tied red ribbons round trunks beside the trail, so you can find it again from the woods
function markTrail() {
  ikind('ribbon', new THREE.CylinderGeometry(1, 1, 1, 7, 1, true), L(0xd4213a, { side: THREE.DoubleSide }));
  for (let s = 20; s < PATHL - 20; s += 15) {
    let best = null, bd = 1e9; const p = pathAt(s);
    nearCells(p.x, p.z, t => { if (t.blk || t.k !== 'pine') return; const d = Math.hypot(t.x - p.x, t.z - p.z); if (d < 9 && d < bd) { bd = d; best = t; } });
    if (best) copyAt('ribbon', best.x, 1.7, best.z, best.r * .78, .22, best.r * .78);
  }
}

/* ---------- set pieces ---------- */
const kegs = [], plumSpots = [];
const kegM = L(0x6a3a1c), hoopM = M(0x2b2f3a, { metalness: .6, roughness: .4 }), kegTop = canvasTex(64, 64, (g) => { g.fillStyle = '#7a4520'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#f2d24a'; g.font = '900 34px Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('!', 32, 34); });
function keg(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  mesh(new THREE.CylinderGeometry(.42, .42, 1.0, 10), kegM, 0, .5, 0, g).scale.set(1, 1, 1);
  [.18, .82].forEach(y => mesh(new THREE.CylinderGeometry(.45, .45, .07, 10), hoopM, 0, y, 0, g));
  const top = mesh(new THREE.CircleGeometry(.42, 10), new THREE.MeshLambertMaterial({ map: kegTop }), 0, 1.01, 0, g); top.rotation.x = -Math.PI / 2;
  const fuse = mesh(new THREE.CylinderGeometry(.02, .02, .25, 4), M(0xd8c8a0), .15, 1.12, 0, g);
  const k = { x, z, g, alive: true }; kegs.push(k); return k;
}
function campfire(x, z) {
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; mesh(rockGeo, rockM[i % 3], x + Math.cos(a) * .9, .15, z + Math.sin(a) * .9).scale.setScalar(.3); }
  for (let i = 0; i < 3; i++) { const lg = mesh(new THREE.CylinderGeometry(.1, .12, 1.3, 5), barkM, x, .2, z); lg.rotation.set(Math.PI / 2 - .3, i * 2.1, 0); }
  const f1 = mesh(new THREE.ConeGeometry(.45, 1.2, 6), B(0xff7a1a), x, .7, z), f2 = mesh(new THREE.ConeGeometry(.25, .8, 5), B(0xffe08a), x, .55, z);
  const halo = glowSprite(0xff9a40, 4.5, .8); halo.position.set(x, 1, z); scene.add(halo);
  const em = { x, y: 1.4, z, i: 2.6, r: 16, ph: srnd() * 6, f1, f2, halo, on: () => true }; emitters.push(em);
  addCol(x, z, .9, .8);
  return em;
}
function tent(x, z, a) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = a; scene.add(g);
  const c = mesh(new THREE.ConeGeometry(2.1, 2.8, 4, 1, true), new THREE.MeshLambertMaterial({ color: 0xb3122e, side: THREE.DoubleSide }), 0, 1.4, 0, g); c.rotation.y = Math.PI / 4;
  const s = mesh(new THREE.ConeGeometry(1.2, 1.0, 4), snowM, 0, 2.55, 0, g); s.rotation.y = Math.PI / 4;
  mesh(new THREE.CylinderGeometry(.04, .04, .8, 4), M(0xe8b84a), 0, 3.1, 0, g);
  addCol(x, z, 1.7, 2.6);
}
// the rat banner: a grey flag with a crowned rat skull, swapped for the nutcracker's flag in the ending
const ratFlagTex = canvasTex(128, 96, (g) => { g.fillStyle = '#3a3a44'; g.fillRect(0, 0, 128, 96); g.fillStyle = '#c8ccd6'; g.beginPath(); g.ellipse(64, 54, 22, 18, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(52, 70); g.lineTo(64, 90); g.lineTo(76, 70); g.fill(); g.fillStyle = '#3a3a44'; g.beginPath(); g.arc(55, 52, 5, 0, 7); g.arc(73, 52, 5, 0, 7); g.fill(); g.fillStyle = '#e8b84a'; g.beginPath(); g.moveTo(44, 36); g.lineTo(50, 20); g.lineTo(57, 32); g.lineTo(64, 16); g.lineTo(71, 32); g.lineTo(78, 20); g.lineTo(84, 36); g.fill(); });
const nutFlagTex = canvasTex(128, 96, (g) => { g.fillStyle = '#b3122e'; g.fillRect(0, 0, 128, 96); g.fillStyle = '#e8b84a'; g.fillRect(0, 40, 128, 16); g.fillRect(56, 0, 16, 96); g.fillStyle = '#f6f0f2'; g.beginPath(); g.arc(64, 48, 14, 0, 7); g.fill(); g.fillStyle = '#1a1a1a'; g.fillRect(55, 30, 18, 14); });
function flag(x, z, tex, h = 4) {
  mesh(new THREE.CylinderGeometry(.06, .07, h, 5), L(0x4a2e1c), x, h / 2, z);
  const m = mesh(new THREE.PlaneGeometry(1.8, 1.3), new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide }), x + .95, h - .75, z);
  return m;
}
function sled(x, z, a) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = a; scene.add(g);
  const gb = L(0x9a5a2a), icing = L(0xf4f0e6);
  mesh(new THREE.BoxGeometry(1.8, .7, 3.4), gb, 0, .75, 0, g);
  mesh(new THREE.BoxGeometry(1.86, .1, 3.46), icing, 0, 1.12, 0, g);
  [-.8, .8].forEach(sx => { const r = mesh(new THREE.TorusGeometry(1.9, .07, 4, 12, Math.PI * .5), icing, sx, .15, -.2, g); r.rotation.set(0, Math.PI / 2, Math.PI); });
  mesh(new THREE.BoxGeometry(1.2, .6, 1.2), L(0x5a3a22), 0, 1.45, .6, g);
  mesh(new THREE.BoxGeometry(1.0, .5, 1.0), L(0xe8c86a), .1, 1.4, -.8, g);
  const [tx, tz] = [Math.sin(a), Math.cos(a)];
  [-1.1, 0, 1.1].forEach(d => addCol(x + tx * d, z + tz * d, 1.05, 1.5));
}
// the candy cane portal at the end of the trail
const portal = {};
{
  const cane = new THREE.MeshStandardMaterial({ map: stripeTex('#f6f0f2', '#d4213a', [1, 4]), roughness: .5 }), PZ = PORTAL.z;
  [-2.6, 2.6].forEach(x => { mesh(new THREE.CylinderGeometry(.36, .42, 4.8, 10), cane, x, 2.4, PZ); addCol(x, PZ, .5, 4.8); });
  mesh(new THREE.TorusGeometry(2.6, .34, 8, 20, Math.PI), cane, 0, 4.8, PZ);
  const shim = additive(0xff8ad8, { opacity: .1 });
  mesh(new THREE.PlaneGeometry(4.6, 4.8), shim, 0, 2.4, PZ); mesh(new THREE.CircleGeometry(2.3, 18, 0, Math.PI), shim, 0, 4.8, PZ);
  portal.mat = shim; portal.glow = glowSprite(0xff8ad8, 9, .18); portal.glow.position.set(0, 3, PZ); scene.add(portal.glow);
  portal.flag = flag(3.6, PZ + 1.2, ratFlagTex, 5.2);
  // rat junk piled against the portal
  for (let i = 0; i < 4; i++) toyBlock(-4.6 + i * .2, PZ + 1 + (i % 2) * 1.7, .8 + Math.floor(i / 2) * 1.6, srnd());
  addCol(-4.4, PZ + 1.8, 1.4, 3.2);
}
const goldM2 = M(0xe8b84a, { metalness: .7, roughness: .3 });
// the fallen camp: tent, drum, broken cannon, and the scoped silenced pistol
const pickups = [];
{
  const z0 = Z('camp'), t = beside(z0.s - 24, -5.2);
  tent(t.x, t.z, .4);
  const d = beside(z0.s - 26, 1.9);
  const drum = new THREE.Group(); drum.position.set(d.x, 0, d.z); scene.add(drum);
  mesh(new THREE.CylinderGeometry(.55, .55, .8, 12), M(0xb3122e), 0, .4, 0, drum);
  [.05, .75].forEach(y => mesh(new THREE.CylinderGeometry(.58, .58, .08, 12), M(0xe8b84a, { metalness: .6, roughness: .3 }), 0, y, 0, drum));
  mesh(new THREE.CircleGeometry(.55, 12), M(0xf3ead6), 0, .81, 0, drum).rotation.x = -Math.PI / 2;
  addCol(d.x, d.z, .6, .8);
  pickups.push({ id: 'pistol', x: d.x, z: d.z, y: 1.15 });
  const fl = beside(z0.s - 30, -2.5); flag(fl.x, fl.z, nutFlagTex, 3.2);
  const cb = beside(z0.s - 21, 4.5); mesh(new THREE.CylinderGeometry(.22, .3, 1.6, 8), M(0x2b2f3a, { metalness: .5 }), cb.x, .35, cb.z).rotation.set(1.4, .6, 0);
  [-1, 1].forEach(s => mesh(new THREE.TorusGeometry(.4, .07, 4, 10), L(0x5a3a22), cb.x + s * .4, .4, cb.z).rotation.y = Math.PI / 2 + .6);
  { const dead = campfire(beside(z0.s - 22, -1).x, beside(z0.s - 22, -1).z); dead.f1.visible = dead.f2.visible = dead.halo.visible = false; emitters.pop(); } // the camp's fire is long out
  plumSpots.push(beside(z0.s - 23, -3.6));
  clearings.push({ x: beside(z0.s - 25, 0).x, z: beside(z0.s - 25, 0).z, r: 8 });
  // the camp proper further up, where the first rats loiter
  campfire(z0.x + 2, z0.z);
  const tb = beside(z0.s + 2, 6.5); for (let i = 0; i < 3; i++) toyBlock(tb.x + (i - 1) * 1.7, tb.z, .8, .2);
  addCol(tb.x, tb.z, 2.4, 1.6);
  keg(z0.x + 3.6, z0.z + 1.2);
  [[-6, -9], [8, 10], [12, -8]].forEach(([s, o]) => { const p = beside(z0.s + s, o); bush(p.x, p.z, 1.7); });
}
// walls that rats have to walk round: each is a line with the ends a rat may go round (see walkTo)
const WALLS = [];
function wallLine(s, o0, o1, open0, open1, sAlong = 0, push = 1.5) { // across the trail at s (sAlong 0), or along it from s to sAlong at offset o0
  const a = sAlong ? beside(s, o0) : beside(s, o0), b = sAlong ? beside(sAlong, o0) : beside(s, o1);
  WALLS.push({ ax: a.x, az: a.z, bx: b.x, bz: b.z, open: [open0, open1], push });
}
// the frozen pond: open ice beside the trail, with a rat fishing through a hole in it
{
  const ice = mesh(new THREE.CircleGeometry(POND.r, 36), new THREE.MeshStandardMaterial({ color: 0x86a2cc, roughness: .2, metalness: .25 }), POND.x, .015, POND.z); ice.rotation.x = -Math.PI / 2;
  const shine = mesh(new THREE.RingGeometry(POND.r * .35, POND.r * .62, 24, 1, .6, 1.4), additive(0xcfe2ff, { opacity: .12 }), POND.x, .02, POND.z); shine.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, r = POND.r + .5 + srnd() * .6; copyAt('cap', POND.x + Math.cos(a) * r, 0, POND.z + Math.sin(a) * r, 1 + srnd() * .6, .35 + srnd() * .25, .8); }
  const hole = beside(Z('pond').s + 2, -11); POND.hole = hole;
  mesh(new THREE.CircleGeometry(.55, 12), B(0x0b1426), hole.x, .03, hole.z).rotation.x = -Math.PI / 2;
  const rod = mesh(new THREE.CylinderGeometry(.025, .025, 1.6, 4), L(0x5a3a22), hole.x + .5, .55, hole.z); rod.rotation.z = .9;
  mesh(new THREE.CylinderGeometry(.22, .18, .35, 8), M(0x6a7280, { metalness: .4 }), hole.x - .8, .18, hole.z + .3); // a bucket
  // a lantern on a pole on the near shore lights the trail as it skirts the ice
  const lp = beside(Z('pond').s - 3, -3.2);
  mesh(new THREE.CylinderGeometry(.06, .07, 2.4, 5), L(0x4a2e1c), lp.x, 1.2, lp.z);
  mesh(new THREE.BoxGeometry(.24, .3, .24), B(0xffd27a), lp.x, 2.5, lp.z);
  const g = glowSprite(0xffb050, 2.6, .8); g.position.set(lp.x, 2.5, lp.z); scene.add(g);
  emitters.push({ x: lp.x, y: 2.5, z: lp.z, i: 1.6, r: 12, ph: 1, on: () => true });
  // rocks and bushes round the far shore, beside the deer path
  [[136, -21], [146, -27], [158, -25], [166, -18]].forEach(([s, o], i) => { const p = beside(s, o); i % 2 ? bush(p.x, p.z, 1.8) : boulder(p.x, p.z, 1.5); });
  [[131, 6], [142, 7], [161, 6.5]].forEach(([s, o]) => { const p = beside(s, o); bush(p.x, p.z, 1.6); });
  plumSpots.push(beside(158, -24));
}
// the ravine: the trail runs through a cut between two walls of rock; a path through the trees runs round the back of each wall
{
  const z1 = Z('ravine');
  for (const sg of [-1, 1]) {
    for (let s = z1.s - 19; s <= z1.s + 19; s += 2.7) for (const o of [6.4, 9.0, 11.6]) {
      const p = beside(s + (srnd() - .5) * 1.2, sg * (o + (srnd() - .5) * .8)); boulder(p.x, p.z, 1.6 + srnd() * .7);
    }
    wallLine(z1.s - 22, sg * 9, 0, true, true, z1.s + 22, 2.5);
    // two tall spires of rock on each wall
    [-9, 8].forEach(ds => { const p = beside(z1.s + ds, sg * 8.6), r = 2.4; copyAt('rock1', p.x, r * 1.1, p.z, r * .9, r * 1.9, r * .9, srnd() * 3); copyAt('cap', p.x, r * 2.05, p.z, r * .55, r * .3, r * .55); addCol(p.x, p.z, r * .9, r * 3); });
  }
  // the flank paths: a little fire on the left one, a powder keg cache on the right one
  const lf = beside(z1.s + 1, -18.5); campfire(lf.x, lf.z); z1.flankFire = lf;
  [[-6, 19.5], [-4.8, 20.2]].forEach(([s, o]) => { const p = beside(z1.s + s, o); keg(p.x, p.z); });
  [[-12, -15], [10, -21], [-10, 21], [6, 15.5], [14, 21]].forEach(([s, o]) => { const p = beside(z1.s + s, o); bush(p.x, p.z, 1.7); });
  [[-6, 3], [7, -3.4]].forEach(([s, o]) => { const p = beside(z1.s + s, o); bush(p.x, p.z, 1.5); });
  plumSpots.push(beside(z1.s + 14, -18));
}
// the lookout: a toy block tower with a sniper rat on top, a fire with sleeping rats and a horn rat
const TOWER = {};
{
  const z2 = Z('lookout'), t = beside(z2.s + 4, 9.5);
  Object.assign(TOWER, { x: t.x, z: t.z, h: 4.8 });
  [[0, .8], [0, 2.4], [0, 4.0]].forEach(([d, y], i) => { toyBlock(t.x - .85, t.z - .85, y, i * .3); toyBlock(t.x + .85, t.z - .85, y, i * .2); toyBlock(t.x - .85, t.z + .85, y, i * .4); toyBlock(t.x + .85, t.z + .85, y, i * .1); });
  addCol(t.x, t.z, 2.1, 4.8);
  const rail = L(0x5a3a22);
  [[-1.7, 0], [1.7, 0], [0, -1.7], [0, 1.7]].forEach(([x, z]) => mesh(new THREE.BoxGeometry(x ? .12 : 3.4, .5, z ? .12 : 3.4), rail, t.x + x, 5.05, t.z + z));
  flag(t.x + 1.6, t.z + 1.6, ratFlagTex, 7.2);
  const f = beside(z2.s + 6, -2); campfire(f.x, f.z); z2.fire = f;
  keg(f.x + 2.4, f.z + 1.6); keg(f.x + 3.1, f.z + .9);
  tent(beside(z2.s + 13, -8).x, beside(z2.s + 13, -8).z, 1.2);
  [[-8, -6], [-4, 7], [10, 4], [12, -7], [-2, -15], [6, 16]].forEach(([s, o]) => { const p = beside(z2.s + s, o); bush(p.x, p.z, 1.8); });
  plumSpots.push(beside(z2.s + 16, 4));
}
// the toy graveyard: giant toys from an old battle, half buried in the snow. Climb the small blocks onto the big ones.
const BIG = []; // tops you can stand on: {x, z, h}
{
  const z3 = Z('toys'), bigGeo = new THREE.BoxGeometry(3.2, 3.2, 3.2);
  const big = (x, z, y, a) => { const b = mesh(bigGeo, blockMats[Math.floor(srnd() * blockMats.length)], x, y, z); b.rotation.y = a; return b; };
  // a stack of two big blocks with steps up, a horn rat keeps watch on top
  const st = beside(z3.s + 3, 8.5); big(st.x, st.z, 1.6, .2); big(st.x, st.z, 4.8, .5); addCol(st.x, st.z, 2.1, 6.4); BIG.push({ x: st.x, z: st.z, h: 6.4 });
  const s1 = beside(z3.s + 3, 5.2); big(s1.x, s1.z, 1.6, .1); addCol(s1.x, s1.z, 2.0, 3.2);
  const s0 = beside(z3.s + 1, 3.6); toyBlock(s0.x, s0.z, .8, .4); addCol(s0.x, s0.z, 1.0, 1.6);
  // lone big blocks to weave between
  [[-8, 5], [-4, -7], [3, -5.8], [12, 4], [-12, -4], [19, -5]].forEach(([s, o], i) => { const p = beside(z3.s + s, o); big(p.x, p.z, 1.6, srnd() * 3); addCol(p.x, p.z, 2.0, 3.2); if (i === 1) { const q = beside(z3.s + s + 2.4, o + 1); toyBlock(q.x, q.z, .8, .3); addCol(q.x, q.z, 1.0, 1.6); } });
  // a giant drum lying on its side
  { const p = beside(z3.s - 3, -9), a = pathAt(z3.s).yaw + .9, g = new THREE.Group(); g.position.set(p.x, 2.3, p.z); g.rotation.y = a; scene.add(g);
    const c = mesh(new THREE.CylinderGeometry(2.3, 2.3, 4.2, 16, 1, true), new THREE.MeshLambertMaterial({ color: 0xb3122e, side: THREE.DoubleSide }), 0, 0, 0, g); c.rotation.z = Math.PI / 2;
    [-2.1, 2.1].forEach(x => { const r = mesh(new THREE.TorusGeometry(2.3, .16, 5, 18), goldM2, x, 0, 0, g); r.rotation.y = Math.PI / 2; });
    const skin = mesh(new THREE.CircleGeometry(2.25, 16), L(0xf3ead6), 2.1, 0, 0, g); skin.rotation.y = Math.PI / 2;
    const [tx, tz] = [Math.cos(-a), Math.sin(-a)]; [-1.4, 0, 1.4].forEach(d => addCol(p.x + tx * d, p.z + tz * d, 2.2, 4.6));
    z3.drum = { x: p.x - tx * 3.4, z: p.z - tz * 3.4 }; }
  // a fallen giant toy soldier, face down in the snow
  { const p = beside(z3.s + 10, -9.5), a = pathAt(z3.s + 10).yaw + .2, g = new THREE.Group(); g.position.set(p.x, 0, p.z); g.rotation.y = a; scene.add(g);
    const red = L(0x8f1426), white = L(0xd8d0c0), black = L(0x16161c), gold = goldM2;
    mesh(new THREE.BoxGeometry(2.4, 1.6, 3.2), red, 0, .8, 0, g); mesh(new THREE.BoxGeometry(2.5, .3, .5), gold, 0, 1.0, 1.4, g);
    [-.6, .6].forEach(x => mesh(new THREE.BoxGeometry(.9, 1.1, 3.4), white, x, .55, -3.2, g));
    mesh(new THREE.BoxGeometry(1.8, 1.5, 1.8), L(0xe8c8a8), 0, .75, 2.6, g); const hat = mesh(new THREE.CylinderGeometry(1.0, 1.0, 2.2, 10), black, 0, .9, 4.4, g); hat.rotation.x = Math.PI / 2;
    const [tx, tz] = [Math.sin(a), Math.cos(a)]; [-3.6, -1.8, 0, 2.2, 4.2].forEach(d => addCol(p.x + tx * d, p.z + tz * d, 1.5, d > 3 ? 1.9 : 1.6)); }
  [[-2, -12], [4, 11], [-10, 12], [10, -14], [0, 14], [-14, 10]].forEach(([s, o]) => { const p = beside(z3.s + s, o); bush(p.x, p.z, 1.7); });
  plumSpots.push(beside(z3.s - 12, 9));
}
// the checkpoint: a nutcracker banner left in the snow by a scout
const CPPOS = beside(CP_S, 2.4);
const cpFlag = flag(CPPOS.x, CPPOS.z, nutFlagTex, 3.4);
const cpGlow = glowSprite(0xe8b84a, 3, .5); cpGlow.position.set(CPPOS.x, 2.6, CPPOS.z); scene.add(cpGlow);
// the sled convoy: parked gingerbread sleds, supply crates and powder kegs
{
  const z3 = Z('convoy');
  [[-6, -6, .3], [2, -7, -.2], [8, 6.5, .1]].forEach(([s, o, a]) => { const p = beside(z3.s + s, o); sled(p.x, p.z, pathAt(z3.s).yaw + a); });
  [[0, 3], [1.2, 3.4], [-2, 7]].forEach(([s, o]) => { const p = beside(z3.s + s, o); keg(p.x, p.z); });
  const f = beside(z3.s + 3, -1); campfire(f.x, f.z);
  [[-12, 5], [12, -4], [-3, 12], [5, -12], [-6, 20], [8, 19], [16, 12]].forEach(([s, o]) => { const p = beside(z3.s + s, o); bush(p.x, p.z, 1.8); });
  const cr = beside(z3.s - 2, 6); for (let i = 0; i < 2; i++) mesh(new THREE.BoxGeometry(1.2, 1.1, 1.2), L(0x6a4a2a), cr.x + i * 1.3, .55, cr.z); addCol(cr.x + .6, cr.z, 1.3, 1.1);
  plumSpots.push(beside(z3.s + 18, 5));
}
// the stockade: a wall of sharpened stakes right across the woods, with a lit gate on the trail watched from two rock posts,
// and a broken gap far out on the left where the deer path slips through
const POSTS = [], STOCK = { s: 0, gap: [-20.6, -17.4], gate: 2.8 };
{
  const z4 = Z('gauntlet'), S = z4.s + 4; STOCK.s = S;
  ikind('stake', new THREE.CylinderGeometry(.3, .34, 1, 6), L(0x4f3220)); ikind('stakeTop', new THREE.ConeGeometry(.3, .7, 6), L(0x6a4a2a));
  for (let o = -ROAM - 10; o <= ROAM + 10; o += .66) {
    if (Math.abs(o) < STOCK.gate || (o > STOCK.gap[0] && o < STOCK.gap[1])) continue;
    const p = beside(S, o), h = 2.8 + srnd() * .7, broken = o > STOCK.gap[0] - 1.4 && o < STOCK.gap[1] + 1.4, hh = broken ? h * .55 : h, tilt = broken ? (srnd() - .5) * .5 : (srnd() - .5) * .08;
    copyAt('stake', p.x, hh / 2, p.z, 1, hh, 1, 0, tilt, tilt); if (!broken) copyAt('stakeTop', p.x, hh + .35, p.z, 1, 1, 1);
  }
  for (let o = -ROAM - 10; o <= ROAM + 10; o += .9) { if (Math.abs(o) < STOCK.gate || (o > STOCK.gap[0] && o < STOCK.gap[1])) continue; const p = beside(S, o); addCol(p.x, p.z, .55, 3.0); }
  wallLine(S, -ROAM - 10, STOCK.gap[0], false, true); wallLine(S, STOCK.gap[1], -STOCK.gate, true, true); wallLine(S, STOCK.gate, ROAM + 10, true, false);
  // the gate: two thick posts with lanterns
  [-1, 1].forEach(sg => { const p = beside(S, sg * (STOCK.gate + .2)); mesh(new THREE.CylinderGeometry(.42, .46, 4.2, 7), L(0x4f3220), p.x, 2.1, p.z); addCol(p.x, p.z, .6, 4.2);
    const l = beside(S - .5, sg * (STOCK.gate + .2)); mesh(new THREE.BoxGeometry(.24, .3, .24), B(0xffd27a), l.x, 3.4, l.z); const g = glowSprite(0xffb050, 2.6, .8); g.position.set(l.x, 3.4, l.z); scene.add(g);
    emitters.push({ x: l.x, y: 3.4, z: l.z, i: 1.7, r: 13, ph: sg, on: () => true }); });
  { const a = beside(S, -STOCK.gate - .2), b = beside(S, STOCK.gate + .2), m = mesh(new THREE.BoxGeometry(Math.hypot(a.x - b.x, a.z - b.z) + .8, .35, .4), L(0x4f3220), (a.x + b.x) / 2, 4.1, (a.z + b.z) / 2); m.rotation.y = Math.atan2(-(b.z - a.z), b.x - a.x); }
  // the rock posts behind the wall, with rifle rats on top that look out over it
  [[8, -5.5], [8, 5.5]].forEach(([s, o]) => { const p = beside(z4.s + s, o); const r = 1.9; const m = mesh(rockGeo, rockM[1], p.x, r * .6, p.z); m.scale.set(r * 1.1, r * 1.2, r * 1.1); addCol(p.x, p.z, r * 1.05, 2.3); mesh(new THREE.CylinderGeometry(1.1, 1.3, .15, 8), snowM, p.x, 2.3, p.z); POSTS.push({ x: p.x, z: p.z, y: 2.35 }); });
  // outside the wall: bushes and rocks to creep up behind; inside: a fire by the gap where a brute dozes
  [[-10, 4], [-8, -3.5], [-6, 9], [-9, -12], [-3, -15], [0, 12]].forEach(([s, o]) => { const p = beside(z4.s + s, o); bush(p.x, p.z, 1.7); });
  [[-4, 3.6], [-2, -4]].forEach(([s, o]) => { const p = beside(z4.s + s, o); boulder(p.x, p.z, 1.2); });
  const gf = beside(S + 5, -16); campfire(gf.x, gf.z); z4.gapFire = gf;
  keg(beside(S + 3, 2.5).x, beside(S + 3, 2.5).z);
  [[9, -9], [10, 8]].forEach(([s, o]) => { const p = beside(S + s, o); bush(p.x, p.z, 1.7); });
}
// the portal clearing: a big bonfire, the rats' camp
{
  const z5 = Z('portal');
  const f = { x: z5.x - 4, z: z5.z + 3 }; const em = campfire(f.x, f.z); em.i = 3.4; em.r = 22; em.f1.scale.setScalar(1.6); em.f2.scale.setScalar(1.6); z5.fire = f;
  keg(z5.x + 6, z5.z + 2); keg(z5.x + 6.8, z5.z + 2.8); keg(z5.x - 8, z5.z - 6);
  [[-11, 6], [12, 7], [-14, -6], [14, -4]].forEach(([x, z]) => boulder(z5.x + x, z5.z + z, 1.4 + srnd() * .5));
  [[-9, 12], [9, 13], [-16, 2], [16, 1]].forEach(([x, z]) => bush(z5.x + x, z5.z + z, 1.8));
  tent(z5.x + 10, z5.z - 8, .3); tent(z5.x - 11, z5.z - 9, -.4);
  plumSpots.push({ x: z5.x + 13, z: z5.z + 12 }, { x: z5.x - 14, z: z5.z + 10 });
}
// now the open woods round all of that, the cover in them, and the ribbons that mark the trail
scatterCover(); plantForest(); markTrail(); buildChunks();

const steelM = M(0x2b2f3a, { metalness: .6, roughness: .35 }), goldM = M(0xe8b84a, { metalness: .7, roughness: .3 }), woodM = M(0x6a2a18);

/* ---------- you, seen in the cutscenes: the prince, in the nutcracker's red coat (levels/shared/cast.js) ---------- */
const hero = new THREE.Group(); hero.visible = false; scene.add(hero);
const heroF = castNutcracker(); heroF.prince(true); hero.add(heroF.g); pose(heroF, { armR: [-.15, 0, -.12], armL: [-.1, 0, .12] });

/* ---------- audio ---------- */
Object.assign(sfx, {
  cannon() { noise(.5, .7, 900); tone(80, .45, 'sine', .55, 35); },
  huh(pan) { tone(700, .12, 'triangle', .09, 1100, 0, pan); },
  alarm(pan) { tone(1500, .1, 'square', .1, 2400, 0, pan); tone(1500, .1, 'square', .1, 2400, .14, pan); },
  horn(pan) { tone(180, 1.4, 'sawtooth', .16, 175, 0, pan); tone(240, 1.4, 'sawtooth', .09, 236, .1, pan); },
  gift() { [784, 988, 1175, 1568].forEach((f, i) => tone(f, .25, 'triangle', .1, null, i * .06)); },
  tink(pan) { tone(2600, .08, 'sine', .08, null, 0, pan); },
  growl(pan = null) { tone(72, .7, 'sawtooth', .12, 48, 0, pan); tone(110, .5, 'square', .04, 60, .05, pan); },
  chime() { [1568, 1976, 2349, 2637, 3136].forEach((f, i) => tone(f, .6, 'sine', .05, null, i * .07)); }
});
let amb = null;
function startAmb() {
  if (!ac || muted || amb) return;
  amb = ac.createGain(); amb.gain.value = .0001; amb.connect(master);
  [[49, 'sine', .5], [73.4, 'sine', .35], [98.6, 'triangle', .12]].forEach(([f, t, v]) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = t; o.frequency.value = f; g.gain.value = v; o.connect(g); g.connect(amb); o.start(); });
  amb.gain.exponentialRampToValueAtTime(.09, ac.currentTime + 2);
}
function stopAmb() { if (!amb) return; const a = amb; amb = null; a.gain.setTargetAtTime(.0001, ac.currentTime, .4); setTimeout(() => a.disconnect(), 2500); }

/* ---------- the raid's state ---------- */
let takedowns = 0, ghosts = 0, cpTaken = false, introSeen = false, lastS = 0;

/* ---------- geometry helpers ---------- */
function nearCells(x, z, fn) { const ix = Math.floor(x / CELL), iz = Math.floor(z / CELL); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const c = tgrid.get(gk(ix + a, iz + b)); if (c) for (const t of c) fn(t); } }
function pushTrees(e, r, yFeet = 0) {
  let hit = false;
  nearCells(e.x, e.z, t => {
    if (t.blk && (yFeet >= t.h - .05 || yFeet + 1.2 < t.y0)) return;
    const tr = t.blk ? t.r : t.r, dx = e.x - t.x, dz = e.z - t.z, d = Math.hypot(dx, dz), rr = r + tr;
    if (d < rr && d > 1e-4) { e.x = t.x + dx / d * rr; e.z = t.z + dz / d * rr; hit = true; }
  });
  return hit;
}
// the top of whatever you're standing on (rocks, logs, toy blocks)
function groundAt(x, z, y) { let g = 0; nearCells(x, z, t => { if (t.blk && t.h <= y + .45 && Math.hypot(x - t.x, z - t.z) < t.r * .9) g = Math.max(g, t.h); }); return g; }
let stamp = 0;
// what a ray hits first: ground, trees and cover, walking the tree grid along the ray
function sceneHit(o, d, maxT = 140) {
  let t = maxT; if (d.y < 0) t = Math.min(t, -o.y / d.y);
  stamp++;
  const test = ob => {
    if (ob.st === stamp) return; ob.st = stamp;
    let tt;
    if (ob.blk) { tt = rayCyl(o, d, ob.x, ob.z, ob.r * .85, ob.y0, ob.h, t); if (tt >= 0 && tt < t) t = tt; return; }
    if (ob.tr) { tt = rayCyl(o, d, ob.x, ob.z, ob.tr, 0, ob.th, t); if (tt >= 0 && tt < t) t = tt; } // the trunk
    tt = rayCyl(o, d, ob.x, ob.z, ob.fr, ob.fb, ob.ft, t); if (tt >= 0 && tt < t) t = tt; // the branches (a young fir's reach the snow)
  };
  const hl = Math.hypot(d.x, d.z);
  if (hl < .05) { nearCells(o.x, o.z, test); return t; }
  const st = CELL / hl;
  for (let u = 0; u <= t + st; u += st) nearCells(o.x + d.x * u, o.z + d.z * u, test);
  return t;
}
const tmpO = new THREE.Vector3(), tmpD = new THREE.Vector3();
function lineClear(ax, ay, az, bx, by, bz) { tmpO.set(ax, ay, az); tmpD.set(bx - ax, by - ay, bz - az); const d = tmpD.length(); tmpD.divideScalar(d || 1); return sceneHit(tmpO, tmpD, d) >= d - .35; }
function inBush(x, z) { for (const b of bushes) if (Math.hypot(x - b.x, z - b.z) < b.r) return true; return false; }

/* ---------- effects ---------- */
const rings = [];
function ring(x, y, z, R) {
  let r = rings.find(r => !r.m.visible);
  if (!r) { r = { m: mesh(new THREE.RingGeometry(.8, 1, 28), additive(0xffc070, { opacity: .8 })) }; r.m.rotation.x = -Math.PI / 2; rings.push(r); }
  r.m.visible = true; r.m.position.set(x, y + .1, z); r.t = 0; r.R = R;
}

/* ---------- rats ---------- */
const TYPES = {
  rat: gruntType({ walk: 2.2, as: { rush: 'spd' } }), // the melee grunt (tuning/foes.js); walks its patrol at its own pace here
  rifle: shooterType({ walk: 2.0, gun: 1, as: { rush: 'spd' } }), // the musket mouse (tuning/foes.js); patrols, and bites up close
  capgun: captainType({ walk: 2.0, gun: 1, as: { rush: 'spd' } }), // its captain: one at the convoy, one at the portal
  horn: { hp: 1, walk: 2.0, rush: 7.0, dmg: 5, pts: 300, s: 1.1, col: ROLE_COL.priority, horn: 1 },
  brute: bruteType({ walk: 1.8, as: { rush: 'spd' } }), // the brute rat (tuning/foes.js)
  captain: { hp: 14, walk: 2.0, rush: 7.2, dmg: 14, pts: 2000, s: 1.7, col: 0x3a2f2a }
};
const furMats = {}, pinkM = M(0xc98a98), eyeM = B(0xff3030, { fog: false }), toothM = M(0xf3ead6), xM = B(0xf4f4f4), tongueM = M(0xff6f8c, { roughness: .5 }), collarM = M(0x5a1a2a), spikeM = M(0xc8ccd6, { metalness: .7, roughness: .3 }), brassM = M(0xd8a040, { metalness: .7, roughness: .3 }), redM = M(0xb3122e);
const G = {
  body: new THREE.IcosahedronGeometry(.6, 0), ratBody: new THREE.IcosahedronGeometry(.6, 1), head: new THREE.ConeGeometry(.34, .95, 6), ear: new THREE.CylinderGeometry(.19, .19, .05, 7),
  eye: new THREE.SphereGeometry(.08, 5, 4), nose: new THREE.SphereGeometry(.08, 5, 4), tail: new THREE.CylinderGeometry(.02, .05, 1.7, 4),
  foot: new THREE.SphereGeometry(.12, 5, 4), leg: new THREE.CylinderGeometry(.05, .05, .28, 4), tooth: new THREE.BoxGeometry(.05, .09, .03),
  xbar: new THREE.BoxGeometry(.2, .035, .03), tongue: new THREE.BoxGeometry(.12, .03, .34)
};
G.head.rotateX(Math.PI / 2);
function buildRat(type, o) {
  if (isShared(TYPES[type])) { const R = buildShared(TYPES[type], { eyeM }); R.bits = { glint: R.bits.glint, muzzle: R.bits.muzzle }; return ratKit(TYPES[type], R, o); } // engine/bodies.js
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
    eyes.push(mesh(G.eye, eyeM, s * .14, .12, .4, head));
    const x = new THREE.Group(); x.position.set(s * .15, .13, .45); head.add(x); x.visible = false;
    mesh(G.xbar, xM, 0, 0, 0, x).rotation.z = .785; mesh(G.xbar, xM, 0, 0, 0, x).rotation.z = -.785; x.rotation.y = s * .35; xs.push(x);
  });
  const tongue = mesh(G.tongue, tongueM, .08, -.14, .76, head); tongue.visible = false;
  const bits = {};
  if (T.gun) { // a rat-sized blunderbuss held at the hip
    const gg = new THREE.Group(); gg.position.set(.36, .72, .45); body.add(gg);
    const bl = mesh(new THREE.CylinderGeometry(.06, .045, .95, 8), steelM, 0, 0, .35, gg); bl.rotation.x = Math.PI / 2;
    const bell = mesh(new THREE.CylinderGeometry(.1, .06, .14, 8), brassM, 0, 0, .86, gg); bell.rotation.x = Math.PI / 2;
    mesh(new THREE.BoxGeometry(.1, .16, .45), M(0x5a3418), 0, -.05, -.25, gg);
    const gl = glowSprite(0xff5a3c, .7, 1); gl.position.set(0, 0, .95); gl.visible = false; gg.add(gl); bits.glint = gl; bits.muzzle = gg;
  }
  if (T.horn) { // a round brass bugle held to its mouth, with a ribbon hanging down, and a gold sash so you can pick it out
    // hn pivots at the mouthpiece, at the left of the snout tip: the horn call tips the bell up to blow, then lets it droop again
    const hn = new THREE.Group(); hn.position.set(-.12, .76, 1.3); hn.rotation.x = Math.PI / 2 + .3; body.add(hn); bits.horn = hn;
    const bm = buildRat.bugleM || (buildRat.bugleM = M(0xe0aa48, { metalness: .25, roughness: .4 })); // bright brass that still reads in the dark
    const bu = new THREE.Group(); bu.rotation.x = -.3 - (Math.PI / 2 - .6); bu.scale.setScalar(1.3); hn.add(bu); // built level, bell forward; blowing tilts it .3 up
    const tube = (a, b, r) => { const d = new THREE.Vector3().subVectors(b, a), c = mesh(new THREE.CylinderGeometry(r, r, d.length(), 6), bm, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, bu); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return c; };
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    tube(V(0, 0, -.04), V(0, 0, .1), .03);                                                   // mouthpiece
    tube(V(0, 0, .1), V(-.14, -.04, .2), .026);                                               // lead pipe into the coil
    const coil = mesh(new THREE.TorusGeometry(.17, .03, 5, 14), bm, -.14, .04, .34, bu); coil.rotation.y = Math.PI / 2; // the round coil
    tube(V(-.14, .04, .51), V(-.14, .04, .64), .03);                                          // out of the coil to the bell
    const bell = mesh(new THREE.ConeGeometry(.14, .24, 10, 1, true), bm, -.14, .04, .75, bu); bell.rotation.x = -Math.PI / 2; bell.material = buildRat.bellM2 || (buildRat.bellM2 = Object.assign(bm.clone(), { side: THREE.DoubleSide })); // open bell, seen from inside too
    mesh(new THREE.TorusGeometry(.14, .015, 4, 10), goldM, -.14, .04, .87, bu);              // bell rim
    [-.045, .045].forEach((dx, i) => { const rb = mesh(new THREE.BoxGeometry(.08, .42, .015), redM, -.14 + dx, -.33, .34, bu); rb.rotation.z = i ? -.12 : .12; rb.rotation.y = Math.PI / 2; }); // ribbon tails hanging from the coil
    mesh(new THREE.BoxGeometry(.2, .06, .03), goldM, -.14, -.13, .34, bu).rotation.y = Math.PI / 2; // the knot where the ribbon ties on
    const sash = mesh(new THREE.TorusGeometry(.55, .05, 4, 12), goldM, 0, .72, 0, body); sash.rotation.set(1.2, 0, .5);
  }
  if (type === 'brute') { const c = mesh(new THREE.TorusGeometry(.36, .07, 5, 12), collarM, 0, .9, .45, body); c.rotation.x = 1.1; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; const sp = mesh(new THREE.ConeGeometry(.05, .16, 4), spikeM, Math.cos(a) * .4, .9 + Math.sin(a) * .18, .45 + Math.sin(a) * .3, body); sp.lookAt(sp.position.x * 3, sp.position.y * 1.2, 2); sp.rotateX(Math.PI / 2); } }
  if (type === 'captain') { // bicorne hat, red coat flap and a big sabre
    const hat = mesh(new THREE.CylinderGeometry(.45, .45, .16, 3, 1), M(0x16161c), 0, .42, .05, head); hat.rotation.set(Math.PI / 2, 0, Math.PI / 2); hat.scale.set(1, 1, .5);
    mesh(new THREE.SphereGeometry(.06, 5, 4), goldM, 0, .55, .12, head);
    mesh(new THREE.ConeGeometry(.7, 1.0, 7), redM, 0, .8, -.2, body).scale.z = .8;
    const sw = mesh(new THREE.BoxGeometry(.04, .05, 1.2), M(0xdfe6f2, { metalness: .8, roughness: .2 }), .45, .75, .8, body); bits.sword = sw;
  }
  g.scale.setScalar(T.s);
  return ratKit(T, { g, body, head, feet, tail, eyes, xs, tongue, bits }, o);
}
/* what a rat carries on the trail: a lantern on patrol, and the ? / ! mark over its head */
function ratKit(T, R, o) {
  const { g, body, bits } = R;
  if (o.lantern) { // a lantern held out front
    const lg = new THREE.Group(); lg.position.set(-.38, .8, .75); body.add(lg);
    mesh(new THREE.BoxGeometry(.2, .26, .2), M(0x2b2f3a, { metalness: .5 }), 0, 0, 0, lg);
    mesh(new THREE.BoxGeometry(.15, .18, .21), B(0xffd27a), 0, 0, 0, lg);
    const lgl = glowSprite(0xffb050, 2.4, .8); lg.add(lgl); bits.lantern = lg;
  }
  const mark = STEALTH.markSprite(T.s); g.add(mark); // the ? / ! / z (engine/stealth.js)
  R.mark = mark; return R;
}
const rats = [];
// o: { zone, mode: 'sentry'|'patrol'|'sleep'|'show'|'alert', yaw, route, y (stand height), fixed, lantern }
function spawnRat(type, x, z, o = {}) {
  const T = TYPES[type], parts_ = buildRat(type, o); scene.add(parts_.g);
  const e = Object.assign(parts_, {
    type, T, x, z, y: o.y || 0, hx: x, hz: z, hyaw: o.yaw || 0, yaw: o.yaw || 0, zone: o.zone || null, home: o.mode || 'sentry', mode: o.mode || 'sentry',
    route: o.route || null, ri: 0, wait: rnd(.5, 2), fixed: !!o.fixed, lantern: !!o.lantern, hp: T.hp, r: .55 * T.s,
    aware: 0, lastX: x, lastZ: z, seenT: 99, vis: 0, losT: Math.random() * .2, shout: 0, hornT: 0, aim: 0, shoot: rnd(.6, 1.4), strafe: Math.random() < .5 ? 1 : -1, strafeT: 0,
    atk: .6, lunge: 0, hitT: 0, stuck: 0, side: 0, sideT: 0, dying: 0, vy: 0, py: 0, ph: Math.random() * 6, look: 0, lookT: 0, kb: null, showA: o.showA || 0
  });
  if (e.mode === 'alert') { e.aware = 1; e.seenT = 0; e.lastX = P.x; e.lastZ = P.z; }
  e.g.position.set(x, e.y, z); e.g.rotation.y = e.yaw; rats.push(e);
  if (e.zone) e.zone.rats.push(e);
  return e;
}
// fill a zone with its rats when you get near it
function populate(z) {
  z.spawned = true;
  const fwd = pathAt(z.s).yaw, back = fwd + Math.PI;
  const free = p => { const q = { x: p.x, z: p.z }; for (let i = 0; i < 3; i++) pushTrees(q, .9); return q; }; // never inside a tree or rock
  const Bs = (s, o) => free(beside(z.s + s, o));
  const loop = pts => pts.map(([s, o]) => Bs(s, o));
  const along = (a, b, o = 0, st = 9) => { const r = []; for (let s = a; s <= b; s += st) r.push(free(beside(z.s + s, o))); for (let s = b - st; s > a; s -= st) r.push(free(beside(z.s + s, -o))); return r; };
  const S = (type, p, o) => spawnRat(type, p.x, p.z, Object.assign({ zone: z }, o));
  if (z.id === 'camp') {
    S('rat', Bs(6, 3), { yaw: fwd, mode: 'sentry' });
    S('rat', Bs(-4, -6), { mode: 'patrol', lantern: true, route: loop([[-4, -6], [-4, 6], [9, 6], [9, -6]]) });
    S('rat', { x: z.x + 3.5, z: z.z - 1.5 }, { mode: 'sleep', yaw: 1 });
  } else if (z.id === 'trailA') { // a lantern patrol walking the trail, and a lookout on a stump beside it
    const r = along(-18, 20, 1.2); S('rat', r[0], { mode: 'patrol', lantern: true, route: r });
    S('rat', Bs(8, 7.5), { yaw: back - .8, mode: 'sentry' });
  } else if (z.id === 'pond') {
    const h = POND.hole, a = Math.atan2(h.x - POND.x, h.z - POND.z);
    S('rat', { x: h.x + Math.sin(a) * 1.1, z: h.z + Math.cos(a) * 1.1 }, { yaw: a + Math.PI, mode: 'sentry' }); // fishing, facing the hole
    S('rifle', Bs(-3, -4.6), { yaw: back + .3, mode: 'sentry' });
    S('rat', Bs(-22, -2), { mode: 'patrol', lantern: true, route: loop([[-22, -2], [-14, -14], [-4, -24], [8, -22], [16, -10], [22, -2], [16, -10], [8, -22], [-4, -24], [-14, -14]]) });
    S('rat', Bs(9, -26), { mode: 'sleep', yaw: 2 });
    S('rat', Bs(14, 6), { yaw: back, mode: 'sentry' });
  } else if (z.id === 'ravine') {
    S('rat', Bs(-15, 1.5), { mode: 'patrol', lantern: true, route: loop([[-15, 1.5], [15, 1.5], [15, -1.5], [-15, -1.5]]) });
    S('rifle', Bs(18, 2), { yaw: back, mode: 'sentry' });
    S('rat', Bs(-18, -2.5), { yaw: back - .2, mode: 'sentry' });
    const lf = z.flankFire; S('rat', { x: lf.x + 1.6, z: lf.z + .6 }, { mode: 'sleep', yaw: 2.4 });
    S('rat', Bs(-14, -17), { mode: 'patrol', lantern: true, route: loop([[-14, -17], [0, -20.5], [14, -17], [0, -20.5]]) });
    S('rifle', Bs(11, 18.5), { yaw: back + .3, mode: 'sentry' });
  } else if (z.id === 'lookout') {
    S('rifle', { x: TOWER.x, z: TOWER.z }, { yaw: back - .3, mode: 'sentry', y: TOWER.h, fixed: true, lantern: true });
    const f = z.fire;
    [[1.6, 0, 1.3], [-1.2, 1.2, 4], [-.8, -1.5, 2.2]].forEach(([dx, dz, a]) => S('rat', { x: f.x + dx, z: f.z + dz }, { mode: 'sleep', yaw: a }));
    S('horn', { x: f.x - 2.2, z: f.z - 2.4 }, { yaw: fwd + 1.4, mode: 'sentry' });
    S('rat', Bs(10, -6), { mode: 'patrol', route: loop([[10, -6], [16, -10], [18, -4], [12, -2]]) });
    S('rat', Bs(-6, 15), { mode: 'patrol', lantern: true, route: loop([[-6, 15], [8, 17], [8, 11], [-6, 11]]) });
  } else if (z.id === 'toys') {
    const top = BIG[0]; S('horn', top, { yaw: back + .4, mode: 'sentry', y: top.h, fixed: true });
    S('rat', Bs(-10, -2), { mode: 'patrol', lantern: true, route: loop([[-10, -2], [-6, -11], [6, -11], [11, 0], [6, -11], [-6, -11]]) });
    S('rat', Bs(-12, 2), { mode: 'patrol', route: loop([[-12, 2], [0, 11], [12, 11], [4, 2]]) });
    S('brute', free(z.drum), { mode: 'sleep', yaw: 1 });
    S('rifle', Bs(15, -2), { yaw: back, mode: 'sentry' });
    S('rat', Bs(8, -8), { mode: 'sleep', yaw: .5 });
  } else if (z.id === 'convoy') {
    S('brute', Bs(-2, -3.5), { yaw: back + .3, mode: 'sentry' });
    S('capgun', Bs(-6, -3.4), { yaw: back - .5, mode: 'sentry' });
    S('rifle', Bs(9, 4), { yaw: fwd - 1.2, mode: 'sentry' });
    S('rat', Bs(-10, 6), { mode: 'patrol', lantern: true, route: loop([[-10, 6], [-10, -7], [-14, -7], [-14, 6]]) });
    S('rat', Bs(6, -8), { mode: 'patrol', lantern: true, route: loop([[6, -8], [14, -8], [14, 2], [6, 2]]) });
    S('horn', Bs(4, -3), { yaw: fwd + 2.2, mode: 'sentry' });
    S('rat', Bs(-4, 21), { mode: 'patrol', route: loop([[-4, 21], [16, 18], [-4, 21], [-12, 10]]) });
  } else if (z.id === 'trailB') {
    const r = along(-10, 16, 1.2); S('rat', r[0], { mode: 'patrol', lantern: true, route: r });
    S('rat', Bs(6, -6.5), { mode: 'sleep', yaw: 2.2 });
  } else if (z.id === 'gauntlet') {
    const dS = STOCK.s - z.s;
    POSTS.forEach((p, i) => S('rifle', p, { yaw: back + (i ? -.35 : .35), mode: 'sentry', y: p.y, fixed: true }));
    S('rat', Bs(dS + 2, 1.2), { yaw: back, mode: 'sentry', lantern: true });
    S('rat', Bs(dS + 2.6, 10), { mode: 'patrol', lantern: true, route: loop([[dS + 2.6, 10], [dS + 2.6, -24]]) });
    const gf = z.gapFire; S('brute', free({ x: gf.x + 1.8, z: gf.z + .4 }), { mode: 'sleep', yaw: 1.2 });
    S('brute', Bs(dS + 12, 0), { yaw: back, mode: 'sentry' });
    const r = along(-16, -3, 1.4, 6); S('rat', r[0], { mode: 'patrol', route: r });
  } else if (z.id === 'portal') {
    const f = z.fire;
    z.captain = S('captain', { x: z.x + 1, z: z.z - 5 }, { yaw: 0, mode: 'sentry' });
    S('horn', { x: z.x + 4.5, z: z.z - 8 }, { yaw: .3, mode: 'sentry' });
    S('rifle', { x: z.x - 11, z: z.z + 4 }, { yaw: .4, mode: 'sentry' });
    S('capgun', { x: z.x + 12, z: z.z + 4.5 }, { yaw: -.3, mode: 'sentry' });
    S('rifle', { x: z.x + 9, z: z.z - 5 }, { yaw: .6, mode: 'sentry' });
    S('rat', { x: z.x - 9, z: z.z - 5 }, { mode: 'patrol', lantern: true, route: [{ x: z.x - 9, z: z.z - 5 }, { x: z.x - 14, z: z.z + 3 }, { x: z.x - 6, z: z.z + 6 }] });
    [0, 2.1, 4.2].forEach(a => S('rat', { x: f.x + Math.cos(a) * 2.4, z: f.z + Math.sin(a) * 2.4 }, { mode: 'sentry', yaw: Math.atan2(-Math.cos(a), -Math.sin(a)) }));
    S('brute', { x: z.x + 6, z: z.z + 10 }, { mode: 'patrol', route: [{ x: z.x + 6, z: z.z + 10 }, { x: z.x - 7, z: z.z + 10 }, { x: z.x - 7, z: z.z - 2 }, { x: z.x + 6, z: z.z - 2 }] });
  }
}
// reinforcements pour out of the trees on the far side of the zone
function reinforce(z, n) {
  const np = nearPath(P.x, P.z);
  for (let i = 0; i < n; i++) {
    let p = null;
    for (let k = 0; k < 20 && !p; k++) { const q = beside(clamp(Math.max(np.s, z.s) + rnd(8, 22), 0, PATHL), (Math.random() < .5 ? -1 : 1) * rnd(12, 20)); if (Math.hypot(q.x - P.x, q.z - P.z) > 14 && !nearTree(q.x, q.z, 1)) p = q; }
    if (!p) p = beside(z.s + 20, 2);
    const type = i === 0 && z.id !== 'camp' && Math.random() < .3 ? 'brute' : Math.random() < .35 ? 'rifle' : 'rat';
    spawnRat(type, p.x, p.z, { zone: z, mode: 'alert' });
  }
  banner('Reinforcements!', 'Rats are coming out of the trees', 2.4); sfx.growl();
}

/* ---------- presents laid along the trail (the engine's kit) and the silenced pistol ---------- */
const PLACED = [];
{
  const cyc = ['musket', 'pep', 'popgun', 'pistol', 'trap', 'musket', 'gren', 'pep', 'pistol', 'cannon', 'musket', 'popgun', 'trap', 'pistol', 'pep', 'gren', 'musket', 'cannon', 'pistol', 'popgun', 'pep', 'gren'];
  let i = 0;
  for (let s = 16; s < PATHL - 14; s += 20 + srnd() * 6) { const p = beside(s, (srnd() < .5 ? -1 : 1) * (2.2 + srnd() * 3)); PLACED.push({ kind: cyc[i++ % cyc.length], x: p.x, z: p.z }); }
  // a little stash before each big fight
  [[CP_S + 2, -2, 'musket'], [CP_S + 3, -3, 'gren'], [CP_S + 1, -2.6, 'trap'], [PATHL - 36, 3, 'pep'], [PATHL - 37, 4, 'cannon'], [PATHL - 35, 3.6, 'gren']].forEach(([s, o, k]) => { const p = beside(s, o); PLACED.push({ kind: k, x: p.x, z: p.z }); });
  // rewards for leaving the trail: presents hidden out in the woods, and one on top of a big block in the toy graveyard
  [[150, -26, 'gren'], [212, -20.5, 'pep'], [196, 19.5, 'musket'], [400, 24, 'trap'], [470, -19, 'pistol'], [88, 14, 'popgun'], [292, -18, 'cannon']].forEach(([s, o, k]) => { const p = beside(s, o), q = { x: p.x, z: p.z }; for (let i = 0; i < 3; i++) pushTrees(q, .7); PLACED.push({ kind: k, x: q.x, z: q.z }); });
  { const b = beside(Z('toys').s + 3, 5.2); PLACED.push({ kind: 'cannon', x: b.x, z: b.z, y: 3.2 }); }
}
const sniperPick = new THREE.Group(); scene.add(sniperPick);
{
  const black = M(0x1e2026, { metalness: .6, roughness: .35 });
  mesh(new THREE.BoxGeometry(.5, .14, .12), black, 0, 0, 0, sniperPick);
  const sup = mesh(new THREE.CylinderGeometry(.05, .05, .45, 10), M(0x34373f, { metalness: .5 }), -.46, 0, 0, sniperPick); sup.rotation.z = Math.PI / 2;
  const grip = mesh(new THREE.BoxGeometry(.12, .3, .1), black, .16, -.18, 0, sniperPick); grip.rotation.z = -.25;
  const sc = mesh(new THREE.CylinderGeometry(.045, .045, .3, 8), goldM, 0, .14, 0, sniperPick); sc.rotation.z = Math.PI / 2;
  const gl = glowSprite(0xffe0a0, 2.2, .5); sniperPick.add(gl);
  sniperPick.position.set(pickups[0].x, pickups[0].y, pickups[0].z);
}
/* ---------- the rats' bullets ---------- */
const balls = [];
const ornGeo = new THREE.SphereGeometry(.15, 10, 8), cannonGeo = new THREE.SphereGeometry(.17, 10, 8), bulletGeo = new THREE.SphereGeometry(.09, 6, 5);
const cannonM = M(0x1c1d22, { metalness: .5, roughness: .3 }), bulletM = B(0xffd27a);
function ratShot(e) {
  const S_ = e.T.shot, from = e.T.shooter ? muzzleOf(e) : (e.g.updateMatrixWorld(true), e.bits.muzzle.localToWorld(new THREE.Vector3(0, 0, .95)));
  const to = new THREE.Vector3(P.x, P.y + (P.crouch ? .95 : EYE) * .75, P.z); const d = to.sub(from).normalize();
  const sp = (S_ ? S_.spread : .035) * (P.crouch ? 1.45 : 1);
  d.x += rnd(-sp, sp); d.y += rnd(-.02, .02); d.z += rnd(-sp, sp); d.normalize();
  const m = mesh(bulletGeo, bulletM, from.x, from.y, from.z);
  balls.push({ kind: 'bullet', m, p: from.clone(), v: d.clone().multiplyScalar(S_ ? S_.speed : 34), left: sceneHit(from, d, 90), dmg: S_ ? S_.dmg : e.T.dmg });
  burst(from, 0xffc060, 5, 3, .7, 1, .5); sfx.ratShot(panOf(e.x, e.z));
}
const segP = new THREE.Vector3();
function updateBalls(dt) {
  for (let i = balls.length - 1; i >= 0; i--) {
    const b = balls[i]; let dead = false;
    if (b.kind === 'bullet') {
      const step = b.v.length() * dt; segP.copy(b.p); b.p.addScaledVector(b.v, dt); b.left -= step;
      // swept test against the player's chest
      const cx = P.x, cy = P.y + (P.crouch ? .95 : EYE) * .7, cz = P.z, vx = b.p.x - segP.x, vy = b.p.y - segP.y, vz = b.p.z - segP.z, l2 = vx * vx + vy * vy + vz * vz;
      const u = clamp(((cx - segP.x) * vx + (cy - segP.y) * vy + (cz - segP.z) * vz) / (l2 || 1), 0, 1);
      if (Math.hypot(segP.x + vx * u - cx, segP.y + vy * u - cy, segP.z + vz * u - cz) < (P.crouch ? .45 : .55)) { hurtPlayer(b.dmg, 'hp', 'rat bullet'); dead = true; }
      else if (b.left <= 0) { burst(b.p, 0xe8eef8, 4, 2, .5); dead = true; }
    }
    b.m.position.copy(b.p);
    if (dead) { scene.remove(b.m); balls.splice(i, 1); }
  }
}
// a powder keg going up: hurts every rat (and you) inside, sets off other kegs, and every rat for a long way hears it
function kegBlast(x, y, z, R, dmg, loud, col = 0xffa040) {
  burst(new THREE.Vector3(x, y + .3, z), col, 18, 9, 1.3, 1, 12); burst(new THREE.Vector3(x, y + .3, z), 0xffe08a, 12, 6, .9, 1, 6); burst(new THREE.Vector3(x, y + .2, z), 0xe8eef8, 10, 5, 1, 1, 10);
  ring(x, .02, z, R); boomL.position.set(x, y + 1.5, z); boomL.intensity = 5; boomT = .25;
  sfx.boom(panOf(x, z));
  const pd = Math.hypot(P.x - x, P.z - z);
  P.shake = Math.max(P.shake, clamp(.6 - pd / 40, .05, .5));
  for (const e of rats.slice()) {
    if (e.dying || e.mode === 'show') continue;
    const d = Math.hypot(e.x - x, e.z - z, (e.y - y) * .5);
    if (d < R + e.r) { const n = dmg * (1 - Math.min(1, d / (R + e.r)) * .7); const kd = d || .1; e.kb = { x: (e.x - x) / kd * 8 / e.T.s, z: (e.z - z) / kd * 8 / e.T.s, t: .25 }; damage(e, n, new THREE.Vector3(e.x, e.y + .7, e.z), 'boom'); }
  }
  for (const k of kegs) if (k.alive && Math.hypot(k.x - x, k.z - z) < R) { k.alive = false; k.fuse = .15; }
  for (const t of KIT.traps) if (!t.snapped && Math.hypot(t.x - x, t.z - z) < R * .6) { t.snapped = true; t.ch.visible = false; }
  if (pd < R) hurtPlayer(Math.round(34 * (1 - pd / R)) + 4, 'keg', 'keg');
  noiseAt(x, z, loud);
}
function blowKeg(k) { k.alive = false; k.g.visible = false; kegBlast(k.x, .6, k.z, 5.6, 7, 36, 0xffb030); }

/* ---------- noise and alarms: the shared stealth system (engine/stealth.js, tuning/stealth.js) ---------- */
function noiseAt(x, z, R) { STEALTH.noise(x, 0, z, R); }
function hornOf(z) { return z && z.rats.find(o => o.T.horn && !o.dying); }
function goAlert(e) { STEALTH.alert(e); }
// what turning alert does here, beyond the shared calling of the rats nearby: the zone's alarm, its horn rat, the captain
function onRatAlert(e) {
  e.aim = 0; if (e.T.shooter) shooterStop(e); if (e.bits.glint) e.bits.glint.visible = false;
  sfx.alarm(panOf(e.x, e.z));
  const z = e.zone; if (!z) return;
  z.alarmed = true; z.ghost = false;
  const h = hornOf(z);
  if (h && !z.hornBlown) { if (h === e) e.hornT = 1.8; else if (!h.hornDelay) h.hornDelay = 1.1; }
  if (e.type === 'captain' && !z.capCalled) { z.capCalled = true; banner('The Rat Captain!', 'Bring him down and the portal is yours', 3); z.waves.push({ t: 5, n: 3 }); sfx.growl(); }
}
function blowHorn(e) {
  const z = e.zone; if (!z || z.hornBlown) return;
  z.hornBlown = true; z.waves.push({ t: 3, n: z.id === 'portal' ? 4 : 3 });
  sfx.horn(panOf(e.x, e.z)); banner('The horn!', 'Reinforcements are on the way', 2.6);
}

/* ---------- combat ---------- */
let boomT = 0;
// from behind (or asleep) the sabre and bayonet kill without a sound (engine/stealth.js)
const unaware = e => STEALTH.unaware(e);
function damage(e, n, at, how, info) {
  if (e.dying) return;
  // from behind, or asleep, the sabre and bayonet take a rat down without a sound
  if (how === 'melee' && unaware(e) && e.type !== 'captain') { takedowns++; score += 250; hint('Silent takedown +250', 1400); kill(e, 'silent'); return; }
  if (how === 'trap') { if (e.type !== 'captain') { kill(e, 'trap'); return; } n = 6; }
  if (how === 'blast') how = 'boom';
  knock(e, info, 1);
  e.hp -= n; e.hitT = .12; burst(at, 0x6a1a22, 6, 4, .7);
  if (e.hp <= 0) { kill(e, how); return; }
  e.lastX = P.x; e.lastZ = P.z; e.seenT = 0; goAlert(e);
}
// death: pop up, flip onto its back, feet in the air, X eyes, tongue out, then fade
function kill(e, how) {
  if (e.dying) return;
  e.dying = 2.6; e.vy = how === 'trap' ? 3 : 5.5 + Math.random() * 1.5; e.py = e.y; e.rollDir = Math.random() < .5 ? -1 : 1;
  if (how !== 'quiet') { score += e.T.pts; kills++; sfx.squeak(panOf(e.x, e.z)); }
  e.eyes.forEach(m => m.visible = false); e.xs.forEach(x => x.visible = true); e.tongue.visible = true; e.mark.visible = false;
  if (e.T.shooter) shooterStop(e); if (e.bits.glint) e.bits.glint.visible = false; if (e.bits.lantern) e.bits.lantern.visible = false;
  e.g.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; } });
  burst(new THREE.Vector3(e.x, e.y + .6 * e.T.s, e.z), 0xe8eef8, 8, 4, .8);
  if (how === 'silent' || how === 'trap') noiseAt(e.x, e.z, STEALTH.T.takedown);
  if (how !== 'quiet') { KIT.drop(e); if (Math.random() < .08) dropPlum(e.x, e.z, e.y); }
  if (e.type === 'captain') { banner('The Rat Captain falls!', 'Finish off the rest', 2.6); }
  updHud();
}

/* ---------- rat brains ---------- */
const nearFire = (x, z) => emitters.some(m => m.on() && Math.hypot(x - m.x, z - m.z) < 5.5);
STEALTH.use({
  foes: () => rats, los: lineClear, feet: e => e.y, ignore: e => e.mode === 'show', keepAlert: e => !!e.T.horn,
  light: (x, y, z) => (nearFire(x, z) ? 1.5 : 1) * (onIce(x, z) ? 1.35 : 1),
  walk: (e, tx, tz, sp, dt) => walkTo(e, tx, tz, sp, dt), noiseY: 0, hideName: 'in a bush', hud: true,
  mates: e => e.zone ? e.zone.rats.filter(o => Math.hypot(o.x - e.x, o.z - e.z) < 24) : [],
  onAlert: onRatAlert, onSus: e => sfx.huh(panOf(e.x, e.z))
});
function faceTo(e, a, dt, k = 8) { let dr = a - e.yaw; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); e.yaw += dr * Math.min(1, dt * k); }
// steer toward a point; returns the distance left
// a wall between a rat and where it's going (the ravine's rock walls, the stockade): head for the nearest open end first
function segX(ax, az, bx, bz, cx, cz, dx, dz) {
  const d1 = (bx - ax) * (cz - az) - (bz - az) * (cx - ax), d2 = (bx - ax) * (dz - az) - (bz - az) * (dx - ax), d3 = (dx - cx) * (az - cz) - (dz - cz) * (ax - cx), d4 = (dx - cx) * (bz - cz) - (dz - cz) * (bx - cx);
  return d1 * d2 < 0 && d3 * d4 < 0;
}
function detour(e, tx, tz) {
  for (const w of WALLS) {
    if (!segX(e.x, e.z, tx, tz, w.ax, w.az, w.bx, w.bz)) continue;
    const l = Math.hypot(w.bx - w.ax, w.bz - w.az) || 1, ux = (w.bx - w.ax) / l, uz = (w.bz - w.az) / l, pu = w.push;
    let best = null, bc = 1e9;
    [[w.ax - ux * pu, w.az - uz * pu, w.open[0]], [w.bx + ux * pu, w.bz + uz * pu, w.open[1]]].forEach(([x, z, ok]) => { if (!ok) return; const c = Math.hypot(x - e.x, z - e.z) + Math.hypot(tx - x, tz - z); if (c < bc) { bc = c; best = [x, z]; } });
    if (best) return best;
  }
  return null;
}
function walkTo(e, tx, tz, sp, dt) {
  const dt0 = Math.hypot(tx - e.x, tz - e.z), dv = e.fixed ? null : detour(e, tx, tz); if (dv) { tx = dv[0]; tz = dv[1]; }
  const dx = tx - e.x, dz = tz - e.z, d = Math.hypot(dx, dz);
  if (d < .05 || e.fixed) return dv ? dt0 : d;
  let mx = dx / d, mz = dz / d;
  if (e.sideT > 0) { e.sideT -= dt; mx += -dz / d * e.side * 1.4; mz += dx / d * e.side * 1.4; }
  for (const o of rats) { if (o === e || o.dying) continue; const ox = e.x - o.x, oz = e.z - o.z, od = Math.hypot(ox, oz), rr = e.r + o.r; if (od < rr && od > .001) { mx += ox / od * (rr - od) * 1.5; mz += oz / od * (rr - od) * 1.5; } }
  const l = Math.hypot(mx, mz) || 1; mx /= l; mz /= l;
  const st = Math.min(sp * dt, d), px = e.x, pz = e.z;
  e.x += mx * st; e.z += mz * st;
  pushTrees(e, e.r);
  if (Math.hypot(e.x - px, e.z - pz) < st * .3 && st > .01) { if ((e.stuck += dt) > .35) { e.side = Math.random() < .5 ? -1 : 1; e.sideT = 1; e.stuck = 0; } } else e.stuck = 0;
  faceTo(e, Math.atan2(mx, mz), dt);
  return dv ? dt0 : d;
}
function updateRats(dt, cut) {
  for (let i = rats.length - 1; i >= 0; i--) {
    const e = rats[i], T = e.T, s = T.s;
    if (e.dying) {
      e.dying -= dt;
      const age = 2.6 - e.dying, roll = Math.min(1, age / .45);
      e.vy -= 20 * dt; e.py += e.vy * dt; if (e.py < 0) { e.py = 0; e.vy = Math.abs(e.vy) > 2 ? -e.vy * .3 : 0; }
      e.g.rotation.z = e.rollDir * Math.PI * (1 - Math.pow(1 - roll, 3)); e.g.rotation.x = 0;
      e.g.position.set(e.x, e.py + roll * .98 * s, e.z);
      e.body.position.set(0, 0, 0); e.body.rotation.set(0, 0, 0); e.body.scale.setScalar(1);
      e.feet.forEach((f, k) => { f.rotation.x = Math.sin(age * 22 + k * 1.7) * .5 * Math.max(0, 1 - age / 1.6); f.rotation.z = (k % 2 ? 1 : -1) * .5; });
      e.tail.rotation.x = -1.35 + Math.sin(age * 9) * .2 * Math.max(0, 1 - age / 1.2);
      e.head.rotation.x = -.25 * roll;
      if (e.dying < .8) { const op = Math.max(0, e.dying / .8); e.g.traverse(o => { if (o.isMesh) o.material.opacity = op; }); }
      if (e.dying <= 0) { scene.remove(e.g); rats.splice(i, 1); if (e.zone) { const j = e.zone.rats.indexOf(e); if (j >= 0) e.zone.rats.splice(j, 1); } }
      continue;
    }
    if (e.mode === 'show') { // the intro: rats dancing round the bonfire at the portal
      const f = Z('portal').fire; e.showA += dt * .9;
      e.x = f.x + Math.cos(e.showA) * 3.4; e.z = f.z + Math.sin(e.showA) * 3.4; e.yaw = Math.atan2(-Math.sin(e.showA), Math.cos(e.showA));
      e.ph += dt * 9; e.g.position.set(e.x, Math.abs(Math.sin(e.ph)) * .5, e.z); e.g.rotation.y = e.yaw;
      e.feet.forEach((ft, k) => ft.rotation.x = Math.sin(e.ph + k * 1.6) * .8); e.body.rotation.z = Math.sin(e.ph * .5) * .3;
      continue;
    }
    if (cut) continue;
    const dx = P.x - e.x, dz = P.z - e.z, d = Math.hypot(dx, dz) || .001;
    if (d > 90 && e.mode !== 'alert') { e.g.visible = d < 120; continue; } // far away: sleep the brain
    e.g.visible = true;
    // senses (engine/stealth.js): sight, hearing, ? then !
    const seeing = STEALTH.sense(e, dt, d, dx, dz);
    if (e.hornDelay > 0 && (e.hornDelay -= dt) <= 0) goAlert(e);
    // behaviour
    let sp = 0;
    const lying = e.mode === 'sleep';
    if (e.mode !== 'alert') sp = STEALTH.behave(e, dt); // asleep, on guard, on patrol, or going to look (engine/stealth.js)
    else {
      if (e.hornT > 0) { // the horn rat stops to blow
        faceTo(e, Math.atan2(dx, dz), dt, 6); e.hornT -= dt; e.bits.horn.rotation.x = Math.PI / 2 - .6;
        if (e.hornT <= 0) { blowHorn(e); e.bits.horn.rotation.x = Math.PI / 2 + .3; }
      } else if (T.gun) {
        faceTo(e, Math.atan2(dx, dz), dt, 6);
        if (!e.fixed) {
          if (e.seenT > 1.5) { walkTo(e, e.lastX, e.lastZ, T.rush, dt); sp = T.rush; }
          else if (d > 15) { walkTo(e, P.x, P.z, T.rush, dt); sp = T.rush; }
          else if (d < 6) { walkTo(e, e.x - dx / d * 3, e.z - dz / d * 3, T.rush, dt); sp = T.rush; }
          else { if ((e.strafeT -= dt) <= 0) { e.strafe *= -1; e.strafeT = rnd(1, 2.5); } walkTo(e, e.x - dz / d * e.strafe * 2, e.z + dx / d * e.strafe * 2, T.walk * 1.3, dt); faceTo(e, Math.atan2(dx, dz), dt, 10); sp = T.walk; }
        }
        if (T.shooter) shooterTick(e, dt, () => seeing, ee => ratShot(ee)); // aim (glint), then fire: engine/foes.js
        else if (e.aim > 0) {
          e.aim -= dt; e.bits.glint.visible = (e.aim * 14 | 0) % 2 === 0;
          if (e.aim <= 0) { e.bits.glint.visible = false; if (seeing) ratShot(e); e.shoot = rnd(1.4, 2.4); }
        } else if (seeing && (e.shoot -= dt) <= 0) e.aim = .65;
      } else { // charge
        const tx = e.seenT > 1.5 ? e.lastX : P.x, tz = e.seenT > 1.5 ? e.lastZ : P.z;
        const meleeRange = e.r + P.r + .4;
        if (d > meleeRange || e.seenT > 1.5) { walkTo(e, tx, tz, T.rush, dt); sp = T.rush; } else faceTo(e, Math.atan2(dx, dz), dt, 10);
        e.atk -= dt;
        if (d < meleeRange + .25 && Math.abs(P.y - e.y) < s * 1.3 && e.atk <= 0) { e.atk = s > 1.6 ? 1.3 : T.bite || .95; e.lunge = .3; hurtPlayer(T.dmg, 'hp', e.type); e.kb = { x: -dx / d * 5, z: -dz / d * 5, t: .2 }; }
      }
    }
    if (e.kb) { e.x += e.kb.x * dt; e.z += e.kb.z * dt; if ((e.kb.t -= dt) <= 0) e.kb = null; if (!e.fixed) pushTrees(e, e.r); }
    if (!e.fixed) { const ox = e.x - P.x, oz = e.z - P.z, od = Math.hypot(ox, oz), rr = e.r + P.r; if (od < rr && od > .001) { e.x = P.x + ox / od * rr; e.z = P.z + oz / od * rr; } }
    if (e.dying) continue;
    // pose
    e.g.position.set(e.x, e.y, e.z); e.g.rotation.y = e.yaw;
    e.ph += dt * Math.max(sp, 1.2) * 2.4;
    if (lying) { e.body.rotation.z = 1.35; e.body.position.y = .15 + Math.sin(time * 1.6 + e.ph) * .02; e.eyes.forEach(m => m.visible = false); }
    else {
      e.body.rotation.z = sp > 0 ? Math.sin(e.ph) * .1 : 0; e.body.position.y = sp > 0 ? Math.abs(Math.sin(e.ph)) * .14 : Math.sin(e.ph * .5) * .03;
      e.eyes.forEach(m => m.visible = true);
    }
    e.body.position.z = e.lunge > 0 ? Math.sin(e.lunge / .3 * Math.PI) * .5 : 0; if (e.lunge > 0) e.lunge -= dt;
    e.head.rotation.x = e.mode === 'sus' || e.mode === 'search' ? Math.sin(e.ph * 3) * .15 - .1 : 0;
    if (e.hitT > 0) { e.hitT -= dt; e.body.scale.setScalar(1 + e.hitT * 1.5); } else e.body.scale.setScalar(1);
    e.feet.forEach((f, k) => f.rotation.x = sp > 0 ? Math.sin(e.ph + k * Math.PI / 2 + (k > 1 ? Math.PI : 0)) * .6 : 0);
    STEALTH.showMark(e, d); // the ? / ! / z over its head
    // danger arrows for rats charging you from outside your view
    if (e.mode === 'alert' && !T.gun && d < 12) threat(e.x, e.z, 1 - d / 12);
  }
}
function updateZones(dt) {
  for (const z of ZONES) {
    if (!z.spawned && lastS >= z.s - 50) {
      populate(z);
      if (z.id !== 'camp' && !z.quiet) { const h = z.rats.some(o => o.T.horn); banner(z.name, h ? 'A horn rat keeps watch here. Get it first, or it calls for help.' : z.hint || 'Stay low and pick them off', 3.2); }
    }
    if (!z.spawned || z.cleared) continue;
    for (let i = z.waves.length - 1; i >= 0; i--) { const w = z.waves[i]; if ((w.t -= dt) <= 0) { z.waves.splice(i, 1); reinforce(z, w.n); } }
    if (!z.rats.length && !z.waves.length) {
      z.cleared = true;
      if (z.id === 'portal') { winSequence(); return; }
      if (z.quiet) continue;
      if (z.ghost) { ghosts++; score += 1000; banner(z.name + ' cleared', 'Never spotted: +1000', 2.8); } else banner(z.name + ' cleared', '', 2.2);
    }
  }
}

/* ---------- cutscenes, played in the game world ---------- */
const V = (x, y, z) => new THREE.Vector3(x, y, z), lookV = new THREE.Vector3();
const showRats = [];
function startIntro() {
  introSeen = true;
  const st = pathAt(3), fx = st.dx, fz = st.dz, rx = -fz, rz = fx;
  hero.position.set(st.x, 0, st.z); hero.rotation.y = Math.atan2(fx, fz); hero.visible = true;
  const z5 = Z('portal'), f = z5.fire;
  for (let i = 0; i < 6; i++) showRats.push(spawnRat(i % 3 ? 'rat' : 'rifle', f.x, f.z, { mode: 'show', showA: i / 6 * 6.283 }));
  const hx = st.x, hz = st.z, far = pathAt(PATHL - 70), mid = pathAt(70);
  CUT.play([
    { d: 5.5, title: 'Behind Rat Lines', txt: 'Clara crossed the river safely. Ahead is the clearing where the angels will open the portal to the Land of Sweets.', p0: V(hx - fx * 4.5 - rx * 2.5, 1.4, hz - fz * 4.5 - rz * 2.5), p1: V(hx - fx * 3 - rx * 1.2, 2.4, hz - fz * 3 - rz * 1.2), l0: V(hx + fx * 6, 1.6, hz + fz * 6), l1: V(hx + fx * 14, 2.4, hz + fz * 14) },
    { d: 6.5, txt: 'But while the army guarded her sleigh, the rats seized the clearing.', p0: V(mid.x, 24, mid.z + 30), p1: V(far.x, 22, far.z + 6), l0: V(mid.x, 0, mid.z - 40), l1: V(PORTAL.x, 2, PORTAL.z) },
    { d: 6, txt: 'Now the Rat King\'s rats hold it, and their patrols are all through the forest.', p0: V(z5.x + 17, 6, z5.z + 16), p1: V(z5.x - 12, 4.5, z5.z + 17), l0: V(f.x, 1.2, f.z), l1: V(PORTAL.x, 2.5, PORTAL.z) },
    { d: 5.5, txt: 'Too many to fight head on. Stay low, pick them off, and take the clearing back.', p0: V(hx + fx * 2.6, 1.7, hz + fz * 2.6), p1: V(hx + fx * 1.5 + rx * .7, 1.9, hz + fz * 1.5 + rz * .7), l0: V(hx, 1.8, hz), l1: V(hx, 1.95, hz) }
  ], () => {
    hero.visible = false;
    showRats.forEach(e => { scene.remove(e.g); const j = rats.indexOf(e); if (j >= 0) rats.splice(j, 1); }); showRats.length = 0;
    banner('Reach the portal', isTouch ? 'Tap DUCK and hide in the snowy bushes' : 'Crouch (C) in the snowy bushes to stay hidden', 3.4);
    startAmb();
  }, { fov: 60 });
}
const eyeSprites = [];
function winSequence() {
  firing = false; ARMS.setAim(false); setCrouch(false);
  const z5 = Z('portal'), hx = z5.x, hz = z5.z + 1.5;
  hero.position.set(hx, 0, hz); hero.rotation.y = Math.PI; hero.visible = true;
  portal.flag.material.map = nutFlagTex; portal.flag.material.needsUpdate = true; portal.glow.material.opacity = .5;
  for (let i = 0; i < 9; i++) { // eyes gathering in the dark trees
    const a = rnd(-1, 1), r = rnd(26, 34), x = hx + Math.sin(a) * r, z = hz + Math.cos(a) * r, y = rnd(.6, 1.3);
    [-.14, .14].forEach(o => { const sp = glowSprite(0xff3030, .45, .95); sp.position.set(x + o, y, z); scene.add(sp); eyeSprites.push(sp); });
  }
  sfx.win(); stopAmb();
  CUT.play([
    { d: 5, title: 'The Portal Is Ours!', txt: 'The clearing is ours again, and the angels can start to open the portal.', p0: V(hx + 9, 3, hz + 8), p1: V(hx - 8, 3.6, hz + 7), l0: V(hx, 2, hz - 3), l1: V(hx, 2.2, hz - 4) },
    { d: 6, txt: 'But it takes them all night, and more rats are already gathering in the trees.', p0: V(hx, 2.4, hz - 2), p1: V(hx, 4.5, hz - 6), l0: V(hx, 2, hz + 30), l1: V(hx, 1.2, hz + 30), start() { sfx.growl(); } },
    { d: 5, txt: 'Dig in. Hold the clearing until the portal opens.', p0: V(hx + 1.4, .7, hz - 2.6), p1: V(hx + .7, .8, hz - 2), l0: V(hx, 1.9, hz), l1: V(hx, 2, hz) }
  ], () => endGame(true), { fov: 60, unlock: true });
}

/* ---------- game flow ---------- */
/* ---------- the mission's hooks into the engine ---------- */
LEVEL.targets = () => {
  const out = foeTargets(rats, { skip: e => e.mode === 'show', cy: e => (e.mode === 'sleep' ? .45 : .7) * e.T.s, rk: .85, feet: e => e.y, hit: (e, n, at, info) => damage(e, n, at, info ? info.kind : 'shot', info) });
  // powder kegs: a shot sets one off at once, a blast lights a short fuse
  for (const k of kegs) if (k.alive) out.push({ x: k.x, y: .5, z: k.z, r: .55, noAssist: true, noMelee: true, noTrap: true, hit: (n, at, info) => { if (info && info.kind === 'blast') { k.alive = false; k.fuse = .15; } else blowKeg(k); return false; } });
  return out;
};
LEVEL.onShot = (g, G) => noiseAt(P.x, P.z, G.noise || 0);
LEVEL.onNoise = (p, r) => noiseAt(p.x, p.z, Math.max(r, 32));
LEVEL.onBlast = (p, R) => { for (const t of KIT.traps) if (!t.snapped && Math.hypot(t.x - p.x, t.z - p.z) < R * .6) { t.snapped = true; t.ch.visible = false; } };
LEVEL.world = {
  collide(e, r, feet) {
    pushTrees(e, r, feet);
    for (const k of kegs) if (k.alive) { const dx = e.x - k.x, dz = e.z - k.z, d = Math.hypot(dx, dz), rr = .5 + r; if (d < rr && d > 1e-4) { e.x = k.x + dx / d * rr; e.z = k.z + dz / d * rr; } }
    if (!allowed(e.x, e.z)) { const np = nearPath(e.x, e.z), k = ROAM / np.d; e.x = np.x + (e.x - np.x) * k; e.z = np.z + (e.z - np.z) * k; }
    e.z = Math.min(e.z, 14.5);
  },
  ground: (x, z, feet) => groundAt(x, z, feet), hit: (o, d, maxT) => sceneHit(o, d, maxT)
};
LEVEL.reset = (cpd) => {
  rats.forEach(e => scene.remove(e.g)); rats.length = 0; showRats.length = 0;
  eyeSprites.forEach(s => scene.remove(s)); eyeSprites.length = 0;
  kegs.forEach(k => { k.alive = true; k.fuse = 0; k.g.visible = true; });
  ZONES.forEach(z => Object.assign(z, { spawned: false, cleared: false, rats: [], alarmed: false, ghost: true, hornBlown: false, capCalled: false, waves: [] }));
  hero.visible = false; portal.flag.material.map = ratFlagTex; portal.flag.material.needsUpdate = true; portal.glow.material.opacity = .18;
  P.stepT = 0;
  if (cpd) {
    placePlayer(CPPOS.x - 1.5, 0, CPPOS.z, pathAt(CP_S).yaw);
    takedowns = cpd.takedowns; ghosts = cpd.ghosts; cpTaken = true;
    ZONES.forEach(z => { if (z.s < CP_S) { z.spawned = true; z.cleared = true; } });
  } else {
    const st = pathAt(1); placePlayer(st.x, 0, st.z, st.yaw);
    takedowns = 0; ghosts = 0; cpTaken = false;
  }
  sniperPick.visible = !P.has.pistol;
  PLACED.forEach(g => { if (!cpd || nearPath(g.x, g.z).s > CP_S - 2) KIT.present(g.kind, g.x, g.y || 0, g.z); });
  plumSpots.forEach(p => { if (!cpd || nearPath(p.x, p.z).s > CP_S) dropPlum(p.x, p.z, 0, true); });
  lastS = nearPath(P.x, P.z).s; lastObj = ''; lastSt = '';
  if (cpd) banner('Back at the checkpoint', 'The sled convoy is up ahead', 2.6);
  else if (!introSeen) startIntro();
  else banner('Reach the portal', isTouch ? 'Tap DUCK and hide in the snowy bushes' : 'Crouch (C) in the snowy bushes to stay hidden', 3.4);
  startAmb(); updHud();
};
LEVEL.onEnd = () => stopAmb();
LEVEL.onPause = () => stopAmb();
LEVEL.onResume = () => startAmb();
LEVEL.endText = (won, why) => {
  if (won) score += Math.round(P.hp) * 10 + Math.max(0, Math.round(900 - time)) * 5;
  const mm = Math.floor(time / 60), ss = String(Math.floor(time % 60)).padStart(2, '0');
  const tally = `${kills} rats routed, ${takedowns} silent takedowns, ${ghosts} camps cleared without being spotted.`;
  return won ? { title: 'The Portal Is Ours!', text: `You fought your way through the forest and took back the clearing in ${mm}:${ss}. ${tally}`, quiet: true }
    : { title: 'Caught by the rats', text: `The rats dragged you into the snow after ${mm}:${ss}. ${tally}` };
};
LEVEL.cutWorld = dt => updateRats(dt, true);
LEVEL.menuCam = t => { t *= .06; const p = pathAt(6 + (t * 8) % 60); camera.position.set(p.x + Math.sin(t) * 3, 2.4, p.z + 4); camera.rotation.set(-.05, p.yaw + Math.sin(t) * .3, 0); };
LEVEL.debug = () => ({ TRACKS, WALLS, POND, STOCK, BIG, trees, chunks, nearPath, allowed, beside, sceneHit, rats, kegs, ZONES, PLACED, CPPOS, CP_S, PATHL, pickups, pathAt, winSequence, takeCheckpoint, get lastS() { return lastS; }, get takedowns() { return takedowns; }, get ghosts() { return ghosts; } });
function takeCheckpoint() {
  cpTaken = true; SAVE.checkpoint({ takedowns, ghosts }, false);
  sfx.chime(); banner('Checkpoint', 'If the rats get you, you can start again from here', 2.6);
}

let lastObj = '', lastSt = '';
function updHudFrame() {
  const z5 = Z('portal'), atPortal = z5.spawned && Math.hypot(P.x - z5.x, P.z - z5.z) < 40;
  const left = z5.rats.length + z5.waves.reduce((a, w) => a + w.n, 0);
  const o = atPortal ? `Take the portal|${left} rat${left === 1 ? '' : 's'} left` : `Reach the portal|${Math.max(0, Math.round(PATHL - lastS))} steps up the trail`;
  if (o !== lastObj) { lastObj = o; const [a, b] = o.split('|'); setObjective(a + ': ' + b); }
  // the arrow points along the trail a little ahead of you (or at the portal's defenders), so the woods never lose you
  const cap = z5.captain, tg = atPortal ? (cap && !cap.dying ? cap : PORTAL) : pathAt(Math.min(PATHL, nearPath(P.x, P.z).s + 22)); objArrowTo(tg.x, tg.z);
  // the Hidden / Seen line is the shared stealth system's (engine/stealth.js)
}

/* ---------- main loop ---------- */
LEVEL.update = (dt, moving) => {
  // footsteps (running is loud, walking a little, crouching silent) are the shared stealth system's (engine/stealth.js)
  lastS = Math.max(lastS, nearPath(P.x, P.z).s);

  // pickups
  if (!P.has.pistol && Math.hypot(P.x - pickups[0].x, P.z - pickups[0].z) < 2.3) {
    sniperPick.visible = false; KIT.add('pistol', 5);
    giveGun('pistol', true, isTouch ? 'Tap AIM to look down the scope. It\'s quiet, so it won\'t give you away.' : 'Press 6, then Z for the scope. It\'s quiet, so it won\'t give you away.');
  }
  for (const k of kegs) if (!k.alive && k.fuse > 0 && (k.fuse -= dt) <= 0) { k.fuse = 0; k.alive = true; blowKeg(k); }
  if (!cpTaken && Math.hypot(P.x - CPPOS.x, P.z - CPPOS.z) < 3.2) takeCheckpoint();

  updateZones(dt);
  if (state !== 'play') return;
  updateRats(dt, false);
  updateBalls(dt);
  updHudFrame();
};
function updateLights() {
  const cands = [];
  for (const m of emitters) if (m.on()) cands.push(m);
  for (const e of rats) if (e.lantern && !e.dying && e.g.visible) { e.g.updateMatrixWorld(); const p = e.bits.lantern.getWorldPosition(v3); cands.push({ x: p.x, y: p.y, z: p.z, i: 1.4, r: 10, ph: e.ph }); }
  const cx = camera.position.x, cz = camera.position.z;
  cands.sort((a, b) => Math.hypot(a.x - cx, a.z - cz) - Math.hypot(b.x - cx, b.z - cz));
  const tt = performance.now() / 1000;
  lightPool.forEach((l, i) => { const c = cands[i]; if (c && Math.hypot(c.x - cx, c.z - cz) < 60) { l.position.set(c.x, c.y, c.z); l.distance = c.r; l.intensity = c.i * (1 + Math.sin(tt * 11 + c.ph) * .08 + Math.sin(tt * 6.7 + c.ph * 2) * .1); } else l.intensity = 0; });
}
LEVEL.always = (dt) => {
  cullChunks();
  for (const r of rings) if (r.m.visible) { r.t += dt; const k = r.t / .4; r.m.scale.setScalar(.3 + k * r.R); r.m.material.opacity = Math.max(0, .8 * (1 - k)); if (k >= 1) r.m.visible = false; }
  if (boomT > 0 && (boomT -= dt) <= 0) boomL.intensity = 0; else if (boomT > 0) boomL.intensity = 5 * boomT / .25;
  const tt = performance.now() / 1000;
  for (const m of emitters) { if (!m.f1) continue; const fl = Math.sin(tt * 13 + m.ph) * .12 + Math.sin(tt * 7.3 + m.ph * 2) * .15; m.f1.scale.y = (m.f1.userData.s || (m.f1.userData.s = m.f1.scale.x)) * (1 + fl); m.halo.material.opacity = .7 + fl; }
  portal.mat.opacity = (portal.flag.material.map === nutFlagTex ? .28 : .08) + Math.sin(tt * 2.2) * .04;
  cpGlow.material.opacity = cpTaken ? .15 : .4 + Math.sin(tt * 3) * .15;
  if (sniperPick.visible) { sniperPick.rotation.y = tt * 1.2; sniperPick.position.y = pickups[0].y + Math.sin(tt * 2.4) * .08; }
  updateLights();
  const pa = flakeGeo.attributes.position, arr = pa.array, cx = camera.position.x, cz = camera.position.z;
  for (let i = 0; i < flakeN; i++) {
    const j = i * 3; arr[j + 1] -= flakeV[i] * dt; arr[j] += Math.sin(tt * .7 + i) * .3 * dt;
    if (arr[j + 1] < 0 || Math.abs(arr[j] - cx) > 34 || Math.abs(arr[j + 2] - cz) > 34) { arr[j + 1] = arr[j + 1] < 0 ? 22 : rnd(0, 22); arr[j] = cx + rnd(-30, 30); arr[j + 2] = cz + rnd(-30, 30); }
  }
  pa.needsUpdate = true;
};
