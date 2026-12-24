/* Mission 3, Inside the Clock: the clockwork, the jams, the falling weights, the mice and the Tinker Rat.
   Runs on the shared engine (engine/*.js, with engine/solids.js); settings and text are in data.js. */

/* ---------- basics ---------- */
const GRAV = 24;
// the case is 28 wide and 18 deep. From the top: the dial loft (floor 93), the chime gallery (floor 80, pit 74),
// the works on the seat board (56), then the long trunk down to the base (0)
const XW = 14, ZW = 9, SEAT = 56, F2 = 80, PIT = 74, F1 = 93, ROOF = 106;
let seed = 20261224; const prng = () => (seed = seed * 16807 % 2147483647) / 2147483647;


// a near plane of 0.1 and a far plane just past the fog keep the depth buffer fine enough that touching surfaces don't flicker

// for flat things laid on a wall or floor: always drawn in front of the surface they sit on
const decal = m => Object.assign(m, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });

/* ---------- solids: boxes and upright cylinders you can stand on ---------- */
// move a box solid (and its mesh) so riders on it are carried along

/* ---------- materials ---------- */
const woodC = canvasEl(256, 512, (g, w, h) => { // dark walnut boards for the inside of the case
  g.fillStyle = '#3b2415'; g.fillRect(0, 0, w, h);
  for (let b = 0; b < 4; b++) {
    const x0 = b * 64; g.fillStyle = ['#3e2716', '#36200f', '#432a18', '#392312'][b]; g.fillRect(x0 + 2, 0, 60, h);
    for (let i = 0; i < 14; i++) {
      g.strokeStyle = Math.random() < .5 ? 'rgba(20,10,4,.45)' : 'rgba(110,70,40,.25)'; g.lineWidth = rnd(1, 2.5); g.beginPath();
      let x = x0 + rnd(6, 58); g.moveTo(x, 0);
      for (let y = 0; y <= h; y += 32) { x += rnd(-2.5, 2.5); g.lineTo(clamp(x, x0 + 3, x0 + 61), y); }
      g.stroke();
    }
    if (Math.random() < .7) { g.fillStyle = 'rgba(20,10,4,.5)'; g.beginPath(); g.ellipse(x0 + rnd(16, 48), rnd(60, 450), 6, 12, 0, 0, 6.3); g.fill(); }
    g.fillStyle = '#140904'; g.fillRect(x0, 0, 2, h);
  }
});
const plankC = canvasEl(512, 256, (g, w, h) => { // rough boards for the floors
  g.fillStyle = '#5a3a20'; g.fillRect(0, 0, w, h);
  for (let r = 0; r < 4; r++) {
    g.fillStyle = ['#5e3d22', '#54351c', '#634126', '#58391f'][r]; g.fillRect(0, r * 64 + 2, w, 60);
    for (let i = 0; i < 9; i++) { g.strokeStyle = 'rgba(30,16,6,.35)'; g.lineWidth = 1.5; g.beginPath(); let y = r * 64 + rnd(8, 58); g.moveTo(0, y); for (let x = 0; x <= w; x += 32) { y += rnd(-1.5, 1.5); g.lineTo(x, clamp(y, r * 64 + 4, r * 64 + 62)); } g.stroke(); }
    g.fillStyle = '#1e1006'; g.fillRect(0, r * 64, w, 2);
    g.fillStyle = '#2a1608'; [rnd(20, 200), rnd(300, 490)].forEach(x => { g.beginPath(); g.arc(x, r * 64 + 32, 3, 0, 6.3); g.fill(); });
  }
});
const wallMat = (w, h) => new THREE.MeshStandardMaterial({ map: texOf(woodC, [w / 6, h / 12]), roughness: .9 });
const plankMat = (w, d) => new THREE.MeshStandardMaterial({ map: texOf(plankC, [w / 10, d / 5]), roughness: .9 });
const brass = M(0xc9a040, { metalness: .65, roughness: .38 }), darkBrass = M(0x8a6a2a, { metalness: .55, roughness: .5 }), steel = M(0x2b2f3a, { metalness: .6, roughness: .35 });
const goldM = M(0xe8b84a, { metalness: .6, roughness: .35 }), woodM = M(0x6a4424), darkWood = M(0x2e1b0e), crateM = M(0x7a5230);
// every crate is a hiding place: crouch beside one and the mice can hardly see you (engine/stealth.js); a crate you stand on doesn't hide you
const crateHide = m => { const p = m.geometry.parameters; if (!p || p.height < .8) return; STEALTH.hide(m.position.x, m.position.z, Math.max(p.width, p.depth) / 2 + 1.1, m.position.y - p.height / 2, p.height - .3).name = 'beside the crates'; };

/* ---------- the case ---------- */
const carryL = new THREE.PointLight(0xffc890, .55, 18, 1.6); scene.add(carryL); // a soft light you carry through the dark case
scene.add(new THREE.HemisphereLight(0x6a5a4a, 0x1a0e08, .55));
const moon = new THREE.DirectionalLight(0x9db4ff, .32); moon.position.set(4, 40, -40); moon.target.position.set(0, 30, 6); scene.add(moon, moon.target);
box(-XW - 1, -XW, -2, ROOF + 1, -ZW - 1, ZW + 1); box(XW, XW + 1, -2, ROOF + 1, -ZW - 1, ZW + 1);
box(-XW - 1, XW + 1, -2, ROOF + 1, -ZW - 1, -ZW); box(-XW - 1, XW + 1, -2, ROOF + 1, ZW, ZW + 1);
box(-XW - 1, XW + 1, ROOF, ROOF + 1, -ZW - 1, ZW + 1); box(-XW - 1, XW + 1, -2, 0, -ZW - 1, ZW + 1);
{
  const H = ROOF + 1;
  [[-XW, Math.PI / 2], [XW, -Math.PI / 2]].forEach(([x, ry]) => { const m = mesh(new THREE.PlaneGeometry(2 * ZW, H), wallMat(2 * ZW, H), x, H / 2 - .5, 0); m.rotation.y = ry; });
  const back = mesh(new THREE.PlaneGeometry(2 * XW, H), wallMat(2 * XW, H), 0, H / 2 - .5, ZW); back.rotation.y = Math.PI;
  mesh(new THREE.PlaneGeometry(2 * XW, H), wallMat(2 * XW, H), 0, H / 2 - .5, -ZW);
  const roof = mesh(new THREE.PlaneGeometry(2 * XW, 2 * ZW), M(0x1e120a), 0, ROOF, 0); roof.rotation.x = Math.PI / 2;
  const base = mesh(new THREE.PlaneGeometry(2 * XW, 2 * ZW), plankMat(2 * XW, 2 * ZW), 0, 0, 0); base.rotation.x = -Math.PI / 2;
  // corner posts stand just clear of both walls; mouldings run a hair off the wall so their backs never touch it
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => mesh(new THREE.BoxGeometry(1, H, 1), darkWood, sx * (XW - .55), H / 2 - .5, sz * (ZW - .55)));
  for (const y of [12, 36, 48]) {
    [-1, 1].forEach(s => mesh(new THREE.BoxGeometry(.36, .5, 2 * ZW - 2.2), darkWood, s * (XW - .2), y, 0));
    mesh(new THREE.BoxGeometry(2 * XW - 2.2, .5, .36), darkWood, 0, y, ZW - .2);
  }
}
// floors: a list of rectangles with one shared material per floor
function floorSet(pieces, y0, y1, mat, o) { return pieces.map(([x0, x1, z0, z1]) => { const s = box(x0, x1, y0, y1, z0, z1, o); s.m = boxMesh(s, mat); return s; }); }

/* ---------- gears ---------- */
function gearShape(r, teeth, spokes) {
  const s = new THREE.Shape(), n = teeth * 4, ri = r * .87;
  for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, k = i % 4, rr = k === 1 || k === 2 ? r : ri, x = Math.cos(a) * rr, y = Math.sin(a) * rr; if (i) s.lineTo(x, y); else s.moveTo(x, y); }
  for (let k = 0; k < spokes; k++) { const a = (k + .5) / spokes * Math.PI * 2, h = new THREE.Path(); h.absarc(Math.cos(a) * r * .52, Math.sin(a) * r * .52, r * .22, 0, Math.PI * 2, true); s.holes.push(h); }
  return s;
}
function gearGeo(r, teeth, thick, spokes = 4) { const g = new THREE.ExtrudeGeometry(gearShape(r, teeth, spokes), { depth: thick, bevelEnabled: false, curveSegments: 5 }); g.translate(0, 0, -thick / 2); return g; }
const gears = []; // each spins once its part of the clock is running: stage 1 the hands, 2 the escapement, 3 the whole clock
function gear(r, teeth, thick, x, y, z, axis, w, mat = brass, spokes = 4, stage = 3) {
  const holder = new THREE.Group(); holder.position.set(x, y, z); scene.add(holder);
  if (axis === 'x') holder.rotation.y = Math.PI / 2; else if (axis === 'y') holder.rotation.x = -Math.PI / 2;
  const m = mesh(gearGeo(r, teeth, thick, spokes), mat, 0, 0, 0, holder);
  const hub = mesh(new THREE.CylinderGeometry(r * .16, r * .16, thick * 1.8, 10), darkBrass, 0, 0, 0, m); hub.rotation.x = Math.PI / 2;
  gears.push({ m, w, stage });
  return m;
}
const flames = [];
function candle(x, y, z, light) {
  mesh(new THREE.CylinderGeometry(.22, .25, .9, 8), M(0xf3ead6), x, y + .45, z);
  const f = mesh(new THREE.ConeGeometry(.12, .34, 6), B(0xffc860), x, y + 1.08, z);
  const h = mesh(new THREE.PlaneGeometry(1.4, 1.4), addMat(glowTexOf('255,180,90'), .5), x, y + 1.1, z); h.userData.bill = 1;
  let l = null; if (light) { l = new THREE.PointLight(0xffa850, 1.35, 24, 1.5); l.position.set(x, y + 1.5, z); scene.add(l); }
  flames.push({ f, l, ph: Math.random() * 6 });
}

/* ================= 1. the dial loft (floor 93) ================= */
const RACKHOLE = { x0: 8, x1: 12, z0: 4, z1: 8 };
floorSet([[-XW, 8, -ZW, ZW], [12, XW, -ZW, ZW], [8, 12, -ZW, 4], [8, 12, 8, ZW]], F1 - 1, F1, plankMat(28, 18));
const ENTRY = { x: -12.6, y: F1, z: -6.4 };
{ // the crack in the wall you squeezed out of, still glowing with the walls' lanterns
  const hole = mesh(new THREE.CircleGeometry(1.1, 14, 0, Math.PI), decal(B(0xffb060)), -XW + .03, F1, ENTRY.z); hole.rotation.y = Math.PI / 2;
  const hl = new THREE.PointLight(0xffa850, 1.1, 14, 1.6); hl.position.set(-XW + 1, F1 + 1, ENTRY.z); scene.add(hl);
}
// the back of the dial, lit by moonlight through the painted face
const DIAL = { x: 0, y: 99.6, z: -ZW + .08, r: 6.1 };
const dialTex = canvasTex(512, 512, (g) => {
  const gr = g.createRadialGradient(256, 256, 20, 256, 256, 250); gr.addColorStop(0, '#f5ead0'); gr.addColorStop(.8, '#d9c39a'); gr.addColorStop(.92, '#b58a40'); gr.addColorStop(1, '#6a4a1c');
  g.fillStyle = gr; g.beginPath(); g.arc(256, 256, 252, 0, 6.3); g.fill();
  g.save(); g.translate(256, 256); g.scale(-1, 1); // seen from behind, so the numerals read backwards
  g.fillStyle = 'rgba(60,30,10,.5)'; g.font = '700 50px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((t, i) => { g.save(); g.rotate(i / 12 * Math.PI * 2); g.fillText(t, 0, -190); g.restore(); });
  g.strokeStyle = 'rgba(60,30,10,.4)'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 232, 0, 6.3); g.stroke(); g.beginPath(); g.arc(0, 0, 150, 0, 6.3); g.stroke();
  for (let i = 0; i < 60; i++) { const a = i / 60 * 6.283, r2 = i % 5 ? 214 : 204; g.lineWidth = i % 5 ? 2 : 5; g.beginPath(); g.moveTo(Math.sin(a) * 224, -Math.cos(a) * 224); g.lineTo(Math.sin(a) * r2, -Math.cos(a) * r2); g.stroke(); }
  g.restore();
});
mesh(new THREE.PlaneGeometry(DIAL.r * 2, DIAL.r * 2), decal(new THREE.MeshBasicMaterial({ map: dialTex, transparent: true, color: 0xcfc2a8 })), DIAL.x, DIAL.y, DIAL.z);
mesh(new THREE.TorusGeometry(DIAL.r, .25, 6, 40), brass, DIAL.x, DIAL.y, DIAL.z + .2);
const dialL = new THREE.PointLight(0xbfd0ff, 1.25, 26, 1.4); dialL.position.set(0, 99, -6.8); scene.add(dialL);
const handMat = decal(new THREE.MeshBasicMaterial({ color: 0x1a0e06, transparent: true, opacity: .7, depthWrite: false }));
const hourH = new THREE.Group(), minH = new THREE.Group(); hourH.position.set(DIAL.x, DIAL.y, DIAL.z + .04); minH.position.set(DIAL.x, DIAL.y, DIAL.z + .06); scene.add(hourH, minH);
mesh(new THREE.PlaneGeometry(.5, 3.4), handMat, 0, 1.5, 0, hourH); mesh(new THREE.PlaneGeometry(.32, 5.2), handMat, 0, 2.4, 0, minH);
let handMin = 59, handTo = 59;
const setHands = (min) => { handMin = min; minH.rotation.z = (min / 60) * Math.PI * 2; hourH.rotation.z = ((11 + min / 60) / 12) * Math.PI * 2; };
// the motion work behind the dial: the wheels that turn the hands
gear(1.9, 14, .3, 0, 97.4, -8.45, 'z', .4, brass, 4, 1); gear(1.1, 9, .3, 1.9, 98.6, -8.45, 'z', -.7, darkBrass, 3, 1);
mesh(new THREE.CylinderGeometry(.25, .25, .6, 8), steel, 0, DIAL.y, -8.6).rotation.x = Math.PI / 2;
// a raised step under the dial, so you can reach the motion work
boxMesh(box(-4, 4, F1, F1 + 1.3, -ZW, -6.6), M(0x8a6034));
// the mice's lollipop, wedged through the wheels
const JAM1 = { x: .9, y: 95.6, z: -8, stand: { x: .6, y: F1 + 1.3, z: -7.3 } };
const lolly = new THREE.Group(); scene.add(lolly);
{
  const swirl = canvasTex(128, 128, (g) => { g.fillStyle = '#f6f0e4'; g.fillRect(0, 0, 128, 128); g.translate(64, 64); for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); g.fillStyle = ['#d4213a', '#2f8a4a', '#e8b84a'][i % 3]; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 64, 0, .5); g.fill(); } });
  const disc = mesh(new THREE.CylinderGeometry(.75, .75, .22, 18), [M(0xd4213a), new THREE.MeshStandardMaterial({ map: swirl }), new THREE.MeshStandardMaterial({ map: swirl })], 0, 1.1, 0, lolly); disc.rotation.x = Math.PI / 2;
  mesh(new THREE.CylinderGeometry(.07, .07, 1.6, 6), M(0xf3ead6), 0, .2, 0, lolly);
}
function resetLolly() { lolly.position.set(JAM1.x, JAM1.y - 1, JAM1.z); lolly.rotation.set(0, 0, -.5); lolly.visible = true; lollyFly = null; }
let lollyFly = null;
// the hour bell, with a mouse lookout on top
cyl(-6, 1.5, 1.7, F1, F1 + 3.2);
{ const d = mesh(new THREE.SphereGeometry(1.9, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), M(0xd8b050, { metalness: .75, roughness: .3, flatShading: false }), -6, F1 + .4, 1.5); d.scale.y = 1.45; mesh(new THREE.CylinderGeometry(.5, .5, .5, 8), brass, -6, F1 + 3.1, 1.5); }
// a climb up the sugar crates to a high shelf, where the mice left a sabre
boxMesh(box(-12.6, -9.6, F1, F1 + 1.5, 3.8, 8.4), crateM);
boxMesh(box(-12.6, -10.6, F1 + 1.5, F1 + 3, 6.2, 8.4), crateM);
{ const s = boxMesh(box(-10.4, -2, F1 + 4.3, F1 + 4.8, 7.3, ZW - .02), M(0x8a6034)); void s; [-9.6, -4].forEach(x => mesh(new THREE.BoxGeometry(.3, 1.8, .3), darkWood, x, F1 + 3.5, 8.6)); }
const POP = { x: -4.3, y: F1 + 4.8, z: 7.8 };
// sacks and crates the mice have piled up
[[3.5, -2, 1.2], [5.2, 2.5, .9], [-1.5, 5, 1.1], [11.5, -5.5, 1.3], [-7.5, -3.8, 1], [7, -5.8, 1.1]].forEach(([x, z, h]) => boxMesh(box(x - .9, x + .9, F1, F1 + h, z - .8, z + .8), crateM));
candle(-1.2, F1 + 1.1, 5, true); candle(10, F1, -2, true);
// the strike rack: a toothed bar that fills the hole down to the gallery until the hands turn and it drops
const rack = box(RACKHOLE.x0 + .3, RACKHOLE.x1 - .3, F2, F1 + 2.5, RACKHOLE.z0 + .3, RACKHOLE.z1 - .3);
{
  const g = new THREE.Group(); scene.add(g); rack.m = g; g.position.set(10, (F2 + F1 + 2.5) / 2, 6);
  const H = F1 + 2.5 - F2;
  mesh(new THREE.BoxGeometry(3.4, H, 3.4), darkBrass, 0, 0, 0, g);
  for (let y = -H / 2 + .5; y < H / 2; y += 1) mesh(new THREE.BoxGeometry(.4, .5, 3.2), brass, -1.85, y, 0, g);
}
const RACK_UP = (F2 + F1 + 2.5) / 2, RACK_DOWN = RACK_UP - (F1 + 2.5 - 87);

