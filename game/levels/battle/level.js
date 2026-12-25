/* Mission 4: The Great Battle, at midnight in the very parlor of the party (levels/shared/big-parlor.js; ballet.js places it,
   and has Clara, the slipper and the prince). The parlor floor at toy size, the toy army and its orders, the rat army, the fort,
   the cannons, the block tower and the Rat King. Runs on the shared engine (engine/*.js); settings and text are in data.js. */

/* ---------- basics ---------- */
const PX = 36, PZMAX = 44, EX = 40, EZMIN = -52, EZMAX = 50;
const HOLES = [-34, -12, 12, 34], GAPS = [-35, -15, 15, 35];
let minZ = -28;
let seed = 4242;
const srnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };




// merge many little parts into one mesh with vertex colours, so a crowd stays cheap to draw
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _c = new THREE.Color();
class MB {
  constructor() { this.parts = []; }
  add(geo, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) { this.parts.push([geo, col, x, y, z, rx, ry, rz, sx, sy, sz]); return this; }
  build() {
    const pos = [], col = [];
    for (const [geo, c, x, y, z, rx, ry, rz, sx, sy, sz] of this.parts) {
      const g = geo.index ? geo.toNonIndexed() : geo.clone();
      _e.set(rx, ry, rz); _q.setFromEuler(_e); _m4.compose(_p.set(x, y, z), _q, _s.set(sx, sy, sz)); g.applyMatrix4(_m4);
      const a = g.attributes.position.array;
      for (let i = 0; i < a.length; i++) pos.push(a[i]);
      if (c == null && g.attributes.color) { const ca = g.attributes.color.array; for (let i = 0; i < ca.length; i++) col.push(ca[i]); }
      else { _c.setHex(c || 0xffffff); for (let i = 0; i < a.length / 3; i++) col.push(_c.r, _c.g, _c.b); }
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    out.computeVertexNormals(); out.computeBoundingSphere();
    return out;
  }
}
const VC = new THREE.MeshLambertMaterial({ vertexColors: true });
const VCB = new THREE.MeshBasicMaterial({ vertexColors: true });

/* ---------- lights ---------- */
const hemi = new THREE.HemisphereLight(0x9a86b0, 0x2a1810, .62); scene.add(hemi);
const moonL = new THREE.DirectionalLight(0xa8b8ff, .35); moonL.position.set(-30, 60, -80); scene.add(moonL);
const treeL = new THREE.PointLight(0xffc080, 1.5, 120, 1); treeL.position.set(46, 16, -16); scene.add(treeL);
const boomL = new THREE.PointLight(0xffa040, 0, 26, 2); scene.add(boomL);

/* ---------- the parlor: the room itself is built in the cover section below, once there are boxes to fill (ballet.js) ---------- */
// the rat holes in the room's baseboard, rimmed, with eyes glinting in the dark (the room draws the holes themselves)
HOLES.forEach(x => {
  const tr = mesh(new THREE.TorusGeometry(2.5, .22, 5, 16, Math.PI), L(0x8a6a4a), x, 0, -56.6);
  const eyes = glowSprite(0xff3030, .9, .7); eyes.position.set(x + .5, 1.1, -56.4); scene.add(eyes);
});
const fireFx = [];
// the toy box the army marches out of
{
  mesh(new THREE.BoxGeometry(44, 12, 10), L(0x2f4f9f), 0, 6, 60);
  mesh(new THREE.BoxGeometry(45, 1.2, 10.6), L(0xe8b84a), 0, 12, 60);
  mesh(new THREE.BoxGeometry(45, 1.2, 10.6), L(0xe8b84a), 0, 1, 60);
}

/* ---------- cover on the field ---------- */
const boxes = [], cyls = [];
battleRoom(); // the shared parlor, turned so this field lies along the tree's side of it; its furniture joins boxes and cyls
const TREE = PARLOR.treeF; // the Christmas tree, off the right flank
function addBox(x, z, w, d, h) { boxes.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, h }); }
function gift(x, z, w, d, h, col, rib) {
  mesh(new THREE.BoxGeometry(w, h, d), L(col), x, h / 2, z);
  const rm = L(rib);
  mesh(new THREE.BoxGeometry(w + .08, h + .08, .5), rm, x, h / 2, z); mesh(new THREE.BoxGeometry(.5, h + .08, d + .08), rm, x, h / 2, z);
  const t1 = mesh(new THREE.TorusGeometry(.7, .2, 5, 10), rm, x - .45, h + .45, z); t1.rotation.set(0, Math.PI / 2, .5);
  const t2 = mesh(new THREE.TorusGeometry(.7, .2, 5, 10), rm, x + .45, h + .45, z); t2.rotation.set(0, Math.PI / 2, -.5);
  addBox(x, z, w, d, h);
}
gift(-27, 6, 6, 6, 5, 0xb3122e, 0xe8b84a);
gift(25, 12, 7, 6, 6, 0x1f7a4a, 0xf3ead6);
gift(10, -8, 5, 5, 4, 0x2f5fbf, 0xe8b84a);
gift(-9, -17, 6, 4, 4.5, 0x6a2fbf, 0xf3ead6);
gift(28, -20, 6, 6, 5, 0xe8a33a, 0xb3122e);
gift(-29, -21, 5, 5, 5, 0xd4213a, 0x1f7a4a);
gift(-3, 5, 3.5, 3.5, 3, 0xf3ead6, 0xb3122e);
{
  const letters = 'NUTCRACKER', cols = ['#b3122e', '#2f5fbf', '#1f7a4a', '#e8a33a', '#6a2fbf'];
  const mats = letters.split('').map((ch, i) => new THREE.MeshLambertMaterial({ map: canvasTex(64, 64, (g) => { g.fillStyle = cols[i % 5]; g.fillRect(0, 0, 64, 64); g.strokeStyle = '#f6ecd9'; g.lineWidth = 5; g.strokeRect(4, 4, 56, 56); g.fillStyle = '#f6ecd9'; g.font = '900 40px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 32, 35); }) }));
  const bg = new THREE.BoxGeometry(2.6, 2.6, 2.6);
  [[15, 20, .3], [-13, 18, .8], [20, -3, .2], [-22, -12, 1.1], [3, -24, .5], [-16, -27, .1], [33, 0, .6]].forEach(([x, z, r], i) => { const b = mesh(bg, mats[i % mats.length], x, 1.3, z); b.rotation.y = r; addBox(x, z, 2.9, 2.9, 2.6); });
  // a toy drum
  const drum = mesh(new THREE.CylinderGeometry(2, 2, 2.4, 14), L(0xb3122e), 6, 1.2, 16); mesh(new THREE.CylinderGeometry(2.05, 2.05, .3, 14), L(0xe8b84a), 6, 2.35, 16); mesh(new THREE.CylinderGeometry(2.05, 2.05, .3, 14), L(0xe8b84a), 6, .1, 16);
  cyls.push({ x: 6, z: 16, r: 2, h: 2.4 });
}
// the rats' cheese fort at the far end, and the Rat King's throne
const cheeseTex = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#e8b830'; g.fillRect(0, 0, w, h); g.fillStyle = '#c4901a'; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(rnd(0, w), rnd(0, h), rnd(4, 13), 0, 7); g.fill(); } }, [2, 1]);
const cheeseM = new THREE.MeshLambertMaterial({ map: cheeseTex });
[[-30, -18], [-12, 12], [18, 30]].forEach(([a, b]) => {
  const w = b - a, x = (a + b) / 2;
  mesh(new THREE.BoxGeometry(w, 4.5, 3), cheeseM, x, 2.25, -34.5);
  for (let k = 0; k < Math.floor(w / 4); k++) { const wd = mesh(new THREE.CylinderGeometry(1.6, 1.6, 3, 3), cheeseM, a + 2 + k * 4, 5.2, -34.5); wd.rotation.set(Math.PI / 2, 0, Math.PI / 2); }
  addBox(x, -34.5, w, 3, 4.5);
});
mesh(new THREE.BoxGeometry(7, 4, 6), cheeseM, 0, 2, -45);
addBox(0, -45, 7, 6, 4);
{ const back = mesh(new THREE.CylinderGeometry(3.2, 3.2, 1, 3), cheeseM, 0, 7, -47.4); back.rotation.set(Math.PI / 2, 0, 0); back.scale.set(1, 1, 1.4); }
// the allied big cannon on the left flank
const bigCannon = { x: -22, z: 14, g: new THREE.Group(), wrecked: false, t: 3 };
{
  const g = bigCannon.g; g.position.set(bigCannon.x, 0, bigCannon.z); scene.add(g);
  const brass = M(0xc9a040, { metalness: .7, roughness: .35 }), wheelM = L(0xb3122e), woodM = L(0x6a3a1a);
  mesh(new THREE.BoxGeometry(1.6, .8, 3.4), woodM, 0, 1.1, .4, g);
  [-1, 1].forEach(s => { const w = mesh(new THREE.CylinderGeometry(1.2, 1.2, .3, 12), wheelM, s * 1.05, 1.2, 0, g); w.rotation.z = Math.PI / 2; mesh(new THREE.CylinderGeometry(.25, .25, .4, 8), brass, s * 1.05, 1.2, 0, g).rotation.z = Math.PI / 2; });
  bigCannon.barrel = new THREE.Group(); bigCannon.barrel.position.set(0, 1.9, 0); g.add(bigCannon.barrel);
  const br = mesh(new THREE.CylinderGeometry(.45, .65, 3.6, 12), brass, 0, 0, -1.4, bigCannon.barrel); br.rotation.x = Math.PI / 2;
  mesh(new THREE.TorusGeometry(.5, .12, 6, 12), brass, 0, 0, -3.2, bigCannon.barrel);
  bigCannon.barrel.rotation.x = .25;
  cyls.push({ x: bigCannon.x, z: bigCannon.z, r: 1.8, h: 2.4 });
}
// the launcher the gunner leaves behind
const launcher = new THREE.Group(); scene.add(launcher); launcher.visible = false;
{
  const brass = M(0xc9a040, { metalness: .7, roughness: .35 });
  const b = mesh(new THREE.CylinderGeometry(.22, .28, 1.4, 10), brass, 0, 0, 0, launcher); b.rotation.x = Math.PI / 2;
  mesh(new THREE.BoxGeometry(.24, .26, .6), L(0x6a3a1a), 0, -.1, .8, launcher);
  const w = mesh(new THREE.CylinderGeometry(.26, .26, .08, 10), L(0xb3122e), .3, -.1, .2, launcher); w.rotation.z = Math.PI / 2;
  const beam = mesh(new THREE.CylinderGeometry(.7, .7, 14, 10, 1, true), additive(0xffd060, { opacity: .18 }), 0, 6, 0, launcher);
  launcher.add(glowSprite(0xffd060, 3, .8));
}
// checkpoint flag
const flag = new THREE.Group(); scene.add(flag); flag.visible = false; flag.position.set(0, 0, -13);
{
  mesh(new THREE.CylinderGeometry(.08, .08, 5, 6), L(0xe8b84a), 0, 2.5, 0, flag);
  const cloth = mesh(new THREE.PlaneGeometry(2.4, 1.5), new THREE.MeshLambertMaterial({ color: 0xb3122e, side: THREE.DoubleSide }), 1.2, 4.2, 0, flag);
  mesh(new THREE.SphereGeometry(.18, 8, 6), L(0xe8b84a), 0, 5.05, 0, flag);
  flag.cloth = cloth;
}

/* ---------- the toy fort the army holds ---------- */
const FZ = 36, WALL_H = 1.2, fortSegs = [];
const db = { a: 0, target: 0, hp: 6, broken: false, solid: false };
const gateBox = { x0: -4, x1: 4, z0: FZ - .9, z1: FZ + .6, h: 4, fort: true, gate: true };
const drawPivot = new THREE.Group(); drawPivot.position.set(0, 0, FZ - .6); scene.add(drawPivot);
let plank, chains = [];
{
  const blueM = L(0x2f5f9f), trimM = L(0xe8b84a), roofM = L(0xb3122e), woodM = L(0x7a4a24), rubM = L(0x24487a);
  for (let x = -38; x <= 38; x += 4) {
    if (Math.abs(x) < 4 || Math.abs(x) === 6 || Math.abs(x) === 26) continue;
    const ms = [mesh(new THREE.BoxGeometry(4, WALL_H, 1.2), blueM, x, WALL_H / 2, FZ), mesh(new THREE.BoxGeometry(4.04, .14, 1.26), trimM, x, WALL_H, FZ)];
    [-1, 1].forEach(k => ms.push(mesh(new THREE.BoxGeometry(1.1, .55, 1.2), blueM, x + k, WALL_H + .34, FZ)));
    const rub = new THREE.Group(); rub.position.set(x, 0, FZ); rub.visible = false; scene.add(rub);
    for (let i = 0; i < 4; i++) { const r = mesh(new THREE.BoxGeometry(rnd(.8, 1.4), rnd(.3, .6), rnd(.6, 1)), rubM, rnd(-1.5, 1.5), .2, rnd(-1.2, 1.2), rub); r.rotation.set(rnd(-.5, .5), rnd(0, 3), rnd(-.5, .5)); }
    const box = { x0: x - 2, x1: x + 2, z0: FZ - .6, z1: FZ + .6, h: WALL_H, fort: true };
    boxes.push(box); fortSegs.push({ x, box, ms, rub, up: true });
  }
  [-26, -6, 6, 26].forEach(x => {
    mesh(new THREE.CylinderGeometry(2.1, 2.3, 5, 12), blueM, x, 2.5, FZ);
    mesh(new THREE.CylinderGeometry(2.25, 2.25, .3, 12), trimM, x, 5, FZ);
    mesh(new THREE.ConeGeometry(2.5, 2.8, 12), roofM, x, 6.5, FZ);
    mesh(new THREE.CylinderGeometry(.05, .05, 1.4, 5), trimM, x, 8.5, FZ);
    const fl = mesh(new THREE.PlaneGeometry(1, .6), new THREE.MeshLambertMaterial({ color: 0xb3122e, side: THREE.DoubleSide }), x + .5, 8.9, FZ); fl.userData.wave = 1;
    cyls.push({ x, z: FZ, r: 2.1, h: 5 });
  });
  mesh(new THREE.BoxGeometry(10, 1.2, 1.4), blueM, 0, 4.6, FZ); mesh(new THREE.BoxGeometry(10.1, .2, 1.5), trimM, 0, 5.2, FZ);
  plank = new THREE.Group(); drawPivot.add(plank);
  mesh(new THREE.BoxGeometry(8, .3, 5.6), woodM, 0, .15, -2.8, plank);
  for (let i = 0; i < 6; i++) mesh(new THREE.BoxGeometry(8.05, .32, .06), L(0x4a2a14), 0, .15, -.5 - i * .95, plank);
  [-1, 1].forEach(k => { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: 0x9aa0aa })); l.frustumCulled = false; scene.add(l); chains.push(l); });
}
function setGateSolid(on) { if (on === db.solid) return; db.solid = on; const i = boxes.indexOf(gateBox); if (on && i < 0) boxes.push(gateBox); if (!on && i >= 0) boxes.splice(i, 1); }
function updateFort(dt) {
  const was = db.a; db.a += clamp(db.target - db.a, -dt * .7, dt * .7);
  if ((was < db.target && db.a >= db.target) || (was > db.target && db.a <= db.target)) noise(.2, .25, 500);
  drawPivot.rotation.x = db.a * Math.PI / 2;
  setGateSolid(!db.broken && db.a > .6);
  drawPivot.updateMatrixWorld();
  chains.forEach((l, i) => { const k = i ? 1 : -1, p = l.geometry.attributes.position; _v.set(k * 3.6, .3, -5.4).applyMatrix4(drawPivot.matrixWorld); p.setXYZ(0, k * 4.6, 4.4, FZ - .6); p.setXYZ(1, _v.x, _v.y, _v.z); p.needsUpdate = true; l.visible = !db.broken; });
}
function hitGate(n) {
  if (db.broken) return;
  db.hp -= n; sfx.thud(volOf(0, FZ), panOf(0, FZ)); burst(new THREE.Vector3(rnd(-3, 3), 1.6, FZ - 1), 0x7a4a24, 10, 4, .9); puff(0, 1.5, FZ - 1.5, 2.2, 2);
  if (Math.hypot(P.x, P.z - FZ) < 18) P.shake = Math.max(P.shake, .15);
  plank.rotation.x = .06;
  if (db.hp <= 0) breakGate(); else hint(`The ram hits the gate. ${db.hp} more hits and it breaks`, 1600);
}
function breakGate() {
  if (db.broken) return;
  db.broken = true; db.hp = 0; plank.visible = false; setGateSolid(false);
  burst(new THREE.Vector3(0, 1.5, FZ - 1), 0x7a4a24, 26, 7, 1.2); sfx.boom(volOf(0, FZ), panOf(0, FZ)); puff(0, 2, FZ, 3, 3);
  banner('The gate is broken!', 'Hold them at the gap', 2.4);
}
function breachSeg(seg) {
  if (!seg.up) return;
  seg.up = false; seg.ms.forEach(m => m.visible = false); seg.rub.visible = true;
  const i = boxes.indexOf(seg.box); if (i >= 0) boxes.splice(i, 1);
  burst(new THREE.Vector3(seg.x, 1, FZ), 0x2f5f9f, 20, 6, 1.1); puff(seg.x, 1.5, FZ, 2.6, 3);
  hint('The rats blew a hole in the fort wall!', 2000);
}
function resetFort() {
  fortSegs.forEach(seg => { seg.up = true; seg.ms.forEach(m => m.visible = true); seg.rub.visible = false; if (!boxes.includes(seg.box)) boxes.push(seg.box); });
  Object.assign(db, { a: 0, target: 0, hp: 6, broken: false }); plank.visible = true; setGateSolid(false);
}
// openings in the fort wall a rat can get through: the open gate and any breach
function fortOpenings() { const o = []; if (db.broken || db.a < .3) o.push(0); for (const sg of fortSegs) if (!sg.up) o.push(sg.x); return o; }
function fortRoute(e, tx, tz) {
  const inT = tz > FZ + .7, inE = e.z > FZ + .7;
  if (inT === inE) return null;
  const ops = fortOpenings(), side = inE ? 1 : -1;
  if (!ops.length) return { x: clamp(tx, -38, 38), z: FZ + side * 1.7, blocked: true };
  let ox = ops[0], bd = 1e9; for (const o of ops) { const d = Math.abs(o - e.x) + Math.abs(o - tx) * .5; if (d < bd) { bd = d; ox = o; } }
  if (Math.abs(e.x - ox) < 1.6 && Math.abs(e.z - FZ) < 3) return { x: ox, z: FZ - side * 3.2 };
  return { x: ox, z: FZ + side * 2.8 };
}

/* ---------- the rats' cannon behind its sandbags ---------- */
const ratCannon = { x: 10, z: -16, g: new THREE.Group(), ours: false, t: 6, kick: 0 };
{
  const g = ratCannon.g; g.position.set(ratCannon.x, 0, ratCannon.z); scene.add(g);
  const iron = M(0x2a2c32, { metalness: .6, roughness: .4 }), sackM = L(0xc8a868);
  mesh(new THREE.BoxGeometry(1.4, .7, 2.8), L(0x6a2a1a), 0, .9, 0, g);
  [-1, 1].forEach(k => { const w = mesh(new THREE.CylinderGeometry(1, 1, .28, 12), L(0x3a2a1a), k * .9, 1, 0, g); w.rotation.z = Math.PI / 2; });
  ratCannon.barrel = new THREE.Group(); ratCannon.barrel.position.set(0, 1.7, 0); g.add(ratCannon.barrel);
  const br = mesh(new THREE.CylinderGeometry(.38, .55, 3.2, 12), iron, 0, 0, 1.2, ratCannon.barrel); br.rotation.x = Math.PI / 2;
  mesh(new THREE.TorusGeometry(.42, .1, 6, 12), iron, 0, 0, 2.8, ratCannon.barrel);
  ratCannon.barrel.rotation.x = -.3;
  mesh(new THREE.CylinderGeometry(.05, .05, 4, 5), L(0x3a2a1a), -1.6, 2, -1.2, g);
  ratCannon.cloth = mesh(new THREE.PlaneGeometry(1.6, 1), new THREE.MeshLambertMaterial({ color: 0x1a1a1e, side: THREE.DoubleSide }), -.8, 3.5, -1.2, g); ratCannon.cloth.userData.wave = 1;
  cyls.push({ x: ratCannon.x, z: ratCannon.z, r: 1.5, h: 2.2 });
  for (let a = -Math.PI; a < Math.PI - .01; a += .42) {
    if (Math.abs(a) < .75) continue; // the opening faces our lines
    const x = ratCannon.x + Math.sin(a) * 4.2, z = ratCannon.z + Math.cos(a) * 4.2;
    const sk = mesh(new THREE.BoxGeometry(1.6, .9, 1), sackM, x, .45, z); sk.rotation.y = a; sk.scale.set(1, 1, 1);
    boxes.push({ x0: x - .7, x1: x + .7, z0: z - .7, z1: z + .7, h: .9, fort: true });
  }
}
function ratCannonTick(dt) {
  const rc = ratCannon;
  rc.kick = Math.max(0, rc.kick - dt * 1.5); rc.barrel.position.z = -rc.kick;
  if (!rc.ours) {
    if (phase !== 'hold' && phase !== 'push') return;
    if ((rc.t -= dt) > 0) return; rc.t = rnd(6.5, 8.5);
    const live = allies.filter(a => !a.dying && !a.cheer && a.z > rc.z + 8);
    let tx, tz;
    if (Math.random() < .25 && P.z > rc.z + 8) { tx = P.x; tz = P.z; } else if (live.length) { const a = live[Math.floor(Math.random() * live.length)]; tx = a.x; tz = a.z; } else return;
    const mx = rc.x, mz = rc.z + 2.9; lobBomb(mx, 2.4, mz, clamp(tx + rnd(-1.5, 1.5), -PX, PX), clamp(tz + rnd(-1.5, 1.5), minZ, PZMAX), 1.7); rc.kick = .4;
    muzzleFlash(mx, 2.4, mz, 3, 0xffb040); puff(mx, 2.6, mz, 2.2, 3); sfx.cannon();
  } else {
    if (phase !== 'fort' && phase !== 'king') return;
    if ((rc.t -= dt) > 0) return; rc.t = rnd(5, 7);
    const tg = rats.filter(e => !e.dying && !e.T.archer && e.z > rc.z + 7 && e.z < FZ - 2);
    if (!tg.length) return;
    const e = tg[Math.floor(Math.random() * tg.length)], T = 1.4, g = 18, mx = rc.x, my = 2.4, mz = rc.z + 2.9;
    fireBall(mx, my, mz, (e.x - mx) / T, (0 - my + .5 * g * T * T) / T, (e.z - mz) / T, true); rc.kick = .4;
    muzzleFlash(mx, my, mz, 3, 0xffb040); puff(mx, 2.6, mz, 2.2, 3); sfx.cannon();
  }
}

/* ---------- book stacks where the rat archers perch ---------- */
const PERCHES = [{ x: -31, z: -6 }, { x: 24, z: -8 }, { x: -2, z: -28 }];
{
  const cover = [0x7a1a28, 0x1f4a7a, 0x2a5a2a, 0x6a4a1a, 0x3a2a5a], page = L(0xf3ead6);
  PERCHES.forEach((p, k) => {
    let y = 0;
    [[7, 1.4, 5], [6.3, 1.2, 4.6], [5.8, 1.3, 4.4], [5.0, 1.3, 3.8]].forEach(([w, h, d], i) => {
      const g = new THREE.Group(); g.position.set(p.x, y + h / 2, p.z); g.rotation.y = ((i * 7 + k * 3) % 5 - 2) * .05; scene.add(g);
      mesh(new THREE.BoxGeometry(w, h, d), L(cover[(i + k) % 5]), 0, 0, 0, g);
      mesh(new THREE.BoxGeometry(w - .3, h - .22, d + .04), page, .14, 0, 0, g);
      y += h;
    });
    p.y = y; addBox(p.x, p.z, 6.6, 4.8, y);
  });
}

/* ---------- a tall tower of letter blocks that can be toppled onto the rats ---------- */
const tower = { x: -14, z: -2, blocks: [], up: true, col: null };
{
  const cols = ['#b3122e', '#2f5fbf', '#1f7a4a', '#e8a33a', '#6a2fbf', '#d4213a'];
  const bg = new THREE.BoxGeometry(2.6, 2.6, 2.6);
  'SOLDAT'.split('').forEach((ch, i) => {
    const mat = new THREE.MeshLambertMaterial({ map: canvasTex(64, 64, (g) => { g.fillStyle = cols[i]; g.fillRect(0, 0, 64, 64); g.strokeStyle = '#f6ecd9'; g.lineWidth = 5; g.strokeRect(4, 4, 56, 56); g.fillStyle = '#f6ecd9'; g.font = '900 40px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 32, 35); }) });
    const m = mesh(bg, mat, tower.x + ((i * 37) % 7 - 3) * .05, 1.3 + i * 2.6, tower.z + ((i * 53) % 7 - 3) * .05); m.rotation.y = ((i * 29) % 9 - 4) * .07;
    tower.blocks.push({ m, home: m.position.clone(), rot: m.rotation.y, f: null, box: null });
  });
  tower.col = { x: tower.x, z: tower.z, r: 1.7, h: 15.6 }; cyls.push(tower.col);
}
function toppleTower(bx, bz) {
  if (!tower.up) return;
  tower.up = false; const ci = cyls.indexOf(tower.col); if (ci >= 0) cyls.splice(ci, 1);
  // it falls toward the thickest crowd of rats nearby, or away from the blast
  let dx = 0, dz = 0, n = 0;
  for (const e of rats) if (!e.dying && !e.T.archer && Math.hypot(e.x - tower.x, e.z - tower.z) < 20) { dx += e.x - tower.x; dz += e.z - tower.z; n++; }
  if (!n) { dx = tower.x - bx; dz = tower.z - bz; }
  if (Math.hypot(dx, dz) < .1) { dx = 0; dz = -1; }
  const l = Math.hypot(dx, dz); dx /= l; dz /= l;
  tower.blocks.forEach((b, i) => { const p = b.m.position; b.f = { t: 0, T: .55 + i * .11, sx: p.x, sy: p.y, sz: p.z, ex: tower.x + dx * (1.8 + i * 2.5) + rnd(-.7, .7), ez: tower.z + dz * (1.8 + i * 2.5) + rnd(-.7, .7), spin: rnd(4, 8) * (Math.random() < .5 ? -1 : 1) }; });
  banner('Timber!', 'The block tower comes down', 1.8); noise(1.2, .2, 400);
}
function updateTower(dt) {
  for (const b of tower.blocks) {
    const f = b.f; if (!f) continue;
    f.t += dt; const u = Math.min(1, f.t / f.T);
    b.m.position.set(lerp(f.sx, f.ex, u), lerp(f.sy, 1.3, u * u), lerp(f.sz, f.ez, u)); b.m.rotation.x += f.spin * dt;
    if (u >= 1) {
      b.f = null; b.m.position.set(f.ex, 1.3, f.ez); b.m.rotation.set(0, rnd(0, 3), 0);
      b.box = { x0: f.ex - 1.4, x1: f.ex + 1.4, z0: f.ez - 1.4, z1: f.ez + 1.4, h: 2.6, tower: true }; boxes.push(b.box);
      burst(new THREE.Vector3(f.ex, .4, f.ez), 0xe8dcc0, 10, 5, 1); puff(f.ex, 1, f.ez, 2.4, 2.5); sfx.thud(volOf(f.ex, f.ez), panOf(f.ex, f.ez));
      if (Math.hypot(P.x - f.ex, P.z - f.ez) < 14) P.shake = Math.max(P.shake, .12);
      for (const e of rats) if (!e.dying && !e.T.archer && Math.hypot(e.x - f.ex, e.z - f.ez) < 2.3) { e.trapped = true; damage(e, 99, new THREE.Vector3(e.x, .5, e.z), true); }
      if (king.state === 'fight' && Math.hypot(king.x - f.ex, king.z - f.ez) < 3) hurtKing(3, -1, new THREE.Vector3(king.x, 3, king.z), true, 1);
      if (Math.hypot(P.x - f.ex, P.z - f.ez) < 1.8 && P.y < 2) hurtPlayer(15, 'tower');
    }
  }
}
function resetTower() {
  tower.blocks.forEach(b => { b.f = null; b.m.position.copy(b.home); b.m.rotation.set(0, b.rot, 0); if (b.box) { const i = boxes.indexOf(b.box); if (i >= 0) boxes.splice(i, 1); b.box = null; } });
  tower.up = true; if (!cyls.includes(tower.col)) cyls.push(tower.col);
}



/* ---------- audio ---------- */
Object.assign(sfx, {
  cannon() { noise(.4, .6, 900); tone(90, .35, 'sine', .55, 35); },
  glass(pan) { [2400, 3100, 3700].forEach((f, i) => tone(f, .25, 'sine', .06, f * .7, i * .03, pan)); },
  volley(n, v, pan) { for (let i = 0; i < Math.min(n, 6); i++) { noise(.14, .22 * v, 1800, i * rnd(.03, .09), pan); } tone(110, .2, 'sine', .25 * v, 45, 0, pan); },
  ting() { tone(2600, .18, 'sine', .12, 2200); tone(3900, .12, 'sine', .05); },
  clack(pan) { tone(420, .05, 'square', .08, 300, 0, pan); tone(280, .07, 'square', .06, 200, .06, pan); },
  twang(pan) { tone(520, .12, 'triangle', .07, 260, 0, pan); noise(.08, .1, 3000, 0, pan, 'highpass'); },
  horn() { [[196, 0], [196, .35], [262, .7]].forEach(([f, d]) => { tone(f, .5, 'sawtooth', .07, null, d); tone(f / 2, .5, 'square', .04, null, d); }); },
  chain() { for (let i = 0; i < 8; i++) tone(rnd(900, 1400), .04, 'square', .03, null, i * .09); noise(1, .08, 800); },
  crackle(v, pan) { for (let i = 0; i < 3; i++) noise(.07, .06 * v, 1600, i * rnd(.04, .12), pan); },
  cheer() { [392, 494, 587, 784].forEach((f, i) => tone(f, .25, 'triangle', .08, null, i * .09)); },
  drumroll() { for (let i = 0; i < 16; i++) noise(.05, .18 + i * .012, 2500, i * .06); }
});
let beat = 0;

/* ---------- the battle's state ---------- */
let phase = 'intro', endReason = '';
let wave = 0, waveQ = [], spawnT = 0, waveT = 0, breather = 0, breatherFn = null, armyKilled = 0, pool = 1, launcherState = 0, reinfT = 10, volleyT = 2, presentT = 8, breakT = 0;
let order = 'hold', lineZ = 24, phaseT = 0, raids = 0, raidT = 0, capT = 0, archT = 0, siege = null, autoAdv = false;
const booms = [];
// the battle plan: hold the line (two attacks), storm the rat cannon, hold the fort against the counterattack
const PLAN = { hold: [{ rat: 4, gunner: 2 }, { rat: 10, gunner: 4, cav: 4, brute: 1 }], guard: { gunner: 2, captain: 2, brute: 2, rat: 5 }, raid: 3, raids: 3, fort: { rat: 14, gunner: 5, cav: 4, sapper: 6, brute: 2 } };
const ORDERS = { advance: 'Advance', hold: 'Hold the line', rally: 'Rally to me', fallback: 'Fall back to the fort' };
const NSLOT = 20;




/* ---------- geometry helpers ---------- */
function pushOut(e, r, y = 0, ally = false) {
  let hit = false;
  for (const c of cyls) { if (y > c.h - .05) continue; const dx = e.x - c.x, dz = e.z - c.z, d = Math.hypot(dx, dz), rr = r + c.r; if (d < rr && d > 1e-4) { e.x = c.x + dx / d * rr; e.z = c.z + dz / d * rr; hit = true; } }
  for (const b of boxes) {
    if ((ally && b.fort) || y > b.h - .05) continue;
    const cx = clamp(e.x, b.x0, b.x1), cz = clamp(e.z, b.z0, b.z1), dx = e.x - cx, dz = e.z - cz, d = Math.hypot(dx, dz);
    if (d >= r) continue; hit = true;
    if (d > 1e-4) { e.x = cx + dx / d * r; e.z = cz + dz / d * r; }
    else { const l = e.x - b.x0, rr = b.x1 - e.x, n = e.z - b.z0, s = b.z1 - e.z, m = Math.min(l, rr, n, s); if (m === l) e.x = b.x0 - r; else if (m === rr) e.x = b.x1 + r; else if (m === n) e.z = b.z0 - r; else e.z = b.z1 + r; }
  }
  return hit;
}
function sceneHit(o, d, maxT = 160) {
  let t = maxT;
  if (d.y < 0) t = Math.min(t, -o.y / d.y);
  for (const b of boxes) { const tt = rayBox(o, d, b, t); if (tt >= 0 && tt < t) t = tt; }
  for (const c of cyls) { const tt = rayCyl(o, d, c.x, c.z, c.r, 0, c.h, t); if (tt >= 0 && tt < t) t = tt; }
  return t;
}
const insideSolid = (x, y, z) => boxes.some(b => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && y < b.h) || cyls.some(c => y < c.h && Math.hypot(x - c.x, z - c.z) < c.r);
function relName(x, z) { const r = relAngle(x, z), a = Math.abs(r); return a < Math.PI / 4 ? 'ahead of you' : a > 3 * Math.PI / 4 ? 'behind you' : r > 0 ? 'to your right' : 'to your left'; }
const volOf = (x, z) => clamp(1.2 - Math.hypot(x - P.x, z - P.z) / 45, .15, 1);

/* ---------- effects ---------- */
const flashes = [];
function muzzleFlash(x, y, z, size = 1.4, col = 0xffd080) {
  let f = flashes.find(f => !f.s.visible);
  if (!f) { if (flashes.length > 30) return; f = { s: glowSprite(col, size) }; scene.add(f.s); flashes.push(f); }
  f.s.material.color.setHex(col); f.s.scale.set(size, size, 1); f.s.position.set(x, y, z); f.s.visible = true; f.life = .08;
}
const rings = [];
function shock(x, z, r, col = 0xffc060) {
  let s = rings.find(s => !s.m.visible);
  if (!s) { s = { m: mesh(new THREE.RingGeometry(.8, 1, 28), additive(col, { opacity: .7 })) }; s.m.rotation.x = -Math.PI / 2; rings.push(s); }
  s.m.material.color.setHex(col); s.m.position.set(x, .08, z); s.m.visible = true; s.t = 0; s.r = r;
}
let boomT = 0;

/* ---------- toy soldiers (your army) ---------- */
const SG = {};
{
  const red = 0xb3122e, white = 0xf3ead6, black = 0x1a1a1f, gold = 0xe8b84a, skin = 0xf0c8a0, blue = 0x24345e, steel = 0x8a929e, wood = 0x6a2a18;
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n);
  const b = new MB();
  b.add(box(.62, .66, .4), red, 0, 1.25, 0).add(box(.66, .22, .44), red, 0, .86, 0).add(box(.64, .08, .42), white, 0, .95, 0);
  b.add(box(.08, .78, .42), white, 0, 1.27, 0, 0, 0, .6).add(box(.08, .78, .42), white, 0, 1.27, 0, 0, 0, -.6);
  [1.08, 1.22, 1.36].forEach(y => b.add(box(.06, .06, .04), gold, 0, y, .21));
  [-1, 1].forEach(s => b.add(box(.2, .06, .32), gold, s * .37, 1.6, 0));
  b.add(box(.15, .5, .15), red, -.38, 1.25, .05).add(box(.14, .12, .14), white, -.38, .96, .06);
  b.add(box(.3, .1, .3), gold, 0, 1.62, 0).add(box(.38, .44, .38), skin, 0, 1.9, 0).add(box(.42, .22, .14), 0xf6f6f6, 0, 1.73, .17);
  b.add(box(.26, .06, .05), black, 0, 1.83, .2).add(box(.06, .06, .03), black, -.09, 1.97, .195).add(box(.06, .06, .03), black, .09, 1.97, .195);
  b.add(box(.07, .05, .02), 0xe07070, -.15, 1.86, .195).add(box(.07, .05, .02), 0xe07070, .15, 1.86, .195);
  b.add(cyl(.24, .22, .52, 10), black, 0, 2.36, 0).add(box(.18, .16, .02), gold, 0, 2.32, .24).add(box(.3, .04, .16), black, 0, 2.12, .2);
  b.add(new THREE.ConeGeometry(.07, .3, 6), red, 0, 2.76, 0).add(new THREE.SphereGeometry(.07, 6, 5), white, 0, 2.63, 0);
  SG.body = b.build();
  SG.leg = new MB().add(box(.22, .62, .26), blue, 0, -.31, 0).add(box(.24, .22, .34), black, 0, -.72, .03).build();
  SG.arm = new MB().add(box(.16, .16, .45), red, 0, -.05, .18).add(box(.14, .14, .14), white, 0, -.06, .44).add(box(.08, .12, .55), wood, -.12, -.02, .38).add(cyl(.025, .03, .9, 6), steel, -.12, .03, .95, Math.PI / 2).add(box(.012, .03, .3), 0xd8dce4, -.08, .03, 1.5).build();
}
const allies = [];
function slotFree() { for (let i = 0; i < NSLOT; i++) if (!allies.some(a => !a.dying && a.slot === i)) return i; return -1; }
function spawnAlly(x, z, slot, crew) {
  const g = new THREE.Group(); g.rotation.order = 'YXZ'; scene.add(g);
  const body = new THREE.Mesh(SG.body, VC); g.add(body);
  const legL = new THREE.Mesh(SG.leg, VC); legL.position.set(-.15, .82, 0); g.add(legL);
  const legR = new THREE.Mesh(SG.leg, VC); legR.position.set(.15, .82, 0); g.add(legR);
  const armG = new THREE.Mesh(SG.arm, VC); armG.position.set(.28, 1.45, 0); g.add(armG); armG.rotation.x = -1.3;
  const a = { g, body, legL, legR, armG, x, z, hp: 5, slot, crew: !!crew, cd: rnd(0, 2), aim: 0, dying: 0, ph: rnd(0, 6), tgt: null, rt: 0, fireT: 0, bay: 0, cheer: 0, hitT: 0, face: Math.PI };
  g.position.set(x, 0, z); g.rotation.y = Math.PI; allies.push(a);
  return a;
}
function allyAnchor(a) {
  if (a.crew) return { x: bigCannon.x + (a.slot === 100 ? -1.6 : 1.6), z: bigCannon.z + 2.2 };
  const n = a.slot, row = n % 2;
  if (order === 'fallback') return { x: (n - 9.5) * 3.4, z: FZ + 3 + row * 2.4 };
  if (order === 'rally') { const k = (n + .5) / NSLOT * 2 - 1, f = Math.atan2(-Math.sin(P.yaw), -Math.cos(P.yaw)), ang = f + k * 1.35, r = 3.2 + row * 1.7; return { x: clamp(P.x + Math.sin(ang) * r, -EX + 1, EX - 1), z: clamp(P.z + Math.cos(ang) * r, EZMIN, PZMAX) }; }
  return { x: (n - 9.5) * 3, z: lineZ + row * 2.4 };
}
// soldiers go out and in through the open gate; with the gate up they climb over the low wall
function allyRoute(a, tx, tz) {
  const inT = tz > FZ + .7, inA = a.z > FZ + .7; if (inT === inA) return null;
  const open = db.broken || db.a < .3;
  if (!open && phase !== 'intro') return null;
  const side = inA ? 1 : -1;
  if (open && Math.abs(a.x) < 3 && Math.abs(a.z - FZ) < 3.2) return { x: clamp(a.x, -2.5, 2.5), z: FZ - side * 3.6 };
  return { x: clamp(a.x * .3, -2.5, 2.5), z: FZ + side * 2.8 };
}
function giveOrder(o) {
  if (state !== 'play') return;
  if (!['hold', 'push', 'king'].includes(phase)) { hint(phase === 'fort' ? 'Hold the fort! Orders come back once the counterattack is beaten' : 'The army is busy', 1800); return; }
  if (o === 'cycle') o = order === 'advance' ? 'hold' : order === 'hold' ? 'rally' : 'advance';
  if (o === order) { hint(`Already ordered: ${ORDERS[o]}`, 1000); return; }
  if (o === 'hold') { const live = allies.filter(a => !a.dying && !a.crew); if (live.length) lineZ = clamp(live.reduce((t, a) => t + a.z, 0) / live.length - 1.2, minZ + 2, 30); }
  order = o; autoAdv = true;
  [0, .1, .2].forEach(d => noise(.05, .14, 2600, d)); hint(`"${ORDERS[o]}!"`, 1300);
  if (o === 'advance' || o === 'rally') allies.forEach(a => { if (!a.dying) a.hop = .5; });
  updHud();
}
const advTarget = () => phase === 'hold' ? 16 : phase === 'push' ? -9 : phase === 'king' ? clamp(king.z + 10, -40, 30) : lineZ;
function hurtAlly(a, n) {
  if (a.dying) return;
  a.hp -= n; a.hitT = .15;
  if (a.hp <= 0) allyDie(a);
}
function allyDie(a, fling) {
  if (a.dying) return;
  a.dying = 3.2; a.fling = fling || null;
  a.mat = VC.clone(); a.mat.transparent = true; a.body.material = a.legL.material = a.legR.material = a.armG.material = a.mat;
  sfx.clack(panOf(a.x, a.z));
  burst(new THREE.Vector3(a.x, 1.3, a.z), 0xb3122e, 6, 3, .7);
}
const _v = new THREE.Vector3();
let volleyShots = 0, volleyX = 0, volleyZ = 0;
function allyShoot(a) {
  const t = a.tgt; if (!t) return;
  const isKing = t === king;
  if (!isKing && (t.dying || !rats.includes(t))) return;
  if (isKing && king.state !== 'fight') return;
  const sy = Math.sin(a.face), cy = Math.cos(a.face);
  const mx = a.x + sy * 1.4 - cy * .16, mz = a.z + cy * 1.4 + sy * .16, my = 1.45;
  const ty = isKing ? 3.4 : (t.y || 0) + .7 * t.T.s, d = Math.hypot(t.x - mx, t.z - mz);
  _v.set(t.x - mx, ty - my, t.z - mz).normalize();
  const o = new THREE.Vector3(mx, my, mz);
  if (sceneHit(o, _v, d) < d - 1) return;
  muzzleFlash(mx, my, mz, 1.3); volleyShots++; volleyX = mx; volleyZ = mz; if (Math.random() < .6) puff(mx, my + .1, mz, 1, 2, .32);
  const hitP = isKing ? .55 : clamp(.42 - d * .008, .15, .42);
  const hit = Math.random() < hitP;
  const end = new THREE.Vector3(t.x + (hit ? 0 : rnd(-1.5, 1.5)), hit ? ty : ty + rnd(-.6, .9), t.z + (hit ? 0 : rnd(-1.5, 1.5)));
  tracer(o, end, 0xffe0a0);
  if (hit) { if (isKing) hurtKing(.35, -1, end, false); else damage(t, 1, end, false); }
}

/* ---------- rats ---------- */
const TYPES = {
  rat: gruntType({ adm: 1, as: { sp: 'spd' } }), // the melee grunt (tuning/foes.js); adm: its bite on your toy soldiers
  gunner: shooterType({ adm: 1.5, gun: 1, as: { sp: 'spd' } }), // the musket mouse (tuning/foes.js); shoots your soldiers too, and bites up close
  captain: captainType({ adm: 1.5, gun: 1, as: { sp: 'spd' } }), // its captain: two guard the rat cannon
  brute: bruteType({ adm: 3, as: { sp: 'spd' } }), // the brute rat (tuning/foes.js); adm: its bite on your toy soldiers
  cav: { hp: 3, sp: 12.5, dmg: 8, adm: 2, pts: 250, s: 1.2, col: ROLE_COL.runner, cav: 1 },
  sapper: bomberType({ adm: 0, sapper: 1, as: { sp: 'spd' } }), // the bomber (tuning/foes.js); here it also breaks the fort wall
  archer: shooterType({ sp: 0, adm: 1.5, archer: 1 }), // the musket mouse's numbers (tuning/foes.js), but its own skin and arrows
  siege: { hp: 30, sp: 2.4, dmg: 16, adm: 4, pts: 2000, s: 2.2, col: 0x2a2228, siege: 1, collar: 1 },
  snatch: gruntType({ adm: 0, snatch: 1, as: { sp: 'spd' } }) // a grunt with a sack: it dodges the fight to carry Clara off (ballet.js)
};
TYPES.snatch.sp *= 1.15; TYPES.snatch.pts = 400;
/* this mission's own three: built from the engine's bodies (engine/bodies.js), then merged like the shared ones */
const kitM = c => M(c, { roughness: .6 });
function cavalry(T) { // a rat lancer riding a mouse on all fours; rider and mount both wear the runner colour
  const R = critter('mouse', { col: T.col, bare: true }), K = CRIT.kinds.mouse, pitch = 1.3;
  const fore = new THREE.Group(); fore.position.set(0, K.hip, 0); R.body.add(fore); R.g.updateMatrixWorld(true);
  R.body.children.filter(c => c !== fore && !R.legs.includes(c)).forEach(c => fore.attach(c)); // the body pitches forward over the back legs
  fore.rotation.x = pitch; fore.position.y += .12;
  R.arms.forEach((a, k) => a.rotation.set(-pitch + .25, 0, k ? -.08 : .08)); // the arms become front legs
  R.head.rotation.x = -pitch + .15; R.tail.rotation.x = -pitch * .6;
  const saddle = new THREE.Group(); saddle.position.set(0, .95, .22); R.body.add(saddle);
  mesh(new THREE.BoxGeometry(.5, .08, .5), kitM(0xb3122e), 0, 0, 0, saddle);
  const rider = critter('rat', { col: T.col, bare: true, s: .78 }); rider.g.position.set(0, -.3, -.04); saddle.add(rider.g);
  rider.legs.forEach((l, k) => l.rotation.set(-1.35, 0, k ? -.55 : .55)); // astride
  rider.arms.forEach((a, k) => a.rotation.set(-1.0, 0, k ? -.2 : .4));
  const lance = new THREE.Group(); lance.position.set(.32, .78, .2); lance.rotation.x = Math.PI / 2 - .12; rider.body.add(lance);
  mesh(new THREE.CylinderGeometry(.03, .045, 3.0, 10), kitM(0x8a6a3a), 0, .8, 0, lance);
  mesh(new THREE.ConeGeometry(.08, .3, 12), M(0xc8ccd6, { metalness: .7, roughness: .3 }), 0, 2.42, 0, lance);
  mesh(new THREE.BoxGeometry(.02, .32, .22), kitM(0xb3122e), 0, 1.9, .12, lance);
  gearThimble(rider);
  R.xs = R.xs.concat(rider.xs); R.eyes = R.eyes.concat(rider.eyes); // both faces go to X eyes when it falls
  return R;
}
function archer(T) { // the musket mouse's numbers, but a hooded archer with a bow and a quiver
  const R = critter(gruntBody(T), { col: T.col, bare: true });
  const bow = new THREE.Group(); bow.position.set(.02, -.02, .08); bow.rotation.set(1.05, 0, 0); R.handL.add(bow);
  mesh(new THREE.TorusGeometry(.5, .025, 8, 28, Math.PI), kitM(0x8a5a2a), 0, 0, 0, bow).rotation.z = -Math.PI / 2;
  mesh(new THREE.BoxGeometry(.012, 1.0, .012), kitM(0xeeeeee), 0, 0, 0, bow);
  R.arms[0].rotation.set(-1.25, 0, .35); R.arms[1].rotation.set(-1.0, 0, -.5); // the bow held out, the other paw at the string
  const q = new THREE.Group(); q.position.set(.12, 0, -.06); q.rotation.set(-.4, 0, -.3); R.back.add(q);
  mesh(new THREE.CylinderGeometry(.09, .08, .46, 14), kitM(0x6a3a1a), 0, 0, 0, q);
  [-.03, .03].forEach(x => mesh(new THREE.ConeGeometry(.04, .12, 4), kitM(0xe8e0d0), x, .29, 0, q));
  const hood = mesh(new THREE.ConeGeometry(.34, .5, 20, 1, true), M(0x2f5a2a, { roughness: .8, side: THREE.DoubleSide }), 0, .02, -.08, R.hatAt); hood.rotation.x = -.35;
  return R;
}
function siegeRat(T) { // a huge rat in a spiked collar, pushing an iron-capped ram on little red wheels
  const R = critter('rat', { col: T.col, bare: true });
  const collar = new THREE.Group(); collar.position.set(0, 1.06, .16); collar.rotation.x = 1.25; R.body.add(collar);
  mesh(new THREE.TorusGeometry(.2, .05, 8, 24), kitM(0x5a1a2a), 0, 0, 0, collar);
  const spikeM = M(0xc8ccd6, { metalness: .7, roughness: .3 });
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; mesh(new THREE.ConeGeometry(.035, .12, 6), spikeM, Math.cos(a) * .25, Math.sin(a) * .25, 0, collar).rotation.z = a - Math.PI / 2; }
  gearThimble(R);
  const ram = new THREE.Group(); ram.position.set(0, .78, .5); R.body.add(ram);
  mesh(new THREE.CylinderGeometry(.16, .18, 1.5, 16), kitM(0x5a3a1e), 0, 0, .75, ram).rotation.x = Math.PI / 2;
  const iron = M(0x50555e, { metalness: .6, roughness: .4 });
  mesh(new THREE.CylinderGeometry(.21, .21, .22, 16), iron, 0, 0, 1.45, ram).rotation.x = Math.PI / 2; mesh(new THREE.ConeGeometry(.2, .2, 16), iron, 0, 0, 1.66, ram).rotation.x = Math.PI / 2;
  [-1, 1].forEach(k => [.35, 1.15].forEach(z => mesh(new THREE.CylinderGeometry(.26, .26, .08, 24), kitM(0xb3122e), k * .24, -.52, z, ram).rotation.z = Math.PI / 2));
  [.35, 1.15].forEach(z => { mesh(new THREE.CylinderGeometry(.03, .03, .5, 8), iron, 0, -.52, z, ram).rotation.z = Math.PI / 2; mesh(new THREE.BoxGeometry(.06, .4, .06), kitM(0x5a3a1e), 0, -.32, z, ram); }); // axles and the posts that carry the ram
  R.arms.forEach((a, k) => a.rotation.set(-1.0, 0, k ? -.3 : .3)); // both paws on the ram
  return R;
}
const ratGeo = {};
function RG(type) { // every body from engine/bodies.js, merged so the horde stays cheap to draw
  if (ratGeo[type]) return ratGeo[type];
  const T = TYPES[type];
  if (!T.cav && !T.archer && !T.siege) return ratGeo[type] = gruntGeo(T);
  const R = T.cav ? cavalry(T) : T.archer ? archer(T) : siegeRat(T); R.xs.forEach(x => x.visible = true);
  return ratGeo[type] = bakeGrunt(R);
}
const eyeM = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
const cherryGeo = CHERRY_GEO, cherryM = _cherryMats.bomb; // the bomber's cherry bomb in flight (engine/bodies.js)
function buildRat(type) {
  const R = RG(type), T = TYPES[type];
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const bm = new THREE.Mesh(R.body, VC); body.add(bm);
  const eyes = new THREE.Mesh(R.eyes, eyeM); body.add(eyes);
  const xs = new THREE.Mesh(R.xs, VCB); xs.visible = false; body.add(xs);
  const tongue = new THREE.Mesh(R.tongue, VC); tongue.visible = false; body.add(tongue);
  const tail = new THREE.Mesh(R.tail, VC), ta = R.tailAt; tail.position.set(ta[0], ta[1], ta[2]); tail.rotation.x = ta[3]; body.add(tail);
  const feet = R.feetAt.map(([x, y, z]) => { const f = new THREE.Mesh(R.foot, VC); f.position.set(x, y, z); body.add(f); return f; });
  let glint = null; if (T.gun) { glint = glowSprite(0xff3020, 1.1, T.shooter ? 1 : 0); if (T.shooter) { glint.position.set(CARBINE_AT[0], CARBINE_AT[1] + .03, CARBINE_AT[2] + MUZZLE_Z); glint.visible = false; } else glint.position.set(.4, 1.07, 1.25); body.add(glint); }
  let spark = null, cherry = null; if (T.sapper) { const cb = cherryBomb(body, R.cherryAt); cherry = cb.cherry; spark = cb.spark; } // the bomber's cherry bomb (engine/bodies.js): it throws it, then lights another
  g.scale.setScalar(T.s);
  return { g, body, bm, eyes, xs, tongue, tail, feet, glint, bits: { glint }, spark, cherry };
}
const rats = [];
function spawnRat(type, x, z, mode = 'charge', hole = -1) {
  const T = TYPES[type], e = Object.assign(buildRat(type), { type, T, x, z, hp: T.hp, r: .55 * T.s, atk: .6, mode, ph: Math.random() * 6, lunge: 0, hitT: 0, stuck: 0, side: 0, sideT: 0, dying: 0, vy: 0, py: 0, flee: 0, kb: null, tgt: null, rt: 0, wp: [], shootCd: rnd(1, 2.5), glintT: 0, guard: false, hx: x, hz: z, face: 0, y: 0, passT: 0, post: null, ramT: 0 });
  if (T.cav) e.atk = 0;
  if (hole >= 0) e.wp = [{ x: GAPS[hole], z: -36 }, { x: GAPS[hole], z: -30 }];
  e.g.position.set(x, 0, z); scene.add(e.g); rats.push(e);
  return e;
}
function spawnFromHole(type, mode) { const k = Math.floor(Math.random() * 4); return spawnRat(type, HOLES[k] + rnd(-1, 1), -53.5, mode || 'charge', k); }
const aliveArmy = () => rats.reduce((n, e) => n + (!e.dying && !e.guard ? 1 : 0), 0);
const aliveRats = () => rats.reduce((n, e) => n + (e.dying ? 0 : 1), 0);
function pickTarget(e, range = 70) {
  let best = null, bd = range;
  if (state === 'play') { const d = Math.hypot(P.x - e.x, P.z - e.z) * (e.T.gun ? 1 : .8); if (d < bd) { bd = d; best = P; } }
  for (const a of allies) { if (a.dying || a.cheer) continue; const d = Math.hypot(a.x - e.x, a.z - e.z); if (d < bd) { bd = d; best = a; } }
  return best;
}

/* ---------- arrows the rat archers shoot ---------- */
const arrows = [], arrowGeo = new MB().add(new THREE.CylinderGeometry(.025, .025, .9, 4), 0x8a6a3a, 0, 0, 0, Math.PI / 2).add(new THREE.ConeGeometry(.06, .16, 4), 0xc8ccd6, 0, 0, .5, Math.PI / 2).add(new THREE.BoxGeometry(.12, .02, .16), 0xf3ead6, 0, 0, -.42).build();
function shootArrow(e, t) {
  let a = arrows.find(a => !a.live && a.stuck <= 0);
  if (!a) { if (arrows.length > 30) return; a = { m: new THREE.Mesh(arrowGeo, VC), stuck: 0 }; scene.add(a.m); arrows.push(a); }
  const s = e.T.s, ox = e.x + Math.sin(e.face) * .8 * s, oy = (e.y || 0) + 1.0 * s, oz = e.z + Math.cos(e.face) * .8 * s;
  const ty = t === P ? P.y + 1.1 : 1.4, dx = t.x - ox + rnd(-.7, .7), dz = t.z - oz + rnd(-.7, .7), dy = ty - oy, d = Math.hypot(dx, dz) || 1, T = d / 26, g = 9;
  Object.assign(a, { live: true, x: ox, y: oy, z: oz, vx: dx / T, vy: dy / T + .5 * g * T, vz: dz / T, g, t: 0, stuck: 0 }); a.m.visible = true; a.m.position.set(ox, oy, oz);
  sfx.twang(panOf(ox, oz));
}
function updateArrows(dt) {
  for (const a of arrows) {
    if (!a.live) { if (a.stuck > 0 && (a.stuck -= dt) <= 0) a.m.visible = false; continue; }
    a.t += dt; a.vy -= a.g * dt;
    const ox = a.x, oy = a.y, oz = a.z; a.x += a.vx * dt; a.y += a.vy * dt; a.z += a.vz * dt;
    a.m.position.set(a.x, a.y, a.z); _v.set(a.x + a.vx, a.y + a.vy, a.z + a.vz); a.m.lookAt(_v);
    const px = P.x, py = P.y + 1.0, pz = P.z, sx = a.x - ox, sy = a.y - oy, sz = a.z - oz, ll = sx * sx + sy * sy + sz * sz || 1;
    const u = clamp(((px - ox) * sx + (py - oy) * sy + (pz - oz) * sz) / ll, 0, 1);
    if (state === 'play' && Math.hypot(px - ox - sx * u, (py - oy - sy * u) * .6, pz - oz - sz * u) < .55) { a.live = false; a.m.visible = false; hurtPlayer(4, 'arrow'); continue; }
    for (const s of allies) if (!s.dying && a.y < 2.4 && Math.hypot(s.x - a.x, s.z - a.z) < .5) { hurtAlly(s, 1.5); a.live = false; a.stuck = 1.2; break; }
    if (!a.live) continue;
    if (a.y < .05 || insideSolid(a.x, a.y, a.z) || a.t > 4) { a.live = false; a.stuck = 2; }
  }
}

/* ---------- gun smoke ---------- */
const smokeTex = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 2, 32, 32, 32); gr.addColorStop(0, 'rgba(225,220,214,.95)'); gr.addColorStop(.5, 'rgba(225,220,214,.45)'); gr.addColorStop(1, 'rgba(225,220,214,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
const smokes = [];
function puff(x, y, z, size = 1.2, life = 2.2, op = .4) {
  let p = smokes.find(p => !p.s.visible);
  if (!p) { if (smokes.length > (isTouch ? 50 : 90)) return; p = { s: new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: 0xb8b2ac, transparent: true, depthWrite: false })) }; scene.add(p.s); smokes.push(p); }
  p.s.visible = true; p.s.position.set(x, y, z); p.s0 = size; p.life = p.L = life; p.op = op; p.vx = rnd(-.35, .35); p.vz = rnd(-.35, .35);
  p.s.scale.set(size, size, 1); p.s.material.opacity = op;
}
function updateSmoke(dt) {
  for (const p of smokes) {
    if (!p.s.visible) continue;
    p.life -= dt; const u = 1 - p.life / p.L;
    p.s.position.x += p.vx * dt; p.s.position.y += .45 * dt; p.s.position.z += p.vz * dt;
    const sc = p.s0 * (1 + u * 1.8); p.s.scale.set(sc, sc, 1); p.s.material.opacity = p.op * (1 - u);
    if (p.life <= 0) p.s.visible = false;
  }
}

/* ---------- the rest of the battle, filling the parlor beyond the close fight ---------- */
const crowd = (() => {
  const N = isTouch ? 56 : 96, FAR = 40;
  const solG = new MB().add(SG.body, null).add(SG.leg, null, -.15, .82, 0).add(SG.leg, null, .15, .82, 0).add(SG.arm, null, .28, 1.45, 0, -.05).build();
  const sol = new THREE.InstancedMesh(solG, VC, N), rat = new THREE.InstancedMesh(RG('rat').body, VC, N + FAR);
  sol.frustumCulled = rat.frustumCulled = false; scene.add(sol, rat);
  const pr = [];
  const clear = (x, z) => !boxes.some(b => b.h > 1 && x > b.x0 - 1.5 && x < b.x1 + 1.5 && z > b.z0 - 3.5 && z < b.z1 + 1.5) && !cyls.some(c => Math.hypot(x - c.x, z - c.z) < c.r + 2);
  for (let i = 0, tries = 0; pr.length < N && tries < N * 20; tries++) { const side = i % 2 ? 1 : -1, x = side * (43.5 + srnd() * 14), z = -44 + srnd() * 86; i++; if (clear(x, z) && clear(x, z - 2.3)) pr.push({ x, z, ph: srnd() * 6, sp: 2 + srnd() * 2 }); }
  while (pr.length < N) pr.push({ x: 300, z: 0, ph: 0, sp: 1 }); // nowhere left to stand: out of sight
  const far = []; for (let i = 0; i < FAR; i++) { const side = i % 2 ? 1 : -1; far.push({ x: side * (14 + srnd() * 24), z: -39 - srnd() * 11, ph: srnd() * 6 }); }
  const dm = new THREE.Object3D();
  let fT = 0, cT = 0;
  return {
    update(dt, t) {
      for (let i = 0; i < N; i++) {
        const p = pr[i], l = Math.sin(t * p.sp + p.ph);
        dm.position.set(p.x, Math.max(0, l) * .15, p.z + l * .3); dm.rotation.set(0, Math.PI, 0); dm.scale.setScalar(1); dm.updateMatrix(); sol.setMatrixAt(i, dm.matrix);
        dm.position.set(p.x + Math.sin(p.ph) * .3, Math.max(0, -l) * .2, p.z - 2.3 - l * .3); dm.rotation.set(0, 0, Math.sin(t * 5 + p.ph) * .08); dm.scale.setScalar(1.15); dm.updateMatrix(); rat.setMatrixAt(i, dm.matrix);
      }
      const showFar = !['king', 'won', 'outro'].includes(phase);
      for (let i = 0; i < FAR; i++) { const p = far[i]; dm.position.set(p.x, Math.abs(Math.sin(t * 3 + p.ph)) * .12, p.z); dm.rotation.set(0, 0, 0); dm.scale.setScalar(showFar ? 1.15 : 0); dm.updateMatrix(); rat.setMatrixAt(N + i, dm.matrix); }
      sol.instanceMatrix.needsUpdate = rat.instanceMatrix.needsUpdate = true;
      if (state !== 'play' && state !== 'cut') return;
      if ((fT -= dt) <= 0) { fT = isTouch ? .3 : .16; const p = pr[Math.floor(Math.random() * N)]; muzzleFlash(p.x, 1.45, p.z - 1.3, 1.3); if (Math.random() < .6) puff(p.x, 1.6, p.z - 1.4, 1.4, 2.2, .3); }
      if ((cT -= dt) <= 0) { cT = rnd(.35, .8); const side = Math.random() < .5 ? -1 : 1; sfx.crackle(.6, panOf(side * 50, P.z)); }
    }
  };
})();

/* ---------- the Rat King ---------- */
const king = { g: null, x: 0, z: -45, y: 4, state: 'throne', act: 'walk', actT: 0, cd: 2, sumT: 14, ef: 1, face: 0, stun: 0, hitT: 0, heads: [], dash: null, swung: false, hp: 0, max: 0, deadT: 0, leapT: 0, flyHeads: [], tingT: 0, bombN: 0, rearT: 0 };
{ // seven heads (engine/king.js): one health bar in six pieces, and an outer head falls as each piece empties; the crowned head is the last
  const K = kingModel({ heads: 7 }); scene.add(K.g);
  Object.assign(king, { K, g: K.g, mats: K.mats, legs: K.legs, tail: K.tail, armL: K.armL, armR: K.armR, blade: K.blade, heads: K.heads, max: 44, hp: 44 });
}
const kingLook = new THREE.Vector3(), STEEL_E = 0x1a1c22;
function resetKing() {
  king.flyHeads.forEach(f => scene.remove(f.g)); king.flyHeads = [];
  king.K.reset(); king.hp = king.max;
  Object.assign(king, { x: 0, z: -45, y: 4, state: 'throne', act: 'walk', actT: 0, cd: 2.5, sumT: 16, ef: 1, face: 0, stun: 0, hitT: 0, dash: null, deadT: 0, leapT: 0, rearT: 0 });
  king.g.position.set(0, 4, -45); king.g.rotation.set(0, 0, 0); king.legs.forEach(l => l.rotation.set(0, 0, 0)); king.armR.rotation.set(-.6, 0, 0); king.armL.rotation.set(-.3, 0, 0);
  king.mats.steel.emissive.setHex(STEEL_E);
}
const kingHp = () => Math.max(0, king.hp);
function kingParts() {
  const out = [];
  for (const h of king.heads) if (h.alive) out.push({ c: king.K.headAt(h, h.wp || (h.wp = new THREE.Vector3())), r: .75 * h.sc, part: h.i });
  out.push({ c: { x: king.x, y: king.y + 3.4, z: king.z }, r: 1.9, part: -1 }, { c: { x: king.x, y: king.y + 1.2, z: king.z }, r: 1.3, part: -1 });
  return out;
}
// one health bar in six pieces: a shot on a head counts in full and picks that head to fall next; the body takes less
function hurtKing(n, part, at, byPlayer, mult = .4) {
  if (king.state !== 'fight') return;
  const h = part >= 0 ? king.heads[part] : null;
  if (!h) n *= mult; else king.K.mark(h, n);
  king.hp -= n; king.hitT = .12;
  burst(at, 0x6a1a22, 5, 4, .7);
  for (const d of king.K.dropFor(Math.max(0, king.hp) / king.max)) headOff(d);
  if (king.hp <= 0) { king.hp = 0; kingDown(); return; }
  updHud();
}
function headOff(h) {
  const g = king.K.dropHead(h, scene); if (!g) return;
  const p = g.position, dx = p.x - king.x, dz = p.z - king.z, dl = Math.hypot(dx, dz) || 1;
  king.flyHeads.push({ g, vx: dx / dl * 4 + rnd(-1.5, 1.5), vy: 7, vz: dz / dl * 4 + rnd(-1.5, 1.5), sx: rnd(-6, 6), sz: rnd(-6, 6), t: 0 });
  burst(p.clone(), 0x6a1a22, 16, 6, 1); burst(p.clone(), 0xe8b84a, 8, 5, .8);
  const left = king.heads.filter(x => x.alive && !x.crowned).length;
  score += 500; king.ef += .1; sfx.roar(panOf(king.x, king.z)); P.shake = Math.max(P.shake, .12);
  if (king.hp > 0) banner('Off with his head!', left === 1 ? 'One more, then only the crowned head is left' : left ? `${left} heads to go` : 'Only the crowned head is left!', 2.2);
  if (king.hp > 0 && (left === 3 || left === 1)) kingStart('summon'); else king.K.roar(.7);
  updHud();
}
function kingDown() {
  king.state = 'dead'; king.deadT = 0; king.vy = 6; king.py = king.y;
  king.K.deadFace(king.K.crown);
  score += 5000; kills++; sfx.roar(panOf(king.x, king.z)); firing = false;
  bossBar(null); kingBarTicks(0);
  for (const e of rats) if (!e.dying) { e.mode = 'flee'; e.flee = 0; }
  phase = 'won';
  setTimeout(() => { if (phase === 'won' && state === 'play') playOutro(); }, 900);
}
function kingStart(act) {
  king.act = act; king.actT = 0; king.swung = false;
  if (act === 'charge') { sfx.roar(panOf(king.x, king.z)); hint('The Rat King rears up to charge. Get out of his way!', 1600); }
  if (act === 'summon') { sfx.roar(panOf(king.x, king.z)); }
  if (act === 'sweep') { king.mats.steel.emissive.setHex(0x601010); }
}
function updateKing(dt) {
  const k = king, g = k.g, tt = performance.now() / 1000;
  for (let i = k.flyHeads.length - 1; i >= 0; i--) {
    const f = k.flyHeads[i]; f.t += dt;
    if (f.g.position.y > .6 || f.vy > 0) { f.vy -= 20 * dt; f.g.position.x += f.vx * dt; f.g.position.y += f.vy * dt; f.g.position.z += f.vz * dt; f.g.rotation.x += f.sx * dt; f.g.rotation.z += f.sz * dt; if (f.g.position.y < .6) { f.g.position.y = .6; f.vy = 0; f.vx *= .3; f.vz *= .3; } }
  }
  if (k.state === 'throne') {
    g.position.set(k.x, k.y + Math.abs(Math.sin(tt * 1.2)) * .1, k.z); g.rotation.y = 0;
    k.armR.rotation.x = -.6 + Math.sin(tt * 1.5) * .1; k.tail.rotation.y = Math.sin(tt * 1.3) * .3;
    k.K.animate(dt, { look: kingLook.set(P.x, P.y + 1.6, P.z) });
    return;
  }
  if (k.state === 'leap') {
    k.leapT += dt; const u = clamp(k.leapT / 1.3, 0, 1);
    k.x = 0; k.z = lerp(-45, -26, u); k.y = lerp(4, 0, u) + Math.sin(u * Math.PI) * 9;
    g.position.set(k.x, k.y, k.z); g.rotation.y = 0;
    k.armR.rotation.x = lerp(-2.6, -.6, u);
    if (u >= 1 && !k.landed) { k.landed = true; P.shake = .45; sfx.boom(.8); shock(k.x, k.z, 9, 0xd8c090); burst(new THREE.Vector3(k.x, .3, k.z), 0xd8c090, 20, 7, 1); }
    k.K.animate(dt, { look: kingLook.set(P.x, P.y + 1.6, P.z), mood: 'roar' });
    return;
  }
  if (k.state === 'dead') {
    k.deadT += dt; const age = k.deadT, roll = Math.min(1, age / .55);
    k.vy -= 20 * dt; k.py += k.vy * dt; if (k.py < 0) { k.py = 0; k.vy = Math.abs(k.vy) > 2 ? -k.vy * .3 : 0; }
    g.position.set(k.x, k.py + roll * 1.3, k.z);
    g.rotation.x = -Math.PI / 2 * (1 - Math.pow(1 - roll, 3));
    k.legs.forEach((l, i) => { l.rotation.x = -.6 + Math.sin(age * 20 + i * 2) * .5 * Math.max(0, 1 - age / 2.5); });
    k.armR.rotation.x = -2.2 + Math.sin(age * 17) * .3 * Math.max(0, 1 - age / 2); k.armL.rotation.x = -2.4 + Math.sin(age * 19) * .3 * Math.max(0, 1 - age / 2);
    k.tail.rotation.y = Math.sin(age * 9) * .4 * Math.max(0, 1 - age / 2);
    k.K.animate(dt, { mood: 'dead' });
    return;
  }
  if (k.state !== 'fight') return;
  const pdx = P.x - k.x, pdz = P.z - k.z, pd = Math.hypot(pdx, pdz) || .01, ef = k.ef;
  let mvx = 0, mvz = 0, sp = 0, faceTo = Math.atan2(pdx, pdz);
  k.actT += dt;
  if (k.hitT > 0) k.hitT -= dt;
  const lost = k.heads.filter(h => !h.alive).length, living = lost >= 5 ? 1 : lost >= 3 ? 2 : 3; // the old three-head steps: rats and bombs grow as heads fall
  switch (k.act) {
    case 'walk': {
      if (pd > 5) { sp = 3.2 * ef; mvx = pdx / pd; mvz = pdz / pd; }
      k.cd -= dt; k.sumT -= dt;
      if (k.sumT <= 0) { k.sumT = rnd(18, 24) / ef; kingStart('summon'); }
      else if (k.cd <= 0) { if (pd < 7) kingStart('sweep'); else kingStart(Math.random() < .55 ? 'bombs' : 'charge'); }
      break;
    }
    case 'sweep': {
      const tele = .8 / Math.sqrt(ef);
      if (k.actT < tele) { const u = k.actT / tele; k.armR.rotation.set(lerp(-.6, -2.7, u), lerp(0, .9, u), 0); }
      else {
        const u = clamp((k.actT - tele) / .32, 0, 1); k.armR.rotation.set(lerp(-2.7, -.5, u), lerp(.9, -1.0, u), 0);
        if (!k.swung && u > .45) {
          k.swung = true; sfx.swish(); noise(.3, .4, 900); k.K.snap();
          const fx = Math.sin(k.face), fz = Math.cos(k.face);
          if (pd < 7.4 && (pdx * fx + pdz * fz) / pd > -.1) { hurtPlayer(20, 'sweep'); P.kx = pdx / pd * 14; P.kz = pdz / pd * 14; }
          for (const a of allies) { if (a.dying) continue; const dx = a.x - k.x, dz = a.z - k.z, d = Math.hypot(dx, dz) || .01; if (d < 7.4 && (dx * fx + dz * fz) / d > -.1) allyDie(a, { x: dx / d * 9, z: dz / d * 9 }); }
        }
        if (u >= 1) { k.act = 'walk'; k.cd = rnd(1.4, 2.4) / ef; k.mats.steel.emissive.setHex(STEEL_E); }
      }
      break;
    }
    case 'bombs': {
      k.armL.rotation.x = k.actT < .55 ? lerp(-.3, -2.8, k.actT / .55) : lerp(-2.8, -.3, clamp((k.actT - .55) / .3, 0, 1));
      if (k.actT >= .55 && !k.swung) {
        k.swung = true; const n = living === 1 ? 5 : living === 2 ? 4 : 3;
        for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), r = i === 0 ? 0 : rnd(1.5, 4.5); lobBomb(k.x - Math.sin(k.face) * 1.5, 6.5, k.z + Math.cos(k.face) * .5, clamp(P.x + Math.cos(a) * r + P.kx * .1, -PX, PX), clamp(P.z + Math.sin(a) * r, minZ, PZMAX), 1.0 + i * .12); }
      }
      if (k.actT > .9) { k.act = 'walk'; k.cd = rnd(1.6, 2.6) / ef; }
      break;
    }
    case 'charge': {
      const tele = .9 / Math.sqrt(ef);
      if (k.actT < tele) { k.rearT = k.actT / tele; faceTo = Math.atan2(pdx, pdz); }
      else {
        if (!k.dash) { const d = Math.hypot(pdx, pdz) || 1; k.dash = { dx: pdx / d, dz: pdz / d, left: Math.min(26, d + 6) }; k.rearT = 0; }
        sp = 18; mvx = k.dash.dx; mvz = k.dash.dz; faceTo = Math.atan2(mvx, mvz); k.dash.left -= sp * dt;
        if (pd < 2.6 && !k.swung) { k.swung = true; hurtPlayer(22, 'charge'); P.kx = (pdx / pd + mvx) * 10; P.kz = (pdz / pd + mvz) * 10; P.vy = 6; P.ground = false; }
        for (const a of allies) { if (!a.dying && Math.hypot(a.x - k.x, a.z - k.z) < 2.4) allyDie(a, { x: (a.x - k.x) * 4 + mvx * 6, z: (a.z - k.z) * 4 + mvz * 6 }); }
        if (k.dash.left <= 0 || k.actT > tele + 1.8) { k.dash = null; k.act = 'stun'; k.actT = 0; P.shake = Math.max(P.shake, .2); burst(new THREE.Vector3(k.x, .3, k.z), 0xd8c090, 12, 5, 1); }
      }
      break;
    }
    case 'stun': {
      if (k.actT > 1.3) { k.act = 'walk'; k.cd = rnd(1, 2) / ef; }
      break;
    }
    case 'summon': {
      if (k.actT > .45 && !k.swung) {
        k.swung = true; const n = 3 + (3 - living) * 2;
        for (let i = 0; i < n; i++) { const e = spawnFromHole(i % 3 === 2 ? 'gunner' : 'rat'); e.guard = true; }
        if (living === 3) hint('The Rat King calls his guard out of the walls', 2000);
      }
      if (k.actT > 1.1) { k.act = 'walk'; k.cd = rnd(1, 2) / ef; }
      break;
    }
  }
  // move
  if (sp > 0) {
    const px = k.x, pz = k.z;
    k.x += mvx * sp * dt; k.z += mvz * sp * dt;
    const e = { x: k.x, z: k.z }; const hit = pushOut(e, 1.8); k.x = clamp(e.x, -EX, EX); k.z = clamp(e.z, -50, EZMAX - 4);
    // he smashes straight through the fort wall and gate
    if (Math.abs(k.z - FZ) < 3.2) { for (const sg of fortSegs) if (sg.up && Math.abs(sg.x - k.x) < 3.2) { breachSeg(sg); P.shake = Math.max(P.shake, .2); } if (!db.broken && db.a > .6 && Math.abs(k.x) < 5) breakGate(); }
    if (k.dash && (hit || Math.abs(k.x) >= EX)) k.dash.left = 0;
    k.walkPh = (k.walkPh || 0) + dt * sp * 1.2;
    if (Math.hypot(k.x - px, k.z - pz) < .001) k.walkPh = 0;
  }
  // keep the player from walking through him
  if (pd < 2.4 && state === 'play') { P.x = k.x + pdx / pd * 2.4; P.z = k.z + pdz / pd * 2.4; }
  if (k.act !== 'stun') { let dr = faceTo - k.face; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); k.face += dr * Math.min(1, dt * (k.dash ? 2 : 5)); }
  const stunned = k.act === 'stun';
  g.position.set(k.x, Math.abs(Math.sin(k.walkPh || 0)) * .25 * (sp > 0 ? 1 : 0), k.z);
  g.rotation.set(-(k.rearT || 0) * .35 + (stunned ? .25 : 0), k.face, Math.sin(k.walkPh || 0) * .05 + (stunned ? Math.sin(tt * 6) * .12 : 0));
  k.legs.forEach((l, i) => l.rotation.x = sp > 0 ? Math.sin((k.walkPh || 0) + i * Math.PI) * .6 : 0);
  if (k.act === 'walk' || k.act === 'charge' || k.act === 'stun') { k.armR.rotation.set(-.6 + Math.sin(tt * 2) * .1, 0, 0); if (k.act !== 'bombs') k.armL.rotation.x = -.3 + (k.rearT || 0) * -1.5; }
  k.tail.rotation.y = Math.sin(tt * 3) * .4;
  k.K.animate(dt, { look: kingLook.set(P.x, P.y + 1.6, P.z), mood: k.act === 'summon' ? 'roar' : null, track: k.act === 'charge' || k.act === 'sweep' });
}
// cherry bombs the powder sappers throw: a red ring marks where each will land; it breaches a fort wall it lands on
const cherries = [];
const BOMB = TUNE_BOMBER.bomb, CHERRY = { near: 4.5, far: 14, wall: 9, wind: BOMB.wind, reload: [BOMB.every * .85, BOMB.every * 1.15], R: BOMB.radius, dmg: BOMB.dmg, allyDmg: 3 }; // the bomber's bomb (tuning/foes.js); near, far and wall are how it fights here
function throwCherry(e, tx, tz, goal) {
  let b = cherries.find(b => !b.live);
  if (!b) { b = { m: mesh(cherryGeo, cherryM), ring: mesh(new THREE.RingGeometry(CHERRY.R - .4, CHERRY.R, 24), additive(0xff2030, { opacity: .7 })) }; b.ring.rotation.x = -Math.PI / 2; cherries.push(b); }
  const d = Math.hypot(tx - e.x, tz - e.z);
  Object.assign(b, { live: true, fx: e.x, fy: 1.6 * e.T.s, fz: e.z, tx, tz, t: 0, T: .6 + d * .04, goal });
  b.m.visible = b.ring.visible = true; b.ring.position.set(tx, .06, tz); b.m.position.set(b.fx, b.fy, b.fz);
  e.cherry.visible = false; e.reloadT = rnd(CHERRY.reload[0], CHERRY.reload[1]); e.lunge = .3; sfx.whistle?.();
}
// the wind-up before a throw; true while the sapper is busy throwing
function sapperAim(e, tx, tz, goal, dt) {
  if (!e.cherry || !e.cherry.visible) return false;
  if ((e.throwT = (e.throwT || 0) + dt) >= CHERRY.wind) { e.throwT = 0; throwCherry(e, tx, tz, goal); }
  return true;
}
function updateCherries(dt) {
  for (const b of cherries) {
    if (!b.live) continue;
    b.t += dt; const u = Math.min(1, b.t / b.T);
    b.m.position.set(lerp(b.fx, b.tx, u), lerp(b.fy, .3, u) + Math.sin(u * Math.PI) * 3.5, lerp(b.fz, b.tz, u)); b.m.rotation.x += dt * 9;
    b.ring.material.opacity = .4 + Math.sin(b.t * 20) * .3;
    if (u >= 1) {
      b.live = false; b.m.visible = b.ring.visible = false;
      battleBlast(b.tx, .6, b.tz, CHERRY.R, 3, false, CHERRY.R, CHERRY.dmg, 0xff4050, false);
      for (const a of allies) if (!a.dying && Math.hypot(a.x - b.tx, a.z - b.tz) < CHERRY.R) hurtAlly(a, CHERRY.allyDmg);
      if (b.goal && b.goal.seg) breachSeg(b.goal.seg); if (b.goal && b.goal.gate) hitGate(3);
    }
  }
}
// cheese bombs the king lobs, with a red ring where each will land
const bombs = [], bombGeo = new THREE.CylinderGeometry(.5, .5, .5, 3);
function lobBomb(x, y, z, tx, tz, T) {
  let b = bombs.find(b => !b.live);
  if (!b) { b = { m: mesh(bombGeo, cheeseM), ring: mesh(new THREE.RingGeometry(2.2, 2.7, 24), additive(0xff2030, { opacity: .7 })) }; b.ring.rotation.x = -Math.PI / 2; bombs.push(b); }
  Object.assign(b, { live: true, fx: x, fy: y, fz: z, tx, tz, t: 0, T }); b.m.visible = b.ring.visible = true; b.ring.position.set(tx, .06, tz);
}
function updateBombs(dt) {
  for (const b of bombs) {
    if (!b.live) continue;
    b.t += dt; const u = Math.min(1, b.t / b.T);
    b.m.position.set(lerp(b.fx, b.tx, u), lerp(b.fy, 0, u) + Math.sin(u * Math.PI) * 6, lerp(b.fz, b.tz, u)); b.m.rotation.x += dt * 8; b.m.rotation.z += dt * 5;
    b.ring.material.opacity = .4 + Math.sin(b.t * 20) * .3; b.ring.scale.setScalar(1.2 - u * .2);
    if (u >= 1) {
      b.live = false; b.m.visible = b.ring.visible = false;
      burst(new THREE.Vector3(b.tx, .4, b.tz), 0xe8b830, 14, 6, 1); burst(new THREE.Vector3(b.tx, .4, b.tz), 0xff7a20, 8, 5, .9); shock(b.tx, b.tz, 3, 0xffb040);
      sfx.boom(.6 * volOf(b.tx, b.tz), panOf(b.tx, b.tz)); boomL.position.set(b.tx, 2, b.tz); boomL.intensity = 2.5; boomT = .2;
      if (Math.hypot(P.x - b.tx, P.z - b.tz) < 2.7 && P.y < 2) hurtPlayer(12, 'bomb');
      for (const a of allies) if (!a.dying && Math.hypot(a.x - b.tx, a.z - b.tz) < 2.7) hurtAlly(a, 3);
    }
  }
}

