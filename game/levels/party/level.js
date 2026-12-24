/* Mission 1, The Christmas Party: the parlor floor, the dancers and their shoes, the tree, the miners and the Rat Major.
   The game's opening cutscene is in opening.js; the room is levels/shared/big-parlor.js and the people levels/shared/cast.js.
   Runs on the shared engine (engine/*.js, with engine/solids.js); settings and text are in data.js. */

/* ---------- basics ---------- */
const GRAV = 24;
const RX = 200, RZ = 140; // the parlor floor: 400 wide, 280 deep, sized for the giant guests (about 7 m by 5 m for them), and a long way for a toy
function carry() {} // nothing in the party moves riders around
let seed = 20261225; const prng = () => (seed = seed * 16807 % 2147483647) / 2147483647;




/* ---------- solids: boxes and upright cylinders you can stand on ---------- */

/* ---------- materials ---------- */
const brass = M(0xc9a040, { metalness: .65, roughness: .38 }), steel = M(0x2b2f3a, { metalness: .6, roughness: .35 });
const goldM = M(0xe8b84a, { metalness: .6, roughness: .35 }), woodM = M(0x6a4424), darkWood = M(0x2e1b0e), whiteM = M(0xf4eee2);
// flat things lying on the floor sit a hair higher in layers and are pulled toward the camera, so none of them flicker
const decal = (m, y, k) => { m.polygonOffset = true; m.polygonOffsetFactor = -k; m.polygonOffsetUnits = -4 * k; return m; };
const blobTex = canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(.55, 'rgba(0,0,0,.8)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
const caneTex = canvasTex(32, 128, (g) => { g.fillStyle = '#f6f0e4'; g.fillRect(0, 0, 32, 128); g.fillStyle = '#d4213a'; for (let y = -32; y < 160; y += 22) { g.beginPath(); g.moveTo(0, y); g.lineTo(32, y + 12); g.lineTo(32, y + 22); g.lineTo(0, y + 10); g.fill(); } }, [1, 4]);
const swirlTex = canvasTex(128, 128, (g) => { // a peppermint, seen from the top
  g.fillStyle = '#fbf6ee'; g.beginPath(); g.arc(64, 64, 62, 0, 6.3); g.fill();
  g.fillStyle = '#d4213a';
  for (let k = 0; k < 8; k += 2) { g.beginPath(); g.moveTo(64, 64); for (let a = 0; a <= 1; a += .1) { const t = (k + a) / 8 * 6.283; g.lineTo(64 + Math.cos(t + .5) * 62, 64 + Math.sin(t + .5) * 62); } g.closePath(); g.fill(); }
  g.fillStyle = '#fbf6ee'; g.beginPath(); g.arc(64, 64, 10, 0, 6.3); g.fill();
});

/* ---------- the room: the Stahlbaums' parlor, the same room the Great Battle is fought in (levels/shared/big-parlor.js) ---------- */
const PARLOR = bigParlor({ solid: { box, cyl }, lights: 'party' });
const { WALLH, CLOCKB, TABLE, FIREX0, FIREX1, FIRE, fireL, TREE, treeG, lightsTree, PRESENTS, HOLES, COUCH } = PARLOR;
/* ---------- the dancers ---------- */
// six couples waltz across the middle of the floor; each couple's shoes come down on its own beat of the bar,
// in time with the Waltz of the Flowers: couples one and four on beat 1, two and five on beat 2, three and six on beat 3
const BEAT = 60 / 168, BAR = BEAT * 3, CYC = BAR * 2, PL = .42, LIFT = 13;
// five couples travel round the floor in the line of dance, turning as they go, so their feet sweep the whole ring;
// a sixth waltzes on the spot in the middle. R and Rz are the lane's half-widths, w how fast they go round it
const COUPLES = [0, 1, 2, 3, 4].map(k => ({ cx: 0, cz: 0, R: 92, Rz: 78, w: .07, p: k / 5 * TAU, spin: -[.8, .86, .78, .9, .84][k], ph: k * 1.3, beat: k % 3 }))
  .concat([{ cx: 0, cz: 0, R: 0, Rz: 0, w: 0, p: 0, spin: .7, ph: 3.3, beat: 2 }]);
const LOOKS = [ // her gown, her petticoat trim, his coat, his trousers, his waistcoat, her hair, his hair, her skin, his skin
  [0xe07898, 0xfbe2ea, 0x1d2a5a, 0x16161e, 0xb8a040, 0x5a2e14, 0x2a1a10, 0xf2d2b8, 0xf0c8a8],
  [0x6ac8a8, 0xeaf8f0, 0x4a1a14, 0x1c1410, 0xe8e0c8, 0x1a1210, 0x6a4a2a, 0xc68a5e, 0xe8b894],
  [0xe8b850, 0xfff2c8, 0x1e3a2a, 0x141418, 0x8a1a2a, 0xb8702a, 0x1a1414, 0xf6dcc4, 0x8d5a3a],
  [0x9a7ad0, 0xf0e6ff, 0x141418, 0x101014, 0xd8d0c0, 0x2a1a12, 0x9a7a4a, 0x8d5a3a, 0xf0c8a8],
  [0x6a9ae0, 0xe8f0ff, 0x5a1a3a, 0x1a1418, 0xe8c860, 0xe0c070, 0x3a2416, 0xf0c8a8, 0xc68a5e],
  [0xc0283a, 0xfbe6e0, 0x3a2a1a, 0x16120e, 0xc8b8a0, 0x7a2a14, 0x101010, 0xe8b894, 0xf2d2b8]
];
// shadows lie on the floor in layers; each layer sits a little higher and is pulled toward the camera so none of them flicker
const shadowMat = () => decal(new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, opacity: .4, depthWrite: false, color: 0x000000 }), 0, 3);
const longTex = canvasTex(64, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(0,0,0,.75)'); gr.addColorStop(.5, 'rgba(0,0,0,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 256); const s = g.createLinearGradient(0, 0, 64, 0); s.addColorStop(0, 'rgba(0,0,0,1)'); s.addColorStop(.25, 'rgba(0,0,0,0)'); s.addColorStop(.75, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = s; g.fillRect(0, 0, 64, 256); });
const longGeo = new THREE.PlaneGeometry(1, 1); longGeo.rotateX(-Math.PI / 2); longGeo.translate(0, 0, .5); // lies on the floor, reaching out along +z
const CHAND = { x: 0, y: 172, z: 0 };
const UPV = new THREE.Vector3(0, 1, 0), tmpV = new THREE.Vector3(), tmpQ = new THREE.Quaternion();

