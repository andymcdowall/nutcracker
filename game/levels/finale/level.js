/* Mission 8: The Rat King Returns. The forest clearing where the angels open the portal to the Land of Sweets (clearing.js),
   the portal to keep open, the cursed idols, the seven-headed Rat King, the angels smiting him, and Clara and the prince
   going through the portal while the army waves them off. Runs on the shared engine (engine/*.js); settings and text are in data.js. */

/* ---------- basics ---------- */
const HALF = 80, WALLH = 70;
const PX = -2, PZ = 50, PY = 4.6;      // the portal the angels are opening, at the north end of the clearing
const CX = 0, CZ = -12, WARDR = 7;     // the rat-magic circle in the snow


const NIGHT = new THREE.Color(0x0a0716), DAWN = new THREE.Color(0x8a7f90);


/* ---------- lights ---------- */
const hemi = new THREE.HemisphereLight(0x8a7aff, 0x2a1418, .62); scene.add(hemi);
const moon = new THREE.DirectionalLight(0xbcd0ff, .5); moon.position.set(80, 70, 10); scene.add(moon);
const fireL = new THREE.PointLight(0x5aff5a, 2.4, 110, 1.4); fireL.position.set(0, 7, -70); scene.add(fireL);
const treeL = new THREE.PointLight(0xffd27a, 1.6, 95, 1.4); treeL.position.set(-46, 14, -46); scene.add(treeL);
const circleL = new THREE.PointLight(0x66ff55, 3, 62, 1.5); circleL.position.set(CX, 6, CZ); scene.add(circleL);
const portalL = new THREE.PointLight(0xffc8ec, 2, 34, 1.5); portalL.position.set(PX, PY, PZ - 3); scene.add(portalL);

/* ---------- the forest clearing at the portal (clearing.js) ---------- */
const ROOM = forestClearing();
const obs = ROOM.obs, addObs = ROOM.addObs, spawnPts = ROOM.spawnPts, flames = ROOM.flames, flameMat = ROOM.flameMat, winMat = ROOM.winMat, sunPatch = ROOM.moonPatch, star = ROOM.star;

/* ---------- the portal home (keep it open: it is how help arrives) ---------- */
const portal = { g: new THREE.Group() };
{
  const g = portal.g; g.position.set(PX, PY, PZ); scene.add(g);
  portal.ringM = M(0xe8b84a, { metalness: .7, roughness: .3, emissive: 0x3a2a08 });
  mesh(new THREE.TorusGeometry(4.2, .45, 8, 36), portal.ringM, 0, 0, 0, g);
  const swirl = canvasTex(256, 256, (c) => {
    const gr = c.createRadialGradient(128, 128, 4, 128, 128, 128); gr.addColorStop(0, '#fff6e0'); gr.addColorStop(.4, '#ff9ad8'); gr.addColorStop(1, '#5a2a9a'); c.fillStyle = gr; c.fillRect(0, 0, 256, 256);
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 6; for (let k = 0; k < 5; k++) { c.beginPath(); for (let a = 0; a < 9; a += .1) { const r = a * 13; c.lineTo(128 + Math.cos(a + k * 1.26) * r, 128 + Math.sin(a + k * 1.26) * r); } c.stroke(); }
  });
  portal.mat = new THREE.MeshBasicMaterial({ map: swirl, transparent: true, opacity: .8, side: THREE.DoubleSide, depthWrite: false });
  portal.disc = mesh(new THREE.CircleGeometry(3.9, 32), portal.mat, 0, 0, 0, g);
  portal.glow = glowSprite(0xffb8e8, 13, .5); g.add(portal.glow);
  [-1, 1].forEach(s => mesh(new THREE.BoxGeometry(.9, .9, 1.4), M(0x3b2418), s * 4.2, -4.2, 0, g));
  portal.box = addObs(PX, PZ, 9.6, 1, 9.6, { noShot: true });
  portal.hp = LEVEL.portalHp;
}

/* ---------- the rat-magic circle ---------- */
const circleTex = canvasTex(512, 512, (g) => {
  g.translate(256, 256); g.strokeStyle = '#9dff7a'; g.fillStyle = '#9dff7a'; g.lineWidth = 8;
  [240, 200, 120].forEach(r => { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); });
  g.lineWidth = 6; g.beginPath(); for (let i = 0; i <= 7; i++) { const a = i * 2 * 6.283 / 7 - Math.PI / 2; g.lineTo(Math.cos(a) * 200, Math.sin(a) * 200); } g.stroke();
  g.font = '900 30px Georgia,serif'; g.textAlign = 'center';
  for (let i = 0; i < 18; i++) { g.save(); g.rotate(i / 18 * 6.283); g.fillText('ᚱᛟᛞᛖᚾᛏ'[i % 6], 0, -212); g.restore(); }
});
const circle = mesh(new THREE.PlaneGeometry(22, 22), new THREE.MeshBasicMaterial({ map: circleTex, transparent: true, opacity: .85, blending: THREE.AdditiveBlending, depthWrite: false }), CX, .08, CZ);
circle.rotation.x = -Math.PI / 2;
const wardMat = new THREE.MeshBasicMaterial({ color: 0x7dff6a, transparent: true, opacity: .13, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
const ward = mesh(new THREE.IcosahedronGeometry(WARDR, 2), wardMat, CX, 3.4, CZ);
const wardWire = mesh(new THREE.IcosahedronGeometry(WARDR * 1.01, 1), new THREE.MeshBasicMaterial({ color: 0x9dff7a, wireframe: true, transparent: true, opacity: .35 }), CX, 3.4, CZ);
// green motes drifting up through the room
const moteN = 220, moteGeo = new THREE.BufferGeometry(), motePos = new Float32Array(moteN * 3), moteV = [];
for (let i = 0; i < moteN; i++) { motePos[i * 3] = rnd(-70, 70); motePos[i * 3 + 1] = rnd(0, 40); motePos[i * 3 + 2] = rnd(-70, 70); moteV.push(rnd(.6, 2)); }
moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
const motes = new THREE.Points(moteGeo, new THREE.PointsMaterial({ color: 0x8aff6a, size: .35, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false }));
scene.add(motes);

/* ---------- rats ---------- */
const TYPES = {
  rat:    gruntType({ pdmg: .8 }), // the melee grunt (tuning/foes.js)
  runner: minerType({ pdmg: 1.1 }), // the miner (tuning/foes.js); here it goes for the portal and chews it
  gunner: shooterType({ pdmg: 1 }), // the musket mouse (tuning/foes.js); here it never bites
  captain: captainType({ pdmg: 1 }), // its captain: some musket mice once two idols are broken
  brute:  bruteType({ pdmg: 3 }) // the brute rat (tuning/foes.js)
};
const furMats = {}, pinkM = M(0xc98a98), eyeM = B(0xff3030, { fog: false }), toothM = M(0xf3ead6), xM = B(0xf4f4f4), tongueM = M(0xff6f8c, { roughness: .5 }), shakoM = M(0x1d2a5a), collarM = M(0x5a1a2a), spikeM = M(0xc8ccd6, { metalness: .7, roughness: .3 }), goldM = M(0xe8b84a, { metalness: .6, roughness: .35 }), hexEyeM = B(0x9dff6a, { fog: false });
const G = {
  body: new THREE.IcosahedronGeometry(.6, 0), ratBody: new THREE.IcosahedronGeometry(.6, 1), head: new THREE.ConeGeometry(.34, .95, 6), ear: new THREE.CylinderGeometry(.19, .19, .05, 7),
  eye: new THREE.SphereGeometry(.08, 5, 4), nose: new THREE.SphereGeometry(.08, 5, 4), tail: new THREE.CylinderGeometry(.02, .05, 1.7, 4),
  foot: new THREE.SphereGeometry(.12, 5, 4), leg: new THREE.CylinderGeometry(.05, .05, .28, 4), tooth: new THREE.BoxGeometry(.05, .09, .03),
  xbar: new THREE.BoxGeometry(.2, .035, .03), tongue: new THREE.BoxGeometry(.12, .03, .34), crown: new THREE.CylinderGeometry(.24, .2, .22, 6, 1, true)
};
G.head.rotateX(Math.PI / 2);
function ratHead(parent, x, y, z, fur, eyeMat, crown) {
  const head = new THREE.Group(); head.position.set(x, y, z); parent.add(head);
  mesh(G.head, fur, 0, 0, .32, head); mesh(G.nose, pinkM, 0, 0, .8, head);
  [-1, 1].forEach(s => mesh(G.tooth, toothM, s * .03, -.12, .64, head));
  const eyes = [], xs = [];
  [-1, 1].forEach(s => {
    const e = mesh(G.ear, fur, s * .23, .3, .02, head); e.rotation.x = Math.PI / 2;
    const ei = mesh(G.ear, pinkM, s * .23, .3, .055, head); ei.rotation.x = Math.PI / 2; ei.scale.set(.62, 1, .62);
    eyes.push(mesh(G.eye, eyeMat, s * .14, .12, .4, head));
    const xx = new THREE.Group(); xx.position.set(s * .15, .13, .45); head.add(xx); xx.visible = false;
    mesh(G.xbar, xM, 0, 0, 0, xx).rotation.z = .785; mesh(G.xbar, xM, 0, 0, 0, xx).rotation.z = -.785; xx.rotation.y = s * .35; xs.push(xx);
  });
  const tongue = mesh(G.tongue, tongueM, .08, -.14, .76, head); tongue.visible = false;
  if (crown) { mesh(G.crown, goldM, 0, .3, .05, head); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; mesh(new THREE.ConeGeometry(.05, .14, 4), goldM, Math.cos(a) * .22, .47, .05 + Math.sin(a) * .22, head); } }
  return { head, eyes, xs, tongue };
}
function buildRat(type) {
  if (isShared(TYPES[type])) return buildShared(TYPES[type], { eyeM }); // engine/bodies.js
  const T = TYPES[type], fur = furMats[type] || (furMats[type] = M(T.col));
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  mesh(G.ratBody, fur, 0, .62, -.08, body).scale.set(.92, .8, 1.5); // one rounded body, hips and all, so the rump never reads as a pack
  const tail = mesh(G.tail, pinkM, 0, .45, -1.5, body); tail.rotation.x = -1.35;
  const feet = [[-.32, .4], [.32, .4], [-.32, -.42], [.32, -.42]].map(([x, z]) => { const f = new THREE.Group(); f.position.set(x, .26, z); body.add(f); mesh(G.leg, fur, 0, -.05, 0, f); mesh(G.foot, pinkM, 0, -.17, 0, f); return f; });
  const h = ratHead(body, 0, .86, .72, fur, eyeM, false);
  if (type === 'gunner') { mesh(new THREE.CylinderGeometry(.2, .22, .34, 6), shakoM, 0, 1.25, .62, body); mesh(new THREE.BoxGeometry(.06, .06, .8), M(0x5a3418), .38, .78, .55, body); }
  if (type === 'brute') { const c = mesh(new THREE.TorusGeometry(.36, .07, 5, 12), collarM, 0, .9, .45, body); c.rotation.x = 1.1; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; const sp = mesh(new THREE.ConeGeometry(.05, .16, 4), spikeM, Math.cos(a) * .4, .9 + Math.sin(a) * .18, .45 + Math.sin(a) * .3, body); sp.lookAt(sp.position.x * 3, sp.position.y * 1.2, 2); sp.rotateX(Math.PI / 2); } }
  if (type === 'runner') mesh(new THREE.ConeGeometry(.12, .3, 4), B(0x9dff6a), 0, 1.2, .1, body); // a little hex flame: it goes for the portal
  g.scale.setScalar(T.s);
  return { g, body, head: h.head, feet, tail, eyes: h.eyes, xs: h.xs, tongue: h.tongue };
}

