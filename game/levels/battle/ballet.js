/* levels/battle/ballet.js: the Great Battle as the ballet tells it. Loaded before level.js (data-extra), so it only defines
   functions; level.js calls them.
   - battleRoom(): the Stahlbaums' parlor (levels/shared/big-parlor.js), the very room of the party, turned so the battlefield lies
     along the tree's side of it: the far wall with the rat holes is the room's right wall, the sofa is on the left flank, the tree on
     the right. Room (x, z) is battle (z - 24, 142.5 - x); the field is the same scale as the party (1 unit = 1 unit).
   - Clara: she fell asleep on the sofa and shrank at midnight. Toy-sized, she shelters in the toy fort, and snatcher rats (with
     sacks) dodge the fight to carry her off to the holes. Shoot the one carrying her and she runs back.
   - The slipper: when the Rat King is about to win (his last piece of health, or you nearly beaten), Clara throws her slipper at him.
   - The ending: the nutcracker becomes the prince, snow falls in the parlor, the wall melts into the snow forest. */
const ROOM_T = { x: 142.5, z: 24 };
const roomToField = (x, z) => ({ x: z - ROOM_T.z, z: ROOM_T.x - x });
let PARLOR = null;
function battleRoom() {
  const parent = new THREE.Group(); parent.rotation.y = Math.PI / 2; parent.position.set(-ROOM_T.z, 0, ROOM_T.x); scene.add(parent);
  // the room's furniture becomes the field's cover, where it stands on the floor near the fight
  const near = b => !(b.x1 < -90 || b.x0 > 90 || b.z1 < -62 || b.z0 > 75);
  const S = {
    box(x0, x1, y0, y1, z0, z1) { if (y0 > 2) return; const b = { x0: z0 - ROOM_T.z, x1: z1 - ROOM_T.z, z0: ROOM_T.x - x1, z1: ROOM_T.x - x0, h: y1 }; if (near(b)) boxes.push(b); },
    cyl(x, z, r, y0, y1) { if (y0 > 2) return; const p = roomToField(x, z), c = { x: p.x, z: p.z, r, h: y1 }; if (near({ x0: c.x - r, x1: c.x + r, z0: c.z - r, z1: c.z + r })) cyls.push(c); }
  };
  PARLOR = bigParlor({ solid: S, lights: 'night', parent });
  PARLOR.parent = parent;
  const t = roomToField(PARLOR.TREE.x, PARLOR.TREE.z), s = roomToField(PARLOR.COUCH.sleep.x, PARLOR.COUCH.sleep.z);
  PARLOR.treeF = { x: t.x, z: t.z }; PARLOR.sleepF = { x: s.x - 3, y: PARLOR.COUCH.sleep.y, z: s.z };
  const c = PARLOR.CLOCKB, cf = roomToField((c.x0 + c.x1) / 2, c.z1 + .6); PARLOR.clockF = { x: cf.x, y: 173, z: cf.z };
  return PARLOR;
}