/* ================= 2. the chime gallery (platforms 80, pit 74) ================= */
const SLOT = { x0: -13.6, x1: -10.4, z0: -8.6, z1: 6.6 };
const gpm = plankMat(10, 18);
floorSet([[7.5, XW, -ZW, ZW], [-10.4, -7, -ZW, ZW], [-XW, -10.4, 6.6, ZW], [-XW, -13.6, -ZW, 6.6]], F2 - 1, F2, gpm);
floorSet([[-7, 7.5, -ZW, ZW]], PIT - 1, PIT, plankMat(14, 18));
[[7.5, 8], [-7.5, -7]].forEach(([x0, x1]) => boxMesh(box(x0, x1, PIT - 1, F2 - 1, -ZW, ZW), darkWood));
// a stair of spools out of the pit, back up to the start
[75.2, 76.4, 77.6, 78.8].forEach((top, i) => { const z0 = -8.8 + i * 1.6; boxMesh(box(5.6, 7.5, PIT, top, z0, z0 + 1.6), i % 2 ? crateM : woodM); });
// planks the mice nailed over the slot where the lantern wheel turns
const grate = box(SLOT.x0, SLOT.x1, F2 - .4, F2, SLOT.z0, SLOT.z1);
const grateG = new THREE.Group(); scene.add(grateG);
for (let z = SLOT.z0 + .5; z < SLOT.z1; z += 1.3) { const p = mesh(new THREE.BoxGeometry(3.05, .3, 1.1), M(0x9a6a3a), -12, F2 - .17, z, grateG); p.rotation.y = rnd(-.06, .06); }
// the chime rail: a narrow beam across the pit, right under the hammers
boxMesh(box(9.5, 11.5, F2, F2 + 1.5, -1.4, 1.4), crateM);
boxMesh(box(-7, 9.5, F2 + 2.6, F2 + 3, -1.2, 1.2), M(0x8a6034));
[-4, 1, 6].forEach(x => mesh(new THREE.BoxGeometry(.35, F2 + 2.6 - PIT, .35), darkWood, x, (F2 + 2.6 + PIT) / 2, 0));
// hammers on long arms swing across the rail and strike bells on either side
const HAMMERS = [6.5, 3.5, .5, -2.5, -5.5].map((x, i) => {
  const piv = new THREE.Group(); piv.position.set(x, 91.4, 0); scene.add(piv);
  const L = 7.6;
  mesh(new THREE.BoxGeometry(.22, L, .22), steel, 0, -L / 2, 0, piv);
  const head = mesh(new THREE.BoxGeometry(1.4, 1.6, 1.6), M(0x6a2a18), 0, -L, 0, piv);
  mesh(new THREE.BoxGeometry(1.5, .4, 1.7), brass, 0, -L + .55, 0, head.parent).position.y = -L + .9;
  [-1, 1].forEach(s => { const b = mesh(new THREE.SphereGeometry(.9, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), M(0xd8b050, { metalness: .75, roughness: .3, flatShading: false }), x, 88.3, s * 8.3); b.rotation.x = -s * Math.PI / 2; });
  return { x, piv, L, ph: i * .9, last: 0 };
});
mesh(new THREE.CylinderGeometry(.7, .7, 15, 12), darkBrass, .5, 91.6, 0).rotation.z = Math.PI / 2; // the pin barrel that drives them
const HAM = { A: 1.15, per: 2.6 };
// perches for the bell-ringers
boxMesh(box(-4.2, -.8, F2 + 4.2, F2 + 4.6, 7.6, ZW - .02), M(0x8a6034));
boxMesh(box(1.8, 5.2, F2 + 4.2, F2 + 4.6, -ZW + .02, -7.6), M(0x8a6034));
candle(12.5, F2, 7, true); candle(-8.8, F2, -7.5, true); candle(0, PIT, -8, true);
// the escapement at the far end: the escape wheel, its anchor, and the mice's sugar cube in its teeth
const escape = gear(2.4, 15, .3, -8.6, 83.6, 6.6, 'x', 0, goldM, 5, 2);
box(-8.9, -8.3, 81.2, 86, 4.2, 9);
const anchor = new THREE.Group(); anchor.position.set(-8.4, 87.2, 6.6); scene.add(anchor);
{ mesh(new THREE.BoxGeometry(.3, .3, 4.2), steel, 0, -.4, 0, anchor); mesh(new THREE.BoxGeometry(.24, 1.1, .24), steel, 0, -1, -1.9, anchor); mesh(new THREE.BoxGeometry(.24, 1.1, .24), steel, 0, -1, 1.9, anchor); mesh(new THREE.BoxGeometry(.2, 3.5, .2), steel, 0, 1.4, 0, anchor); }
const JAM2 = { x: -8.3, y: 81.4, z: 4.6, stand: { x: -8.6, y: F2, z: 2.8 } };
const sugarCube = mesh(new THREE.BoxGeometry(.9, .9, .9), M(0xffffff, { emissive: 0x2a2418, roughness: .35 }), JAM2.x, JAM2.y, JAM2.z);
let cubeFly = null;
// the lantern wheel: a big wheel of cradles that carries you down from the gallery into the works
const LW = { x: -12, y: 73, z: -1, R: 6.8, N: 6, w: -.32 };
const cradles = [];
const lwG = new THREE.Group(); lwG.position.set(LW.x, LW.y, LW.z); scene.add(lwG);
{
  [-1.45, 1.45].forEach(dx => { const ring = mesh(new THREE.TorusGeometry(LW.R, .22, 6, 40), brass, dx, 0, 0, lwG); ring.rotation.y = Math.PI / 2;
    for (let k = 0; k < LW.N; k++) { const a = k / LW.N * Math.PI * 2, sp = mesh(new THREE.BoxGeometry(.16, LW.R * 2, .16), darkBrass, dx, 0, 0, lwG); sp.rotation.x = a; } });
  mesh(new THREE.CylinderGeometry(.5, .5, 3.4, 10), steel, 0, 0, 0, lwG).rotation.z = Math.PI / 2;
  for (let k = 0; k < LW.N; k++) {
    const s = box(-1.25, 1.25, -.2, .2, -1.05, 1.05, { cradle: k });
    const g = new THREE.Group(); scene.add(g); s.m = g;
    mesh(new THREE.BoxGeometry(2.5, .4, 2.1), M(0x9a6a3a), 0, 0, 0, g);
    [-1.2, 1.2].forEach(dx => mesh(new THREE.BoxGeometry(.12, .9, .12), steel, dx, .55, 0, g));
    cradles.push(s);
  }
}
let lwA = Math.PI / 2;
function placeCradles() { cradles.forEach((s, k) => { const a = lwA + k / LW.N * Math.PI * 2; moveBox(s, LW.x, LW.y + LW.R * Math.sin(a), LW.z + LW.R * Math.cos(a)); }); lwG.rotation.x = -lwA; }
placeCradles(); cradles.forEach(s => { s.dx = s.dy = s.dz = 0; });

/* ================= 3. the works on the seat board (56) ================= */
const WX = [-9, 0, 9], WZ = 4.2, WR = 1.9, WH = 7, WTOP = 55.2, WBOT = 7.2, MID = 32;
{ // the seat board, with snug holes for the weights' cords and a slot for the pendulum
  const h = 2.05;
  const pieces = [[-XW, XW, -ZW, WZ - h], [-XW, -1.5, WZ + h, ZW], [1.5, XW, WZ + h, ZW], [-1.5, 1.5, 8.2, ZW]];
  let x = -XW; for (const c of WX) { pieces.push([x, c - h, WZ - h, WZ + h]); x = c + h; } pieces.push([x, XW, WZ - h, WZ + h]);
  pieces.push([-1.5, 1.5, WZ + h, 6.6]);
  floorSet(pieces.filter(p => p[1] > p[0] && p[3] > p[2]), SEAT - 1, SEAT, plankMat(28, 18));
}
// the movement: two brass plates with the wheels between them
const MOV = box(-5, 6, SEAT, 68, -6.5, .5);
{
  const plateM = M(0x7d5f26, { metalness: .55, roughness: .55 });
  mesh(new THREE.BoxGeometry(10.6, 11.6, 6.6), M(0x24170c), .5, SEAT + 5.8, -3);
  mesh(new THREE.BoxGeometry(11, .4, 7), brass, .5, 67.8, -3); // top plate
  mesh(new THREE.BoxGeometry(11.2, 11.6, .3), plateM, .5, SEAT + 5.8, -6.62); // front plate, a little proud of the top plate
  mesh(new THREE.BoxGeometry(11.2, 11.6, .3), plateM, .5, SEAT + 5.8, .62);
  [[-4.9, -6.62], [5.9, -6.62], [-4.9, .62], [5.9, .62]].forEach(([x, z]) => mesh(new THREE.CylinderGeometry(.3, .3, 12.3, 8), brass, x, 62.1, z));
}
[[-2.5, -1.5], [-1, -5], [2.2, -1.2]].forEach(([x, z]) => { cyl(x, z, .4, 68, 69.3); mesh(new THREE.CylinderGeometry(.4, .4, 1.25, 8), brass, x, 68.65, z); mesh(new THREE.CylinderGeometry(.55, .55, .2, 8), darkBrass, x, 69.38, z); });
cyl(3.3, -3.4, 1.35, 68, 70.3);
{ const d = mesh(new THREE.SphereGeometry(1.5, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), M(0xd8b050, { metalness: .75, roughness: .3, flatShading: false }), 3.3, 68.25, -3.4); d.scale.y = 1.25; mesh(new THREE.CylinderGeometry(.18, .18, .9, 6), brass, 3.3, 70.4, -3.4); }
gear(2.2, 16, .35, -2.2, 62.8, -7, 'z', .7); gear(1.4, 11, .35, .9, 64.6, -7, 'z', -1.1); gear(3, 22, .35, 3.4, 60.2, -7, 'z', -.5);
gear(2.6, 18, .35, -1.6, 61.6, 1.05, 'z', .6); gear(1.8, 13, .35, 3.6, 64, 1.05, 'z', -.85);
gear(2, 14, .35, -5.3, 62.2, -2.2, 'x', .8);
const GREAT = { x: 6.5, y: 61.6, z: -3 };
gear(4.4, 30, .5, GREAT.x, GREAT.y, GREAT.z, 'x', .25, brass, 6);
box(6, 6.9, 57.2, 66, -7.3, 1.3);
// stepping wheels down the left side, flat like lily pads (they spin once the clock runs)
const STEPS = [[-7.4, -4.6, 66.4, 1.6], [-10.6, -7, 64.6, 1.5], [-12.3, -3.6, 62.8, 1.5], [-9.2, -.8, 61, 1.6]];
STEPS.forEach(([x, z, top, r], i) => {
  cyl(x, z, r, top - .45, top, { spin: i % 2 ? -.55 : .55 });
  const holder = new THREE.Group(); holder.position.set(x, top - .22, z); scene.add(holder); holder.rotation.x = -Math.PI / 2;
  const m = mesh(gearGeo(r + .12, 12 + i * 2, .45, 5), i % 2 ? brass : goldM, 0, 0, 0, holder);
  gears.push({ m, w: i % 2 ? -.55 : .55, stage: 3 });
  mesh(new THREE.CylinderGeometry(.14, .14, top - SEAT - .5, 6), steel, x, (top - .45 + SEAT) / 2, z);
});
// where the lantern wheel lets you off
boxMesh(box(-10.7, -6.5, 65.4, 66.4, -4.2, 1.8), woodM);
mesh(new THREE.BoxGeometry(.3, 9.4, .3), darkWood, -6.8, (65.4 + SEAT) / 2, 1.5);
// crates on the seat board, and the mice's wind-up bench
boxMesh(box(10.5, XW, SEAT, 58.6, -ZW, -5.6), crateM); boxMesh(box(8.8, 10.5, SEAT, 57.4, -ZW, -7.3), crateM);
boxMesh(box(-13.8, -11, SEAT, 57.3, 6.8, ZW), crateM);
const BENCH = { x: 11.8, y: SEAT, z: 0 };
candle(-.5, 68, -.4, true); candle(10.4, SEAT, -1.9, true);
// winding barrels under the gallery floor, where the weights' cords wind up
WX.forEach(x => { const top = x === 0 ? PIT - 1 : F2 - 1; mesh(new THREE.CylinderGeometry(.9, .9, 3, 12), darkBrass, x - .5, top - 1, WZ).rotation.x = Math.PI / 2; });