/* ---------- the Rat King, raised again ---------- */
function buildKing() { // the shared seven-headed king (engine/king.js), in this mission's colours, with his green aura
  const K = kingModel({ heads: 7, scale: .235, fur: 0x3b3444, cape: 0x3a0a4a, capeGlow: 0x12001a, eye: hexEyeM });
  const aura = glowSprite(0x66ff55, 4.2, .45); aura.position.set(0, 1.1, 0); K.g.add(aura);
  const ring = mesh(new THREE.TorusGeometry(1.5, .04, 4, 32), B(0x9dff6a, { transparent: true, opacity: .8 }), 0, .1, 0, K.g); ring.rotation.x = Math.PI / 2;
  return { g: K.g, body: K.body, heads: K.heads, aura, ring, sw: K.sword, K };
}

/* ---------- cursed cheese idols ---------- */
const idols = [];
const beamGeo = new THREE.CylinderGeometry(.12, .12, 1, 6, 1, true); beamGeo.translate(0, .5, 0);
const UP = new THREE.Vector3(0, 1, 0);
function setBeam(m, a, b) { const d = new THREE.Vector3().subVectors(b, a); m.position.copy(a); m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(UP, d.normalize()); }
function buildIdol(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  mesh(new THREE.BoxGeometry(2.6, 2.2, 2.6), M(0x2a2633), 0, 1.1, 0, g);
  mesh(new THREE.BoxGeometry(3, .3, 3), M(0x3a3444), 0, 2.2, 0, g);
  const cheeseM = M(0xd8e04a, { emissive: 0x2a4a08 });
  const cheese = mesh(new THREE.CylinderGeometry(1.2, 1.2, 1.5, 3), cheeseM, 0, 3.1, 0, g); cheese.rotation.y = .3;
  const holesM = B(0x6a7a1a);
  [[.3, 3.3, .5], [-.4, 2.9, .3], [.1, 3.6, -.4]].forEach(p => mesh(new THREE.SphereGeometry(.18, 5, 4), holesM, ...p, g));
  const flame = mesh(new THREE.ConeGeometry(.45, 1.3, 5), B(0x8aff5a), 0, 4.5, 0, g);
  const glow = glowSprite(0x66ff55, 5, .6); glow.position.set(0, 4.3, 0); g.add(glow);
  const beam = mesh(beamGeo, new THREE.MeshBasicMaterial({ color: 0x8aff5a, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false }));
  setBeam(beam, new THREE.Vector3(x, 4.4, z), new THREE.Vector3(CX, 7, CZ));
  addObs(x, z, 2.6, 2.6, 2.2);
  const d = { x, z, hp: 24, max: 24, g, cheese, cheeseM, flame, glow, beam, spawnT: rnd(8, 12), hitT: 0 };
  idols.push(d); return d;
}
[[-38, -4], [32, -30], [30, 42]].forEach(([x, z]) => buildIdol(x, z));