/* ---------- presents and plums come from the engine's kit; this finds a clear spot for one ---------- */
function safeSpot(x, z, r = 1) { const e = { x: clamp(x, -PX + 1, PX - 1), z: clamp(z, minZ + 1, PZMAX - 1) }; for (let i = 0; i < 3; i++) pushOut(e, r); e.x = clamp(e.x, -PX + 1, PX - 1); e.z = clamp(e.z, minZ + 1, PZMAX - 1); return e; }

/* ---------- cannonballs from the big cannons (yours is the engine's toy cannon) ---------- */
const balls = [], ballGeo = new THREE.SphereGeometry(.24, 10, 8), ballM = M(0x15151a, { metalness: .5, roughness: .4 });
function fireBall(x, y, z, vx, vy, vz, ally) {
  let b = balls.find(b => !b.live);
  if (!b) { b = { m: mesh(ballGeo, ballM) }; balls.push(b); }
  Object.assign(b, { live: true, x, y, z, vx, vy, vz, ally, t: 0, g: ally ? 18 : 13 }); b.m.visible = true; b.m.position.set(x, y, z);
}
function updateBalls(dt) {
  for (const b of balls) {
    if (!b.live) continue;
    b.t += dt; b.vy -= b.g * dt;
    const nx = b.x + b.vx * dt, ny = b.y + b.vy * dt, nz = b.z + b.vz * dt;
    let hit = ny <= .2 || insideSolid(nx, ny, nz) || b.t > 5 || Math.abs(nx) > 70 || nz < -56 || nz > 70;
    if (!hit && b.t > .05) for (const e of rats) { if (!e.dying && Math.hypot(e.x - nx, e.z - nz) < e.r + .5 && ny - (e.y || 0) < 1.5 * e.T.s && ny > (e.y || 0) - .3) { hit = true; break; } }
    if (!hit && !b.ally && king.state === 'fight') hit = kingParts().some(p => Math.hypot(p.c.x - nx, p.c.y - ny, p.c.z - nz) < p.r + .3);
    b.x = nx; b.y = Math.max(.2, ny); b.z = nz; b.m.position.set(b.x, b.y, b.z);
    if (Math.random() < .5) burst(b.m.position, 0x8a8a90, 1, .6, .5, 1, -1);
    if (hit) { b.live = false; b.m.visible = false; battleBlast(b.x, b.y, b.z, b.ally ? 3 : 3.4, b.ally ? 3 : 4.2, !b.ally, b.ally ? 0 : 2.2, 6); }
  }
}
// a blast from a big cannon or a sapper's charge (your own ornaments and cannon use the engine's)
function battleBlast(x, y, z, R, dmg, byPlayer, selfR, selfDmg, col, hurtAllies) {
  const at = new THREE.Vector3(x, y, z);
  puff(x, y + .5, z, R * .9, 3, .55); puff(x + rnd(-1, 1), y + 1, z + rnd(-1, 1), R * .7, 2.5, .45);
  if (tower.up && byPlayer && Math.hypot(x - tower.x, z - tower.z) < R + 1.7) toppleTower(x, z);
  if (hurtAllies) for (const a of allies) if (!a.dying && Math.hypot(a.x - x, a.z - z) < R) hurtAlly(a, 4);
  burst(at, 0xffb040, 14, 7, 1.1); burst(at, 0xff5a10, 10, 5, 1); burst(at, 0x5a5050, 8, 3, 1.3, 1, 4);
  if (col) { burst(at, col, 18, 8, .8); sfx.glass(panOf(x, z)); }
  shock(x, z, R, col || 0xffb040);
  sfx.boom(volOf(x, z), panOf(x, z)); boomL.position.set(x, y + 1.5, z); boomL.intensity = 4; boomT = .25;
  if (Math.hypot(P.x - x, P.z - z) < 12) P.shake = Math.max(P.shake, .18);
  for (const e of rats) {
    if (e.dying) continue;
    const d = Math.hypot(e.x - x, e.z - z);
    if (Math.abs((e.y || 0) - y) > R) continue;
    if (d < R + e.r * .5) { const k = 1 - .5 * clamp(d / R, 0, 1); if (d > .01) e.kb = { x: (e.x - x) / d * 9 / e.T.s, z: (e.z - z) / d * 9 / e.T.s, t: .25 }; damage(e, dmg * k, new THREE.Vector3(e.x, .6, e.z), byPlayer); }
  }
  if (king.state === 'fight') { const d = Math.hypot(king.x - x, king.z - z); if (d < R + 1.8) hurtKing(dmg * (1 - .4 * clamp(d / (R + 1.8), 0, 1)), -1, new THREE.Vector3(king.x, 3, king.z), byPlayer, .65); }
  if (selfR && Math.hypot(P.x - x, P.z - z) < selfR && Math.abs(P.y + 1 - y) < 3) hurtPlayer(selfDmg, 'self');
}

