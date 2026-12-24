/* Mission 2, Inside the Walls: the warren, its mice, the sugar cache and the run out. Runs on the shared engine (engine/*.js);
   settings and text are in data.js. */

/* ---------- basics ---------- */
const T = 3, CEILH = 8;
// a fixed seed so the decor lands in the same places every game
let seed = 20261223; const prng = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const pick = a => a[Math.floor(prng() * a.length)];

/* ---------- the warren map ----------
 # wall  O entrance hole  X weak wall (blast opens it)  S start  C sugar cache  1 2 3 sugar stacks
 E exit  d chamber door  T table  H burrow  L lantern  P sugar plum  G cork popgun  k spool
 m mouse  s scout  g gunner  r rat  W warden  z sleeping mouse */
const MAP = [
'#################################################################',
  '#.........#...#.........#.#.......#.....###############.#.......#',
  '#.#######.#.#.###.#####.#.#.###.#.#.###.#H...........g#r#.#.###.#',
  '#...#...#...#...#.....#.......#.#.#.#...#.......m.....#.#H#.....#',
  '#.#.#.#.#######.#.###.#...#####.#.###.#.#...1.........#.#.###.###',
  '#.#.#.#.......#.#.#...#.........#...#.#.#..........2..#.#.#.#..H#',
  '#.#.###.#####.#.###.###..##.#######.#.###.............#.#.#.###.#',
  '#.#...#.#...#.#...#...#.....#.#...#.#...d......C......X.....#.m.#',
  '#.###.###.#.#.###.#.#.#.#.###.#.#.#.###.#..........W..#.#####.#.#',
  '#.....zm..#...#...#...#.#...#...#.#.....#.............#.#.....#.#',
  '#...#...m.###.#.###...#.#.#.#####.#####.#.........m...#.#.#####.#',
  '#......z..#...#.......#.#.......#.....#.#....3........#.#.#...#.#',
  '#...#####.#####.......#.#..####.###.#.#.#.r......P...H###.#.#.#.#',
  '#.......#...............#...........#.#.###############...#.#...#',
  '#######.#.#######.###.###...#.......#.#.###############.#######.#',
  '#.......#.....#.#...#.......#.m..s.g#.#.#.#...#.........#.....#.#',
  '#.###########.#.###.#.#####.###.###.#.#.#.#.#.#.###.#.###.###.#H#',
  '#...#.......#...#.#.#.....#.#...#.....#.#...#.#.#...#.#...#...#g#',
  '#.#.###.#.#.###.#.#.#####.#.#.###.#####.#####.#.#.#####.###.###.#',
  '#.#...#.#.#.......#.....#...#...#.#....s#.....#.#...#...#..s....#',
  '#####.#.#.###.#########.#.###.#.###.#####.#####.###.#.###....L#.#',
  '#...#.#.#...#...m.....g...#..r#...#...r.#.....#...#...#...g..m..#',
  '#.#.#.#.#.#.###........k..#.#####.#.###.#.###.###.#####.###.#P###',
  '#.#...#.#.#.............k.#...#.#.#.#...#.......#.#...#.....#.m.#',
  '#.#####.#.#####..r.r.k..m.###.#.#.#.#.#.#.#####.#.#.#.#####.###.#',
  '#...#...#..........LP.........#.#...#.#.#.....#.#...#.#...#r..#H#',
  '#.#.#.#.###.###...........#####.#####P###...#.#.#.#####.#.#####.#',
  '#.#.#.#...#.#.................g.....#...#...#...#.#.....#H..#...#',
  '###.#####.#.#.#.#.#.#.#.....###.###.#m#.#...#####.#.#######.#.#.#',
  '#...#.....#...#...#.#..m..L...#...#...#.#........s#H..#...#...#.#',
  '#.###.#########.###.#.#######.###.#####.#.###########.#.#.#####.#',
  '#...#.....#.....#P....#.....#...#.#.....#........Pr...#.#.#...#.#',
  '###.#####.#######r#####.###.###.###.###.#####..L......#.#.#.#.#.#',
  '#...#...#.#..s..#.#...#.#.#..g......#...#.#.........k.#.#...#...#',
  '#.###.#.#.#G###.#.#.#.###.#mk..g#####.###.#.#.P...k...#.#########',
  '#.....#.#.#.#.#...#.#...#.......#.....#.#.#.#...mHgm..#...#.....#',
  '#.#####.#.#.#.#####.###.#.###.###.#####.#.#.#.........###.#.###.#',
  '#...#...#.....m.#...#...#...#...#.......#........r......#.#.#...#',
  '###.#.#########.#.###.#####.#.#.#...###.#######.#.#.#.#.#.###.#.#',
  '#...#.....#.....#.#...#.#...#...#.....#.#.......#.#...#...#...#.#',
  '#.#.#####.#P#####.#.###.#.#####.#...#.#.#.#######.#########.###.#',
  '#.......z.........#.#...#.#...#.....#...#...#...#...#.......#.#.#',
  '###z......T.#.#####.#.#m#.#.#.###.#.###.###.#.#.###.#.#.....#.#.#',
  '#..z....z.....#...#...#.#.#.#...#.#.#...#...#.#..H..#.........#.#',
  '#.#..L.P...z###m#.#####.#.#.###.#.#.#.###.###.#...#####....m..#.#',
  '#......z.....g..#.#..m......#...#...#.#.#.....#...#g.........r#.#',
  '#...###.#.#####.#.#.#...s.###.#######.#.#######...###.###.###.#.#',
  '#.......#.#...#.#...#....m....#.....#...#Hr.........#...#...#...#',
  '#.......#.#.#.#.#####.#.....#.#.###.###.#.#########.###.#.#######',
  '#....m....#.#.#...#.#.#.......#...#.#..s#.#...#...#.....#.#.....#',
  '#.#.#######.#.#.#.#.#.#.#.#######.#.#.#.#.#.#.#.#.#############.#',
  '#S..........#...#...#...#.........#.....#E..#...#...............#',
  '#O###############################################################'
];
const ROWS = MAP.length, COLS = MAP[0].length;
const W2 = COLS * T / 2, H2 = ROWS * T / 2;
const tx = c => (c + .5) * T - W2, tz = r => (r + .5) * T - H2;
const colOf = x => Math.floor((x + W2) / T), rowOf = z => Math.floor((z + H2) / T);
const grid = [], nav = [], marks = {};
for (let r = 0; r < ROWS; r++) {
  grid.push([]); nav.push([]);
  for (let c = 0; c < COLS; c++) {
    const ch = MAP[r][c] || '#';
    const wall = ch === '#' || ch === 'O' || ch === 'X';
    grid[r].push(wall ? 1 : 0); nav[r].push(wall ? 1 : 0);
    if (!'#.'.includes(ch)) (marks[ch] = marks[ch] || []).push({ r, c, x: tx(c), z: tz(r) });
  }
}
const isWall = (r, c) => r < 0 || c < 0 || r >= ROWS || c >= COLS || grid[r][c] === 1;
const blocked = (r, c) => r < 0 || c < 0 || r >= ROWS || c >= COLS || grid[r][c] === 1 || nav[r][c] === 1;
const isX = (r, c) => MAP[r] && MAP[r][c] === 'X';
const CHAMBER = { r0: 2, r1: 12, c0: 41, c1: 53 };
/* ---------- floor heights: the tunnels mostly climb, with dips, so you lose track of how high you are ----------
 Height follows walking distance from the entrance, which keeps every pair of neighbouring tiles close in height.
 The cache chamber is kept flat. The way out keeps climbing, so you leave the walls up by the clock face. */
const inCh = (r, c) => r >= CHAMBER.r0 && r <= CHAMBER.r1 && c >= CHAMBER.c0 && c <= CHAMBER.c1;
const DIST = new Float32Array(ROWS * COLS).fill(-1), HT = new Float32Array(ROWS * COLS);
{
  const q = [], open = (r, c) => r >= 0 && c >= 0 && r < ROWS && c < COLS && (grid[r][c] === 0 || MAP[r][c] === 'X');
  const sp = marks.S[0]; DIST[sp.r * COLS + sp.c] = 0; q.push([sp.r, sp.c]);
  for (let h = 0; h < q.length; h++) {
    const [r, c] = q[h], d = DIST[r * COLS + c];
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const rr = r + a, cc = c + b; if (!open(rr, cc) || DIST[rr * COLS + cc] >= 0) continue;
      if (inCh(rr, cc)) { for (let i = CHAMBER.r0; i <= CHAMBER.r1; i++) for (let j = CHAMBER.c0; j <= CHAMBER.c1; j++) if (open(i, j) && DIST[i * COLS + j] < 0) { DIST[i * COLS + j] = d + 1; q.push([i, j]); } continue; }
      DIST[rr * COLS + cc] = d + 1; q.push([rr, cc]);
    }
  }
  const Hd = d => .14 * d + 1.8 * Math.sin(d * 2 * Math.PI / 34) + .9 * (Math.sin(d * 2 * Math.PI / 13 + 1) - Math.sin(1));
  for (let i = 0; i < ROWS * COLS; i++) HT[i] = DIST[i] >= 0 ? Hd(DIST[i]) : 0;
}
// height at each tile corner = average of the open tiles touching it; the floor is smooth between them
const CH = new Float32Array((ROWS + 1) * (COLS + 1));
for (let i = 0; i <= ROWS; i++) for (let j = 0; j <= COLS; j++) {
  let sum = 0, n = 0;
  for (const [r, c] of [[i - 1, j - 1], [i - 1, j], [i, j - 1], [i, j]]) if (r >= 0 && c >= 0 && r < ROWS && c < COLS && DIST[r * COLS + c] >= 0) { sum += HT[r * COLS + c]; n++; }
  CH[i * (COLS + 1) + j] = n ? sum / n : 0;
}
function fh(x, z) { // floor height under any point
  const u = clamp((x + W2) / T, 0, COLS - .001), v = clamp((z + H2) / T, 0, ROWS - .001), c = Math.floor(u), r = Math.floor(v), fx = u - c, fz = v - r, W1 = COLS + 1;
  const a = CH[r * W1 + c], b = CH[r * W1 + c + 1], d = CH[(r + 1) * W1 + c], e = CH[(r + 1) * W1 + c + 1];
  return (a * (1 - fx) + b * fx) * (1 - fz) + (d * (1 - fx) + e * fx) * fz;
}
const tileH = (r, c) => HT[r * COLS + c];
/* ---------- ceiling heights: low, tight tunnels that open into tall rooms, under an uneven, cave-like roof ----------
 CLR is the headroom (floor to ceiling) of each tile: rooms are tall, tunnels low, and it swells and pinches as you go.
 It never drops below CMIN, so the soldier (1.8 tall) and the biggest rat (even flipping over as it dies) always fit. Spots with tall props get more. */