/* ================= 4. the trunk: weights, pendulum, ledges and the mice's barricade ================= */
const weights = WX.map((x, i) => {
  const s = cyl(x, WZ, WR, WTOP - WH, WTOP, { weight: i });
  const g = new THREE.Group(); scene.add(g);
  mesh(new THREE.CylinderGeometry(WR, WR, WH, 18), M(0xbf963c, { metalness: .7, roughness: .32, flatShading: false }), 0, -WH / 2, 0, g);
  [-1, -WH + 1].forEach(y => mesh(new THREE.CylinderGeometry(WR + .06, WR + .06, .3, 18, 1, true), darkBrass, 0, y, 0, g));
  mesh(new THREE.CylinderGeometry(WR * .8, WR * .97, .25, 18), darkBrass, 0, .125, 0, g);
  const pul = mesh(new THREE.CylinderGeometry(.5, .5, .22, 12), steel, 0, .8, 0, g); pul.rotation.z = Math.PI / 2;
  mesh(new THREE.BoxGeometry(.12, .7, .5), steel, .17, .55, 0, g); mesh(new THREE.BoxGeometry(.12, .7, .5), steel, -.17, .55, 0, g);
  const cord = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: 0x8a7a60 }));
  scene.add(cord);
  return { s, g, cord, x, z: WZ, top: WTOP, ceil: x === 0 ? PIT - 2 : F2 - 2 };
});
function setWeight(w, top) {
  w.s.dy += top - w.top; w.top = top; w.s.y1 = top; w.s.y0 = top - WH; w.g.position.set(w.x, top, w.z);
  const p = w.cord.geometry.attributes.position; p.setXYZ(0, w.x - .5, top + .8, w.z); p.setXYZ(1, w.x - .5, w.ceil, w.z); p.needsUpdate = true; w.cord.geometry.computeBoundingSphere();
}
weights.forEach(w => setWeight(w, WTOP));
// the ride comes in two legs: down to the barricade, then the rest of the way once it's cut loose
const LEG = [{ dur: 16, from: WTOP, to: MID, bong: k => 1.4 + k * 2.4 }, { dur: 18, from: MID, to: WBOT, bong: k => 1.4 + k * 2.7 }];
const W2KEYS = [[0, 0], [.45, .88], [.6, .68], [.72, .68], [1, 1]]; // the fast weight overshoots, then winds back up a little
function weightTop(i, leg, t) {
  const L = LEG[leg], span = L.to - L.from;
  let f;
  if (i === 0) f = clamp(t / L.dur, 0, 1);
  else if (i === 1) { f = 0; for (let k = 0; k < 6; k++) f += smooth((t - L.bong(k)) / .55) / 6; }
  else { const u = clamp(t / L.dur, 0, 1); f = 1; for (let k = 1; k < W2KEYS.length; k++) if (u <= W2KEYS[k][0]) { const [u0, a] = W2KEYS[k - 1], [u1, b] = W2KEYS[k]; f = a + (b - a) * (1 - Math.cos(Math.PI * (u - u0) / (u1 - u0))) / 2; break; } }
  return L.from + span * f;
}
// the pendulum hangs behind the weights
const PEND = { x: 0, y: SEAT - 1, z: 7.35, L: 52, A: .17, per: 3.2, r: 2.4 };
const pend = new THREE.Group(); pend.position.set(PEND.x, PEND.y, PEND.z); scene.add(pend);
mesh(new THREE.BoxGeometry(.3, PEND.L - 2, .18), M(0x6a4424), 0, -(PEND.L - 2) / 2, 0, pend);
mesh(new THREE.BoxGeometry(.5, 1.2, .3), brass, 0, -.4, 0, pend);
const bobTex = canvasTex(256, 256, (g) => {
  const gr = g.createRadialGradient(128, 110, 10, 128, 128, 128); gr.addColorStop(0, '#fff0b8'); gr.addColorStop(.5, '#d8a840'); gr.addColorStop(1, '#7a5418');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = 'rgba(90,50,10,.5)'; g.lineWidth = 3; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; g.beginPath(); g.moveTo(128 + Math.cos(a) * 30, 128 + Math.sin(a) * 30); g.lineTo(128 + Math.cos(a) * 110, 128 + Math.sin(a) * 110); g.stroke(); }
  g.beginPath(); g.arc(128, 128, 116, 0, 6.3); g.stroke();
});
const bobM = new THREE.MeshStandardMaterial({ map: bobTex, metalness: .7, roughness: .3 });
const bobMesh = mesh(new THREE.CylinderGeometry(PEND.r, PEND.r, .7, 28), [M(0xb88a30, { metalness: .7, roughness: .3 }), bobM, bobM], 0, -PEND.L, 0, pend);
bobMesh.rotation.x = Math.PI / 2;
let pendT = 0, swinging = false;
const pendAngle = () => swinging ? PEND.A * Math.sin(pendT / PEND.per * Math.PI * 2) : 0;
const bobPos = new THREE.Vector3();
function updBobPos() { const a = pend.rotation.z; bobPos.set(PEND.x + PEND.L * Math.sin(a), PEND.y - PEND.L * Math.cos(a), PEND.z); }
function bobHits(x, y, z, r, h) { // does the swinging bob catch something standing here?
  if (!swinging || Math.abs(z - bobPos.z) > .35 + r) return false;
  const cy = clamp(bobPos.y, y, y + h);
  return Math.hypot(x - bobPos.x, cy - bobPos.y) < PEND.r + r * .6;
}
function rodHits(x, y, z, r, h) { // the rod itself sweeps the slot in the barricade
  if (!swinging || Math.abs(z - PEND.z) > .3 + r) return false;
  const a = pend.rotation.z, ym = y + h / 2, along = (PEND.y - ym) / Math.cos(a), rx = PEND.x + along * Math.sin(a);
  return along > 0 && along < PEND.L - PEND.r && Math.abs(x - rx) < r + .3;
}
// glass in the trunk door: the moonlit parlor beyond
const winTex = canvasTex(256, 512, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b1630'); gr.addColorStop(1, '#1b1a2a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#26365e'; g.fillRect(20, 40, 120, 200); g.fillStyle = '#8fb0ff'; g.globalAlpha = .55; g.fillRect(26, 46, 108, 188); g.globalAlpha = 1;
  g.fillStyle = '#f4f1dc'; g.beginPath(); g.arc(95, 100, 22, 0, 6.3); g.fill();
  g.fillStyle = '#26365e'; g.fillRect(78, 40, 6, 200); g.fillRect(20, 136, 120, 6);
  g.fillStyle = '#07120c'; g.beginPath(); g.moveTo(190, 150); g.lineTo(250, 420); g.lineTo(130, 420); g.fill();
  for (let i = 0; i < 40; i++) { g.fillStyle = ['#ff5050', '#ffd24a', '#7ad0ff', '#7aff9a'][i % 4]; const t = Math.random(), y = 170 + t * 240, sx = (y - 150) / 270 * 60; g.beginPath(); g.arc(190 + rnd(-sx, sx), y, 2.5, 0, 6.3); g.fill(); }
  g.fillStyle = '#ffd24a'; g.beginPath(); g.arc(190, 150, 6, 0, 6.3); g.fill();
  const fg = g.createRadialGradient(60, 470, 5, 60, 470, 120); fg.addColorStop(0, 'rgba(255,150,60,.6)'); fg.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = fg; g.fillRect(0, 330, 256, 182);
  g.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(i * 90, 0); g.lineTo(i * 90 + 30, 0); g.lineTo(i * 90 - 120, h); g.lineTo(i * 90 - 150, h); g.fill(); }
});
mesh(new THREE.PlaneGeometry(14, 36), decal(new THREE.MeshBasicMaterial({ map: winTex, color: 0xa0a8c0, fog: false })), 0, 31, -ZW + .06);
[[-7.25, 31, .5, 37], [7.25, 31, .5, 37]].forEach(([x, y, w, h]) => mesh(new THREE.BoxGeometry(w, h, .5), darkWood, x, y, -ZW + .28));
[12.75, 49.25].forEach(y => mesh(new THREE.BoxGeometry(14, .5, .46), darkWood, 0, y, -ZW + .28));
// ledges the mice have nailed up in the trunk
const LEDGES = [[-XW, -11.6, 46, -7, -1], [11.6, XW, 39, -6, 0], [-6, 6, 29, -ZW, -7.4], [-XW, -11.6, 20, -2, 4], [11.6, XW, 13, -5, 1], [4, 9, 49, 7.4, ZW], [-XW, -11.6, 36, 4.4, ZW]];
LEDGES.forEach(([x0, x1, top, z0, z1]) => {
  boxMesh(box(x0, x1, top - 1.4, top, z0, z1), crateM);
  const bx = x0 <= -XW + .1 ? x0 + .5 : x1 >= XW - .1 ? x1 - .5 : (x0 + x1) / 2, bz = z0 <= -ZW + .1 ? z0 + .5 : z1 >= ZW - .1 ? z1 - .5 : (z0 + z1) / 2;
  const br = mesh(new THREE.BoxGeometry(.4, 2.2, .4), darkWood, bx, top - 2.4, bz); br.rotation.z = x0 <= -XW + .1 ? -.5 : x1 >= XW - .1 ? .5 : 0;
});
candle(-12.8, 46, -6.2, false); candle(-12.8, 20, 3.2, true); candle(12.8, 13, .2, false); candle(4.5, 29, -8.3, false);
// the mice's barricade: planks nailed right across the trunk, with a slot for the pendulum rod
const BAR = { y: MID - WH };
const barPieces = floorSet([[-XW, XW, -ZW, 6.95], [-XW, XW, 7.75, ZW], [-XW, -.8, 6.95, 7.75].map((v, i) => i === 1 ? -6.2 : v), [6.2, XW, 6.95, 7.75]], BAR.y - 1, BAR.y, M(0x8a5a30), { bar: 1 });
const barMeshes = barPieces.map(s => s.m);
const sacks = [];
[[1, 26.2], [2, 27.4], [3, 28.6], [4, 29.8], [5, 31]].forEach(([k, top]) => { const z0 = -6 + (k - 1) * 1.2; const s = box(-1.2, 1.2, BAR.y, top, z0, z0 + 1.2, { bar: 1 }); s.m = boxMesh(s, k % 2 ? M(0xb09064) : crateM); sacks.push(s); });
{ const s = box(-1.2, 1.2, BAR.y, 31.8, 0, 2.15, { bar: 1 }); s.m = boxMesh(s, M(0xb09064)); sacks.push(s); }
const barSolids = [...barPieces, ...sacks];
// three licorice lashings hold it to the walls
const LASHES = [[-13.2, -6.5], [13.2, -3], [-13.2, -1.5]];
const lashVis = LASHES.map(([x, z]) => { const g = new THREE.Group(); g.position.set(x, BAR.y, z); scene.add(g);
  const r = mesh(new THREE.CylinderGeometry(.18, .18, 4.6, 6), M(0xb3122e, { roughness: .5 }), x < 0 ? -.35 : .35, 2.1, 0, g); r.rotation.z = x < 0 ? .25 : -.25;
  mesh(new THREE.BoxGeometry(.5, .5, 1.2), darkWood, x < 0 ? -.55 : .55, 4.2, 0, g); return g; });
let barT = 0, barFall = 0;

// cobwebs in the corners
const webTex = canvasTex(128, 128, (g) => {
  g.strokeStyle = 'rgba(230,230,240,.5)'; g.lineWidth = 1.2;
  for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI / 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 128, Math.sin(a) * 128); g.stroke(); }
  for (let r = 16; r < 128; r += 18) { g.beginPath(); for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI / 2, rr = r + Math.sin(i * 2) * 3; i ? g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : g.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.stroke(); }
});
const webMat = new THREE.MeshBasicMaterial({ map: webTex, transparent: true, depthWrite: false, side: THREE.DoubleSide });
[[-12.9, 104.4, 7.9], [12.9, 90.4, -7.9], [-12.9, 52, -7.9], [12.9, 10, 7.9], [-12.9, 4, 7.9]].forEach(([x, y, z]) => {
  const w = mesh(new THREE.PlaneGeometry(3, 3), webMat, x, y, z); w.lookAt(0, y, 0);
});
// drifting dust
const DUSTN = 260, dustPos = new Float32Array(DUSTN * 3);
for (let i = 0; i < DUSTN; i++) { dustPos[i * 3] = rnd(-12, 12); dustPos[i * 3 + 1] = rnd(0, 24); dustPos[i * 3 + 2] = rnd(-12, 12); }
const dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0xffdcaa, size: .07, transparent: true, opacity: .5, depthWrite: false }));
dust.frustumCulled = false; scene.add(dust);

/* ================= 5. the base: the mice's camp and their hatch ================= */
{
  mesh(new THREE.ConeGeometry(2, 3.4, 7), M(0xb3122e), 9.5, 1.7, 2); cyl(9.5, 2, 1.5, 0, 2.8);
  [[-3, -5.5, 1.3, 1.6], [-1, -7.4, .9, 1]].forEach(([x, z, h, r], i) => { cyl(x, z, r, 0, h); for (let k = 0; k < 3; k++) { const hd = new THREE.Group(); hd.position.set(x + rnd(-.2, .2), h * (k + .5) / 3, z); hd.rotation.x = -Math.PI / 2; scene.add(hd); mesh(gearGeo(r * (1 - k * .12), 10 + i * 3, h / 3 - .02, 3), k % 2 ? brass : darkBrass, 0, 0, 0, hd).rotation.z = rnd(0, 3); } });
  boxMesh(box(7, 11, 0, 2, -ZW, -7.4), crateM);
  [[-7, -1, 1], [5, 5.6, .9]].forEach(([x, z, r]) => { cyl(x, z, r, 0, 1.6); mesh(new THREE.CylinderGeometry(r * .9, r, 1.6, 12), M(0xc8ccd6, { metalness: .7, roughness: .3 }), x, .8, z); });
  [[12, -1, .3], [11.8, -3.2, -.4], [3.5, -8, .2]].forEach(([x, z, ry]) => { boxMesh(box(x - .9, x + .9, 0, 1.1, z - .7, z + .7), M(0xb09064)).rotation.y = ry; });
}
candle(9.5, 0, -3, true); candle(-8, 0, -7.8, true);
const HATCH = { x: -11, z: -6.2 };
const hatchLid = new THREE.Group(); hatchLid.position.set(HATCH.x - 1.3, .07, HATCH.z); scene.add(hatchLid);
mesh(new THREE.BoxGeometry(2.6, .12, 2.6), M(0x5a3418), 1.3, 0, 0, hatchLid);
[-.7, .7].forEach(z => mesh(new THREE.BoxGeometry(2.62, .16, .25), steel, 1.3, .01, z, hatchLid));
{ const ring = mesh(new THREE.TorusGeometry(.3, .06, 6, 12), goldM, 2.3, .1, 0, hatchLid); ring.rotation.x = Math.PI / 2; }
const hatchHole = mesh(new THREE.PlaneGeometry(2.6, 2.6), decal(B(0x050302)), HATCH.x, .01, HATCH.z); hatchHole.rotation.x = -Math.PI / 2; hatchHole.visible = false;

/* ---------- objective markers ---------- */
const beacon = new THREE.Group(); scene.add(beacon);
const beaconGem = mesh(new THREE.OctahedronGeometry(.5), B(0xffd24a), 0, 3.4, 0, beacon); beaconGem.scale.y = 1.5;
{ const h = mesh(new THREE.PlaneGeometry(2.6, 2.6), addMat(glowTexOf('255,210,80'), .5), 0, 3.4, 0, beacon); h.userData.bill = 1; }
const ringMat = decal(addMat(glowTexOf('255,230,140'), .6));
const markRing = mesh(new THREE.RingGeometry(1.3, 1.9, 24), ringMat, 0, 0, 0); markRing.rotation.x = -Math.PI / 2;

// the mice's candy cane jammed into the great wheel
const caneTex = canvasTex(32, 128, (g) => { g.fillStyle = '#f6f0e4'; g.fillRect(0, 0, 32, 128); g.fillStyle = '#d4213a'; for (let y = -32; y < 160; y += 22) { g.beginPath(); g.moveTo(0, y); g.lineTo(32, y + 12); g.lineTo(32, y + 22); g.lineTo(0, y + 10); g.fill(); } }, [1, 4]);
const cane = new THREE.Group(); scene.add(cane);
{
  const path = new THREE.CurvePath();
  path.add(new THREE.LineCurve3(new THREE.Vector3(-.6, 0, 0), new THREE.Vector3(1.8, 0, 0)));
  const arc = new THREE.EllipseCurve(1.8, .55, .55, .55, -Math.PI / 2, Math.PI / 2, false);
  const pts = arc.getPoints(10).map(p => new THREE.Vector3(p.x, p.y, 0));
  pts.forEach((p, i) => { if (i) path.add(new THREE.LineCurve3(pts[i - 1], p)); });
  mesh(new THREE.TubeGeometry(path, 40, .22, 8, false), new THREE.MeshStandardMaterial({ map: caneTex, roughness: .4 }), 0, 0, 0, cane);
}
const JAM = { x: 7.2, y: 57.5, z: -3, stand: { x: 8.7, z: -3 } };
function resetCane() { cane.position.set(JAM.x, JAM.y, JAM.z); cane.rotation.set(0, 0, .25); cane.visible = true; caneFly = null; }
let caneFly = null;
// the key the Tinker drops
const keyG = new THREE.Group(); scene.add(keyG); keyG.visible = false;
{ mesh(new THREE.TorusGeometry(.35, .1, 6, 14), goldM, 0, .55, 0, keyG); mesh(new THREE.BoxGeometry(.12, 1, .12), goldM, 0, -.1, 0, keyG); mesh(new THREE.BoxGeometry(.35, .12, .12), goldM, .16, -.45, 0, keyG); const h = mesh(new THREE.PlaneGeometry(2.4, 2.4), addMat(glowTexOf('255,220,120'), .6), 0, .2, 0, keyG); h.userData.bill = 1; }