/* ---------- angels and the nutcracker (cutscenes) ---------- */
const featherShape = new THREE.Shape();
featherShape.moveTo(0, 0); featherShape.bezierCurveTo(.6, .3, 1.6, 1.6, 2.2, 2.6); featherShape.bezierCurveTo(1.6, 2.2, 1.1, 1.1, .9, 1.0); featherShape.bezierCurveTo(1.2, .7, 1.4, .4, 1.6, .2); featherShape.bezierCurveTo(1, .2, .4, -.1, 0, 0);
const wingGeo = new THREE.ShapeGeometry(featherShape);
function buildAngel() {
  const g = new THREE.Group();
  const robe = M(0xfdf8ee, { emissive: 0x5a5040, flatShading: true }), skin = M(0xf2d2b6), gold = B(0xffe27a);
  mesh(new THREE.ConeGeometry(.95, 2.8, 8), robe, 0, 1.4, 0, g);
  mesh(new THREE.CylinderGeometry(.4, .55, .7, 8), robe, 0, 2.75, 0, g);
  mesh(new THREE.SphereGeometry(.34, 10, 8), skin, 0, 3.35, 0, g);
  mesh(new THREE.SphereGeometry(.37, 10, 8, 0, 6.283, 0, 1.6), M(0xf4cf6a), 0, 3.42, -.05, g);
  const halo = mesh(new THREE.TorusGeometry(.42, .06, 6, 20), gold, 0, 3.9, 0, g); halo.rotation.x = Math.PI / 2;
  const arms = [-1, 1].map(s => { const a = new THREE.Group(); a.position.set(s * .45, 2.9, 0); g.add(a); mesh(new THREE.CylinderGeometry(.11, .14, 1.1, 6), robe, 0, .5, 0, a); mesh(new THREE.SphereGeometry(.12, 6, 5), skin, 0, 1.08, 0, a); a.rotation.z = -s * .4; return a; });
  const wingM = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x6a6050, side: THREE.DoubleSide, flatShading: true });
  const wings = [-1, 1].map(s => { const w = new THREE.Mesh(wingGeo, wingM); w.position.set(s * .2, 2.4, -.35); w.scale.set(s * 1.1, 1.1, 1.1); g.add(w); return w; });
  const glow = glowSprite(0xfff0b8, 9, .55); glow.position.y = 2.4; g.add(glow);
  g.scale.setScalar(2.1); g.visible = false; scene.add(g);
  return { g, arms, wings, glow };
}
const angels = [buildAngel(), buildAngel(), buildAngel()];
const smiteBeams = angels.map(() => { const m = mesh(new THREE.CylinderGeometry(.35, 1.1, 1, 10, 1, true).translate(0, .5, 0), new THREE.MeshBasicMaterial({ color: 0xfff3b0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); m.visible = false; return m; });
const ashM = M(0x6e6a72, { roughness: 1 });
const ashPile = mesh(new THREE.ConeGeometry(3.2, 1.8, 9), ashM, 0, .9, 0); ashPile.visible = false;
// you, the prince now (levels/shared/cast.js), and Clara at your size, for the send-off through the portal
const nutcracker = castNutcracker(); nutcracker.prince(true); nutcracker.g.visible = false; scene.add(nutcracker.g);
const claraF = castClara(); claraF.g.scale.setScalar(.62 * 2.05 / 62); claraF.g.visible = false; scene.add(claraF.g);
const army = [];
for (let k = 0; k < 12; k++) { const f = castSoldier(k % 4 === 3 ? 0x1f6a4a : 0x1d3a8a); f.g.visible = false; scene.add(f.g); army.push(f); }
function lineUp() { // two ranks of toy soldiers either side of the path to the portal
  army.forEach((f, k) => { const s = k % 2 ? 1 : -1, r = Math.floor(k / 2); f.g.position.set(PX + s * 5.5, 0, PZ - 6 - r * 3.4); f.g.rotation.y = -s * Math.PI / 2; f.g.visible = true; pose(f, { armL: 0, armR: 0, elbowR: 0 }); });
}

/* ---------- audio ---------- */
function swellTone(f, d, v = .05, delay = 0, type = 'sine') { // slow swell, for the angels
  if (!ac || muted) return; const t = ac.currentTime + delay;
  const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + d * .35); g.gain.linearRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(master); o.start(t); o.stop(t + d + .05);
}
Object.assign(sfx, {
  ting() { tone(2600, .25, 'sine', .08, 1800); tone(3300, .2, 'sine', .04, null, .03); },
  slam() { noise(.5, .6, 500); tone(60, .5, 'sine', .55, 28); },
  hex() { tone(300, .4, 'triangle', .1, 900); tone(450, .4, 'sine', .06, 1350, .05); },
  shatter() { noise(1.0, .5, 7000, 0, null, 'highpass'); [1800, 2400, 3000, 2100].forEach((f, i) => tone(f, .6, 'triangle', .06, f * .5, i * .05)); },
  chime() { [1568, 1976, 2349, 2637, 3136].forEach((f, i) => tone(f, .9, 'sine', .05, null, i * .09)); },
  choir() { [261.6, 329.6, 392, 523.3, 659.3].forEach((f, i) => { swellTone(f, 5, .045, i * .12); swellTone(f * 1.005, 5, .03, i * .12, 'triangle'); }); },
  smite() { noise(1.6, .6, 9000, 0, null, 'highpass'); tone(1046, 1.5, 'sine', .14); tone(1568, 1.5, 'sine', .1, null, .1); tone(70, 1.2, 'sine', .5, 30); },
  crumble() { noise(3, .35, 500); noise(2.5, .15, 2500, .4); },
  bell(d = 0) { tone(523, 2.4, 'sine', .14, null, d); tone(1046, 1.8, 'sine', .05, null, d); }
});

/* ---------- the fight's state ---------- */
let phase = 'idols', spawnT = 0, trickleT = 0, king = null, broken = 0, gnawT = 0, gnawWarnT = 0, introSeen = false;

/* ---------- collision: the room's boxes (LEVEL.world is set below), plus round things to keep out of ---------- */
function pushCyl(e, cx, cz, R) { const dx = e.x - cx, dz = e.z - cz, d = Math.hypot(dx, dz); if (d < R && d > 1e-4) { e.x = cx + dx / d * R; e.z = cz + dz / d * R; return true; } return false; }

/* ---------- what can be hit (LEVEL.targets is below) ---------- */
const rats = [], shots = [], orbs = [], waves = [];
let wardHintT = 0;
function wardHint() { if (time > wardHintT) { wardHintT = time + 6; hint('His ward turns your shots. Smash the three cheese idols first.'); } }
const GIFT_SPOTS = [[-6, 30], [12, 10], [-22, -8], [24, -2], [-44, 24], [44, 26], [8, -26], [-26, -22], [50, -30], [-58, -6], [-14, 58], [24, 58]];

/* ---------- damage ---------- */
function damage(e, n, at) {
  if (e.dying) return;
  e.hp -= n; e.hitT = .12; burst(at, 0x6a1a22, 5, 4, .7);
  if (e.hp <= 0) kill(e);
}
// death: pop up, flip onto its back, feet in the air, X eyes, tongue out, then fade
function kill(e, quiet) {
  if (e.dying) return;
  if (e.T.shooter) shooterStop(e);
  e.dying = 2.6; e.vy = 5.5 + Math.random() * 1.5; e.py = 0; e.rollDir = Math.random() < .5 ? -1 : 1;
  if (!quiet) { score += e.T.pts; kills++; sfx.squeak(); }
  e.eyes.forEach(m => m.visible = false); e.xs.forEach(x => x.visible = true); e.tongue.visible = true;
  e.g.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; } });
  burst(new THREE.Vector3(e.x, .6 * e.T.s, e.z), 0xe8eef8, 8, 4, .8);
  if (!quiet) { KIT.drop(e); if (e.type === 'brute') KIT.drop(e); if (Math.random() < .1) dropPlum(e.x, e.z); }
  updHud();
}
function hurtIdol(d, n, at) {
  if (d.hp <= 0) return;
  d.hp -= n; d.hitT = .15; burst(at, 0xd8e04a, 5, 4, .7);
  if (d.hp <= 0) {
    d.hp = 0; broken++; score += 1000;
    d.cheese.visible = d.flame.visible = d.glow.visible = d.beam.visible = false;
    burst(new THREE.Vector3(d.x, 3.2, d.z), 0xd8e04a, 22, 8, 1.4); burst(new THREE.Vector3(d.x, 3.2, d.z), 0x8aff5a, 14, 6, 1); sfx.shatter();
    for (let k = 0; k < 5; k++) { const ch = mesh(new THREE.BoxGeometry(rnd(.3, .6), rnd(.2, .4), rnd(.3, .6)), d.cheeseM, d.x + rnd(-1.6, 1.6), 2.45, d.z + rnd(-1.6, 1.6)); ch.rotation.set(rnd(0, 3), rnd(0, 3), 0); }
    if (broken < 3) banner(`Idol smashed (${broken} of 3)`, broken === 2 ? 'One more and his ward breaks' : 'The ward flickers'); else wardBreak();
    updHud();
  }
}
function hurtPortal(n) {
  if (state !== 'play') return;
  portal.hp = Math.max(0, portal.hp - n); gnawT = 4;
  $('ptL').classList.add('hurt');
  if (time > gnawWarnT) { gnawWarnT = time + 7; banner('Rats at the portal!', 'Don\'t let them chew it shut', 2); tone(880, .15, 'square', .08); tone(660, .2, 'square', .08, null, .15); }
  updPortal(); if (portal.hp <= 0) endGame(false, 'portal');
}