const CMIN = 3.5, CLR = new Float32Array(ROWS * COLS);
const hash2 = (a, b, k = 0) => { const h = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return h - Math.floor(h); }; // fixed noise, so the roof is the same every game
const NEED = new Float32Array(ROWS * COLS);
{
  const want = (p, v) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const r = p.r + a, c = p.c + b; if (r >= 0 && c >= 0 && r < ROWS && c < COLS) NEED[r * COLS + c] = Math.max(NEED[r * COLS + c], a || b ? v * .85 : v); } };
  (marks.L || []).forEach(p => want(p, 6.4)); // hanging lanterns
  (marks.E || []).forEach(p => want(p, 8)); // the crack out to the clock face
  (marks.d || []).forEach(p => want(p, 8.5)); // candy-cane posts at the chamber door, and the checkpoint flag
  (marks.X || []).forEach(p => want(p, 6.5)); // the mice's back gate
  (marks.k || []).forEach(p => want(p, 5.4)); // spools you can hop onto
  (marks.G || []).forEach(p => want(p, 5)); // the cork shotgun on its box
  (marks.S || []).forEach(p => want(p, 4.6)); // a bit of room where you come in
  const open = (r, c) => r >= 0 && c >= 0 && r < ROWS && c < COLS && DIST[r * COLS + c] >= 0;
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    if (!open(r, c)) continue;
    let n3 = 0, n5 = 0; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (open(r + a, c + b)) { n5++; if (Math.abs(a) < 2 && Math.abs(b) < 2) n3++; }
    const room = .6 * clamp((n3 / 9 - .45) / .5, 0, 1) + .4 * clamp((n5 / 25 - .5) / .4, 0, 1), d = DIST[r * COLS + c];
    const w = .55 * (.5 + .5 * Math.sin(d * 2 * Math.PI / 19 + .7)) + .45 * (.5 + .5 * Math.sin(d * 2 * Math.PI / 7.3 + 2.1));
    CLR[r * COLS + c] = inCh(r, c) ? 11 : CMIN + 3 * w * w * w + 6.5 * Math.pow(room, 1.2);
  }
  for (let pass = 0; pass < 2; pass++) { // ease the steps between tunnels and rooms
    const nx = CLR.slice();
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      if (!open(r, c) || inCh(r, c)) continue;
      let s = CLR[r * COLS + c] * 2, k = 2;
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (open(r + a, c + b)) { s += CLR[(r + a) * COLS + c + b]; k++; }
      nx[r * COLS + c] = s / k;
    }
    CLR.set(nx);
  }
  for (let i = 0; i < ROWS * COLS; i++) if (DIST[i] >= 0) CLR[i] = Math.max(CMIN, CLR[i], NEED[i]);
}
// headroom at each tile corner (averaged, then nudged up or down so the roof is lumpy), plus a dome or sag in each tile's middle
const CC = new Float32Array((ROWS + 1) * (COLS + 1)), BUMP = new Float32Array(ROWS * COLS);
for (let i = 0; i <= ROWS; i++) for (let j = 0; j <= COLS; j++) {
  let sum = 0, n = 0, need = 0;
  for (const [r, c] of [[i - 1, j - 1], [i - 1, j], [i, j - 1], [i, j]]) if (r >= 0 && c >= 0 && r < ROWS && c < COLS && DIST[r * COLS + c] >= 0) { sum += CLR[r * COLS + c]; n++; need = Math.max(need, NEED[r * COLS + c]); }
  const avg = n ? sum / n : CMIN, amp = .25 + .12 * (avg - CMIN);
  CC[i * (COLS + 1) + j] = Math.max(CMIN, need, avg + (hash2(i, j) - .45) * 2 * amp);
}
for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
  const i = r * COLS + c; if (DIST[i] < 0) continue;
  const W1 = COLS + 1, mid = (CC[r * W1 + c] + CC[r * W1 + c + 1] + CC[(r + 1) * W1 + c] + CC[(r + 1) * W1 + c + 1]) / 4;
  BUMP[i] = Math.max(Math.max(CMIN, NEED[i]) - mid, (hash2(r, c, 1) - .35) * (.4 + .25 * (CLR[i] - CMIN)));
}
function clrAt(x, z) { // headroom above the floor at any point
  const u = clamp((x + W2) / T, 0, COLS - .001), v = clamp((z + H2) / T, 0, ROWS - .001), c = Math.floor(u), r = Math.floor(v), fx = u - c, fz = v - r, W1 = COLS + 1;
  const a = CC[r * W1 + c], b = CC[r * W1 + c + 1], d = CC[(r + 1) * W1 + c], e = CC[(r + 1) * W1 + c + 1];
  return (a * (1 - fx) + b * fx) * (1 - fz) + (d * (1 - fx) + e * fx) * fz + BUMP[r * COLS + c] * (1 - Math.abs(2 * fx - 1)) * (1 - Math.abs(2 * fz - 1));
}
const fc = (x, z) => fh(x, z) + clrAt(x, z); // ceiling height at any point
function roofOver(x, z, r) { // the lowest bit of roof over a body of radius r
  let m = fc(x, z); const k = r * .75;
  for (const [a, b] of [[k, 0], [-k, 0], [0, k], [0, -k]]) m = Math.min(m, fc(x + a, z + b));
  return m;
}

for (const k in marks) marks[k].forEach(p => p.y = fh(p.x, p.z));
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, isTouch ? 1.25 : 2));
renderer.setSize(innerWidth, innerHeight, false);
renderer.autoClear = false;
renderer.outputEncoding = THREE.sRGBEncoding;

scene.background = new THREE.Color(0x120b07);
scene.fog = new THREE.Fog(0x120b07, 5, 42);
camera.rotation.order = 'YXZ';
scene.add(camera);


/* ---------- lights ---------- */
const carryL = new THREE.PointLight(0xffc890, .55, 18, 1.6); scene.add(carryL); // a soft light you carry through the dark tunnels
const steel = M(0x2b2f3a, { metalness: .6, roughness: .35 }), goldM = M(0xe8b84a, { metalness: .6, roughness: .35 }), vmWood = M(0x6a2a18);
scene.add(new THREE.HemisphereLight(0x6a5a4a, 0x1a0e08, .55));
const lanterns = (marks.L || []).map(p => {
  const top = fc(p.x, p.z), ly = top - 2.4;
  const l = new THREE.PointLight(0xffa850, 1.5, 30, 1.5); l.position.set(p.x, ly - .3, p.z); scene.add(l);
  mesh(new THREE.CylinderGeometry(.03, .03, top - ly, 4), B(0x111111), p.x, (top + ly) / 2, p.z);
  mesh(new THREE.BoxGeometry(.8, 1.1, .8), M(0x3a2a18, { metalness: .3 }), p.x, ly - .2, p.z);
  mesh(new THREE.SphereGeometry(.34, 8, 6), B(0xffc870), p.x, ly - .35, p.z);
  const halo = mesh(new THREE.PlaneGeometry(3.4, 3.4), addMat(glowTexOf('255,180,90'), .5), p.x, ly - .35, p.z); halo.userData.bill = 1;
  return { l, base: 1.5, ph: Math.random() * 6 };
});
const cacheP = marks.C[0];
const cacheL = new THREE.PointLight(0xffe0b0, 1.6, 44, 1.4); cacheL.position.set(cacheP.x, cacheP.y + 6, cacheP.z); scene.add(cacheL);
const startP = marks.S[0];
const holeL = new THREE.PointLight(0xffb060, 1.7, 26, 1.5); holeL.position.set(startP.x, startP.y + 1.5, startP.z + 1); scene.add(holeL);
const exitP = marks.E[0];
const exitL = new THREE.PointLight(0x8fb4ff, 1.8, 30, 1.4); exitL.position.set(exitP.x, exitP.y + 4, exitP.z); scene.add(exitL);

/* ---------- floor, ceiling, walls ---------- */
const floorTex = canvasTex(512, 512, (g, w, h) => {
  const rows = 6, rh = h / rows;
  for (let r = 0; r < rows; r++) {
    let x = -(r % 3) * 80;
    while (x < w) {
      const len = rnd(160, 300), l = rnd(17, 25);
      g.fillStyle = `hsl(24,38%,${l}%)`; g.fillRect(x, r * rh, len, rh);
      for (let k = 0; k < 7; k++) { g.fillStyle = `hsla(24,40%,${l - 7}%,.4)`; g.fillRect(x, r * rh + rnd(4, rh - 4), len, 1.5); }
      g.fillStyle = '#120804'; g.fillRect(x, r * rh, 3, rh); x += len;
    }
    g.fillStyle = '#0d0603'; g.fillRect(0, r * rh, w, 4);
  }
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(200,180,150,${rnd(.03, .12)})`; g.fillRect(rnd(0, w), rnd(0, h), rnd(1, 4), rnd(1, 3)); }
}, [1, 1]);
function surface(up) { // one quad per open tile, its corners at the shared corner heights
  const pos = [], uv = [], W1 = COLS + 1, off = up ? 0 : CEILH;
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    if (DIST[r * COLS + c] < 0) continue;
    const x0 = c * T - W2, z0 = r * T - H2, P4 = [[x0, z0, CH[r * W1 + c]], [x0 + T, z0, CH[r * W1 + c + 1]], [x0 + T, z0 + T, CH[(r + 1) * W1 + c + 1]], [x0, z0 + T, CH[(r + 1) * W1 + c]]];
    const tri = up ? [0, 3, 2, 0, 2, 1] : [0, 1, 2, 0, 2, 3];
    for (const k of tri) { const [x, z, y] = P4[k]; pos.push(x, y + off, z); uv.push(x / 12, z / 12); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
  return g;
}
const floor = mesh(surface(true), new THREE.MeshStandardMaterial({ map: floorTex, roughness: .9 }));
const roofTex = canvasTex(256, 256, (g, w, h) => { // packed dirt and old plaster
  g.fillStyle = '#1e130b'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { const l = rnd(8, 20); g.fillStyle = `hsla(26,30%,${l}%,.55)`; g.beginPath(); g.ellipse(rnd(0, w), rnd(0, h), rnd(4, 22), rnd(3, 14), rnd(0, 3), 0, 7); g.fill(); }
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(205,190,160,${rnd(.03, .1)})`; g.fillRect(rnd(0, w), rnd(0, h), rnd(1, 3), rnd(1, 3)); }
}, [1, 1]);
function roofSurface() { // each tile split 2 x 2, every point at fc(), so the roof's bumps match what you collide with
  const pos = [], uv = [], hT = T / 2;
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    if (DIST[r * COLS + c] < 0) continue;
    const x0 = c * T - W2, z0 = r * T - H2;
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) {
      const xa = x0 + b * hT, za = z0 + a * hT, P4 = [[xa, za], [xa + hT, za], [xa + hT, za + hT], [xa, za + hT]];
      for (const k of [0, 1, 2, 0, 2, 3]) { const [x, z] = P4[k]; pos.push(x, fc(x, z), z); uv.push(x / 7, z / 7); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
  return g;
}
const ceil = mesh(roofSurface(), new THREE.MeshStandardMaterial({ map: roofTex, roughness: 1, flatShading: true }));
const lath = (chalk) => canvasTex(128, 384, (g, w, h) => {
  g.fillStyle = '#1a110a'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 24) {
    const l = rnd(26, 36); g.fillStyle = `hsl(28,34%,${l}%)`; g.fillRect(0, y + 3, w, 17);
    g.fillStyle = `hsla(28,30%,${l - 8}%,.6)`; for (let k = 0; k < 3; k++) g.fillRect(0, y + rnd(5, 18), w, 1);
    g.fillStyle = '#cdbf9e';
    for (let x = rnd(0, 30); x < w; x += rnd(18, 46)) { g.beginPath(); g.ellipse(x, y + 22, rnd(4, 9), rnd(2, 4), 0, 0, 7); g.fill(); }
  }
  if (chalk) {
    g.strokeStyle = '#f3ead6'; g.lineWidth = 7; g.lineCap = 'round';
    g.beginPath(); g.moveTo(24, 150); g.lineTo(104, 250); g.moveTo(104, 150); g.lineTo(24, 250); g.stroke();
    g.lineWidth = 3; g.strokeStyle = '#d4213a'; g.beginPath(); g.moveTo(10, 120); g.bezierCurveTo(40, 100, 90, 140, 118, 110); g.stroke();
  }
});
const wallMat = new THREE.MeshStandardMaterial({ map: lath(false), roughness: .95 });
const gateTex = canvasTex(128, 384, (g, w, h) => { // the mice's back gate: rough planks, iron straps, a red paw
  g.fillStyle = '#140b06'; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 32) { const l = rnd(24, 32); g.fillStyle = `hsl(26,40%,${l}%)`; g.fillRect(x + 2, 0, 28, h); g.fillStyle = `hsla(26,40%,${l - 9}%,.6)`; for (let k = 0; k < 4; k++) g.fillRect(x + rnd(4, 26), 0, 1.5, h); }
  g.fillStyle = '#3a3a40'; [60, 300].forEach(y => { g.fillRect(0, y, w, 16); g.fillStyle = '#8a8a90'; for (let x = 10; x < w; x += 30) g.fillRect(x, y + 5, 5, 5); g.fillStyle = '#3a3a40'; });
  g.fillStyle = '#b3122e'; g.beginPath(); g.ellipse(64, 190, 22, 18, 0, 0, 7); g.fill(); [[-20, -26], [0, -34], [20, -26]].forEach(([a, b]) => { g.beginPath(); g.ellipse(64 + a, 190 + b, 8, 9, 0, 0, 7); g.fill(); });
});
const xMat = new THREE.MeshStandardMaterial({ map: gateTex, roughness: .9 });
const wallGeo = new THREE.BoxGeometry(T, 1, T);
function wallSpan(r, c) { let lo = 1e9, hi = -1e9; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const rr = r + a, cc = c + b; if (rr < 0 || cc < 0 || rr >= ROWS || cc >= COLS || DIST[rr * COLS + cc] < 0) continue; const h = HT[rr * COLS + cc]; lo = Math.min(lo, h); hi = Math.max(hi, h + CLR[rr * COLS + cc]); } return lo > hi ? [0, CEILH] : [lo - 1.5, hi + 3.5]; }
function wallMatrix(r, c) { const [lo, hi] = wallSpan(r, c); dummy.position.set(tx(c), (lo + hi) / 2, tz(r)); dummy.scale.set(1, hi - lo, 1); dummy.updateMatrix(); dummy.scale.set(1, 1, 1); return dummy.matrix; }
const openish = (r, c) => r >= 0 && c >= 0 && r < ROWS && c < COLS && (grid[r][c] === 0 || isX(r, c));
const wallList = [], xList = [];
for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
  if (!grid[r][c]) continue;
  if (isX(r, c)) { xList.push([r, c]); continue; }
  let near = false; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (openish(r + a, c + b)) near = true;
  if (near) wallList.push([r, c]);
}
const dummy = new THREE.Object3D();
const walls = new THREE.InstancedMesh(wallGeo, wallMat, wallList.length);
wallList.forEach(([r, c], i) => walls.setMatrixAt(i, wallMatrix(r, c)));
scene.add(walls);
const xWalls = new THREE.InstancedMesh(wallGeo, xMat, xList.length);
xList.forEach(([r, c], i) => xWalls.setMatrixAt(i, wallMatrix(r, c)));
scene.add(xWalls);
const DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
{ // studs and the odd nail along wall faces
  const studs = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    if (grid[r][c]) continue;
    DIRS.forEach(([dr, dc], k) => {
      if (!isWall(r + dr, c + dc) || isX(r + dr, c + dc) || (MAP[r + dr] || '')[c + dc] === 'O') return;
      if ((r * 7 + c * 3 + k) % 3) return;
      studs.push([tx(c) + dc * (T / 2 - .25), tz(r) + dr * (T / 2 - .25), Math.atan2(dc, dr), tileH(r, c), CLR[r * COLS + c] + 5]);
    });
  }
  const s = new THREE.InstancedMesh(new THREE.BoxGeometry(1.1, 1, .7), M(0x5a3a1e), studs.length);
  studs.forEach(([x, z, ry, h, len], i) => { dummy.position.set(x, h - 1.5 + len / 2, z); dummy.rotation.set(0, ry, 0); dummy.scale.set(1, len, 1); dummy.updateMatrix(); s.setMatrixAt(i, dummy.matrix); });
  dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1);
  scene.add(s);
}
function facePlane(geo, mat, p, dr, dc, y, off = .03) { // y is measured from the floor at p
  const m = mesh(geo, mat, p.x + dc * (T / 2 - off), y + fh(p.x + dc * (T / 2 - .3), p.z + dr * (T / 2 - .3)), p.z + dr * (T / 2 - off));
  m.rotation.y = Math.atan2(-dc, -dr); return m;
}
function wallDir(p) { for (const [dr, dc] of DIRS) if (isWall(p.r + dr, p.c + dc) && !isX(p.r + dr, p.c + dc)) return [dr, dc]; return [-1, 0]; }

