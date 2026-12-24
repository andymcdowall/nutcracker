/* Mission 1, Midnight Parlor: the room, the mice and the five waves. Runs on the shared engine (engine/*.js);
   settings, text and enemy numbers are in data.js. */
const HALF = 80, WALLH = 70;
/* ---------- lights ---------- */
scene.add(new THREE.HemisphereLight(0x8fa6ff, 0x3a2414, .75));
const moon = new THREE.DirectionalLight(0xbcd0ff, .65); moon.position.set(80, 70, 10); scene.add(moon);
const fireL = new THREE.PointLight(0xff7a2a, 2.4, 110, 1.4); fireL.position.set(0, 7, -70); scene.add(fireL);
const treeL = new THREE.PointLight(0xffd27a, 1.8, 95, 1.4); treeL.position.set(-46, 14, -46); scene.add(treeL);

/* ---------- room: the parlor, shared with the finale (levels/shared/parlor-room.js) ---------- */
const ROOM = parlorRoom(), obs = ROOM.obs, spawnPts = ROOM.spawnPts;
LEVEL.world = boxRoom(HALF, WALLH, obs);
const sceneHit = LEVEL.world.hit, pushOut = (e, r, feet) => LEVEL.world.collide(e, r, feet);
LEVEL.kit.spots = (() => { let s = null; return () => s || (s = (() => { const out = []; for (let x = -26; x <= 26; x += 6.5) for (let z = -18; z <= 30; z += 6.5) if (!obs.some(o => x > o.x0 - 1 && x < o.x1 + 1 && z > o.z0 - 1 && z < o.z1 + 1)) out.push({ x, y: 0, z }); return out; })()); })();
Object.assign(sfx, { drum() { [0, .12, .24, .48].forEach(d => noise(.1, .35, 1200, d)); }, roar() { tone(90, .9, 'sawtooth', .22, 55); tone(130, .9, 'square', .08, 70); } });

/* ---------- mice ---------- */
const TYPES = LEVEL.types;
const furMats = {}, pinkM = M(0xe99aac), eyeM = B(0xff2230), steelM = M(0xc8ccd6, { metalness: .7, roughness: .3 }), goldM = M(0xe8b84a, { metalness: .6, roughness: .35 }), capeM = M(0x5a1a7a), shakoM = M(0x1d2a5a);
const G = {
  body: new THREE.IcosahedronGeometry(.6, 0), head: new THREE.ConeGeometry(.38, .85, 6), ear: new THREE.CylinderGeometry(.26, .26, .06, 8),
  eye: new THREE.SphereGeometry(.065, 5, 4), nose: new THREE.SphereGeometry(.09, 5, 4), tail: new THREE.CylinderGeometry(.025, .05, 1.3, 4),
  foot: new THREE.SphereGeometry(.12, 5, 4), sword: new THREE.BoxGeometry(.04, .05, .7), crown: new THREE.CylinderGeometry(.24, .2, .22, 6, 1, true)
};
G.head.rotateX(Math.PI / 2);
function mouseHead(g, x, y, z, fur, crown) {
  const h = new THREE.Group(); h.position.set(x, y, z); g.add(h);
  mesh(G.head, fur, 0, 0, .3, h); mesh(G.nose, pinkM, 0, 0, .74, h);
  [-1, 1].forEach(s => { const e = mesh(G.ear, fur, s * .24, .3, .05, h); e.rotation.x = Math.PI / 2; const ei = mesh(G.ear, pinkM, s * .24, .3, .09, h); ei.rotation.x = Math.PI / 2; ei.scale.set(.65, 1, .65); mesh(G.eye, eyeM, s * .14, .11, .38, h); });
  if (crown) { const c = mesh(G.crown, goldM, 0, .32, .05, h); c.material = goldM; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; mesh(new THREE.ConeGeometry(.05, .14, 4), goldM, Math.cos(a) * .22, .49, .05 + Math.sin(a) * .22, h); } }
  return h;
}
function buildMouse(type) {
  if (isShared(TYPES[type])) { const R = buildShared(TYPES[type]); return { g: R.g, body: R.body, bits: R.bits }; } // engine/bodies.js
  if (type === 'king') { // the Mouse King: the Rat King's model (engine/king.js) with one crowned head
    const K = kingModel({ heads: 1, scale: .22, fur: TYPES.king.col, cape: 0x5a1a7a });
    K.g.scale.setScalar(TYPES.king.s); return { g: K.g, body: K.body, K };
  }
  const T = TYPES[type], fur = furMats[type] || (furMats[type] = M(T.col));
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const b = mesh(G.body, fur, 0, .62, 0, body); b.scale.set(.85, .8, 1.2);
  const tail = mesh(G.tail, pinkM, 0, .5, -1.15, body); tail.rotation.x = -1.2;
  [[-.3, .3], [.3, .3], [-.3, -.35], [.3, -.35]].forEach(([x, z]) => mesh(G.foot, pinkM, x, .1, z, body));
  {
    mouseHead(body, 0, .95, .62, fur, false);
    if (type === 'gunner') { mesh(new THREE.CylinderGeometry(.2, .22, .34, 6), shakoM, 0, 1.36, .62, body); const m = mesh(G.sword, M(0x5a3418), .38, .78, .55, body); m.scale.set(1.4, 1.4, 1.2); }
    else mesh(G.sword, steelM, .42, .72, .6, body);
  }
  g.scale.setScalar(T.s);
  return { g, body };
}
const mice = [];
function spawn(type, at) {
  const T = TYPES[type]; let sp = at;
  if (!sp) { const cand = spawnPts.slice().sort(() => Math.random() - .5); sp = cand.find(s => Math.hypot(s.x - P.x, s.z - P.z) > 22) || cand[0]; }
  const { g, body, bits, K } = buildMouse(type); scene.add(g);
  const e = { type, T, g, body, bits, K, x: sp.x + rnd(-1, 1), z: sp.z + rnd(-1, 1), hp: T.hp, r: .7 * T.s, atk: .5, shoot: rnd(1.5, 3), summon: 6, dying: 0, side: 0, sideT: 0, stuck: 0, ph: Math.random() * 6, lunge: 0, hitT: 0 };
  g.position.set(e.x, 0, e.z); mice.push(e);
  if (T.boss) { boss = e; updBoss(); }
  return e;
}
function updBoss() { bossBar(boss ? Math.max(0, boss.hp / boss.T.hp) : null); }


