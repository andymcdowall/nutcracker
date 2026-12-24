/* engine/foes.js: what every mission's mice and rats share: being hit, knocked back, and shooting at you.
   Each mission keeps its own enemy models and brains (the waves, the stealth, the army); these are the shared parts.
   foeTargets(list, { cy, rk, skip, feet, hit }) turns an enemy list into LEVEL.targets() entries:
     centre height cy × size (default .8), hit radius rk × size (default .9); hit defaults to the mission's damage(e, n, at, info).
   knock(e, info, k) pushes an enemy back from a hit.   foeShot(from, vel, opts) fires a projectile that can hurt you. */
function foeTargets(list, o = {}) {
  const cy = o.cy !== undefined ? o.cy : .8, rk = o.rk !== undefined ? o.rk : .9, out = [];
  for (const e of list) {
    if (e.dying || e.dead || (o.skip && o.skip(e))) continue;
    const s = e.T && e.T.s ? e.T.s : 1, fy = o.feet ? o.feet(e) : (e.y !== undefined ? e.y : e.fy || 0);
    out.push({ x: e.x, y: fy + (typeof cy === 'function' ? cy(e) : cy * s), z: e.z, r: typeof rk === 'function' ? rk(e) : rk * s, feet: fy, e,
      hit: (n, at, info) => (o.hit || damage)(e, n, at, info) });
  }
  return out;
}
function knock(e, info, k = 1, t) {
  if (!info || !info.push || e.dying) return;
  const s = e.T && e.T.s ? e.T.s : 1;
  e.kb = { x: info.dir.x * info.push * k / s, z: info.dir.z * info.push * k / s, t: t || (info.kind === 'melee' ? .25 : .2) };
}

/* projectiles aimed at you: nuts, cheese, bullets, arrows */
const foeShots = [];
const _fs = new THREE.Vector3();
function foeShot(from, vel, o = {}) {
  const m = o.mesh || mesh(new THREE.IcosahedronGeometry(o.r || .28, 0), M(o.color || 0x7a4a22), 0, 0, 0);
  m.position.copy(from); if (!m.parent) scene.add(m);
  const s = { m, v: vel.clone(), life: o.life || 5, dmg: o.dmg || 7, r: o.r || .3, grav: o.grav || 0, why: o.why || 'hp', spin: o.spin !== false, color: o.burst || o.color || 0x7a4a22, onHit: o.onHit, face: o.face };
  foeShots.push(s); return s;
}
function clearFoeShots() { foeShots.forEach(s => scene.remove(s.m)); foeShots.length = 0; }
NUT.on('update', dt => {
  for (let i = foeShots.length - 1; i >= 0; i--) {
    const s = foeShots[i], p = s.m.position;
    _fs.copy(p); s.v.y -= s.grav * dt; p.addScaledVector(s.v, dt); s.life -= dt;
    if (s.spin) { s.m.rotation.x += dt * 8; s.m.rotation.y += dt * 5; } else if (s.face) s.m.lookAt(p.clone().add(s.v));
    let dead = s.life <= 0;
    if (!dead && segDist(_fs.x, _fs.y, _fs.z, p.x, p.y, p.z, P.x, P.y + .9, P.z) < s.r + .55) { if (s.onHit) s.onHit(s); else hurtPlayer(s.dmg, s.why); dead = true; }
    if (!dead) { const L = _fs.distanceTo(p); if (L > 0) { const d = p.clone().sub(_fs).divideScalar(L); if (worldHit(_fs, d, L) < L) dead = true; } }
    if (dead) { burst(p.clone(), s.color, 6, 3, .8); scene.remove(s.m); foeShots.splice(i, 1); }
  }
});
NUT.on('reset', clearFoeShots);

/* the shooter's carbine (numbers in tuning/foes.js, T.shot). Call shooterTick(e, dt, ready, fire) every frame for a shooter:
   ready() says whether it can see its target now; fire(e) fires one bullet (shooterShot for the player, or the mission's own).
   It shows the red glint for shot.aim seconds, then fires a burst of shot.burst, then waits shot.every. Never reloads. */
function shooterTick(e, dt, ready, fire) {
  const S = e.T.shot, gl = e.bits && e.bits.glint;
  if (e.burstN > 0) { if ((e.burstT -= dt) <= 0) { e.burstN--; e.burstT = S.gap; fire(e); } return; }
  if (e.aimT > 0) {
    e.aimT -= dt; if (gl) gl.visible = (e.aimT * 14 | 0) % 2 === 0;
    if (e.aimT <= 0) { if (gl) gl.visible = false; if (ready()) { fire(e); e.burstN = S.burst - 1; e.burstT = S.gap; } e.shootT = S.every * rnd(.85, 1.15); }
    return;
  }
  if (e.shootT === undefined) e.shootT = rnd(.6, S.every);
  if ((e.shootT -= dt) <= 0) { if (ready()) { e.aimT = S.aim; if (typeof sfx !== 'undefined' && sfx.cock) sfx.cock(); } else e.shootT = .4; }
}
function shooterStop(e) { e.aimT = 0; e.burstN = 0; if (e.bits && e.bits.glint) e.bits.glint.visible = false; }
/* where the carbine's muzzle is now, in the world */
function muzzleOf(e) { e.g.updateMatrixWorld(true); return e.bits.muzzle.localToWorld(new THREE.Vector3(0, .03, MUZZLE_Z)); }
const _bulletGeo = new THREE.CylinderGeometry(.05, .05, .4, 5).rotateX(Math.PI / 2), _bulletMat = new THREE.MeshBasicMaterial({ color: 0xffd27a });
function shooterShot(e, to, o = {}) {
  const S = e.T.shot, from = o.from || muzzleOf(e), d = (to || new THREE.Vector3(P.x, P.y + 1.1, P.z)).clone().sub(from).normalize();
  d.x += rnd(-S.spread, S.spread); d.y += rnd(-S.spread, S.spread) * .6; d.z += rnd(-S.spread, S.spread); d.normalize();
  const m = new THREE.Mesh(_bulletGeo, _bulletMat); m.add(glowSprite(0xff6030, .7, .8));
  const s = foeShot(from, d.multiplyScalar(S.speed), Object.assign({ mesh: m, life: S.range / S.speed + .3, dmg: S.dmg, r: .25, why: 'hp', spin: false, face: true, burst: 0xffc060 }, o.shot || {}));
  burst(from, 0xffc060, 5, 3, .7, .5); if (typeof sfx !== 'undefined' && sfx.ratShot) sfx.ratShot(typeof panOf === 'function' ? panOf(from.x, from.z) : 0);
  return s;
}