/* ---------- rat bullets aimed at you ---------- */
const bullets = [], bulGeo = new THREE.SphereGeometry(.12, 6, 5), bulM = B(0xff5030, { fog: false });
/* a musket mouse's shot at whoever it is fighting: a bullet at you, or a tracer that may hit one of your soldiers */
function gunFire(e) {
  const t = e.tgt; if (!t || t.dying) return; const T = e.T, s = T.s, sy = Math.sin(e.face), cy = Math.cos(e.face), mx = e.x + (sy * 1.08 + cy * .36) * s, my = .75 * s, mz = e.z + (cy * 1.08 - sy * .36) * s;
  if (Math.random() < .5) puff(mx, my, mz, 1, 1.8, .3);
  if (t === P) { if (state === 'play') ratShoot(e, P.x, P.y + 1.0, P.z); }
  else { muzzleFlash(mx, my, mz, 1.1, 0xff8040); const hit = Math.random() < .45; tracer(new THREE.Vector3(mx, my, mz), new THREE.Vector3(t.x + (hit ? 0 : rnd(-1.5, 1.5)), 1.3, t.z + (hit ? 0 : rnd(-1.5, 1.5))), 0xff6040); if (hit) hurtAlly(t, T.adm); if (Math.random() < .3) noise(.12, .12 * volOf(e.x, e.z), 2000, 0, panOf(e.x, e.z)); }
}
function ratShoot(e, tx, ty, tz) {
  let b = bullets.find(b => !b.live);
  if (!b) { b = { m: mesh(bulGeo, bulM) }; b.m.add(glowSprite(0xff4020, .9, .8)); bullets.push(b); }
  const s = e.T.s, sy = Math.sin(e.face), cy = Math.cos(e.face);
  const fw = e.T.shooter ? 1.08 : 1.25, sd = e.T.shooter ? .36 : .4, mx = e.x + (sy * fw + cy * sd) * s, my = (e.T.shooter ? .75 : 1.07) * s, mz = e.z + (cy * fw - sy * sd) * s;
  const dx = tx - mx + rnd(-.5, .5), dy = ty - my, dz = tz - mz + rnd(-.5, .5), d = Math.hypot(dx, dy, dz) || 1, v = e.T.shot ? e.T.shot.speed * .8 : 30;
  Object.assign(b, { live: true, x: mx, y: my, z: mz, vx: dx / d * v, vy: dy / d * v, vz: dz / d * v, t: 0, dmg: e.T.shot ? e.T.shot.dmg : 6 }); b.m.visible = true;
  muzzleFlash(mx, my, mz, 1.2, 0xff8040); sfx.ratShot(panOf(mx, mz));
}
function updateBullets(dt) {
  for (const b of bullets) {
    if (!b.live) continue;
    b.t += dt;
    const ox = b.x, oy = b.y, oz = b.z; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
    // swept hit against the player
    const px = P.x, py = P.y + 1.0, pz = P.z, sx = b.x - ox, sy = b.y - oy, sz = b.z - oz, ll = sx * sx + sy * sy + sz * sz || 1;
    const u = clamp(((px - ox) * sx + (py - oy) * sy + (pz - oz) * sz) / ll, 0, 1), cx = ox + sx * u, cy = oy + sy * u, cz = oz + sz * u;
    if (state === 'play' && Math.hypot(px - cx, (py - cy) * .6, pz - cz) < .6) { b.live = false; b.m.visible = false; hurtPlayer(b.dmg || 6, 'bullet'); continue; }
    if (b.y < 0 || insideSolid(b.x, b.y, b.z) || b.t > 2) { b.live = false; b.m.visible = false; burst(b.m.position, 0xff8040, 3, 2, .5); }
    else b.m.position.set(b.x, b.y, b.z);
  }
}

