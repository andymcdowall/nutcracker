/* engine/solids.js (optional module: a mission page asks for it with data-engine="solids"):
   a world built from boxes and upright cylinders you can stand on, climb and ride (the clock, the Christmas party).
   box(x0,x1,y0,y1,z0,z1, extra) cyl(x,z,r,y0,y1, extra) boxMesh(solid, mat) moveBox(solid, x, y, z) (riders are carried by s.dx/dy/dz)
   pushOut(e, r, feet, h) groundAt(x, z, feet, r) -> { h, s } ceilAt(x, z, head, r) sceneHit(o, d, maxT) inSolid(p)
   solidWorld(carry) gives LEVEL.world from these. STEP is how high a step you walk up without jumping; PH the body's height. */
const STEP = .45, PH = 1.8;
const solids = [];
function box(x0, x1, y0, y1, z0, z1, o = {}) { const s = Object.assign({ t: 'b', x0, x1, y0, y1, z0, z1, dx: 0, dy: 0, dz: 0 }, o); solids.push(s); return s; }
function cyl(x, z, r, y0, y1, o = {}) { const s = Object.assign({ t: 'c', x, z, r, y0, y1, dx: 0, dy: 0, dz: 0 }, o); solids.push(s); return s; }
const boxMesh = (s, mat) => mesh(new THREE.BoxGeometry(s.x1 - s.x0, s.y1 - s.y0, s.z1 - s.z0), mat, (s.x0 + s.x1) / 2, (s.y0 + s.y1) / 2, (s.z0 + s.z1) / 2);
// move a box solid (and its mesh) so riders on it are carried along
function moveBox(s, x, y, z) {
  const cx = (s.x0 + s.x1) / 2, cy = (s.y0 + s.y1) / 2, cz = (s.z0 + s.z1) / 2, hx = (s.x1 - s.x0) / 2, hy = (s.y1 - s.y0) / 2, hz = (s.z1 - s.z0) / 2;
  s.dx += x - cx; s.dy += y - cy; s.dz += z - cz;
  s.x0 = x - hx; s.x1 = x + hx; s.y0 = y - hy; s.y1 = y + hy; s.z0 = z - hz; s.z1 = z + hz;
  if (s.m) s.m.position.set(x, y, z);
}
const overXZ = (s, x, z, r) => s.t === 'b' ? x > s.x0 - r && x < s.x1 + r && z > s.z0 - r && z < s.z1 + r : Math.hypot(x - s.x, z - s.z) < s.r + r;
function pushOut(e, r, feet, h = PH) {
  let hit = false;
  for (const s of solids) {
    if (s.y1 <= feet + STEP || s.y0 >= feet + h) continue;
    if (s.t === 'b') { if (pushBox(e, r, s.x0, s.x1, s.z0, s.z1)) hit = true; }
    else { const dx = e.x - s.x, dz = e.z - s.z, d = Math.hypot(dx, dz), m = s.r + r; if (d < m) { if (d > 1e-4) { e.x = s.x + dx / d * m; e.z = s.z + dz / d * m; } else e.x = s.x + m; hit = true; } }
  }
  return hit;
}
const GI = { h: 0, s: null };
function groundAt(x, z, feet, r) { // the highest surface at most a step above the feet
  let g = -60, gs = null; const rr = r * .6;
  for (const s of solids) { if (s.y1 > feet + STEP || s.y1 <= g || !overXZ(s, x, z, rr)) continue; g = s.y1; gs = s; }
  GI.h = g; GI.s = gs; return GI;
}
function ceilAt(x, z, head, r) { let c = 1e9; for (const s of solids) if (s.y0 >= head - .05 && s.y0 < c && overXZ(s, x, z, r * .6)) c = s.y0; return c; }
function sceneHit(o, d, maxT = 200) {
  let t = maxT;
  for (const s of solids) { const tt = s.t === 'b' ? rayBox(o, d, s, t) : rayCyl(o, d, s, t); if (tt >= 0 && tt < t) t = tt; }
  return t;
}
function inSolid(p) {
  for (const s of solids) {
    if (p.y < s.y0 || p.y > s.y1) continue;
    if (s.t === 'b' ? p.x > s.x0 && p.x < s.x1 && p.z > s.z0 && p.z < s.z1 : Math.hypot(p.x - s.x, p.z - s.z) < s.r) return true;
  }
  return false;
}
function solidWorld(carry, land) {
  return { collide: (e, r, feet) => pushOut(e, r, feet), ground: (x, z, feet, r) => groundAt(x, z, feet, r), ceil: ceilAt, hit: sceneHit, carry, land };
}