/* ---------- rat spawning and behaviour ---------- */
function spawnRat(type, at, goPortal) {
  const T = TYPES[type], pr = buildRat(type); scene.add(pr.g);
  let sp = at;
  if (!sp) { const cand = spawnPts.slice().sort(() => Math.random() - .5); sp = cand.find(s => Math.hypot(s.x - P.x, s.z - P.z) > 22) || cand[0]; }
  const e = Object.assign(pr, { type, T, x: sp.x + rnd(-1, 1), z: sp.z + rnd(-1, 1), hp: T.hp, r: .55 * T.s, atk: .6, shoot: rnd(1.5, 3), goal: goPortal ? 'portal' : 'player', ph: Math.random() * 6, lunge: 0, hitT: 0, stuck: 0, side: 0, sideT: 0, dying: 0, vy: 0, py: 0, kb: null, gnaw: .6 });
  e.g.position.set(e.x, 0, e.z); rats.push(e);
  return e;
}
const living = () => rats.reduce((n, e) => n + (e.dying ? 0 : 1), 0);
const nutGeo = new THREE.IcosahedronGeometry(.28, 0), nutM = M(0x7a4a22), cheeseGeo = new THREE.CylinderGeometry(.55, .55, .4, 3), cheeseShotM = M(0xf2c230, { emissive: 0x3a3a08 });
function enemyShot(fx, fy, fz, spread, kind) {
  const from = new THREE.Vector3(fx, fy, fz), d = new THREE.Vector3(P.x, P.y + 1, P.z).sub(from).normalize(); d.applyAxisAngle(UP, spread);
  const big = kind === 'cheese', m = mesh(big ? cheeseGeo : nutGeo, big ? cheeseShotM : nutM, fx, fy, fz);
  shots.push({ m, v: d.multiplyScalar(big ? 16 : 14), life: 5, dmg: big ? 8 : 5, r: big ? .6 : .3 });
}
const orbGeo = new THREE.IcosahedronGeometry(.45, 1), orbM = new THREE.MeshBasicMaterial({ color: 0x9dff6a });
function launchOrb(x, y, z) {
  const m = mesh(orbGeo, orbM, x, y, z); const gl = glowSprite(0x66ff55, 2.6, .8); m.add(gl);
  orbs.push({ m, v: new THREE.Vector3(rnd(-3, 3), 6, rnd(-3, 3)), life: 7 }); sfx.hex();
}
function popOrb(o) { const i = orbs.indexOf(o); if (i < 0) return; burst(o.m.position.clone(), 0x9dff6a, 10, 4, .7); sfx.ting(); scene.remove(o.m); orbs.splice(i, 1); score += 50; }
function shockwave(x, z) {
  const m = mesh(new THREE.CylinderGeometry(1, 1, 1.1, 48, 1, true), new THREE.MeshBasicMaterial({ color: 0x9dff6a, transparent: true, opacity: .75, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }), x, .55, z);
  waves.push({ m, x, z, r: 2, hit: false });
}
function updateRats(dt) {
  for (let i = rats.length - 1; i >= 0; i--) {
    const e = rats[i], T = e.T, s = T.s;
    if (e.dying) {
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
      if (e.dying <= 0) { scene.remove(e.g); rats.splice(i, 1); }
      continue;
    }
    if (state !== 'play') continue;
    const pdx = P.x - e.x, pdz = P.z - e.z, pd = Math.hypot(pdx, pdz) || .001;
    let tx = P.x, tz = P.z, atPortal = false;
    if (e.goal === 'portal' && (pd > 4 || T.dmg <= 0)) { tx = clamp(e.x, portal.box.x0, portal.box.x1); tz = clamp(e.z, portal.box.z0, portal.box.z1); atPortal = true; }
    const dx = tx - e.x, dz = tz - e.z, dist = Math.hypot(dx, dz) || .001;
    const ux = dx / dist, uz = dz / dist; let mx = ux, mz = uz, sp = T.spd;
    if (T.shooter && !atPortal) { if (pd < 9) { mx = -ux; mz = -uz; } else if (pd < 20) { const sd = e.ph % 12 > 6 ? 1 : -1; mx = -uz * sd; mz = ux * sd; sp *= .6; } }
    if (e.sideT > 0) { e.sideT -= dt; mx += -uz * e.side * 1.4; mz += ux * e.side * 1.4; }
    for (const o of rats) { if (o === e || o.dying) continue; const ox = e.x - o.x, oz = e.z - o.z, d = Math.hypot(ox, oz), rr = e.r + o.r; if (d < rr && d > .001) { mx += ox / d * (rr - d) * 1.5; mz += oz / d * (rr - d) * 1.5; } }
    const ll = Math.hypot(mx, mz) || 1; mx /= ll; mz /= ll;
    const meleeRange = e.r + P.r + .35, px = e.x, pz = e.z;
    const close = atPortal ? dist < e.r + .45 : (pd < meleeRange && !T.shooter);
    if (!close) { e.x += mx * sp * dt; e.z += mz * sp * dt; }
    if (e.kb) { e.x += e.kb.x * dt; e.z += e.kb.z * dt; if ((e.kb.t -= dt) <= 0) e.kb = null; }
    { const ox = e.x - P.x, oz = e.z - P.z, d = Math.hypot(ox, oz), rr = e.r + P.r; if (d < rr && d > .001 && P.y < s) { e.x = P.x + ox / d * rr; e.z = P.z + oz / d * rr; } }
    pushOut(e, e.r, 0);
    if (phase === 'idols') pushCyl(e, CX, CZ, WARDR + e.r); else if (king && !king.down) pushCyl(e, king.x, king.z, king.s * .7 + e.r);
    const moved = Math.hypot(e.x - px, e.z - pz);
    if (!close && moved < sp * dt * .3) { if ((e.stuck += dt) > .35) { e.side = Math.random() < .5 ? -1 : 1; e.sideT = 1.1; e.stuck = 0; } } else e.stuck = 0;
    e.g.position.set(e.x, 0, e.z);
    const face = Math.atan2(atPortal ? dx : pdx, atPortal ? dz : pdz); let dr = face - e.g.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); e.g.rotation.y += dr * Math.min(1, dt * 10);
    e.ph += dt * sp * 2.4;
    e.body.position.y = Math.abs(Math.sin(e.ph)) * .14; e.body.rotation.z = Math.sin(e.ph) * .1;
    e.body.position.z = e.lunge > 0 ? Math.sin(e.lunge / .3 * Math.PI) * .5 : 0;
    if (e.lunge > 0) e.lunge -= dt;
    if (e.hitT > 0) { e.hitT -= dt; e.body.scale.setScalar(1 + e.hitT * 1.5); } else e.body.scale.setScalar(1);
    e.feet.forEach((f, k) => f.rotation.x = Math.sin(e.ph + k * Math.PI / 2 + (k > 1 ? Math.PI : 0)) * .6);
    e.atk -= dt;
    if (atPortal) {
      if (dist < e.r + .6 && (e.gnaw -= dt) <= 0) { e.gnaw = 1.4; e.lunge = .3; hurtPortal(T.pdmg); burst(new THREE.Vector3(tx, 1, tz), 0xe8b84a, 4, 3, .5); if (state !== 'play') return; }
      threat(PX, PZ, 1);
    } else if (T.dmg > 0 && pd < meleeRange + .2 && P.y < s * 1.4 && e.atk <= 0 && !T.shooter) { e.atk = T.bite || .95; e.lunge = .3; hurtPlayer(T.dmg, 'bite-' + e.type); if (state !== 'play') return; }
    if (T.shooter) { if (atPortal) shooterStop(e); else shooterTick(e, dt, () => { if (pd > T.shot.range) return false; const o = { x: e.x, y: 1.2 * s, z: e.z }; v3.set(P.x - o.x, P.y + 1 - o.y, P.z - o.z); const L = v3.length(); v3.normalize(); return sceneHit(o, v3, L) >= L - .5; }, ee => shooterShot(ee)); } // the carbine (engine/foes.js)
    else if (T.ranged && !atPortal) {
      e.shoot -= dt;
      if (e.shoot <= 0 && pd < 50) {
        const o = { x: e.x, y: 1.2 * s, z: e.z }; v3.set(P.x - o.x, P.y + 1 - o.y, P.z - o.z); const L = v3.length(); v3.normalize();
        if (sceneHit(o, v3, L) >= L - .5) { enemyShot(o.x, o.y, o.z, rnd(-.09, .09), 'nut'); tone(500, .05, 'square', .05, 300); e.shoot = rnd(3, 4.6); } else e.shoot = .4;
      }
    }
  }
}
function updateShots(dt) {
  for (let i = shots.length - 1; i >= 0; i--) {
    const s = shots[i]; s.m.position.addScaledVector(s.v, dt); s.m.rotation.x += dt * 8; s.m.rotation.y += dt * 5; s.life -= dt;
    const p = s.m.position; let dead = s.life <= 0 || p.y < 0;
    if (!dead && Math.hypot(p.x - P.x, p.y - (P.y + .9), p.z - P.z) < s.r + .55) { hurtPlayer(s.dmg, s.r > .4 ? 'cheese' : 'nut'); dead = true; }
    if (!dead && solidAt(p)) dead = true;
    if (dead) { burst(p.clone(), s.r > .4 ? 0xf2c230 : 0x7a4a22, 6, 3, .8); scene.remove(s.m); shots.splice(i, 1); }
  }
  for (let i = orbs.length - 1; i >= 0; i--) {
    const o = orbs[i], p = o.m.position; o.life -= dt;
    const want = v3.set(P.x - p.x, P.y + 1.1 - p.y, P.z - p.z).normalize().multiplyScalar(9.5);
    o.v.lerp(want, Math.min(1, dt * 1.6)); p.addScaledVector(o.v, dt); o.m.rotation.y += dt * 4;
    if (Math.hypot(p.x - P.x, p.y - (P.y + 1), p.z - P.z) < 1.1) { hurtPlayer(9, 'orb'); burst(p.clone(), 0x9dff6a, 10, 4, .8); scene.remove(o.m); orbs.splice(i, 1); continue; }
    if (o.life <= 0 || solidAt(p)) { burst(p.clone(), 0x9dff6a, 6, 3, .6); scene.remove(o.m); orbs.splice(i, 1); }
  }
  for (let i = waves.length - 1; i >= 0; i--) {
    const w = waves[i]; w.r += 17 * dt; w.m.scale.set(w.r, 1, w.r); w.m.material.opacity = .75 * (1 - w.r / 62);
    const d = Math.hypot(P.x - w.x, P.z - w.z);
    if (!w.hit && Math.abs(d - w.r) < .8 && P.y < .5) { w.hit = true; hurtPlayer(14, 'wave'); P.vy = 5; P.ground = false; }
    for (const e of rats) if (!e.dying && Math.abs(Math.hypot(e.x - w.x, e.z - w.z) - w.r) < .8 && e.type !== 'brute') e.kb = { x: (e.x - w.x) / w.r * 8, z: (e.z - w.z) / w.r * 8, t: .2 };
    if (w.r > 62) { scene.remove(w.m); waves.splice(i, 1); }
  }
}