// pipes and wires
const copper = M(0xb8703a, { metalness: .6, roughness: .4 }), wire = M(0x2a2420);
const yAxis = new THREE.Vector3(0, 1, 0);
function pipe(x1, z1, x2, z2, drop, r, mat) { // hangs `drop` below the roof and follows it up and down, never lower than head height
  const n = Math.max(2, Math.ceil(Math.hypot(x2 - x1, z2 - z1) / (T / 2))), pts = [];
  for (let i = 0; i <= n; i++) { const x = x1 + (x2 - x1) * i / n, z = z1 + (z2 - z1) * i / n; pts.push(new THREE.Vector3(x, Math.max(fh(x, z) + 2.4 + r, fc(x, z) - drop), z)); }
  return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 2, r, 6), mat);
}
{ // pipes and wires along the long straight tunnels
  let n = 0;
  for (let r = 1; r < ROWS - 1; r++) { let run = 0; for (let c = 1; c < COLS; c++) {
    if (!isWall(r, c) && isWall(r - 1, c)) { run++; continue; }
    if (run >= 6 && n < 26 && prng() < .55) { const z = tz(r) - T / 2 + .4; pipe(tx(c - run) - T / 2, z, tx(c - 1) + T / 2, z, .45 + prng() * .5, prng() < .6 ? .3 : .1, prng() < .6 ? copper : wire); n++; }
    run = 0; } }
  for (let c = 1; c < COLS - 1; c++) { let run = 0; for (let r = 1; r < ROWS; r++) {
    if (!isWall(r, c) && isWall(r, c - 1)) { run++; continue; }
    if (run >= 6 && n < 44 && prng() < .55) { const x = tx(c) - T / 2 + .4; pipe(x, tz(r - run) - T / 2, x, tz(r - 1) + T / 2, .45 + prng() * .5, prng() < .6 ? .3 : .1, prng() < .6 ? copper : wire); n++; }
    run = 0; } }
}
const floorTiles = [], cornerTiles = [], edgeTiles = [], roomTiles = [];
for (let r = 1; r < ROWS - 1; r++) for (let c = 1; c < COLS - 1; c++) {
  if (grid[r][c] || MAP[r][c] !== '.') continue;
  floorTiles.push([r, c]);
  if (isWall(r - 1, c) && isWall(r, c - 1)) cornerTiles.push([r, c]);
  if (isWall(r - 1, c) || isWall(r + 1, c) || isWall(r, c - 1) || isWall(r, c + 1)) edgeTiles.push([r, c]);
  let open = true; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (isWall(r + a, c + b)) open = false;
  if (open) roomTiles.push([r, c]);
}

// cobwebs in a few corners
const webTex = canvasTex(128, 128, (g) => {
  g.strokeStyle = 'rgba(235,235,235,.55)'; g.lineWidth = 1.2;
  for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI / 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 128, Math.sin(a) * 128); g.stroke(); }
  for (let r = 16; r < 128; r += 15) { g.beginPath(); for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI / 2, rr = r + Math.sin(i * 1.7) * 3; i ? g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : g.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.stroke(); }
});
const webMat = new THREE.MeshBasicMaterial({ map: webTex, transparent: true, depthWrite: false, side: THREE.DoubleSide });
for (let i = 0; i < 30; i++) { const [r, c] = pick(cornerTiles);
  const x = tx(c) - T / 2 + .95, z = tz(r) - T / 2 + .95, s = clamp((clrAt(x, z) - 2.4) / 2.4, .45, 1);
  const w = mesh(new THREE.PlaneGeometry(2.6, 2.6), webMat, x, fc(x, z) - .25 - 1.05 * s, z); w.scale.setScalar(s); w.rotation.y = Math.PI / 4; w.rotation.x = .3;
}

// light shafts from cracks
const shaftTex = canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,220,160,.9)'); gr.addColorStop(1, 'rgba(255,220,160,0)'); g.fillStyle = gr; g.fillRect(8, 0, w - 16, h); });
Array.from({ length: 12 }, () => pick(floorTiles)).forEach(([r, c], i) => {
  const hr = CLR[r * COLS + c], s = mesh(new THREE.PlaneGeometry(1.6, hr * 1.1), addMat(shaftTex, .22), tx(c), tileH(r, c) + hr / 2, tz(r)); s.rotation.z = .25; s.rotation.y = i;
  const s2 = s.clone(); s2.rotation.y = i + Math.PI / 2; scene.add(s2);
});

// dust motes that drift around the player
const DUSTN = 220, dustPos = new Float32Array(DUSTN * 3);
for (let i = 0; i < DUSTN; i++) { dustPos[i * 3] = rnd(-12, 12); dustPos[i * 3 + 1] = rnd(0, CEILH); dustPos[i * 3 + 2] = rnd(-12, 12); }
const dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0xffdcaa, size: .07, transparent: true, opacity: .55, depthWrite: false }));
scene.add(dust);

/* ---------- props ---------- */
const obs = []; // small solid things: {x0,x1,z0,z1,h}
const addObs = (x, z, w, d, h, y0 = fh(x, z)) => { const o = { x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, h: y0 + h, y0, base: h }; obs.push(o); return o; }; // h is stored as the top's height
const woodM = M(0x6a4424), threadCols = [0xb3122e, 0x2f5fbf, 0x1f7a4a, 0xe8b84a];
function spool(x, z, i = 0) {
  const g = new THREE.Group(); g.position.set(x, fh(x, z), z); scene.add(g);
  mesh(new THREE.CylinderGeometry(1.4, 1.4, .25, 12), woodM, 0, .12, 0, g); mesh(new THREE.CylinderGeometry(1.4, 1.4, .25, 12), woodM, 0, 1.48, 0, g);
  mesh(new THREE.CylinderGeometry(1.05, 1.05, 1.1, 12), M(threadCols[i % 4]), 0, .8, 0, g);
  addObs(x, z, 2.6, 2.6, 1.6);
  STEALTH.hide(x, z, 2.5).name = 'behind a spool';
}
(marks.k || []).forEach((p, i) => { spool(p.x + rnd(-.6, .6), p.z + rnd(-.6, .6), i); nav[p.r][p.c] = 1; });

// barracks: matchbox beds and a bottle-cap table
(marks.z || []).forEach((p, i) => {
  const bed = mesh(new THREE.BoxGeometry(2.6, .5, 1.5), M(0x3a5aa8), p.x, p.y + .25, p.z + .2);
  mesh(new THREE.BoxGeometry(2.62, .52, .4), M(0xd4213a), p.x, p.y + .26, p.z + .2);
  mesh(new THREE.BoxGeometry(.8, .22, 1.3), M(0xf0e6cc), p.x - .8, p.y + .6, p.z + .2);
});
(marks.T || []).forEach(p => {
  mesh(new THREE.CylinderGeometry(1.2, 1.2, .4, 14), M(0xb3122e, { metalness: .5, roughness: .4 }), p.x, p.y + .9, p.z);
  mesh(new THREE.CylinderGeometry(.22, .22, .9, 6), woodM, p.x, p.y + .45, p.z);
});

// candle stubs (no light, just glow)
const candleM = M(0xf3ead6), flameM = B(0xffc860);
for (let i = 0; i < 34; i++) { const [r, c] = pick(edgeTiles);
  let x = tx(c), z = tz(r); for (const [dr, dc] of DIRS) if (isWall(r + dr, c + dc)) { x += dc * 1.1; z += dr * 1.1; break; }
  const y = fh(x, z); mesh(new THREE.CylinderGeometry(.22, .25, .8, 6), candleM, x, y + .4, z); mesh(new THREE.ConeGeometry(.12, .35, 5), flameM, x, y + .95, z);
}

// buttons and thimbles in the market
for (let i = 0; i < 14; i++) { const [r, c] = pick(roomTiles);
  const y = tileH(r, c);
  if (i % 3) mesh(new THREE.CylinderGeometry(.9, .9, .2, 12), M(threadCols[i % 4], { roughness: .4 }), tx(c) + prng() - .5, y + .1, tz(r) + prng() - .5);
  else mesh(new THREE.CylinderGeometry(.6, .7, 1.1, 10), M(0xc8ccd6, { metalness: .7, roughness: .3 }), tx(c) + prng() - .5, y + .55, tz(r) + prng() - .5);
}