/* ---------- Clara ---------- */
const BAL = { cl: null, x: 0, z: 0, state: 'home', by: null, t: 0, snT: 20, slipperDone: false, home: { x: -7, z: 44.5 }, ph: 0, sackGeo: null, sackM: null, warnT: 0 };
const CLARA_TOY = () => .62 * CAST_TOY;
function claraModel() {
  if (BAL.cl) return BAL.cl;
  const f = castClara(); scene.add(f.g); BAL.cl = f;
  BAL.sackGeo = new THREE.SphereGeometry(.55, 8, 6); BAL.sackM = M(0x9a7a4a);
  return f;
}
function claraPose(walk, t, arms) {
  const f = BAL.cl, sw = Math.sin(t * 10) * .6 * walk;
  pose(f, { legL: sw, legR: -sw, kneeL: walk ? Math.max(0, -sw) * .7 : 0, kneeR: walk ? Math.max(0, sw) * .7 : 0, armL: arms != null ? arms : -sw * .7, armR: arms != null ? arms : sw * .7, elbowL: 0, elbowR: 0 });
  f.body.position.y = walk ? Math.abs(Math.sin(t * 10)) * 1.4 : 0;
}
function claraStand(x, z, face) { const f = BAL.cl; f.g.scale.setScalar(CLARA_TOY()); f.g.rotation.set(0, face, 0); f.g.position.set(x, 0, z); BAL.x = x; BAL.z = z; }
function balletReset() {
  claraModel(); BAL.cl.g.visible = true; BAL.cl.slipper.visible = true;
  BAL.state = 'home'; BAL.by = null; BAL.slipperDone = false; BAL.t = 0; BAL.warnT = 0;
  BAL.snT = DIFF.id === 'story' ? 40 : 22;
  claraStand(BAL.home.x, BAL.home.z, Math.PI); claraPose(0, 0);
  $('claraB').hidden = false; claraBar();
  if (BAL.slip) BAL.slip.visible = false;
}
function claraBar() {
  let f = 1, lbl = 'Clara is safe in the fort';
  if (BAL.state === 'grabbed' && BAL.by) { f = clamp((BAL.by.z + 55) / (BAL.home.z + 55), 0, 1); lbl = 'A rat is carrying Clara off!'; }
  else if (BAL.state === 'run') lbl = 'Clara is running back to the fort';
  $('claraI').style.width = f * 100 + '%'; $('claraT').textContent = lbl; $('claraB').classList.toggle('alarm', BAL.state === 'grabbed');
}
// the snatchers: rats with sacks that dodge the fight to get at Clara
function spawnSnatcher() {
  const e = spawnFromHole('snatch'); e.guard = true;
  const sack = new THREE.Mesh(BAL.sackGeo, BAL.sackM); sack.position.set(0, .95, -.45); sack.scale.set(1, .85, 1.1); e.body.add(sack);
  return e;
}
const snatchers = () => rats.filter(e => !e.dying && e.T.snatch);
// where a snatcher heads: to Clara, or, once it has her, back through the cheese fort's gaps to its hole
function snatchGoal(e) {
  if (BAL.by === e) {
    let k = 0; HOLES.forEach((h, j) => { if (Math.abs(h - e.x) < Math.abs(HOLES[k] - e.x)) k = j; });
    return e.z > -33 ? { x: GAPS[k], z: -37 } : { x: HOLES[k], z: -56 };
  }
  if (BAL.state === 'home' || BAL.state === 'run') return { x: BAL.x, z: BAL.z };
  return { x: e.x * .9, z: lineZ }; // someone else has her: join the fight
}
function balletUpdate(dt) {
  if (!BAL.cl || BAL.state === 'cut') return;
  BAL.t += dt; BAL.ph += dt;
  const f = BAL.cl;
  // send snatchers now and then while the battle rages
  const busy = battling() || phase === 'king';
  if (busy && (BAL.snT -= dt) <= 0) {
    BAL.snT = (DIFF.id === 'hard' ? 18 : DIFF.id === 'story' ? 40 : 26) * rnd(.85, 1.15);
    const live = snatchers().length, max = DIFF.id === 'hard' ? 2 : 1;
    if (live < max && !(phase === 'hold' && wave === 0 && DIFF.id === 'story')) { spawnSnatcher(); banner('Snatchers!', 'A rat with a sack is going for Clara. Stop it', 2.4); sfx.horn?.(); }
  }
  if (BAL.state === 'home') {
    claraStand(BAL.x, BAL.z, Math.PI + Math.sin(BAL.ph * .7) * .4); claraPose(0, BAL.ph, -.1 - Math.abs(Math.sin(BAL.ph * 2)) * .15);
    for (const e of snatchers()) if (Math.hypot(e.x - BAL.x, e.z - BAL.z) < 1.3) { BAL.state = 'grabbed'; BAL.by = e; banner('Clara has been grabbed!', 'Shoot the rat with the sack before it reaches the wall', 2.6); sfx.squeak?.(panOf(e.x, e.z)); break; }
  } else if (BAL.state === 'grabbed') {
    const e = BAL.by;
    if (!e || e.dying || !rats.includes(e)) { BAL.by = null; BAL.state = 'run'; banner('Clara is free!', 'She runs back to the fort', 1.8); score += 300; }
    else {
      const sc = CLARA_TOY(); f.g.scale.setScalar(sc); f.g.position.set(e.x - Math.sin(e.face) * .3, .95 * e.T.s, e.z - Math.cos(e.face) * .3);
      f.g.rotation.set(-Math.PI / 2, 0, e.face + Math.PI / 2, 'YXZ'); BAL.x = e.x; BAL.z = e.z;
      pose(f, { legL: Math.sin(BAL.ph * 14) * .6, legR: -Math.sin(BAL.ph * 14) * .6, armL: -2.6, armR: -2.4 + Math.sin(BAL.ph * 9) * .3 });
      if (state === 'play') threat(e.x, e.z, 1);
      if ((BAL.warnT -= dt) <= 0) { BAL.warnT = 4; hint('Clara is ' + relName(e.x, e.z) + '!', 1800); }
      if (e.z < -51 && state === 'play') { endGame(false, 'clara'); return; }
    }
  } else if (BAL.state === 'run') {
    const dx = BAL.home.x - BAL.x, dz = BAL.home.z - BAL.z, d = Math.hypot(dx, dz);
    if (d < .4) { BAL.state = 'home'; }
    else {
      // through the gate or a breach if the fort wall is in the way
      let tx = BAL.home.x, tz = BAL.home.z;
      if (BAL.z < FZ - 1 && !(Math.abs(BAL.x) < 4 && (db.broken || db.a < .3))) { const o = fortOpenings(); if (o.length) { const gx = o.reduce((b, x) => Math.abs(x - BAL.x) < Math.abs(b - BAL.x) ? x : b, o[0]); tx = gx; tz = FZ + 1.5; } }
      const ex = tx - BAL.x, ez = tz - BAL.z, el = Math.hypot(ex, ez) || 1, sp = 6.5;
      const nx = BAL.x + ex / el * sp * dt, nz = BAL.z + ez / el * sp * dt;
      claraStand(nx, nz, Math.atan2(ex, ez)); claraPose(1, BAL.ph);
    }
  }
  claraBar();
  // the slipper: when the Rat King is about to win
  if (phase === 'king' && king.state === 'fight' && !BAL.slipperDone && state === 'play' && (king.hp <= king.max / 6 + .01 || (P.hp < 30 && king.hp < king.max * .85))) playSlipper();
}