/* ---------- the Rat King ---------- */
const kLook = new THREE.Vector3(), kingFly = [];
function spawnKing(atCircle) {
  if (king) scene.remove(king.g);
  kingFly.forEach(f => scene.remove(f.g)); kingFly.length = 0; kingBarTicks(0);
  const parts_ = buildKing(); scene.add(parts_.g);
  king = Object.assign(parts_, { x: CX, z: CZ, y: 0, s: 3.2, hp: 160, max: 160, atk: 3, orb: 4, summon: 10, tele: 10, act: null, actT: 0, swipe: 1, ph: 0, hitT: 0, enraged: false, down: false, taunt: 4, r: 2.2, stuck: 0, side: 0, sideT: 0 });
  king.g.scale.setScalar(king.s); king.g.position.set(king.x, 0, king.z);
  updBoss();
  return king;
}
function updBoss() {
  if (!king) return;
  const warded = phase === 'idols';
  $('boss').classList.toggle('ward', warded);
  kingBarTicks(king.down || warded ? 0 : 6);
  bossBar(king.down ? null : warded ? 1 : Math.max(0, king.hp / king.max), 'The Rat King' + (warded ? ` · warded by ${3 - broken} cursed idol${3 - broken === 1 ? '' : 's'}` : king.enraged ? ' · furious' : ''));
}
function wardBreak() {
  phase = 'boss'; sfx.shatter(); sfx.roar(); whiteFlash(.5);
  burst(new THREE.Vector3(CX, 4, CZ), 0x9dff6a, 40, 12, 1.4);
  ward.visible = wardWire.visible = false;
  banner('The ward is broken!', 'Now bring down the Rat King', 3.2);
  SAVE.checkpoint({ portal: Math.max(portal.hp, LEVEL.portalHp * .6) }, false);
  king.atk = 2.5; king.summon = 9; king.orb = 5; trickleT = 6;
  dropPlum(CX + 12, CZ + 10); dropPlum(CX - 12, CZ + 10);
  hint('Checkpoint', 1500); updBoss();
}
function kingDown() {
  if (king.down) return;
  king.down = true; firing = false; ARMS.setAim(false); king.K.deadFace(king.K.crown); kingBarTicks(0);
  score += 5000 + Math.round(P.hp) * 20 + Math.round(portal.hp / LEVEL.portalHp * 100) * 20;
  rats.forEach(e => kill(e, true));
  [shots, orbs].forEach(a => { a.forEach(s => scene.remove(s.m)); a.length = 0; });
  bossBar(null);
  waves.forEach(w => scene.remove(w.m)); waves.length = 0;
  sfx.roar(); playEnding();
}
function hurtKing(n, at) {
  if (!king || king.down || phase !== 'boss') return;
  king.hp -= n; king.hitT = .12; if (at) burst(at, 0x9dff6a, 5, 4, .8);
  if (at) { let best = null, bd = 1e9; for (const h of king.heads) if (h.alive && !h.crowned) { const d = king.K.headAt(h, kLook).distanceTo(at); if (d < bd) { bd = d; best = h; } } if (best && bd < 2.5) king.K.mark(best, n); }
  for (const h of king.K.dropFor(Math.max(0, king.hp) / king.max)) kingHeadOff(h);
  if (!king.enraged && king.hp <= king.max / 2) { king.enraged = true; banner('The Rat King is furious!', 'He teleports now. Watch for green smoke.', 3); sfx.roar(); king.tele = 3; }
  updBoss();
  if (king.hp <= 0) { king.hp = 0; kingDown(); }
}
// one health bar in six pieces: an outer head falls as each piece empties, and the crowned head is the last
function kingHeadOff(h) {
  const g = king.K.dropHead(h, scene); if (!g) return;
  const p = g.position, dx = p.x - king.x, dz = p.z - king.z, dl = Math.hypot(dx, dz) || 1;
  kingFly.push({ g, vx: dx / dl * 4 + rnd(-1.5, 1.5), vy: 7, vz: dz / dl * 4 + rnd(-1.5, 1.5), sx: rnd(-6, 6), sz: rnd(-6, 6) });
  burst(p.clone(), 0x9dff6a, 16, 6, 1); burst(p.clone(), 0xe8b84a, 8, 5, .8);
  const left = king.heads.filter(x => x.alive && !x.crowned).length;
  score += 300; sfx.roar(); P.shake = Math.max(P.shake, .12); king.K.roar(.7);
  if (king.hp > 0) banner('Off with his head!', left === 1 ? 'One more, then only the crowned head is left' : left ? `${left} heads to go` : 'Only the crowned head is left!', 2.2);
}
function kingFace(dt, x, z) { const want = Math.atan2(x - king.x, z - king.z); let dr = want - king.g.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); king.g.rotation.y += dr * Math.min(1, dt * 4); }
function teleportKing() {
  burst(new THREE.Vector3(king.x, 3, king.z), 0x66ff55, 26, 8, 1.4); burst(new THREE.Vector3(king.x, 2, king.z), 0x1a3a1a, 16, 5, 1.6);
  for (let k = 0; k < 10; k++) {
    const a = rnd(0, 6.283), r = rnd(12, 32), t = { x: P.x + Math.cos(a) * r, z: P.z + Math.sin(a) * r };
    pushOut(t, king.s * .7, 0); if (Math.hypot(t.x - P.x, t.z - P.z) > 10 && Math.hypot(t.x - PX, t.z - PZ) > 9) { king.x = t.x; king.z = t.z; break; }
  }
  burst(new THREE.Vector3(king.x, 3, king.z), 0x66ff55, 26, 8, 1.4); sfx.hex();
}
function updateKing(dt) {
  if (!king) return;
  const k = king, t = performance.now() / 1000;
  k.ring.rotation.z += dt * 1.5; k.aura.material.opacity = .35 + Math.sin(t * 3) * .12;
  k.K.animate(dt, { look: kLook.set(P.x, P.y + 1.6, P.z), legs: true, mood: k.down ? 'dead' : null, track: k.act === 'slam' });
  for (const f of kingFly) if (f.g.position.y > .5 || f.vy > 0) { f.vy -= 20 * dt; f.g.position.x += f.vx * dt; f.g.position.y += f.vy * dt; f.g.position.z += f.vz * dt; f.g.rotation.x += f.sx * dt; f.g.rotation.z += f.sz * dt; if (f.g.position.y < .5) { f.g.position.y = .5; f.vy = 0; } }
  if (k.hitT > 0) { k.hitT -= dt; k.body.scale.setScalar(1 + k.hitT * .8); } else k.body.scale.setScalar(1);
  if (k.down || state !== 'play') return;
  const dx = P.x - k.x, dz = P.z - k.z, d = Math.hypot(dx, dz) || .01;
  if (phase === 'idols') {
    k.x = CX; k.z = CZ; k.body.position.y = Math.sin(t * 1.4) * .08; kingFace(dt, P.x, P.z);
    if ((k.taunt -= dt) <= 0) { k.taunt = rnd(6, 8); const o = { x: k.x, y: k.s * 1.5, z: k.z }; v3.set(P.x - o.x, P.y + 1 - o.y, P.z - o.z); const L = v3.length(); v3.normalize(); if (L < 70 && sceneHit(o, v3, L) >= L - .5) { [-.14, 0, .14].forEach(s => enemyShot(o.x, o.y, o.z, s, 'cheese')); k.K.cast(.5); tone(120, .3, 'sawtooth', .1, 70); } }
    k.g.position.set(k.x, 0, k.z);
    return;
  }
  // boss fight
  const spd = k.enraged ? 4.2 : 3.0;
  if (k.act === 'slam') {
    k.actT -= dt; const e = 1 - k.actT / .75;
    k.body.rotation.x = -Math.sin(Math.min(1, e) * Math.PI * .5) * .5; k.y = Math.sin(Math.min(1, e) * Math.PI) * 1.2;
    if (k.actT <= 0) { k.act = null; k.body.rotation.x = 0; k.y = 0; shockwave(k.x, k.z); sfx.slam(); P.shake = Math.max(P.shake, .3); burst(new THREE.Vector3(k.x, .3, k.z), 0x9dff6a, 20, 9, 1); if (k.enraged) setTimeout(() => { if (king && !king.down && state === 'play') shockwave(king.x, king.z); }, 550); }
  } else {
    const px = k.x, pz = k.z;
    let mx = dx / d, mz = dz / d;
    if (k.sideT > 0) { k.sideT -= dt; mx += -mz * k.side * 1.3; mz += mx * k.side * 1.3; const l = Math.hypot(mx, mz); mx /= l; mz /= l; }
    if (d > 6) { k.x += mx * spd * dt; k.z += mz * spd * dt; }
    pushOut(k, k.s * .7, 0);
    if (d > 6 && Math.hypot(k.x - px, k.z - pz) < spd * dt * .3) { if ((k.stuck += dt) > .5) { k.side = Math.random() < .5 ? -1 : 1; k.sideT = 1.4; k.stuck = 0; } } else k.stuck = 0;
    k.ph += dt * spd * 1.5; k.body.position.y = Math.abs(Math.sin(k.ph)) * .1; k.body.rotation.z = Math.sin(k.ph) * .06;
    kingFace(dt, P.x, P.z);
    k.atk -= dt;
    if (k.atk <= 0) {
      if (d < 18 && Math.random() < .5) { k.act = 'slam'; k.actT = .75; k.K.swing(.75); tone(70, .7, 'sawtooth', .12, 140); }
      else { const n = k.enraged ? 7 : 5, o = { x: k.x, y: k.s * 1.5, z: k.z }; for (let i = 0; i < n; i++) enemyShot(o.x, o.y, o.z, (i - (n - 1) / 2) * .13, 'cheese'); k.K.cast(.5); k.K.snap(); tone(120, .3, 'sawtooth', .12, 70); }
      k.atk = k.enraged ? rnd(1.7, 2.3) : rnd(2.4, 3.1);
    }
    if ((k.orb -= dt) <= 0) { k.orb = k.enraged ? 3.6 : 5.2; launchOrb(k.x, k.s * 1.7, k.z); k.K.cast(.6); }
    if ((k.summon -= dt) <= 0) { k.summon = k.enraged ? 9 : 12; ['rat', 'runner', 'gunner'].forEach((ty, i) => { const a = k.g.rotation.y + (i - 1) * 1.2; const e = spawnRat(ty, { x: k.x + Math.sin(a) * 4, z: k.z + Math.cos(a) * 4 }, ty === 'runner'); e.summoned = true; }); sfx.roar(); k.K.roar(.9); }
    if (k.enraged && (k.tele -= dt) <= 0) { k.tele = rnd(8, 11); teleportKing(); }
    k.swipe -= dt;
    if (d < k.s * .7 + 1.8 && P.y < k.s * 1.6 && k.swipe <= 0) { k.swipe = 1.4; hurtPlayer(18, 'swipe'); P.x += dx / d * 3; P.z += dz / d * 3; k.K.swing(.4); k.K.snap(); }
  }
  k.g.position.set(k.x, k.y, k.z);
}