/* ---------- sugar: the cache, the stacks, scattered cubes ---------- */
const sugarM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .35, flatShading: true, emissive: 0x2a2418 });
const cubeGeo = new THREE.BoxGeometry(1, 1, 1);
const sugarMats = []; // [x,y,z,s,ry,group]
const CHY = cacheP.y; // the chamber is flat
function pile(x, z, base, layers, s, group) {
  for (let L = 0; L < layers; L++) { const n = base - L; if (n < 1) break;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) sugarMats.push([x + (i - (n - 1) / 2) * s * 1.03 + rnd(-.05, .05), CHY + s / 2 + L * s, z + (j - (n - 1) / 2) * s * 1.03 + rnd(-.05, .05), s, rnd(-.15, .15), group]);
  }
}
pile(cacheP.x, cacheP.z, 6, 5, 1.1, 'cache');
const charges = ['1', '2', '3'].map(k => {
  const p = marks[k][0];
  pile(p.x, p.z, 3, 3, .9, k);
  const o = addObs(p.x, p.z, 2.8, 2.8, 2.7); nav[p.r][p.c] = 1;
  const ring = mesh(new THREE.RingGeometry(2.2, 2.6, 24), new THREE.MeshBasicMaterial({ color: 0xffd24a, transparent: true, opacity: .7, side: THREE.DoubleSide, depthWrite: false }), p.x, CHY + .05, p.z);
  ring.rotation.x = -Math.PI / 2; ring.visible = false;
  return { k, p, x: p.x, z: p.z, o, ring, planted: false, bundle: null };
});
// loose cubes lying around the chamber and market (never removed)
roomTiles.filter(([r, c]) => r >= CHAMBER.r0 && r <= CHAMBER.r1 && c >= CHAMBER.c0 && c <= CHAMBER.c1 && prng() < .12).forEach(([r, c]) => { for (let i = 0; i < 3; i++) sugarMats.push([tx(c) + rnd(-1, 1), CHY + .4, tz(r) + rnd(-1, 1), .8, rnd(0, 3), 'loose']); });
const sugar = new THREE.InstancedMesh(cubeGeo, sugarM, sugarMats.length);
const setCube = (i, sc) => { const [x, y, z, s, ry] = sugarMats[i]; dummy.position.set(x, y, z); dummy.rotation.set(0, ry, 0); dummy.scale.setScalar(s * sc); dummy.updateMatrix(); sugar.setMatrixAt(i, dummy.matrix); };
sugarMats.forEach((_, i) => setCube(i, 1)); dummy.scale.setScalar(1); dummy.rotation.set(0, 0, 0);
scene.add(sugar);
const cacheObs = addObs(cacheP.x, cacheP.z, 6.8, 6.8, 5.5);
for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) nav[cacheP.r + a][cacheP.c + b] = 1;
{ // lumps of plaster and dirt hanging from the tall stretches of roof; always well above a jumping soldier, even on a spool
  const drips = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    if (DIST[r * COLS + c] < 0 || CLR[r * COLS + c] < 6 || hash2(r, c, 2) > .3) continue;
    for (let k = 0; k < 1 + (hash2(r, c, 3) > .6); k++) {
      const x = tx(c) + (hash2(r, c, 4 + k) - .5) * 2, z = tz(r) + (hash2(r, c, 6 + k) - .5) * 2, top = fc(x, z);
      let low = fh(x, z) + 4.2; for (const o of obs) if (x > o.x0 - 2 && x < o.x1 + 2 && z > o.z0 - 2 && z < o.z1 + 2) low = Math.max(low, o.h + 4.2);
      const len = Math.min(2.6, top - low) * (.55 + .45 * hash2(r, c, 8 + k));
      if (len > .5) drips.push([x, top + .2, z, .22 + .3 * hash2(r, c, 10 + k), len + .2]);
    }
  }
  const dg = new THREE.ConeGeometry(1, 1, 5); dg.rotateX(Math.PI); dg.translate(0, -.5, 0);
  const dm = new THREE.InstancedMesh(dg, M(0x2e1d11), drips.length);
  drips.forEach(([x, y, z, w, len], i) => { dummy.position.set(x, y, z); dummy.rotation.set(0, x * 3.1, 0); dummy.scale.set(w, len, w); dummy.updateMatrix(); dm.setMatrixAt(i, dummy.matrix); });
  dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1);
  scene.add(dm);
}
// sugar sacks around the cache
const sackM = M(0xb09064), sacks = new THREE.Group(); scene.add(sacks);
for (let i = 0; i < 7; i++) {
  const a = i / 7 * 6.283 + .3, x = cacheP.x + Math.cos(a) * 5.2, z = cacheP.z + Math.sin(a) * 5.2;
  const s = mesh(new THREE.IcosahedronGeometry(1, 1), sackM, x, CHY + .9, z, sacks); s.scale.set(1.1, .95, 1); s.rotation.y = a;
  mesh(new THREE.ConeGeometry(.35, .7, 6), sackM, x, CHY + 2, z, sacks);
  mesh(new THREE.TorusGeometry(.32, .07, 4, 8), M(0xb3122e), x, CHY + 1.75, z, sacks).rotation.x = Math.PI / 2;
  STEALTH.hide(x, z, 1.9).name = 'behind the sugar sacks';
}
// stolen sugar sacks stacked against the tunnel walls near the mice's posts: crouch beside them to hide.
// Their own seed, so the rest of the decor stays where it was.
{
  let sd = 7781; const r2 = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  const posts = ['m', 's', 'g', 'r'].flatMap(k => marks[k] || []), taken = [], skip = new Set(Object.values(marks).flat().map(p => p.r * COLS + p.c));
  const cand = edgeTiles.filter(([r, c]) => !skip.has(r * COLS + c) && posts.some(p => { const n = Math.abs(p.r - r) + Math.abs(p.c - c); return n >= 3 && n <= 8; }));
  for (let i = 0; i < 400 && taken.length < 26 && cand.length; i++) {
    const [r, c] = cand[Math.floor(r2() * cand.length)];
    if (taken.some(([a, b]) => Math.abs(a - r) + Math.abs(b - c) < 4)) continue;
    const wd = DIRS.find(([dr, dc]) => isWall(r + dr, c + dc)); if (!wd) continue;
    taken.push([r, c]);
    const wx = tx(c) + wd[1] * .85, wz = tz(r) + wd[0] * .85, y = fh(wx, wz), a = r2() * 6.283;
    for (let k = 0; k < 3; k++) {
      const ox = (k - 1) * .75 * (wd[0] ? 1 : 0), oz = (k - 1) * .75 * (wd[1] ? 1 : 0), big = k === 1 ? 1 : .8;
      const sk = mesh(new THREE.IcosahedronGeometry(.6 * big, 1), sackM, wx + ox, y + .5 * big, wz + oz, sacks); sk.scale.set(1.1, .95, 1); sk.rotation.y = a + k;
      mesh(new THREE.ConeGeometry(.2 * big, .42 * big, 6), sackM, wx + ox, y + 1.12 * big, wz + oz, sacks);
    }
    addObs(wx, wz, wd[0] ? 2.3 : .9, wd[1] ? 2.3 : .9, 1.1);
    STEALTH.hide(tx(c) - wd[1] * .3, tz(r) - wd[0] * .3, 1.8).name = 'beside the sugar sacks';
  }
}
// candy-cane posts flanking the chamber door
const caneTex = canvasTex(32, 128, (g) => { g.fillStyle = '#f6f0e4'; g.fillRect(0, 0, 32, 128); g.fillStyle = '#d4213a'; for (let y = -32; y < 160; y += 26) { g.beginPath(); g.moveTo(0, y); g.lineTo(32, y + 14); g.lineTo(32, y + 26); g.lineTo(0, y + 12); g.fill(); } }, [1, 3]);
(marks.d || []).forEach(p => [-1, 1].forEach(sd => { const x = p.x + T / 2, z = p.z + sd * (T / 2 + .1), hh = Math.min(CEILH - 1, fc(x, z) - CHY - .2); mesh(new THREE.CylinderGeometry(.3, .3, hh, 8), new THREE.MeshStandardMaterial({ map: caneTex, roughness: .5 }), x, CHY + hh / 2, z); }));

/* ---------- entrance, exit, burrows ---------- */
const holeMat = new THREE.MeshBasicMaterial({ color: 0xffc070 });
const entry = facePlane(new THREE.CircleGeometry(1.25, 16, 0, Math.PI), holeMat, startP, 1, 0, 0);
const entryGlow = facePlane(new THREE.PlaneGeometry(4.4, 3.6), addMat(glowTexOf('255,180,90'), .45), startP, 1, 0, 1, .08);
const cork = facePlane(new THREE.CylinderGeometry(1.35, 1.2, 1, 12), M(0xa8743c), startP, 1, 0, .9, .45);
cork.rotation.x = Math.PI / 2; cork.visible = false;
const exitDir = wallDir(exitP);
const clockView = canvasTex(256, 512, (g, w, h) => { // through the gap: the brass face of the grandfather clock in moonlight
  const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#1b2a55'); sky.addColorStop(1, '#0b1026'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
  g.fillStyle = '#4a2a14'; g.fillRect(0, 0, w, h * .12); g.fillRect(0, h * .84, w, h * .16);
  const cx = w * .62, cy = h * .46, R = 230;
  g.fillStyle = '#b8862e'; g.beginPath(); g.arc(cx, cy, R + 18, 0, 7); g.fill();
  g.fillStyle = '#efe3c4'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
  g.strokeStyle = '#3a2a18'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, R - 40, 0, 7); g.stroke();
  g.fillStyle = '#2a1a10'; g.font = '700 34px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((t, i) => { const a = i / 12 * 6.283 - 1.5708; g.fillText(t, cx + Math.cos(a) * (R - 70), cy + Math.sin(a) * (R - 70)); });
  g.strokeStyle = '#1a120c'; g.lineCap = 'round'; g.lineWidth = 12; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx - 10, cy - 150); g.stroke();
  g.lineWidth = 8; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx - 120, cy + 40); g.stroke();
  g.fillStyle = '#b8862e'; g.beginPath(); g.arc(cx, cy, 14, 0, 7); g.fill();
  g.fillStyle = 'rgba(150,190,255,.18)'; g.fillRect(0, 0, w, h);
});
const crack = facePlane(new THREE.PlaneGeometry(2.4, 5.4), new THREE.MeshBasicMaterial({ map: clockView }), exitP, exitDir[0], exitDir[1], 2.8);
const crackGlow = facePlane(new THREE.PlaneGeometry(4.4, 8), addMat(glowTexOf('150,190,255'), .4), exitP, exitDir[0], exitDir[1], 3.2, .08);
const burrows = (marks.H || []).map(p => {
  const [dr, dc] = wallDir(p); facePlane(new THREE.CircleGeometry(1, 14, 0, Math.PI), B(0x050304), p, dr, dc, 0);
  return p;
});

/* ---------- beacon over the objective ---------- */
const beacon = new THREE.Group(); scene.add(beacon);
const beaconGem = mesh(new THREE.OctahedronGeometry(.6), B(0xffd24a), 0, 4.2, 0, beacon); let beaconY = 0; beaconGem.scale.y = 1.5;
mesh(new THREE.CylinderGeometry(.5, .9, CEILH, 10, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd24a, transparent: true, opacity: .12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), 0, CEILH / 2, 0, beacon);

/* ---------- checkpoint: a toy flag outside the cache chamber ---------- */
const doorP = marks.d[0], cpC = doorP.c - 1; // the tile every route into the chamber passes through
const cpP = { r: doorP.r, c: cpC, x: tx(cpC), z: tz(doorP.r) };
const cpFlag = new THREE.Group(); cpFlag.position.set(cpP.x, fh(cpP.x, cpP.z - T / 2 + .45), cpP.z - T / 2 + .45); scene.add(cpFlag);
mesh(new THREE.CylinderGeometry(.45, .55, .35, 10), M(0xe8b84a, { metalness: .5, roughness: .4 }), 0, .17, 0, cpFlag);
mesh(new THREE.CylinderGeometry(.05, .05, 3.2, 6), M(0xf3ead6), 0, 1.75, 0, cpFlag);
const cpCloth = mesh(new THREE.PlaneGeometry(1.2, .75), new THREE.MeshStandardMaterial({ color: 0x8a8a8a, side: THREE.DoubleSide, roughness: .8 }), .62, 2.95, 0, cpFlag);
const cpGlow = mesh(new THREE.PlaneGeometry(2.6, 2.6), addMat(glowTexOf('255,230,140'), .0), .4, 2.7, 0, cpFlag); cpGlow.userData.bill = 1;
function setFlag(on) { cpCloth.material.color.setHex(on ? 0xd4213a : 0x8a8a8a); cpGlow.material.opacity = on ? .45 : 0; }
function saveCheckpoint() {
  SAVE.checkpoint({
    pop: pickup.visible,
    mice: mice.filter(e => !e.dying).map(e => ({ type: e.type, x: e.x, z: e.z, mode: e.mode === 'sleep' ? 'sleep' : 'sentry', face: e.mode === 'alert' ? e.g.rotation.y : e.hyaw, hp: e.hp })),
    plums: KIT.plums.map(p => ({ x: p.x, z: p.z, keep: p.keep })), seen: seen.slice()
  }, false);
  setFlag(true); sfx.pick(); banner('Checkpoint', 'If the mice get you, you can start again from here', 2.6);
}