/* ---------- cutscene helpers ---------- */
const _bv = new THREE.Vector3();
let youB = null; // you, seen from outside
function youBattle() { if (!youB) { youB = castNutcracker(); youB.bandage.visible = true; scene.add(youB.g); } youB.g.visible = true; return youB; }
function snowBurst(x, y, z, n = 2) { for (let i = 0; i < n; i++) burst(new THREE.Vector3(x + rnd(-.8, .8), y + rnd(-.5, 1.2), z + rnd(-.8, .8)), [0xffe08a, 0xffffff, 0xaad8ff][i % 3], 1, 1.4, .5, .8, 1); }

/* the midnight opening: the clock strikes twelve, Clara shrinks on the sofa, the toys wake and the rats pour out */
function midnightShots() {
  const f = claraModel(), Ck = PARLOR.clockF, sl = PARLOR.sleepF, foot = { x: -36.5, z: sl.z + 10 };
  const lying = () => { f.g.rotation.set(-Math.PI / 2, 0, Math.PI); pose(f, { legL: 0, legR: 0, kneeL: 0, kneeR: 0, armL: -.15, armR: -.3, elbowL: -1.2, elbowR: -.4 }); f.body.position.y = 0; };
  BAL.state = 'cut';
  return [
    { d: 5, title: 'Midnight', cap: 'The guests have gone home and the house is dark. Then the grandfather clock begins to strike twelve.',
      start() { f.g.visible = true; f.g.scale.setScalar(.62); f.g.position.set(sl.x, sl.y + 3.6, sl.z - 31); lying(); for (let i = 0; i < 12; i++) tone(i % 2 ? 392 : 330, 1.6, 'sine', .09, null, i * .42); },
      cam: k => [Ck.x + 34 - k * 6, Ck.y - 8 + k * 3, Ck.z - 30 + k * 6, Ck.x, Ck.y, Ck.z] },
    { d: 4.6, cap: 'Clara crept back down to see her nutcracker, and fell asleep on the sofa.',
      cam: k => [sl.x + 34 - k * 5, sl.y + 20 - k * 4, sl.z - 6 + k * 3, sl.x, sl.y + 4, sl.z - 2] },
    { d: 5.6, cap: 'And with every stroke of the clock, she grows smaller and smaller, until she is no bigger than a toy.',
      cam: k => { const s = smooth(k); return [lerp(sl.x + 26, sl.x + 7, s), lerp(sl.y + 14, sl.y + 2.5, s), lerp(sl.z - 4, sl.z + 6, s), sl.x, sl.y + lerp(4, .6, s), lerp(sl.z - 2, sl.z + 8, s)]; },
      tick(dt, k) { const s = smooth(clamp(k / .8, 0, 1)), sc = lerp(.62, CLARA_TOY(), s); f.g.scale.setScalar(sc); f.g.position.set(sl.x, sl.y + 3.6 * sc / .62, lerp(sl.z - 31, sl.z + 8, s)); lying(); if (k < .85) snowBurst(sl.x, sl.y + 2, lerp(sl.z - 2, sl.z + 8, s), 1); } },
    { d: 3.4, cap: 'She sits up on the cushion, wide awake, and slides down the fringe to the floor.',
      cam: k => { const p = f.g.position; return [-29.5, p.y + 3.2, p.z + 5, p.x, p.y + 1, p.z]; },
      tick(dt, k) {
        f.g.scale.setScalar(CLARA_TOY()); f.g.rotation.set(0, Math.PI / 2, 0);
        if (k < .4) { const u = smooth(k / .4); claraPose(1, k * 6); f.g.position.set(lerp(sl.x + 3, -38.8, u), sl.y, lerp(sl.z + 8, foot.z, u)); } // across the cushion to the edge
        else { const u = smooth((k - .4) / .6); claraPose(0, 0, -2.6); f.g.rotation.set(0, -Math.PI / 2, 0); f.g.position.set(-37.4, lerp(sl.y, 0, u), foot.z); } // down the fringe, hand over hand
      } }
  ];
}
// Clara runs into the toy fort before the charge
function claraToFortShot() {
  const f = BAL.cl, from = { x: -36.5, z: PARLOR.sleepF.z + 10 }, to = BAL.home;
  return { d: 3.6, cap: 'Clara runs for the toy fort. Keep the Rat King\'s army away from her.',
    cam: k => { const p = BAL.cl.g.position; return [p.x + 5, 3.2, p.z - 4.5, p.x, 1.1, p.z]; },
    tick(dt, k) { const u = smooth(k), x = lerp(from.x, to.x, u), z = lerp(from.z, to.z, u); BAL.cl.g.visible = true; claraStand(x, z, Math.atan2(to.x - from.x, to.z - from.z)); claraPose(1, k * 6); },
    always() { BAL.state = 'home'; claraStand(to.x, to.z, Math.PI); claraPose(0, 0); } };
}