LEVEL.targets = () => foeTargets(mice, { feet: () => 0 });

/* ---------- projectiles ---------- */
const nutGeo = new THREE.IcosahedronGeometry(.28, 0), nutM = M(0x7a4a22), cheeseGeo = new THREE.CylinderGeometry(.55, .55, .4, 3), cheeseM = M(0xf2c230);
function throwAt(e, spread = 0, big = false) {
  const from = new THREE.Vector3(e.x, (big ? 3.6 : 1.1) * (big ? 1 : e.T.s), e.z);
  const d = new THREE.Vector3(P.x, P.y + 1, P.z).sub(from).normalize(); d.applyAxisAngle(new THREE.Vector3(0, 1, 0), spread);
  foeShot(from, d.multiplyScalar(big ? 15 : 17), { mesh: new THREE.Mesh(big ? cheeseGeo : nutGeo, big ? cheeseM : nutM), dmg: big ? 12 : 7, r: big ? .6 : .3, burst: big ? 0xf2c230 : 0x7a4a22 });
}

/* ---------- combat ---------- */
let boss = null, wave = 0, queue = [], spawnT = 0, interT = 0;
function damage(e, n, at, info) {
  knock(e, info, .5);
  e.hp -= n; e.hitT = .12; burst(at, 0xf3ead6, 7, 4, .8);
  if (e === boss) updBoss();
  if (e.hp <= 0) kill(e);
}
function kill(e, quiet) {
  if (e.dying) return;
  if (e.T.shooter) shooterStop(e);
  e.dying = .6; if (!quiet) { score += e.T.pts; kills++; sfx.squeak(); }
  burst(new THREE.Vector3(e.x, .6 * e.T.s, e.z), e.T.col, 12, 6, e.T.s);
  if (!quiet && !e.T.boss && Math.random() < LEVEL.plumChance) dropPlum(e.x, e.z);
  if (!quiet && !e.T.boss) KIT.drop(e);
  if (e === boss) { boss = null; bossBar(null); mice.forEach(m => m !== e && kill(m, true)); queue = []; score += Math.round(P.hp) * 20; setTimeout(() => endGame(true), 1600); banner('The King falls!', 'The army runs for the holes', 3); }
  updHud();
}

