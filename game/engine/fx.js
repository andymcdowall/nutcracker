/* engine/fx.js: sparks, tracers, flying corks and mints, the muzzle light. Shared by guns, enemies and blasts.
   burst(pos, colour, count, speed, size, life, gravity)   tracer(from, to, colour)   flyBit(kind, from, to, dir, hit) */
const flashL = new THREE.PointLight(0xffc070, 0, 16, 2); scene.add(flashL);
const parts = [], partGeo = new THREE.BoxGeometry(.14, .14, .14);
function burst(p, color, n = 10, sp = 5, size = 1, life = 1, grav = 14) {
  const fl = worldGround(p.x, p.z, p.y + .2, 0) + .05;
  for (let i = 0; i < n; i++) {
    let q = parts.find(q => !q.m.visible);
    if (!q) { if (parts.length > 260) break; q = { m: mesh(partGeo, new THREE.MeshBasicMaterial({ color })) }; parts.push(q); }
    q.m.material.color.setHex(color); q.m.visible = true; q.m.position.copy(p); q.m.scale.setScalar(size * rnd(.6, 1.4));
    q.v = new THREE.Vector3(rnd(-1, 1), rnd(.2, 1.4), rnd(-1, 1)).multiplyScalar(sp); q.life = rnd(.35, .8) * life; q.g = grav; q.floor = Math.min(fl, p.y);
  }
}
const tracers = [];
function tracer(a, b, col = 0xffe0a0) {
  let t = tracers.find(t => !t.l.visible);
  if (!t) { if (tracers.length > 60) return; const g = new THREE.BufferGeometry().setFromPoints([a, b]); t = { l: new THREE.Line(g, new THREE.LineBasicMaterial({ color: col, transparent: true, fog: false })) }; t.l.frustumCulled = false; scene.add(t.l); tracers.push(t); }
  const pos = t.l.geometry.attributes.position; pos.setXYZ(0, a.x, a.y, a.z); pos.setXYZ(1, b.x, b.y, b.z); pos.needsUpdate = true;
  t.l.material.color.setHex(col); t.l.visible = true; t.life = .07; t.l.material.opacity = 1;
}
/* corks from the shotgun and mints from the repeater fly to where they hit, then drop */
const BITS = {
  cork: { geo: new THREE.CylinderGeometry(.07, .06, .14, 7), mat: new THREE.MeshStandardMaterial({ color: 0xc08a50, roughness: .9, flatShading: true }), speed: 75, tumble: true },
  mint: { geo: new THREE.CylinderGeometry(.08, .08, .035, 12), mat: null, speed: 95, tumble: false }
};
BITS.mint.mat = new THREE.MeshStandardMaterial({ map: mintTex, roughness: .4 });
const bits = [];
function flyBit(kind, from, to, dir, hit) {
  const K = BITS[kind];
  let b = bits.find(b => !b.m.visible && b.kind === kind);
  if (!b) { if (bits.length > 140) return; b = { kind, m: mesh(K.geo, K.mat) }; b.m.frustumCulled = false; bits.push(b); }
  b.m.visible = true; b.m.position.copy(from); b.to = to.clone(); b.dir = dir.clone(); b.v = dir.clone().multiplyScalar(K.speed);
  b.left = from.distanceTo(to); b.hit = hit; b.drop = 0; b.life = 2; b.m.rotation.set(rnd(0, 3), rnd(0, 3), 0); b.K = K;
}
let flashT = 0;
function muzzleLight(i = 2.5, t = .05) { flashL.intensity = i; flashL.position.copy(camera.position); flashT = t; }
NUT.on('frame', dt => {
  for (const q of parts) if (q.m.visible) { q.life -= dt; q.v.y -= q.g * dt; q.m.position.addScaledVector(q.v, dt); if (q.m.position.y < q.floor) { q.m.position.y = q.floor; q.v.multiplyScalar(.5); } if (q.life <= 0) q.m.visible = false; }
  for (const t of tracers) if (t.l.visible) { t.life -= dt; t.l.material.opacity = Math.max(0, t.life / .07); if (t.life <= 0) t.l.visible = false; }
  for (const b of bits) if (b.m.visible) {
    b.life -= dt;
    if (b.left > 0) { const s = b.K.speed * dt; b.m.position.addScaledVector(b.dir, Math.min(s, b.left)); b.left -= s; if (b.K.tumble) { b.m.rotation.x += dt * 20; b.m.rotation.z += dt * 13; } else b.m.lookAt(b.m.position.clone().add(b.dir)); if (b.left <= 0) { b.v.set(rnd(-1.5, 1.5), b.hit ? 2 : 3, rnd(-1.5, 1.5)); b.fl = worldGround(b.to.x, b.to.z, b.to.y + .2, 0) + .05; } }
    else { b.v.y -= 16 * dt; b.m.position.addScaledVector(b.v, dt); b.m.rotation.x += dt * 9; if (b.m.position.y < b.fl) { b.m.position.y = b.fl; b.v.set(0, 0, 0); } }
    if (b.life <= 0) b.m.visible = false;
  }
  if (flashT > 0 && (flashT -= dt) <= 0) flashL.intensity = 0;
});