/* the slipper */
function playSlipper() {
  BAL.slipperDone = true;
  if (BAL.by && !BAL.by.dying) kill(BAL.by, true);
  BAL.by = null; BAL.state = 'cut';
  const px = P.x, pz = P.z, dx0 = king.x - px, dz0 = king.z - pz, dl = Math.hypot(dx0, dz0) || 1, ux = dx0 / dl, uz = dz0 / dl;
  king.act = 'slipper'; king.actT = 0; king.dash = null; king.x = px + ux * 5.2; king.z = pz + uz * 5.2; king.face = Math.atan2(-ux, -uz);
  for (const e of rats) if (!e.dying && Math.hypot(e.x - px, e.z - pz) < 7) { e.x += (e.x - px) * .8; e.z += (e.z - pz) * .8; }
  const cx = px - ux * 7 + uz * 2.2, cz = pz - uz * 7 - ux * 2.2, f = BAL.cl;
  claraStand(cx, cz, Math.atan2(king.x - cx, king.z - cz)); claraPose(0, 0);
  if (!BAL.slip) { BAL.slip = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), cmat(0xf08aa8)); BAL.slip.scale.set(.16, .1, .3); scene.add(BAL.slip); }
  BAL.slip.visible = false;
  const head = () => _bv.set(king.x, 7.2, king.z);
  let fly = 0;
  const Y = youBattle(); Y.prince(false); Y.g.position.set(px, 0, pz); Y.g.rotation.set(-Math.PI / 2 * .9, Math.atan2(ux, uz), 0); // flat on your back
  CUT.play([
    { d: 3, cap: 'The Rat King knocks you flat and raises his sword for the last blow...',
      start() { sfx.roar?.(); P.shake = .4; },
      cam: k => [px - ux * 3 + uz * 2, 1.2, pz - uz * 3 - ux * 2, king.x, lerp(4, 7, k), king.z],
      tick(dt, k) { king.armR.rotation.set(lerp(-.6, -2.9, smooth(k)), 0, 0); } },
    { d: 2.8, cap: '...but Clara pulls off her slipper and throws it with all her might.',
      cam: k => [cx - ux * 2.6 + uz * 1.4, 2, cz - uz * 2.6 - ux * 1.4, king.x, 4.5, king.z],
      tick(dt, k) { king.armR.rotation.set(-2.9, 0, 0); const w = k < .6 ? -2.9 * smooth(k / .6) : lerp(-2.9, -1.2, smooth((k - .6) / .4)); pose(f, { armR: w, elbowR: k < .6 ? -.8 : 0, legR: k < .3 ? -.5 * k / .3 : -.5 });
        if (k > .62 && !BAL.slip.visible && f.slipper.visible) { f.slipper.visible = false; f.handR.getWorldPosition(BAL.slip.position); BAL.slip.visible = true; fly = 0; } } },
    { d: 1.9, cap: 'It hits him square on the crown!',
      cam: k => [lerp(cx, king.x, .5) + uz * 9, 4, lerp(cz, king.z, .5) - ux * 9, lerp(cx, king.x, .5 + k * .3), 4, lerp(cz, king.z, .5 + k * .3)],
      start() { if (!BAL.slip.visible) { BAL.slip.visible = true; f.slipper.visible = false; f.handR.getWorldPosition(BAL.slip.position); } fly = 0; BAL.from = BAL.slip.position.clone(); },
      tick(dt, k) {
        const u = Math.min(1, k / .5), h = head(); fly = u;
        BAL.slip.position.set(lerp(BAL.from.x, h.x, u), lerp(BAL.from.y, h.y, u) + Math.sin(u * Math.PI) * 3, lerp(BAL.from.z, h.z, u)); BAL.slip.rotation.x += dt * 14;
        if (u >= 1 && !BAL.hit) { BAL.hit = true; sfx.tink?.(); sfx.roar?.(); burst(h.clone(), 0xffe08a, 16, 6, 1); P.shake = .2; }
        if (BAL.hit) { king.armR.rotation.set(lerp(-2.9, -.2, Math.min(1, (k - .5) * 4)), 0, 0); king.g.rotation.z = Math.sin(k * 30) * .15; BAL.slip.position.y = Math.max(.1, BAL.slip.position.y - dt * 12); }
      } },
    { d: 1.7, cap: 'Now! Finish him!', start() { Y.g.visible = false; },
      cam: k => [P.x, lerp(1.2, P.y + EYE, smooth(k)), P.z, king.x, lerp(6, 4.6, k), king.z] }
  ], () => {
    BAL.hit = false; if (youB) youB.g.visible = false;
    if (king.state === 'fight') {
      if (king.hp > king.max / 6) hurtKing(king.hp - king.max / 6 + .01, -1, new THREE.Vector3(king.x, 7, king.z), true, 1);
      king.act = 'stun'; king.actT = -7; king.dash = null; king.armR.rotation.set(-.4, 0, 0); king.g.rotation.z = 0;
    }
    P.hp = Math.max(P.hp, 35); updHud();
    BAL.state = 'home'; claraStand(cx, cz, Math.atan2(king.x - cx, king.z - cz)); BAL.state = 'run';
    placePlayer(px, 0, pz, Math.atan2(-(king.x - px), -(king.z - pz)), .05);
    banner('Now!', 'The Rat King is dazed. Strike!', 2.4);
  }, { unlock: true });
}