// checkpoint flags: after the escapement, after the great wheel, and at the bottom
function makeFlag(x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  mesh(new THREE.CylinderGeometry(.06, .06, 3.2, 6), M(0xd8d0c0), 0, 1.6, 0, g);
  const cloth = mesh(new THREE.PlaneGeometry(1.2, .75), new THREE.MeshStandardMaterial({ color: 0x8a8a8a, side: THREE.DoubleSide, roughness: .8 }), .62, 2.85, 0, g);
  const glow = mesh(new THREE.PlaneGeometry(2.6, 2.6), addMat(glowTexOf('255,230,140'), 0), .4, 2.7, 0, g); glow.userData.bill = 1;
  return { set(on) { cloth.material.color.setHex(on ? 0xd4213a : 0x8a8a8a); glow.material.opacity = on ? .45 : 0; }, cloth };
}
const CP = [{ x: -8.6, y: F2, z: -2, yaw: Math.PI / 2 }, { x: -4, y: SEAT, z: .9, yaw: Math.PI }, { x: -4, y: 0, z: -4, yaw: -Math.PI / 2 }];
const flags = [makeFlag(-8.2, F2, -4.4), makeFlag(-4.6, SEAT, 1.5), makeFlag(-4.6, 0, -3)];

// the peppermint repeater, waiting on the high shelf in the dial loft (you bring the musket, cork shotgun and sabre with you)
const pickup = new THREE.Group(); pickup.position.set(POP.x, POP.y, POP.z); scene.add(pickup);
mesh(new THREE.BoxGeometry(2.4, .7, 1.2), M(0x3a5aa8), 0, .35, 0, pickup);
mesh(new THREE.BoxGeometry(2.6, .8, .4), M(0xd4213a), 0, .38, 0, pickup);
const popModel = new THREE.Group(); popModel.position.y = 1.5; pickup.add(popModel);
{ const h = mesh(new THREE.PlaneGeometry(3, 3), addMat(glowTexOf('255,230,140'), .55), 0, 1.5, 0, pickup); h.userData.bill = 1; }
{ // the peppermint repeater pickup model: a candy-striped barrel fed from a peppermint drum
  const pg = new THREE.Group(); popModel.add(pg);
  const red = M(0xc41a32, { roughness: .45 }), white = M(0xfbf6ee, { roughness: .45 });
  mesh(new THREE.BoxGeometry(.11, .12, .42), red, 0, -.01, -.08, pg);
  const br = mesh(new THREE.CylinderGeometry(.035, .04, .5, 10), new THREE.MeshStandardMaterial({ map: stripeTex(), roughness: .35 }), 0, .02, -.5, pg); br.rotation.x = Math.PI / 2;
  const dr = mesh(new THREE.CylinderGeometry(.085, .085, .045, 18), [white, new THREE.MeshStandardMaterial({ map: mintTex, roughness: .3 }), new THREE.MeshStandardMaterial({ map: mintTex, roughness: .3 })], 0, .085, -.2, pg); void dr;
  const gr = mesh(new THREE.BoxGeometry(.07, .2, .09), white, 0, -.14, .08, pg); gr.rotation.x = -.3;
  mesh(new THREE.BoxGeometry(.08, .1, .22), red, 0, -.03, .2, pg);
  pg.rotation.set(0, .6, .2); popModel.scale.setScalar(4);
}
// sabre, held in the right hand

Object.assign(sfx, {
  shot() { noise(.22, .55, 2200); tone(140, .16, 'sine', .45, 45); },
  pry() { tone(220 + Math.random() * 60, .06, 'square', .05); },
  clunk() { noise(.4, .5, 700); tone(110, .5, 'sawtooth', .2, 60); tone(660, .3, 'square', .06, 330, .15); },
  tick() { tone(2600, .03, 'square', .045); noise(.02, .12, 7000); },
  tock() { tone(1700, .04, 'square', .045); noise(.03, .12, 5000); },
  bong() { tone(196, 3.2, 'sine', .38); tone(394, 2.4, 'sine', .14); tone(588, 1.6, 'triangle', .05); tone(98, 2.8, 'sine', .18); },
  cock() { tone(700, .04, 'square', .05); tone(500, .05, 'square', .05, null, .08); },
  bigPop() { noise(.12, .55, 3000); tone(700, .09, 'square', .1, 200); tone(160, .12, 'sine', .3, 60); },
  boing() { tone(300, .5, 'sine', .3, 900); noise(.15, .4, 900); },
  saw() { tone(1300, .2, 'sawtooth', .04, 900); },
  rumble() { noise(.7, .25, 250); },
  pop() { noise(.3, .6, 1600); tone(220, .25, 'square', .12, 60); },
  ding(x) { const f = [1175, 988, 880, 784, 659][Math.round((6.5 - x) / 3)] || 880; tone(f, 1.2, 'sine', .07); tone(f * 2.01, .6, 'sine', .025); },
  creak() { tone(140, .6, 'sawtooth', .05, 110); }
});
let phase = 'jam', useT = 0, boss = null, manual = false;
let clockRun = false, rideT = 0, riding = false, rideDone = false, bongs = 0, paraT = 0, paraN = 0, outT = 0, tickSide = 0, keyOn = false, hasKey = false;







/* ---------- collision against the solids ---------- */
const losV = new THREE.Vector3(), losO = new THREE.Vector3();
// stand on something moving and it carries you: down with a weight, round with a spinning wheel
function carry(e, dt) {
  const s = e.gs; if (!s) return;
  if (s.dy) e.y += s.dy;
  if (s.dx || s.dz) { e.x += s.dx; e.z += s.dz; }
  if (s.spin && clockRun) { const a = s.spin * dt, c = Math.cos(a), sn = Math.sin(a), dx = e.x - s.x, dz = e.z - s.z; e.x = s.x + dx * c + dz * sn; e.z = s.z - dx * sn + dz * c; if (e === P) P.yaw += a; }
}