/* ---------- popgun pickup ---------- */
const popP = marks.G[0];
// sit the pickup in the middle of the two-wide corridor so you can't walk past it
const popX = popP.x + (isWall(popP.r, popP.c + 1) ? 0 : T / 2), popZ = popP.z;
const pickup = new THREE.Group(); pickup.position.set(popX, fh(popX, popZ), popZ); scene.add(pickup);
mesh(new THREE.BoxGeometry(2.4, .7, 1.4), M(0x3a5aa8), 0, .35, 0, pickup);
mesh(new THREE.BoxGeometry(2.42, .72, .4), M(0xd4213a), 0, .36, 0, pickup);
const popModel = new THREE.Group(); popModel.position.y = 1.5; pickup.add(popModel);
const halo2 = mesh(new THREE.PlaneGeometry(3, 3), addMat(glowTexOf('255,230,140'), .55), 0, 1.5, 0, pickup); halo2.userData.bill = 1;

buildPopgun(popModel, false); popModel.scale.setScalar(4);



Object.assign(sfx, {
  shot() { noise(.22, .55, 2200); tone(140, .16, 'sine', .45, 45); },
  pop() { noise(.05, .3, 3500); tone(950, .06, 'square', .08, 300); },
  plant() { tone(300, .08, 'square', .08); tone(450, .1, 'square', .08, null, .1); noise(.15, .2, 5000, .2); },
  hiss() { noise(.09, .05, 7000); },
  tick() { tone(1500, .05, 'square', .07); },
  gate() { noise(.5, .35, 600); tone(180, .4, 'sawtooth', .12, 90); },
  cock() { tone(700, .04, 'square', .05); tone(500, .05, 'square', .05, null, .08); },
  bigPop() { noise(.12, .55, 3000); tone(700, .09, 'square', .1, 200); tone(160, .12, 'sine', .3, 60); },
  siren() { tone(880, .34, 'triangle', .05, 640); tone(640, .34, 'triangle', .05, 880, .4); },
  rumble() { noise(.7, .25, 250); },
  bigBoom() { noise(1.8, .95, 420); noise(.6, .5, 3000); tone(70, 1.4, 'sine', .7, 28); tone(45, 1.8, 'sawtooth', .2, 25); }
});

let phase = 'infiltrate', fuseT = 0, plantT = 0, warden = null, manual = false;







/* ---------- collision ---------- */
function pushOut(e, r, feet) {
  let hit = false;
  for (const o of obs) { if (o.base <= 0 || feet >= o.h - .4) continue; if (pushBox(e, r, o.x0, o.x1, o.z0, o.z1)) hit = true; }
  for (let pass = 0; pass < 2; pass++) {
    const c0 = colOf(e.x), r0 = rowOf(e.z);
    for (let rr = r0 - 1; rr <= r0 + 1; rr++) for (let cc = c0 - 1; cc <= c0 + 1; cc++) {
      if (!isWall(rr, cc)) continue;
      const x0 = cc * T - W2, z0 = rr * T - H2;
      if (pushBox(e, r, x0, x0 + T, z0, z0 + T)) hit = true;
    }
  }
  return hit;
}
function groundAt(x, z, feet, r) {
  let g = fh(x, z);
  for (const o of obs) if (o.base > 0 && x > o.x0 - r * .6 && x < o.x1 + r * .6 && z > o.z0 - r * .6 && z < o.z1 + r * .6 && feet >= o.h - .4) g = Math.max(g, o.h);
  return g;
}
function gridRay(o, d, maxT) {
  let c = colOf(o.x), r = rowOf(o.z);
  if (isWall(r, c)) return 0;
  const sc = d.x > 0 ? 1 : -1, sr = d.z > 0 ? 1 : -1;
  let tmx = d.x ? ((c + (d.x > 0 ? 1 : 0)) * T - W2 - o.x) / d.x : Infinity;
  let tmz = d.z ? ((r + (d.z > 0 ? 1 : 0)) * T - H2 - o.z) / d.z : Infinity;
  const tdx = d.x ? T / Math.abs(d.x) : Infinity, tdz = d.z ? T / Math.abs(d.z) : Infinity;
  for (let n = 0; n < 200; n++) {
    let t;
    if (tmx < tmz) { t = tmx; tmx += tdx; c += sc; } else { t = tmz; tmz += tdz; r += sr; }
    if (!(t <= maxT)) return maxT;
    if (isWall(r, c)) return t;
  }
  return maxT;
}
function sceneHit(o, d, maxT = 200) {
  let t = maxT;
  t = gridRay(o, d, t);
  for (let k = .4; k < t; k += .5) { // march along the ray for the sloping floor and ceiling
    const x = o.x + d.x * k, y = o.y + d.y * k, z = o.z + d.z * k, f = fh(x, z);
    if (y < f || y > f + clrAt(x, z)) { t = Math.max(0, k - .25); break; }
  }
  for (const b of obs) { if (b.base <= 0) continue; const tt = rayBox(o, d, b, t); if (tt >= 0 && tt < t) t = tt; }
  return t;
}
const losV = new THREE.Vector3();

/* ---------- path fields (breadth-first over the tile grid) ---------- */
const N8 = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1]];
function field(sr, sc, wallsOnly) {
  const bl = wallsOnly ? objBlocked : blocked;
  const D = new Float32Array(ROWS * COLS).fill(1e9), q = new Int32Array(ROWS * COLS); let h = 0, t = 0;
  D[sr * COLS + sc] = 0; q[t++] = sr * COLS + sc;
  while (h < t) {
    const i = q[h++], r = (i / COLS) | 0, c = i % COLS, nd = D[i] + 1;
    for (let k = 0; k < 4; k++) { const rr = r + N8[k][0], cc = c + N8[k][1]; if (bl(rr, cc)) continue; const j = rr * COLS + cc; if (D[j] > nd) { D[j] = nd; q[t++] = j; } }
  }
  return D;
}
function downhill(D, r, c, wallsOnly) {
  const blocked_ = wallsOnly ? objBlocked : blocked;
  let best = D[r * COLS + c], br = -1, bc = -1;
  for (let k = 0; k < 8; k++) {
    const [dr, dc] = N8[k], rr = r + dr, cc = c + dc;
    if (blocked_(rr, cc)) continue;
    if (k >= 4 && (blocked_(r + dr, c) || blocked_(r, c + dc))) continue;
    const v = D[rr * COLS + cc] + (k >= 4 ? .4 : 0);
    if (v < best) { best = v; br = rr; bc = cc; }
  }
  return br < 0 ? null : [br, bc];
}
let pField = null, pFieldT = 0, oField = null, oTarget = null;
// the compass path avoids spools and piles, except right around the objective itself
const objBlocked = (r, c) => blocked(r, c) && !(oTarget && !isWall(r, c) && Math.abs(r - oTarget.r) <= 1 && Math.abs(c - oTarget.c) <= 1);
function setTarget(p) { oTarget = p; oField = p ? field(p.r, p.c, true) : null; }