/* ---------- the ending: the prince, and the snow forest ---------- */
const forest = new THREE.Group(); forest.visible = false;
const snow = { pts: null, n: 0, on: false };
function buildForest() {
  if (forest.children.length) return;
  scene.add(forest);
  const ground = mesh(new THREE.PlaneGeometry(420, 260), M(0xe8eef8), 0, -.05, -190, forest); ground.rotation.x = -Math.PI / 2;
  const pine = new THREE.ConeGeometry(1, 1, 8), capG = new THREE.ConeGeometry(1, 1, 8), green = M(0x1d4a32), white = M(0xf4f8ff);
  let sd = 9; const r = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 90; i++) {
    const x = (r() - .5) * 360, z = -70 - r() * 170, h = 40 + r() * 70, w = h * .32;
    if (Math.abs(x) < 16 && z > -150) continue; // the path stays clear
    const t = mesh(pine, green, x, h / 2, z, forest); t.scale.set(w, h, w);
    const c = mesh(capG, white, x, h * .78, z, forest); c.scale.set(w * .5, h * .45, w * .5);
  }
  const moon = glowSprite(0xdce8ff, 80, .8); moon.position.set(20, 120, -230); forest.add(moon);
  const path = mesh(new THREE.PlaneGeometry(22, 170), additive(0xcfe0ff, { opacity: .18 }), 0, .1, -140, forest); path.rotation.x = -Math.PI / 2;
  // falling snow over the field
  const N = isTouch ? 700 : 1500, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { pos[i * 3] = rnd(-60, 60); pos[i * 3 + 1] = rnd(0, 60); pos[i * 3 + 2] = rnd(-90, 60); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  snow.pts = new THREE.Points(g, new THREE.PointsMaterial({ map: glowTex, color: 0xffffff, size: .7, transparent: true, depthWrite: false, opacity: 0 })); snow.pts.frustumCulled = false; snow.n = N; scene.add(snow.pts);
}
function snowTick(dt, k) {
  if (!snow.pts) return;
  snow.pts.material.opacity = Math.min(.9, k);
  const a = snow.pts.geometry.attributes.position.array;
  for (let i = 0; i < snow.n; i++) { a[i * 3 + 1] -= dt * (3 + (i % 7) * .4); a[i * 3] += Math.sin(i + performance.now() / 900) * dt * .6; if (a[i * 3 + 1] < 0) a[i * 3 + 1] += 60; }
  snow.pts.geometry.attributes.position.needsUpdate = true;
}
// the right wall of the parlor (the far wall here) melts away into the forest
function meltWall(k) {
  forest.visible = k > 0;
  for (const m of PARLOR.WALLS[1]) { const ms = [].concat(m.material); ms.forEach(x => { x.transparent = true; x.opacity = 1 - k; x.depthWrite = k < .5; }); m.visible = k < .99; }
  if (scene.fog) { scene.fog.color.lerpColors(FOG0, new THREE.Color(0x9fb4d8), k); scene.fog.far = lerp(FOG0far, 320, k); scene.background.copy(scene.fog.color); }
  hemi.intensity = lerp(.62, 1, k);
}
let FOG0 = null, FOG0far = 135;
function unmeltWall() {
  if (!FOG0 && scene.fog) { FOG0 = scene.fog.color.clone(); FOG0far = scene.fog.far; }
  meltWall(0); forest.visible = false; if (snow.pts) snow.pts.material.opacity = 0;
}
function princeShots(cx, cz) {
  const Y = youBattle(), f = BAL.cl, px = P.x, pz = P.z;
  let t = 0;
  return [
    { d: 4, cap: 'Clara runs to you across the battlefield.',
      start() { Y.prince(false); Y.bandage.visible = true; Y.g.rotation.set(0, Math.atan2(cx - px, cz - pz), 0); Y.g.position.set(px, 0, pz); pose(Y, { armL: 0, armR: 0, legL: 0, legR: 0 }); f.g.visible = true; t = 0; BAL.state = 'cut'; },
      cam: k => [px + 6, 2.4, pz + 4, lerp(cx, px, .6), 1.4, lerp(cz, pz, .6)],
      tick(dt, k) { t += dt; const u = smooth(Math.min(1, k * 1.2)), x = lerp(cx, px + 1.3, u), z = lerp(cz, pz + 1.3, u); claraStand(x, z, Math.atan2(px - x, pz - z)); claraPose(u < 1 ? 1 : 0, t); } },
    { d: 5, cap: 'Then the spell on you breaks. Where the nutcracker stood, there is a prince.',
      cam: k => [px + lerp(5, 3.2, k), lerp(2.6, 2, k), pz + lerp(-2, -1.4, k), px, 1.4, pz],
      tick(dt, k) { snowBurst(px, 1.2, pz, k < .6 ? 3 : 1); if (k > .45 && !Y.princeOn) { Y.princeOn = true; Y.prince(true); Y.bandage.visible = false; sfx.chime?.(); whiteFlash?.(.7, 1); }
        Y.g.rotation.y += dt * (k < .5 ? 6 * k : 0); pose(Y, { armL: k > .5 ? -.3 : 0, armR: k > .5 ? -2.6 * smooth((k - .5) * 3) : 0 }); },
      always() { Y.prince(true); Y.princeOn = true; Y.bandage.visible = false; } }
  ];
}
function snowShots() {
  const tr = PARLOR.treeF;
  return [{ d: 5, cap: 'Snow begins to fall in the parlor. Beyond the tree, the wall melts away into a moonlit forest of snow.',
    start() { buildForest(); },
    cam: k => [lerp(-6, -2, k), lerp(5, 9, k), lerp(26, 18, k), lerp(10, 4, k), lerp(8, 16, k), -80],
    tick(dt, k) { meltWall(smooth(k)); snowTick(dt, k); } }];
}