// the guests are built smooth: bodies turned on a lathe, rounded limbs and heads, each guest's still parts merged
// into one mesh with its colours painted on the vertices, so a whole guest costs only a few draw calls
const SEG = isTouch ? 10 : 14, BSEG = isTouch ? 7 : 9, _o = new THREE.Object3D(), _col = new THREE.Color();
const at = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => { _o.position.set(x, y, z); _o.rotation.set(rx, ry, rz); _o.scale.set(sx, sy, sz); _o.updateMatrix(); return _o.matrix.clone(); };
const lathe = (pts, seg = SEG, p0 = 0, pl = TAU) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg, p0, pl);
const ball = (r, cap = Math.PI, seg = BSEG) => new THREE.SphereGeometry(r, seg, Math.ceil(seg * .7), 0, TAU, 0, cap);
function limbGeo(len, r0, r1, seg = SEG - 2) { // a rounded tube from y = 0 (radius r0) to y = len (radius r1)
  const pts = [];
  for (let i = 0; i <= 3; i++) { const a = -Math.PI / 2 + i / 3 * Math.PI / 2; pts.push([Math.max(0, Math.cos(a)) * r0, Math.sin(a) * r0 * .8]); }
  pts.push([(r0 + r1) * .52, len * .5]);
  for (let i = 0; i <= 3; i++) { const a = i / 3 * Math.PI / 2; pts.push([Math.cos(a) * r1, len + Math.sin(a) * r1 * .8]); }
  pts[pts.length - 1][0] = 0;
  return lathe(pts, seg);
}
function limbAt(a, b, r0, r1) { // a limb from point a to point b, for merging
  tmpV.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const len = tmpV.length(); tmpV.divideScalar(len);
  _o.position.set(a[0], a[1], a[2]); _o.quaternion.setFromUnitVectors(UPV, tmpV); _o.scale.set(1, 1, 1); _o.updateMatrix();
  return [limbGeo(len, r0, r1), _o.matrix.clone()];
}
function merged(parts) { // [geometry, colour, matrix] -> one geometry with vertex colours
  let nv = 0, ni = 0;
  for (const [g, , m] of parts) { if (m) g.applyMatrix4(m); nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), idx = new (nv > 65535 ? Uint32Array : Uint16Array)(ni);
  let v = 0, i = 0;
  for (const [g, c] of parts) {
    const n = g.attributes.position.count; pos.set(g.attributes.position.array, v * 3); nor.set(g.attributes.normal.array, v * 3);
    _col.setHex(c); for (let k = 0; k < n; k++) { col[(v + k) * 3] = _col.r; col[(v + k) * 3 + 1] = _col.g; col[(v + k) * 3 + 2] = _col.b; }
    if (g.index) { const a = g.index.array; for (let k = 0; k < a.length; k++) idx[i++] = a[k] + v; } else for (let k = 0; k < n; k++) idx[i++] = v + k;
    v += n; g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  out.setIndex(new THREE.BufferAttribute(idx, 1)); out.computeBoundingSphere(); return out;
}
const guestMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62, metalness: 0 });
const shoeMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .28, metalness: .18 });
const frockMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6, side: THREE.DoubleSide, emissive: 0x241a14 }); // a little glow, so the lace under the skirts isn't lost in shadow
const GOLD = 0xe8b84a, LACE = 0xfaf6f0, EYES = 0x1a1410;
// a man faces +z with his partner 20 ahead; his right hand is at -x and rests on her back, his left holds her hand up high
function manGeo(L) {
  const [, , coat, trou, vest, , hair, , skin] = L, P = [], add = (g, c, m) => P.push([g, c, m]), sz = .72;
  add(lathe([[0, 42.5], [4.6, 43], [6.6, 45.5], [7.1, 49], [6.9, 53], [6.5, 55.5], [0, 56]]), trou, at(0, 0, 0, 0, 0, 0, 1, 1, .8));
  const torso = [[6.4, 53], [6.8, 57], [7.3, 62], [8.1, 69], [8.5, 74], [8.2, 77.5], [6.6, 80.2], [4.2, 81.6], [2.6, 82.2], [0, 82.3]];
  add(lathe(torso), coat, at(0, 0, 0, 0, 0, 0, 1, 1, sz));
  add(lathe(torso.slice(1, 6).map(([r, y]) => [r + .28, y]), SEG, -.5, 1), vest, at(0, 0, 0, 0, 0, 0, 1, 1, sz)); // the waistcoat in the open coat
  add(lathe([[8.3, 72], [8.75, 74.5], [8.5, 77.5], [6.9, 80.1]], SEG, -.3, .6), 0xf4eee2, at(0, 0, 0, 0, 0, 0, 1, 1, sz)); // shirt front
  for (const [y, r] of [[60, 7.2], [64, 7.6], [68, 8]]) add(ball(.55, Math.PI, 6), GOLD, at(0, y, (r + .5) * sz));
  add(ball(1.7), 0xf4eee2, at(0, 79.3, 5.1, 0, 0, 0, 1.25, .85, .8)); // cravat
  add(lathe([[3.3, 80.4], [3.1, 83.4]], SEG), 0xf4eee2); // collar
  add(lathe([[2.5, 81], [2.45, 84], [2.25, 85.6], [0, 85.8]]), skin);
  add(ball(6, Math.PI, SEG), skin, at(0, 89.6, .4, 0, 0, 0, .9, 1.06, .98)); add(ball(3.4), skin, at(0, 86.5, 2.5, 0, 0, 0, 1, .8, .9)); // head and jaw
  add(ball(1, Math.PI, 8), skin, at(0, 89.2, 6.05, 0, 0, 0, .75, 1, 1.15));
  [-1, 1].forEach(s => {
    add(ball(.55, Math.PI, 6), EYES, at(s * 2.1, 90.6, 5.2)); add(ball(.7, Math.PI, 8), hair, at(s * 2.2, 91.9, 5.15, 0, 0, s * -.12, 2, .4, .6));
    add(ball(1.3, Math.PI, 8), skin, at(s * 5.35, 89.6, .3, 0, 0, 0, .45, 1, .75)); add(ball(1, Math.PI, 8), hair, at(s * 5.1, 88, 1.4, 0, 0, 0, .4, 1.5, .7));
    add(ball(3.6), coat, at(s * 7.6, 77, 0, 0, 0, 0, 1, .9, 1)); add(ball(2.8), GOLD, at(s * 8.2, 80.1, 0, 0, 0, 0, 1, .38, 1.05)); // shoulder and epaulette
  });
  add(ball(6.35, 1.35, SEG), hair, at(0, 90, -.4, -.28, 0, 0, .95, 1.05, 1.03));
  if (L === LOOKS[1] || L === LOOKS[3] || L === LOOKS[5]) add(ball(1, Math.PI, 8), hair, at(0, 87.7, 5.55, 0, 0, 0, 1.9, .45, .6)); // a moustache
  for (const [a, b, r0, r1, c] of [[[-7.8, 77, 0], [-12.5, 67.5, 6.5], 2.7, 2.3, coat], [[-12.5, 67.5, 6.5], [-6, 66.5, 16.5], 2.3, 1.8, coat], [[7.8, 77, 0], [15, 73, 6], 2.7, 2.3, coat], [[15, 73, 6], [16.5, 81, 10], 2.3, 1.8, coat]]) { const [g, m] = limbAt(a, b, r0, r1); add(g, c, m); }
  add(ball(1.9), 0xf4eee2, at(-5.6, 66.4, 17.3, 0, 0, 0, .8, 1, 1.2)); add(ball(1.9), 0xf4eee2, at(16.6, 82.3, 10.3, 0, 0, 0, .8, 1.2, .9)); // white gloves
  return merged(P);
}
// a lady faces +z toward him; her left hand rests on his shoulder, her right is in his hand
function ladyGeo(L) {
  const [dress, trim, , , , hair, , skin] = L, P = [], add = (g, c, m) => P.push([g, c, m]), sz = .76;
  add(lathe([[5.1, 59], [5.0, 62.5], [5.5, 66], [6.7, 70.5], [7.0, 73], [6.6, 75.4], [6.05, 76.6]]), dress, at(0, 0, 0, 0, 0, 0, 1, 1, sz)); // bodice
  add(lathe([[6.15, 75.6], [5.7, 77.6], [3.8, 79.6], [2.3, 80.3], [0, 80.35]]), skin, at(0, 0, 0, 0, 0, 0, 1, 1, sz)); // shoulders and neckline
  add(new THREE.TorusGeometry(5.35, .75, 8, 28), trim, at(0, 61.8, 0, Math.PI / 2, 0, 0, 1, sz, 1)); // sash
  [-1, 1].forEach(s => { add(ball(2.2), trim, at(s * 2.6, 62, -4.4, 0, 0, s * .4, 1.3, .85, .55)); add(ball(3.4), trim, at(s * 6.7, 75.4, 0, 0, 0, 0, 1, .92, 1)); }); // bow at the back, puffed sleeves
  add(ball(1), trim, at(0, 62, -4.5));
  add(lathe([[2.2, 79.5], [2.1, 82.8], [2.0, 84.2], [0, 84.4]]), skin);
  add(new THREE.TorusGeometry(2.75, .33, 6, 20), 0xf8f4ec, at(0, 80.6, .5, Math.PI / 2 - .3)); // pearls
  add(ball(5.6, Math.PI, SEG), skin, at(0, 88, .3, 0, 0, 0, .88, 1.08, .96)); add(ball(3), skin, at(0, 85.1, 2.3, 0, 0, 0, .95, .8, .9));
  add(ball(.8, Math.PI, 8), skin, at(0, 87.6, 5.35, 0, 0, 0, .7, .9, 1.1)); add(ball(.7, Math.PI, 8), 0xc0505a, at(0, 85.5, 4.6, 0, 0, 0, 1.5, .55, .6));
  [-1, 1].forEach(s => { add(ball(.5, Math.PI, 6), EYES, at(s * 1.9, 88.9, 4.85)); add(ball(1.4, Math.PI, 8), hair, at(s * 4.9, 85.8, .6, 0, 0, 0, .7, 1.5, .8)); });
  add(ball(5.95, 1.45, SEG), hair, at(0, 88.4, -.4, -.3, 0, 0, .93, 1.06, 1.03)); add(ball(3.6), hair, at(0, 91.8, -5.2)); // hair and bun
  add(new THREE.TorusGeometry(3.8, .35, 6, 18, Math.PI), GOLD, at(0, 92.4, 1.3, -.35)); add(ball(.7, Math.PI, 8), 0x9ad0ff, at(0, 96.1, 2.6)); // tiara
  for (const [a, b, r0, r1, c] of [[[6.6, 74.6, 0], [10.5, 69.5, 7.5], 1.9, 1.6, skin], [[10.5, 69.5, 7.5], [7.4, 78, 13], 1.6, 1.3, LACE], [[-6.6, 74.6, 0], [-13.5, 73.5, 5.5], 1.9, 1.6, skin], [[-13.5, 73.5, 5.5], [-16.8, 81, 10], 1.6, 1.3, LACE]]) { const [g, m] = limbAt(a, b, r0, r1); add(g, c, m); }
  add(ball(1.5), LACE, at(7.2, 79.2, 13.4)); add(ball(1.5), LACE, at(-17, 82.2, 10.2)); // long evening gloves
  return merged(P);
}
// her skirts: the gown, two ruffled petticoats that show below the hem, and ruffles that close off the underside,
// so from the floor you see lace and stockings, nothing more; one mesh, reshaped every frame so the hems swing with the turn
const FSEG = isTouch ? 20 : 32, RSEG = isTouch ? 64 : 96;
const FROCK = [ // rings [height, radius, depth (0 at the top, 1 at the hem)], segments round, frills round, colour (0 gown, 1 trim, 2 lace)
  { rings: [[61, 5.6, 0], [57, 9, .12], [50, 14.5, .3], [42, 19.5, .48], [34, 23.5, .64], [26, 26.2, .8], [19, 27.6, .92], [13, 28.2, 1]], seg: FSEG, n: 0, amp: 0, col: 0 },
  { rings: [[24, 25, .82], [16, 27.5, .94], [9.5, 28.6, 1]], seg: RSEG, n: isTouch ? 12 : 18, amp: .045, col: 2 },
  { rings: [[22, 22.8, .8], [13, 25.2, .94], [6, 26.2, 1]], seg: RSEG, n: isTouch ? 11 : 16, amp: .05, col: 1 },
  // the underside: a solid floor of ruffles, in tiers like a cake, that meets the inside of the gown above the petticoats,
  // so looking straight up from under a lady you see only lace, and her slippers never rise as high as it
  { rings: [[21.8, .4, 0], [21.7, 3.5, .1], [21.6, 6, .2], [21.5, 9, .3], [21.4, 12, .4], [21.2, 15, .5], [21, 18, .6], [20.8, 20.5, .7], [20.5, 23, .78], [20.2, 25, .85], [20, 26.6, .9]], seg: FSEG, n: 0, amp: 0, col: 2, bands: 1 }
];
function frockGeo(L) {
  let nv = 0; for (const F of FROCK) nv += F.rings.length * (F.seg + 1);
  const pos = new Float32Array(nv * 3), col = new Float32Array(nv * 3), idx = [], cols = [L[0], L[1], LACE];
  let v = 0;
  for (const F of FROCK) {
    for (let r = 0; r < F.rings.length - 1; r++) for (let s = 0; s < F.seg; s++) { const a = v + r * (F.seg + 1) + s, b = a + F.seg + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    _col.setHex(cols[F.col]);
    for (let r = 0; r < F.rings.length; r++) for (let s = 0; s <= F.seg; s++) {
      const a = s / F.seg * TAU, k = F.n ? .86 + .14 * (Math.cos(a * F.n) * .5 + .5) : 1, b = F.bands && r % 2 ? .9 : 1, i = (v + r * (F.seg + 1) + s) * 3;
      col[i] = _col.r * k * b; col[i + 1] = _col.g * k * b; col[i + 2] = _col.b * k * b;
    }
    v += F.rings.length * (F.seg + 1);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setIndex(idx); return g;
}
function shapeFrock(g, t, swing, flare, sx, sz) {
  const p = g.attributes.position.array; let i = 0;
  for (const F of FROCK) for (let ri = 0; ri < F.rings.length; ri++) {
    const [y, rad, k] = F.rings[ri], f = k * k, q = (ri / (F.rings.length - 1)) ** 2; // q: frills grow toward the hem
    for (let s = 0; s <= F.seg; s++) {
      const a = s / F.seg * TAU;
      let rr = rad * (1 + f * flare) * (1 + f * (.07 * Math.sin(a * 6 + t * 5.5) + .04 * Math.sin(a * 11 - t * 7)));
      let yy = y - f * flare * 3 + f * .8 * Math.sin(a * 4 + t * 4);
      if (F.n) { const w = Math.cos(a * F.n); rr *= 1 + F.amp * q * w; yy += .6 * q * w; }
      p[i++] = Math.cos(a) * rr + sx * f * swing; p[i++] = yy; p[i++] = Math.sin(a) * rr + sz * f * swing;
    }
  }
  g.attributes.position.needsUpdate = true; g.computeVertexNormals();
}
function shoeGeo(lady, L) { // a rounded pump or slipper, toe along +z, sole on the floor
  const Ln = lady ? 6.6 : 7.8, W = lady ? 2.7 : 3.4, P = [], add = (g, c, m) => P.push([g, c, m]), sh = new THREE.Shape();
  sh.moveTo(0, -Ln); sh.bezierCurveTo(W * .95, -Ln, W * .9, -Ln * .3, W, Ln * .25); sh.bezierCurveTo(W * 1.05, Ln * .8, W * .5, Ln * 1.02, 0, Ln * 1.02);
  sh.bezierCurveTo(-W * .5, Ln * 1.02, -W * 1.05, Ln * .8, -W, Ln * .25); sh.bezierCurveTo(-W * .9, -Ln * .3, -W * .95, -Ln, 0, -Ln);
  const sole = new THREE.ExtrudeGeometry(sh, { depth: .35, bevelEnabled: true, bevelThickness: .25, bevelSize: .3, bevelSegments: 1, curveSegments: isTouch ? 3 : 5 });
  sole.rotateX(Math.PI / 2); sole.translate(0, .6, 0);
  const up = lady ? L[0] : 0x0e0e12;
  add(sole, lady ? 0x2a1a12 : 0x3a2414);
  add(ball(1, Math.PI / 2, SEG), up, at(0, .75, Ln * .05, 0, 0, 0, W * .93, lady ? 2.3 : 2.9, Ln * .93));
  add(ball(1, Math.PI, 8), 0x080608, at(0, lady ? 2.75 : 3.3, -Ln * .28, 0, 0, 0, W * .5, .18, Ln * .3)); // the opening at the ankle
  if (lady) [-1, 1].forEach(s => add(ball(.9, Math.PI, 8), L[1], at(s * .9, 2.45, Ln * .5, 0, 0, 0, 1, .6, .7))); // a ribbon bow
  else add(new THREE.BoxGeometry(2.6, 1.2, .35), GOLD, at(0, 2.9, Ln * .34, -.55)); // a gold buckle
  return merged(P);
}
// a leg bends at the knee: given hip and ankle, where the knee goes (forward, the way the guest faces)
const KNEE = new THREE.Vector3(), _u = new THREE.Vector3(), _b = new THREE.Vector3();
function legIK(hx, hy, hz, ax, ay, az, fx, fz, L1, L2) {
  _u.set(ax - hx, ay - hy, az - hz); let D = _u.length(); _u.divideScalar(D || 1); D = Math.min(D, L1 + L2 - .01);
  const a = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  const fu = fx * _u.x + fz * _u.z; _b.set(fx - _u.x * fu, -_u.y * fu, fz - _u.z * fu); _b.divideScalar(_b.length() || 1);
  KNEE.set(hx + _u.x * a + _b.x * h, hy + _u.y * a + _b.y * h, hz + _u.z * a + _b.z * h);
}
function setLimb(m, ax, ay, az, bx, by, bz) {
  tmpV.set(bx - ax, by - ay, bz - az); const L = tmpV.length() || 1; tmpV.divideScalar(L);
  m.position.set(ax, ay, az); m.quaternion.setFromUnitVectors(UPV, tmpV); m.scale.set(1, L / m.userData.L0, 1);
}
const limbMesh = (len, r0, r1, c) => { const m = new THREE.Mesh(merged([[limbGeo(len, r0, r1), c]]), guestMat); m.userData.L0 = len; scene.add(m); return m; };
const THIGH = 24, SHIN = 23;
const dancers = [];
COUPLES.forEach((c, ci) => {
  for (const side of [0, 1]) {
    const lady = side === 1, look = LOOKS[ci];
    const d = { c, side, lady, feet: [], thighs: null, shins: [], body: new THREE.Group(), off: c.beat / 6, H: { x: 0, z: 0, fx: 0, fz: 1 }, tails: [] };
    scene.add(d.body);
    if (!lady) d.thighs = [0, 1].map(() => limbMesh(THIGH, 3.4, 2.6, look[3]));
    for (const k of [0, 1]) {
      if (!lady) d.shins.push(limbMesh(SHIN, 2.6, 1.9, look[3])); // his trousers run down to the shoe; her legs stay hidden under the petticoats
      const shoe = new THREE.Group(); scene.add(shoe); shoe.add(new THREE.Mesh(shoeGeo(lady, look), shoeMat));
      const sh = mesh(new THREE.PlaneGeometry(1, 1), shadowMat(), 0, .12, 0); sh.rotation.x = -Math.PI / 2; sh.renderOrder = 3;
      const toe = cyl(0, 0, 3.6, 900, 901, { foot: 1 }), mid = cyl(0, 0, 3.3, 900, 901, { foot: 1 }), heel = cyl(0, 0, 2.9, 900, 901, { foot: 1 });
      d.feet.push({ k, shoe, sh, toe, mid, heel, n: null, x: 0, z: 0, y: 0, yaw: 0, up: false });
    }
    const up = new THREE.Group(); d.body.add(up); d.up = up; // everything above the hips rises and falls with the waltz
    up.add(new THREE.Mesh(lady ? ladyGeo(look) : manGeo(look), guestMat));
    if (lady) { d.fr = frockGeo(look); shapeFrock(d.fr, 0, 0, .1, 0, 0); const fm = new THREE.Mesh(d.fr, frockMat); fm.frustumCulled = false; up.add(fm); }
    else [-1, 1].forEach(s => { // swallowtails that fly out as he spins
      const piv = new THREE.Group(); piv.position.set(s * 3.4, 57, -4.4); up.add(piv); d.tails.push(piv);
      const tl = new THREE.Mesh(merged([[limbGeo(25, 3, 1.6), look[2], at(0, 0, 0, Math.PI, 0, s * .08, 1, 1, .38)]]), guestMat); piv.add(tl);
    });
    const bs = mesh(new THREE.PlaneGeometry(30, 30), shadowMat(), 0, .1, 0); bs.rotation.x = -Math.PI / 2; bs.material.opacity = .16; bs.renderOrder = 2; d.bodyShadow = bs;
    // the long shadow the chandelier throws: it sweeps across the floor as the couple turns
    const ls = new THREE.Mesh(longGeo, decal(new THREE.MeshBasicMaterial({ map: longTex, transparent: true, opacity: .55, depthWrite: false, color: 0x000000 }), 0, 2)); ls.position.y = .08; ls.renderOrder = 1; scene.add(ls); d.longShadow = ls;
    dancers.push(d);
  }
});
// the dance floor: a ring of evergreen garland laid end to end round it, too high for a toy to climb and low enough to
// pass under the gowns, with one opening on the punch table's side and one on the tree's side. More garland runs from the
// openings to the walls, so the only way from the table to the tree is across the floor, under the waltzing couples
const FENCE = { a: 110, b: 96, gap: .42 }, CRR = 1.8;
const garland = [];
{
  const CL = 13;
  const seg = (x0, z0, x1, z1) => {
    const L = Math.hypot(x1 - x0, z1 - z0); garland.push({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, yaw: Math.atan2(x1 - x0, z1 - z0), L });
    if (Math.abs(x1 - x0) < .01 || Math.abs(z1 - z0) < .01) box(Math.min(x0, x1) - CRR, Math.max(x0, x1) + CRR, 0, 2 * CRR, Math.min(z0, z1) - CRR, Math.max(z0, z1) + CRR);
    else for (let i = 0, n = Math.ceil(L / 2.6); i < n; i++) cyl(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n, CRR + .1, 0, 2 * CRR);
  };
  const line = (x0, z0, x1, z1) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / CL)); for (let i = 0; i < n; i++) seg(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n, x0 + (x1 - x0) * (i + 1) / n, z0 + (z1 - z0) * (i + 1) / n); };
  const pt = th => [FENCE.a * Math.cos(th), FENCE.b * Math.sin(th)];
  for (const [t0, t1] of [[FENCE.gap, Math.PI - FENCE.gap], [Math.PI + FENCE.gap, TAU - FENCE.gap]]) {
    let p = pt(t0), q = p, acc = 0; const N = 400;
    for (let i = 1; i <= N; i++) { const r = pt(t0 + (t1 - t0) * i / N); acc += Math.hypot(r[0] - q[0], r[1] - q[1]); q = r; if (acc >= CL || i === N) { seg(p[0], p[1], r[0], r[1]); p = r; acc = 0; } }
    cyl(q[0], q[1], CRR + .1, 0, 2 * CRR);
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const [x, z] = pt(sx > 0 ? sz * FENCE.gap : Math.PI - sz * FENCE.gap); line(x, z, x, sz * (RZ - .5)); }
  // drawn as evergreen garland: thick ropes of pine laid along the floor, with clusters of red berries and a red ribbon bow
  // at every other join. One rope geometry, 13 long, stretched a little to each run's length; three instanced meshes in all
  let gs = 7; const gr = () => (gs = gs * 16807 % 2147483647) / 2147483647;
  const ropeParts = [[new THREE.CylinderGeometry(CRR * .62, CRR * .62, CL, 9, 1, true), 0x163a22, at(0, CRR, 0, Math.PI / 2)]];
  const GREENS = [0x1f5a2e, 0x2a6a38, 0x194a26, 0x2f7a40, 0x23602f];
  for (let i = 0; i < (isTouch ? 44 : 70); i++) { // tufts of needles bristling out all round the rope
    const zz = (gr() - .5) * CL, a = gr() * TAU, len = 1.3 + gr() * 1.2, r0 = CRR * .5;
    const tip = [Math.cos(a) * (r0 + len), CRR + Math.sin(a) * (r0 + len) * .95, zz + (gr() - .5) * 1.6];
    if (tip[1] < .15) tip[1] = .15 + gr() * .3;
    const [g, m] = limbAt([Math.cos(a) * r0 * .6, CRR + Math.sin(a) * r0 * .6, zz], tip, .42, .08); ropeParts.push([g, GREENS[i % 5], m]);
  }
  const rope = merged(ropeParts);
  const berryParts = []; for (let k = 0; k < 5; k++) berryParts.push([new THREE.SphereGeometry(.38, 6, 5), k % 2 ? 0xc8101e : 0xe01a2a, at(Math.cos(k * 1.3) * .5, Math.sin(k * 2.1) * .35, Math.sin(k * 1.3) * .5)]);
  const berries = merged(berryParts);
  const bowParts = [];
  [-1, 1].forEach(sx => { bowParts.push([new THREE.TorusGeometry(.95, .3, 5, 12), 0xc4101e, at(sx * .95, .25, 0, 0, Math.PI / 2, sx * .5, 1, 1, .55)]); const [g, m] = limbAt([0, 0, 0], [sx * .9, -1.9, .3], .28, .22); bowParts.push([g, 0xb00c1a, m]); });
  bowParts.push([new THREE.SphereGeometry(.45, 8, 6), 0xd8182a, at(0, .2, 0)]);
  const bow = merged(bowParts);
  const gMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85, side: THREE.DoubleSide });
  const ropes = new THREE.InstancedMesh(rope, gMat, garland.length);
  const bunches = new THREE.InstancedMesh(berries, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .3 }), garland.length * 2);
  const bows = new THREE.InstancedMesh(bow, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .55, side: THREE.DoubleSide }), Math.ceil(garland.length / 2));
  let nb = 0;
  garland.forEach((c, i) => {
    const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw);
    _o.position.set(c.x, 0, c.z); _o.rotation.set(0, c.yaw + (i % 2) * Math.PI, 0); _o.scale.set(1, 1, (c.L + 1.2) / CL); _o.updateMatrix(); ropes.setMatrixAt(i, _o.matrix);
    [-.22, .3].forEach((t, k) => { const a = (i * 2.3 + k * 1.7) % TAU; _o.position.set(c.x + fx * t * c.L + Math.cos(a) * fz * 1.2, CRR * 1.75 + Math.sin(a) * .3, c.z + fz * t * c.L - Math.cos(a) * fx * 1.2); _o.rotation.set(0, a, 0); _o.scale.setScalar(1); _o.updateMatrix(); bunches.setMatrixAt(i * 2 + k, _o.matrix); });
    if (i % 2 === 0) { _o.position.set(c.x - fx * c.L / 2, CRR * 1.9, c.z - fz * c.L / 2); _o.rotation.set(0, c.yaw + Math.PI / 2, 0); _o.scale.setScalar(1.15); _o.updateMatrix(); bows.setMatrixAt(nb++, _o.matrix); }
  });
  bows.count = nb;
  ropes.frustumCulled = bunches.frustumCulled = bows.frustumCulled = false; scene.add(ropes, bunches, bows);
}
let danceT = 0, mA = null, mI = 0, mBeat = null, lastAud = null;
// keep the dance on the music's beat: mirror the shared music's beat clock, then nudge the dance toward it
function beatSync() {
  mBeat = null;
  if (typeof NUTM === 'undefined' || !ac || !NUTM.piece || Math.abs(60 / NUTM.piece.bpm - BEAT) > .001) return;
  const now = ac.currentTime, live = state === 'play' || state === 'cut';
  if (mA === null) mA = now + .1;
  if (muted || !NUTM.on || !live || !(NUTM.vol > 0)) { mA = now + .1; return; }
  if (mA < now - .2) mA = now + .05;
  while (mA < now + .4) { mA += BEAT; mI++; }
  mBeat = mI - (mA - now) / BEAT; // beats played so far; a whole multiple of 3 is a downbeat
}
function hipsAt(d, t, out) {
  const c = d.c, cx = c.cx + c.R * Math.cos(c.w * t + c.p), cz = c.cz + (c.Rz ?? c.R) * Math.sin(c.w * t + c.p);
  const a = c.spin * t + c.ph + (d.side ? Math.PI : 0);
  out.x = cx + 10 * Math.cos(a); out.z = cz + 10 * Math.sin(a); out.fx = -Math.cos(a); out.fz = -Math.sin(a); // facing the partner
  return out;
}
const SPOT = { x: 0, z: 0, yaw: 0, fx: 0, fz: 0 }, SPOT2 = { x: 0, z: 0, yaw: 0, fx: 0, fz: 0 }, HT = { x: 0, z: 0, fx: 0, fz: 0 };
function footSpot(d, k, t, out) {
  hipsAt(d, t, HT); const s = k ? 1 : -1;
  out.x = HT.x + s * 3.6 * HT.fz; out.z = HT.z - s * 3.6 * HT.fx; out.yaw = Math.atan2(HT.fx, HT.fz); out.fx = HT.fx; out.fz = HT.fz;
  return out;
}
const lerpAng = (a, b, t) => { let d = b - a; d = Math.atan2(Math.sin(d), Math.cos(d)); return a + d * t; };
let onLand = null; // set by the game: what a shoe hits when it comes down
function updateDancers(dt, safe) {
  let step = dt;
  if (mBeat !== null && ac) { // follow the music's own clock, even when the frame rate drops, and slide onto its beat
    const now = ac.currentTime; if (lastAud !== null && now > lastAud) step = Math.min(.25, now - lastAud); lastAud = now;
    let err = (danceT / BEAT - mBeat) % 3; err = ((err % 3) + 4.5) % 3 - 1.5;
    step -= clamp(err * BEAT * 3 * step, -.4 * step, .4 * step);
  } else lastAud = null;
  danceT += step;
  const beatPh = (danceT / BEAT) % 3;
  for (const d of dancers) {
    const H = hipsAt(d, danceT, d.H), yaw = Math.atan2(H.fx, H.fz);
    d.body.position.set(H.x, 0, H.z); d.body.rotation.y = yaw;
    // the waltz rise and fall: down on beat 1, up on 2 and 3
    const myPh = ((beatPh - d.c.beat) % 3 + 3) % 3;
    d.up.position.y = myPh < 1 ? -1.4 + myPh * 1.4 : Math.sin((myPh - 1) / 2 * Math.PI) * .9;
    d.up.rotation.z = Math.sign(d.c.spin) * (d.side ? -.07 : .07);
    const sw = 4 + Math.abs(d.c.spin) * 3; // how far the hem trails behind the turn
    if (d.fr) shapeFrock(d.fr, danceT + d.c.ph, sw, .1 + .05 * Math.sin(danceT * 2.1 + d.c.ph), -Math.sign(d.c.spin), 0);
    for (const tl of d.tails) tl.rotation.x = .1 + .12 * Math.abs(Math.sin(danceT * 1.7 + d.c.ph)) + Math.abs(d.c.spin) * .1;
    d.bodyShadow.position.set(H.x, .1, H.z);
    const lx = H.x - CHAND.x, lz = H.z - CHAND.z, ld = Math.hypot(lx, lz) || 1;
    d.longShadow.position.set(H.x, .08, H.z); d.longShadow.rotation.y = Math.atan2(lx, lz); d.longShadow.scale.set(d.lady ? 24 : 17, 1, 34 + Math.min(ld, 140) * .8);
    for (const f of d.feet) {
      const ua = danceT / CYC + d.off + f.k * .5, n = Math.floor(ua), u = ua - n;
      const tOf = nn => (nn - d.off - f.k * .5) * CYC;
      footSpot(d, f.k, tOf(n), SPOT);
      if (f.n !== null && n !== f.n && onLand && !safe) onLand(SPOT.x, SPOT.z, SPOT.fx, SPOT.fz);
      f.n = n;
      let y = 0, x = SPOT.x, z = SPOT.z, yaw = SPOT.yaw, prog = 0;
      if (u >= PL) {
        const s = (u - PL) / (1 - PL); footSpot(d, f.k, tOf(n + 1), SPOT2);
        const h = smooth(Math.min(1, s / .78));
        x = SPOT.x + (SPOT2.x - SPOT.x) * h; z = SPOT.z + (SPOT2.z - SPOT.z) * h; yaw = lerpAng(SPOT.yaw, SPOT2.yaw, h);
        y = s < .4 ? LIFT * Math.sin(s / .4 * Math.PI / 2) : s < .8 ? LIFT : LIFT * (1 - ((s - .8) / .2) ** 2);
        prog = s;
        f.sh.position.set(SPOT2.x, .12, SPOT2.z); f.sh.rotation.z = -SPOT2.yaw;
        const k2 = .6 + .4 * s; f.sh.scale.set(9 * k2, 17 * k2, 1); f.sh.material.opacity = .22 + .6 * s;
        f.sh.material.color.setHex(s > .7 ? 0x3a0006 : 0x000000);
      } else {
        f.sh.position.set(x, .12, z); f.sh.rotation.z = -yaw; f.sh.scale.set(8, 16, 1); f.sh.material.opacity = .45; f.sh.material.color.setHex(0);
      }
      f.up = u >= PL; f.x = x; f.z = z; f.y = y; f.yaw = yaw; f.prog = prog;
      const tilt = f.up ? -.25 * Math.sin(Math.PI * Math.min(1, prog / .8)) : 0;
      f.shoe.position.set(x, y, z); f.shoe.rotation.set(tilt, yaw, 0);
      const fx = Math.sin(yaw), fz = Math.cos(yaw);
      if (f.up) { f.toe.y0 = f.mid.y0 = f.heel.y0 = 900; f.toe.y1 = f.mid.y1 = f.heel.y1 = 901; }
      else { f.toe.y0 = f.mid.y0 = f.heel.y0 = 0; f.toe.y1 = 4; f.mid.y1 = 4.2; f.heel.y1 = 5; }
      f.toe.x = x + fx * 4.2; f.toe.z = z + fz * 4.2; f.mid.x = x; f.mid.z = z; f.heel.x = x - fx * 4.6; f.heel.z = z - fz * 4.6;
      // the leg, from the hip down through a bent knee to the ankle
      const s2 = f.k ? 1 : -1, hw = d.lady ? 2.8 : 3.4, hx = H.x + s2 * hw * H.fz, hz = H.z - s2 * hw * H.fx, hy = (d.lady ? 50 : 48) + d.up.position.y;
      const ax = x - fx * 3.1, ay = y + (d.lady ? 2.2 : 2.7) - tilt * 2, az = z - fz * 3.1;
      if (!d.lady) { legIK(hx, hy, hz, ax, ay, az, H.fx, H.fz, THIGH, SHIN); setLimb(d.thighs[f.k], hx, hy, hz, KNEE.x, KNEE.y, KNEE.z); setLimb(d.shins[f.k], KNEE.x, KNEE.y, KNEE.z, ax, ay, az); }
    }
  }
}
// what a landing shoe covers: a capsule from heel to toe
function underShoe(x, z, fx, fz, ex, ez, er) {
  const t = clamp((ex - x) * fx + (ez - z) * fz, -4.6, 4.4), cx = x + fx * t, cz = z + fz * t;
  return Math.hypot(ex - cx, ez - cz) < (t > 0 ? 3.6 : 3.2) + er;
}

