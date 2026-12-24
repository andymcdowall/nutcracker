/* levels/shared/big-parlor.js: the Stahlbaums' parlor, where the Christmas party (mission 1) and the Great Battle at midnight both happen.
   A page loads it with data-shared="big-parlor"; the mission calls
     const PARLOR = bigParlor({ solid: { box, cyl }, lights: 'party' | 'night', parent })
   solid.box(x0, x1, y0, y1, z0, z1) and solid.cyl(x, z, r, y0, y1) get every solid piece of furniture, in the room's own coordinates
   (engine/solids.js's box and cyl fit as they are; the battle turns them into its own field boxes). Everything is built in PARLOR.G,
   so a mission can place the whole room under its own coordinates (the battle turns it so its field lies along the tree's side).
   The room: about 6 m by 4 m for the giant guests (400 by 280 here, walls 230 high), the grandfather clock in the near left corner,
   the punch table on the left wall, the fireplace on the near wall, the window on the far wall, the armchair in the near right corner,
   the sofa by the right wall, the Christmas tree in the far right corner, presents, settees and the rat holes in the baseboards.
   The party adds its guests, chandelier and garland; the battle adds the armies. lights: 'party' (warm, the guests' evening) or 'night'
   (the mission brings its own moonlight; the fire is low). Returns { G, RX, RZ, WALLH, CLOCKB, TABLE, FIRE, FIREX0, FIREX1, fireL,
   TREE, treeG, lightsTree, treeL, PRESENTS, HOLES, COUCH, BED, sun }. */