/* ---------- who comes out of the holes ---------- */
function director(dt) {
  if (phase === 'idols') {
    spawnT -= dt; const alive = living(), cap = 7 + broken * 2;
    if (spawnT <= 0 && alive < cap) {
      spawnT = Math.max(1.15, 2.0 - time * .004 - broken * .2);
      const r = Math.random(); let type = r < .46 ? 'rat' : r < .7 ? 'runner' : r < .86 ? 'gunner' : 'brute';
      if (type === 'brute' && broken === 0) type = 'rat';
      if (type === 'gunner' && rats.filter(e => !e.dying && e.T.shooter).length >= 3) type = 'rat';
      if (type === 'gunner' && broken >= 2 && Math.random() < .35) type = 'captain';
      spawnRat(type, null, type === 'runner' || (type === 'rat' && Math.random() < .15));
    }
    for (const d of idols) if (d.hp > 0 && (d.spawnT -= dt) <= 0) { d.spawnT = rnd(11, 15); if (alive < cap + 2) spawnRat('rat', { x: d.x + rnd(-3, 3), z: d.z + rnd(-3, 3) }, false); }
  } else if (king && !king.down) {
    if ((trickleT -= dt) <= 0 && living() < 6) { trickleT = king.enraged ? 3.4 : 4.6; spawnRat(Math.random() < .55 ? 'runner' : 'rat', null, true); }
  }
}

/* ---------- dawn (the ending lights) ---------- */
const DAWN_FROM = { hemi: hemi.color.clone(), moon: moon.color.clone(), win: winMat.color.clone(), sun: sunPatch.material.color.clone(), fire: fireL.color.clone(), flame: flameMat.color.clone() };
const DAWN_TO = { hemi: new THREE.Color(0xfff0e0), moon: new THREE.Color(0xffd8b0), win: new THREE.Color(0xffd9a8), sun: new THREE.Color(0xffd090), fire: new THREE.Color(0xff7a2a), flame: new THREE.Color(0xff8a20) };
let dawnK = 0;
function setDawn(k) {
  dawnK = k;
  scene.background.copy(NIGHT).lerp(DAWN, k); scene.fog.color.copy(scene.background);
  hemi.color.copy(DAWN_FROM.hemi).lerp(DAWN_TO.hemi, k); hemi.intensity = lerp(.62, 1.15, k);
  moon.color.copy(DAWN_FROM.moon).lerp(DAWN_TO.moon, k); moon.intensity = lerp(.5, 1.1, k);
  winMat.color.copy(DAWN_FROM.win).lerp(DAWN_TO.win, k);
  sunPatch.material.color.copy(DAWN_FROM.sun).lerp(DAWN_TO.sun, k); sunPatch.material.opacity = lerp(.25, .6, k);
  fireL.color.copy(DAWN_FROM.fire).lerp(DAWN_TO.fire, k); flameMat.color.copy(DAWN_FROM.flame).lerp(DAWN_TO.flame, k);
  circleL.intensity = 3 * (1 - k); circle.material.opacity = .85 * (1 - k); motes.material.opacity = .8 * (1 - k);
}