/* ---------- waves ---------- */
const WAVES = LEVEL.waves, WAVE_NAMES = LEVEL.waveNames;
function startWave(n) {
  wave = n; queue = [];
  for (const [t, c] of Object.entries(WAVES[n])) for (let i = 0; i < c; i++) queue.push(t);
  queue.sort(() => Math.random() - .5);
  if (WAVES[n].king) { queue = queue.filter(t => t !== 'king'); queue.unshift('king'); }
  spawnT = 1.5; banner('Wave ' + (n + 1), WAVE_NAMES[n]); sfx.drum(); updHud();
}

/* ---------- the mission's hooks into the engine ---------- */
LEVEL.reset = () => {
  mice.forEach(e => scene.remove(e.g)); mice.length = 0;
  boss = null; interT = 0;
  placePlayer(0, 0, 26);
  startWave(0);
};
NUT.on('hud', () => { const w = $('waveN'); if (w) w.textContent = wave + 1; });
LEVEL.endText = won => ({ title: won ? 'Victory!' : 'Overrun',
  text: (won ? 'The Mouse King is beaten and the parlor is safe till morning.' : `The mice carried you off in wave ${wave + 1}.`) + ` ${kills} mice routed.` });
LEVEL.menuCam = t => { t *= .08; camera.position.set(Math.sin(t) * 22, 6 + Math.sin(t * 2) * 1.5, 30 + Math.cos(t) * 6); camera.rotation.set(-.12, Math.sin(t) * .5, 0); };
LEVEL.always = dt => {
  const tt = performance.now() / 1000;
  fireL.intensity = 2.2 + Math.sin(tt * 13) * .25 + Math.sin(tt * 7.3) * .3;
  ROOM.flames.forEach((f, i) => { f.scale.y = 1 + Math.sin(tt * 9 + i * 1.7) * .25; f.scale.x = f.scale.z = 1 + Math.sin(tt * 6 + i) * .1; });
  ROOM.star.rotation.y = tt * .6;
  treeL.intensity = 1.7 + Math.sin(tt * 2) * .2;
};
const v3L = new THREE.Vector3();
LEVEL.update = dt => {
  // spawning
  if (queue.length) {
    spawnT -= dt;
    const alive = mice.filter(m => !m.dying).length;
    if (spawnT <= 0 && alive < LEVEL.aliveMax) { spawn(queue.shift()); spawnT = Math.max(.45, 1.3 - wave * .18); if (queue.length + 1 === Object.values(WAVES[wave]).reduce((a, b) => a + b) && WAVES[wave].king) { banner('The Mouse King!', 'Mind his wavy sword', 3); sfx.roar(); } }
  } else if (!mice.some(m => !m.dying) && state === 'play' && !boss && wave < WAVES.length - 1) {
    if (interT <= 0) { interT = 3.2; banner('Wave cleared', 'Catch your breath'); P.hp = Math.min(P.maxHp, P.hp + 20); updHud(); }
    else if ((interT -= dt) <= 0) { interT = 0; startWave(wave + 1); }
  }
  // mice
  for (let i = mice.length - 1; i >= 0; i--) {
    const e = mice[i];
    if (e.dying) {
      e.dying -= dt; e.g.rotation.z += dt * 8; e.g.position.y += dt * 2; e.g.scale.multiplyScalar(1 - dt * 3);
      if (e.dying <= 0) { scene.remove(e.g); mice.splice(i, 1); }
      continue;
    }
    const dx = P.x - e.x, dz = P.z - e.z, dist = Math.hypot(dx, dz) || .001;
    let ux = dx / dist, uz = dz / dist, sp = e.T.spd, mx = ux, mz = uz;
    if (e.T.shooter) {
      if (dist < 10) { mx = -ux; mz = -uz; } else if (dist < 20) { mx = -uz * (e.ph > 3 ? 1 : -1); mz = ux * (e.ph > 3 ? 1 : -1); sp *= .6; }
    }
    if (e.kb) { e.x += e.kb.x * dt; e.z += e.kb.z * dt; if ((e.kb.t -= dt) <= 0) e.kb = null; }
    if (e.sideT > 0) { e.sideT -= dt; mx += -uz * e.side * 1.4; mz += ux * e.side * 1.4; const l = Math.hypot(mx, mz); mx /= l; mz /= l; }
    for (const o of mice) { if (o === e || o.dying) continue; const ox = e.x - o.x, oz = e.z - o.z, d = Math.hypot(ox, oz), rr = e.r + o.r; if (d < rr && d > .001) { mx += ox / d * (rr - d) * 1.5; mz += oz / d * (rr - d) * 1.5; } }
    const px = e.x, pz = e.z;
    const meleeRange = e.r + P.r + .35;
    if (!(dist < meleeRange && !e.T.shooter)) { e.x += mx * sp * dt; e.z += mz * sp * dt; }
    if (e.lunge > 0) e.lunge -= dt;
    pushOut(e, e.r, 0);
    const moved = Math.hypot(e.x - px, e.z - pz);
    if (moved < sp * dt * .3 && dist > meleeRange + .5) { if ((e.stuck += dt) > .35) { e.side = Math.random() < .5 ? -1 : 1; e.sideT = 1.1; e.stuck = 0; } } else e.stuck = 0;
    e.g.position.set(e.x, 0, e.z);
    const want = Math.atan2(dx, dz); let dr = want - e.g.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); e.g.rotation.y += dr * Math.min(1, dt * 10);
    e.ph += dt * sp * 2.4;
    e.body.position.y = Math.abs(Math.sin(e.ph)) * .14; e.body.rotation.z = Math.sin(e.ph) * .12;
    e.body.position.z = e.lunge > 0 ? Math.sin(e.lunge / .3 * Math.PI) * .5 : 0;
    if (e.hitT > 0) { e.hitT -= dt; e.body.scale.setScalar(1 + e.hitT * 1.5); } else e.body.scale.setScalar(1);
    if (e.K) { v3L.set(P.x, P.y + 1.5, P.z); e.K.animate(dt, { look: v3L, legs: true }); }
    if (dist < 9 && !e.T.shooter) threat(e.x, e.z, 1 - dist / 9);
    // melee
    e.atk -= dt;
    if (dist < meleeRange + .2 && P.y < e.T.s * 1.4 && e.atk <= 0 && !e.T.shooter) { e.atk = e.T.boss ? 1.4 : e.T.bite || .95; e.lunge = .3; hurtPlayer(e.T.dmg, 'mice'); if (e.K) { e.K.swing(.45); e.K.snap(); } }
    // ranged
    if (e.T.shooter) { // the carbine: aim (red glint), then a bullet, while it can see you (engine/foes.js)
      const o = { x: e.x, y: 1.2 * e.T.s, z: e.z };
      shooterTick(e, dt, () => { if (Math.hypot(P.x - e.x, P.z - e.z) > e.T.shot.range) return false; v3L.set(P.x - o.x, P.y + 1 - o.y, P.z - o.z); const L = v3L.length(); v3L.normalize(); return sceneHit(o, v3L, L) >= L - .5; }, ee => shooterShot(ee));
    } else if (e.T.ranged) {
      e.shoot -= dt;
      if (e.shoot <= 0 && dist < 50) {
        const o = { x: e.x, y: 1.2 * e.T.s, z: e.z }; v3L.set(P.x - o.x, P.y + 1 - o.y, P.z - o.z); const L = v3L.length(); v3L.normalize();
        if (sceneHit(o, v3L, L) >= L - .5) {
          if (e.T.boss) { [-.2, 0, .2].forEach(s => throwAt(e, s, true)); e.shoot = 2.3; if (e.K) e.K.cast(.55); } else { throwAt(e); sfx.nut(); e.shoot = rnd(2.2, 3.4); }
        } else e.shoot = .4;
      }
      if (e.T.boss && (e.summon -= dt) <= 0) { e.summon = 9; if (e.K) e.K.roar(.9); for (let k = 0; k < 3; k++) spawn(k ? 'mouse' : 'scout', { x: e.x + rnd(-4, 4), z: e.z + rnd(-4, 4) }); sfx.roar(); }
    }
  }
};
LEVEL.debug = () => ({ mice, spawn, get wave() { return wave; } });