/* ---------- player combat ---------- */
function damage(e, n, at, byPlayer, info) {
  if (e.dying) return;
  if (info && info.kind === 'trap') { e.trapped = true; n = 6; }
  else if (info) knock(e, info, 1);
  if (e.T.siege) e.kb = null;
  e.hp -= n; e.hitT = .12; if (byPlayer) { e.lastP = true; } else e.lastP = false;
  burst(at, 0x6a1a22, 5, 4, .7);
  if (e.mode === 'hold' || e.mode === 'muster') e.mode = 'charge';
  if (e.T.siege) { e.kb = null; updHud(); }
  if (e.hp <= 0) kill(e, false, byPlayer);
}
// death: pop up, flip onto its back, feet in the air, X eyes, tongue out, then fade
function kill(e, quiet, byPlayer) {
  if (e.dying) return;
  e.dying = 2.6; e.vy = 5.5 + Math.random() * 1.5; e.py = e.y || 0; e.rollDir = Math.random() < .5 ? -1 : 1;
  if (!e.guard) armyKilled++;
  if (!quiet) { if (byPlayer) { score += e.T.pts; kills++; } sfx.squeak(panOf(e.x, e.z)); }
  e.eyes.visible = false; e.xs.visible = true; e.tongue.visible = true; if (e.glint) e.glint.visible = false; if (e.spark) e.spark.visible = false;
  if (e.T.sapper && !quiet && e.cherry && e.cherry.visible) booms.push({ x: e.x, z: e.z, byPlayer }); // the bomb on its back goes off
  if (e.cherry) e.cherry.visible = false;
  if (e === siege) { bossBar(null); banner('The siege rat is down!', 'Its ram rolls to a stop', 2.2); score += 500; }
  e.fm = VC.clone(); e.fm.transparent = true; e.fb = VCB.clone(); e.fb.transparent = true;
  e.bm.material = e.tongue.material = e.tail.material = e.fm; e.feet.forEach(f => f.material = e.fm); e.xs.material = e.fb;
  burst(new THREE.Vector3(e.x, (e.y || 0) + .6 * e.T.s, e.z), 0xe8dcc0, 8, 4, .8);
  if (!quiet && state === 'play') {
    const r = Math.random();
    if (r < (e.type === 'brute' ? .5 : byPlayer ? .12 : .06)) giftAt(e.x, e.z);
    else if (r > .95) { const s = safeSpot(e.x, e.z, .8); dropPlum(s.x, s.z, 0); }
  }
  updHud();
}