/* ---------- cutscenes (in-engine; Space, Enter or the Skip button skips) ---------- */
const look3 = new THREE.Vector3();
function camAt(px, py, pz, lx, ly, lz) { camera.position.set(px, py, pz); look3.set(lx, ly, lz); camera.lookAt(look3); }
let cutRats = [];
function clearCutRats() { cutRats.forEach(r => scene.remove(r.g)); cutRats = []; }
function playIntro() {
  let roared = false;
  const shots = [
    { d: 3.4, text: 'The angels have opened the portal in the forest clearing. It will carry Clara to the Land of Sweets.', start() {
        clearCutRats();
        for (let i = 0; i < 7; i++) { const r = buildRat(i % 3 ? 'rat' : 'runner'); scene.add(r.g); cutRats.push(Object.assign(r, { a: i / 7 * 6.283 })); }
        king.g.position.y = -9; portalL.intensity = 4;
      },
      run(t) { const e = smooth(t); camAt(PX, lerp(PY, 2.6, e), lerp(PZ + 1.2, PZ - 13, e), PX, 2.4, PZ - 40); portalL.intensity = lerp(4, 2, t); } },
    { d: 4.6, text: 'But before she can cross, the last of the rats creep back. They dance around a ring of green fire.', run(t, dt) {
        const a = lerp(.5, 1.25, t); camAt(CX + Math.sin(a) * 26, 9 - t * 2, CZ + Math.cos(a) * 26, CX, 2, CZ);
        cutRats.forEach((r, i) => { r.a += dt * .9; const x = CX + Math.cos(r.a) * 9.5, z = CZ + Math.sin(r.a) * 9.5; r.g.position.set(x, Math.abs(Math.sin(r.a * 6 + i)) * .5, z); r.g.rotation.y = -r.a; r.feet.forEach((f, k) => f.rotation.x = Math.sin(r.a * 12 + k * 1.6) * .6); r.head.rotation.x = -.5 + Math.sin(r.a * 8) * .3; });
      } },
    { d: 5, text: 'With evil rat magic they have raised the Rat King from his ashes.', run(t, dt) {
        king.g.position.y = lerp(-9, 0, smooth(t / .7));
        if (Math.random() < .5) burst(new THREE.Vector3(CX + rnd(-4, 4), .3, CZ + rnd(-4, 4)), 0x9dff6a, 1, 4, .8, 1, -3);
        camAt(CX + 7, 1.4 + t * .8, CZ + 15, CX, 3.5 + t * 1.5, CZ);
        cutRats.forEach(r => { r.a += dt * .4; r.g.position.set(CX + Math.cos(r.a) * 9.5, 0, CZ + Math.sin(r.a) * 9.5); r.g.rotation.y = Math.atan2(CX - r.g.position.x, CZ - r.g.position.z); r.head.rotation.x = -.6; });
        if (t > .72 && !roared) { roared = true; sfx.roar(); whiteFlash(.25); }
      } },
    { d: 4.4, text: 'Three cursed cheese idols feed his magic ward. Smash all three to break it.', start() { clearCutRats(); },
      run(t) { camAt(lerp(-10, 10, t), lerp(42, 36, t), lerp(46, 30, t), 0, 0, -2); } },
    { d: 4, text: 'And keep the portal open. If the rats chew it shut, Clara can never reach the Land of Sweets.', run(t) { const e = smooth(t); camAt(lerp(PX + 10, PX + 3, e), lerp(6, 3.6, e), lerp(PZ - 18, PZ - 10, e), PX, PY - .5, PZ); } }
  ];
  CUT.play(shots, () => { clearCutRats(); king.g.position.y = 0; portalL.intensity = 2; banner('Keep the portal open', 'Smash the three cursed idols', 3.2); }, { onSkip: clearCutRats });
}
let kingMats = null;
const WHITE = new THREE.Color(0xfffbe8), ASH = new THREE.Color(0x6e6a72);
function playEnding() {
  const k = king, base = { x: k.x, z: k.z };
  const spots = angels.map((a, i) => { const an = i / 3 * 6.283 + .5; return new THREE.Vector3(base.x + Math.cos(an) * 9, 12, base.z + Math.sin(an) * 9); });
  const from = new THREE.Vector3(PX, PY, PZ);
  let smote = false, crumbled = false;
  const shots = [
    { d: 3.6, text: 'The Rat King falls to his knees. But rat magic is already stitching him back together.', start() { k.body.rotation.x = .45; k.g.position.y = -.6; },
      run(t) { const a = lerp(0, 1, t) + .6; camAt(base.x + Math.sin(a) * 16, 4, base.z + Math.cos(a) * 16, base.x, 3, base.z); if (Math.random() < .4) burst(new THREE.Vector3(base.x + rnd(-3, 3), rnd(1, 5), base.z + rnd(-3, 3)), 0x9dff6a, 1, 2, .8, 1, -4); k.aura.material.opacity = .5 + Math.sin(t * 30) * .2; } },
    { d: 4.4, text: 'Then the portal blazes white and gold, and the angels of the Sugar Plum kingdom come through.', start() { sfx.choir(); angels.forEach(a => { a.g.visible = true; a.g.position.copy(from); a.g.scale.setScalar(.2); }); },
      run(t) {
        portalL.intensity = 2 + Math.sin(t * Math.PI) * 10; portal.glow.scale.setScalar(13 + t * 10); portal.ringM.emissive.setHex(0xffe8a0);
        angels.forEach((a, i) => { const e = smooth((t - i * .12) / .8); a.g.position.lerpVectors(from, spots[i], e); a.g.scale.setScalar(lerp(.2, 2.1, e)); a.g.lookAt(base.x, a.g.position.y, base.z); a.wings.forEach((w, s) => w.rotation.y = (s ? -1 : 1) * (.3 + Math.sin(t * 14 + i) * .35)); });
        const mx = (PX + base.x) / 2, mz = (PZ + base.z) / 2; camAt(mx + 26, 9, mz + 4, lerp(PX, base.x, smooth(t)), lerp(PY, 8, t), lerp(PZ, base.z, smooth(t)));
      } },
    { d: 3.8, text: 'They lift their hands and smite him with holy light.', start() {
        kingMats = []; k.g.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); kingMats.push({ m: o.material, c: o.material.color.clone() }); } });
      },
      run(t) {
        angels.forEach((a, i) => { a.arms.forEach((ar, s) => ar.rotation.z = (s ? -1 : 1) * lerp(.4, 2.6, smooth(t * 3))); a.wings.forEach((w, s) => w.rotation.y = (s ? -1 : 1) * (.3 + Math.sin(t * 10 + i) * .2)); });
        if (t > .25) {
          if (!smote) { smote = true; sfx.smite(); whiteFlash(1); P.shake = .4; }
          smiteBeams.forEach((b, i) => { b.visible = true; b.material.opacity = .85 + Math.sin(t * 60 + i) * .15; setBeam(b, angels[i].g.position.clone().add(new THREE.Vector3(0, 6, 0)), new THREE.Vector3(base.x, 2.5, base.z)); });
          kingMats.forEach(km => km.m.color.copy(km.c).lerp(WHITE, smooth((t - .25) * 2))); k.aura.material.color.setHex(0xfff3b0);
          if (Math.random() < .8) burst(new THREE.Vector3(base.x + rnd(-2, 2), rnd(1, 6), base.z + rnd(-2, 2)), 0xfff3b0, 2, 6, .9);
        }
        camAt(base.x + 10, 1.2, base.z + 12, base.x, 7 + t * 2, base.z);
      } },
    { d: 4.8, text: 'The Rat King crumbles. Forever, this time. All that is left of him is a pile of ash.', start() { sfx.crumble(); ashPile.position.set(base.x, 0, base.z); ashPile.scale.set(.01, .01, .01); ashPile.visible = true; },
      run(t) {
        const e = smooth(t / .8);
        kingMats.forEach(km => km.m.color.copy(WHITE).lerp(ASH, Math.min(1, t * 3)));
        k.g.scale.set(k.s * (1 + e * .25), k.s * Math.max(.02, 1 - e), k.s * (1 + e * .25)); k.g.position.y = -.6 - e * .4;
        k.aura.material.opacity = .5 * (1 - e); k.ring.visible = t < .3;
        if (t > .75) k.g.visible = false;
        for (let n = 0; n < 3; n++) burst(new THREE.Vector3(base.x + rnd(-3, 3), rnd(.5, 1 + 6 * (1 - e)), base.z + rnd(-3, 3)), Math.random() < .5 ? 0x6e6a72 : 0x403c44, 1, 1.2, 1.1, 2.4, 3);
        ashPile.scale.setScalar(Math.max(.01, e));
        smiteBeams.forEach(b => b.material.opacity = Math.max(0, .9 - t * 1.4));
        camAt(base.x + Math.sin(t * .6 + 2) * 13, 5 - t * 1.5, base.z + Math.cos(t * .6 + 2) * 13, base.x, 1.5, base.z);
      } },
    { d: 4.4, text: 'The angels rise to the portal, and the last of the rats run for good.', start() { smiteBeams.forEach(b => b.visible = false); },
      run(t) {
        angels.forEach((a, i) => { const e = smooth((t - i * .08) / .85); const p = spots[i].clone(); p.y += 8 * Math.min(1, e * 2); a.g.position.lerpVectors(p, from, smooth(e * 1.2 - .2)); a.g.scale.setScalar(lerp(2.1, .2, e)); a.wings.forEach((w, s) => w.rotation.y = (s ? -1 : 1) * (.3 + Math.sin(t * 16 + i) * .4)); if (e >= 1) a.g.visible = false; });
        portalL.intensity = lerp(6, 2, t); setDawn(t * .55); portal.ringM.emissive.setHex(0x3a2a08);
        camAt(base.x + 8, lerp(3, 10, t), base.z + 10, lerp(base.x, PX, t * .6), lerp(1, 5, t), lerp(base.z, PZ, t * .6));
      } },
    { d: 5, text: 'The angels throw the portal wide. The way to the Land of Sweets stands open.', start() {
        lineUp(); sfx.choir(); angels.forEach((a, i) => { a.g.visible = true; a.g.scale.setScalar(2.1); a.g.position.set(PX + (i - 1) * 7, PY + 6 + (i === 1 ? 3 : 0), PZ + 2); a.g.rotation.y = Math.PI; });
        nutcracker.g.visible = claraF.g.visible = true; nutcracker.g.position.set(PX - .9, 0, PZ - 26); claraF.g.position.set(PX + .9, 0, PZ - 26); nutcracker.g.rotation.y = claraF.g.rotation.y = 0;
      },
      run(t) {
        setDawn(.55 + t * .1); portalL.intensity = 4 + Math.sin(t * Math.PI) * 6; portal.glow.scale.setScalar(13 + t * 12); portal.ringM.emissive.setHex(0xffe8a0);
        angels.forEach((a, i) => { a.arms.forEach((ar, s) => ar.rotation.z = (s ? -1 : 1) * lerp(.4, 2.4, smooth(t * 2))); a.wings.forEach((w, s) => w.rotation.y = (s ? -1 : 1) * (.3 + Math.sin(t * 9 + i) * .3)); });
        army.forEach((f, k) => pose(f, { armL: -Math.min(2.8, t * 6) * (k % 3 === 0 ? 1 : .2) }));
        const e = smooth(t); camAt(lerp(PX + 5, PX + 3, e), lerp(2.6, 4.2, e), lerp(PZ - 33, PZ - 36, e), PX, lerp(2, 4.5, e), PZ);
      } },
    { d: 6.4, text: 'Clara and the prince walk through together, and the whole army waves them off.', start() { [392, 494, 587, 784].forEach((f, i) => tone(f, 1.2, 'triangle', .06, null, i * .3)); },
      run(t, dt) {
        const walk = smooth(Math.min(1, t / .85)), z = lerp(PZ - 26, PZ - .5, walk), sw = Math.sin(t * 24) * .5 * (t < .85 ? 1 : 0);
        nutcracker.g.position.z = claraF.g.position.z = z;
        pose(nutcracker, { legL: sw, legR: -sw, armR: [-.2, 0, -.25], armL: -sw * .5 }); pose(claraF, { legL: -sw, legR: sw, armL: [-.2, 0, .3], armR: sw * .5 });
        const fade = Math.max(0, (t - .78) / .22); nutcracker.g.scale.setScalar(2.4 / 128 * (1 - fade * .9)); claraF.g.scale.setScalar(.62 * 2.05 / 62 * (1 - fade * .9));
        if (t > .97) nutcracker.g.visible = claraF.g.visible = false;
        army.forEach((f, k) => { const w = Math.sin(t * 14 + k) * .35; pose(f, { armL: [-2.7, 0, w * (k % 2 ? 1 : -1)] }); });
        setDawn(.65 + t * .1); portal.glow.scale.setScalar(25 + Math.sin(t * 9) * 2);
        camAt(PX - 3.4, lerp(2.6, 3.6, t), z - 7.5 + t * 2, PX, lerp(1.8, 3.4, t), z + 8);
      } },
    { d: 4.2, text: 'The portal glows on in the snow. Next stop, the Land of Sweets.', start() { whiteFlash(.6); [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 1.6, 'triangle', .09, null, i * .2)); },
      run(t) { const e = smooth(t); camAt(lerp(PX, PX + 4, e), lerp(5, 16, e), lerp(PZ - 20, PZ - 40, e), PX, PY, PZ); portal.glow.scale.setScalar(25 + t * 15); } }
  ];
  NUTM.use('pasdedeux'); NUTM.swell = .9;
  CUT.play(shots, finishEnding, { unlock: true });
}
function finishEnding() {
  setDawn(.75); if (king) king.g.visible = false; ashPile.visible = true; if (king) ashPile.position.set(king.x, 0, king.z); ashPile.scale.setScalar(1);
  angels.forEach(a => a.g.visible = false); smiteBeams.forEach(b => b.visible = false); nutcracker.g.visible = claraF.g.visible = false; portalL.intensity = 4;
  NUTM.swell = 0;
  endGame(true);
}