/* ---------- effects ---------- */
const exTex = canvasTex(64, 64, (g) => { g.fillStyle = '#ffd24a'; g.font = '900 54px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeStyle = '#3a0712'; g.lineWidth = 8; g.strokeText('!', 32, 34); g.fillText('!', 32, 34); });
const zTex = canvasTex(64, 64, (g) => { g.fillStyle = '#cfe0ff'; g.font = '900 40px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('z', 32, 34); });

/* ---------- mice ---------- */
const TYPES = {
  mouse: gruntType(), // the melee grunt: the same in every mission (tuning/foes.js); bites, no sword
  scout: { hp: 1, spd: 8.2, dmg: 5, pts: 75, s: .75, col: ROLE_COL.runner },
  gunner: shooterType({ ranged: 1 }), // the musket mouse: the same in every mission (tuning/foes.js); here it never bites
  captain: captainType({ ranged: 1 }), // its captain: top of the trunk, and guarding the hatch
  rat: bruteType(), // the brute rat: the same in every mission (tuning/foes.js); melee only, no gun
  tinker: { hp: 30, spd: 3.4, dmg: 10, pts: 3000, s: 2.1, col: 0x5a4a3a, ranged: 1 },
  windup: { hp: 1, spd: 8.5, dmg: 0, pts: 120, s: .8, col: ROLE_COL.bomber, boom: 14 },
  roller: { hp: 4, spd: 9, dmg: 12, pts: 200, s: 1.05, col: ROLE_COL.runner },
  bench: { hp: 8, spd: 0, dmg: 0, pts: 500, s: 1, col: 0x7a5230, fixed: 1 },
  lash: { hp: 3, spd: 0, dmg: 0, pts: 250, s: 1, col: 0xb3122e, fixed: 1 }
};
const furMats = {}, pinkM = M(0xe99aac), eyeM = B(0xff2230), steelM = M(0xc8ccd6, { metalness: .7, roughness: .3 }), shakoM = M(0x1d2a5a);
const G = {
  body: new THREE.IcosahedronGeometry(.6, 0), head: new THREE.ConeGeometry(.38, .85, 6), ear: new THREE.CylinderGeometry(.26, .26, .06, 8),
  eye: new THREE.SphereGeometry(.065, 5, 4), nose: new THREE.SphereGeometry(.09, 5, 4), tail: new THREE.CylinderGeometry(.025, .05, 1.3, 4),
  foot: new THREE.SphereGeometry(.12, 5, 4), sword: new THREE.BoxGeometry(.04, .05, .7),
  xbar: new THREE.BoxGeometry(.04, .19, .04), tongue: new THREE.BoxGeometry(.13, .38, .04).translate(0, .19, 0)
};
const xM = B(0x140808), tongueM = M(0xff5f86, { roughness: .5 });
G.head.rotateX(Math.PI / 2);
function mouseHead(g, x, y, z, fur, bits) {
  const h = new THREE.Group(); h.position.set(x, y, z); g.add(h);
  mesh(G.head, fur, 0, 0, .3, h); mesh(G.nose, pinkM, 0, 0, .74, h);
  [-1, 1].forEach(s => {
    const e = mesh(G.ear, fur, s * .24, .3, .05, h); e.rotation.x = Math.PI / 2; const ei = mesh(G.ear, pinkM, s * .24, .3, .09, h); ei.rotation.x = Math.PI / 2; ei.scale.set(.65, 1, .65);
    bits.eyes.push(mesh(G.eye, eyeM, s * .14, .11, .38, h));
    const xe = new THREE.Group(); xe.position.set(s * .15, .12, .4); xe.rotation.y = s * .45; h.add(xe); xe.visible = false; // cartoon X eyes for the death pose
    [.785, -.785].forEach(a => { mesh(G.xbar, xM, 0, 0, 0, xe).rotation.z = a; });
    bits.xeyes.push(xe);
  });
  const tongue = mesh(G.tongue, tongueM, .07, -.12, .6, h); tongue.visible = false; bits.tongue = tongue;
  return h;
}
function buildFixed(type) { // things you shoot that aren't mice: the wind-up bench and the barricade lashings
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const bits = { eyes: [], xeyes: [], tongue: new THREE.Object3D(), feet: [] };
  if (type === 'bench') {
    mesh(new THREE.BoxGeometry(3, 1.4, 2.4), M(0x7a5230), 0, .7, 0, body);
    mesh(new THREE.BoxGeometry(3.2, .2, 2.6), M(0x5a3418), 0, 1.5, 0, body);
    const key = new THREE.Group(); key.position.set(0, 2.4, 0); body.add(key); bits.key = key;
    mesh(new THREE.CylinderGeometry(.12, .12, 1.2, 6), goldM, 0, -.3, 0, key);
    [-1, 1].forEach(s => mesh(new THREE.TorusGeometry(.38, .1, 6, 12), goldM, s * .42, .3, 0, key));
    for (let k = 0; k < 3; k++) { const t = mesh(new THREE.BoxGeometry(.5, .3, .8), M(0xb8bcc8, { metalness: .6, roughness: .4 }), -1 + k, 1.75, .6, body); t.rotation.y = rnd(-.4, .4); }
  } else { // a knot of red licorice
    mesh(new THREE.TorusGeometry(.45, .2, 6, 12), M(0xb3122e, { roughness: .5 }), 0, .8, 0, body);
    mesh(new THREE.SphereGeometry(.35, 8, 6), M(0x8a0e22, { roughness: .5 }), 0, .8, 0, body);
  }
  return { g, body, bits };
}
function buildMouse(type) {
  if (TYPES[type].fixed) return buildFixed(type);
  if (isShared(TYPES[type])) { const R = buildShared(TYPES[type]); return { g: R.g, body: R.body, bits: R.bits }; } // engine/bodies.js
  const T_ = TYPES[type], fur = furMats[type] || (furMats[type] = M(T_.col));
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const b = mesh(G.body, fur, 0, .62, 0, body); b.scale.set(.85, .8, 1.2);
  const tail = mesh(G.tail, pinkM, 0, .5, -1.15, body); tail.rotation.x = -1.2;
  const bits = { eyes: [], xeyes: [], tongue: null, feet: [] };
  [[-.3, .3], [.3, .3], [-.3, -.35], [.3, -.35]].forEach(([x, z]) => bits.feet.push(mesh(G.foot, pinkM, x, .1, z, body)));
  mouseHead(body, 0, .95, .62, fur, bits);
  if (type === 'gunner') { mesh(new THREE.CylinderGeometry(.2, .22, .34, 6), shakoM, 0, 1.36, .62, body); const m = mesh(G.sword, M(0x5a3418), .38, .78, .55, body); m.scale.set(1.4, 1.4, 1.2); }
  else if (type === 'tinker') { // goggles, a wrench, and a big wind-up key in its back
    [-1, 1].forEach(s => { const r = mesh(new THREE.TorusGeometry(.09, .03, 5, 10), goldM, s * .15, 1.08, .98, body); void r; });
    mesh(new THREE.BoxGeometry(.4, .04, .04), goldM, 0, 1.08, .96, body);
    const wr = mesh(G.sword, steelM, .5, .8, .6, body); wr.scale.set(2.2, 2.2, 1.4);
    const key = new THREE.Group(); key.position.set(0, .8, -.75); body.add(key); bits.key = key;
    mesh(new THREE.CylinderGeometry(.06, .06, .5, 6), goldM, 0, 0, -.2, key).rotation.x = Math.PI / 2;
    [-1, 1].forEach(s => mesh(new THREE.TorusGeometry(.2, .06, 5, 10), goldM, s * .22, 0, -.48, key));
    mesh(new THREE.BoxGeometry(.9, .55, .08), M(0x4a2a14), 0, .62, .1, body); // leather apron
  } else if (type === 'windup') { // a tin clockwork mouse with a key in its back: it runs at you and goes off
    const key = new THREE.Group(); key.position.set(0, .95, -.35); body.add(key); bits.key = key;
    mesh(new THREE.CylinderGeometry(.05, .05, .4, 6), goldM, 0, 0, 0, key);
    [-1, 1].forEach(s => mesh(new THREE.TorusGeometry(.16, .05, 5, 10), goldM, s * .17, .22, 0, key));
    const fuse = mesh(new THREE.SphereGeometry(.12, 6, 4), B(0xff6a3a), 0, .7, .95, body); bits.fuse = fuse;
  } else if (type === 'roller') { // a mouse running inside a cog, like a hamster wheel
    const wheel = new THREE.Group(); wheel.position.y = .95; body.add(wheel); bits.wheel = wheel;
    const ring = mesh(gearGeo(1.05, 16, .2, 0), darkBrass, 0, 0, 0, wheel); ring.rotation.y = Math.PI / 2;
    [-.35, .35].forEach(x => { const r = mesh(new THREE.TorusGeometry(.9, .06, 4, 16), brass, x, 0, 0, wheel); r.rotation.y = Math.PI / 2; });
  } else mesh(G.sword, steelM, .42, .72, .6, body);
  g.scale.setScalar(T_.s);
  return { g, body, bits };
}
const chuteTex = canvasTex(64, 64, (g) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#d4213a' : '#f6f0e4'; g.fillRect(i * 8, j * 8, 8, 8); } });
const chuteMat = new THREE.MeshStandardMaterial({ map: chuteTex, side: THREE.DoubleSide, roughness: .9 });
const mice = [];
function spawn(type, x, y, z, mode = 'sentry', zone = '') {
  if (mode === 'idle') mode = 'sentry';
  const T_ = TYPES[type];
  const { g, body, bits } = buildMouse(type); scene.add(g);
  const e = { type, T: T_, g, body, x, y, z, vy: 0, gs: null, ground: false, peak: y, hp: T_.hp, r: .7 * T_.s, h: 1.3 * T_.s, atk: .5, shoot: rnd(1.5, 3), dying: 0, side: 0, sideT: 0, stuck: 0, ph: Math.random() * 6, lunge: 0, hitT: 0,
    bits, dt: 0, mode, zone, face: rnd(0, 6.28), alertIn: -1, losT: rnd(0, .2), see: false, exT: 0, ex: null, zz: null, kb: null, edgeT: 0, chute: null, bobCD: 0 };
  g.position.set(x, y, z); g.rotation.y = e.face; mice.push(e);
  if (!T_.fixed) { STEALTH.join(e, { mode, yaw: e.face }); STEALTH.mark(e, 1.9); } // sight, hearing and the ? / ! / z (engine/stealth.js)
  if (mode === 'sleep') { body.rotation.z = 1.35; body.position.y = -.25; }
  return e;
}
function addChute(e) { // a handkerchief parachute
  const c = new THREE.Group(); c.position.y = 2.4; e.g.add(c);
  const canopy = mesh(new THREE.ConeGeometry(1.3, .8, 8, 1, true), chuteMat, 0, .4, 0, c); void canopy;
  const lm = new THREE.LineBasicMaterial({ color: 0xe0d8c8 });
  for (let k = 0; k < 4; k++) { const a = k / 4 * 6.283 + .4; c.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(Math.cos(a) * 1.25, 0, Math.sin(a) * 1.25), new THREE.Vector3(0, -1.6, 0)]), lm)); }
  e.chute = c;
}
function alertMouse(e, delay = 0) {
  if (e.dying || e.mode === 'alert') return;
  if (e.alertIn < 0 || e.alertIn > delay) e.alertIn = delay;
}
// a scripted alarm, a hit or a shot nearby: it knows where you are, and calls its own group (engine/stealth.js)
function becomeAlert(e) { if (e.T.fixed) return; e.alertIn = -1; if (e.mode !== 'alert') STEALTH.alert(e); e.seenT = 0; }
function onMouseAlert(e) { e.alertIn = -1; e.g.rotation.y = e.yaw; if (Math.hypot(e.x - P.x, e.y - P.y, e.z - P.z) < 35) sfx.alert(); }
function noiseAt(x, y, z, radius) { STEALTH.noise(x, y, z, radius); }
// walking while not alert: never off a ledge or up a step; stops and looks round from there instead
function stepTo(e, gx, gz, sp, dt) {
  const dx = gx - e.x, dz = gz - e.z, d = Math.hypot(dx, dz);
  if (d < .05 || !e.ground) return d;
  const st = Math.min(sp * dt, d), nx = e.x + dx / d * st, nz = e.z + dz / d * st, gh = groundAt(nx, nz, e.y + .01, e.r * .5).h;
  if (gh < e.y - .6) return 0;
  const px = e.x, pz = e.z; e.x = nx; e.z = nz; pushOut(e, e.r, e.y, e.h);
  if (Math.hypot(e.x - px, e.z - pz) < st * .2) { if ((e.stuck += dt) > 1) { e.stuck = 0; return 0; } } else e.stuck = 0;
  STEALTH.faceTo(e, Math.atan2(dx, dz), dt); return d;
}
// a mouse that spots you only calls its own group, and shots carry about 10 paces, so you meet them a group at a time
STEALTH.use({
  foes: () => mice, los: (ax, ay, az, bx, by, bz) => los(ax, ay, az, bx, by, bz), feet: e => e.y, eye: e => e.y + .9 * e.T.s,
  ignore: e => !!e.T.fixed, walk: stepTo, lookout: false, muffle: .6,
  keepAlert: e => e.type === 'tinker' || e.zone === 'para' || e.zone === 'base' || phase === 'ride',
  mates: e => e.grp ? mice.filter(o => o.grp === e.grp && !o.T.fixed && Math.hypot(o.x - e.x, o.y - e.y, o.z - e.z) < 12 && los(e.x, e.y + 1, e.z, o.x, o.y + 1, o.z)) : [],
  onAlert: onMouseAlert, onWake: e => { e.body.rotation.z = 0; e.body.position.y = 0; }, hideName: 'in cover'
});
// cartoon death: hop up, flip onto the back with feet in the air, X eyes and tongue out, then fade away
const DEATH = 2.7;
function deathPose(e, dt) {
  if (e.T.fixed) { const t = (e.dt += dt), k = Math.max(0, 1 - t / .7); e.g.scale.set(k, k * .4 + .01, k); e.g.position.y = e.y; e.dt = t < .7 ? t : DEATH; return; }
  const t = (e.dt += dt), hop = Math.min(t / .5, 1), f = hop * hop * (3 - 2 * hop);
  e.g.position.set(e.x, e.y + (t < .5 ? (6 * t - 12 * t * t) * (1.6 / (1 + e.T.s * .6)) : 0), e.z);
  const land = t > .5 && t < .75 ? Math.sin((t - .5) / .25 * Math.PI) * .12 : 0; // little bounce on landing
  e.body.rotation.set(0, 0, f * Math.PI + (t > .5 ? Math.sin(t * 9) * .05 * Math.max(0, 1.6 - t) : 0));
  e.body.position.set(0, f * 1.22 + land, 0);
  e.bits.feet.forEach((ft, k) => { ft.position.y = (ft.userData.y0 ?? .1) - (t > .45 && t < 1.9 ? Math.max(0, Math.sin(t * 26 + k * 1.9)) * .09 : 0); });
  const tg = e.bits.tongue; tg.scale.y = Math.min(1, Math.max(.01, (t - .35) * 4)); tg.rotation.z = Math.sin(t * 5) * .18; tg.rotation.x = .25;
  if (t > 1.9) { const op = Math.max(0, 1 - (t - 1.9) / .8); e.g.traverse(o => { if (o.material && !o.isSprite) o.material.opacity = op; }); }
}
const liveMice = () => mice.filter(m => !m.dying && !m.T.fixed).length;
function blast(x, y, z, r, dmg, from) { // a wind-up mouse going off: hurts you, and knocks over any mouse close by
  burst(new THREE.Vector3(x, y + .6, z), 0xffb060, 18, 7, 1.1); burst(new THREE.Vector3(x, y + .6, z), 0xb8bcc8, 8, 5, .9);
  sfx.pop(); P.shake = Math.max(P.shake, .2);
  if (Math.hypot(P.x - x, P.y + .9 - (y + .6), P.z - z) < r + .4) { const d = Math.hypot(P.x - x, P.z - z) || 1; P.kx = (P.x - x) / d * 8; P.kz = (P.z - z) / d * 8; hurtPlayer(dmg, 'mice', 'wind-up mouse'); }
  for (const o of mice) if (o !== from && !o.dying && Math.hypot(o.x - x, o.y - y, o.z - z) < r) damage(o, 3, new THREE.Vector3(o.x, o.y + .6, o.z));
}
function tinkerBrain(e, dt, dh, ux, uz) {
  e.dashCD = (e.dashCD ?? 4) - dt; e.callT = (e.callT ?? 14) - dt;
  if (e.bits.key) e.bits.key.rotation.z += dt * (e.mad ? 9 : 4);
  if (!e.mad && e.hp < e.T.hp / 2) { e.mad = true; banner('The Tinker is wound up!', 'Faster charges, more saws', 2.2); sfx.roar(); }
  if (e.stun > 0) { e.stun -= dt; e.body.rotation.z = Math.sin(e.stun * 20) * .2; return { mx: ux, mz: uz, sp: 0, go: false }; }
  if (e.callT <= 0) { // whistles more mice up out of the hatch
    e.callT = e.mad ? 12 : 15;
    if (liveMice() < 8) for (let k = 0; k < 2; k++) { const m = spawn(k ? 'windup' : (e.mad ? 'roller' : 'scout'), HATCH.x + rnd(-.8, .8), 0, HATCH.z + rnd(-.8, .8), 'idle', 'base'); m.vy = 7; alertMouse(m, .2 + k * .2); }
    sfx.roar(); hint('The Tinker whistles up more mice from the hatch', 1800);
  }
  if (e.wind > 0) { // rears up before a charge: the moment to shoot or sidestep
    e.wind -= dt; e.body.scale.set(1 + Math.sin(e.wind * 30) * .06, 1.15, 1);
    if (e.wind <= 0) { e.wind = 0; e.dash = .7; e.dx = ux; e.dz = uz; }
    return { mx: ux, mz: uz, sp: 0, go: false };
  }
  if (e.dash > 0) { e.dash -= dt; if (e.dash <= 0) { e.dash = 0; e.dashCD = e.mad ? 3 : 4.5; } return { mx: e.dx, mz: e.dz, sp: e.mad ? 16 : 13, go: true }; }
  if (e.see && dh > 4 && dh < 20 && e.dashCD <= 0 && P.y - e.y < 1.5) { e.wind = .65; sfx.roar(); e.shoot = Math.max(e.shoot, 1); return { mx: ux, mz: uz, sp: 0, go: false }; }
  return e.mad ? { mx: ux, mz: uz, sp: e.T.spd * 1.35, go: true } : null;
}
function updBoss() { bossBar(boss ? Math.max(0, boss.hp / boss.T.hp) : null); }

/* ---------- projectiles & pickups ---------- */
const shots = [], nutGeo = new THREE.IcosahedronGeometry(.28, 0), nutM = M(0x7a4a22), lumpGeo = new THREE.BoxGeometry(.6, .6, .6), lumpM = M(0xffffff, { emissive: 0x2a2418, roughness: .35 });
function throwAt(e, spread = 0, big = false) {
  const from = new THREE.Vector3(e.x, e.y + 1.1 * e.T.s, e.z);
  const to = new THREE.Vector3(P.x, P.y + 1, P.z);
  const d = to.sub(from).normalize(); d.applyAxisAngle(new THREE.Vector3(0, 1, 0), spread);
  const m = mesh(big ? lumpGeo : nutGeo, big ? lumpM : nutM, from.x, from.y, from.z);
  shots.push({ m, v: d.multiplyScalar(big ? 15 : 17), life: 5, dmg: big ? 9 : 8, r: big ? .55 : .3, src: big ? 'sugar lump' : 'nut' });
}
const sawGeo = gearGeo(.65, 10, .14, 3);
function throwSaw(e, spread = 0) { // a spinning cog that rolls across the floor: jump it or step aside
  const dx = P.x - e.x, dz = P.z - e.z, l = Math.hypot(dx, dz) || 1, a = Math.atan2(dx, dz) + spread;
  const g = new THREE.Group(); g.position.set(e.x + Math.sin(a) * 1.4, .66, e.z + Math.cos(a) * 1.4); g.rotation.y = a + Math.PI / 2; scene.add(g);
  const inner = mesh(sawGeo, steelM, 0, 0, 0, g);
  shots.push({ m: g, inner, v: new THREE.Vector3(Math.sin(a), 0, Math.cos(a)).multiplyScalar(12), life: 3.2, dmg: 12, r: .65, saw: true, src: 'cog' });
  sfx.saw(); void l;
}
const bulletGeo = new THREE.BoxGeometry(.12, .12, .7), bulletM = B(0xffd27a);
function ratShot(e) {
  e.g.updateMatrixWorld(true); const from = e.bits.muzzle.localToWorld(new THREE.Vector3(0, 0, .95));
  const to = new THREE.Vector3(P.x, P.y + 1.1, P.z); const d = to.sub(from).normalize();
  d.x += rnd(-.035, .035); d.y += rnd(-.02, .02); d.z += rnd(-.035, .035); d.normalize();
  const m = mesh(bulletGeo, bulletM, from.x, from.y, from.z); m.lookAt(from.clone().add(d));
  shots.push({ m, v: d.multiplyScalar(38), life: 3, dmg: 7, r: .25, bullet: true, src: 'rat bullet' });
  burst(from, 0xffc060, 5, 3, .7, .5); sfx.ratShot();
}

/* ---------- combat ---------- */
let slashBack = null;
// the sabre sweeps a wide arc and knocks mice back: off a ledge, or off a weight, is a long way down
// corks: fly from the muzzle to whatever they hit, then bounce and roll away
function damage(e, n, at, info) {
  // a blade from behind, or on a sleeper, takes a mouse down without a sound (engine/stealth.js)
  if (info && info.kind === 'melee' && !e.T.fixed && e.type !== 'tinker' && e.type !== 'windup' && STEALTH.unaware(e)) { score += 250; hint('Silent takedown +250', 1400); kill(e); noiseAt(e.x, e.y, e.z, STEALTH.T.takedown); return; }
  if (info && !e.T.fixed) knock(e, info, info.kind === 'pellet' ? 6 : e.type === 'tinker' ? .3 : 1);
  e.hp -= n; e.hitT = .12; burst(at, 0xf3ead6, 6, 4, .8);
  if (e.mode !== 'alert') becomeAlert(e);
  if (e === boss) updBoss();
  if (e.hp <= 0) kill(e);
}
function kill(e, quiet) {
  if (e.dying) return;
  e.dying = 1; e.dt = 0; if (!quiet) { score += e.T.pts; if (!e.T.fixed) kills++; if (!e.T.fixed) sfx.squeak(); }
  if (e.T.fixed) { burst(new THREE.Vector3(e.x, e.y + 1, e.z), e.T.col, 14, 6, 1.1); sfx.clunk(); fixedDown(e); updHud(); return; }
  if (e.type === 'windup' && !quiet) blast(e.x, e.y, e.z, 2.4, e.T.boom, e);
  if (e.ex) e.ex.visible = false; if (e.mark) e.mark.visible = false;
  if (e.bits.glint) e.bits.glint.visible = false; e.aim = 0; if (e.T.shooter) shooterStop(e);
  if (e.zz) { e.g.remove(e.zz); e.zz = null; }
  if (e.chute) { e.g.remove(e.chute); e.chute = null; }
  // own copies of the materials so this one mouse can fade out alone
  e.g.traverse(o => { if (o.material && !o.isSprite) { o.material = o.material.clone(); o.material.transparent = true; } });
  e.bits.eyes.forEach(m => m.visible = false); e.bits.xeyes.forEach(m => m.visible = true);
  e.bits.tongue.visible = true; e.bits.tongue.scale.y = .01;
  e.body.scale.setScalar(1); e.body.position.set(0, e.body.position.y, 0); e.lunge = 0;
  burst(new THREE.Vector3(e.x, e.y + .6 * e.T.s, e.z), e.T.col, 6, 4, e.T.s * .8);
  if (!quiet && Math.random() < .14 && e.type !== 'tinker') dropPlum(e.x, e.z, e.y);
  if (!quiet) KIT.drop(e);
  if (e === boss) bossDown(e);
  updHud();
}
const fallHurt = d => d > 11 ? Math.round((d - 11) * 2.4) : 0;

/* ---------- the mission ---------- */
const OBJ = {
  jam1: 'Pry the lollipop out of the wheels behind the dial',
  down1: 'The rack has dropped. Climb down it to the chime gallery',
  gallery: 'Cross the chime rail and free the escapement',
  wheel: 'Ride the lantern wheel down into the works',
  jam3: 'Pry the candy cane out of the great wheel',
  ready: 'Hop onto a weight in the floor and ride it down',
  ride: 'Ride the weights down. Hop across if yours drops too fast',
  barricade: n => `Cut the licorice lashings that hold the barricade (${n} of 3)`,
  ride2: 'Stay on a weight and ride it the rest of the way down',
  base: 'Beat the Tinker Rat',
  key: "Grab the Tinker's hatch key",
  hatch: "Open the mice's hatch and climb down",
  out: 'Down the hatch'
};
// who stands where
const SPAWNS = {
  // [type, x, y, z, mode, facing, group]. A mouse that spots you only calls its own group, and shots carry about
  // 10 paces, so you meet the mice a group of one to three at a time as you go down, with crates to duck behind.
  // The loft is the warm-up: one mouse by the bell on the way to the dial, a pair over by the rack who come when
  // it drops, and one asleep up by the sabre. No guns yet.
  loft: [['mouse', -2, F1, 0, 'idle', 1.57, 'l1'],
    ['mouse', 11, F1, -1.5, 'idle', 1.6, 'l2'], ['scout', 10.5, F1, 2.5, 'idle', 1.4, 'l2'],
    ['mouse', -8, F1 + 4.8, 8.1, 'sleep', 0, 'l3']],
  // the gallery brings the first gun: one up on the hammer frame while you cross the beam
  gallery: [['mouse', 12, F2, -5, 'idle', 3.14, 'g1'], ['mouse', -3, PIT, 5, 'idle', undefined, 'g2'], ['mouse', 2, PIT, 3, 'idle', undefined, 'g2'],
    ['gunner', -2.5, F2 + 4.6, 8.3, 'idle', undefined, 'g3'], ['gunner', -9, F2, -6, 'idle', undefined, 'g4'], ['mouse', -12, F2, 7.8, 'idle', undefined, 'g4']],
  // the works: rollers, the wind-up bench and a rat, still in small groups spread round the floor
  works: [['mouse', 1, 68, -1.8, 'idle', undefined, 'w1'], ['gunner', 4.8, 68, -.6, 'idle', undefined, 'w1'],
    ['scout', -2, SEAT, -8, 'idle', undefined, 'w2'], ['roller', .5, SEAT, -8.2, 'idle', undefined, 'w2'], ['gunner', 3.5, SEAT, -7.8, 'idle', undefined, 'w3'],
    ['gunner', 12.2, 58.6, -7.4, 'idle', undefined, 'w4'], ['mouse', -5, SEAT, 4, 'idle', undefined, 'w5'], ['roller', 8, SEAT, 7.6, 'idle', undefined, 'w6'],
    ['mouse', -12.5, SEAT, -1.5, 'sleep', undefined, 'w7'], ['bench', BENCH.x, BENCH.y, BENCH.z]],
  barricade: [['lash', LASHES[0][0], BAR.y, LASHES[0][1]], ['lash', LASHES[1][0], BAR.y, LASHES[1][1]], ['lash', LASHES[2][0], BAR.y, LASHES[2][1]],
    ['mouse', 5, BAR.y, -4], ['gunner', 9, BAR.y, -7], ['rat', -9, BAR.y, -6], ['scout', 4, BAR.y, 5.5]],
  trunk: [['captain', -12.8, 46, -4], ['gunner', 12.8, 39, -3], ['mouse', -3, 29, -8.2], ['gunner', 3, 29, -8.2], ['scout', 6.5, 49, 8.2], ['gunner', -12.8, 36, 6.6], ['gunner', -12.8, 20, 1], ['gunner', 12.8, 13, -2]],
  base: [['mouse', 7, 0, -2.5, 'idle', 1.6], ['captain', 9, 2, -8.2, 'idle', .3], ['scout', 11.5, 0, 5.5, 'idle', 1.6], ['roller', 6, 0, 4.8, 'idle', 1.6]]
};
const PLUMS = { loft: [[-7, F1, -6.5]], gallery: [[-8.6, F2, -7.4]], works: [[-12.5, SEAT, 4.5]], barricade: [[6, BAR.y, -6]], trunk: [[0, 29, -8.2]], base: [[2, 0, -3], [-12, 0, .5], [12.4, 0, -6]] };
function spawnSet(zone) {
  SPAWNS[zone].forEach(([t, x, y, z, mode, face, grp]) => { const e = spawn(t, x, y, z, TYPES[t].fixed ? 'fixed' : mode || 'sentry', zone); e.grp = grp || zone; if (face !== undefined) { e.face = e.yaw = e.hyaw = face; e.g.rotation.y = face; } if (t === 'lash') e.lash = LASHES.findIndex(l => l[0] === x && l[1] === z); if (t === 'bench') e.spawnT = 3; });
  (PLUMS[zone] || []).forEach(([x, y, z]) => dropPlum(x, z, y, true));
}
let stage = 0, leg = 0, legT = 0, rackT = 0, lashLeft = 3, ham = 0, hitCD = 0, escT = 0;
const benchSolid = box(10.3, 13.3, SEAT, SEAT + 1.6, -1.2, 1.2);
const HOME = new Map(); [...barSolids, benchSolid, grate].forEach(s => HOME.set(s, [(s.x0 + s.x1) / 2, (s.y0 + s.y1) / 2, (s.z0 + s.z1) / 2]));
const goHome = s => { const h = HOME.get(s); moveBox(s, h[0], h[1], h[2]); s.dx = s.dy = s.dz = 0; s.vy = 0; if (s.m) s.m.visible = true; };
const goAway = s => { const h = HOME.get(s); moveBox(s, h[0], -90, h[2]); s.dx = s.dy = s.dz = 0; if (s.m) s.m.visible = false; };

function setPhase(p) {
  phase = p; setObjective(p === 'barricade' ? OBJ.barricade(3 - lashLeft) : OBJ[p]);
  const ring = { jam1: [JAM1.stand.x, JAM1.stand.y, JAM1.stand.z], gallery: [JAM2.stand.x, F2, JAM2.stand.z], jam3: [JAM.stand.x, SEAT, JAM.stand.z], hatch: [HATCH.x, 0, HATCH.z] }[p];
  markRing.visible = !!ring; if (ring) markRing.position.set(ring[0], ring[1] + .05, ring[2]);
}
function target() {
  if (phase === 'jam1') return { x: JAM1.stand.x, y: JAM1.stand.y, z: JAM1.stand.z };
  if (phase === 'down1') return { x: 10, y: rack.y1, z: 6 };
  if (phase === 'gallery') return { x: JAM2.stand.x, y: F2, z: JAM2.stand.z };
  if (phase === 'wheel') return P.y > 72 ? { x: LW.x, y: F2, z: LW.z } : { x: -8.6, y: 66.4, z: -1 };
  if (phase === 'jam3') return { x: JAM.stand.x, y: SEAT, z: JAM.stand.z };
  if (phase === 'ready') { let b = null, bd = 1e9; for (const w of weights) { const d = Math.hypot(w.x - P.x, w.z - P.z); if (d < bd) { bd = d; b = w; } } return { x: b.x, y: b.top, z: b.z }; }
  if (phase === 'barricade') { let b = null, bd = 1e9; for (const e of mice) if (e.type === 'lash' && !e.dying) { const d = Math.hypot(e.x - P.x, e.z - P.z); if (d < bd) { bd = d; b = e; } } return b ? { x: b.x, y: b.y, z: b.z } : null; }
  if (phase === 'base' && boss) return { x: boss.x, y: boss.y, z: boss.z };
  if (phase === 'key') return { x: keyG.position.x, y: 0, z: keyG.position.z };
  if (phase === 'hatch') return { x: HATCH.x, y: 0, z: HATCH.z };
  return null;
}
function saveCheckpoint(i) { SAVE.checkpoint({ i }); flags[i].set(true); }
function freeHands() { // jam 1: the motion work turns, the hands sweep up to twelve and the strike rack drops
  stage = 1; handTo = 60; rackT = 0; score += 500; sfx.clunk();
  lollyFly = { v: new THREE.Vector3(rnd(-1, 1), 5, 6), t: 0 };
  banner('The hands are moving!', 'The strike rack is dropping. Climb down it to the gallery', 3.2);
  setPhase('down1'); noiseAt(P.x, P.y, P.z, 26);
}
function freeEscapement() { // jam 2: the escapement ticks, the mice's planks fly off and the lantern wheel turns
  stage = 2; score += 750; sfx.clunk();
  cubeFly = { v: new THREE.Vector3(2, 6, -5), t: 0 };
  goAway(grate); grateG.visible = false; burst(new THREE.Vector3(-12, F2, -1), 0x9a6a3a, 20, 7, 1.4, 1.2);
  banner('The escapement is ticking!', 'The lantern wheel is turning. Ride a cradle down into the works', 3.4);
  setPhase('wheel'); saveCheckpoint(0);
}
function unjam() { // jam 3: the great wheel turns and the whole clock runs
  stage = 3; clockRun = true; swinging = true; pendT = 0; score += 1000; sfx.clunk();
  caneFly = { v: new THREE.Vector3(7, 6, rnd(-1, 1)), t: 0 };
  P.shake = Math.max(P.shake, .3);
  banner('The clock is running!', 'Its weights will drop now. Hop onto one and ride it down', 3.4);
  setPhase('ready'); noiseAt(P.x, P.y, P.z, 30); saveCheckpoint(1);
}
function startLeg(n) {
  riding = true; leg = n; legT = 0; bongs = n ? 6 : 0; paraT = n ? 3 : 5;
  if (!n) { setPhase('ride'); score += 250; banner('Hold on!', 'The clock is striking midnight', 2.6); sfx.creak(); for (const e of mice) if (e.zone === 'trunk' || e.zone === 'barricade') alertMouse(e, rnd(.6, 2.4)); }
  else setPhase('ride2');
}
function fixedDown(e) {
  if (e.type === 'lash') {
    lashVis[e.lash].visible = false; lashLeft--; score += 250;
    if (lashLeft > 0) { if (phase === 'barricade') setPhase('barricade'); hint(`Lashing cut: ${lashLeft} to go`, 1500); }
    else { barT = 3.5; banner('It\'s giving way!', 'Get back on a weight before the barricade falls', 3); sfx.creak(); if (phase === 'barricade') setObjective('Get back on a weight before the barricade falls'); }
  } else if (e.type === 'bench') { goAway(benchSolid); hint('Wind-up bench smashed', 1600); }
}
function collapse() { // the barricade drops away down the trunk
  barFall = 1.4; sfx.rumble(); P.shake = Math.max(P.shake, .4);
  barSolids.forEach(s => { s.vy = rnd(-2, 0); });
  for (const e of mice) if (e.zone === 'barricade' && !e.dying && !e.T.fixed && e.y < BAR.y + 1) e.peak = 99;
}
function enterBase() {
  if (!rideDone) { rideDone = true; riding = false; weights.forEach(w => setWeight(w, WBOT)); }
  barSolids.forEach(goAway); lashVis.forEach(v => v.visible = false); barT = 0; barFall = 0;
  setPhase('base'); saveCheckpoint(2); score += 1000; spawnBoss();
  for (const e of mice) if (e.zone === 'base') alertMouse(e, rnd(.3, 1.2));
}
function spawnBoss(wait) {
  boss = spawn('tinker', 8, 0, -1, 'idle', 'base'); boss.face = boss.yaw = boss.hyaw = boss.g.rotation.y = 1.6; boss.shoot = 2.5;
  if (wait) alertMouse(boss, wait); else becomeAlert(boss);
  updBoss(); sfx.roar();
  banner('The Tinker Rat', 'He keeps the key to the mice\'s hatch. Lure him into the pendulum', 3.2);
}
function bossDown(e) {
  boss = null; bossBar(null); keyOn = true;
  keyG.position.set(clamp(e.x, -12, 12), 1.2, clamp(e.z, -7.5, 5)); keyG.visible = true;
  banner('The Tinker is down', 'Grab his key', 2.4); setPhase('key');
}
function openHatch() {
  sfx.clunk(); hatchHole.visible = true; phase = 'out'; outT = 1.8; setObjective(OBJ.out); touchBtn('use').hidden = true; useBar(null);
  const w = $('flashW'); w.style.background = '#000'; w.style.transition = 'opacity 1.6s'; w.style.opacity = 1;
  banner('Down the hatch!', 'On to the mice\'s warren', 2);
}
function paratrooper() { // mice drop in from above on handkerchief parachutes
  const y = Math.min(P.y + 15, SEAT - 2), x = clamp(P.x + rnd(-1.6, 1.6), -12, 12), z = clamp(P.z + rnd(-1.6, 1.6), -7, 7);
  const e = spawn(Math.random() < .35 ? 'windup' : Math.random() < .5 ? 'scout' : 'mouse', x, y, z, 'idle', 'para'); addChute(e); becomeAlert(e); e.peak = y;
  paraN++; if (paraN === 1) hint('Mice are parachuting in!', 2000);
}

/* ---------- game flow ---------- */
function setStage(n) { // put the clock's moving parts where they'd be once n jams are out
  stage = n; clockRun = n >= 3; swinging = n >= 3; pendT = 0; pend.rotation.z = 0; updBobPos();
  setHands(n >= 1 ? 60 : 59); handTo = handMin;
  moveBox(rack, 10, n >= 1 ? RACK_DOWN : RACK_UP, 6); rackT = n >= 1 ? 9 : 0;
  if (n >= 2) { goAway(grate); grateG.visible = false; } else { goHome(grate); grateG.visible = true; }
  lolly.visible = n < 1; sugarCube.visible = n < 2; sugarCube.position.set(JAM2.x, JAM2.y, JAM2.z); cubeFly = null; lollyFly = null;
  if (n < 1) resetLolly(); resetCane(); cane.visible = n < 3;
  solids.forEach(s => { s.dx = s.dy = s.dz = 0; });
}
function resetWorld() {
  riding = false; rideDone = false; rideT = 0; leg = 0; legT = 0; bongs = 0; paraN = 0; paraT = 0; keyOn = false; hasKey = false; keyG.visible = false;
  lashLeft = 3; barT = 0; barFall = 0; barSolids.forEach(goHome); lashVis.forEach(v => v.visible = true); goHome(benchSolid);
  weights.forEach(w => { setWeight(w, WTOP); w.s.dy = 0; });
  lwA = Math.PI / 2; placeCradles();
  setStage(0);
  hatchLid.rotation.z = 0; hatchHole.visible = false; pickup.visible = true; flags.forEach(f => f.set(false));
  useT = 0; outT = 0; slashBack = null; useBar(null); touchBtn('use').hidden = true;
  const w = $('flashW'); w.style.transition = 'none'; w.style.opacity = 0; w.style.background = '';
}
/* ---------- the mission's hooks into the engine ---------- */
LEVEL.targets = () => foeTargets(mice, { cy: e => e.T.fixed ? 1 : .8 * e.T.s });
LEVEL.onShot = (g, G) => noiseAt(P.x, P.y, P.z, Math.min(G.noise, 10)); // shots carry a short way in here, so a fight doesn't wake the next group
LEVEL.onNoise = (p, r) => noiseAt(p.x, p.y, p.z, r);
Object.assign(LEVEL.kit, {
  spots: () => [{ x: CP[0].x, y: CP[0].y, z: CP[0].z }, { x: POP.x + 1.5, y: POP.y, z: POP.z }, { x: CP[1].x, y: CP[1].y, z: CP[1].z }, { x: JAM.stand.x, y: SEAT, z: JAM.stand.z }],
  placed: () => [['gren', CP[0].x - 1.2, CP[0].y, CP[0].z + .4], ['musket', POP.x + 1.6, POP.y, POP.z + 1], ['trap', CP[1].x + 1.2, CP[1].y, CP[1].z], ['popgun', CP[1].x - 1, CP[1].y, CP[1].z + 1.2]]
});
for (const m of scene.children.slice()) if (m.isMesh && m.material === crateM && !sacks.some(s => s.m === m)) crateHide(m); // the crates are hiding places
LEVEL.reset = (cpd, cp) => {
  mice.forEach(e => scene.remove(e.g)); mice.length = 0;
  shots.forEach(s => scene.remove(s.m)); shots.length = 0;
  boss = null; bossBar(null);
  resetWorld();
  placePlayer(ENTRY.x, ENTRY.y, ENTRY.z, -Math.PI / 2, -.05); P.bobCD = 0;
  if (cpd) { // back at the flag with the clock as it was
    const c = CP[cpd.i];
    placePlayer(c.x, c.y, c.z, c.yaw);
    pickup.visible = !P.has.pep;
    for (let k = 0; k <= cpd.i; k++) flags[k].set(true);
    if (cpd.i === 0) { setStage(2); ['works', 'barricade', 'trunk', 'base'].forEach(spawnSet); setPhase('wheel'); banner('Back at the checkpoint', 'Ride the lantern wheel down into the works', 2.6); }
    else if (cpd.i === 1) { setStage(3); ['barricade', 'trunk', 'base'].forEach(spawnSet); setPhase('ready'); banner('Back at the checkpoint', 'Hop onto a weight and ride it down', 2.6); }
    else {
      setStage(3); rideDone = true; weights.forEach(w => { setWeight(w, WBOT); w.s.dy = 0; });
      barSolids.forEach(goAway); lashVis.forEach(v => v.visible = false); lashLeft = 0;
      spawnSet('base'); setPhase('base'); spawnBoss(4); // the mice down here notice you once you move in, or once the Tinker sounds off
    }
  } else {
    Object.keys(SPAWNS).forEach(spawnSet);
    setPhase('jam1'); banner('Inside the Clock', 'Free the hands behind the dial', 3); sfx.rumble();
  }
};
LEVEL.onPause = () => { using = false; };
function fmt(t) { const s = Math.floor(t); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
LEVEL.endText = (won, why) => {
  if (won) score += 2000 + Math.round(P.hp) * 20;
  return won ? { title: 'Through the Clock!', text: `Midnight struck, and you came out the bottom of the clock after ${fmt(time)}. ${kills} mice routed.` }
    : why === 'fall' ? { title: 'A long way down', text: 'That drop was too far for a wooden soldier. Ride the weights, or hop down the ledges a bit at a time.' }
    : why === 'pendulum' ? { title: 'Knocked flat', text: 'The pendulum swings low at the bottom of the clock. Keep out of its path, and let the Tinker walk into it instead.' }
    : why === 'hammer' ? { title: 'Rung like a bell', text: 'The chime hammers come round in a wave. Wait for one to pass, then run under it.' }
    : { title: 'Dragged off', text: `The mice carried you off after ${fmt(time)} in the clock.` };
};
LEVEL.debug = () => ({ mice, setPhase, freeHands, freeEscapement, unjam, enterBase, openHatch, CP, JAM1, JAM2, JAM, HATCH, weights, get phase() { return phase; }, get boss() { return boss; } });
LEVEL.menuCam = t => { t *= .15; camera.position.set(Math.sin(t) * 8, 101.5, 3 + Math.cos(t) * 2); camera.lookAt(0, 98, -6); updateClock(1 / 60); };

/* ---------- depth gauge: the clock in profile, and you in it ---------- */
const gc = $('gauge'), gg = gc.getContext('2d');
const GY = y => 154 - y / (ROOF + 2) * 148, GX = x => 20 + x / XW * 10;
function drawGauge() {
  gg.clearRect(0, 0, 40, 160);
  gg.fillStyle = '#3a2414'; gg.fillRect(6, GY(ROOF), 28, GY(SEAT - 1) - GY(ROOF)); gg.fillRect(9, GY(SEAT - 1), 22, GY(0) - GY(SEAT - 1)); gg.fillRect(6, GY(4), 28, GY(0) - GY(4));
  gg.fillStyle = '#6a4424'; [F1, F2, SEAT].forEach(y => gg.fillRect(6, GY(y), 28, 1)); if (lashLeft > 0 || barT > 0) gg.fillRect(9, GY(BAR.y), 22, 1);
  gg.strokeStyle = '#e8b84a66'; gg.lineWidth = 1; gg.beginPath(); gg.arc(20, GY(DIAL.y), 4, 0, 6.3); gg.stroke();
  gg.fillStyle = '#c9a040'; for (const w of weights) gg.fillRect(GX(w.x) - 1.5, GY(w.top), 3, GY(w.top - WH) - GY(w.top));
  const t = target();
  if (t) { gg.fillStyle = (time * 3 | 0) % 2 ? '#ffd24a' : '#ff6b4a'; gg.fillRect(GX(t.x) - 2, GY(t.y) - 2, 4, 4); }
  gg.fillStyle = '#fff'; gg.beginPath(); gg.arc(GX(P.x), GY(P.y + 1), 3, 0, 6.3); gg.fill();
}

/* ---------- main loop ---------- */
let gaugeT = 0, pryT = 0;
const hamHead = (h) => { const a = h.piv.rotation.x; return { y: h.piv.position.y - h.L * Math.cos(a), z: h.piv.position.z - h.L * Math.sin(a), dir: -Math.sign(Math.cos((ham / HAM.per + h.ph / (Math.PI * 2)) * Math.PI * 2)) || 1 }; };
function updateClock(dt) {
  for (const s of solids) s.dx = s.dy = s.dz = 0;
  if (swinging) pendT += dt;
  pend.rotation.z = pendAngle(); updBobPos();
  // the escapement: ticks with the pendulum once the clock runs, and on its own once it's freed
  if (stage >= 2) {
    const ph = swinging ? pendT / PEND.per : (escT += dt) / 1.6, side = Math.sign(Math.cos(ph * Math.PI * 2));
    anchor.rotation.x = side * .18 * smooth(Math.abs(Math.cos(ph * Math.PI * 2)) * 3);
    if (side !== tickSide) { tickSide = side; const near = P.y > 74 || (swinging && (P.y > 50 || P.y < 14)); if (near) (side > 0 ? sfx.tick : sfx.tock)(); escape.rotation.z -= Math.PI * 2 / 30; }
  }
  for (const g of gears) if (g.stage <= stage) g.m.rotation.z += g.w * dt;
  if (handMin < handTo) setHands(Math.min(handTo, handMin + dt * .5));
  if (stage >= 1 && rackT < 9) { // the strike rack drops into place, a jolt at a time
    rackT += dt; const k = smooth(rackT / 2.4), y = RACK_UP + (RACK_DOWN - RACK_UP) * k;
    moveBox(rack, 10, y, 6); if (rackT < 2.4 && (rackT * 6 | 0) !== ((rackT - dt) * 6 | 0)) sfx.cock();
  }
  if (stage >= 2) { lwA += LW.w * dt; placeCradles(); }
  // the chime hammers: the mice have the chime barrel running, so they swing whatever the clock is doing
  ham += dt;
  for (const h of HAMMERS) {
    const ph = (ham / HAM.per + h.ph / (Math.PI * 2)) * Math.PI * 2;
    h.piv.rotation.x = HAM.A * Math.sin(ph);
    const c = Math.sign(Math.cos(ph)); if (c !== h.last) { h.last = c; if (P.y > PIT - 2 && P.y < F1) sfx.ding(h.x); }
  }
  if (lollyFly) { lollyFly.t += dt; lollyFly.v.y -= 20 * dt; lolly.position.addScaledVector(lollyFly.v, dt); lolly.rotation.x += dt * 8; if (lollyFly.t > 1.6) { lolly.visible = false; lollyFly = null; } }
  if (cubeFly) { cubeFly.t += dt; cubeFly.v.y -= 20 * dt; sugarCube.position.addScaledVector(cubeFly.v, dt); sugarCube.rotation.x += dt * 9; if (cubeFly.t > 1.6) { sugarCube.visible = false; cubeFly = null; } }
  if (caneFly) { caneFly.t += dt; caneFly.v.y -= 20 * dt; cane.position.addScaledVector(caneFly.v, dt); cane.rotation.z += dt * 9; cane.rotation.y += dt * 4; if (caneFly.t > 2.5) { cane.visible = false; caneFly = null; } }
  // the weights: two legs of the ride, with the barricade in between
  if (riding) {
    legT += dt;
    weights.forEach((w, i) => setWeight(w, weightTop(i, leg, legT)));
    while (bongs < (leg ? 12 : 6) && legT >= LEG[leg].bong(bongs - (leg ? 6 : 0))) { // the clock strikes twelve; the middle weight lurches down with every chime
      bongs++; sfx.bong(); P.shake = Math.max(P.shake, .12);
      if (bongs === 12) banner('Midnight!', 'Keep going down', 2);
    }
    if (legT >= LEG[leg].dur) {
      riding = false; weights.forEach(w => setWeight(w, LEG[leg].to));
      if (leg === 1) rideDone = true;
      else if (lashLeft > 0 || barT > 0 || barFall > 0) { if (lashLeft > 0) { setPhase('barricade'); banner('The mice\'s barricade!', 'Cut the three licorice lashings to drop it', 3); } }
      else startLeg(1);
    }
  }
  if ((riding || phase === 'barricade') && state === 'play' && (paraT -= dt) <= 0 && paraN < 7 && liveMice() < 14) { paraT = phase === 'barricade' ? rnd(7, 9) : rnd(4.5, 6.5); paratrooper(); }
  if (barT > 0 && (barT -= dt) <= 0) collapse();
  if (barFall > 0) {
    barFall -= dt;
    barSolids.forEach(s => { s.vy -= 30 * dt; const h = HOME.get(s), cy = (s.y0 + s.y1) / 2; moveBox(s, h[0], cy + s.vy * dt, h[2]); });
    if (barFall <= 0) { barSolids.forEach(goAway); if (phase === 'barricade' || (!riding && !rideDone && leg === 0 && legT >= LEG[0].dur)) startLeg(1); }
  }
}
LEVEL.world = solidWorld(carry, (e, drop) => { const dmg = fallHurt(drop); if (dmg) { P.shake = Math.max(P.shake, .35); sfx.thud(); hurtPlayer(dmg, 'fall', 'fall ' + drop.toFixed(1)); if (state === 'play') hint('Oof. That was a long drop', 1500); return true; } });
function physMouse(e, dt) {
  carry(e, dt);
  if (e.T.fixed) { if (e.type === 'lash') e.y = (barSolids[0].y1); return; }
  if (e.kb) { e.x += e.kb.x * dt; e.z += e.kb.z * dt; if ((e.kb.t -= dt) <= 0) e.kb = null; pushOut(e, e.r, e.y, e.h); }
  const prevY = e.y;
  e.vy = Math.max(e.vy - GRAV * dt, e.chute ? -3.4 : -45); e.y += e.vy * dt;
  const g = groundAt(e.x, e.z, Math.max(prevY, e.y) + .01, e.r);
  if (e.y <= g.h) {
    const drop = e.peak - g.h;
    e.y = g.h; e.vy = 0; e.ground = true; e.gs = g.s; e.peak = e.y;
    if (e.chute) { e.g.remove(e.chute); e.chute = null; }
    else if (drop > 10 && !e.dying) { burst(new THREE.Vector3(e.x, e.y + .4, e.z), 0xf3ead6, 8, 4); kill(e); }
  } else { if (e.y > g.h + .05) { e.ground = false; e.gs = null; } e.peak = e.chute ? e.y : Math.max(e.peak, e.y); }
}
LEVEL.preUpdate = dt => { if (phase !== 'out') updateClock(dt); };
LEVEL.move = dt => phase === 'out' ? 0 : movePlayer(dt);
LEVEL.update = (dt, moving) => {
  if (phase === 'out') { // a beat in the dark before the results
    outT -= dt; hatchLid.rotation.z = Math.max(-1.9, hatchLid.rotation.z - dt * 5);
    camera.position.y = P.y + EYE - Math.min(2.9, (1.8 - outT) * 1.6);
    if (outT <= 0) endGame(true); return;
  }
  P.bobCD -= dt; hitCD -= dt;
  if (P.y < -8) { P.y = 0; P.vy = 0; }
  // hazards: the pendulum at the bottom, its rod at the barricade, the chime hammers up top
  if (P.bobCD <= 0 && (bobHits(P.x, P.y, P.z, P.r, PH) || (lashLeft > 0 && P.y > BAR.y - 1 && P.y < BAR.y + 8 && rodHits(P.x, P.y, P.z, P.r, PH)))) {
    P.bobCD = 1; P.kz = -10; P.kx = (P.x >= bobPos.x ? 1 : -1) * 5; P.vy = 6; P.ground = false; P.gs = null; sfx.boing(); hurtPlayer(P.y < 10 ? 18 : 10, 'pendulum', 'pendulum');
  }
  if (P.y > PIT - 1 && P.y < F1 - 2) for (const h of HAMMERS) {
    const hd = hamHead(h);
    if (hitCD <= 0 && Math.abs(P.x - h.x) < 1.25 && Math.abs(P.z - hd.z) < 1.35 && P.y < hd.y + .8 && P.y + PH > hd.y - .8) {
      hitCD = .9; P.kz = hd.dir * 12; P.kx = rnd(-1, 1); P.vy = 5; P.ground = false; P.gs = null; sfx.boing(); hurtPlayer(14, 'hammer', 'hammer');
    }
    for (const e of mice) if (!e.dying && !e.T.fixed && Math.abs(e.x - h.x) < 1.2 && Math.abs(e.z - hd.z) < 1.3 && e.y < hd.y + .8 && e.y + e.h > hd.y - .8) { e.kb = { x: 0, z: hd.dir * 10, t: .3 }; e.vy = 5; damage(e, 3, new THREE.Vector3(e.x, e.y + 1, e.z)); }
  }

  // peppermint repeater pickup
  if (pickup.visible && Math.hypot(P.x - POP.x, P.z - POP.z) < 2.6 && Math.abs(P.y - POP.y) < 1.5) {
    pickup.visible = false;
    KIT.add('pep', GUNS.pep.give);
    giveGun('pep', true, isTouch ? 'Hold FIRE for a stream of peppermints. It eats ammo fast. Tap SWAP to change' : 'Hold the button for a stream of peppermints. It eats ammo fast. Press 4 to draw it');
  }

  // objectives
  let useHere = null;
  const near = (s, y) => Math.hypot(P.x - s.x, P.z - s.z) < 2.4 && Math.abs(P.y - y) < 1;
  if (phase === 'jam1' && near(JAM1.stand, JAM1.stand.y)) useHere = 'jam1';
  if (phase === 'gallery' && near(JAM2.stand, F2)) useHere = 'jam2';
  if (phase === 'jam3' && near(JAM.stand, SEAT)) useHere = 'jam3';
  if (phase === 'hatch' && Math.hypot(P.x - HATCH.x, P.z - HATCH.z) < 2.6 && P.y < 1) useHere = 'hatch';
  const NEED = useHere === 'hatch' ? 1 : 1.3;
  const WHAT = { jam1: ['Working the lollipop loose', 'pry the lollipop out'], jam2: ['Knocking the sugar cube free', 'knock the sugar cube out'], jam3: ['Prying the candy cane loose', 'pry the candy cane out'], hatch: ['Heaving the hatch open', 'lift the hatch'] }[useHere];
  touchBtn('use').hidden = !useHere; touchBtn('use').textContent = useHere === 'hatch' ? 'OPEN' : 'PRY';
  if (useHere && using) {
    useT += dt; useBar(useT / NEED, WHAT[0]);
    if ((pryT -= dt) <= 0) { pryT = .14; sfx.pry(); }
    if (useT >= NEED) {
      useT = 0; useBar(null);
      if (useHere === 'jam1') freeHands(); else if (useHere === 'jam2') freeEscapement(); else if (useHere === 'jam3') unjam(); else { openHatch(); return; }
    }
  } else {
    useT = Math.max(0, useT - dt * 2); useBar(useT > 0 ? useT / NEED : null);
    if (useHere && !$('hint').textContent) hint((isTouch ? 'Hold PRY to ' : 'Hold E to ') + WHAT[1], 900);
  }
  if (phase === 'down1' && P.y < F2 + 3 && P.y > PIT - 1) { setPhase('gallery'); banner('The chime gallery', 'Wait for a hammer to pass, then run under it', 2.8); }
  if (phase === 'wheel' && P.y < 70) { setPhase('jam3'); banner('The works', 'The mice jammed the great wheel too', 2.6); }
  const onWeight = P.ground && P.gs && P.gs.weight !== undefined;
  if (onWeight && stage < 3 && !$('hint').textContent) hint('The clock is jammed, so the weights won\'t budge', 1500);
  if (onWeight && phase === 'ready') startLeg(0);
  if (phase === 'barricade' && onWeight && lashLeft <= 0 && barT <= 0 && barFall <= 0) startLeg(1);
  if ((phase === 'ride' || phase === 'ride2' || phase === 'ready' || phase === 'barricade') && P.y < 12 && P.ground) enterBase();
  if (keyOn && Math.hypot(P.x - keyG.position.x, P.z - keyG.position.z) < 2 && P.y < 2.5) {
    keyOn = false; hasKey = true; keyG.visible = false; sfx.pick(); setPhase('hatch'); hint('Got the hatch key', 1500);
  }

  // mice
  for (let i = mice.length - 1; i >= 0; i--) {
    const e = mice[i];
    physMouse(e, dt);
    if (e.dying) {
      deathPose(e, dt);
      if (e.dt >= DEATH) { scene.remove(e.g); mice.splice(i, 1); }
      continue;
    }
    if (e.y < -6) { scene.remove(e.g); mice.splice(i, 1); continue; }
    const dx = P.x - e.x, dz = P.z - e.z, dh = Math.hypot(dx, dz) || .001, dy = P.y - e.y, dist = Math.hypot(dh, dy);
    e.g.visible = dist < 70;
    if (e.T.fixed) { // the wind-up bench keeps winding up tin mice while you're near it
      e.g.position.set(e.x, e.y, e.z);
      if (e.bits.key) e.bits.key.rotation.y += dt * 3;
      if (e.hitT > 0) { e.hitT -= dt; e.body.scale.setScalar(1 + e.hitT * 1.5); } else e.body.scale.setScalar(1);
      if (e.type === 'bench' && dist < 16 && (e.spawnT -= dt) <= 0) { // one tin mouse at a time, two at most, and only once you're close
        e.spawnT = 8;
        if (mice.filter(m => m.type === 'windup' && !m.dying && m.zone === 'works').length < 2) { const w = spawn('windup', e.x - 2.2, e.y, e.z + rnd(-1, 1), 'idle', 'works'); w.kb = { x: -4, z: 0, t: .3 }; alertMouse(w, .3); sfx.cock(); }
      }
      continue;
    }
    e.bobCD -= dt;
    if (e.bobCD <= 0 && bobHits(e.x, e.y, e.z, e.r, e.h)) {
      e.bobCD = 1.5; sfx.boing(); const k = (e.x >= bobPos.x ? 1 : -1);
      if (e.type === 'tinker') { e.stun = 1.4; e.wind = 0; e.dash = 0; e.kb = { x: k * 6, z: -8, t: .3 }; banner('Bonk!', 'The pendulum hit the Tinker', 1.4); damage(e, 7, new THREE.Vector3(e.x, e.y + 2, e.z)); }
      else { e.kb = { x: k * 9, z: -9, t: .3 }; e.vy = 7; damage(e, 9, new THREE.Vector3(e.x, e.y + 1, e.z)); }
      if (e.dying) continue;
    }
    if (e.mode === 'alert') e.yaw = e.g.rotation.y;
    STEALTH.sense(e, dt, dist, dx, dz); e.see = e.vis > 0 && dist < 50; // sight and hearing (engine/stealth.js)
    if (e.alertIn >= 0 && (e.alertIn -= dt) <= 0) becomeAlert(e);
    if (e.exT > 0 && (e.exT -= dt) <= 0 && e.ex) e.ex.visible = false;
    if (e.hitT > 0) { e.hitT -= dt; e.body.scale.setScalar(1 + e.hitT * 1.5); } else if (!e.wind) e.body.scale.setScalar(1);
    if (e.bits.key && e.type === 'windup') e.bits.key.rotation.z += dt * 12;
    if (e.bits.fuse) e.bits.fuse.visible = (time * 8 | 0) % 2 === 0;
    e.g.position.set(e.x, e.y, e.z);
    STEALTH.showMark(e, dist);
    if (e.mode !== 'alert') { // asleep, on guard, or going to look
      const sp = e.chute ? 0 : STEALTH.behave(e, dt);
      e.g.rotation.y = e.yaw; e.g.position.set(e.x, e.y, e.z);
      if (e.mode === 'sleep') { e.ph += dt; e.body.scale.y = 1 + Math.sin(e.ph * 2) * .05; }
      else { e.ph += dt * (sp ? sp * 2.4 : 1); e.body.position.y = sp ? Math.abs(Math.sin(e.ph)) * .14 : 0; e.body.rotation.z = sp ? Math.sin(e.ph) * .12 : 0; e.body.position.z = 0; }
      continue;
    }
    // alert
    const T_ = e.T, ux = dx / dh, uz = dz / dh, same = Math.abs(dy) < 1.6, meleeRange = e.r + P.r + .35;
    let mx = ux, mz = uz, sp = T_.spd, go = e.see;
    const melee = e.type === 'mouse' || e.type === 'scout' || e.type === 'tinker' || e.type === 'windup' || !!e.T.brute;
    if (T_.shooter || e.type === 'rat' && !e.T.brute) {
      if (e.see && same) { if (dh < 10) { mx = -ux; mz = -uz; } else if (dh < 20) { const s = e.ph % 6 > 3 ? 1 : -1; mx = -uz * s; mz = ux * s; sp *= .6; } else sp *= .8; }
      else go = false;
    } else if (e.type === 'roller') { // rolls in a straight line at you, then stops to pick a new line
      if (e.rollT > 0) { e.rollT -= dt; mx = e.rx; mz = e.rz; go = true; }
      else { go = false; if ((e.pauseT = (e.pauseT ?? .5) - dt) <= 0 && e.see && same) { e.rx = ux; e.rz = uz; e.rollT = 1.6; e.pauseT = .9; } }
    } else if (dh < meleeRange) go = false;
    if (e.chute) go = false;
    if (e.sideT > 0 && e.type !== 'roller') { e.sideT -= dt; mx += -mz * e.side * 1.2; mz += mx * e.side * 1.2; const l = Math.hypot(mx, mz) || 1; mx /= l; mz /= l; }
    for (const o of mice) { if (o === e || o.dying || o.mode === 'sleep' || o.T.fixed || Math.abs(o.y - e.y) > 1.5) continue; const ox = e.x - o.x, oz = e.z - o.z, d = Math.hypot(ox, oz), rr = e.r + o.r; if (d < rr && d > .001) { mx += ox / d * (rr - d) * 1.5; mz += oz / d * (rr - d) * 1.5; } }
    if (e.aim > 0) go = false;
    if (e.type === 'tinker') { const w = tinkerBrain(e, dt, dh, ux, uz); if (w) { mx = w.mx; mz = w.mz; sp = w.sp; go = w.go; } }
    const px = e.x, pz = e.z;
    let reach = true;
    if (go && e.ground) {
      const drop = melee && dy < -1 ? 3.5 : .6;
      const nx = e.x + mx * sp * dt, nz = e.z + mz * sp * dt;
      const gh = groundAt(nx, nz, e.y + .01, e.r * .5).h;
      if (gh >= e.y - drop) { e.x = nx; e.z = nz; }
      else { // at the edge: slide along it if that's still solid footing
        if (groundAt(nx, e.z, e.y + .01, e.r * .5).h >= e.y - drop) e.x = nx;
        else if (groundAt(e.x, nz, e.y + .01, e.r * .5).h >= e.y - drop) e.z = nz;
        else { reach = false; if (e.type === 'roller') e.rollT = 0; }
      }
    }
    if (e.lunge > 0) e.lunge -= dt;
    if (pushOut(e, e.r, e.y, e.h) && e.type === 'roller' && e.rollT > 0) { e.rollT = 0; sfx.thud(); }
    const moved = Math.hypot(e.x - px, e.z - pz);
    if (go && reach && moved < sp * dt * .3 && dh > meleeRange + .5) { if ((e.stuck += dt) > .35) { e.side = Math.random() < .5 ? -1 : 1; e.sideT = .8; e.stuck = 0; } } else e.stuck = 0;
    e.edgeT = !same || !reach ? e.edgeT + dt : 0;
    e.g.position.set(e.x, e.y, e.z);
    const want = e.see && e.type !== 'roller' ? Math.atan2(dx, dz) : Math.atan2(mx, mz); let dr = want - e.g.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); e.g.rotation.y += dr * Math.min(1, dt * 10);
    if (go && moved > .001) { e.ph += dt * sp * 2.4; e.body.position.y = Math.abs(Math.sin(e.ph)) * .14; e.body.rotation.z = e.stun > 0 ? e.body.rotation.z : Math.sin(e.ph) * .12; if (e.bits.wheel) e.bits.wheel.rotation.x += moved * 1.2; }
    else { e.ph += dt; e.body.position.y = 0; }
    e.body.position.z = e.lunge > 0 ? Math.sin(e.lunge / .3 * Math.PI) * .5 : 0;
    e.atk -= dt;
    if (e.type === 'windup') { if (dh < meleeRange + .3 && Math.abs(dy) < 1.3) kill(e); continue; } // runs up and goes off
    if (dh < meleeRange + .2 && Math.abs(dy) < 1.2 && e.atk <= 0 && !T_.shooter && !(e.stun > 0)) {
      if (e.type === 'roller') { if (e.rollT > 0) { e.atk = 1; e.rollT = 0; P.kx = e.rx * 10; P.kz = e.rz * 10; P.vy = 4; P.ground = false; P.gs = null; hurtPlayer(T_.dmg, 'mice', 'roller'); } }
      else if (e.dash > 0) { e.atk = 1; e.dash = 0; P.shake = .5; const k = 9; P.kx = ux * k; P.kz = uz * k; hurtPlayer(18, 'mice', 'tinker charge'); }
      else { e.atk = e.type === 'tinker' ? (e.mad ? 1.2 : 1.6) : T_.bite || .95; e.lunge = .3; if (e.type === 'tinker') { P.kx = ux * 9; P.kz = uz * 9; P.vy = 4; P.ground = false; P.gs = null; } hurtPlayer(T_.dmg, 'mice', e.type + ' bite'); }
    }
    if (e.type === 'roller') continue;
    if (T_.shooter) { if (!e.chute) shooterTick(e, dt, () => e.see && dist < T_.shot.range, ee => shooterShot(ee)); continue; } // the carbine (engine/foes.js)
    // ranged attacks
    if (e.aim > 0) { // rats take aim (a red glint at the muzzle) before they fire
      e.aim -= dt; e.bits.glint.visible = (e.aim * 14 | 0) % 2 === 0;
      if (e.aim <= 0) { e.bits.glint.visible = false; if (e.see) ratShot(e); e.shoot = rnd(1.8, 2.8); }
    } else if ((e.shoot -= dt) <= 0) {
      if (!e.see || dist > 48 || e.chute) e.shoot = .4;
      else if (e.type === 'tinker') {
        if (e.wind || e.dash || e.stun > 0) e.shoot = .4;
        else if (dy > 2) { [-.2, 0, .2].forEach(s => throwAt(e, s, true)); e.shoot = e.mad ? 1.6 : 2.3; sfx.nut(); }
        else if (dh > 4) { throwSaw(e, 0); if (e.mad) { throwSaw(e, .35); throwSaw(e, -.35); } e.shoot = e.mad ? 1.8 : 2.5; }
        else e.shoot = .4;
      }
      else if (e.type === 'rat' && !e.T.brute) { e.aim = .6; if (dist < 35) sfx.cock(); }
      else if (e.type === 'gunner') { throwAt(e); sfx.nut(); e.shoot = rnd(2.2, 3.4); }
      else if (melee && !e.T.grunt && !e.T.brute && e.edgeT > .5) { throwAt(e); sfx.nut(); e.shoot = rnd(2.4, 3.6); } // can't reach you, so it throws a nut instead (the grunt only bites)
      else e.shoot = .4;
    }
  }

  // projectiles
  for (let i = shots.length - 1; i >= 0; i--) {
    const s = shots[i]; const ox = s.m.position.x, oy = s.m.position.y, oz = s.m.position.z; s.m.position.addScaledVector(s.v, dt); s.life -= dt;
    if (s.saw) s.inner.rotation.z -= dt * 22; else if (!s.bullet) { s.m.rotation.x += dt * 8; s.m.rotation.y += dt * 5; }
    const p = s.m.position; let dead = s.life <= 0 || p.y < -1 || inSolid(p);
    if (!dead) {
      if (s.saw) { if (P.y < .6 && segDist(ox, 0, oz, p.x, 0, p.z, P.x, 0, P.z) < s.r + .5) { hurtPlayer(s.dmg, 'mice', 'cog'); dead = true; } }
      else if (segDist(ox, oy, oz, p.x, p.y, p.z, P.x, P.y + .9, P.z) < s.r + .55) { hurtPlayer(s.dmg, 'mice', s.src); dead = true; }
    }
    if (dead) { burst(p.clone(), s.saw ? 0xc8ccd6 : s.r > .4 ? 0xffffff : 0x7a4a22, 6, 3, .8); scene.remove(s.m); shots.splice(i, 1); }
  }
  // plums on the barricade fall with it
  if (lashLeft <= 0 && barFall <= 0 && barT <= 0) for (let i = KIT.plums.length - 1; i >= 0; i--) { const p = KIT.plums[i]; if (p.y > BAR.y - .5 && p.y < BAR.y + .5) { scene.remove(p.g); KIT.plums.splice(i, 1); } }
  // compass and beacon
  const t = target();
  if (t) {
    const ddx = t.x - P.x, ddz = t.z - P.z, dxz = Math.hypot(ddx, ddz), ddy = t.y - P.y;
    const ar = $('arrow');
    if (dxz < 4 && Math.abs(ddy) > 3) { ar.textContent = ddy < 0 ? '\u25BC' : '\u25B2'; ar.style.transform = ''; }
    else { ar.textContent = '\u25B2'; const rel = Math.atan2(ddx, ddz) - (P.yaw + Math.PI); ar.style.transform = `rotate(${-rel}rad)`; }
    beacon.visible = phase !== 'base' && phase !== 'barricade'; beacon.position.set(t.x, t.y, t.z);
  } else { beacon.visible = false; $('arrow').textContent = '\u25BC'; $('arrow').style.transform = ''; }
  if ((gaugeT -= dt) <= 0) { gaugeT = .1; drawGauge(); }
};
LEVEL.always = (dt) => {
  const tt = performance.now() / 1000;
  flames.forEach(F => { F.f.scale.set(1 + Math.sin(tt * 13 + F.ph) * .1, 1 + Math.sin(tt * 9 + F.ph) * .15, 1); if (F.l) F.l.intensity = 1.35 + Math.sin(tt * 9 + F.ph) * .12 + Math.sin(tt * 5.3 + F.ph) * .1; });
  dialL.intensity = 1.2 + Math.sin(tt * .7) * .08;
  beaconGem.rotation.y = tt * 1.5; beaconGem.position.y = 3.4 + Math.sin(tt * 2.5) * .3;
  popModel.rotation.y = tt * 1.2; popModel.position.y = 1.6 + Math.sin(tt * 2) * .15;
  keyG.rotation.y = tt * 2; if (keyG.visible) keyG.position.y = 1.2 + Math.sin(tt * 3) * .2;
  if (markRing.visible) markRing.material.opacity = .45 + Math.sin(tt * 4) * .25;
  for (const h of billboards) h.quaternion.copy(camera.quaternion);
  const dp = dustGeo.attributes.position.array;
  for (let i = 0; i < DUSTN; i++) {
    dp[i * 3] += Math.sin(tt * .3 + i) * dt * .15; dp[i * 3 + 1] += Math.cos(tt * .2 + i * 1.3) * dt * .08;
    for (const [k, c] of [[0, camera.position.x], [1, camera.position.y], [2, camera.position.z]]) { const r = dp[i * 3 + k] - c; if (r > 12) dp[i * 3 + k] -= 24; else if (r < -12) dp[i * 3 + k] += 24; }
  }
  dustGeo.attributes.position.needsUpdate = true;
  carryL.position.copy(camera.position);
};
const billboards = []; scene.traverse(o => { if (o.userData.bill) billboards.push(o); });