/* ---------- the battle: hold the line, take the rat cannon, hold the fort ---------- */
function listOf(w) { const q = []; for (const k in w) for (let j = 0; j < w[k]; j++) q.push(k); for (let j = q.length - 1; j > 0; j--) { const r = Math.floor(Math.random() * (j + 1)); [q[j], q[r]] = [q[r], q[j]]; } return q; }
const countOf = w => Object.values(w).reduce((a, b) => a + b, 0);
const battling = () => phase === 'hold' || phase === 'push' || phase === 'fort';
function setPhase(ph, n) { phase = ph; phaseT = 0; armyKilled = 0; pool = Math.max(1, n); breather = 0; breatherFn = null; }
function startHold() {
  setPhase('hold', 12 + countOf(PLAN.hold[0]) + countOf(PLAN.hold[1]));
  wave = 0; waveQ = listOf(PLAN.hold[0]); spawnT = 2; waveT = 0; order = 'hold'; lineZ = 24;
}
function startWave2() {
  wave = 1; waveT = 0; waveQ = listOf(PLAN.hold[1]); spawnT = .5;
  banner('The second attack', 'Cavalry, gunners, and archers up on the books', 2.8); sfx.drumroll(); fillPerches();
}
function holdCleared() {
  score += 500; sfx.cheer(); allies.forEach(a => { if (!a.dying) a.hop = .6; });
  for (let i = 0; i < 2; i++) giftAt(rnd(-14, 14), lineZ + rnd(2, 7));
  if (wave === 0) { banner('First attack beaten', 'Huzzah! The line moves up', 2.4); if (order === 'hold') order = 'advance'; breather = 6; breatherFn = startWave2; }
  else { banner('The line held!', 'But their cannon has found ours', 2.6); wreckCannon(); breather = 8; breatherFn = () => startPush(false); }
}
function startPush(fromCP) {
  setPhase('push', countOf(PLAN.guard) + PLAN.raid * PLAN.raids);
  if (!fromCP) saveCheckpoint('push');
  raids = 0; raidT = 7; capT = 0; autoAdv = false;
  const posts = [];
  for (let i = 0; i < 11; i++) { const a = Math.PI + (i - 5) * .36, r = i % 2 ? 2.6 : 3.4; posts.push({ x: ratCannon.x + Math.sin(a) * r, z: ratCannon.z + Math.cos(a) * r - 1 }); }
  listOf(PLAN.guard).forEach((t, i) => { const e = spawnRat(t, posts[i].x, posts[i].z - 1, 'charge'); e.post = posts[i]; e.face = 0; });
  dropPlum(0, 6, 0); dropPlum(20, 2, 0);
  banner('Take the rat cannon!', `Storm their guns. ${isTouch ? 'Tap ORDER' : 'Press F'} to send the army forward`, 3.2); sfx.horn();
  fillPerches();
}
function captureCannon() {
  ratCannon.ours = true; ratCannon.cloth.material.color.setHex(0xb3122e); ratCannon.t = 3; capT = 0;
  score += 1000; sfx.fanfare(); allies.forEach(a => { if (!a.dying) a.hop = .6; });
  banner('The rat cannon is ours!', 'It will cover the fort', 2.4);
  setTimeout(() => { if (phase === 'push' && state !== 'end') startFort(false); }, 3200);
}
function startFort(fromCP) {
  setPhase('fort', countOf(PLAN.fort) + 1);
  waveQ = listOf(PLAN.fort); spawnT = 5; siege = null; order = 'fallback';
  for (const e of rats) if (!e.dying && e.post) e.post = null;
  if (!fromCP) { banner('Counterattack!', 'Fall back to the toy fort and hold it', 3.2); sfx.horn(); sfx.drumroll(); saveCheckpoint('fort'); }
  [[-16, 40], [-8, 41], [0, 42], [8, 41], [16, 40]].forEach(([x, z], i) => KIT.present(i === 2 ? 'gren' : i === 4 ? 'trap' : KIT.dropKind(), x, 0, z));
  fillPerches();
}
function spawnSiege() {
  siege = spawnRat('siege', 15, -37, 'charge'); siege.wp = [{ x: 15, z: -30 }, { x: 4, z: 0 }];
  banner('A siege rat with a battering ram!', 'Stop it before it breaks the gate', 3); sfx.growl?.(); sfx.roar(panOf(15, -37));
  updHud();
}
function fillPerches(one) {
  for (const p of PERCHES) {
    if (rats.some(e => e.perch === p && !e.dying)) continue;
    const e = spawnRat('archer', p.x, p.z, 'perch'); e.y = p.y; e.perch = p; e.guard = true; e.shootCd = rnd(1.5, 3); e.g.position.y = p.y;
    burst(new THREE.Vector3(p.x, p.y + .5, p.z), 0x3e4a38, 6, 2, .6);
    if (one) break;
  }
}
function armyBreaks() {
  setPhase('break', 1); breakT = 3.4;
  banner('The rat army breaks!', 'Checkpoint. Now for their king', 3);
  sfx.fanfare(); flag.visible = true;
  for (let i = rats.length - 1; i >= 0; i--) { const e = rats[i]; if (e.T.archer) { scene.remove(e.g); rats.splice(i, 1); } else if (!e.dying) { e.mode = 'flee'; e.flee = 0; } }
  saveCheckpoint('king');
  for (let i = 0; i < 3; i++) giftAt(rnd(-10, 10), rnd(26, 32), i === 0 ? 'gren' : null);
  dropPlum(3, 30, 0);
}
function saveCheckpoint(stage) { SAVE.checkpoint({ stage, allies: allies.filter(a => !a.dying && !a.crew).length }); }
function wreckCannon() {
  wreck = { t: 0 };
  banner('Incoming!', 'The rats are shelling our big cannon', 2);
}
let wreck = null;
function updateWreck(dt) {
  if (!wreck) return;
  wreck.t += dt; const u = Math.min(1, wreck.t / 1.6);
  if (!wreck.m) { wreck.m = mesh(bombGeo, cheeseM); wreck.ring = mesh(new THREE.RingGeometry(2.4, 3, 24), additive(0xff2030, { opacity: .7 })); wreck.ring.rotation.x = -Math.PI / 2; wreck.ring.position.set(bigCannon.x, .07, bigCannon.z); muzzleFlash(ratCannon.x, 2.4, ratCannon.z + 2.9, 3, 0xffb040); sfx.cannon(); ratCannon.kick = .4; }
  wreck.m.position.set(lerp(ratCannon.x, bigCannon.x, u), lerp(2.4, 1.5, u) + Math.sin(u * Math.PI) * 22, lerp(ratCannon.z + 2.9, bigCannon.z, u)); wreck.m.rotation.x += dt * 6;
  if (u >= 1) {
    scene.remove(wreck.m); scene.remove(wreck.ring); wreck = null;
    battleBlast(bigCannon.x, 1.5, bigCannon.z, 3, 0, false, 3, 10, 0);
    bigCannon.wrecked = true; bigCannon.g.rotation.set(.3, .6, 1.25); bigCannon.g.position.y = .6;
    allies.forEach(a => { if (a.crew && !a.dying) allyDie(a, { x: rnd(-6, 6), z: rnd(2, 6) }); });
    launcherState = 1; launcher.visible = true; launcher.position.set(bigCannon.x + 3, .9, bigCannon.z + 1.5);
    banner('Our big cannon is down!', 'Grab the gunner\'s toy cannon launcher', 3);
    hint('The toy cannon launcher is ' + relName(launcher.position.x, launcher.position.z), 3500);
  }
}
function director(dt) {
  phaseT += dt;
  if (phase === 'break') { if ((breakT -= dt) <= 0) playKingReveal(); return; }
  if (!battling()) return;
  if (waveQ.length && (spawnT -= dt) <= 0 && aliveRats() < (isTouch ? 28 : 34)) { spawnT = phase === 'fort' ? .5 : .38; spawnFromHole(waveQ.shift()); }
  if ((phase === 'push' || phase === 'fort' || wave > 0) && (archT -= dt) <= 0) { archT = 22; fillPerches(true); }
  if (breather > 0) { if ((breather -= dt) <= 0 && breatherFn) { const f = breatherFn; breatherFn = null; f(); } return; }
  if (phase === 'hold') { waveT += dt; if (!waveQ.length && (aliveArmy() <= 2 || (waveT > 70 && aliveArmy() <= 5))) holdCleared(); }
  else if (phase === 'push') {
    if (raids < PLAN.raids && (raidT -= dt) <= 0) { raidT = 15; raids++; for (let i = 0; i < PLAN.raid; i++) spawnFromHole('cav'); hint('Cavalry charging out of the walls!', 1800); sfx.horn(); }
    if (!autoAdv && phaseT > 12 && order === 'hold') { autoAdv = true; order = 'advance'; hint('The drummer beats the advance', 1800); }
  } else if (phase === 'fort') {
    if (!siege && phaseT > 7) spawnSiege();
    if (siege && siege.dying && !waveQ.length && aliveArmy() <= 2) armyBreaks();
  }
}
function bigCannonFire(dt) {
  if (bigCannon.wrecked || !battling()) return;
  if ((bigCannon.t -= dt) > 0) return;
  bigCannon.t = rnd(4.5, 6.5);
  const tg = rats.filter(e => !e.dying && !e.T.archer && e.z < lineZ - 6 && e.z > -32);
  if (!tg.length) return;
  const e = tg[Math.floor(Math.random() * tg.length)], T = 1.5, g = 18;
  const mx = bigCannon.x, my = 2.2, mz = bigCannon.z - 3;
  fireBall(mx, my, mz, (e.x - mx) / T, (0 - my + .5 * g * T * T) / T, (e.z - mz) / T, true);
  muzzleFlash(mx, my, mz, 3, 0xffb040); sfx.cannon(); puff(mx, my + .3, mz, 2.2, 3);
}
function sapperBlow(e, goal) {
  const x = e.x, z = e.z; kill(e, true);
  battleBlast(x, 1, z, 3.6, 3, false, 3.4, 18, 0xffd040, true);
  if (goal && goal.seg) breachSeg(goal.seg);
  if (goal && goal.gate) hitGate(3);
}
function wallTarget(e) {
  let best = null, bd = 1e9;
  for (const sg of fortSegs) if (sg.up) { const d = Math.abs(sg.x - e.x); if (d < bd) { bd = d; best = sg; } }
  if (!db.broken && db.a > .6 && Math.abs(e.x) < bd) return { x: 0, z: FZ - 1.7, gate: true };
  return best ? { x: best.x, z: FZ - 1.6, seg: best } : null;
}