/* ---------- the chandelier and haze ---------- */
const chand = new THREE.Group(); chand.position.set(CHAND.x, CHAND.y, CHAND.z); chand.scale.setScalar(1.5); scene.add(chand); // a big chandelier for a big room
const chandL = new THREE.PointLight(0xffcf96, 1.6, 520, 1); chandL.position.set(CHAND.x, CHAND.y - 20, CHAND.z); scene.add(chandL);
const bigGlow = addMat(glowTexOf('255,214,150'), .5), dummy = new THREE.Object3D();
{ // candles, flames and crystal drops are instanced, and the candle glows are one cloud of sprites, so the whole chandelier costs a handful of draw calls
  mesh(new THREE.CylinderGeometry(.8, .8, 60, 6), brass, 0, 30, 0, chand);
  const spots = [];
  for (const [y, r, n] of [[-6, 30, 14], [8, 18, 9], [20, 9, 5]]) {
    const ring = mesh(new THREE.TorusGeometry(r, 1.1, 5, 32), brass, 0, y, 0, chand); ring.rotation.x = Math.PI / 2;
    for (let k = 0; k < n; k++) { const a = k / n * 6.2832 + y; spots.push([Math.cos(a) * r, y, Math.sin(a) * r]); }
  }
  const inst = (geo, mat, dy, sy = 1) => { const m = new THREE.InstancedMesh(geo, mat, spots.length); spots.forEach(([x, y, z], i) => { dummy.position.set(x, y + dy, z); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, sy, 1); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); }); m.frustumCulled = false; chand.add(m); return m; };
  inst(new THREE.CylinderGeometry(.8, .9, 4.5, 6), M(0xfbf6ee), 2.8);
  inst(new THREE.ConeGeometry(.6, 1.8, 5), B(0xffd27a), 5.9);
  inst(new THREE.OctahedronGeometry(1.1), M(0xeaf2ff, { metalness: .7, roughness: .08 }), -3.5, 1.8);
  const gp = new Float32Array(spots.length * 3); spots.forEach(([x, y, z], i) => { gp[i * 3] = x; gp[i * 3 + 1] = y + 6; gp[i * 3 + 2] = z; });
  const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(gp, 3));
  const glows = new THREE.Points(gg, new THREE.PointsMaterial({ map: glowTexOf('255,200,120'), size: 10, transparent: true, opacity: .9, depthWrite: false, blending: THREE.AdditiveBlending })); glows.frustumCulled = false; chand.add(glows);
  mesh(new THREE.SphereGeometry(5, 10, 8), brass, 0, -12, 0, chand);
  const g = mesh(new THREE.PlaneGeometry(130, 130), bigGlow, 0, 6, 0, chand); g.userData.bill = 1;
  // the ceiling, with a plaster rose around the chandelier
  const rose = mesh(new THREE.CircleGeometry(42, 24), M(0x6a4a2a), CHAND.x, WALLH - 1, CHAND.z); rose.rotation.x = Math.PI / 2;
}
// soft beams of candlelight through the haze
const beamTex = canvasTex(8, 128, (g) => { const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.55, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 8, 128); });
const beamMat = new THREE.MeshBasicMaterial({ map: beamTex, color: 0xffc888, transparent: true, opacity: .06, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
const beams = new THREE.Group(); beams.position.set(CHAND.x, CHAND.y - 10, CHAND.z); beams.scale.set(1.5, 1, 1.5); scene.add(beams);
for (let k = 0; k < 5; k++) { const b = mesh(new THREE.ConeGeometry(34 + k * 5, 160, 14, 1, true), beamMat, 0, -80, 0, beams); b.rotation.y = k; b.position.x = Math.cos(k * 1.3) * 14; b.position.z = Math.sin(k * 1.3) * 14; }
// warm dust motes that catch the light near you
const MOTES = isTouch ? 90 : 180, moteP = new Float32Array(MOTES * 3);
for (let i = 0; i < MOTES; i++) { moteP[i * 3] = rnd(-20, 20); moteP[i * 3 + 1] = rnd(0, 26); moteP[i * 3 + 2] = rnd(-20, 20); }
const moteGeo = new THREE.BufferGeometry(); moteGeo.setAttribute('position', new THREE.BufferAttribute(moteP, 3));
const motes = new THREE.Points(moteGeo, new THREE.PointsMaterial({ map: glowTexOf('255,220,160'), color: 0xffe0b0, size: .5, transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending })); motes.frustumCulled = false; scene.add(motes);
function updateMotes(dt, tt) {
  const c = camera.position;
  for (let i = 0; i < MOTES; i++) {
    moteP[i * 3] += Math.sin(tt * .3 + i) * dt * .25; moteP[i * 3 + 1] += Math.cos(tt * .2 + i * 1.3) * dt * .15;
    for (const [k, v, r] of [[0, c.x, 20], [1, c.y + 10, 14], [2, c.z, 20]]) { const o = moteP[i * 3 + k] - v; if (o > r) moteP[i * 3 + k] -= 2 * r; else if (o < -r) moteP[i * 3 + k] += 2 * r; }
  }
  moteGeo.attributes.position.needsUpdate = true;
}

/* ---------- objective markers ---------- */
const beacon = new THREE.Group(); scene.add(beacon);
const beaconGem = mesh(new THREE.OctahedronGeometry(.6), B(0xffd24a), 0, 4.4, 0, beacon); beaconGem.scale.y = 1.5;
{ const h = mesh(new THREE.PlaneGeometry(3.2, 3.2), addMat(glowTexOf('255,210,80'), .5), 0, 4.4, 0, beacon); h.userData.bill = 1; }

// checkpoint flags
function makeFlag(x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  mesh(new THREE.CylinderGeometry(.06, .06, 3.2, 6), M(0xd8d0c0), 0, 1.6, 0, g);
  const cloth = mesh(new THREE.PlaneGeometry(1.2, .75), new THREE.MeshStandardMaterial({ color: 0x8a8a8a, side: THREE.DoubleSide, roughness: .8 }), .62, 2.85, 0, g);
  const glow = mesh(new THREE.PlaneGeometry(2.6, 2.6), addMat(glowTexOf('255,230,140'), 0), .4, 2.7, 0, g); glow.userData.bill = 1;
  return { set(on) { cloth.material.color.setHex(on ? 0xd4213a : 0x8a8a8a); glow.material.opacity = on ? .45 : 0; }, cloth };
}
const START = { x: PARLOR.BED.x, y: .4, z: PARLOR.BED.z - .4, yaw: PARLOR.BED.yaw }; // in Clara's doll's bed under the tree
const CP = [{ x: -173, y: 0, z: -20, yaw: -Math.PI / 2 }, { x: 140, y: 0, z: 50, yaw: Math.atan2(-15, -42) }];
const flags = [makeFlag(-174.5, 0, -26), makeFlag(137.5, 0, 47)];

// your musket, where it slid under the punch table when Fritz broke you
const PEP = { x: -178, y: 0, z: -12 };
const pickup = new THREE.Group(); pickup.position.set(PEP.x, PEP.y, PEP.z); scene.add(pickup);
const pepModel = new THREE.Group(); pepModel.position.y = 1.5; pickup.add(pepModel);
{ const h = mesh(new THREE.PlaneGeometry(3, 3), addMat(glowTexOf('255,220,140'), .55), 0, 1.2, 0, pickup); h.userData.bill = 1; }
/* ---------- viewmodels (separate scene so they never clip into things) ---------- */
// the peppermint repeater: a candy-striped barrel fed from a spinning peppermint drum
function buildPepper(g, vm) {
  const red = M(0xc41a32, { roughness: .45 }), white = M(0xfbf6ee, { roughness: .45 }), caneM = new THREE.MeshStandardMaterial({ map: caneTex, roughness: .35 });
  mesh(new THREE.BoxGeometry(.11, .12, .42), red, 0, -.01, -.08, g);
  const b = mesh(new THREE.CylinderGeometry(.035, .04, .5, 10), caneM, 0, .02, -.5, g); b.rotation.x = Math.PI / 2;
  const tip = mesh(new THREE.CylinderGeometry(.05, .05, .05, 10), white, 0, .02, -.75, g); tip.rotation.x = Math.PI / 2;
  const drum = new THREE.Group(); drum.position.set(0, .085, -.2); g.add(drum);
  const swM = new THREE.MeshStandardMaterial({ map: swirlTex, roughness: .3 });
  mesh(new THREE.CylinderGeometry(.085, .085, .045, 18), [white, swM, swM], 0, 0, 0, drum);
  const grip = mesh(new THREE.BoxGeometry(.07, .2, .09), white, 0, -.14, .08, g); grip.rotation.x = -.3;
  mesh(new THREE.BoxGeometry(.08, .1, .22), red, 0, -.03, .2, g);
  const fl = mesh(new THREE.OctahedronGeometry(.07), new THREE.MeshBasicMaterial({ color: 0xffb0b8, transparent: true, opacity: .95 }), 0, .02, -.82, g); fl.scale.set(1, 1, 2); fl.visible = false;
  return { drum, fl };
}
{ const mk = castMusket(); mk.scale.setScalar(2.2); mk.rotation.set(0, -1.2, .25); mk.position.y = -.6; pepModel.add(mk); }

/* ---------- weapons ---------- */
/* ---------- audio ---------- */
Object.assign(sfx, {
  cock() { tone(700, .04, 'square', .05); tone(500, .05, 'square', .05, null, .08); },
  stomp(k) { noise(.35, .55 * k, 260); tone(58, .34, 'sine', .5 * k, 34); },
  tink() { tone(2600, .08, 'sine', .08, 2000); },
  gnaw() { noise(.06, .12, 3500); },
  drum() { for (let i = 0; i < 6; i++) { noise(.05, .3, 900, i * .07); tone(160, .06, 'sine', .15, 90, i * .07); } },
  chime() { [0, .4, .8].forEach((d, i) => tone([784, 659, 523][i], 2.2, 'sine', .22, null, d)); }
});

/* ---------- the mission's state ---------- */
let phase = 'cross1', boss = null;
let treeHP = 100, wave = 0, waveQ = [], waveT = 0, waveGap = 2, waveRest = 0, ambushT = 0, pityT = 0, squashN = 0;

/* ---------- effects ---------- */
const exTex = canvasTex(64, 64, (g) => { g.fillStyle = '#ffd24a'; g.font = '900 54px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeStyle = '#3a0712'; g.lineWidth = 8; g.strokeText('!', 32, 34); g.fillText('!', 32, 34); });
const zTex = canvasTex(64, 64, (g) => { g.fillStyle = '#cfe0ff'; g.font = '900 40px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('z', 32, 34); });
/* ---------- rats ---------- */
const TYPES = {
  mouse: gruntType(), // the melee grunt: the same in every mission (tuning/foes.js); bites, no sword
  scout: { hp: 1, spd: 8.2, dmg: 5, pts: 75, s: .75, col: ROLE_COL.runner },
  gunner: shooterType({ ranged: 1 }), // the musket mouse: the same in every mission (tuning/foes.js); here it never bites
  captain: captainType({ ranged: 1 }), // its captain: on the fireplace side, and by the tree
  rat: bruteType(), // the brute rat: the same in every mission (tuning/foes.js); melee only, no gun
  sapper: minerType(), // the miner: the same in every mission (tuning/foes.js); here it gnaws the tree
  major: { hp: 46, spd: 3.8, dmg: 12, pts: 4000, s: 2.3, col: 0x4a3a44, ranged: 1 }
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
function ratGun(body, bits, x, y, z, k = 1) { // a rat-sized blunderbuss held at the hip
  const gunG = new THREE.Group(); gunG.position.set(x, y, z); gunG.scale.setScalar(k); body.add(gunG);
  const bl = mesh(new THREE.CylinderGeometry(.06, .045, .95, 8), M(0x2b2f3a, { metalness: .6, roughness: .4 }), 0, 0, .35, gunG); bl.rotation.x = Math.PI / 2;
  const bell = mesh(new THREE.CylinderGeometry(.1, .06, .14, 8), M(0xb8703a, { metalness: .6, roughness: .4 }), 0, 0, .86, gunG); bell.rotation.x = Math.PI / 2;
  mesh(new THREE.BoxGeometry(.1, .16, .45), M(0x5a3418), 0, -.05, -.25, gunG);
  const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexOf('255,90,60'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  gl.position.set(0, 0, .95); gl.scale.setScalar(.7); gl.visible = false; gunG.add(gl); bits.glint = gl; bits.muzzle = gunG;
}
function buildMouse(type) {
  if (isShared(TYPES[type])) { const R = buildShared(TYPES[type]); return { g: R.g, body: R.body, bits: R.bits }; } // engine/bodies.js
  const T_ = TYPES[type], fur = furMats[type] || (furMats[type] = M(T_.col));
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const b = mesh(G.body, fur, 0, .62, 0, body); b.scale.set(.85, .8, 1.2);
  const tail = mesh(G.tail, pinkM, 0, .5, -1.15, body); tail.rotation.x = -1.2;
  const bits = { eyes: [], xeyes: [], tongue: null, feet: [] };
  [[-.3, .3], [.3, .3], [-.3, -.35], [.3, -.35]].forEach(([x, z]) => bits.feet.push(mesh(G.foot, pinkM, x, .1, z, body)));
  mouseHead(body, 0, .95, .62, fur, bits);
  if (type === 'gunner') { mesh(new THREE.CylinderGeometry(.2, .22, .34, 6), shakoM, 0, 1.36, .62, body); const m = mesh(G.sword, M(0x5a3418), .38, .78, .55, body); m.scale.set(1.4, 1.4, 1.2); }
  else if (type === 'sapper') { // a miner's cap with a candle stub, and big gnawing teeth
    mesh(new THREE.CylinderGeometry(.24, .26, .16, 7), M(0x3a2a1a), 0, 1.3, .55, body);
    mesh(new THREE.CylinderGeometry(.05, .05, .16, 5), whiteM, 0, 1.44, .72, body);
    mesh(new THREE.BoxGeometry(.16, .14, .05), whiteM, 0, .82, 1.33, body);
  } else if (type === 'major') { // tall bearskin hat, gold epaulettes, a drum on the belly and a big blunderbuss
    mesh(new THREE.CylinderGeometry(.32, .36, .8, 8), M(0x15151a), 0, 1.55, .6, body);
    mesh(new THREE.BoxGeometry(.06, .5, .06), goldM, .2, 1.6, .9, body);
    [-1, 1].forEach(s => mesh(new THREE.CylinderGeometry(.16, .16, .08, 8), goldM, s * .5, 1.02, .2, body));
    const drum = mesh(new THREE.CylinderGeometry(.42, .42, .42, 12), M(0xb3122e), 0, .55, .82, body); drum.rotation.x = Math.PI / 2;
    mesh(new THREE.TorusGeometry(.42, .04, 4, 14), goldM, 0, .55, 1.03, body);
    ratGun(body, bits, .55, .85, .5, 1.3);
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
  STEALTH.join(e, { mode, yaw: e.face }); STEALTH.mark(e, 1.9); // sight, hearing and the ? / ! / z (engine/stealth.js)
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
// a scripted alarm, a hit or a shot nearby: it knows where you are, and calls the mice near it (engine/stealth.js)
function becomeAlert(e) { e.alertIn = -1; if (e.mode !== 'alert') STEALTH.alert(e); e.seenT = 0; }
function onMouseAlert(e) { e.alertIn = -1; e.g.rotation.y = e.yaw; e.body.rotation.x = 0; if (Math.hypot(e.x - P.x, e.y - P.y, e.z - P.z) < 35) sfx.alert(); }
function noiseAt(x, y, z, radius) { STEALTH.noise(x, y, z, radius); }
// walking while not alert: never off a settee or a present, never up one; stops and looks round from there instead
function stepTo(e, gx, gz, sp, dt) {
  const dx = gx - e.x, dz = gz - e.z, d = Math.hypot(dx, dz);
  if (d < .05 || !e.ground) return d;
  const st = Math.min(sp * dt, d), nx = e.x + dx / d * st, nz = e.z + dz / d * st, gh = groundAt(nx, nz, e.y + .01, e.r * .5).h;
  if (gh < e.y - .6) return 0;
  const px = e.x, pz = e.z; e.x = nx; e.z = nz; pushOut(e, e.r, e.y, e.h);
  if (Math.hypot(e.x - px, e.z - pz) < st * .2) { if ((e.stuck += dt) > 1) { e.stuck = 0; return 0; } } else e.stuck = 0;
  STEALTH.faceTo(e, Math.atan2(dx, dz), dt); return d;
}
STEALTH.use({
  foes: () => mice, los: (ax, ay, az, bx, by, bz) => los(ax, ay, az, bx, by, bz), feet: e => e.y, eye: e => e.y + .9 * e.T.s, walk: stepTo,
  // the cave under the punch table is dim; everywhere else the chandelier lights the room
  light: (x, y, z) => x > TABLE.x0 && x < TABLE.x1 && z > TABLE.z0 && z < TABLE.z1 && y < TABLE.top ? .75 : 1,
  keepAlert: e => e.type === 'major' || e.type === 'sapper' || e.zone === 'wave' || e.zone === 'boss' || e.zone === 'ambush' || phase === 'sappers' || phase === 'boss',
  mates: e => mice.filter(o => Math.hypot(o.x - e.x, o.y - e.y, o.z - e.z) < 14 && los(e.x, e.y + 1, e.z, o.x, o.y + 1, o.z)),
  onAlert: onMouseAlert, onWake: e => { e.body.rotation.z = 0; e.body.position.y = 0; }, hideName: 'in cover'
});
// hiding places: under the armchair, and crouched beside the presents, the settees and the sofa (engine/stealth.js)
{
  const H = (x, z, r, name) => { STEALTH.hide(x, z, r, 0, 2.6).name = name; };
  H(RX - 24, -115, 17, 'under the armchair');
  for (const [x0, x1, z0, z1, h] of PRESENTS) if (h >= 1.6) H((x0 + x1) / 2, (z0 + z1) / 2, Math.max(x1 - x0, z1 - z0) / 2 + 2.2, 'beside a present');
  for (const [x0, x1, zf] of [[-90, -24, RZ - 20], [24, 90, RZ - 20], [-95, -52, -RZ + 20], [52, 95, -RZ + 20], [COUCH.x0, COUCH.x1, COUCH.z1]])
    for (let x = x0 + 4; x <= x1 - 4; x += 8) H(x, zf + (zf > 0 ? -3 : 3), 4.4, zf === COUCH.z1 ? 'beside the sofa' : 'beside a settee');
}
// cartoon death: hop up, flip onto the back with feet in the air, X eyes and tongue out, then fade away
const DEATH = 2.7;
function deathPose(e, dt) {
  const t = (e.dt += dt), hop = Math.min(t / .5, 1), f = hop * hop * (3 - 2 * hop);
  e.g.position.set(e.x, e.y + (t < .5 ? (6 * t - 12 * t * t) * (1.6 / (1 + e.T.s * .6)) : 0), e.z);
  const land = t > .5 && t < .75 ? Math.sin((t - .5) / .25 * Math.PI) * .12 : 0; // little bounce on landing
  e.body.rotation.set(0, 0, f * Math.PI + (t > .5 ? Math.sin(t * 9) * .05 * Math.max(0, 1.6 - t) : 0));
  e.body.position.set(0, f * 1.22 + land, 0);
  e.bits.feet.forEach((ft, k) => { ft.position.y = (ft.userData.y0 ?? .1) - (t > .45 && t < 1.9 ? Math.max(0, Math.sin(t * 26 + k * 1.9)) * .09 : 0); });
  const tg = e.bits.tongue; tg.scale.y = Math.min(1, Math.max(.01, (t - .35) * 4)); tg.rotation.z = Math.sin(t * 5) * .18; tg.rotation.x = .25;
  if (t > 1.9) { const op = Math.max(0, 1 - (t - 1.9) / .8); e.g.traverse(o => { if (o.material && !o.isSprite) o.material.opacity = op; }); }
}
const liveMice = () => mice.filter(m => !m.dying).length;
function majorBrain(e, dt, dh, ux, uz) {
  e.dashCD = (e.dashCD ?? 4) - dt; e.callT = (e.callT ?? 12) - dt;
  if (!e.mad && e.hp < e.T.hp / 2) { e.mad = true; banner('The Rat Major is furious!', 'Faster charges, more rats', 2.2); sfx.roar(); }
  if (e.stun > 0) { e.stun -= dt; e.body.rotation.z = Math.sin(e.stun * 20) * .25; return { mx: ux, mz: uz, sp: 0, go: false }; }
  if (e.callT <= 0) { // a drumroll, and more rats pour out of the nearest hole
    e.callT = e.mad ? 11 : 14;
    if (liveMice() < 10) { const h = nearestHole(e.x, e.z); for (let k = 0; k < 2; k++) { const m = spawn(k ? 'mouse' : 'scout', h.x + rnd(-1, 1), 0, h.z + rnd(-1, 1), 'idle', 'boss'); alertMouse(m, .2 + k * .3); } }
    sfx.drum(); hint('The Rat Major drums up more rats', 1800);
  }
  if (e.wind > 0) { // rears up before a charge: the moment to shoot or sidestep
    e.wind -= dt; e.body.scale.set(1 + Math.sin(e.wind * 30) * .06, 1.15, 1);
    if (e.wind <= 0) { e.wind = 0; e.dash = .8; e.dx = ux; e.dz = uz; }
    return { mx: ux, mz: uz, sp: 0, go: false };
  }
  if (e.dash > 0) { e.dash -= dt; if (e.dash <= 0) { e.dash = 0; e.dashCD = e.mad ? 3.2 : 4.6; } return { mx: e.dx, mz: e.dz, sp: e.mad ? 17 : 14, go: true }; }
  if (e.see && dh > 5 && dh < 22 && e.dashCD <= 0) { e.wind = .7; sfx.roar(); e.shoot = Math.max(e.shoot, 1.2); return { mx: ux, mz: uz, sp: 0, go: false }; }
  return e.mad ? { mx: ux, mz: uz, sp: e.T.spd * 1.35, go: true } : null;
}
function updBoss() { bossBar(boss ? Math.max(0, boss.hp / boss.T.hp) : null); }
function nearestHole(x, z) { let b = HOLES[0], bd = 1e9; for (const h of HOLES) { const d = Math.hypot(h.x - x, h.z - z); if (d < bd) { bd = d; b = h; } } return b; }

const nutGeo = new THREE.IcosahedronGeometry(.28, 0), nutM = M(0x7a4a22), lumpGeo = new THREE.BoxGeometry(.6, .6, .6), lumpM = M(0xffffff, { emissive: 0x2a2418, roughness: .35 });
function throwAt(e, spread = 0, big = false) {
  const from = new THREE.Vector3(e.x, e.y + 1.1 * e.T.s, e.z);
  const to = new THREE.Vector3(P.x, P.y + 1, P.z);
  const d = to.sub(from).normalize(); d.applyAxisAngle(new THREE.Vector3(0, 1, 0), spread);
  foeShot(from, d.multiplyScalar(big ? 15 : 17), { mesh: new THREE.Mesh(big ? lumpGeo : nutGeo, big ? lumpM : nutM), dmg: big ? 9 : 7, r: big ? .55 : .3, why: 'mice', color: big ? 0xffffff : 0x7a4a22 });
}
const bulletGeo = new THREE.BoxGeometry(.12, .12, .7), bulletM = B(0xffd27a);

// the sabre sweeps a wide arc and knocks mice back: off a ledge, or off a weight, is a long way down
// corks: fly from the muzzle to whatever they hit, then bounce and roll away
function damage(e, n, at, info) {
  // a blade from behind, or on a sleeper, takes a mouse down without a sound (engine/stealth.js)
  if (info && info.kind === 'melee' && e.type !== 'major' && STEALTH.unaware(e)) { score += 250; hint('Silent takedown +250', 1400); kill(e); noiseAt(e.x, e.y, e.z, STEALTH.T.takedown); return; }
  if (info && info.kind === 'trap') { // a rat trap snaps shut: the end of an ordinary rat, a nasty pinch for the Major
    if (e.type === 'major') { e.stun = 1.5; e.wind = 0; e.dash = 0; n = 8; banner('Snap!', 'The Rat Major stepped in a trap', 1.4); }
    else { n = e.hp; score += 50; hint('Snap! +50', 900); }
  } else if (info) {
    knock(e, info, info.kind === 'pellet' ? 6 : e.type === 'major' ? .25 : 1);
    if (info.kind === 'blast' && e.type !== 'major') e.vy = 4;
  }
  e.hp -= n; e.hitT = .12; burst(at, 0xf3ead6, 6, 4, .8);
  if (e.mode !== 'alert') becomeAlert(e);
  if (e === boss) updBoss();
  if (e.hp <= 0) kill(e);
}
function kill(e, quiet) {
  if (e.dying) return;
  e.dying = 1; e.dt = 0; if (!quiet) { score += e.T.pts; kills++; sfx.squeak(); }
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
  if (!quiet && e.type !== 'major' && state === 'play') { KIT.drop(e, phase === 'sappers' || phase === 'boss' ? .4 : .3); if (Math.random() < .1) dropPlum(e.x, e.z, e.y); }
  if (e === boss) bossDown(e);
  updHud();
}
const fallHurt = d => d > 11 ? Math.round((d - 11) * 2.4) : 0;
function ratShot(e, spread = 0) {
  e.g.updateMatrixWorld(true); const from = e.bits.muzzle.localToWorld(new THREE.Vector3(0, 0, .95));
  const to = new THREE.Vector3(P.x, P.y + 1.1, P.z); const d = to.sub(from).normalize(); d.applyAxisAngle(UPV, spread);
  d.x += rnd(-.035, .035); d.y += rnd(-.02, .02); d.z += rnd(-.035, .035); d.normalize();
  foeShot(from, d.multiplyScalar(38), { mesh: new THREE.Mesh(bulletGeo, bulletM), life: 3, dmg: e.type === 'major' ? 8 : 7, r: .25, why: 'mice', spin: false, face: true, color: 0x7a4a22 });
  burst(from, 0xffc060, 5, 3, .7, .5); sfx.ratShot();
}
let outT = 0, outAt = null, treeWarned = false;

/* ---------- the mission ---------- */
const OBJ = {
  cross1: 'Get your musket back from under the punch table',
  cross2: 'Cross back over the dance floor to the Christmas tree',
  sappers: 'Stop the miners gnawing the tree',
  boss: 'Beat the Rat Major',
  out: 'The party is saved'
};
// who stands where: [type, x, y, z, mode]; a mode of 'hard' (or 'hard sleep') only on Hard, 'normal' on Normal and Hard.
// On the way out you have only your sabre, so it's plain mice; the musket mice and brutes come once you have your musket back
const OUT_TREE = [['mouse', 124, 0, 56], ['mouse', 116, 0, 32], ['mouse', 128, 0, 12, 'normal']]; // the mice that slip in at the start
const OUT_FLOOR = [['mouse', 40, 0, 14], ['mouse', -20, 0, -22], ['scout', -64, 0, 6, 'normal'], ['mouse', 10, 0, 40, 'hard']];
const UNDER = [['mouse', -168, 0, -29], ['mouse', -150, 0, -8], ['mouse', -181, 0, 15, 'sleep'], ['mouse', -190, 0, -38, 'sleep'], ['scout', -176, 0, 16, 'normal'], ['rat', -151, 0, -15, 'hard']];
// in the middle of the ring, between the lane and the couple turning on the spot; musket mice on the settees behind the garland
const FLOOR = [['mouse', -50, 0, 10], ['gunner', -40, 0, -35], ['mouse', 35, 0, 15], ['scout', 30, 0, -25], ['rat', 0, 0, 40, 'normal'], ['captain', -47.5, 2.2, -22.5, 'normal'], ['scout', -25, 0, 35], ['mouse', 45, 0, 30],
  ['gunner', -55, 20, 126], ['gunner', 55, 20, 126, 'normal'], ['gunner', -72, 20, -126, 'hard'], ['gunner', 72, 20, -126]];
const TREEZ = [['captain', 144.4, 5, 72.6, 'normal'], ['rat', 170, 0, 89.5], ['sapper', 155, 0, 85.4], ['sapper', 150, 0, 97], ['mouse', 165, 0, 67], ['scout', 137.5, 0, 102], ['gunner', 171.25, 3.5, 103.25],
  ['mouse', 128, 0, 72], ['scout', 181, 0, 124, 'hard']];
const GIFTS_AT = [ // presents lying about: [what's inside, x, z, part of the room]
  ['gren', -188.6, -54.5, 0], ['musket', -170, 10, 0], ['musket', -168.7, -2.5, 0], ['trap', -164.8, -22, 0], ['musket', -126, -98, 0],
  ['musket', -55, 25, 1], ['gren', 50, 20, 1], ['trap', -35, -40, 1], ['musket', 40, -10, 1], ['musket', -10, 48, 1], ['musket', -125, 0, 1],
  ['musket', 172.5, 87, 2], ['musket', 153, 109.5, 2], ['gren', 170, 69.5, 2], ['trap', 162.5, 105.75, 2], ['musket', 147.5, 64.5, 2], ['gren', 137.5, 64.5, 2], ['musket', 120, -10, 2]
];
const PLUMS = [[-192.4, -67.4, 0], [-186.9, -22.5, 0], [-142.4, -96.2, 0], [-45, -35, 1], [30, 40, 1], [55, -20, 1], [-130, 60, 1], [142.5, 99.5, 2], [177.5, 77, 2], [157.5, 62, 2]];
const WAVES = [{ sap: 6, extra: ['mouse', 'mouse'], gap: 2.2 }, { sap: 8, extra: ['gunner', 'mouse', 'scout'], gap: 1.8 }, { sap: 10, extra: ['rat', 'scout', 'gunner', 'mouse'], gap: 1.5 }];
const diffOK = m => !m || !/hard|normal/.test(m) || DIFF.id === 'hard' || (/normal/.test(m) && DIFF.id === 'normal');
function spawnSet(list, zone) { return list.filter(r => diffOK(r[4])).map(([t, x, y, z, mode]) => spawn(t, x, y, z, /sleep/.test(mode || '') ? 'sleep' : 'sentry', zone)); }
function spawnKit(minZone) { GIFTS_AT.forEach(([k, x, z, zn]) => { if (zn >= minZone) KIT.present(k, x, 0, z); }); PLUMS.forEach(([x, z, zn]) => { if (zn >= minZone) dropPlum(x, z, 0, true); }); }

function setPhase(p) { phase = p; setObjective(OBJ[p] + (p === 'sappers' ? ` (wave ${wave + 1} of 3)` : '')); }
function target() {
  if (phase === 'cross1') return pickup.visible ? { x: PEP.x, y: 0, z: PEP.z } : { x: TREE.x, y: 0, z: TREE.z };
  if (phase === 'cross2') return { x: TREE.x - 12, y: 0, z: TREE.z - 15 };
  if (phase === 'sappers') { let b = null, bd = 1e9; for (const e of mice) if (!e.dying && e.type === 'sapper') { const d = Math.hypot(e.x - P.x, e.z - P.z); if (d < bd) { bd = d; b = e; } } return b ? { x: b.x, y: b.y, z: b.z } : null; }
  if (phase === 'boss' && boss) return { x: boss.x, y: boss.y, z: boss.z };
  return null;
}
function saveCheckpoint(i) { SAVE.checkpoint({ i, treeHP: Math.max(treeHP, 60) }); flags[i].set(true); }
function findMusket() {
  pickup.visible = false; KIT.add('musket', GUNS.musket.give);
  giveGun('musket', true, isTouch ? 'Tap FIRE to shoot, AIM for steadier sights, LOAD to reload. SWAP back to the sabre' : 'Click to shoot, Z for steadier sights, R to reload. 2 for the sabre, 1 for the musket');
  if (phase === 'cross1') {
    setPhase('cross2'); saveCheckpoint(0);
    spawnSet(FLOOR, 'floor'); spawnSet(TREEZ, 'tree'); ambushT = 10;
    setTimeout(() => { if (phase === 'cross2' && state === 'play') banner('Miners at the tree!', 'The rats are gnawing the Christmas tree. Get back across', 3); }, 3400);
  }
}
function startSappers() {
  setPhase('sappers'); wave = 0; $('treeB').hidden = false; updHud();
  banner('Miners!', 'Rats are pouring out of the holes to gnaw through the tree. Keep them off it', 3.2); sfx.drum();
  queueWave();
  for (const e of mice) if (e.zone === 'tree') alertMouse(e, rnd(.2, 1));
}
function queueWave() {
  const W = WAVES[wave]; waveQ = Array(W.sap).fill('sapper').concat(W.extra);
  for (let i = waveQ.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [waveQ[i], waveQ[j]] = [waveQ[j], waveQ[i]]; }
  waveQ.unshift('sapper'); waveGap = W.gap; waveT = 1; setPhase('sappers');
}
function waveSpawn(type) {
  const h = HOLES[Math.random() < .85 ? Math.floor(Math.random() * 3) : 3];
  const e = spawn(type, h.x + (h.ry === Math.PI ? rnd(-1.5, 1.5) : -1.2), 0, h.z + (h.ry === Math.PI ? -1.2 : rnd(-1.5, 1.5)), 'idle', 'wave');
  becomeAlert(e); if (e.ex) e.ex.visible = false;
}
function startBoss(fromCP) {
  setPhase('boss'); if (!fromCP) saveCheckpoint(1);
  const h = HOLES[2]; boss = spawn('major', h.x - 3, 0, h.z, 'idle', 'boss'); becomeAlert(boss); boss.shoot = 2.5;
  updBoss(); sfx.roar(); sfx.drum();
  banner('The Rat Major', 'He leads the miners. Lure him under the dancers\' feet', 3.4);
}
function bossDown(e) {
  boss = null; bossBar(null); setPhase('out'); score += 1500;
  outAt = { x: e.x, z: e.z }; outT = .6;
}
// a shoe comes down: shake, dust, and woe to whatever is underneath
onLand = (x, z, fx, fz) => {
  const dP = Math.hypot(P.x - x, P.z - z);
  if (dP < 75) sfx.stomp(.15 + .85 * (1 - dP / 75) ** 2);
  if (dP < 26) P.shake = Math.max(P.shake, .24 * (1 - dP / 26));
  if (dP < 55) { burst(new THREE.Vector3(x + fx * 4.5, .4, z + fz * 4.5), 0xd9c8a8, 5, 6, 1.3, .8); burst(new THREE.Vector3(x - fx * 4.5, .4, z - fz * 4.5), 0xd9c8a8, 3, 5, 1.1, .8); }
  if (state === 'play' && P.y < 6 && underShoe(x, z, fx, fz, P.x, P.z, P.r * .7)) {
    // shove the soldier out from under the shoe before it settles
    const tt = clamp((P.x - x) * fx + (P.z - z) * fz, -4.6, 4.4), cx = x + fx * tt, cz = z + fz * tt, rr = (tt > 0 ? 3.6 : 3.2) + P.r + .5;
    let dx = P.x - cx, dz = P.z - cz, l = Math.hypot(dx, dz); if (l < .01) { dx = fz; dz = -fx; l = 1; }
    P.x = cx + dx / l * rr; P.z = cz + dz / l * rr; P.kx = dx / l * 8; P.kz = dz / l * 8; P.vy = 5; P.ground = false; P.gs = null;
    hurtPlayer(30, 'foot', 'shoe');
    if (state === 'play') hint('Stepped on! A dark shadow means a shoe is coming down there', 2600);
  }
  for (const e of mice) {
    if (e.dying || e.y > 6 || !underShoe(x, z, fx, fz, e.x, e.z, e.r * .6)) continue;
    if (e.type === 'major') { if ((e.footCD || 0) > time) continue; e.footCD = time + 1; e.stun = 1.8; e.wind = 0; e.dash = 0; damage(e, 10, new THREE.Vector3(e.x, e.y + 2, e.z)); if (!e.dying) banner('Stomp!', 'A dancer stepped on the Rat Major', 1.4); }
    else { kill(e); squashN++; if (state === 'play' && Math.hypot(e.x - P.x, e.z - P.z) < 40) { score += 50; if (squashN === 1) hint('Squashed! The dancers flatten rats too', 1800); } }
  }
  for (const t of KIT.traps) if (!t.snapped && underShoe(x, z, fx, fz, t.x, t.z, .6)) { t.snapped = true; t.ch.visible = false; sfx.snap(); }
};

/* ---------- cutscenes, played in the game's own world (the game's opening is in opening.js) ---------- */
let youFig = null; // you, seen from outside in the cutscenes
const youModel = () => { if (!youFig) { youFig = castNutcracker(); scene.add(youFig.g); youFig.bandage.visible = true; } youFig.g.visible = true; return youFig; };
function playOutro(at) {
  const eye = [P.x, P.y + EYE, P.z], bx = at.x, bz = at.z, H = HOLES[0], Y = youModel(), sx = P.x, sz = P.z, hx = H.x - 1.4, hz = H.z;
  for (const e of mice) if (!e.dying) { e.flee = nearestHole(e.x, e.z); }
  Y.g.visible = false;
  const walk = (k, t) => { const x = lerp(sx, hx, k), z = lerp(sz, hz, k), sw = Math.sin(t * 11) * .6; Y.g.position.set(x, 0, z); Y.g.rotation.y = Math.atan2(hx - sx, hz - sz); pose(Y, { legL: sw, legR: -sw, armL: -sw * .6, armR: sw * .6 }); Y.body.position.y = Math.abs(Math.sin(t * 11)) * .05; };
  let t = 0;
  CUT.play([
    shot(3.6, 'The Rat Major goes down, and his miners scatter for their holes.', eye, [P.x + (P.x - bx) * .3, P.y + 6, P.z + (P.z - bz) * .3], [bx, 1.2, bz], [bx, 1, bz]),
    { d: 5, cap: 'They are running back into the walls, where the Mouse King keeps his stores. You go in after them.', start() { Y.g.visible = true; t = 0; },
      cam: k => { const x = lerp(sx, hx, k * .9), z = lerp(sz, hz, k * .9); return [x - (hx - sx) * .08 + 3, 2.6, z - (hz - sz) * .08 - 3, x + (hx - sx) * .1, 1.2, z + (hz - sz) * .1]; },
      tick(dt, k) { t += dt; walk(Math.min(1, k * 1.05), t); } },
    { d: 2.6, cap: 'Into the walls!', cam: k => [hx - 9, 2.4, hz - 5, H.x, 1.6, H.z], start() { t = 0; },
      tick(dt, k) { t += dt; walk(1, t); Y.g.position.x = hx + k * 2; Y.g.visible = k < .7; } }
  ], () => { if (youFig) youFig.g.visible = false; endGame(true); }, { unlock: true });
}
LEVEL.cutWorld = dt => {
  updateDancers(dt, true);
  for (let i = mice.length - 1; i >= 0; i--) {
    const e = mice[i];
    if (e.dying) { deathPose(e, dt); if (e.dt >= DEATH) { scene.remove(e.g); mice.splice(i, 1); } continue; }
    e.ph += dt;
    if (e.flee) {
      const dx = e.flee.x - e.x, dz = e.flee.z - e.z, d = Math.hypot(dx, dz);
      if (d < 1.5) { scene.remove(e.g); mice.splice(i, 1); continue; }
      e.x += dx / d * 10 * dt; e.z += dz / d * 10 * dt; pushOut(e, e.r, e.y, e.h);
      e.g.position.set(e.x, e.y, e.z); e.g.rotation.y = Math.atan2(dx, dz); e.body.position.y = Math.abs(Math.sin(e.ph * 14)) * .14;
    } else if (e.type === 'sapper') e.body.rotation.x = Math.sin(e.ph * 18) * .12;
  }
};

/* ---------- game flow ---------- */
/* ---------- the mission's hooks into the engine ---------- */
LEVEL.targets = () => foeTargets(mice);
LEVEL.onShot = (g, G) => noiseAt(P.x, P.y, P.z, G.noise);
LEVEL.onNoise = (p, r) => noiseAt(p.x, p.y, p.z, r);
LEVEL.onMusic = beatSync; // the dancers keep time with the music
NUT.on('hud', () => { $('treeI').style.width = clamp(treeHP, 0, 100) + '%'; });
function resetWorld() {
  pickup.visible = true; flags.forEach(f => f.set(false)); treeHP = 100; lightsTree.forEach(L => L.m.visible = true); if (youFig) youFig.g.visible = false;
  wave = 0; waveQ = []; waveRest = 0; treeWarned = false; outT = 0; ambushT = 8; squashN = 0; $('treeB').hidden = true;
}
let introSeen = false;
// the first mission teaches the basics: the sabre first, then the musket
function sabreHint() { hint(isTouch ? 'All you have is your sabre. Tap FIRE to swing it, or STAB for a quick slash' : 'All you have is your sabre. Click to swing it, or right-click for a quick slash', 5200); }
LEVEL.reset = (cpd) => {
  mice.forEach(e => scene.remove(e.g)); mice.length = 0;
  boss = null; bossBar(null);
  resetWorld();
  placePlayer(START.x, START.y, START.z, START.yaw, .16);
  if (cpd) { // back at the flag
    const c = CP[cpd.i];
    placePlayer(c.x, c.y, c.z, c.yaw);
    pickup.visible = !P.has.musket; flags[0].set(true);
    if (cpd.i === 0) { spawnSet(FLOOR, 'floor'); spawnSet(TREEZ, 'tree'); spawnKit(1); setPhase('cross2'); banner('Back at the checkpoint', 'Cross the dance floor to the tree', 2.6); }
    else { flags[1].set(true); treeHP = cpd.treeHP; $('treeB').hidden = false; spawnKit(2); startBoss(true); }
  } else {
    const first = spawnSet(OUT_TREE, 'tree'); spawnSet(OUT_FLOOR, 'floor'); spawnSet(UNDER, 'table'); spawnKit(0);
    setPhase('cross1');
    const go = () => { banner('Mice in the parlor!', 'Your musket is under the punch table. Watch the shadows on the dance floor', 3.2); sabreHint(); };
    if (introSeen) go(); else { introSeen = true; playOpening(first, go); }
  }
  updHud();
};
function fmt(t) { const s = Math.floor(t); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
LEVEL.endText = (won, why) => {
  if (won) score += 2000 + Math.round(P.hp) * 20 + Math.round(treeHP) * 10;
  return won ? { title: 'Party Saved!', text: `The tree stands, the Rat Major is beaten, and not one guest noticed a thing. ${fmt(time)}, ${kills} rats routed, ${Math.round(treeHP)}% of the tree left.` }
    : why === 'foot' ? { title: 'Stepped on', text: 'A dancing shoe came down on you. Watch the floor: a shadow that grows dark means a shoe lands there in a moment.' }
    : why === 'tree' ? { title: 'Timber!', text: 'The miners gnawed through the trunk and the tree came down across the party. Shoot the miners first, and set traps by the trunk.' }
    : why === 'ownblast' ? { title: 'Too close!', text: 'That ornament grenade burst a little too close. Throw them farther out.' }
    : why === 'fall' ? { title: 'A long way down', text: 'That drop was too far for a wooden soldier. Climb down a bit at a time.' }
    : { title: 'Dragged off', text: `The rats carried you off after ${fmt(time)} at the party.` };
};
LEVEL.menuCam = t => { // a slow look across the dance floor for the title screen
  updateDancers(1 / 60, true);
  t *= .1; camera.position.set(-140 + Math.sin(t) * 20, 3 + Math.sin(t * .7), -70 + Math.cos(t) * 25); camera.lookAt(0, 30, 0);
};
LEVEL.debug = () => ({ mice, dancers, TREE, PEP, CP, HOLES, underShoe, findMusket, playOutro, startSappers, startBoss, setPhase, get phase() { return phase; }, get boss() { return boss; }, get treeHP() { return treeHP; }, setTree(v) { treeHP = v; }, get wave() { return wave; }, get danceT() { return danceT; } });


/* ---------- map of the floor: where the shoes are about to land ---------- */
const mc = $('map'), mg = mc.getContext('2d');
const MX = x => 4 + (x + RX) / (2 * RX) * 124, MY = z => 94 - (z + RZ) / (2 * RZ) * 90;
function drawMap() {
  mg.clearRect(0, 0, 132, 98);
  mg.fillStyle = '#4a2c16cc'; mg.fillRect(MX(-RX), MY(RZ), MX(RX) - MX(-RX), MY(-RZ) - MY(RZ));
  mg.fillStyle = '#e8e0d0aa'; mg.fillRect(MX(TABLE.x0), MY(TABLE.z1), MX(TABLE.x1) - MX(TABLE.x0), MY(TABLE.z0) - MY(TABLE.z1));
  mg.fillStyle = '#3b2415'; mg.fillRect(MX(CLOCKB.x0), MY(CLOCKB.z1), MX(CLOCKB.x1) - MX(CLOCKB.x0), MY(CLOCKB.z0) - MY(CLOCKB.z1));
  mg.fillStyle = '#c9b8a0'; mg.fillRect(MX(FIREX0), MY(-RZ + 6), MX(FIREX1) - MX(FIREX0), MY(-RZ) - MY(-RZ + 6));
  mg.strokeStyle = "#4aa05a"; mg.lineWidth = 2; mg.beginPath(); for (const c of garland) { const dx = Math.sin(c.yaw) * c.L / 2, dz = Math.cos(c.yaw) * c.L / 2; mg.moveTo(MX(c.x - dx), MY(c.z - dz)); mg.lineTo(MX(c.x + dx), MY(c.z + dz)); } mg.stroke();
  mg.fillStyle = '#b8a06088'; for (const p of PRESENTS) mg.fillRect(MX(p[0]), MY(p[3]), MX(p[1]) - MX(p[0]), MY(p[2]) - MY(p[3]));
  mg.fillStyle = '#2a7a3a'; mg.beginPath(); mg.arc(MX(TREE.x), MY(TREE.z), 7, 0, 6.3); mg.fill();
  mg.fillStyle = '#ffe27a'; mg.beginPath(); mg.arc(MX(TREE.x), MY(TREE.z), 1.6, 0, 6.3); mg.fill();
  for (const d of dancers) for (const f of d.feet) {
    if (f.up) { const a = .35 + f.prog * .65; mg.fillStyle = f.prog > .7 ? `rgba(255,60,70,${a})` : `rgba(255,170,120,${a * .7})`; mg.beginPath(); mg.arc(MX(f.sh.position.x), MY(f.sh.position.z), 2.2 + f.prog * 1.4, 0, 6.3); mg.fill(); }
    else { mg.fillStyle = '#111a'; mg.beginPath(); mg.arc(MX(f.x), MY(f.z), 2.2, 0, 6.3); mg.fill(); }
  }
  mg.fillStyle = '#ff5a5a'; for (const e of mice) if (!e.dying && e.mode === 'alert' && Math.hypot(e.x - P.x, e.z - P.z) < 45) mg.fillRect(MX(e.x) - 1, MY(e.z) - 1, 2, 2);
  const t = target();
  if (t) { mg.fillStyle = (time * 3 | 0) % 2 ? '#ffd24a' : '#ff9a4a'; mg.fillRect(MX(t.x) - 2, MY(t.z) - 2, 4, 4); }
  const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), px = MX(P.x), py = MY(P.z);
  mg.fillStyle = '#fff'; mg.beginPath(); mg.moveTo(px + fx * 5, py - fz * 5); mg.lineTo(px - fx * 3 + fz * 3, py + fz * 3 + fx * 3); mg.lineTo(px - fx * 3 - fz * 3, py + fz * 3 - fx * 3); mg.closePath(); mg.fill();
}

/* ---------- main loop ---------- */
let mapT = 0, gnawT = 0;
function physMouse(e, dt) {
  carry(e, dt);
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
LEVEL.world = solidWorld(carry, (e, drop) => { const dmg = fallHurt(drop); if (dmg) { P.shake = Math.max(P.shake, .35); sfx.thud(); hurtPlayer(dmg, 'fall', 'fall ' + drop.toFixed(1)); if (state === 'play') hint('Oof. That was a long drop', 1500); return true; } });
LEVEL.preUpdate = dt => updateDancers(dt, false);
LEVEL.update = (dt, moving) => {
  if (P.x < -RX + 1 || P.x > RX - 1 || P.z < -RZ + 1 || P.z > RZ - 1) { P.x = clamp(P.x, -RX + 1, RX - 1); P.z = clamp(P.z, -RZ + 1, RZ - 1); }
  if (P.y < -8) { P.y = 0; P.vy = 0; }

  // the peppermint repeater
  if (pickup.visible && Math.hypot(P.x - PEP.x, P.z - PEP.z) < 2.6 && P.y < 1.5) findMusket();

  // objectives
  const dTree = Math.hypot(P.x - TREE.x, P.z - TREE.z);
  if (phase === 'cross2' && dTree < 27) startSappers();
  if (phase === 'cross1' && pickup.visible && P.x > TABLE.x0 && P.x < TABLE.x1 && P.z > TABLE.z0 && P.z < TABLE.z1 && !$('hint').textContent) hint('Your musket is glinting on the napkin', 1500);
  if (phase === 'cross2' && (ambushT -= dt) <= 0) { // rats dart out of the far hole to cut you off
    ambushT = rnd(7, 10);
    if (liveMice() < 22) { const h = HOLES[3]; for (let k = 0; k < 2; k++) { const e = spawn(k ? 'mouse' : 'scout', h.x + (h.ry === Math.PI ? rnd(-1.5, 1.5) : -1.4), 0, h.z + (h.ry === Math.PI ? -1.4 : rnd(-1.5, 1.5)), 'idle', 'ambush'); alertMouse(e, .2 + k * .3); } }
  }
  if (phase === 'sappers') {
    if (waveQ.length) { if ((waveT -= dt) <= 0) { waveSpawn(waveQ.shift()); waveT = waveGap * rnd(.7, 1.3); } }
    else if (!mice.some(e => !e.dying && e.type === 'sapper')) {
      if (waveRest <= 0) { waveRest = 4.5; banner(wave < 2 ? `Wave ${wave + 1} beaten` : 'The miners are beaten', wave < 2 ? 'More are coming' : 'Something big is coming out of the hole', 2.6); score += 500; }
      else if ((waveRest -= dt) <= 0) { waveRest = 0; wave++; if (wave < 3) { queueWave(); banner(`Wave ${wave + 1}`, 'Miners coming', 2); sfx.drum(); } else startBoss(); }
    }
  }
  if (phase === 'out' && outT > 0 && (outT -= dt) <= 0) { playOutro(outAt); return; }
  if ((phase === 'sappers' || phase === 'boss') && treeHP < 50 && !treeWarned) { treeWarned = true; banner('The tree is wobbling!', 'Get those miners off the trunk', 2.2); }
  if (treeHP <= 0 && state === 'play') { endGame(false, 'tree'); return; }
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
    e.g.visible = dist < 95; // far off in the big room, a rat is a speck: skip drawing it
    if (e.mode === 'alert') e.yaw = e.g.rotation.y;
    STEALTH.sense(e, dt, dist, dx, dz); e.see = e.vis > 0 && dist < 60; // sight and hearing (engine/stealth.js)
    if (e.alertIn >= 0 && (e.alertIn -= dt) <= 0) becomeAlert(e);
    if (e.exT > 0 && (e.exT -= dt) <= 0 && e.ex) e.ex.visible = false;
    if (e.hitT > 0) { e.hitT -= dt; e.body.scale.setScalar(1 + e.hitT * 1.5); } else if (!e.wind) e.body.scale.setScalar(1);
    e.g.position.set(e.x, e.y, e.z);
    STEALTH.showMark(e, dist);
    if (e.mode !== 'alert') { // asleep, on guard, or going to look; a miner keeps gnawing the tree until it's disturbed
      const sp = e.chute ? 0 : STEALTH.behave(e, dt);
      if (e.type === 'sapper' && e.mode === 'sentry') { e.yaw = e.hyaw = Math.atan2(TREE.x - e.x, TREE.z - e.z); e.ph += dt; e.body.rotation.x = Math.sin(e.ph * 18) * .12; }
      else e.body.rotation.x = 0;
      e.g.rotation.y = e.yaw; e.g.position.set(e.x, e.y, e.z);
      if (e.mode === 'sleep') { e.ph += dt; e.body.scale.y = 1 + Math.sin(e.ph * 2) * .05; }
      else { e.ph += dt * (sp ? sp * 2.4 : 1); e.body.position.y = sp ? Math.abs(Math.sin(e.ph)) * .14 : 0; e.body.rotation.z = sp ? Math.sin(e.ph) * .12 : 0; e.body.position.z = 0; }
      continue;
    }
    // alert
    const T_ = e.T, ux = dx / dh, uz = dz / dh, same = Math.abs(dy) < 1.6, meleeRange = e.r + P.r + .35;
    let mx = ux, mz = uz, sp = T_.spd, go = e.see;
    const melee = e.type === 'mouse' || e.type === 'scout' || e.type === 'major' || !!e.T.brute;
    if (T_.shooter || e.type === 'rat' && !e.T.brute) {
      if (e.see && same) { if (dh < 10) { mx = -ux; mz = -uz; } else if (dh < 20) { const s = e.ph % 6 > 3 ? 1 : -1; mx = -uz * s; mz = ux * s; sp *= .6; } else sp *= .8; }
      else go = false;
    } else if (dh < meleeRange) go = false;
    if (e.chute) go = false;
    if (e.sideT > 0) { e.sideT -= dt; mx += -mz * e.side * 1.2; mz += mx * e.side * 1.2; const l = Math.hypot(mx, mz) || 1; mx /= l; mz /= l; }
    for (const o of mice) { if (o === e || o.dying || o.mode === 'sleep' || Math.abs(o.y - e.y) > 1.5) continue; const ox = e.x - o.x, oz = e.z - o.z, d = Math.hypot(ox, oz), rr = e.r + o.r; if (d < rr && d > .001) { mx += ox / d * (rr - d) * 1.5; mz += oz / d * (rr - d) * 1.5; } }
    if (e.aim > 0) go = false;
    if (e.type === 'sapper') { // straight for the trunk, whatever you're doing
      if (e.gx === undefined) { const a = Math.atan2(e.z - TREE.z, e.x - TREE.x) + rnd(-.3, .3); e.gx = TREE.x + Math.cos(a) * (TREE.r + .7); e.gz = TREE.z + Math.sin(a) * (TREE.r + .7); }
      const gx = e.gx - e.x, gz = e.gz - e.z, gd = Math.hypot(gx, gz);
      if (gd > (e.gnaw ? 1.4 : .9)) { mx = gx / gd; mz = gz / gd; go = true; sp = T_.spd; e.gnaw = false; } else { go = false; e.gnaw = true; }
    }
    if (e.type === 'major') { const w = majorBrain(e, dt, dh, ux, uz); if (w) { mx = w.mx; mz = w.mz; sp = w.sp; go = w.go; } }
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
        else reach = false;
      }
    }
    if (e.lunge > 0) e.lunge -= dt;
    pushOut(e, e.r, e.y, e.h);
    const moved = Math.hypot(e.x - px, e.z - pz);
    if (go && reach && moved < sp * dt * .3 && dh > meleeRange + .5) { if ((e.stuck += dt) > .35) { e.side = Math.random() < .5 ? -1 : 1; e.sideT = .8; e.stuck = 0; } } else e.stuck = 0;
    e.edgeT = !same || !reach ? e.edgeT + dt : 0;
    e.g.position.set(e.x, e.y, e.z);
    const want = e.gnaw ? Math.atan2(TREE.x - e.x, TREE.z - e.z) : e.type === 'sapper' && go ? Math.atan2(mx, mz) : e.see ? Math.atan2(dx, dz) : Math.atan2(mx, mz); let dr = want - e.g.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); e.g.rotation.y += dr * Math.min(1, dt * 10);
    if (go && moved > .001) { e.ph += dt * sp * 2.4; e.body.position.y = Math.abs(Math.sin(e.ph)) * .14; e.body.rotation.z = e.stun > 0 ? e.body.rotation.z : Math.sin(e.ph) * .12; }
    else { e.ph += dt; e.body.position.y = 0; }
    if (e.gnaw) {
      e.body.rotation.x = Math.sin(e.ph * 18) * .14; e.ph += dt;
      if (phase === 'sappers' || phase === 'boss') { treeHP -= 1.0 * dt; if ((gnawT -= dt) <= 0) { gnawT = .25; updHud(); } }
      if ((e.gnT = (e.gnT || 0) - dt) <= 0) { e.gnT = .45; burst(new THREE.Vector3(e.gx, .6, e.gz), 0xd8b080, 2, 2, .6, .6); if (dist < 30) sfx.gnaw(); }
    } else e.body.rotation.x = 0;
    e.body.position.z = e.lunge > 0 ? Math.sin(e.lunge / .3 * Math.PI) * .5 : 0;
    e.atk -= dt;
    if (dh < meleeRange + .2 && Math.abs(dy) < 1.2 && e.atk <= 0 && !T_.shooter && e.type !== 'sapper' && !(e.stun > 0)) {
      if (e.dash > 0) { e.atk = 1; e.dash = 0; P.shake = .5; const k = 9; P.kx = ux * k; P.kz = uz * k; hurtPlayer(20, 'mice', 'major charge'); }
      else { e.atk = e.type === 'major' ? (e.mad ? 1.2 : 1.6) : T_.bite || .95; e.lunge = .3; if (e.type === 'major') { P.kx = ux * 9; P.kz = uz * 9; P.vy = 4; P.ground = false; P.gs = null; } hurtPlayer(T_.dmg, 'mice', e.type + ' bite'); }
    }
    if (dh < 6 && melee) threat(e.x, e.z, e.atk < .4 ? 1 : .6);
    if (T_.shooter) { if (!e.chute) shooterTick(e, dt, () => e.see && dist < T_.shot.range, ee => shooterShot(ee)); continue; } // the carbine (engine/foes.js)
    // ranged attacks
    if (e.aim > 0) { // rats take aim (a red glint at the muzzle) before they fire
      e.aim -= dt; e.bits.glint.visible = (e.aim * 14 | 0) % 2 === 0;
      if (e.aim <= 0) { e.bits.glint.visible = false; if (e.see) { if (e.type === 'major') { ratShot(e, -.13); ratShot(e, 0); ratShot(e, .13); } else ratShot(e); } e.shoot = e.type === 'major' ? (e.mad ? 1.6 : 2.3) : rnd(1.8, 2.8); }
    } else if ((e.shoot -= dt) <= 0) {
      if (!e.see || dist > 48 || e.chute) e.shoot = .4;
      else if (e.type === 'major') { if (e.wind || e.dash || e.stun > 0 || dh < 4) e.shoot = .4; else { e.aim = .7; sfx.cock(); } }
      else if (e.type === 'rat' && !e.T.brute) { e.aim = .6; if (dist < 35) sfx.cock(); }
      else if (e.type === 'gunner') { throwAt(e); sfx.nut(); e.shoot = rnd(2.8, 4.2); }
      else if (melee && !e.T.grunt && !e.T.brute && e.edgeT > .5) { throwAt(e); sfx.nut(); e.shoot = rnd(2.4, 3.6); } // can't reach you, so it throws a nut instead (the grunt only bites)
      else e.shoot = .4;
    }
  }

  // compass and beacon
  const t = target();
  if (t) {
    objArrowTo(t.x, t.z);
    beacon.visible = phase === 'cross1' || phase === 'cross2' || phase === 'sappers'; beacon.position.set(t.x, t.y + (phase === 'sappers' ? -1.2 : 0), t.z);
  } else { beacon.visible = false; objArrowTo(null); }
  if ((mapT -= dt) <= 0) { mapT = .1; drawMap(); }
};
LEVEL.always = (dt) => {
  const tt = performance.now() / 1000;
  fireL.intensity = 1.4 + Math.sin(tt * 9) * .12 + Math.sin(tt * 5.3) * .1;
  chandL.intensity = 1.45 + Math.sin(tt * 7.3) * .05 + Math.sin(tt * 3.1) * .04; beams.rotation.y = tt * .03; chand.rotation.y = Math.sin(tt * .2) * .05;
  updateMotes(dt, tt);
  for (const L of lightsTree) L.m.scale.setScalar(.8 + .4 * (Math.sin(tt * 2 + L.ph) > 0 ? 1 : .4));
  beaconGem.rotation.y = tt * 1.5; beaconGem.position.y = 4.4 + Math.sin(tt * 2.5) * .3;
  pepModel.rotation.y = tt * 1.2; pepModel.position.y = 1.6 + Math.sin(tt * 2) * .15;
  for (const h of billboards) h.quaternion.copy(camera.quaternion);
};
const billboards = []; scene.traverse(o => { if (o.userData.bill) billboards.push(o); });
