/* engine/kit.js: spare ammo, presents, ornament grenades, rat traps and sugar plums, the same in every mission.
   Per weapon: what a present holds (give), the most you carry (cap) and the paper colour come from tuning/weapons.js.
   LEVEL.kit = { start: { musket: 16 } spare ammo at the start, give/cap: overrides, drop: chance an enemy drops a present,
     trickle: seconds between presents appearing, maxItems, size: how big presents are drawn, spots(): [{x,y,z}] where they appear, placed(): [[kind,x,y,z]] at the start,
     grenades: ornaments at the start (false: none in this mission), traps: likewise, reach, ignoreY, follow(item, dt), selfHurt }
   Difficulty (engine/difficulty.js) multiplies spare ammo at the start, what presents hold and the caps; Story never runs out.
   Calls: KIT.drop(enemy) KIT.present(kind,x,y,z) KIT.shell(o, v, radius, dmg) KIT.canReload(g) KIT.take(g, n) KIT.dry(g) dropPlum(x, z, y) */
const KIT = (() => {
  const C = LEVEL.kit = Object.assign({ start: {}, give: {}, cap: {}, drop: .3, trickle: 0, maxItems: 4, grenades: false, traps: false }, LEVEL.kit || {});
  const TH = TUNE_THROWN;
  const shotGuns = () => ARSENAL.guns.filter(g => !isMelee(g));
  const NAMES = {}, GIVE = {}, CAP = {};
  for (const g of shotGuns()) { NAMES[g] = GUNS[g].ammo; GIVE[g] = GUNS[g].give; CAP[g] = GUNS[g].cap; }
  NAMES.gren = TH.gren.name; GIVE.gren = TH.gren.give; CAP.gren = TH.gren.cap; NAMES.trap = TH.trap.name; GIVE.trap = TH.trap.give; CAP.trap = TH.trap.cap;
  Object.assign(GIVE, C.give); Object.assign(CAP, C.cap);
  const GIVE0 = Object.assign({}, GIVE), CAP0 = Object.assign({}, CAP);
  const times = n => DIFF.endless ? Infinity : n * DIFF.ammo; // spare ammo on this difficulty
  function applyDifficulty() { for (const k in GIVE0) GIVE[k] = DIFF.endless ? GIVE0[k] : GIVE0[k] * DIFF.ammo; for (const k in CAP0) CAP[k] = times(CAP0[k]); }
  const num = n => n === Infinity ? '∞' : n;
  const S = { res: {}, gren: 0, traps: 0, dryT: 0, trickT: 0, dryFor: 0, gcd: 0, tcd: 0 };
  const items = [], nades = [], traps = [], plums = [];
  const ey = e => e.y !== undefined ? e.y : e.fy !== undefined ? e.fy : 0;
  const hasGren = () => C.grenades !== false, hasTraps = () => C.traps !== false;
  const owned = () => shotGuns().filter(g => P.has[g]);
  const blastHurt = (t, n, at, from) => { // pushes outward from the burst
    const dx = t.x - from.x, dz = t.z - from.z, l = Math.hypot(dx, dz) || 1;
    return hitTarget(t, n, at, { kind: 'blast', n: 1, dir: { x: dx / l, z: dz / l }, push: 8 });
  };

  /* presents: a wrapped box, ribbon and bow; the paper colour says what's inside */
  const mat = c => new THREE.MeshStandardMaterial({ color: c, roughness: .5, flatShading: true });
  const PAPER = {}; for (const g of Object.keys(GUNS)) if (GUNS[g].paper) PAPER[g] = mat(GUNS[g].paper);
  PAPER.gren = mat(TH.gren.paper); PAPER.trap = mat(TH.trap.paper);
  const ribM = mat(0xe8b84a), ribAlt = mat(0xf3ead6), redRib = mat(0xc8102e);
  const boxG = new THREE.BoxGeometry(.6, .46, .6), ribG = new THREE.BoxGeometry(.64, .48, .13), ribG2 = new THREE.BoxGeometry(.66, .51, .125), bowG = new THREE.TorusGeometry(.1, .035, 5, 10);
  /* Story: no ammo to find, so presents become wrapped candies that heal (TUNE_DIFFICULTY.story.candy) */
  const candyG = new THREE.CylinderGeometry(.16, .16, .36, 12), twistG = new THREE.ConeGeometry(.15, .2, 8);
  const candyM = new THREE.MeshStandardMaterial({ map: stripeTex('#7ff0d8', '#ff5fa8', [2, 1]), roughness: .35, emissive: 0x206050, emissiveIntensity: .35 });
  const wrapM = new THREE.MeshStandardMaterial({ color: 0xfff2a0, roughness: .4, emissive: 0x605010, emissiveIntensity: .3 });
  function candyBody(body) {
    const c = new THREE.Mesh(candyG, candyM); c.rotation.z = Math.PI / 2; c.position.y = .3; body.add(c);
    for (const s of [-1, 1]) { const t = new THREE.Mesh(twistG, wrapM); t.rotation.z = s * Math.PI / 2; t.position.set(s * .27, .3, 0); body.add(t); }
    const gl = glowSprite(0x7ff0d8, 1.1, .5); gl.position.y = .3; body.add(gl);
  }
  function present(kind, x, y, z, life) {
    if (DIFF.endless) kind = 'candy';
    const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
    if (kind === 'candy') { candyBody(body); g.position.set(x, y, z); if (C.size) g.scale.setScalar(C.size); scene.add(g); const it = { kind, g, body, x, y, z, vy: 0, life: life || 0, ph: Math.random() * 6 }; items.push(it); return it; }
    const rib = kind === 'cannon' || kind === 'pistol' ? redRib : kind === 'gren' ? ribAlt : ribM;
    const b = new THREE.Mesh(boxG, PAPER[kind] || PAPER.musket); b.position.y = .23; body.add(b);
    const r1 = new THREE.Mesh(ribG, rib); r1.position.y = .23; body.add(r1);
    const r2 = new THREE.Mesh(ribG2, rib); r2.position.y = .23; r2.rotation.y = Math.PI / 2; body.add(r2); // a hair taller and wider, so the crossing ribbons never share a surface
    for (const s of [-1, 1]) { const bw = new THREE.Mesh(bowG, rib); bw.position.set(s * .09, .5, 0); bw.rotation.y = Math.PI / 2; bw.rotation.x = s * .5; body.add(bw); }
    g.position.set(x, y, z); if (C.size) g.scale.setScalar(C.size); scene.add(g);
    const it = { kind, g, body, x, y, z, vy: 0, life: life || 0, ph: Math.random() * 6 };
    items.push(it); return it;
  }
  function dropKind(favour) { // favour: the gun that beat the enemy, weighted up (TUNE_DROPS.killGun)
    const opts = owned().map(g => [g, 1.6 - Math.min(1, S.res[g] / CAP[g]) + (g === favour ? TUNE_DROPS.killGun : 0)]);
    if (hasGren()) opts.push(['gren', S.gren >= CAP.gren ? .05 : .35]);
    if (hasTraps()) opts.push(['trap', S.traps >= CAP.trap ? .05 : .3]);
    let sum = opts.reduce((a, o) => a + o[1], 0), r = Math.random() * sum;
    for (const o of opts) if ((r -= o[1]) <= 0) return o[0];
    return opts.length ? opts[0][0] : 'musket';
  }
  const totalAmmo = () => owned().reduce((a, g) => a + (S.res[g] || 0) + (P.mags[g] || 0), 0);
  function drop(e, chance) {
    if (DIFF.endless) { if (Math.random() <= (chance !== undefined ? chance : C.drop)) present('candy', e.x, ey(e) + 1.2, e.z, 40).vy = 3; return; }
    const dry = totalAmmo() === 0;
    if (!dry && Math.random() > (chance !== undefined ? chance : C.drop)) return;
    const kind = dry ? owned()[0] || 'musket' : dropKind(isMelee(P.gun) ? null : P.gun);
    const it = present(kind, e.x, ey(e) + 1.2, e.z, 40); it.vy = 3;
  }
  function give(it) {
    const k = it.kind;
    if (k === 'candy') return healPlayer(TUNE_DIFFICULTY.story.candy, 'Candy');
    if (k === 'gren') { if (S.gren >= CAP.gren) return false; S.gren = Math.min(CAP.gren, S.gren + GIVE.gren); }
    else if (k === 'trap') { if (S.traps >= CAP.trap) return false; S.traps = Math.min(CAP.trap, S.traps + GIVE.trap); }
    else { if ((S.res[k] || 0) >= CAP[k]) return false; S.res[k] = Math.min(CAP[k], (S.res[k] || 0) + GIVE[k]); }
    const n = GIVE[k], what = k === 'gren' ? (n > 1 ? TH.gren.plural : TH.gren.name) : k === 'trap' ? (n > 1 ? TH.trap.plural : TH.trap.name) : NAMES[k];
    hint(`Present: ${what} +${n}`); sfx.pick();
    return true;
  }
  function spawnAt(kind) {
    const sp = C.spots && C.spots();
    if (!sp || !sp.length) return null;
    const far = sp.filter(s => Math.hypot(s.x - P.x, s.z - P.z) > 6 && !items.some(i => Math.hypot(i.x - s.x, i.z - s.z) < 1));
    const s = (far.length ? far : sp)[Math.floor(Math.random() * (far.length ? far.length : sp.length))];
    return present(kind, s.x, s.y || 0, s.z, 0);
  }

  /* sugar plums: dropped now and then; walk over one for health */
  const plumGeo = new THREE.IcosahedronGeometry(.42, 1), plumM = new THREE.MeshStandardMaterial({ color: 0x8a3ad8, emissive: 0x3a1060, roughness: .3 }), leafM = mat(0x3a9a4a), leafG = new THREE.ConeGeometry(.12, .35, 4);
  function plum(x, z, y, keep) {
    const g = new THREE.Group(); g.add(new THREE.Mesh(plumGeo, plumM)); const l = new THREE.Mesh(leafG, leafM); l.position.set(.1, .45, 0); l.rotation.z = -.5; g.add(l);
    const fy = y !== undefined ? y : worldGround(x, z, 50, 0);
    g.position.set(x, fy + 1, z); scene.add(g); const p = { g, x, z, y: fy, t: 0, keep: !!keep }; plums.push(p); return p;
  }

  /* ornament grenades and rat traps: hold to aim on an arc, let go to throw */
  const ornG = new THREE.SphereGeometry(.17, 10, 8), capG = new THREE.CylinderGeometry(.06, .06, .08, 6);
  const ornMs = [0xc8102e, 0x1f9a4a, 0x2a6fd8, 0xe8b84a].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: .15, metalness: .6, emissive: c, emissiveIntensity: .25 }));
  const fwd = new THREE.Vector3(), tmp = new THREE.Vector3();
  function lobStart(kind) {
    camera.getWorldDirection(fwd);
    const o = camera.position.clone().addScaledVector(fwd, .6); o.y -= .15;
    const T = kind === 'trap' ? TH.trap : TH.gren;
    return { o, v: new THREE.Vector3(fwd.x * T.speed, fwd.y * T.speed + T.up, fwd.z * T.speed) };
  }
  function throwNade() {
    if (!playing() || !hasGren() || S.gcd > 0) return;
    if (S.gren <= 0) { sfx.click(); hint('No ornaments left. Presents with blue paper have more'); return; }
    S.gren--; S.gcd = .7; sfx.throw(); NUT.emit('throw');
    const g = new THREE.Group();
    g.add(new THREE.Mesh(ornG, ornMs[Math.floor(Math.random() * ornMs.length)]));
    const cap = new THREE.Mesh(capG, ribM); cap.position.y = .18; g.add(cap);
    const { o, v } = lobStart('gren');
    g.position.copy(o); scene.add(g);
    nades.push({ g, p: o, v, t: TH.gren.fuse, spin: rnd(-8, 8), impact: true, landFuse: TH.gren.landFuse });
    hud();
  }
  let flash = null;
  function explode(p, R0, D0) {
    sfx.boom(1, panOf(p.x, p.z));
    burst(p.clone(), 0xffd36b, 18, 9, 1.3); burst(p.clone(), 0xc8102e, 12, 7, 1); burst(p.clone(), 0x2a9a4a, 8, 6, .8);
    if (!flash) { flash = new THREE.PointLight(0xffc870, 0, 14); scene.add(flash); }
    flash.position.copy(p); flash.intensity = 6;
    const R = R0 || TH.gren.radius;
    for (const t of hitTargets()) {
      if (t.noBlast) continue;
      const d = Math.hypot(t.x - p.x, t.y - p.y, t.z - p.z);
      if (d < R + (t.r > 1.5 ? t.r * .5 : 0)) blastHurt(t, (D0 || TH.gren.dmg) * (1 - Math.min(1, d / R) * .55), new THREE.Vector3(t.x, t.y, t.z), p);
    }
    if (C.selfHurt !== false && Math.hypot(P.x - p.x, P.z - p.z) < 2 && Math.abs((P.y || 0) - p.y) < 2) hurtPlayer(8, 'ownblast', 'own blast');
    hook('onNoise', p, 22); hook('onBlast', p, R);
  }
  const woodM = mat(0xa8763e), steelM = new THREE.MeshStandardMaterial({ color: 0xc8ccd6, metalness: .8, roughness: .3 }), cheeseM = mat(0xffd24a);
  const baseG = new THREE.BoxGeometry(.9, .07, .55), barG = new THREE.BoxGeometry(.04, .04, .5), bar2G = new THREE.BoxGeometry(.62, .04, .04), cheeseG = new THREE.CylinderGeometry(.12, .12, .1, 3);
  function placeTrap() {
    if (!playing() || !hasTraps() || S.tcd > 0) return;
    if (S.traps <= 0) { sfx.click(); hint('No rat traps left. Presents with purple paper have more'); return; }
    if (traps.filter(t => !t.snapped).length >= TH.trap.most) { hint(`${TH.trap.most} traps out already`); return; }
    S.traps--; S.tcd = .5; tone(300, .06, 'square', .15); NUT.emit('throw');
    const { o, v } = lobStart('trap');
    const fly = new THREE.Mesh(baseG, woodM); fly.position.copy(o); scene.add(fly);
    nades.push({ g: fly, p: o, v, t: 4, spin: 3, trap: true });
    hud();
  }
  function setTrap(x, y, z, yaw) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = yaw;
    const base = new THREE.Mesh(baseG, woodM); base.position.y = .035; g.add(base);
    const pivot = new THREE.Group(); pivot.position.set(-.38, .09, 0); g.add(pivot);
    pivot.add(new THREE.Mesh(barG, steelM));
    const b2 = new THREE.Mesh(bar2G, steelM); b2.position.set(.31, 0, .23); pivot.add(b2); const b3 = b2.clone(); b3.position.z = -.23; pivot.add(b3);
    const ch = new THREE.Mesh(cheeseG, cheeseM); ch.position.set(.2, .1, 0); g.add(ch);
    pivot.rotation.z = Math.PI * .92;
    scene.add(g);
    traps.push({ g, pivot, ch, x, y, z, arm: .5, snapped: false, t: 0 });
    hud();
  }
  let aiming = null;
  const startAim = k => { if (!playing() || (k === 'gren' ? !hasGren() : !hasTraps())) return; aiming = k; };
  const release = k => { if (aiming !== k) return; aiming = null; ARMS.hideArc(); if (k === 'gren') throwNade(); else placeTrap(); };
  INPUT.on('grenade', () => startAim('gren'), () => release('gren'));
  INPUT.on('trap', () => startAim('trap'), () => release('trap'));

  /* the HUD: spare ammo for the gun in hand, then ornaments and traps */
  function hud() {
    const g = P.gun, lines = [];
    if (!isMelee(g) && S.res[g] !== undefined) lines.push(`Spare ${NAMES[g]}: <b class="${S.res[g] === 0 ? 'low' : ''}">${num(S.res[g])}</b>`);
    const extra = [];
    if (hasGren()) extra.push(`Ornaments <b>${num(S.gren)}</b>`);
    if (hasTraps()) extra.push(`Traps <b>${num(S.traps)}</b>`);
    if (extra.length) lines.push(extra.join(' · '));
    $('kitHud').innerHTML = lines.join('<br>');
    const tG = touchBtn('grenade'), tT = touchBtn('trap');
    if (tG) tG.textContent = 'ORN ' + num(S.gren); if (tT) tT.textContent = 'TRAP ' + num(S.traps);
  }
  NUT.on('hud', hud);
  function clear() { for (const a of [items, nades, traps, plums]) { a.forEach(o => scene.remove(o.g)); a.length = 0; } }

  function update(dt) {
    S.dryT = Math.max(0, S.dryT - dt); S.gcd = Math.max(0, S.gcd - dt); S.tcd = Math.max(0, S.tcd - dt);
    if (aiming) { if (!playing()) { aiming = null; ARMS.hideArc(); } else { const { o, v } = lobStart(aiming); ARMS.showArc(o, v, 20, aiming === 'gren' ? TH.gren.radius : .7); } }
    if (flash && flash.intensity > 0) flash.intensity = Math.max(0, flash.intensity - dt * 30);
    const t = performance.now() / 1000;
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      if (C.follow) C.follow(it, dt);
      const fl = worldGround(it.x, it.z, it.y + .3, 0);
      if (it.y > fl + .01 || it.vy > 0) { it.vy -= 16 * dt; it.y = Math.max(fl, it.y + it.vy * dt); if (it.y <= fl) it.vy = 0; }
      it.g.position.set(it.x, it.y, it.z);
      it.body.rotation.y = t * 1.4 + it.ph; it.body.position.y = .08 + Math.sin(t * 3 + it.ph) * .06;
      if (it.life) { it.life -= dt; if (it.life < 4) it.g.visible = Math.floor(it.life * 6) % 2 === 0; if (it.life <= 0) { scene.remove(it.g); items.splice(i, 1); continue; } }
      if (playing() && Math.hypot(P.x - it.x, P.z - it.z) < (C.reach || 1.4) && (C.ignoreY || Math.abs((P.y || 0) - it.y) < 2.2) && give(it)) { burst(it.g.position.clone().setY(it.y + .4), 0xe8b84a, 8, 3, .6); scene.remove(it.g); items.splice(i, 1); hud(); }
    }
    for (let i = plums.length - 1; i >= 0; i--) {
      const p = plums[i]; p.t += dt; p.g.rotation.y += dt * 2; p.g.position.y = p.y + 1 + Math.sin(p.t * 3) * .2;
      if (playing() && Math.hypot(p.x - P.x, p.z - P.z) < Math.max(1.6, C.reach || 0) && (C.ignoreY || Math.abs(P.y - p.y) < 2.5) && P.hp < P.maxHp) { healPlayer(TH.plum.heal, 'Sugar plum'); scene.remove(p.g); plums.splice(i, 1); }
      else if (!p.keep && p.t > TH.plum.life) { scene.remove(p.g); plums.splice(i, 1); }
    }
    for (let i = nades.length - 1; i >= 0; i--) {
      const n = nades[i];
      n.t -= dt; n.v.y -= 20 * dt;
      const step = tmp.copy(n.v).multiplyScalar(dt), L = step.length();
      if (L > 0) {
        const dir = step.clone().divideScalar(L), hitT = worldHit(n.p, dir, L);
        if (hitT < L) { n.p.addScaledVector(dir, Math.max(0, hitT - .2)); n.v.x *= -.35; n.v.z *= -.35; if (dir.y > .5) n.v.y *= -.3; if (n.impact && n.landFuse === undefined) n.t = 0; }
        else n.p.add(step);
      }
      const fl = worldGround(n.p.x, n.p.z, n.p.y + .3, 0) + .17;
      if (n.p.y < fl) {
        if (n.trap) { setTrap(n.p.x, fl - .17, n.p.z, Math.atan2(n.v.x, n.v.z)); scene.remove(n.g); nades.splice(i, 1); continue; }
        n.p.y = fl; n.v.y = Math.abs(n.v.y) * .3; n.v.x *= .6; n.v.z *= .6;
        if (n.landFuse !== undefined) { n.t = Math.min(n.t, n.landFuse); n.landFuse = undefined; n.impact = false; } else if (n.impact) n.t = 0;
      }
      n.g.position.copy(n.p); n.g.rotation.x += n.spin * dt; n.g.rotation.z += n.spin * .7 * dt;
      if (n.trap) { n.g.rotation.y += dt * 4; if (n.t <= 0) { scene.remove(n.g); nades.splice(i, 1); } continue; }
      const touching = hitTargets().some(t => !t.noBlast && Math.hypot(t.x - n.p.x, t.z - n.p.z) < Math.min(t.r, 1.5) + .3 && Math.abs(t.y - n.p.y) < Math.max(1.2, t.r));
      if (n.t <= 0 || touching) { explode(n.p.clone(), n.R, n.D); scene.remove(n.g); nades.splice(i, 1); }
    }
    for (let i = traps.length - 1; i >= 0; i--) {
      const tr = traps[i];
      if (tr.snapped) { tr.t += dt; tr.pivot.rotation.z = Math.max(0, tr.pivot.rotation.z - dt * 30); if (tr.t > 1.5) { scene.remove(tr.g); traps.splice(i, 1); } continue; }
      if ((tr.arm -= dt) > 0) continue;
      for (const t of hitTargets()) {
        if (t.noTrap || t.feet === undefined) continue;
        if (Math.hypot(t.x - tr.x, t.z - tr.z) < .7 + Math.min(t.r, 1.2) * .35 && Math.abs(t.feet - tr.y) < 1.2) {
          tr.snapped = true; tr.ch.visible = false; sfx.snap(panOf(tr.x, tr.z));
          hitTarget(t, TH.trap.dmg, new THREE.Vector3(tr.x, tr.y + .3, tr.z), { kind: 'trap', n: 1, dir: { x: 0, z: 0 }, push: 0 });
          break;
        }
      }
    }
    if (!playing()) return;
    // a steady trickle of presents, and never leave a careful player stuck
    if (C.trickle && (S.trickT -= dt) <= 0) { S.trickT = C.trickle; if (items.filter(i => !i.life).length < C.maxItems) spawnAt(DIFF.endless ? 'candy' : dropKind()); }
    if (owned().length && totalAmmo() === 0 && !items.some(i => GUNS[i.kind])) {
      if ((S.dryFor += dt) > 5) {
        S.dryFor = 0;
        const fx = facing(); present(owned()[0], P.x + fx.x * 2.5, (P.y || 0) + 5, P.z + fx.z * 2.5, 0);
        hint('A present tumbles down from above');
      }
    } else S.dryFor = 0;
  }
  return {
    S, items, nades, traps, plums, NAMES, GIVE, CAP, get aiming() { return aiming; },
    reset(snap) {
      clear(); aiming = null; applyDifficulty();
      S.res = {}; for (const g of shotGuns()) S.res[g] = times(C.start[g] || 0);
      S.gren = hasGren() ? times(C.grenades || 0) : 0; S.traps = hasTraps() ? times(C.traps || 0) : 0;
      S.trickT = C.trickle || 0; S.dryFor = 0; S.dryT = 0;
      if (snap) { Object.assign(S.res, snap.res); S.gren = snap.gren; S.traps = snap.traps; }
      for (const [kind, x, y, z] of (C.placed ? C.placed() : [])) present(kind, x, y, z, 0);
      hud();
    },
    snap() { return { res: Object.assign({}, S.res), gren: S.gren, traps: S.traps }; },
    canReload(g) { return (S.res[g] || 0) > 0; },
    take(g, n) { const k = Math.max(0, Math.min(n, S.res[g] || 0)); S.res[g] -= k; hud(); return k; },
    add(g, n) { if (g === 'gren') S.gren = Math.min(CAP.gren, S.gren + n); else if (g === 'trap') S.traps = Math.min(CAP.trap, S.traps + n); else S.res[g] = Math.min(CAP[g], (S.res[g] || 0) + n); hud(); },
    dry(g) {
      if (S.dryT > 0) return; S.dryT = 1.4; sfx.click();
      const others = ARSENAL.guns.filter(o => o !== g && P.has[o] && (isMelee(o) || (P.mags[o] || 0) + (S.res[o] || 0) > 0));
      hint(others.length ? `Out of ${NAMES[g]}. Switch to the ${GUNS[others[0]].name} (${isTouch ? 'SWAP' : 'Q'}) or grab a present` : `Out of ${NAMES[g]}. Grab a present!`);
    },
    drop, hud, throwNade, placeTrap, present, plum, explode, spawnAt, dropKind,
    shell(o, v, R, D) { // a cannonball (or any shell): flies from o with velocity v and bursts on impact
      const g = new THREE.Mesh(new THREE.SphereGeometry(.16, 10, 8), new THREE.MeshStandardMaterial({ color: 0x15151a, metalness: .5, roughness: .4 }));
      g.position.copy(o); scene.add(g);
      nades.push({ g, p: o.clone(), v: v.clone(), t: 3, spin: 0, impact: true, R, D });
    },
    update
  };
})();
const dropPlum = (x, z, y, keep) => KIT.plum(x, z, y, keep);