function bigParlor(o = {}) {
const party = o.lights !== 'night', S = o.solid || {}, G = new THREE.Group(); (o.parent || scene).add(G);
const RX = 200, RZ = 140;
let seed = 20261225; const prng = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const mesh = (geo, mat, x = 0, y = 0, z = 0, parent = G) => globalThis.mesh(geo, mat, x, y, z, parent);
const box = (x0, x1, y0, y1, z0, z1, ex) => (S.box && S.box(x0, x1, y0, y1, z0, z1, ex)) || { t: 'b', x0, x1, y0, y1, z0, z1 };
const cyl = (x, z, r, y0, y1, ex) => (S.cyl && S.cyl(x, z, r, y0, y1, ex)) || { t: 'c', x, z, r, y0, y1 };
const boxMesh = (s, mat) => mesh(new THREE.BoxGeometry(s.x1 - s.x0, s.y1 - s.y0, s.z1 - s.z0), mat, (s.x0 + s.x1) / 2, (s.y0 + s.y1) / 2, (s.z0 + s.z1) / 2);
const caneTex = canvasTex(32, 128, (g) => { g.fillStyle = '#f6f0e4'; g.fillRect(0, 0, 32, 128); g.fillStyle = '#d4213a'; for (let y = -32; y < 160; y += 22) { g.beginPath(); g.moveTo(0, y); g.lineTo(32, y + 12); g.lineTo(32, y + 22); g.lineTo(0, y + 10); g.fill(); } }, [1, 4]);
const floorC = canvasEl(512, 512, (g, w, h) => { // polished parquet, planks laid in courses
  g.fillStyle = '#6a3f1f'; g.fillRect(0, 0, w, h);
  const cols = ['#734524', '#6a3e1e', '#7d4c28', '#5f3719', '#70431f'];
  for (let r = 0; r < 16; r++) for (let c = -1; c < 5; c++) {
    const x = c * 128 + (r % 2) * 64, y = r * 32;
    g.fillStyle = cols[(r * 7 + c * 3 + 20) % cols.length]; g.fillRect(x + 1, y + 1, 126, 30);
    g.strokeStyle = 'rgba(30,14,4,.25)'; g.lineWidth = 1;
    for (let k = 0; k < 3; k++) { g.beginPath(); const yy = y + 6 + k * 9 + rnd(-2, 2); g.moveTo(x + 2, yy); g.bezierCurveTo(x + 40, yy + rnd(-3, 3), x + 90, yy + rnd(-3, 3), x + 126, yy); g.stroke(); }
    g.fillStyle = 'rgba(255,220,170,.06)'; g.fillRect(x + 1, y + 1, 126, 6);
  }
  g.fillStyle = '#2a1408'; for (let r = 0; r <= 16; r++) g.fillRect(0, r * 32, w, 1.5);
});
const paperC = canvasEl(256, 512, (g, w, h) => { // deep red wallpaper with gold stripes and little sprigs
  g.fillStyle = '#5a1420'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#6a1a28'; g.fillRect(0, 0, w / 2, h);
  g.fillStyle = 'rgba(232,184,74,.5)'; g.fillRect(w / 2 - 3, 0, 6, h); g.fillRect(0, 0, 3, h);
  g.fillStyle = 'rgba(232,184,74,.35)';
  for (let y = 30; y < h; y += 80) { g.beginPath(); g.ellipse(w * .25, y, 10, 22, 0, 0, 6.3); g.fill(); g.beginPath(); g.ellipse(w * .75, y + 40, 10, 22, 0, 0, 6.3); g.fill(); }
});
const brass = M(0xc9a040, { metalness: .65, roughness: .38 }), steel = M(0x2b2f3a, { metalness: .6, roughness: .35 });
const goldM = M(0xe8b84a, { metalness: .6, roughness: .35 }), woodM = M(0x6a4424), darkWood = M(0x2e1b0e), whiteM = M(0xf4eee2);
// flat things lying on the floor sit a hair higher in layers and are pulled toward the camera, so none of them flicker
const decal = (m, y, k) => { m.polygonOffset = true; m.polygonOffsetFactor = -k; m.polygonOffsetUnits = -4 * k; return m; };
/* ---------- the room ---------- */
// the guests stand about 95 tall, so this floor is a parlor about six metres by four for them, and a long trek for a toy
let sun = null;
if (party) { G.add(new THREE.HemisphereLight(0xffdcae, 0x40220f, .6)); sun = new THREE.DirectionalLight(0xffd8a0, .38); sun.position.set(-20, 220, -40); sun.target.position.set(0, 0, 10); G.add(sun, sun.target); } // the chandelier, far overhead
const WALLH = 230, WALLS = []; // WALLS: each wall's paper and baseboard, left, right, near, far (the battle melts the right one away)
box(-RX - 2, -RX, -2, WALLH, -RZ - 2, RZ + 2); box(RX, RX + 2, -2, WALLH, -RZ - 2, RZ + 2);
box(-RX - 2, RX + 2, -2, WALLH, -RZ - 2, -RZ); box(-RX - 2, RX + 2, -2, WALLH, RZ, RZ + 2);
box(-RX - 2, RX + 2, -2, 0, -RZ - 2, RZ + 2);
{
  const fl = mesh(new THREE.PlaneGeometry(2 * RX, 2 * RZ, 20, 14), new THREE.MeshStandardMaterial({ map: texOf(floorC, [2 * RX / 26, 2 * RZ / 26]), roughness: .4, metalness: .06 }), 0, 0, 0); fl.rotation.x = -Math.PI / 2;
  const pm = (w) => new THREE.MeshStandardMaterial({ map: texOf(paperC, [w / 24, WALLH / 48]), roughness: .9 });
  [[-RX, 0, Math.PI / 2, 2 * RZ], [RX, 0, -Math.PI / 2, 2 * RZ], [0, -RZ, 0, 2 * RX], [0, RZ, Math.PI, 2 * RX]].forEach(([x, z, ry, w]) => {
    const m = mesh(new THREE.PlaneGeometry(w, WALLH, Math.ceil(w / 25), 9), pm(w), x, WALLH / 2, z); m.rotation.y = ry; WALLS.push([m]);
    const ww = x ? w - 2.6 : w; // side walls stop short of the corners, so two top faces never share a spot
    const bb = mesh(new THREE.BoxGeometry(ww, 9, 1.2), whiteM.clone(), x - Math.sign(x) * .6, 4.5, z - Math.sign(z) * .6); bb.rotation.y = ry; WALLS[WALLS.length - 1].push(bb); // baseboard
    const cap = mesh(new THREE.BoxGeometry(x ? w - 3.8 : w, .8, 1.8), M(0xd8cfbe), x - Math.sign(x) * .8, 9.2, z - Math.sign(z) * .8); cap.rotation.y = ry; WALLS[WALLS.length - 1].push(cap);
    const rail = mesh(new THREE.BoxGeometry(x ? w - 3.8 : w, 2.2, 1.4), M(0xd8cfbe), x - Math.sign(x) * .7, 72, z - Math.sign(z) * .7); rail.rotation.y = ry; WALLS[WALLS.length - 1].push(rail); // a chair rail at the guests' hip height
  });
}
// a tall window with velvet curtains on the far wall, and two paintings, so the walls read as a room and not a box
{
  const WX = 0, WY = 128, gw = 50, gh = 120, zw = RZ - .5;
  const glassC = canvasEl(64, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0a1430'); gr.addColorStop(1, '#1c2a4a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#e8eefc'; for (let i = 0; i < 40; i++) g.fillRect(rnd(0, w), rnd(0, h), 1, 1); });
  const glass = mesh(new THREE.PlaneGeometry(gw, gh), new THREE.MeshBasicMaterial({ map: texOf(glassC) }), WX, WY, zw); glass.rotation.y = Math.PI;
  const frame = M(0xe6ddcc);
  mesh(new THREE.BoxGeometry(gw + 6, 4, 3), frame, WX, WY - gh / 2 - 2, zw - .8); mesh(new THREE.BoxGeometry(gw + 6, 4, 3), frame, WX, WY + gh / 2 + 2, zw - .8);
  [-1, 1].forEach(s => mesh(new THREE.BoxGeometry(3, gh, 3), frame, WX + s * (gw / 2 + 1.5), WY, zw - .8));
  mesh(new THREE.BoxGeometry(1.4, gh, 1.4), frame, WX, WY, zw - .6); [-1, 0, 1].forEach(k => mesh(new THREE.BoxGeometry(gw, 1.4, 1.4), frame, WX, WY + k * 30, zw - .6));
  mesh(new THREE.BoxGeometry(gw + 14, 3, 7), frame, WX, WY - gh / 2 - 5, zw - 3); // the sill
  const velvet = new THREE.MeshStandardMaterial({ color: 0x6a0f1c, roughness: .8, side: THREE.DoubleSide });
  [-1, 1].forEach(s => { // a gathered curtain: a plane folded into soft pleats
    const g = new THREE.PlaneGeometry(22, 200, 16, 1), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.sin(x * .9) * 1.6 + (y < 0 ? (-y / 100) * Math.sin(x * .5) * 1.2 : 0)); }
    g.computeVertexNormals();
    const c = mesh(g, velvet, WX + s * (gw / 2 + 12), 112, zw - 3.5); c.rotation.y = Math.PI;
  });
  mesh(new THREE.CylinderGeometry(.8, .8, gw + 64, 8), brass, WX, 214, zw - 4).rotation.z = Math.PI / 2;
  const artC = canvasEl(128, 96, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3a4a5a'); gr.addColorStop(.6, '#8a7a5a'); gr.addColorStop(1, '#3a3a22'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#2a3a1a'; g.beginPath(); g.moveTo(0, 70); g.quadraticCurveTo(40, 40, 70, 62); g.quadraticCurveTo(100, 50, 128, 66); g.lineTo(128, 96); g.lineTo(0, 96); g.fill(); g.fillStyle = '#f0e0b0'; g.beginPath(); g.arc(96, 26, 8, 0, 6.3); g.fill(); });
  const artM = new THREE.MeshStandardMaterial({ map: texOf(artC), roughness: .7 });
  for (const [x, z, ry] of [[-RX + .6, 70, Math.PI / 2], [RX - .6, -72, -Math.PI / 2]]) {
    const g = new THREE.Group(); g.position.set(x, 130, z); g.rotation.y = ry; G.add(g);
    mesh(new THREE.BoxGeometry(58, 46, 1.6), goldM, 0, 0, .4, g); mesh(new THREE.PlaneGeometry(50, 38), artM, 0, 0, 1.3, g);
  }
}
// the grandfather clock in the corner, where you came in through the hatch in its base
const CLOCKB = { x0: -RX, x1: -RX + 22, z0: -RZ, z1: -RZ + 14 };
boxMesh(box(CLOCKB.x0, CLOCKB.x1, 0, 70, CLOCKB.z0, CLOCKB.z1), M(0x3b2415));
mesh(new THREE.BoxGeometry(24, 3, 16), darkWood, CLOCKB.x0 + 11, 1.5, CLOCKB.z0 + 7);
{
  const cx = CLOCKB.x0 + 11, cz = CLOCKB.z0 + 7;
  boxMesh(box(CLOCKB.x0 + 2.5, CLOCKB.x1 - 2.5, 70, 150, CLOCKB.z0, CLOCKB.z1 - 2), M(0x452a17));
  boxMesh(box(CLOCKB.x0 - .5, CLOCKB.x1 + .5, 150, 196, CLOCKB.z0, CLOCKB.z1 + .5), M(0x3b2415));
  const faceC = canvasEl(128, 128, (g) => { g.fillStyle = '#f2e8cc'; g.beginPath(); g.arc(64, 64, 62, 0, 6.3); g.fill(); g.strokeStyle = '#3a2410'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#2a1a0a'; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.fillRect(64 + Math.sin(a) * 50 - 2, 64 - Math.cos(a) * 50 - 5, 4, 10); } g.lineWidth = 4; g.beginPath(); g.moveTo(64, 64); g.lineTo(64, 20); g.moveTo(64, 64); g.lineTo(66, 30); g.stroke(); });
  mesh(new THREE.CircleGeometry(8.5, 24), new THREE.MeshStandardMaterial({ map: texOf(faceC), roughness: .5 }), cx, 173, CLOCKB.z1 + .6);
  mesh(new THREE.TorusGeometry(8.6, .6, 6, 28), brass, cx, 173, CLOCKB.z1 + .6);
  const h = mesh(new THREE.PlaneGeometry(5, 4), decal(B(0x050302), 0, 2), cx, 2, CLOCKB.z1 + .2); void h;
  const lid = mesh(new THREE.BoxGeometry(5, .3, 4), M(0x5a3418), cx, .15, CLOCKB.z1 + 2.2); lid.rotation.x = -.15; void cz;
}

// the punch table along the left wall: a white cloth hangs down all round, and there's a cave under it
const TABLE = { x0: -RX + 2, x1: -RX + 38, z0: -50, z1: 20, top: 46 };
{
  for (const [x, z] of [[TABLE.x0 + 2, TABLE.z0 + 2], [TABLE.x1 - 2, TABLE.z0 + 2], [TABLE.x0 + 2, TABLE.z1 - 2], [TABLE.x1 - 2, TABLE.z1 - 2]]) { cyl(x, z, 1.6, 0, TABLE.top); mesh(new THREE.CylinderGeometry(1.3, 1.7, TABLE.top, 10), M(0x5a341a), x, TABLE.top / 2, z); mesh(new THREE.SphereGeometry(2.2, 10, 8), M(0x5a341a, { flatShading: false }), x, 2, z); }
  boxMesh(box(TABLE.x0, TABLE.x1, TABLE.top, TABLE.top + 2.5, TABLE.z0, TABLE.z1), M(0x5a341a));
  const cloth = new THREE.MeshStandardMaterial({ color: 0xf4eee2, side: THREE.DoubleSide, roughness: .95 }), trim = M(0xb3122e);
  const CH = 18, cy = TABLE.top - CH / 2 + 1, w = TABLE.x1 - TABLE.x0, d = TABLE.z1 - TABLE.z0, mx = (TABLE.x0 + TABLE.x1) / 2, mz = (TABLE.z0 + TABLE.z1) / 2;
  mesh(new THREE.PlaneGeometry(w, CH), cloth, mx, cy, TABLE.z0 - .1); mesh(new THREE.PlaneGeometry(w, CH), cloth, mx, cy, TABLE.z1 + .1);
  const s1 = mesh(new THREE.PlaneGeometry(d, CH), cloth, TABLE.x1 + .1, cy, mz); s1.rotation.y = Math.PI / 2;
  mesh(new THREE.BoxGeometry(w + .4, 1.2, .3), trim, mx, TABLE.top - CH + 1.6, TABLE.z0 - .2); mesh(new THREE.BoxGeometry(w + .4, 1.2, .3), trim, mx, TABLE.top - CH + 1.6, TABLE.z1 + .2); mesh(new THREE.BoxGeometry(.3, 1.2, d + .4), trim, TABLE.x1 + .2, TABLE.top - CH + 1.6, mz);
  mesh(new THREE.BoxGeometry(w + .6, .4, d + .6), new THREE.MeshStandardMaterial({ color: 0xf4eee2, roughness: .95 }), mx, TABLE.top + 2.7, mz); // the cloth on top
  // a punch bowl, cups and a cake on top, for anyone looking up from the floor
  const glassM = new THREE.MeshStandardMaterial({ color: 0xd8e8f0, roughness: .1, metalness: .3, transparent: true, opacity: .55 });
  const bowl = mesh(new THREE.LatheGeometry([[0, 0], [4, 0], [4.5, 1], [3, 3], [6, 6], [11, 11], [12, 13]].map(([r, y]) => new THREE.Vector2(r, y)), 20), glassM, mx, TABLE.top + 2.9, mz);
  void bowl; const punch = mesh(new THREE.CircleGeometry(10.8, 20), M(0xb3122e, { roughness: .2 }), mx, TABLE.top + 13.6, mz); punch.rotation.x = -Math.PI / 2;
  for (let k = 0; k < 6; k++) mesh(new THREE.CylinderGeometry(1.8, 1.4, 4, 10), glassM, mx + Math.cos(k) * 4 + 6, TABLE.top + 4.9, mz + 18 + Math.sin(k * 2) * 6);
  mesh(new THREE.CylinderGeometry(8, 8, 9, 18), M(0xf4e4d0, { flatShading: false }), mx - 2, TABLE.top + 7.4, mz - 22); mesh(new THREE.CylinderGeometry(8.3, 8.3, 1.2, 18), M(0xb3122e), mx - 2, TABLE.top + 5, mz - 22);
  const nap = mesh(new THREE.PlaneGeometry(10, 10), decal(M(0xf8f2e8), 0, 1), -178, .05, -12); nap.rotation.set(-Math.PI / 2, 0, .3);
  // a fallen gingerbread cookie and a candy cane under the table
  cyl(-171, -34, 3, 0, 1.1); mesh(new THREE.CylinderGeometry(3, 3, 1.1, 14), M(0xa8662e), -171, .55, -34);
  const cn = mesh(new THREE.CylinderGeometry(.9, .9, 16, 8), new THREE.MeshStandardMaterial({ map: caneTex, roughness: .4 }), -187, .9, 0); cn.rotation.set(Math.PI / 2, 0, .9); box(-192, -182, 0, 1.8, -3, 3);
}

// the fireplace on the near wall, with the stockings hung on the mantel
const FIREX0 = -40, FIREX1 = 40, FIRE = { x: (FIREX0 + FIREX1) / 2, z: -RZ + 6 };
{
  boxMesh(box(FIREX0, FIREX1, 0, 70, -RZ, -RZ + 6), M(0xe6ddcc));
  boxMesh(box(FIREX0 - 4, FIREX1 + 4, 0, 1.2, -RZ, -RZ + 14), M(0xb8ab96));
  mesh(new THREE.BoxGeometry(FIREX1 - FIREX0 + 10, 3, 10), M(0xd8cfbe), FIRE.x, 71.5, -RZ + 5);
  mesh(new THREE.PlaneGeometry(38, 40), decal(B(0x0c0502), 0, 2), FIRE.x, 21, FIRE.z + .25);
  for (let i = 0; i < 6; i++) mesh(new THREE.ConeGeometry(3.4 - i * .25, 10 + (i % 2) * 5, 7), B(i % 2 ? 0xffb030 : 0xff6a1a), FIRE.x - 11 + i * 4.4, 6.5, FIRE.z + .9);
  mesh(new THREE.BoxGeometry(24, 2.2, 2.2), M(0x3a2010), FIRE.x, 1.8, FIRE.z + 1.2);
  const sock = new THREE.Shape(); sock.moveTo(-2.5, 0); sock.lineTo(2.5, 0); sock.lineTo(2.5, -11); sock.quadraticCurveTo(2.5, -15, 6.5, -15); sock.quadraticCurveTo(9, -15.5, 8.5, -18); sock.quadraticCurveTo(7.5, -20.5, 1, -20); sock.quadraticCurveTo(-2.5, -19.5, -2.5, -15); sock.lineTo(-2.5, 0);
  const sockG = new THREE.ExtrudeGeometry(sock, { depth: 1.2, bevelEnabled: true, bevelThickness: .4, bevelSize: .4, bevelSegments: 2, curveSegments: 6 });
  [[-18, 0xb3122e], [0, 0x2a7a3a], [18, 0xb3122e]].forEach(([dx, c]) => { mesh(sockG, M(c, { flatShading: false }), FIRE.x + dx, 70, -RZ + 10.5); mesh(new THREE.BoxGeometry(6.4, 3, 2.4), whiteM, FIRE.x + dx, 69, -RZ + 11); });
}
const fireL = new THREE.PointLight(0xff8a3a, party ? 1.5 : .9, 110, 1.4); fireL.position.set(FIRE.x, 12, FIRE.z + 9); G.add(fireL); // at midnight the fire has burned low

// an armchair against the right wall: four legs, a seat far overhead, arms and a tall back
{
  const X0 = RX - 47, X1 = RX - 1, Z0 = -138, Z1 = -92, SEATY = 26; // in the near corner, so the sofa has the wall by the tree
  for (const [x, z] of [[X0 + 3, Z0 + 3], [X1 - 3, Z0 + 3], [X0 + 3, Z1 - 3], [X1 - 3, Z1 - 3]]) { cyl(x, z, 2, 0, SEATY); mesh(new THREE.CylinderGeometry(1.4, 2.1, SEATY, 8), darkWood, x, SEATY / 2, z); }
  const plush = M(0x2a4a3a, { flatShading: false });
  boxMesh(box(X0, X1, SEATY, SEATY + 10, Z0, Z1), plush);
  mesh(new THREE.BoxGeometry(X1 - X0, 6, .3), M(0x23402f), (X0 + X1) / 2, SEATY - 3, Z1 + .1);
  mesh(new THREE.BoxGeometry(.3, 6, Z1 - Z0), M(0x23402f), X0 - .1, SEATY - 3, (Z0 + Z1) / 2);
  boxMesh(box(X1 - 9, X1, SEATY + 10, SEATY + 58, Z0, Z1), plush);
  for (const z of [Z0, Z1 - 7]) { boxMesh(box(X0, X1 - 9, SEATY + 10, SEATY + 24, z, z + 7), plush); mesh(new THREE.CylinderGeometry(3.6, 3.6, X1 - X0 - 9, 12), plush, (X0 + X1 - 9) / 2, SEATY + 24, z + 3.5).rotation.z = Math.PI / 2; }
}

// skirted settees along the walls behind the crackers, where the chaperones sit out the waltz
function settee(x0, x1, z0, z1, back) {
  const m = M(0x6a2a3a, { flatShading: false }), bz = back > 0 ? [z1 - 8, z1] : [z0, z0 + 8];
  boxMesh(box(x0, x1, 0, 20, z0, z1), m); boxMesh(box(x0, x1, 20, 54, bz[0], bz[1]), m);
  for (const x of [x0, x1 - 6]) boxMesh(box(x, x + 6, 20, 32, z0, z1), m);
  mesh(new THREE.BoxGeometry(x1 - x0 + .4, 2, .4), goldM, (x0 + x1) / 2, 4, back > 0 ? z0 - .2 : z1 + .2);
}
settee(-90, -24, RZ - 20, RZ, 1); settee(24, 90, RZ - 20, RZ, 1); settee(-95, -52, -RZ, -RZ + 20, -1); settee(52, 95, -RZ, -RZ + 20, -1);

// the sofa where Clara falls asleep after the party: skirted to the floor, its back to the near wall's side, facing the tree
const COUCH = { x0: 110, x1: 195, z0: -48, z1: -14, seat: 36, sleep: { x: 150, y: 36.6, z: -29 } };
{
  const C = COUCH, vel = M(0x7a2a3c, { flatShading: false }), velD = M(0x5e1f2e, { flatShading: false }), fringe = M(0xe8b84a, { metalness: .4, roughness: .5 });
  const bz0 = C.z0 + 10, ax0 = C.x0 + 9, ax1 = C.x1 - 9;
  boxMesh(box(C.x0, C.x1, 0, 30, C.z0, C.z1), velD); // the skirted base, right down to the floor: no getting under it
  boxMesh(box(C.x0, C.x1, 30, 70, C.z0, bz0), vel); // the back
  mesh(new THREE.CylinderGeometry(5.2, 5.2, C.x1 - C.x0, 16), vel, (C.x0 + C.x1) / 2, 70, bz0 - 5).rotation.z = Math.PI / 2; // a rolled top on the back
  for (const [x0, x1] of [[C.x0, ax0], [ax1, C.x1]]) { boxMesh(box(x0, x1, 30, 46, C.z0, C.z1), vel); const r = mesh(new THREE.CylinderGeometry(4.6, 4.6, C.z1 - C.z0, 14), vel, (x0 + x1) / 2, 46, (C.z0 + C.z1) / 2); r.rotation.x = Math.PI / 2; }
  const half = (ax1 - ax0) / 2;
  for (let k = 0; k < 2; k++) { const x0 = ax0 + k * half; boxMesh(box(x0 + .3, x0 + half - .3, 30, C.seat, bz0, C.z1 + .5), vel); } // two seat cushions
  mesh(new THREE.BoxGeometry(C.x1 - C.x0 + .6, 2.2, .6), fringe, (C.x0 + C.x1) / 2, 3, C.z1 + .3); // gold fringe along the skirt
  [C.x0, C.x1].forEach(x => mesh(new THREE.BoxGeometry(.6, 2.2, C.z1 - C.z0 + .6), fringe, x + (x === C.x0 ? -.3 : .3), 3, (C.z0 + C.z1) / 2));
  for (let x = C.x0 + 4; x < C.x1; x += 8) mesh(new THREE.ConeGeometry(.9, 4, 5), fringe, x, 1.4, C.z1 + .5).rotation.x = Math.PI; // tassels
  const pillow = mesh(new THREE.BoxGeometry(14, 10, 4), M(0xe8d8b0, { flatShading: false }), ax0 + 9, C.seat + 5, bz0 + 3); pillow.rotation.set(-.25, 0, .15);
}

/* ---------- the Christmas tree ---------- */
const TREE = { x: 155, z: 92, r: 4.6 }; // in the far corner, past the dance floor
const treeG = new THREE.Group(); treeG.position.set(TREE.x, 0, TREE.z); G.add(treeG);
cyl(TREE.x, TREE.z, TREE.r, 0, 60);
const trunk = mesh(new THREE.CylinderGeometry(TREE.r * .9, TREE.r, 60, 9), M(0x4a2c14), 0, 30, 0, treeG);
const lightsTree = [];
{
  const skirt = mesh(new THREE.CircleGeometry(27, 24), decal(M(0x8a1022, { roughness: 1 }), 0, 1), TREE.x, .04, TREE.z); skirt.rotation.x = -Math.PI / 2;
  const trimS = mesh(new THREE.RingGeometry(26, 27.5, 28), decal(M(0xf4eee2), 0, 2), TREE.x, .06, TREE.z); trimS.rotation.x = -Math.PI / 2;
  const greens = [M(0x1f5a2e), M(0x23663a), M(0x1a4e28)];
  const tiers = [[22, 44, 56], [56, 35, 50], [86, 26, 42], [112, 17, 34], [134, 9, 26]];
  tiers.forEach(([y, r, h], i) => {
    const c = mesh(new THREE.ConeGeometry(r, h, 11, 1, true), greens[i % 3], 0, y + h / 2, 0, treeG); c.material.side = THREE.DoubleSide; c.rotation.y = i * .4;
    const under = mesh(new THREE.CircleGeometry(r, 11), greens[(i + 1) % 3], 0, y + .2, 0, treeG); under.rotation.x = Math.PI / 2;
    const cols = [0xff4040, 0xffd24a, 0x4aa8ff, 0x6aff7a, 0xff7ad8];
    const nb = 14 + (4 - i) * 4;
    for (let k = 0; k < nb; k++) {
      const a = k / nb * 6.283 + i, f = .15 + prng() * .8, rr = r * (1 - f) + .6, yy = y + h * f;
      if (k % 3 === 0) { const o = mesh(new THREE.SphereGeometry(i < 2 ? 2.4 : 1.8, 8, 6), M(cols[k % 5], { metalness: .5, roughness: .25, flatShading: false }), Math.cos(a) * rr, yy - 2, Math.sin(a) * rr, treeG); void o; }
      else { const l = mesh(new THREE.SphereGeometry(.7, 5, 4), B(cols[(k + i) % 5]), Math.cos(a) * rr, yy, Math.sin(a) * rr, treeG); lightsTree.push({ m: l, ph: prng() * 6, c: cols[(k + i) % 5] }); }
    }
  });
  const star = mesh(new THREE.OctahedronGeometry(6), B(0xffe27a), 0, 164, 0, treeG); star.scale.y = 1.4;
  const sg = mesh(new THREE.PlaneGeometry(30, 30), addMat(glowTexOf('255,226,120'), .7), 0, 164, 0, treeG); sg.userData.bill = 1;
}
const treeL = new THREE.PointLight(0xffd8a0, 1.3, 90, 1.3); treeL.position.set(TREE.x - 8, 16, TREE.z - 10); G.add(treeL);

// Clara's doll's bed under the tree, where she lays the nutcracker after the party: a little wooden bed with a quilt
const BED = { x: 135, z: 84, yaw: .39 };
{
  const bg = new THREE.Group(); bg.position.set(BED.x, 0, BED.z); G.add(bg);
  const wood = M(0xd8b07a, { flatShading: false }), quilt = M(0x3a6ac0, { flatShading: false });
  box(BED.x - 1.5, BED.x + 1.5, 0, .4, BED.z - 2.4, BED.z + 2.4); box(BED.x - 1.6, BED.x + 1.6, 0, 1.9, BED.z + 2.4, BED.z + 2.8);
  mesh(new THREE.BoxGeometry(3, .25, 4.8), wood, 0, .28, 0, bg); // the frame
  mesh(new THREE.BoxGeometry(2.7, .16, 4.5), M(0xf4eee2, { flatShading: false }), 0, .43, 0, bg); // the mattress
  mesh(new THREE.BoxGeometry(2.8, .1, 2.6), quilt, 0, .52, -.9, bg); // the quilt, turned down
  mesh(new THREE.BoxGeometry(1.8, .3, .9), M(0xfaf6f0, { flatShading: false }), 0, .62, 1.7, bg); // the pillow
  mesh(new THREE.BoxGeometry(3.2, 1.9, .3), wood, 0, .95, 2.6, bg); // the headboard
  const top = mesh(new THREE.CylinderGeometry(1.6, 1.6, .3, 18, 1, false, -Math.PI / 2, Math.PI), wood, 0, 1.9, 2.6, bg); top.rotation.x = Math.PI / 2;
  mesh(new THREE.BoxGeometry(3.2, .5, .25), wood, 0, .35, -2.5, bg); // a low footboard
  for (const x of [-1.45, 1.45]) for (const z of [-2.35, 2.45]) mesh(new THREE.SphereGeometry(.2, 8, 6), wood, x, .15, z, bg);
}

/* ---------- wrapped presents (cover; some you can climb) ---------- */
const RIB = { red: [0xc41a32, 0xf2d060], green: [0x2a7a3a, 0xf4eee2], blue: [0x2f5fc0, 0xf2c230], gold: [0xd8a838, 0xb3122e], white: [0xf4eee2, 0xd4213a], purple: [0x7a3ab8, 0xf2d060] };
const ribMats = {};
const rm = c => ribMats[c] || (ribMats[c] = M(c, { roughness: .6 }));
function giftMesh(parent, w, h, d, kind, bow = true) {
  const [c, r] = RIB[kind];
  mesh(new THREE.BoxGeometry(w, h, d), rm(c), 0, h / 2, 0, parent);
  const rw = Math.max(.12, Math.min(w, d) * .14);
  const pr = Math.max(.06, Math.max(w, d) * .015), pr2 = pr * 1.6;
  mesh(new THREE.BoxGeometry(w + pr, h + pr, rw), rm(r), 0, h / 2, 0, parent);
  mesh(new THREE.BoxGeometry(rw + pr, h + pr2, d + pr2), rm(r), 0, h / 2, 0, parent);
  if (bow) [-1, 1].forEach(s => { const t = mesh(new THREE.TorusGeometry(rw * 1.6, rw * .45, 5, 10), rm(r), s * rw * 1.4, h + rw * .9, 0, parent); t.rotation.y = Math.PI / 2; t.rotation.z = s * .5; });
}
function present(x0, x1, z0, z1, h, kind) {
  const s = box(x0, x1, 0, h, z0, z1);
  const g = new THREE.Group(); g.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); G.add(g);
  giftMesh(g, x1 - x0, h, z1 - z0, kind);
  return s;
}
const PRESENTS = [
  [-155.5, -149.5, -92, -86, 4.2, 'red'], [-193, -186, -80.5, -74.5, 3, 'green'], [-179.2, -175.2, -68, -64, 1.5, 'gold'], [-173.15, -164.15, -61.6, -54.6, 3.2, 'blue'],
  [-136.5, -130.5, -86.3, -80.3, 2.6, 'purple'], [-148.8, -144.8, -69.4, -65.4, 1.6, 'white'], [-118, -113, -103.8, -98.8, 3.5, 'gold'],
  [-50, -45, -25, -20, 2.2, 'red'], [-167.5, -162.5, 92, 98, 4, 'green'], [-6, 2, 124, 130, 3, 'gold'], [115, 121, -118, -112, 3.6, 'red'],
  [140.9, 147.9, 69.1, 76.1, 5, 'gold'], [166, 174, 75.4, 82.4, 4, 'green'], [143.4, 150.4, 106.5, 112.5, 6, 'blue'], [168.25, 174.25, 100.25, 106.25, 3.5, 'red'], [160.6, 165.6, 108.85, 113.35, 2, 'white'], [130.6, 135.6, 105.1, 110.1, 2.5, 'purple'],
  [173.25, 179.25, 60.1, 65.1, 3, 'blue'], [148, 152, 55, 59, 1.6, 'red']
];
PRESENTS.forEach(p => present(...p));

/* ---------- rat holes in the baseboard ---------- */
// the party's rats use the first four; the four along the right wall by the tree (-10, 12, 36, 58) are where the Rat King's army pours out at midnight
const HOLES = [{ x: RX - 1.5, z: 58, ry: -Math.PI / 2 }, { x: 120, z: RZ - 1.5, ry: Math.PI }, { x: RX - 1.5, z: 118, ry: -Math.PI / 2 }, { x: RX - 1.5, z: -10, ry: -Math.PI / 2 }, { x: RX - 1.5, z: 12, ry: -Math.PI / 2 }, { x: RX - 1.5, z: 36, ry: -Math.PI / 2 }];
const holeShape = new THREE.Shape(); holeShape.moveTo(-2.4, 0); holeShape.lineTo(-2.4, 2.4); holeShape.absarc(0, 2.4, 2.4, Math.PI, 0, true); holeShape.lineTo(2.4, 0); holeShape.lineTo(-2.4, 0);
HOLES.forEach(h => { const m = mesh(new THREE.ShapeGeometry(holeShape, 8), decal(B(0x060302), 0, 2), h.x, .02, h.z); m.position.x = h.x - (h.ry === -Math.PI / 2 ? .1 : 0); m.position.z = h.z - (h.ry === Math.PI ? .1 : 0); m.rotation.y = h.ry; });

const ceil = mesh(new THREE.PlaneGeometry(2 * RX, 2 * RZ, 10, 7), M(0x3a2214), 0, WALLH - .5, 0); ceil.rotation.x = Math.PI / 2; // the ceiling, far overhead (the big planes are split up, so a logarithmic depth buffer draws them right everywhere)

return { G, RX, RZ, WALLH, CLOCKB, TABLE, FIRE, FIREX0, FIREX1, fireL, TREE, treeG, lightsTree, treeL, PRESENTS, HOLES, COUCH, BED, WALLS, sun };
}
