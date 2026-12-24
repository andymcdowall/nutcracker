/* engine/collide.js: ray and shape tests, plus a ready-made world for a room full of boxes.
   Each mission gives the engine its world as LEVEL.world = {
     hit(o, dir, maxT)        distance along a ray to the first wall or prop (bullets, sight lines)
     collide(e, r, feetY)     push a body of radius r out of walls and props
     ground(x, z, feetY, r)   floor height under a body: a number, or { h, s } (s: the solid stood on)
     ceil(x, z, headY, r)     optional: lowest ceiling above
     carry(e, dt)             optional: move a body riding a moving platform
     land(e, drop)            optional: called when the player lands after falling `drop` units
     snap                     optional: step-down distance, to walk down slopes without falling
   } */
const worldHit = (o, d, maxT = 300) => LEVEL.world && LEVEL.world.hit ? LEVEL.world.hit(o, d, maxT) : maxT;
const worldGround = (x, z, feet = 0, r = 0) => { if (!LEVEL.world || !LEVEL.world.ground) return 0; const g = LEVEL.world.ground(x, z, feet, r); return typeof g === 'number' ? g : g.h; };

// ray against a box {x0,x1,z0,z1} spanning y0 (default 0) to y1 (or h); returns the distance or -1
function rayBox(o, d, b, maxT) {
  let t0 = 0, t1 = maxT;
  const mins = [b.x0, b.y0 || 0, b.z0], maxs = [b.x1, b.y1 !== undefined ? b.y1 : b.h, b.z1], oo = [o.x, o.y, o.z], dd = [d.x, d.y, d.z];
  for (let i = 0; i < 3; i++) {
    if (Math.abs(dd[i]) < 1e-8) { if (oo[i] < mins[i] || oo[i] > maxs[i]) return -1; continue; }
    let a = (mins[i] - oo[i]) / dd[i], c = (maxs[i] - oo[i]) / dd[i]; if (a > c) [a, c] = [c, a];
    t0 = Math.max(t0, a); t1 = Math.min(t1, c); if (t0 > t1) return -1;
  }
  return t0;
}
function raySphere(o, d, c, r) {
  const ox = o.x - c.x, oy = o.y - c.y, oz = o.z - c.z;
  const b = ox * d.x + oy * d.y + oz * d.z, cc = ox * ox + oy * oy + oz * oz - r * r, disc = b * b - cc;
  if (disc < 0) return -1; const t = -b - Math.sqrt(disc); return t > 0 ? t : (cc < 0 ? 0 : -1);
}
// ray against an upright cylinder: rayCyl(o, d, { x, z, r, y0, y1 }, maxT) or rayCyl(o, d, x, z, r, y0, y1, maxT)
function rayCyl(o, d, s, a1, a2, a3, a4, a5) {
  let maxT = a1;
  if (typeof s !== 'object') { s = { x: s, z: a1, r: a2, y0: a3, y1: a4 }; maxT = a5; }
  const ox = o.x - s.x, oz = o.z - s.z, a = d.x * d.x + d.z * d.z;
  let best = -1;
  const inY = t => { const y = o.y + d.y * t; return y >= s.y0 && y <= s.y1; };
  if (a > 1e-9) {
    const b = 2 * (ox * d.x + oz * d.z), c = ox * ox + oz * oz - s.r * s.r, disc = b * b - 4 * a * c;
    if (c < 0 && o.y >= s.y0 && o.y <= s.y1) return 0;
    if (disc >= 0) { const t = (-b - Math.sqrt(disc)) / (2 * a); if (t >= 0 && t < maxT && inY(t)) best = t; }
  }
  if (Math.abs(d.y) > 1e-9) for (const yy of [s.y0, s.y1]) {
    const t = (yy - o.y) / d.y; if (t < 0 || t >= maxT || (best >= 0 && t >= best)) continue;
    const x = ox + d.x * t, z = oz + d.z * t; if (x * x + z * z <= s.r * s.r) best = t;
  }
  return best;
}
// distance from a point to a segment, so fast shots can't skip past you
function segDist(ax, ay, az, bx, by, bz, px, py, pz) {
  const dx = bx - ax, dy = by - ay, dz = bz - az, l2 = dx * dx + dy * dy + dz * dz;
  const t = l2 ? clamp(((px - ax) * dx + (py - ay) * dy + (pz - az) * dz) / l2, 0, 1) : 0;
  return Math.hypot(ax + dx * t - px, ay + dy * t - py, az + dz * t - pz);
}
// can a see b? (nothing in the world between them)
const _losV = new THREE.Vector3(), _losO = new THREE.Vector3();
function los(ax, ay, az, bx, by, bz, slack = .2) {
  _losV.set(bx - ax, by - ay, bz - az); const L = _losV.length(); if (L < .01) return true; _losV.divideScalar(L);
  _losO.set(ax, ay, az); return worldHit(_losO, _losV, L) >= L - slack;
}
// push a body out of one box (x0..x1, z0..z1); true if it touched
function pushBox(e, r, x0, x1, z0, z1) {
  const cx = clamp(e.x, x0, x1), cz = clamp(e.z, z0, z1);
  const dx = e.x - cx, dz = e.z - cz, d2 = dx * dx + dz * dz;
  if (d2 >= r * r) return false;
  if (d2 > 1e-6) { const d = Math.sqrt(d2); e.x = cx + dx / d * r; e.z = cz + dz / d * r; }
  else { const l = e.x - x0, rr = x1 - e.x, t = e.z - z0, b = z1 - e.z, m = Math.min(l, rr, t, b);
    if (m === l) e.x = x0 - r; else if (m === rr) e.x = x1 + r; else if (m === t) e.z = z0 - r; else e.z = z1 + r; }
  return true;
}

/* a room (a square of half-width `half`, walls `wallH` high) full of boxes you can hop onto: obs = [{ x0, x1, z0, z1, h }] */
function boxRoom(half, wallH, obs) {
  return {
    obs,
    add(x, z, w, d, h, extra) { const o = Object.assign({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, h }, extra || {}); obs.push(o); return o; },
    collide(e, r, feet) {
      let hit = false;
      for (const o of obs) { if (feet >= o.h - .4 || o.off) continue; if (pushBox(e, r, o.x0, o.x1, o.z0, o.z1)) hit = true; }
      const lim = half - 1 - r; e.x = clamp(e.x, -lim, lim); e.z = clamp(e.z, -lim, lim);
      return hit;
    },
    ground(x, z, feet, r) {
      let g = 0;
      for (const o of obs) if (!o.off && x > o.x0 - r * .6 && x < o.x1 + r * .6 && z > o.z0 - r * .6 && z < o.z1 + r * .6 && feet >= o.h - .4) g = Math.max(g, o.h);
      return g;
    },
    hit(o, d, maxT = 300) {
      let t = maxT;
      if (d.x) t = Math.min(t, ((d.x > 0 ? half : -half) - o.x) / d.x);
      if (d.z) t = Math.min(t, ((d.z > 0 ? half : -half) - o.z) / d.z);
      if (d.y < 0) t = Math.min(t, -o.y / d.y); else if (d.y > 0) t = Math.min(t, (wallH - o.y) / d.y);
      for (const b of obs) { if (b.off || b.noShot) continue; const tt = rayBox(o, d, b, t); if (tt >= 0 && tt < t) t = tt; }
      return t;
    }
  };
}