/* ---------- effects ---------- */
const exTex = canvasTex(64, 64, (g) => { g.fillStyle = '#ffd24a'; g.font = '900 54px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeStyle = '#3a0712'; g.lineWidth = 8; g.strokeText('!', 32, 34); g.fillText('!', 32, 34); });
const zTex = canvasTex(64, 64, (g) => { g.fillStyle = '#cfe0ff'; g.font = '900 40px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('z', 32, 34); });

/* ---------- mice ---------- */
const TYPES = {
  mouse: gruntType(), // the melee grunt: the same in every mission (tuning/foes.js); bites, no sword
  scout: { hp: 1, spd: 8.2, dmg: 5, pts: 75, s: .75, col: ROLE_COL.runner },
  gunner: shooterType({ ranged: 1 }), // the musket mouse: the same in every mission (tuning/foes.js); here it never bites
  captain: captainType({ ranged: 1 }), // its captain: the two musket mice nearest the sugar cache
  rat: bruteType(), // the brute rat: the same in every mission (tuning/foes.js); melee only, no gun
  warden: { hp: 28, spd: 3.6, dmg: 16, pts: 3000, s: 2, col: 0x4a4038, ranged: 1 }
};
const CODE = { m: 'mouse', s: 'scout', g: 'gunner', r: 'rat', W: 'warden', z: 'mouse' };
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
  else if (type === 'warden') { // thimble helmet and a big sugar-tongs blade
    mesh(new THREE.CylinderGeometry(.3, .36, .4, 10), steelM, 0, 1.33, .6, body);
    const sw = mesh(G.sword, goldM, .5, .8, .6, body); sw.scale.set(1.6, 1.6, 1.7);
    mesh(new THREE.ConeGeometry(.7, 1.1, 7), M(0x5a1a2e), 0, .8, -.2, body).scale.z = .8;
  } else mesh(G.sword, steelM, .42, .72, .6, body);
  g.scale.setScalar(T_.s);
  return { g, body, bits };
}
const mice = [];
function spawn(type, x, z, mode = 'sentry') {
  if (mode === 'idle') mode = 'sentry'; // older checkpoints
  const T_ = TYPES[type];
  const { g, body, bits } = buildMouse(type); scene.add(g);
  const e = { fy: fh(x, z), type, T: T_, g, body, x, z, hp: T_.hp, r: .7 * T_.s, atk: .5, shoot: rnd(1.5, 3), dying: 0, side: 0, sideT: 0, stuck: 0, ph: Math.random() * 6, lunge: 0, hitT: 0,
    bits, dt: 0, mode, face: rnd(0, 6.28), alertIn: -1, losT: rnd(0, .2), see: false, exT: 0, ex: null, zz: null };
  g.position.set(x, e.fy, z); g.rotation.y = e.face; mice.push(e);
  STEALTH.join(e, { mode, yaw: e.face }); STEALTH.mark(e, markY(e)); // sight, hearing and the ? / ! / z (engine/stealth.js)
  if (mode === 'sleep') { body.rotation.z = 1.35; body.position.y = -.25; }
  return e;
}
function alertMouse(e, delay = 0) {
  if (e.dying || e.mode === 'alert') return;
  if (e.alertIn < 0 || e.alertIn > delay) e.alertIn = delay;
}
// a scripted alarm, a hit or a shot nearby: it knows where you are, and calls the mice near it (engine/stealth.js)
function becomeAlert(e) { e.alertIn = -1; if (e.mode !== 'alert') STEALTH.alert(e); e.seenT = 0; }
function onMouseAlert(e, was) {
  e.alertIn = -1; e.g.rotation.y = e.yaw;
  if (Math.hypot(e.x - P.x, e.z - P.z) < 35) sfx.alert();
  if (e.type === 'warden') { warden = e; $('boss').hidden = false; updBoss(); sfx.roar(); }
}
// under a low roof the ? / ! sits lower
const markY = e => clamp((clrAt(e.x, e.z) - .1) / e.T.s - .45, 1.3, 1.9);
function noiseAt(x, z, radius) { STEALTH.noise(x, fh(x, z), z, radius); }
// walking somewhere while not alert: straight there if it can see the spot, otherwise along the tunnels
const fieldCache = new Map();
function fieldTo(r, c) { const k = r * COLS + c; let f = fieldCache.get(k); if (!f) { if (fieldCache.size > 60) fieldCache.clear(); f = field(r, c); fieldCache.set(k, f); } return f; }
function walkTo(e, gx, gz, sp, dt) {
  const d = Math.hypot(gx - e.x, gz - e.z); if (d < .05) return d;
  let ax = gx, az = gz;
  const er = clamp(rowOf(e.z), 0, ROWS - 1), ec = clamp(colOf(e.x), 0, COLS - 1), gr = clamp(rowOf(gz), 0, ROWS - 1), gc = clamp(colOf(gx), 0, COLS - 1);
  if ((er !== gr || ec !== gc) && !los(e.x, e.fy + .7, e.z, gx, fh(gx, gz) + .7, gz)) {
    if (isWall(gr, gc)) return 0;
    const st = downhill(fieldTo(gr, gc), er, ec); if (!st) return 0;
    ax = tx(st[1]); az = tz(st[0]);
  }
  const mx = ax - e.x, mz = az - e.z, l = Math.hypot(mx, mz) || 1, step = Math.min(sp * dt, l), px = e.x, pz = e.z;
  e.x += mx / l * step; e.z += mz / l * step; pushOut(e, e.r, e.fy); e.fy = fh(e.x, e.z);
  if (Math.hypot(e.x - px, e.z - pz) < step * .2 && step > .01) { if ((e.stuck += dt) > 1) { e.stuck = 0; return 0; } } else e.stuck = 0;
  STEALTH.faceTo(e, Math.atan2(mx, mz), dt);
  return d;
}
STEALTH.use({
  foes: () => mice, los: (ax, ay, az, bx, by, bz) => los(ax, ay, az, bx, by, bz), feet: e => e.fy, eye: e => e.fy + .9 * e.T.s,
  // the lanterns and the lit cache chamber give you away; the dark tunnels between them don't
  light: (x, y, z) => (lanterns.some(L => Math.hypot(L.l.position.x - x, L.l.position.z - z) < 6.5) ? 1.35 : 1) * (inChamber(x, z) ? 1.15 : 1),
  walk: walkTo, keepAlert: e => e.type === 'warden' || !!e.rush || phase === 'fuse',
  mates: e => mice.filter(o => Math.hypot(o.x - e.x, o.z - e.z) < 14 && los(e.x, e.fy + 1, e.z, o.x, o.fy + 1, o.z)),
  onAlert: onMouseAlert, onWake: e => { e.body.rotation.z = 0; e.body.position.y = 0; }, hideName: 'in cover'
});
// cartoon death: hop up, flip onto the back with feet in the air, X eyes and tongue out, then fade away
const DEATH = 2.7;
function deathPose(e, dt) {
  const t = (e.dt += dt), hop = Math.min(t / .5, 1), f = hop * hop * (3 - 2 * hop);
  e.g.position.y = e.fy + (t < .5 ? (6 * t - 12 * t * t) * (1.6 / (1 + e.T.s * .6)) : 0);
  const land = t > .5 && t < .75 ? Math.sin((t - .5) / .25 * Math.PI) * .12 : 0; // little bounce on landing
  e.body.rotation.set(0, 0, f * Math.PI + (t > .5 ? Math.sin(t * 9) * .05 * Math.max(0, 1.6 - t) : 0));
  e.body.position.set(0, f * 1.22 + land, 0);
  e.bits.feet.forEach((ft, k) => { ft.position.y = (ft.userData.y0 ?? .1) - (t > .45 && t < 1.9 ? Math.max(0, Math.sin(t * 26 + k * 1.9)) * .09 : 0); });
  const tg = e.bits.tongue; tg.scale.y = Math.min(1, Math.max(.01, (t - .35) * 4)); tg.rotation.z = Math.sin(t * 5) * .18; tg.rotation.x = .25;
  if (t > 1.9) { const op = Math.max(0, 1 - (t - 1.9) / .8); e.g.traverse(o => { if (o.material && !o.isSprite) o.material.opacity = op; }); }
}
function wardenBrain(e, dt, dist, ux, uz) {
  e.dashCD = (e.dashCD ?? 3) - dt; e.callT = (e.callT ?? 6) - dt;
  if (!e.mad && e.hp < e.T.hp / 2) { e.mad = true; banner('The Warden is furious!', 'Faster charges, more sugar', 2.2); sfx.roar(); }
  if (e.callT <= 0) { // squeaks for backup
    e.callT = e.mad ? 9 : 12;
    if (mice.filter(m => !m.dying).length < 16) for (let k = 0; k < (e.mad ? 2 : 1); k++) { const m = spawn(k ? 'mouse' : 'scout', e.x + rnd(-2, 2), e.z + rnd(-2, 2)); becomeAlert(m); }
    sfx.roar();
  }
  if (e.wind > 0) { // rears up before a charge: the moment to shoot or sidestep
    e.wind -= dt; e.body.scale.set(1 + Math.sin(e.wind * 30) * .06, 1.15, 1);
    if (e.wind <= 0) { e.wind = 0; e.dash = .65; e.dx = ux; e.dz = uz; }
    return { mx: ux, mz: uz, sp: 0, go: false };
  }
  if (e.dash > 0) { e.dash -= dt; if (e.dash <= 0) { e.dash = 0; e.dashCD = e.mad ? 3 : 4.5; } return { mx: e.dx, mz: e.dz, sp: e.mad ? 16 : 13, go: true }; }
  if (e.see && dist > 4 && dist < 20 && e.dashCD <= 0) { e.wind = .6; sfx.roar(); e.shoot = Math.max(e.shoot, 1); return { mx: ux, mz: uz, sp: 0, go: false }; }
  return e.mad ? { mx: ux, mz: uz, sp: e.T.spd * 1.35, go: true } : null;
}
function updBoss() { bossBar(warden ? Math.max(0, warden.hp / warden.T.hp) : null); }

/* ---------- projectiles & pickups ---------- */
const shots = [], nutGeo = new THREE.IcosahedronGeometry(.28, 0), nutM = M(0x7a4a22), lumpGeo = new THREE.BoxGeometry(.6, .6, .6);
function throwAt(e, spread = 0, big = false) {
  const from = new THREE.Vector3(e.x, e.fy + 1.1 * e.T.s, e.z);
  const to = new THREE.Vector3(P.x, P.y + 1, P.z);
  const d = to.sub(from).normalize(); d.applyAxisAngle(new THREE.Vector3(0, 1, 0), spread);
  const m = mesh(big ? lumpGeo : nutGeo, big ? sugarM : nutM, from.x, from.y, from.z);
  shots.push({ m, v: d.multiplyScalar(big ? 15 : 17), life: 5, dmg: big ? 9 : 8, r: big ? .55 : .3 });
}
const bulletGeo = new THREE.BoxGeometry(.12, .12, .7), bulletM = B(0xffd27a);
function ratShot(e) {
  e.g.updateMatrixWorld(true); const from = e.bits.muzzle.localToWorld(new THREE.Vector3(0, 0, .95));
  const to = new THREE.Vector3(P.x, P.y + 1.1, P.z); const d = to.sub(from).normalize();
  d.x += rnd(-.035, .035); d.y += rnd(-.02, .02); d.z += rnd(-.035, .035); d.normalize();
  const m = mesh(bulletGeo, bulletM, from.x, from.y, from.z); m.lookAt(from.clone().add(d));
  shots.push({ m, v: d.multiplyScalar(38), life: 3, dmg: 7, r: .25, bullet: true });
  burst(from, 0xffc060, 5, 3, .7, .5); sfx.ratShot();
}

/* ---------- combat ---------- */
// corks: fly from the muzzle to whatever they hit, then bounce and roll away
function damage(e, n, at, info) {
  // a blade from behind, or on a sleeper, takes a mouse down without a sound (engine/stealth.js)
  if (info && info.kind === 'melee' && e.type !== 'warden' && STEALTH.unaware(e)) { score += 250; hint('Silent takedown +250', 1400); kill(e); noiseAt(e.x, e.z, STEALTH.T.takedown); return; }
  if (info && info.kind === 'pellet') { e.x += info.dir.x * .22 * info.n / e.T.s; e.z += info.dir.z * .22 * info.n / e.T.s; pushOut(e, e.r, e.fy); }
  else knock(e, info, .6);
  e.hp -= n; e.hitT = .12; burst(at, 0xf3ead6, 6, 4, .8);
  if (e.mode !== 'alert') becomeAlert(e);
  if (e === warden) updBoss();
  if (e.hp <= 0) kill(e);
}
function kill(e, quiet) {
  if (e.dying) return;
  e.dying = 1; e.dt = 0; if (!quiet) { score += e.T.pts; kills++; sfx.squeak(); }
  if (e.ex) e.ex.visible = false; if (e.mark) e.mark.visible = false;
  if (e.bits.glint) e.bits.glint.visible = false; e.aim = 0; if (e.T.shooter) shooterStop(e);
  if (e.zz) { e.g.remove(e.zz); e.zz = null; }
  // own copies of the materials so this one mouse can fade out alone
  e.g.traverse(o => { if (o.material && !o.isSprite) { o.material = o.material.clone(); o.material.transparent = true; } });
  e.bits.eyes.forEach(m => m.visible = false); e.bits.xeyes.forEach(m => m.visible = true);
  e.bits.tongue.visible = true; e.bits.tongue.scale.y = .01;
  e.body.scale.setScalar(1); e.body.position.set(0, e.body.position.y, 0); e.lunge = 0;
  burst(new THREE.Vector3(e.x, e.fy + .6 * e.T.s, e.z), e.T.col, 6, 4, e.T.s * .8);
  if (!quiet && Math.random() < (e.type === 'warden' ? 1 : .16)) dropPlum(e.x, e.z, e.fy);
  if (!quiet) KIT.drop(e);
  if (e === warden) { warden = null; bossBar(null); banner('The Warden falls', 'The cache is unguarded'); }
  updHud();
}

/* ---------- the mission ---------- */
const OBJ = {
  infiltrate: 'Find the sugar cache deep in the warren',
  plant: n => `Plant firecrackers on the sugar stacks (${n} of 3)`,
  fuse: 'Run! Get out of the walls through the mice\'s back gate',
  out: 'You made it out'
};
const FUSE = 60;
const chamber = CHAMBER;
const inChamber = (x, z) => { const r = rowOf(z), c = colOf(x); return r >= chamber.r0 && r <= chamber.r1 && c >= chamber.c0 && c <= chamber.c1; };
function setPhase(p) {
  phase = p;
  const planted = charges.filter(c => c.planted).length;
  setObjective(p === 'plant' ? OBJ.plant(planted) : OBJ[p]);
  charges.forEach(c => c.ring.visible = p === 'plant' && !c.planted);
  if (p === 'infiltrate') setTarget(cacheP);
  else if (p === 'plant') setTarget(nearestCharge());
  else if (p === 'fuse') setTarget(exitP);
  else setTarget(null);
}
function nearestCharge() {
  let best = null, bd = 1e9;
  for (const c of charges) if (!c.planted) { const d = Math.hypot(c.x - P.x, c.z - P.z); if (d < bd) { bd = d; best = c.p; } }
  return best;
}
function plantOn(ch) {
  ch.planted = true; ch.ring.visible = false; sfx.plant(); score += 250;
  const g = new THREE.Group(); g.position.set(ch.x, CHY + 2.7, ch.z); scene.add(g);
  const red = M(0xd4213a, { roughness: .5 }), band = M(0xe8b84a, { metalness: .5 });
  for (let i = 0; i < 3; i++) { const a = i / 3 * 6.283; mesh(new THREE.CylinderGeometry(.22, .22, 1.3, 8), red, Math.cos(a) * .28, .65, Math.sin(a) * .28, g); mesh(new THREE.CylinderGeometry(.23, .23, .12, 8), band, Math.cos(a) * .28, .9, Math.sin(a) * .28, g); }
  mesh(new THREE.CylinderGeometry(.03, .03, .6, 4), M(0x222222), 0, 1.55, 0, g);
  const spark = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexOf('255,200,80'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  spark.position.y = 1.9; spark.scale.setScalar(.9); spark.visible = false; g.add(spark);
  ch.bundle = g; ch.spark = spark;
  noiseAt(ch.x, ch.z, 18);
  const n = charges.filter(c => c.planted).length;
  if (n < 3) { setPhase('plant'); hint(`Firecracker ${n} of 3 set`); }
  else {
    fuseT = FUSE; charges.forEach(c => c.spark.visible = true);
    openGate();
    // the mice cork the hole you came in by
    cork.visible = true; entry.visible = false; entryGlow.visible = false; holeL.intensity = 0;
    banner('Fuse lit: 60 seconds!', 'They corked your way in. Run out through their back gate!', 3.5);
    setPhase('fuse'); $('timer').hidden = false; score += 1000; spawnT = 3; sirenT = .5;
    for (const e of mice) if (inChamber(e.x, e.z)) alertMouse(e, .2);
  }
}
function openGate() { // the back gate swings open as the mice rush in
  xList.forEach(([r, c]) => { grid[r][c] = 0; nav[r][c] = 0; burst(new THREE.Vector3(tx(c), fh(tx(c), tz(r)) + 2, tz(r)), 0x8a6040, 16, 7, 1.8, 1.2); });
  xWalls.visible = false; sfx.gate();
  const gp = marks.X[0], D = field(gp.r, gp.c), rush = [];
  for (let r = 0; r < ROWS; r++) for (let c = gp.c + 1; c < COLS; c++) if (D[r * COLS + c] >= 2 && D[r * COLS + c] <= 5) rush.push([r, c]);
  rush.slice(0, 3).forEach(([r, c], i) => { const e = spawn(['scout', 'mouse', 'mouse'][i], tx(c), tz(r)); alertMouse(e, .3 + i * .2); });
  pField = null; pFieldT = 0;
}
function finale(won) { // the cache goes up, with you either clear of the walls or not
  sfx.bigBoom(); P.shake = 1.4;
  whiteFlash(won ? .6 : .95);
  if (!won) { hurtPlayer(999, 'blast'); return; }
  phase = 'out'; outT = 2.2; $('timer').hidden = true; setObjective(OBJ.out);
  banner('BOOM!', 'You burst out beside the face of the grandfather clock', 2.6);
}
let spawnT = 0, sirenT = 0, rumbleT = 3, outT = 0;
function resetWorld() { // put the warren back the way it was before the blast
  xList.forEach(([r, c]) => { grid[r][c] = 1; nav[r][c] = 1; }); xWalls.visible = true;
  charges.forEach(c => { c.planted = false; if (c.bundle) scene.remove(c.bundle); c.bundle = null; c.spark = null; c.o.h = c.o.y0 + c.o.base; nav[c.p.r][c.p.c] = 1; });
  cork.visible = false; entry.visible = true; entryGlow.visible = true; holeL.intensity = 1.7;
  lanterns.forEach(L => L.l.color.setHex(0xffa850)); cacheL.intensity = 1.6; cacheL.color.setHex(0xffe0b0);
  pickup.visible = true; seen.fill(0); fuseT = 0; outT = 0; plantT = 0; spawnT = 0; sirenT = 0; rumbleT = 3; pField = null; pFieldT = 0;
  $('timer').hidden = true; useBar(null); touchBtn('use').hidden = true;
}

/* ---------- the mission's hooks into the engine ---------- */
LEVEL.world = { collide: pushOut, ground: (x, z, feet, r) => groundAt(x, z, feet, r), ceil: (x, z, head, r) => roofOver(x, z, r) - .05, hit: sceneHit, snap: .8 };
LEVEL.targets = () => foeTargets(mice, { feet: e => e.fy });
LEVEL.onShot = (g, G) => noiseAt(P.x, P.z, G.noise);
LEVEL.onNoise = (p, r) => noiseAt(p.x, p.z, r);
{ // presents tucked into side tunnels, plus spots for the trickle
  const open = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (MAP[r][c] === '.' && DIST[r * COLS + c] > 3) open.push([r, c]);
  const every = (n, off) => open.filter((_, i) => i % Math.max(1, Math.floor(open.length / n)) === off);
  const spots = every(24, 3).map(([r, c]) => ({ x: tx(c), y: fh(tx(c), tz(r)), z: tz(r) }));
  const kinds = ['musket', 'musket', 'gren', 'musket', 'trap', 'popgun', 'musket', 'popgun', 'gren', 'musket'];
  const placed = every(11, 7).map(([r, c], i) => [kinds[i % kinds.length], tx(c), fh(tx(c), tz(r)), tz(r)]);
  LEVEL.kit.spots = () => spots; LEVEL.kit.placed = () => placed;
}
LEVEL.reset = cp => {
  mice.forEach(e => scene.remove(e.g)); mice.length = 0;
  shots.forEach(s => scene.remove(s.m)); shots.length = 0;
  warden = null; bossBar(null);
  resetWorld();
  placePlayer(startP.x, 0, startP.z, 0);
  KIT.plums.forEach(p => scene.remove(p.g)); KIT.plums.length = 0;
  if (cp) { // back at the flag, with the warren as it was when you touched it
    placePlayer(cpP.x, fh(cpP.x, cpP.z), cpP.z, -Math.PI / 2);
    pickup.visible = cp.pop; seen.set(cp.seen);
    cp.mice.forEach(m => { const e = spawn(m.type, m.x, m.z, m.mode); e.hp = m.hp; e.face = e.yaw = e.hyaw = m.face; e.g.rotation.y = m.face; });
    cp.plums.forEach(p => dropPlum(p.x, p.z, fh(p.x, p.z), p.keep));
    setFlag(true);
  } else {
    setFlag(false);
    const caps = (marks.g || []).slice().sort((a, b) => Math.hypot(a.x - cacheP.x, a.z - cacheP.z) - Math.hypot(b.x - cacheP.x, b.z - cacheP.z)).slice(0, 2); // musket mouse captains guard the cache
    for (const k of Object.keys(CODE)) (marks[k] || []).forEach(p => spawn(k === 'g' && caps.includes(p) ? 'captain' : CODE[k], p.x, p.z, k === 'z' ? 'sleep' : 'sentry'));
    (marks.P || []).forEach(p => dropPlum(p.x, p.z, fh(p.x, p.z), true));
  }
  setPhase('infiltrate');
  if (cp) { banner('Back at the checkpoint', 'The cache chamber is just ahead', 2.6); sfx.rumble(); }
  else { banner('Inside the Walls', 'Find the sugar cache', 3); sfx.rumble(); }
};
LEVEL.onPause = () => { using = false; };
function fmt(t) { const s = Math.floor(t); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
LEVEL.endText = (won, why) => {
  $('timer').hidden = true;
  if (won) score += 3000 + Math.round(Math.max(0, fuseT)) * 100 + Math.round(P.hp) * 20;
  return won
    ? { title: 'Mission complete', text: `The sugar cache is ash. You squeezed out of the wall high up beside the face of the grandfather clock, about ${Math.round(fh(P.x, P.z) / 1.8)} times your own height above where you went in, with ${Math.max(0, Math.ceil(fuseT))} seconds to spare. ${kills} mice routed.` }
    : why === 'blast' ? { title: 'Caught in the blast', text: 'The fuse ran out while you were still inside the walls. Run harder for the back gate next time.' }
    : { title: 'Dragged off', text: phase === 'fuse' ? `The fuse was lit, but the mice caught you on the way out with ${Math.ceil(fuseT)} seconds left. So close.` : `The mice carried you off after ${fmt(time)} in the walls.` };
};
LEVEL.menuCam = t => { t *= .12; camera.position.set(cacheP.x + Math.sin(t) * 13, CHY + 4 + Math.sin(t * 2) * 1, cacheP.z + Math.cos(t) * 13); camera.lookAt(cacheP.x, CHY + 2.5, cacheP.z); };
LEVEL.debug = () => ({ mice, get phase() { return phase; }, plantOn, charges, exitP, cacheP, cpP });

/* ---------- minimap ---------- */
const mm = $('mm'), mg = mm.getContext('2d'), MMS = 2; mm.width = COLS * MMS; mm.height = ROWS * MMS;
const seen = new Uint8Array(ROWS * COLS);
function drawMini() {
  const pr = rowOf(P.z), pc = colOf(P.x);
  for (let r = pr - 4; r <= pr + 4; r++) for (let c = pc - 4; c <= pc + 4; c++) if (r >= 0 && c >= 0 && r < ROWS && c < COLS && (r - pr) ** 2 + (c - pc) ** 2 <= 18) seen[r * COLS + c] = 1;
  mg.clearRect(0, 0, mm.width, mm.height);
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    if (!seen[r * COLS + c]) continue;
    mg.fillStyle = isX(r, c) && grid[r][c] ? '#b8946a' : grid[r][c] ? '#2a1a10' : '#8a6a45';
    mg.fillRect(c * MMS, r * MMS, MMS, MMS);
  }
  if (oTarget) { mg.fillStyle = (time * 3 | 0) % 2 ? '#ffd24a' : '#ff6b4a'; mg.fillRect(oTarget.c * MMS - 1, oTarget.r * MMS - 1, MMS + 2, MMS + 2); }
  const x = (P.x + W2) / T * MMS, y = (P.z + H2) / T * MMS;
  mg.save(); mg.translate(x, y); mg.rotate(-P.yaw); mg.fillStyle = '#fff'; mg.beginPath(); mg.moveTo(0, -4); mg.lineTo(3, 3); mg.lineTo(-3, 3); mg.fill(); mg.restore();
}

/* ---------- main loop ---------- */
let miniT = 0, hissT = 0, tickT = 0;
function headroom() { // jump into a lower stretch and you slide down under the roof instead of poking through it
  const top = roofOver(P.x, P.z, P.r) - 1.85;
  if (P.y > top) { P.y = Math.max(top, fh(P.x, P.z)); if (P.vy > 0) P.vy = 0; }
}
LEVEL.move = dt => { if (phase === 'out') return 0; const m = movePlayer(dt); headroom(); return m; };
LEVEL.update = (dt, moving) => {
  if (phase === 'out') { // a beat to enjoy the boom before the results
    P.shake = Math.max(P.shake, .3 * outT); outT -= dt;
    if (outT <= 0) endGame(true); return;
  }
  // popgun pickup
  if (pickup.visible && Math.hypot(P.x - popX, P.z - popZ) < 3) {
    pickup.visible = false;
    giveGun('popgun', true, isTouch ? 'A blast of corks, best up close. Tap SWAP to change' : 'A blast of corks, best up close. Press Q or 2 to swap');
  }

  // objective progress
  if (!SAVE.cp && phase === 'infiltrate' && Math.hypot(P.x - cpP.x, P.z - cpP.z) < 2.6) saveCheckpoint();
  if (phase === 'infiltrate' && (inChamber(P.x, P.z) || Math.hypot(P.x - cacheP.x, P.z - cacheP.z) < 18)) {
    setPhase('plant'); banner('The sugar cache', 'Plant a firecracker on each glowing stack');
  }
  let nearC = null;
  if (phase === 'plant' || phase === 'infiltrate') for (const c of charges) if (!c.planted && Math.hypot(P.x - c.x, P.z - c.z) < 3.6) nearC = c;
  if (nearC && phase === 'infiltrate') setPhase('plant');
  touchBtn('use').hidden = !nearC;
  if (nearC && using) {
    plantT += dt; useBar(plantT / 1.1, 'Planting firecracker');
    if (plantT >= 1.1) { plantT = 0; useBar(null); plantOn(nearC); if (phase === 'plant') setTarget(nearestCharge()); }
  } else {
    plantT = Math.max(0, plantT - dt * 2); useBar(plantT > 0 ? plantT / 1.1 : null);
    if (nearC && !$('hint').textContent) hint(isTouch ? 'Hold PLANT to set a firecracker' : 'Hold E to set a firecracker', 900);
  }
  if (phase === 'fuse') {
    fuseT -= dt; const sec = Math.max(0, Math.ceil(fuseT)); $('timer').textContent = fmt(sec); $('timer').style.color = sec <= 10 && (time * 4 | 0) % 2 ? '#fff3b0' : '#ff6b4a';
    if ((hissT -= dt) <= 0) { hissT = .12; if (Math.hypot(P.x - cacheP.x, P.z - cacheP.z) < 30) sfx.hiss(); }
    if (sec <= 10 && (tickT -= dt) <= 0) { tickT = 1; sfx.tick(); }
    charges.forEach(c => { c.spark.scale.setScalar(rnd(.6, 1.2)); if (Math.random() < .3) burst(c.spark.getWorldPosition(new THREE.Vector3()), 0xffd060, 1, 2, .5, .5, 6); });
    if (Math.hypot(P.x - exitP.x, P.z - exitP.z) < 2.8) { finale(true); return; }
    if (fuseT <= 0) { finale(false); return; }
    if ((sirenT -= dt) <= 0) { sirenT = 1.6; sfx.siren(); }
    if ((rumbleT -= dt) <= 0) { // the walls shed plaster as the warren comes apart
      rumbleT = rnd(1.4, 2.6); sfx.rumble(); P.shake = Math.max(P.shake, .12);
      burst(new THREE.Vector3(P.x + rnd(-2, 2), fc(P.x, P.z) - .5, P.z + rnd(-2, 2)), 0xcdbf9e, 14, 2, 1.2, 2.2, 10);
    }
    if ((spawnT -= dt) <= 0) {
      spawnT = 2.6;
      const alive = mice.filter(m => !m.dying).length;
      if (alive < 10 && pField) {
        const opts = burrows.filter(b => { const d = Math.hypot(b.x - P.x, b.z - P.z); return d > 12 && d < 60 && pField[b.r * COLS + b.c] < 1e8; });
        if (opts.length) { const b = opts[Math.floor(Math.random() * opts.length)]; const t = Math.random(); const e = spawn(t < .4 ? 'mouse' : t < .65 ? 'scout' : t < .8 ? 'gunner' : 'rat', b.x + rnd(-.5, .5), b.z + rnd(-.5, .5)); becomeAlert(e); }
      }
    }
  }

  // path field toward the player
  if ((pFieldT -= dt) <= 0) { pFieldT = .25; const ls = phase === 'fuse' || STEALTH.seen.t < 0 ? P : STEALTH.seen; pField = field(clamp(rowOf(ls.z), 0, ROWS - 1), clamp(colOf(ls.x), 0, COLS - 1)); if (phase === 'fuse') setTarget(oTarget); }

  // mice
  const pr = rowOf(P.z), pc = colOf(P.x);
  for (let i = mice.length - 1; i >= 0; i--) {
    const e = mice[i];
    if (e.dying) {
      deathPose(e, dt);
      if (e.dt >= DEATH) { scene.remove(e.g); mice.splice(i, 1); }
      continue;
    }
    const dx = P.x - e.x, dz = P.z - e.z, dist = Math.hypot(dx, dz) || .001;
    e.g.visible = dist < 46; // the fog hides them anyway; skipping far ones keeps phones fast
    if (e.mode === 'alert') e.yaw = e.g.rotation.y;
    STEALTH.sense(e, dt, dist, dx, dz); e.see = e.vis > 0 && dist < 40; // sight and hearing (engine/stealth.js)
    if (e.alertIn >= 0 && (e.alertIn -= dt) <= 0) becomeAlert(e);
    if (e.hitT > 0) { e.hitT -= dt; e.body.scale.setScalar(1 + e.hitT * 1.5); } else e.body.scale.setScalar(1);
    if (e.mark.visible || e.mode !== 'sentry') e.mark.position.y = markY(e);
    STEALTH.showMark(e, dist);
    if (e.mode !== 'alert') { // asleep, on guard, or going to look
      const sp = STEALTH.behave(e, dt);
      e.g.rotation.y = e.yaw; e.g.position.set(e.x, e.fy, e.z);
      if (e.mode === 'sleep') { e.ph += dt; e.body.scale.y = 1 + Math.sin(e.ph * 2) * .05; }
      else { e.ph += dt * (sp ? sp * 2.4 : 1); e.body.position.y = sp ? Math.abs(Math.sin(e.ph)) * .14 : 0; e.body.rotation.z = sp ? Math.sin(e.ph) * .12 : 0; e.body.position.z = 0; }
      continue;
    }
    // alert: chase
    const T_ = e.T; let ux = dx / dist, uz = dz / dist, sp = T_.spd, mx = ux, mz = uz, go = true;
    if (!e.see || dist > 30) {
      const step = pField && downhill(pField, rowOf(e.z), colOf(e.x));
      if (step) { const ax = tx(step[1]) - e.x, az = tz(step[0]) - e.z, al = Math.hypot(ax, az) || 1; mx = ax / al; mz = az / al; }
      else if (!e.see) go = false;
    } else if (T_.shooter || e.type === 'rat' && !e.T.brute) {
      if (dist < 10) { mx = -ux; mz = -uz; } else if (dist < 20) { mx = -uz * (e.ph % 6 > 3 ? 1 : -1); mz = ux * (e.ph % 6 > 3 ? 1 : -1); sp *= .6; } else sp *= .8;
    }
    if (e.sideT > 0) { e.sideT -= dt; mx += -mz * e.side * 1.2; mz += mx * e.side * 1.2; const l = Math.hypot(mx, mz) || 1; mx /= l; mz /= l; }
    for (const o of mice) { if (o === e || o.dying || o.mode === 'sleep') continue; const ox = e.x - o.x, oz = e.z - o.z, d = Math.hypot(ox, oz), rr = e.r + o.r; if (d < rr && d > .001) { mx += ox / d * (rr - d) * 1.5; mz += oz / d * (rr - d) * 1.5; } }
    if (e.aim > 0) go = false;
    if (e.kb) { e.x += e.kb.x * dt; e.z += e.kb.z * dt; if ((e.kb.t -= dt) <= 0) e.kb = null; }
    if (e.type === 'warden') { const w = wardenBrain(e, dt, dist, ux, uz); if (w) { mx = w.mx; mz = w.mz; sp = w.sp; go = w.go; } }
    const px = e.x, pz = e.z, meleeRange = e.r + P.r + .35;
    if (go && !(dist < meleeRange && !T_.shooter && !e.dash)) { e.x += mx * sp * dt; e.z += mz * sp * dt; }
    if (e.type === 'warden' && !inChamber(e.x, e.z)) { e.x = px; e.z = pz; } // it never leaves the cache
    if (e.lunge > 0) e.lunge -= dt;
    pushOut(e, e.r, e.fy);
    const moved = Math.hypot(e.x - px, e.z - pz);
    if (go && moved < sp * dt * .3 && dist > meleeRange + .5) { if ((e.stuck += dt) > .35) { e.side = Math.random() < .5 ? -1 : 1; e.sideT = .8; e.stuck = 0; } } else e.stuck = 0;
    e.fy = fh(e.x, e.z); e.g.position.set(e.x, e.fy, e.z);
    const want = e.see ? Math.atan2(dx, dz) : Math.atan2(mx, mz); let dr = want - e.g.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); e.g.rotation.y += dr * Math.min(1, dt * 10);
    e.ph += dt * sp * 2.4;
    e.body.position.y = Math.abs(Math.sin(e.ph)) * .14; e.body.rotation.z = Math.sin(e.ph) * .12;
    e.body.position.z = e.lunge > 0 ? Math.sin(e.lunge / .3 * Math.PI) * .5 : 0;
    e.atk -= dt;
    if (dist < meleeRange + .2 && P.y - e.fy < T_.s * 1.4 && e.atk <= 0 && !T_.shooter) {
      if (e.dash > 0) { e.atk = 1; e.dash = 0; P.shake = .5; hurtPlayer(24, 'mice', 'warden charge'); }
      else { e.atk = e.type === 'warden' ? (e.mad ? .9 : 1.2) : T_.bite || .95; e.lunge = .3; hurtPlayer(T_.dmg, 'mice', e.type + ' bite'); }
    }
    if (T_.shooter) shooterTick(e, dt, () => e.see && dist < T_.shot.range, ee => shooterShot(ee)); // the carbine (engine/foes.js)
    else if (T_.ranged) {
      if (e.aim > 0) { // rats take aim (a red glint at the muzzle) before they fire
        e.aim -= dt; e.bits.glint.visible = (e.aim * 14 | 0) % 2 === 0;
        if (e.aim <= 0) { e.bits.glint.visible = false; if (e.see) ratShot(e); e.shoot = rnd(1.6, 2.6); }
      } else {
        e.shoot -= dt;
        if (e.shoot <= 0) {
          if (e.see && dist < 48) {
            if (e.type === 'warden') { if (dist > 5 && !e.wind && !e.dash) { [-.3, -.15, 0, .15, .3].forEach(s => throwAt(e, s, true)); e.shoot = e.mad ? 1.5 : 2.2; } else e.shoot = .4; }
            else if (e.type === 'rat') { e.aim = .6; if (dist < 35) sfx.cock(); }
            else { throwAt(e); sfx.nut(); e.shoot = rnd(2.2, 3.4); }
          } else e.shoot = .4;
        }
      }
    }
  }

  // projectiles
  for (let i = shots.length - 1; i >= 0; i--) {
    const s = shots[i]; const ox = s.m.position.x, oy = s.m.position.y, oz = s.m.position.z; s.m.position.addScaledVector(s.v, dt); if (!s.bullet) { s.m.rotation.x += dt * 8; s.m.rotation.y += dt * 5; } s.life -= dt;
    const p = s.m.position; const pf = fh(p.x, p.z); let dead = s.life <= 0 || p.y < pf || p.y > pf + clrAt(p.x, p.z) || isWall(rowOf(p.z), colOf(p.x));
    if (!dead && segDist(ox, oy, oz, p.x, p.y, p.z, P.x, P.y + .9, P.z) < s.r + .55) { hurtPlayer(s.dmg, 'mice', s.bullet ? 'rat bullet' : s.r > .4 ? 'sugar lump' : 'nut'); dead = true; }
    if (!dead) for (const o of obs) if (o.base > 0 && p.y > o.y0 && p.x > o.x0 && p.x < o.x1 && p.z > o.z0 && p.z < o.z1 && p.y < o.h) { dead = true; break; }
    if (dead) { burst(p.clone(), s.r > .4 ? 0xffffff : 0x7a4a22, 6, 3, .8); scene.remove(s.m); shots.splice(i, 1); }
  }
  // compass: point along the path to the objective
  if (oField && oTarget) {
    let ax = oTarget.x, az = oTarget.z;
    const direct = Math.hypot(ax - P.x, az - P.z) < 22 && los(P.x, 1.5, P.z, ax, 1.5, az);
    if (!direct) { let r = clamp(pr, 0, ROWS - 1), c = clamp(pc, 0, COLS - 1); for (let k = 0; k < 3; k++) { const s = downhill(oField, r, c, true); if (!s) break; [r, c] = s; } ax = tx(c); az = tz(r); }
    const ang = Math.atan2(ax - P.x, az - P.z), rel = ang - (P.yaw + Math.PI);
    $('arrow').style.transform = `rotate(${-rel}rad)`;
    beacon.visible = true; beacon.position.set(oTarget.x, fh(oTarget.x, oTarget.z), oTarget.z);
  } else beacon.visible = false;
  if ((miniT -= dt) <= 0) { miniT = .15; drawMini(); }
};
LEVEL.always = dt => {
  const tt = performance.now() / 1000, alarm = phase === 'fuse' || phase === 'out';
  lanterns.forEach(L => { L.l.intensity = alarm ? 1 + Math.max(0, Math.sin(tt * 4 + L.ph)) * 1.6 : L.base + Math.sin(tt * 9 + L.ph) * .12 + Math.sin(tt * 5.3 + L.ph) * .1; if (alarm) L.l.color.setHex(0xff4a30); });
  beaconGem.rotation.y = tt * 1.5; beaconGem.position.y = 4.2 + Math.sin(tt * 2.5) * .35;
  popModel.rotation.y = tt * 1.2; popModel.position.y = 1.6 + Math.sin(tt * 2) * .15;
  charges.forEach(c => { if (c.ring.visible) c.ring.material.opacity = .45 + Math.sin(tt * 4) * .3; });
  crackGlow.material.opacity = .45 + Math.sin(tt * 1.7) * .1;
  for (const h of billboards) h.quaternion.copy(camera.quaternion);
  const dp = dustGeo.attributes.position.array;
  for (let i = 0; i < DUSTN; i++) {
    dp[i * 3] += Math.sin(tt * .3 + i) * dt * .15; dp[i * 3 + 1] += Math.cos(tt * .2 + i * 1.3) * dt * .08;
    const rx = dp[i * 3] - camera.position.x, rz = dp[i * 3 + 2] - camera.position.z;
    if (rx > 12) dp[i * 3] -= 24; else if (rx < -12) dp[i * 3] += 24;
    if (rz > 12) dp[i * 3 + 2] -= 24; else if (rz < -12) dp[i * 3 + 2] += 24;
    const ry = dp[i * 3 + 1] - camera.position.y; if (ry > 6) dp[i * 3 + 1] -= 12; else if (ry < -6) dp[i * 3 + 1] += 12;
  }
  dustGeo.attributes.position.needsUpdate = true;
  carryL.position.copy(camera.position);
};
const billboards = []; scene.traverse(o => { if (o.userData.bill) billboards.push(o); });