/* ---------- cutscenes ---------- */
const L3f = (a, b) => k => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
// intro: both armies form up, the king watches from his throne
const LINEUP = []; for (let i = 0; i < 12; i++) LINEUP.push({ x: (i % 6 - 2.5) * 6 + (i >= 6 ? 3 : 0), z: i < 6 ? -22 : -25.5 });
let musterI = 0, musterT = 0;
function musterTick(dt) { if (musterI >= 12) return; if ((musterT -= dt) <= 0) { musterT = .28; const type = musterI % 4 === 3 ? 'gunner' : 'rat', s = LINEUP[musterI++]; const e = spawnFromHole(type, 'muster'); e.hx = s.x; e.hz = s.z; } }
function playIntro() {
  musterI = 0; musterT = 0; db.a = 1; db.target = 1;
  const toys = [
    { d: 3.8, cap: 'Then the toys wake up. The drawbridge of the toy fort comes down.', pos: L3f([9, 2.6, 24], [6, 2.2, 27]), look: L3f([0, 2.5, FZ], [0, 1.6, FZ]), on: () => { db.target = 0; sfx.chain(); } },
    { d: 3.6, cap: 'The Nutcracker\'s army marches out and forms up.', pos: L3f([-14, 1.5, 22], [10, 1.7, 22.5]), look: L3f([-4, 1.5, 32], [4, 1.5, 30]), on: () => sfx.drumroll() },
    { d: 3.6, cap: 'And out of the holes in the wall pours the Rat King\'s army.', pos: L3f([-26, 8, -9], [22, 9, -11]), look: L3f([-22, 0, -30], [22, 0, -30]), tick: (t, dt) => musterTick(dt) },
    { d: 3.0, cap: 'Their king has come to lead them himself.', pos: L3f([3, 3.5, -20], [1, 6, -29]), look: L3f([0, 7, -45], [0, 8.5, -45]), tick: (t, dt) => musterTick(dt), on: () => sfx.roar() }
  ].map(bshot);
  const charge = bshot({ d: 2.4, cap: 'Charge!', pos: L3f([0, 9, 42], [0, EYE, 32]), look: L3f([0, 1.5, 0], [0, EYE - .1, 0]), on: () => sfx.fanfare(), tick: (t, dt) => musterTick(dt) });
  const fortRun = claraToFortShot(); fortRun.tick0 = fortRun.tick; fortRun.tick = (dt, k) => { fortRun.tick0(dt, k); musterTick(dt); };
  CUT.play([...midnightShots(), ...toys, fortRun, charge], () => {
    while (musterI < 12) { const s = LINEUP[musterI++]; spawnRat(musterI % 4 === 0 ? 'gunner' : 'rat', s.x, s.z, 'charge'); }
    rats.forEach(e => { if (e.mode === 'muster' || e.mode === 'hold') { e.mode = 'charge'; e.wp = []; } });
    db.target = 0; BAL.state = 'home'; claraStand(BAL.home.x, BAL.home.z, Math.PI); claraPose(0, 0);
    startHold();
    placePlayer(P.x, P.y, P.z, 0, 0);
    toPlay('Hold the line, and keep Clara safe', `${isTouch ? 'ORDER' : 'F, X and C'} send your soldiers forward, hold them, or rally them to you`);
  }, { unlock: true });
}
function playKingReveal() {
  phase = 'reveal';
  playCut([
    { d: 2.6, cap: 'The Rat King draws his wavy sword.', pos: L3f([9, 8, -24], [6, 8.5, -28]), look: L3f([0, 7.5, -45], [0, 8.5, -45]), on: () => { sfx.roar(); king.state = 'throne'; if (!db.broken) { db.target = 0; sfx.chain(); } }, tick: (t) => { king.armR.rotation.x = lerp(-.6, -2.6, clamp(t / 1.6, 0, 1)); } },
    { d: 2.2, cap: 'Bring him down!', pos: L3f([-6, 3, -8], [-5, 3.5, -10]), look: k => [king.x, king.y + 4, king.z], on: () => { king.state = 'leap'; king.leapT = 0; king.landed = false; } }
  ], () => {
    if (king.state !== 'fight') { king.x = 0; king.z = -26; king.y = 0; if (!king.landed) { king.landed = true; shock(0, -26, 9, 0xd8c090); } king.g.position.set(0, 0, -26); }
    king.state = 'fight'; king.act = 'walk'; king.cd = 2.5; king.sumT = 14; king.face = 0;
    setPhase('king', 1); minZ = -50; order = 'advance'; lineZ = Math.min(lineZ, 30);
    $('crowns').hidden = false; updHud();
    P.yaw = Math.atan2(-(king.x - P.x), -(king.z - P.z)); P.pitch = .02;
    toPlay('Sally out!', 'Every sixth of his health knocks off a head');
  });
}
// the ending: the king falls, the army cheers, angels bring a sleigh for Clara
const outro = new THREE.Group(); scene.add(outro); outro.visible = false;
const angels = [], sleigh = new THREE.Group(), clara = new THREE.Group(), ropes = [];
{
  const robe = M(0xfaf6ee), gold = M(0xe8b84a, { metalness: .6, roughness: .3, emissive: 0x3a2a00 }), skin = M(0xf0c8a0), wingM = new THREE.MeshStandardMaterial({ color: 0xfff6d8, emissive: 0x6a5a30, side: THREE.DoubleSide, flatShading: true });
  for (let i = 0; i < 2; i++) {
    const a = new THREE.Group(); outro.add(a);
    mesh(new THREE.ConeGeometry(.6, 2, 8), robe, 0, 1, 0, a); mesh(new THREE.SphereGeometry(.3, 10, 8), skin, 0, 2.25, 0, a); mesh(new THREE.SphereGeometry(.32, 10, 8), M(0xe8c060), 0, 2.33, -.06, a);
    const halo = mesh(new THREE.TorusGeometry(.28, .05, 6, 16), gold, 0, 2.7, 0, a); halo.rotation.x = Math.PI / 2;
    const wings = [-1, 1].map(s => { const w = new THREE.Group(); w.position.set(s * .2, 1.7, -.2); a.add(w); const m = mesh(new THREE.ConeGeometry(.5, 1.8, 3), wingM, s * .8, 0, 0, w); m.rotation.z = s * 1.2; m.scale.set(1, 1, .15); return w; });
    a.add(glowSprite(0xffe0a0, 4, .6)); angels.push({ g: a, wings });
  }
  const red = M(0xb3122e), gld = M(0xe8b84a, { metalness: .7, roughness: .3 });
  mesh(new THREE.BoxGeometry(1.8, .9, 2.6), red, 0, .9, 0, sleigh); mesh(new THREE.BoxGeometry(1.9, .12, 2.7), gld, 0, 1.38, 0, sleigh);
  mesh(new THREE.BoxGeometry(1.8, 1.2, .3), red, 0, 1.4, -1.2, sleigh);
  const curl = mesh(new THREE.TorusGeometry(.6, .12, 6, 12, Math.PI * 1.3), gld, 0, 1.1, 1.5, sleigh); curl.rotation.y = Math.PI / 2;
  [-1, 1].forEach(s => { mesh(new THREE.BoxGeometry(.12, .12, 3.2), gld, s * .8, .15, .1, sleigh); const r = mesh(new THREE.TorusGeometry(.4, .08, 5, 10, Math.PI), gld, s * .8, .55, 1.65, sleigh); r.rotation.set(0, Math.PI / 2, -Math.PI / 2); });
  outro.add(sleigh);
  mesh(new THREE.ConeGeometry(.55, 1.4, 10), M(0xf6eef0), 0, .7, 0, clara); mesh(new THREE.CylinderGeometry(.22, .28, .5, 8), M(0xf6eef0), 0, 1.55, 0, clara);
  mesh(new THREE.SphereGeometry(.25, 10, 8), skin, 0, 2.0, 0, clara); mesh(new THREE.SphereGeometry(.28, 10, 8), M(0x6a3a1a), 0, 2.07, -.08, clara);
  mesh(new THREE.BoxGeometry(.3, .08, .08), M(0xd4507a), 0, 2.2, -.12, clara);
  [-1, 1].forEach(s => { const ar = mesh(new THREE.CylinderGeometry(.06, .06, .6, 6), skin, s * .3, 1.45, .05, clara); ar.rotation.z = s * .3; });
  outro.add(clara);
  for (let i = 0; i < 2; i++) { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: 0xffe0a0, fog: false })); l.frustumCulled = false; outro.add(l); ropes.push(l); }
}
let oT = 0, OUT_OFF = 0; // OUT_OFF: when the sleigh's part of the ending begins
function outroTick(dt) {
  oT += dt; const t = oT - OUT_OFF, tt = performance.now() / 1000;
  if (snow.pts && snow.pts.material.opacity > 0) snowTick(dt, 1);
  if (t < 0) return;
  // the sleigh comes down from the treetop, lands, Clara climbs in, and it lifts off down the path into the snow forest
  const land = new THREE.Vector3(4, 0, 2), top = new THREE.Vector3(TREE.x - 6, 60, TREE.z + 4), away = new THREE.Vector3(2, 14, -110);
  let sp;
  if (t < 3.5) { const u = smooth(t / 3.5); sp = new THREE.Vector3().lerpVectors(top, land, u); sp.y += Math.sin(u * Math.PI) * 6; }
  else if (t < 6.1) sp = land.clone();
  else { const u = smooth(Math.min(1, (t - 6.1) / 4)); sp = new THREE.Vector3().lerpVectors(land, away, u); }
  sleigh.position.copy(sp); sleigh.rotation.y = t < 6.1 ? (t < 3.5 ? Math.atan2(land.x - top.x, land.z - top.z) * .3 : 0) : Math.atan2(away.x - land.x, away.z - land.z);
  angels.forEach((a, i) => { const s = i ? 1 : -1; a.g.position.set(sp.x + s * 1.4 + Math.sin(sleigh.rotation.y) * 4, sp.y + 2.5 + Math.sin(tt * 3 + i) * .3, sp.z + Math.cos(sleigh.rotation.y) * 4); a.g.rotation.y = sleigh.rotation.y; a.wings.forEach((w, k) => w.rotation.y = (k ? -1 : 1) * (.3 + Math.sin(tt * 8 + i) * .4)); });
  ropes.forEach((r, i) => { const p = r.geometry.attributes.position, a = angels[i].g.position; p.setXYZ(0, a.x, a.y + 1, a.z); p.setXYZ(1, sp.x + (i ? .6 : -.6) + Math.sin(sleigh.rotation.y) * 1.5, sp.y + 1.2, sp.z + Math.cos(sleigh.rotation.y) * 1.5); p.needsUpdate = true; });
  const C = BAL.cl;
  if (t > 3.5 && t < 6.1) { const u = smooth(Math.min(1, (t - 3.5) / 2)); const x = lerp(BAL.x, land.x, u), z = lerp(BAL.z, land.z, u); claraStand(x, z, Math.atan2(land.x - BAL.x, land.z - BAL.z)); BAL.x0 = BAL.x0 ?? BAL.x; claraPose(u < 1 ? 1 : 0, t); C.g.position.y = u > .8 ? lerp(0, 1, (u - .8) * 5) : C.g.position.y; }
  else if (t >= 6.1) { C.g.scale.setScalar(CLARA_TOY()); C.g.position.set(sp.x, sp.y + 1, sp.z); C.g.rotation.set(0, sleigh.rotation.y, 0); claraPose(0, 0, -2.4); }
  if (Math.random() < .4) burst(new THREE.Vector3(sp.x + rnd(-1, 1), sp.y + .5, sp.z), [0xffe0a0, 0xffffff, 0xff9ad8][Math.floor(Math.random() * 3)], 1, 1, .6, 1, 2);
}
function playOutro() {
  phase = 'outro'; oT = 0; outro.visible = true; clara.visible = false;
  allies.forEach(a => { if (!a.dying) a.cheer = 1; });
  for (const e of rats) if (!e.dying) { e.mode = 'flee'; e.flee = 0; }
  const kx = king.x, kz = king.z, live = allies.filter(a => !a.dying);
  let cx = 0, cz = lineZ; if (live.length) { cx = live.reduce((s, a) => s + a.x, 0) / live.length; cz = live.reduce((s, a) => s + a.z, 0) / live.length; }
  if (BAL.by && !BAL.by.dying) kill(BAL.by, true); BAL.by = null;
  const clx = BAL.x, clz = BAL.z;
  const first = [bshot({ d: 3.2, cap: 'The Rat King falls, and his army runs for the walls.', pos: L3f([kx + 5, 8, kz + 7], [kx + 3.5, 6.5, kz + 6]), look: L3f([kx, 1, kz], [kx, 1.2, kz]) })];
  const prince = princeShots(clx, clz), cheer = bshot({ d: 3.3, cap: 'The Nutcracker\'s army has won the night!', pos: k => [cx + 5 - k * 6, 2.2, cz - 6.5], look: k => [cx + 2 - k * 4, 1.6, cz], on: () => sfx.cheer() });
  const snowy = snowShots();
  const sleighShots = [
    bshot({ d: 3.5, cap: 'Angels come down from the treetop with a sleigh, to carry Clara through the snow forest.', pos: L3f([0, 2, 18], [2, 3, 16]), look: L3f([TREE.x - 6, 56, TREE.z + 4], [TREE.x - 8, 40, TREE.z + 4]), on: () => sfx.fanfare() }),
    bshot({ d: 2.8, cap: 'The Rat King is beaten, but his rats are still out there in the snow.', pos: L3f([-7, 2.4, 15], [-5, 2.2, 13]), look: k => [lerp(sleigh.position.x, 2, k * .5), sleigh.position.y + 1, sleigh.position.z] }),
    bshot({ d: 4.2, cap: 'Ride beside her, prince, and keep her safe.', pos: L3f([11, 2, 11], [9, 3, 10]), look: k => [sleigh.position.x, sleigh.position.y + 1, sleigh.position.z], on: () => [0, .2, .4].forEach((d, i) => tone([784, 988, 1175][i], 1.2, 'sine', .08, null, d)) })
  ];
  OUT_OFF = [...first, ...prince, cheer, ...snowy].reduce((a, s) => a + s.d, 0);
  CUT.play([...first, ...prince, cheer, ...snowy, ...sleighShots], () => { outro.visible = false; endGame(true); }, { unlock: true });
}