/* ---------- game flow ---------- */
/* ---------- the mission's hooks into the engine ---------- */
const ROOMW = boxRoom(HALF, WALLH, obs);
const pushOut = (e, r, feet) => ROOMW.collide(e, r, feet), sceneHit = ROOMW.hit;
const solidAt = p => Math.abs(p.x) > HALF - .3 || Math.abs(p.z) > HALF - .3 || p.y <= 0 || obs.some(o => !o.noShot && p.x > o.x0 && p.x < o.x1 && p.z > o.z0 && p.z < o.z1 && p.y < o.h);
LEVEL.world = {
  collide(e, r, feet) {
    const hit = ROOMW.collide(e, r, feet);
    if (phase === 'idols') pushCyl(e, CX, CZ, WARDR + r); else if (king && !king.down && feet < king.s * 1.6) pushCyl(e, king.x, king.z, king.s * .7 + r);
    return hit;
  },
  ground: ROOMW.ground, hit: ROOMW.hit
};
const GIFT_KINDS = ['musket', 'popgun', 'pep', 'cannon', 'pistol', 'gren', 'trap', 'musket', 'pep', 'popgun', 'cannon', 'trap'];
LEVEL.kit.placed = () => GIFT_SPOTS.map(([x, z], i) => [GIFT_KINDS[i], x, 0, z]);
LEVEL.kit.spots = () => GIFT_SPOTS.map(([x, z]) => ({ x, y: 0, z }));
LEVEL.targets = () => {
  const out = foeTargets(rats, { cy: e => .7 * e.T.s, rk: .85, hit: (e, n, at, info) => damage(e, n, at, info) });
  for (const d of idols) if (d.hp > 0) out.push({ x: d.x, y: 3.2, z: d.z, r: 1.6, feet: 0, noTrap: true, hit: (n, at, info) => hurtIdol(d, n, at) });
  for (const o of orbs) out.push({ x: o.m.position.x, y: o.m.position.y, z: o.m.position.z, r: .75, noTrap: true, noBlast: true, hit: () => popOrb(o) });
  if (king && !king.down) {
    if (phase === 'idols') out.push({ x: CX, y: 3.4, z: CZ, r: WARDR, feet: 0, noAssist: true, noTrap: true, hit: (n, at, info) => { if (info && info.kind !== 'blast') burst(at, 0x9dff6a, 5, 3, .6); wardHint(); return 'ting'; } });
    else out.push({ x: king.x, y: king.s * 1.05 + king.y, z: king.z, r: king.s * .9, feet: king.y, pri: 1, hit: (n, at, info) => { hurtKing(info && info.kind === 'trap' ? 8 : n, at); if (info && info.kind === 'trap') hint('Snap! The Rat King stepped on a trap.'); } });
  }
  return out;
};
LEVEL.reset = (cpd) => {
  rats.forEach(e => scene.remove(e.g)); rats.length = 0;
  [shots, orbs].forEach(a => { a.forEach(s => scene.remove(s.m)); a.length = 0; });
  waves.forEach(w => scene.remove(w.m)); waves.length = 0;
  clearCutRats();
  angels.forEach(a => a.g.visible = false); smiteBeams.forEach(b => b.visible = false); ashPile.visible = false; nutcracker.g.visible = claraF.g.visible = false; army.forEach(f => f.g.visible = false);
  portal.ringM.emissive.setHex(0x3a2a08); portal.glow.scale.setScalar(13); portalL.intensity = 2;
  setDawn(0); NUTM.use('battlescene'); NUTM.swell = 0;
  placePlayer(PX, 0, PZ - 3, 0);
  spawnT = 3; trickleT = 5; broken = 0; gnawT = 0; gnawWarnT = 0; portal.hp = LEVEL.portalHp; phase = 'idols';
  idols.forEach(d => { d.hp = d.max; d.cheese.visible = d.flame.visible = d.glow.visible = d.beam.visible = true; d.spawnT = rnd(8, 12); });
  ward.visible = wardWire.visible = true;
  spawnKing();
  if (cpd) {
    idols.forEach(d => { d.hp = 0; d.cheese.visible = d.flame.visible = d.glow.visible = d.beam.visible = false; });
    broken = 3; phase = 'boss'; ward.visible = wardWire.visible = false;
    placePlayer(CX, 0, CZ + 22, 0);
    portal.hp = cpd.portal; KIT.S.gren = Math.max(KIT.S.gren, 3); KIT.S.traps = Math.max(KIT.S.traps, 2);
    king.atk = 3; king.summon = 9; king.orb = 5; updBoss();
    dropPlum(CX + 12, CZ + 10); dropPlum(CX - 12, CZ + 10);
    banner('Back at the checkpoint', 'The ward is down. Bring down the Rat King', 3.2);
  } else if (!introSeen) { introSeen = true; playIntro(); }
  else banner('Keep the portal open', 'Smash the three cursed idols', 3.2);
  updBoss(); updPortal();
};
LEVEL.endText = (won, why) => {
  const mm = Math.floor(time / 60), ss = String(Math.floor(time % 60)).padStart(2, '0');
  if (won) return { title: 'The Rat King Is Ash!', text: `The angels smote the Rat King to ash, and Clara and the prince went through the portal to the Land of Sweets. You finished in ${mm}:${ss}.`, quiet: true };
  if (why === 'portal') return { title: 'The Portal Closed', text: `The rats chewed through the portal after ${mm}:${ss}, and it winked shut for good.` };
  return { title: 'Overrun', text: `The rats carried you off after ${mm}:${ss}.` };
};
LEVEL.update = dt => {
  director(dt);
  updateKing(dt);
  updateRats(dt); if (state !== 'play') return;
  updateShots(dt); if (state !== 'play') return;
  if (gnawT > 0) { gnawT -= dt; if (gnawT <= 0) $('ptL').classList.remove('hurt'); }
  else if (portal.hp < LEVEL.portalHp) { portal.hp = Math.min(LEVEL.portalHp, portal.hp + dt * .8); updPortal(); }
};
LEVEL.cutWorld = dt => { updateKing(dt); updateRats(dt); };
LEVEL.menuCam = t => { t *= .08; camera.position.set(Math.sin(t) * 22, 6 + Math.sin(t * 2) * 1.5, 30 + Math.cos(t) * 6); camera.lookAt(CX, 3, CZ); };
LEVEL.debug = () => ({ rats, idols, orbs, portal, GIFT_SPOTS, wardBreak, kingDown, hurtKing, get king() { return king; }, get phase() { return phase; }, get broken() { return broken; } });
function updPortal() { $('ptI').style.width = portal.hp / LEVEL.portalHp * 100 + '%'; }

LEVEL.always = dt => {
  const tt = performance.now() / 1000;
  fireL.intensity = 2.2 + Math.sin(tt * 13) * .25 + Math.sin(tt * 7.3) * .3;
  flames.forEach((f, i) => { f.scale.y = 1 + Math.sin(tt * 9 + i * 1.7) * .25; f.scale.x = f.scale.z = 1 + Math.sin(tt * 6 + i) * .1; });
  star.rotation.y = tt * .6; ROOM.snowTick(dt);
  circle.rotation.z = tt * .25; ward.rotation.y = tt * .2; wardWire.rotation.y = -tt * .15; wardMat.opacity = .11 + Math.sin(tt * 2.6) * .04;
  portal.disc.rotation.z = -tt * 1.2; portal.glow.material.opacity = .45 + Math.sin(tt * 2) * .1;
  circleL.intensity = (2.6 + Math.sin(tt * 4) * .5) * (1 - dawnK);
  for (const d of idols) { if (d.hp <= 0) continue; d.flame.scale.y = 1 + Math.sin(tt * 10 + d.x) * .25; d.beam.material.opacity = .4 + Math.sin(tt * 6 + d.z) * .15; if (d.hitT > 0) { d.hitT -= dt; d.cheeseM.emissive.setHex(0xffffff); } else d.cheeseM.emissive.setHex(0x2a4a08); }
  const arr = moteGeo.attributes.position.array;
  for (let i = 0; i < moteN; i++) { const j = i * 3; arr[j + 1] += moteV[i] * dt; arr[j] += Math.sin(tt + i) * .2 * dt; if (arr[j + 1] > 45) { arr[j + 1] = 0; arr[j] = rnd(-70, 70); arr[j + 2] = rnd(-70, 70); } }
  moteGeo.attributes.position.needsUpdate = true;
};