/* ---------- game flow ---------- */
const FIELD_PRESENTS = [['musket', -14, 30], ['pep', 14, 31], ['popgun', -30, 18], ['gren', 31, 24], ['musket', 0, 12], ['trap', -20, 4], ['pep', 18, 4], ['popgun', 30, -6], ['cannon', -15, -24], ['gren', 4, -20], ['musket', 22, -26], ['pep', -8, -10]];
/* ---------- the mission's hooks into the engine ---------- */
LEVEL.targets = () => {
  const out = foeTargets(rats, { cy: .7, rk: .85, feet: e => e.y || 0, hit: (e, n, at, info) => damage(e, n, at, true, info) });
  if (king.state === 'fight') for (const p of kingParts()) out.push({ x: p.c.x, y: p.c.y, z: p.c.z, r: p.r, feet: king.y, hit: (n, at, info) => kingHit(p, n, at, info) });
  return out;
};
// the king takes a shot where it lands; a blast, a blade or a trap hits him once however many parts it reaches
function kingHit(p, n, at, info) {
  const kind = info ? info.kind : 'shot';
  if (kind === 'shot' || kind === 'pellet') return hurtKing(n, p.part, at, true);
  if (king.hitAt === time && king.hitKind === kind) return false;
  king.hitAt = time; king.hitKind = kind;
  if (kind === 'trap') { hurtKing(4, -1, at, true, 1); king.act = 'stun'; king.actT = 0; king.dash = null; hint('Snap! The Rat King stepped in a trap', 1600); return; }
  return hurtKing(n, -1, at, true, kind === 'melee' ? .7 : .65);
}
LEVEL.canShoot = () => phase !== 'won';
LEVEL.onBlast = (p, R) => { if (tower.up && Math.hypot(p.x - tower.x, p.z - tower.z) < R + 1.7) toppleTower(p.x, p.z); };
LEVEL.world = {
  collide(e, r, feet) {
    pushOut(e, r, feet);
    if (e === P) {
      if (P.z < minZ && battling() && time - (LEVEL.fortT || -9) > 4) { LEVEL.fortT = time; hint('The rats\' cheese fort is ahead. Break their army first', 2200); }
      P.x = clamp(P.x, -PX, PX); P.z = clamp(P.z, minZ, PZMAX);
    }
  },
  ground: () => 0, hit: (o, d, maxT) => sceneHit(o, d, maxT)
};
INPUT.on('order', () => giveOrder('cycle'));
INPUT.on('advance', () => giveOrder('advance'));
INPUT.on('holdLine', () => giveOrder('hold'));
INPUT.on('rally', () => giveOrder('rally'));
NUT.on('hud', () => {
  if (siege && !siege.dying && phase === 'fort') { bossBar(Math.max(0, siege.hp) / siege.T.hp, 'Siege rat'); kingBarTicks(0); $('crowns').hidden = true; }
  else if (king.state === 'fight' || phase === 'king') { bossBar(kingHp() / king.max, 'The Rat King'); kingBarTicks(6); const cr = $('crowns'); cr.hidden = false; if (cr.children.length !== 7) cr.innerHTML = [5, 3, 1, 0, 2, 4, 6].map(i => `<span data-h="${i}"${i ? '' : ' style="transform:scale(1.35)"'}></span>`).join(''); [...cr.children].forEach(sp => sp.classList.toggle('off', !king.heads[+sp.dataset.h].alive)); }
  else $('crowns').hidden = true;
});
const giftAt = (x, z, kind) => { const s = safeSpot(x, z, .8); KIT.present(kind || KIT.dropKind(), s.x, 0, s.z); };
// the old cutscene shots ({ pos(k), look(k), on, tick(t, dt) }) on the engine's cutscene player
const bshot = s => ({ d: s.d, cap: s.cap, on: s.on, cam: k => { const e = smooth(k); return [...s.pos(e), ...s.look(e)]; }, tick: s.tick ? (dt, k) => s.tick(k * s.d, dt) : undefined });
const playCut = (shots, onEnd) => CUT.play(shots.map(bshot), onEnd, { unlock: true });
function toPlay(msgT, msgS) { if (msgT) banner(msgT, msgS || '', 2.6); }
function placeArmy(n, inside) {
  for (let i = 0; i < n; i++) { const a = spawnAlly(0, 0, i); const an = inside ? { x: (i - 9.5) * 3.2, z: FZ + 3.2 + (i % 2) * 2.2 } : allyAnchor(a); a.x = an.x; a.z = an.z; a.g.position.set(a.x, 0, a.z); }
}
function clearWorld() {
  rats.forEach(e => scene.remove(e.g)); rats.length = 0;
  allies.forEach(a => scene.remove(a.g)); allies.length = 0;
  for (const pool_ of [balls, bullets, bombs, cherries]) pool_.forEach(b => { b.live = false; b.m.visible = false; if (b.ring) b.ring.visible = false; });
  arrows.forEach(a => { a.live = false; a.stuck = 0; a.m.visible = false; });
  smokes.forEach(p => p.s.visible = false); booms.length = 0;
  if (wreck) { if (wreck.m) { scene.remove(wreck.m); scene.remove(wreck.ring); } wreck = null; }
  resetKing(); resetFort(); resetTower(); siege = null;
  ratCannon.ours = false; ratCannon.cloth.material.color.setHex(0x1a1a1e); ratCannon.t = 6;
  bigCannon.wrecked = false; bigCannon.g.rotation.set(0, 0, 0); bigCannon.g.position.y = 0; bigCannon.t = 3;
  launcher.visible = false; launcherState = 0; flag.visible = false; outro.visible = false; unmeltWall(); if (youB) { youB.g.visible = false; youB.princeOn = false; }
  minZ = -28; bossBar(null); $('crowns').hidden = true; useBar(null); hint('');
}
LEVEL.reset = (cpd) => {
  clearWorld(); balletReset();
  placePlayer(0, 0, 32, 0, 0);
  armyKilled = 0; wave = 0; waveQ = []; breather = 0; breatherFn = null; reinfT = 12; volleyT = 2; presentT = 8; archT = 0; capT = 0; order = 'hold'; lineZ = 24;
  if (cpd) {
    bigCannon.wrecked = true; bigCannon.g.rotation.set(.3, .6, 1.25); bigCannon.g.position.y = .6;
    if (!P.has.cannon) { launcherState = 1; launcher.visible = true; launcher.position.set(bigCannon.x + 3, .9, bigCannon.z + 1.5); } else launcherState = 2;
    ratCannon.ours = true; ratCannon.cloth.material.color.setHex(0xb3122e);
    const n = Math.max(10, cpd.allies);
    if (cpd.stage === 'push') {
      ratCannon.ours = false; ratCannon.cloth.material.color.setHex(0x1a1a1e);
      placePlayer(-2, 0, 22, 0); order = 'hold'; lineZ = 16; placeArmy(n, false);
      startPush(true); toPlay('Back at the checkpoint', 'Take the rat cannon');
    } else if (cpd.stage === 'fort') {
      placePlayer(0, 0, FZ + 4, 0); order = 'fallback'; placeArmy(n, true); db.a = 1; db.target = 1;
      startFort(true); toPlay('Back at the checkpoint', 'Hold the toy fort against the counterattack');
    } else {
      placePlayer(4, 0, 30, 0); order = 'fallback'; placeArmy(n, true); flag.visible = true; lineZ = 30;
      [['musket', -6, 28], ['pep', 6, 28], ['gren', 0, 26]].forEach(([k, x, z]) => KIT.present(k, x, 0, z));
      playKingReveal();
    }
  } else {
    phase = 'intro';
    placeArmy(NSLOT, true);
    FIELD_PRESENTS.forEach(([k, x, z]) => KIT.present(k, x, 0, z));
    [100, 101].forEach(s => { const a = spawnAlly(0, 0, s, true); const an = allyAnchor(a); a.x = an.x; a.z = an.z; a.g.position.set(a.x, 0, a.z); });
    playIntro();
  }
  updHud();
};
LEVEL.endText = (won, why) => {
  const alive = allies.filter(a => !a.dying).length;
  if (won) score += alive * 200 + Math.round(P.hp) * 10;
  const mm = Math.floor(time / 60), ss = String(Math.floor(time % 60)).padStart(2, '0');
  if (!won && why === 'clara') return { title: 'Clara was carried off', text: `The rats dragged Clara into the wall after ${mm}:${ss}. Watch for the rats with sacks: they slip past the fight to get at her. Shoot the one carrying her and she'll run back.` };
  const tip = { sweep: 'The Rat King\'s wavy sword reaches far. Back off when he raises it.', charge: 'When he rears up, step sideways. He can\'t turn while he charges.', bomb: 'Move out of the red rings before the cheese bombs land.', bullet: 'Rat gunners glint red just before they fire. Keep cover between you and them.', ownblast: 'That blast was too close. Throw ornaments and fire the cannon farther out.', self: 'That blast was too close. Throw ornaments and fire the cannon farther out.', arrow: 'Archers on the book stacks can see a long way. Shoot them down, or keep moving.', cav: 'Rat cavalry hits hard. Sidestep the charge and shoot the rider.', bite: 'Don\'t let the rats surround you. Fall back towards your soldiers.' }[why] || 'Stay close to your soldiers and keep moving.';
  return won ? { title: 'The Rat King Falls!', text: `With Clara's slipper and your sabre, the Rat King fell in ${mm}:${ss}. You are a prince again, and the path into the snow forest is open. ${alive} soldiers are still standing.` }
    : { title: 'Fallen in battle', text: `You fell after ${mm}:${ss}. ${tip}` };
};
LEVEL.menuCam = t => { t *= .06; camera.position.set(Math.sin(t) * 18, 6 + Math.sin(t * 2) * 1, 20 + Math.cos(t) * 10); camera.lookAt(0, 3, -20); updateKing(1 / 60); };
LEVEL.cutWorld = dt => { sim(dt); if (phase === 'outro') outroTick(dt); };
LEVEL.debug = () => ({ rats, allies, king, siege: () => siege, ratCannon, bigCannon, launcher, db, startPush, startFort, captureCannon, armyBreaks, playKingReveal, kingDown, holdCleared, giveOrder, get phase() { return phase; }, get wave() { return wave; }, get order() { return order; }, get launcherState() { return launcherState; } });

let lastObj = '';
function updHudFrame() {
  const alive = allies.filter(a => !a.dying && !a.crew).length, left = Math.max(0, pool - armyKilled);
  let o = '';
  if (phase === 'hold') o = launcherState === 1 ? 'Grab the toy cannon launcher by the wrecked cannon' : breather > 0 ? 'The rats are regrouping' : wave === 0 ? 'Hold the line against the first attack' : 'Hold the line: cavalry and archers';
  else if (phase === 'push') o = launcherState === 1 ? 'Grab the toy cannon launcher, then take the rat cannon' : 'Take the rat cannon: stand by it with no rats near';
  else if (phase === 'fort') o = db.broken ? 'The gate is down! Hold the gap' : `Hold the toy fort. Gate ${db.hp} of 6`;
  else if (phase === 'break') o = 'The rat army breaks!';
  else if (phase === 'king') o = king.heads.some(h => h.alive && !h.crowned) ? 'Bring down the Rat King: each sixth of his health knocks off a head' : 'One more piece: strike the crowned head!';
  else if (phase === 'won') o = 'Victory!';
  const ord = phase === 'fort' ? 'Orders: hold the fort' : ['hold', 'push', 'king'].includes(phase) ? `Orders: ${ORDERS[order]}` + (isTouch ? '' : '  (F advance, X hold, C rally)') : '';
  const key = o + alive + left + ord;
  if (key !== lastObj) { lastObj = key; setObjective(o); $('armyN').textContent = alive; $('armyI').style.width = alive / NSLOT * 100 + '%'; $('ratN').textContent = left; $('ratI').style.width = left / pool * 100 + '%'; $('ordT').textContent = ord; }
}

/* ---------- main loop ---------- */
LEVEL.update = (dt, moving) => {
  // the launcher pickup
  if (launcherState === 1) {
    launcher.rotation.y += dt * 1.5; launcher.position.y = .9 + Math.sin(time * 3) * .15;
    if (Math.hypot(P.x - launcher.position.x, P.z - launcher.position.z) < 2.2) {
      launcherState = 2; launcher.visible = false; KIT.add('cannon', 3);
      giveGun('cannon', true, `Slow, but one shot blows a whole pack apart. ${isTouch ? 'SWAP' : 'Press 5'} to pick it`);
    }
  }
  // taking the rat cannon: stand beside it with no rats around
  if (phase === 'push' && !ratCannon.ours) {
    const d = Math.hypot(P.x - ratCannon.x, P.z - ratCannon.z), foes = rats.some(e => !e.dying && !e.T.archer && Math.hypot(e.x - ratCannon.x, e.z - ratCannon.z) < 9);
    if (d < 4.6 && !foes) capT = Math.min(1, capT + dt / 3); else capT = Math.max(0, capT - dt / 8);
    useBar(d < 10 && (capT > 0 || d < 4.6) ? capT : null, foes ? 'Clear the rats away from the cannon' : 'Taking the rat cannon');
    if (capT >= 1) { useBar(null); captureCannon(); }
  } else if (phase === 'push' || phase === 'fort') useBar(null);
  // the drawbridge goes up once you're inside, or after a while
  if (phase === 'fort' && db.target === 0 && !db.broken && (P.z > FZ + 1.2 || phaseT > 22)) { db.target = 1; sfx.chain(); hint(P.z > FZ ? 'Up with the drawbridge!' : 'The drawbridge is going up. Jump the wall to get in', 2200); }
  // the line moves when ordered to advance
  if (order === 'advance') lineZ += clamp(advTarget() - lineZ, -2.6 * dt, 2.6 * dt);
  // more presents keep turning up while the fort holds and in the king fight, so you never run dry for good
  if ((phase === 'king' || phase === 'fort' || phase === 'push') && (presentT -= dt) <= 0) {
    presentT = phase === 'fort' ? 9 : phase === 'push' ? 12 : 9;
    if (KIT.items.length < 4) { if (phase === 'push') giftAt(rnd(-20, 24), rnd(-6, 8)); else if (phase === 'fort') giftAt(rnd(-24, 24), FZ + rnd(2.5, 6)); else giftAt(rnd(-26, 26), rnd(-44, -12)); }
    if (P.hp < 50 && KIT.plums.length < 1 && Math.random() < .5) { const s = safeSpot(rnd(-20, 20), rnd(-30, -10)); dropPlum(s.x, s.z, 0); }
  }
  // reinforcements march out of the toy fort
  if ((battling() || phase === 'king') && (reinfT -= dt) <= 0) {
    reinfT = 12;
    for (let k = 0; k < 3; k++) { const s = slotFree(); if (s >= 0 && allies.filter(a => !a.dying && !a.crew).length < NSLOT) { spawnAlly(rnd(-8, 8), FZ + 6, s); if (k === 0 && time > 30) hint('Reinforcements march out of the toy fort', 1800); } }
  }
  balletUpdate(dt); if (state !== 'play') return;
  director(dt);
  bigCannonFire(dt);
  updHudFrame();
  sim(dt);
};
function sim(dt) {
  updateWreck(dt);
  updateFort(dt);
  updateTower(dt);
  updateArrows(dt);
  ratCannonTick(dt);
  while (booms.length) { const b = booms.shift(); battleBlast(b.x, 1, b.z, 3.4, 3, b.byPlayer, 3, 12, 0xffd040, false); }
  updateAllies(dt);
  updateRats(dt);
  updateKing(dt);
  updateBombs(dt); updateCherries(dt);
  updateBalls(dt);
  updateBullets(dt);
}
function updateAllies(dt) {
  const tt = performance.now() / 1000;
  let volley = false;
  if ((volleyT -= dt) <= 0) { volleyT = rnd(2.8, 3.4); volley = true; }
  volleyShots = 0;
  const kingOn = king.state === 'fight';
  for (let i = allies.length - 1; i >= 0; i--) {
    const a = allies[i];
    if (a.dying) {
      a.dying -= dt; const age = 3.2 - a.dying, u = Math.min(1, age / .4);
      if (a.fling) { a.x += a.fling.x * dt * Math.max(0, 1 - age); a.z += a.fling.z * dt * Math.max(0, 1 - age); }
      a.g.rotation.x = -Math.PI / 2 * u * u; a.g.position.set(a.x, Math.max(0, Math.sin(u * Math.PI) * .3) + u * .2, a.z);
      if (a.dying < .8) a.mat.opacity = Math.max(0, a.dying / .8);
      if (a.dying <= 0) { scene.remove(a.g); allies.splice(i, 1); }
      continue;
    }
    if (a.cheer) {
      a.ph += dt * 6; a.g.position.set(a.x, Math.abs(Math.sin(a.ph + a.slot)) * .5, a.z);
      a.armG.rotation.x = lerp(a.armG.rotation.x, -2.6, dt * 6); a.legL.rotation.x = a.legR.rotation.x = 0;
      let dr = Math.PI - a.face; if (phase === 'outro' && oT > 6.5) dr = Math.atan2(sleigh.position.x - a.x, sleigh.position.z - a.z) - a.face; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); a.face += dr * Math.min(1, dt * 3); a.g.rotation.y = a.face;
      continue;
    }
    if ((a.rt -= dt) <= 0) {
      a.rt = rnd(.3, .5); a.tgt = null; let bd = 28;
      for (const e of rats) { if (e.dying || e.T.snatch) continue; const d = Math.hypot(e.x - a.x, e.z - a.z); if (d < bd) { bd = d; a.tgt = e; } } // snatchers slip past them: stopping those is up to you
      if (kingOn && (!a.tgt || bd > 14)) { const d = Math.hypot(king.x - a.x, king.z - a.z); if (d < 30) a.tgt = king; }
    }
    if (a.tgt && a.tgt !== king && (a.tgt.dying || !rats.includes(a.tgt))) a.tgt = null;
    let an = allyAnchor(a); const rt = allyRoute(a, an.x, an.z); if (rt) an = rt;
    const adx = an.x - a.x, adz = an.z - a.z, ad = Math.hypot(adx, adz), loose = order === 'fallback' || order === 'rally' || rt ? 1.5 : 7;
    let sp = 0, mvx = 0, mvz = 0, aim = false, faceTo = Math.PI;
    if (a.tgt) {
      const t = a.tgt, dx = t.x - a.x, dz = t.z - a.z, d = Math.hypot(dx, dz) || .01;
      faceTo = Math.atan2(dx, dz); aim = true;
      if (t !== king && d < 1.9 + t.r) { if ((a.bay -= dt) <= 0) { a.bay = .9; damage(t, 1, new THREE.Vector3(t.x, .6, t.z), false); a.lunge = .25; } }
      else if (ad > loose) { sp = order === 'fallback' ? 4.6 : 3.6; mvx = adx / ad; mvz = adz / ad; }
      if (volley && d < 28) a.fireT = (a.slot % 14) * .035 + rnd(0, .15);
    } else if (ad > .5) { sp = order === 'fallback' ? 4.6 : 3.4; mvx = adx / ad; mvz = adz / ad; faceTo = Math.atan2(mvx, mvz); }
    if (a.fireT > 0 && (a.fireT -= dt) <= 0) { a.fireT = 0; allyShoot(a); a.kick = .2; }
    for (const o of allies) { if (o === a || o.dying) continue; const ox = a.x - o.x, oz = a.z - o.z, d = Math.hypot(ox, oz); if (d < .9 && d > .001) { mvx += ox / d * (.9 - d) * 2; mvz += oz / d * (.9 - d) * 2; sp = Math.max(sp, 1.5); } }
    a.x += mvx * sp * dt; a.z += mvz * sp * dt;
    pushOut(a, .45, 0, true); a.x = clamp(a.x, -EX, EX); a.z = clamp(a.z, EZMIN, EZMAX);
    let dr = faceTo - a.face; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); a.face += dr * Math.min(1, dt * 8); a.g.rotation.y = a.face;
    a.ph += dt * sp * 2.4;
    a.legL.rotation.x = sp > 0 ? Math.sin(a.ph) * .6 : 0; a.legR.rotation.x = -a.legL.rotation.x;
    const armT = aim ? (a.lunge > 0 ? .2 : -.05) : -1.3;
    a.armG.rotation.x = lerp(a.armG.rotation.x, armT - (a.kick || 0), Math.min(1, dt * 8));
    a.kick = Math.max(0, (a.kick || 0) - dt * 2); if (a.lunge > 0) a.lunge -= dt;
    let hy = 0; if (a.hop > 0) { a.hop -= dt; hy = Math.sin((1 - a.hop / .6) * Math.PI) * .5; }
    const wz = Math.abs(a.z - FZ); if (wz < 1.3 && !(Math.abs(a.x) < 4 && (db.broken || db.a < .3)) && !fortSegs.some(sg => !sg.up && Math.abs(sg.x - a.x) < 2)) hy = Math.max(hy, (WALL_H + .1) * (1 - wz / 1.3) * 1.3);
    a.g.position.set(a.x, hy + (sp > 0 ? Math.abs(Math.sin(a.ph)) * .06 : 0), a.z);
    a.body.position.x = a.hitT > 0 ? Math.sin(tt * 60) * .05 : 0; if (a.hitT > 0) a.hitT -= dt;
  }
  if (volleyShots) sfx.volley(volleyShots, volOf(volleyX, volleyZ), panOf(volleyX, volleyZ));
}
function updArcher(e, dt) {
  if ((e.rt -= dt) <= 0) { e.rt = .7; e.tgt = pickTarget(e, 50); }
  if (e.tgt && e.tgt !== P && (e.tgt.dying || !allies.includes(e.tgt))) e.tgt = null;
  if (e.tgt) {
    let dr = Math.atan2(e.tgt.x - e.x, e.tgt.z - e.z) - e.face; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); e.face += dr * Math.min(1, dt * 6);
    if ((e.shootCd -= dt) <= 0 && battling()) { e.shootCd = rnd(2.6, 3.6); e.lunge = .3; shootArrow(e, e.tgt); }
  }
  if (e.lunge > 0) e.lunge -= dt;
  e.ph += dt * 2; e.g.position.set(e.x, e.y, e.z); e.g.rotation.y = e.face;
  e.body.position.y = Math.sin(e.ph) * .03; e.body.position.z = e.lunge > 0 ? -Math.sin(e.lunge / .3 * Math.PI) * .2 : 0;
  if (e.hitT > 0) { e.hitT -= dt; e.body.scale.setScalar(1 + e.hitT * 1.5); } else e.body.scale.setScalar(1);
}
function updateRats(dt) {
  for (let i = rats.length - 1; i >= 0; i--) {
    const e = rats[i], T = e.T, s = T.s, base = e.y || 0;
    if (e.dying) {
      e.dying -= dt;
      const age = 2.6 - e.dying, roll = Math.min(1, age / .45);
      e.vy -= 20 * dt; e.py += e.vy * dt; if (e.py < base) { e.py = base; e.vy = Math.abs(e.vy) > 2 ? -e.vy * .3 : 0; }
      e.g.position.set(e.x, e.py, e.z);
      critterFall(e.body, 1 - Math.pow(1 - roll, 3), e.rollDir * .25 * roll); e.body.scale.setScalar(1); // over onto its back (engine/bodies.js)
      e.feet.forEach((f, k) => { f.rotation.x = Math.sin(age * 22 + k * 1.7) * .5 * Math.max(0, 1 - age / 1.6); f.rotation.z = (k % 2 ? 1 : -1) * .5; });
      e.tail.rotation.y = Math.sin(age * 9) * .3 * Math.max(0, 1 - age / 1.2);
      if (e.dying < .8) { const op = Math.max(0, e.dying / .8); e.fm.opacity = op; e.fb.opacity = op; }
      if (e.dying <= 0) { scene.remove(e.g); rats.splice(i, 1); }
      continue;
    }
    if (T.archer) { updArcher(e, dt); continue; }
    if (e.spark) e.spark.material.opacity = .6 + Math.random() * .4;
    if (e.cherry && !e.cherry.visible && (e.reloadT -= dt) <= 0) { e.cherry.visible = true; e.throwT = 0; }
    let tx = e.x, tz = e.z, sp = 0, tgtD = 99, faceTo = e.face, shooting = false;
    if (e.mode === 'muster') {
      while (e.wp.length && Math.hypot(e.wp[0].x - e.x, e.wp[0].z - e.z) < 3) e.wp.shift();
      if (e.wp.length) { tx = e.wp[0].x; tz = e.wp[0].z; } else { tx = e.hx; tz = e.hz; }
      const d = Math.hypot(tx - e.x, tz - e.z);
      if (d > .5) { sp = T.sp * .85; faceTo = Math.atan2(tx - e.x, tz - e.z); } else { e.mode = 'hold'; }
    } else if (e.mode === 'hold') {
      faceTo = 0; sp = 0;
    } else if (e.mode === 'flee') {
      let k = 0; HOLES.forEach((h, j) => { if (Math.abs(h - e.x) < Math.abs(HOLES[k] - e.x)) k = j; });
      tx = e.z > -33 ? GAPS[k] : HOLES[k]; tz = e.z > -33 ? -37 : -56; sp = T.sp * 1.3 || 6; faceTo = Math.atan2(tx - e.x, tz - e.z);
      const r = fortRoute(e, tx, tz); if (r) { tx = r.x; tz = r.z; faceTo = Math.atan2(tx - e.x, tz - e.z); }
      e.flee += dt; if (e.flee > 6 || e.z < -51) { kill(e, true); e.dying = .8; continue; }
    } else {
      if ((e.rt -= dt) <= 0) { e.rt = rnd(.4, .6); e.tgt = pickTarget(e, e.post ? 15 : 70); }
      if (e.tgt && e.tgt !== P && (e.tgt.dying || !allies.includes(e.tgt))) e.tgt = null;
      while (e.wp.length && Math.hypot(e.wp[0].x - e.x, e.wp[0].z - e.z) < 3) e.wp.shift();
      let goal = null, bomb = false, ram = false;
      if (T.sapper && phase === 'fort' && e.z < FZ) { goal = wallTarget(e); bomb = !!goal; }
      if (T.siege && !db.broken && db.a > .6) { goal = { x: 0, z: 27 }; ram = true; }
      if (T.snatch && !e.wp.length) { goal = snatchGoal(e); e.tgt = null; }
      if (e.wp.length) { tx = e.wp[0].x; tz = e.wp[0].z; }
      else if (goal) { tx = goal.x; tz = goal.z; }
      else if (e.tgt) { tx = e.tgt.x; tz = e.tgt.z; }
      else if (e.post) { tx = e.post.x; tz = e.post.z; }
      else { tx = e.x * .9; tz = lineZ; }
      if (e.tgt) tgtD = Math.hypot(e.tgt.x - e.x, e.tgt.z - e.z);
      const route = e.wp.length || bomb || ram ? null : fortRoute(e, tx, tz);
      if (route) { tx = route.x; tz = route.z; }
      const direct = !e.wp.length && !route;
      const meleeR = e.r + .55 + .4, gd = Math.hypot(tx - e.x, tz - e.z);
      if (e.passT > 0) { e.passT -= dt; sp = T.sp; tx = e.x + e.pdx * 10; tz = e.z + e.pdz * 10; faceTo = Math.atan2(e.pdx, e.pdz); }
      else if (bomb && !e.wp.length) { faceTo = Math.atan2(tx - e.x, tz - e.z); sp = gd < CHERRY.wall && sapperAim(e, tx, tz, goal, dt) ? 0 : gd < CHERRY.wall - 2 ? 0 : T.sp; } // lob it at the wall, then wait for the next
      else if (T.sapper && direct && e.tgt && tgtD < CHERRY.far) {
        faceTo = Math.atan2(e.tgt.x - e.x, e.tgt.z - e.z);
        if (tgtD < CHERRY.near) { sp = T.sp * .8; tx = e.x - (e.tgt.x - e.x); tz = e.z - (e.tgt.z - e.z); } // too close to throw: back off
        else sp = sapperAim(e, e.tgt.x, e.tgt.z, null, dt) || tgtD < CHERRY.far - 4 ? 0 : T.sp;
      }
      else if (ram && !e.wp.length) {
        if (gd < .9) { sp = 0; faceTo = 0; e.ramT += dt; e.body.position.z = -Math.min(1, e.ramT / 2.2) * .35; if (e.ramT > 2.4) { e.ramT = 0; e.lunge = .3; hitGate(1); } }
        else { sp = T.sp; faceTo = Math.atan2(tx - e.x, tz - e.z); }
      }
      else if (T.gun && direct && e.tgt && tgtD < 13 && tgtD > 3.5) {
        shooting = true; sp = 0; faceTo = Math.atan2(e.tgt.x - e.x, e.tgt.z - e.z);
        if (T.shooter) shooterTick(e, dt, () => true, ee => gunFire(ee)); // aim (glint), then fire: engine/foes.js
        else if (e.glintT > 0) {
          e.glintT -= dt; e.glint.material.opacity = .5 + Math.sin(e.glintT * 40) * .5;
          if (e.glintT <= 0) {
            e.glint.material.opacity = 0; e.shootCd = rnd(2.2, 3.4);
            const sy = Math.sin(e.face), cy = Math.cos(e.face), mx = e.x + sy * 1.4 * s, mz = e.z + cy * 1.4 * s;
            if (Math.random() < .5) puff(mx, 1.2 * s, mz, 1, 1.8, .3);
            if (e.tgt === P) { if (state === 'play') ratShoot(e, P.x, P.y + 1.0, P.z); }
            else { muzzleFlash(mx, 1.2 * s, mz, 1.1, 0xff8040); const hit = Math.random() < .45; tracer(new THREE.Vector3(mx, 1.2 * s, mz), new THREE.Vector3(e.tgt.x + (hit ? 0 : rnd(-1.5, 1.5)), 1.3, e.tgt.z + (hit ? 0 : rnd(-1.5, 1.5))), 0xff6040); if (hit) hurtAlly(e.tgt, T.adm); if (Math.random() < .3) noise(.12, .12 * volOf(e.x, e.z), 2000, 0, panOf(e.x, e.z)); }
          }
        } else if ((e.shootCd -= dt) <= 0) e.glintT = .6;
      } else if (e.tgt && direct && !T.sapper && tgtD < meleeR + (T.cav ? .6 : 0)) {
        sp = 0; faceTo = Math.atan2(e.tgt.x - e.x, e.tgt.z - e.z);
        e.atk -= dt;
        if (e.atk <= 0) {
          e.atk = T === TYPES.brute || T.siege ? 1.3 : T.bite || .95; e.lunge = .3;
          if (e.tgt === P) { if (P.y < s * 1.3) { hurtPlayer(T.dmg, T.cav ? 'cav' : 'bite'); P.kx -= (e.x - P.x) / (tgtD || 1) * (T.cav ? 9 : 4); P.kz -= (e.z - P.z) / (tgtD || 1) * (T.cav ? 9 : 4); } }
          else { hurtAlly(e.tgt, T.adm); if (T.cav && e.tgt.dying) e.tgt.fling = { x: (e.tgt.x - e.x) * 3, z: (e.tgt.z - e.z) * 3 }; }
          if (T.cav) { const d = tgtD || 1; e.pdx = (e.tgt.x - e.x) / d; e.pdz = (e.tgt.z - e.z) / d; e.passT = 1.1; e.atk = .2; }
        }
      } else if (e.post && !e.tgt && gd < .8) { sp = 0; faceTo = 0; }
      else if (route && route.blocked && gd < 1) { sp = 0; faceTo = Math.atan2(tx - e.x, (e.tgt ? e.tgt.z : tz) - e.z); e.lunge = e.lunge > 0 ? e.lunge : (Math.random() < dt * 2 ? .3 : 0); }
      else { sp = T.sp; faceTo = Math.atan2(tx - e.x, tz - e.z); }
      if (e.glint && !shooting) { e.glintT = 0; e.glint.material.opacity = 0; }
    }
    let mx = 0, mz = 0;
    if (sp > 0) { const dx = tx - e.x, dz = tz - e.z, d = Math.hypot(dx, dz) || .01; mx = dx / d; mz = dz / d; }
    if (e.sideT > 0) { e.sideT -= dt; mx += -mz * e.side * 1.4; mz += mx * e.side * 1.4; }
    for (const o of rats) { if (o === e || o.dying || o.T.archer) continue; const ox = e.x - o.x, oz = e.z - o.z, rr = e.r + o.r; if (Math.abs(ox) > rr || Math.abs(oz) > rr) continue; const d = Math.hypot(ox, oz); if (d < rr && d > .001) { const k = T.siege ? .1 : o.T.siege ? .9 : .5; e.x += ox / d * (rr - d) * k; e.z += oz / d * (rr - d) * k; } }
    const ll = Math.hypot(mx, mz); if (ll > 1) { mx /= ll; mz /= ll; }
    const px = e.x, pz = e.z;
    e.x += mx * sp * dt; e.z += mz * sp * dt;
    if (e.kb) { e.x += e.kb.x * dt * (T.cav ? .5 : 1); e.z += e.kb.z * dt * (T.cav ? .5 : 1); if ((e.kb.t -= dt) <= 0) e.kb = null; }
    // keep off the player and the soldiers
    { const ox = e.x - P.x, oz = e.z - P.z, d = Math.hypot(ox, oz), rr = e.r + P.r; if (d < rr && d > .001 && state === 'play') { e.x = P.x + ox / d * rr; e.z = P.z + oz / d * rr; } }
    if (!T.siege) for (const a of allies) { if (a.dying) continue; const ox = e.x - a.x, oz = e.z - a.z, rr = e.r + .4; if (Math.abs(ox) > rr || Math.abs(oz) > rr) continue; const d = Math.hypot(ox, oz); if (d < rr && d > .001) { e.x = a.x + ox / d * rr; e.z = a.z + oz / d * rr; } }
    if (king.state === 'fight') { const ox = e.x - king.x, oz = e.z - king.z, d = Math.hypot(ox, oz), rr = e.r + 1.6; if (d < rr && d > .001) { e.x = king.x + ox / d * rr; e.z = king.z + oz / d * rr; } }
    pushOut(e, e.r);
    e.x = clamp(e.x, -EX, EX); e.z = clamp(e.z, -55, EZMAX);
    const moved = Math.hypot(e.x - px, e.z - pz);
    if (sp > 0 && moved < sp * dt * .3) { if ((e.stuck += dt) > .35) { e.side = Math.random() < .5 ? -1 : 1; e.sideT = .9; e.stuck = 0; } } else e.stuck = 0;
    e.g.position.set(e.x, 0, e.z);
    let dr = faceTo - e.face; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); e.face += dr * Math.min(1, dt * (T.siege ? 3 : 10)); e.g.rotation.y = e.face;
    e.ph += dt * Math.max(sp, 1.2) * 2.4;
    e.body.position.y = sp > 0 ? Math.abs(Math.sin(e.ph)) * .14 : Math.sin(e.ph * .5) * .03;
    e.body.rotation.z = sp > 0 ? Math.sin(e.ph) * .1 : 0;
    if (e.lunge > 0) { e.body.position.z = Math.sin(e.lunge / .3 * Math.PI) * (T.siege ? .9 : .5); e.lunge -= dt; } else if (!(T.siege && e.ramT > 0)) e.body.position.z = 0;
    if (e.hitT > 0) { e.hitT -= dt; e.body.scale.setScalar(1 + e.hitT * (T.siege ? .3 : 1.5)); } else e.body.scale.setScalar(1);
    e.feet.forEach((f, k) => f.rotation.x = sp > 0 ? Math.sin(e.ph + k * Math.PI) * .6 : 0);
    e.tail.rotation.y = Math.sin(e.ph * .7) * .3;
    if (state === 'play' && e.tgt === P && tgtD < 12 && e.mode === 'charge') threat(e.x, e.z, 1 - tgtD / 12);
  }
}
LEVEL.always = (dt) => {
  for (const f of flashes) if (f.s.visible) { f.life -= dt; f.s.material.opacity = Math.max(0, f.life / .08); if (f.life <= 0) f.s.visible = false; }
  for (const s of rings) if (s.m.visible) { s.t += dt; const u = s.t / .4; s.m.scale.setScalar(.5 + u * s.r); s.m.material.opacity = .7 * (1 - u); if (u >= 1) s.m.visible = false; }
  if (boomT > 0) { boomT -= dt; boomL.intensity = Math.max(0, boomT / .25 * 4); }
  const tt = performance.now() / 1000;
  if (flag.visible) flag.cloth.rotation.y = Math.sin(tt * 3) * .25;
  ratCannon.cloth.rotation.y = Math.sin(tt * 2.6) * .2;
  crowd.update(dt, tt); updateSmoke(dt);
};
