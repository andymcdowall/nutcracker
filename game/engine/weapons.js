/* engine/weapons.js: carrying, firing, reloading, swapping and melee, the same in every mission.
   Weapon numbers: tuning/weapons.js. What you carry: LEVEL.arsenal = { guns: [...in slot order], has: [...owned at the start], gun: 'first in hand',
     offhand: true (melee swings a sabre in the left hand without putting the gun away) }.
   What can be hit: LEVEL.targets() returns [{ x, y, z, r, feet, e, hit(dmg, at, info) }]
     (foeTargets() in engine/foes.js builds these from an enemy list). info = { kind: 'shot'|'pellet'|'melee'|'blast'|'trap', gun, n, dir:{x,z}, push }
     hit() may return 'ting' for an armoured hit (gold crosshair, no hit sound) or false for no hit marker.
   Hooks: LEVEL.canFire(dir) (false blocks the shot), LEVEL.onShot(gun, def) (noise, alerts), LEVEL.sparks (colour of a miss),
          LEVEL.onSwing(k) each frame of a sabre swing (k 0..1). Target flags: pri (wins over what is just behind it), noMelee, noAssist.
   Calls: gunDef(g) giveGun(g, select) swapGun(to) startReload() fire() swing() stab() showWeapon() */
const ARSENAL = Object.assign({ guns: ['musket'], has: null, gun: null, offhand: false }, LEVEL.arsenal || {});
const GUNS = TUNE_WEAPONS;
const gunDef = (g = P.gun) => GUNS[g];
const isMelee = g => (GUNS[g] || {}).kind === 'melee';
Object.assign(P, { gun: ARSENAL.gun || ARSENAL.guns[0], has: {}, mags: {}, reload: 0, cd: 0, swap: 0, swing: 0, swingCd: 0, swung: false, stab: 0, stabCd: 0, throwT: 0 });
let corkT = 0, pumpT = 0, spinV = 0, dryT = 0;
const v3 = new THREE.Vector3(), dirV = new THREE.Vector3(), mzl = new THREE.Vector3();
const hitTargets = () => (LEVEL.targets ? LEVEL.targets() : []).filter(t => !t.skip);

function resetWeapons(cp) {
  P.has = {}; P.mags = {};
  for (const g of ARSENAL.guns) { P.has[g] = (ARSENAL.has || ARSENAL.guns).includes(g) ? 1 : 0; P.mags[g] = isMelee(g) ? 0 : GUNS[g].mag; }
  P.gun = ARSENAL.gun || ARSENAL.guns.find(g => P.has[g]);
  if (cp) { Object.assign(P.has, cp.has); Object.assign(P.mags, cp.mags); if (cp.gun && P.has[cp.gun]) P.gun = cp.gun; }
  Object.assign(P, { reload: 0, cd: 0, swap: 0, swing: 0, swingCd: 0, swung: false, stab: 0, stabCd: 0, throwT: 0, kick: 0 });
  corkT = pumpT = spinV = 0; dryT = -9;
  showWeapon();
}
function giveGun(g, select = true, msg) {
  P.has[g] = 1; if (!isMelee(g) && !P.mags[g]) P.mags[g] = GUNS[g].mag;
  sfx.pick(); if (select) swapGun(g); else showWeapon();
  if (msg !== false) banner(cap1(GUNS[g].name) + '!', msg || `${isTouch ? 'SWAP' : 'Press ' + (ARSENAL.guns.indexOf(g) + 1)} to pick it`, 3);
}
const cap1 = s => s[0].toUpperCase() + s.slice(1);
function showWeapon() {
  for (const k in VM) VM[k].visible = k === P.gun && state !== 'cut';
  if (vmBall) vmBall.visible = (P.mags.cannon || 0) > 0;
  const sw = touchBtn('swap'); if (sw) sw.hidden = ARSENAL.guns.filter(g => P.has[g]).length < 2; // nothing to swap to yet
  NUT.emit('weapon', P.gun);
  updHud();
}
function swapGun(to) {
  if (state !== 'play') return;
  const owned = ARSENAL.guns.filter(k => P.has[k]);
  if (!owned.length) return;
  if (to == null || to === 'next' || to === 'prev') { const i = owned.indexOf(P.gun); to = owned[(i + (to === 'prev' ? owned.length - 1 : 1)) % owned.length]; }
  else if (typeof to === 'number') to = ARSENAL.guns[to];
  if (!to || to === P.gun || !P.has[to]) return;
  P.gun = to; P.reload = 0; P.swap = .3; P.cd = .2; P.swing = 0;
  sfx.pump(); showWeapon(); hint(cap1(GUNS[to].name), 900);
}
INPUT.on('swap', () => swapGun('next'));
INPUT.on('reload', () => startReload());
INPUT.on('melee', () => { if (isMelee(P.gun) || ARSENAL.offhand) swing(); else stab(); });
function startReload() {
  const G = gunDef();
  if (isMelee(P.gun) || P.reload > 0 || P.mags[P.gun] >= G.mag || state !== 'play') return;
  if (!KIT.canReload(P.gun)) { dry(); return; }
  P.reload = G.reload; sfx.reload(); updHud();
}
function dry() { KIT.dry(P.gun); }

/* the shot: hitscan for guns, pellets for the shotgun, a lobbed shell for the cannon */
function fire() {
  const G = gunDef();
  if (G.kind === 'melee') { swing(); return; }
  if (P.reload > 0 || P.cd > 0 || P.swap > 0 || P.stab > 0 || (P.swing > 0 && ARSENAL.offhand)) return;
  camera.getWorldDirection(dirV);
  if (hook('canFire', dirV) === false) return;
  if (P.mags[P.gun] <= 0) { if (KIT.canReload(P.gun)) startReload(); else { dry(); P.cd = .35; if (!G.auto) firing = false; } return; }
  P.mags[P.gun]--; P.cd = G.cd; P.kick = G.kick; P.shake = Math.max(P.shake, G.shake);
  ARMS.sound(P.gun);
  const pellets = G.kind === 'pellets';
  if (pellets) { vmCork.visible = false; corkT = G.cd * .75; pumpT = G.cd; muzzleLight(1.2); }
  else if (G.mint) { spinV = 30; vmFlash.intensity = 1.5; muzzleLight(.8, .04); }
  else if (G.kind === 'lob') { vmBall.visible = false; muzzleLight(2.4, .06); }
  else if (G.quiet) { vmFlash.intensity = .6; muzzleLight(.3); }
  else { flashMesh.visible = P.gun === 'musket'; flashMesh.rotation.z = Math.random() * 3; vmFlash.intensity = 3; muzzleLight(2.6); }
  hook('onShot', P.gun, G);
  const o = camera.position.clone();
  if (isTouch && !ARMS.aim && G.kind !== 'lob') { // gentle aim assist on phones (from the hip): bend the aim toward a target close to the crosshair
    let ba = pellets ? TUNE_AIM.assistPellets : TUNE_AIM.assist, bestV = null;
    for (const t of hitTargets()) {
      if (t.noAssist) continue;
      v3.set(t.x - o.x, t.y - o.y, t.z - o.z); const dist = v3.length(); v3.normalize();
      const ang = Math.acos(clamp(v3.dot(dirV), -1, 1)) - Math.atan(Math.min(t.r * .7, 1.2) / dist);
      if (ang < ba && worldHit(o, v3, dist) >= dist - t.r - .5) { ba = ang; bestV = v3.clone(); }
    }
    if (bestV && Math.acos(clamp(bestV.dot(dirV), -1, 1)) > .02) dirV.lerp(bestV, pellets ? .8 : 1).normalize();
  }
  mzl.set(.3, -.26, -1.4).applyQuaternion(camera.quaternion).add(o);
  if (G.kind === 'lob') { // the cannon flies exactly along the shown arc: no spread, no falloff
    const L_ = lobLaunch(); KIT.shell(L_.o, L_.v, G.splash, G.dmg);
  } else {
    const hits = new Map(), pd = new THREE.Vector3(), aimD = ARMS.aimDist(o, dirV), T = hitTargets();
    const fl = Math.hypot(dirV.x, dirV.z) || 1, flat = { x: dirV.x / fl, z: dirV.z / fl };
    for (let k = 0; k < (G.pellets || 1); k++) {
      const sp = ARMS.spread(P.gun, G.spread, aimD); pd.copy(dirV);
      if (k || !pellets) { pd.x += rnd(-sp, sp); pd.y += rnd(-sp, sp) * .7; pd.z += rnd(-sp, sp); pd.normalize(); }
      // t.pri: a target that should win over one just behind it (a rider over the sled it sits on)
      const wt = worldHit(o, pd, 300); let best = null, bt = wt, bk = wt;
      for (const t of T) { const d = raySphere(o, pd, t, t.r); if (d >= 0 && d < wt && d - (t.pri || 0) < bk) { bk = d - (t.pri || 0); bt = d; best = t; } }
      const end = o.clone().addScaledVector(pd, bt);
      if (pellets) flyBit('cork', mzl, end, pd, !!best);
      else if (G.mint) flyBit('mint', mzl, end, pd, !!best);
      else tracer(mzl, end, G.tracer);
      if (best) { const h = hits.get(best) || { n: 0, at: end }; h.n++; hits.set(best, h); }
      else if (!pellets && !G.mint) burst(end, LEVEL.sparks || 0xffd9a0, 6, 3, .7);
    }
    for (const [t, h] of hits) hitTarget(t, G.dmg * h.n * ARMS.falloff(P.gun, o.distanceTo(h.at)), h.at, { kind: pellets ? 'pellet' : 'shot', gun: P.gun, n: h.n, dir: flat, push: (G.push || 0) * h.n });
  }
  if (P.mags[P.gun] === 0) { if (KIT.canReload(P.gun)) setTimeout(startReload, pellets ? 420 : 180); else setTimeout(() => { if (state === 'play' && P.mags[P.gun] === 0) dry(); }, 250); }
  updHud();
}
function hitTarget(t, dmg, at, info) {
  const r = t.hit(dmg, at, info);
  if (r === false) return;
  if (r === 'ting') { hitMark('ting'); sfx.ting && sfx.ting(); } else { hitMark('hit'); sfx.hit(); }
}
// where a lob starts and how fast it leaves (the arc preview uses the same numbers)
function lobLaunch(speed, lift) {
  const G = gunDef(); camera.getWorldDirection(v3);
  const o = camera.position.clone().addScaledVector(v3, .8); o.y -= .2;
  const sp = speed || G.speed || 26, up = lift !== undefined ? lift : G.lift || 4;
  return { o, v: new THREE.Vector3(v3.x * sp, v3.y * sp + up, v3.z * sp) };
}

/* melee: the sabre's wide swing, and a quick bayonet jab with whatever gun is in hand */
function swing() {
  if (state !== 'play' || P.swingCd > 0 || P.swap > 0) return;
  const G = GUNS.sabre; P.swing = G.swing; P.swingCd = G.cd; P.swung = false; sfx.swish();
}
function stab() {
  if (state !== 'play' || P.stabCd > 0 || P.reload > 0 || P.swap > 0) return;
  P.stab = .28; P.stabCd = .5; sfx.stab(); meleeArc(2.4, .45, 2, 9);
}
function meleeArc(reach, cos, dmg, push) {
  const f = facing(); let any = false;
  for (const t of hitTargets()) {
    if (t.noMelee) continue;
    const dx = t.x - P.x, dz = t.z - P.z, d = Math.hypot(dx, dz) || .01;
    if (t.feet !== undefined && Math.abs(t.feet - P.y) > 1.8 && Math.abs(t.y - (P.y + 1)) > 1.8) continue;
    if (d < reach + (t.r || .6) && (dx * f.x + dz * f.z) / d > cos) {
      any = true; hitTarget(t, dmg, new THREE.Vector3(t.x - dx / d * Math.min(t.r, 1.5) * .5, t.y, t.z - dz / d * Math.min(t.r, 1.5) * .5), { kind: 'melee', gun: P.gun, n: 1, dir: { x: dx / d, z: dz / d }, push });
    }
  }
  hook('onShot', 'sabre', GUNS.sabre);
  if (any) P.shake = Math.max(P.shake, .1);
  return any;
}

/* each frame: timers, reloads, the gun in your hands bobbing and kicking */
function updateWeapons(dt, moving) {
  const G = gunDef();
  P.cd -= dt; P.stabCd -= dt; P.swingCd -= dt; if (P.stab > 0) P.stab -= dt; P.swap = Math.max(0, P.swap - dt); if (P.throwT > 0) P.throwT -= dt;
  if (P.swing > 0) { P.swing -= dt; hook('onSwing', 1 - P.swing / GUNS.sabre.swing); if (!P.swung && P.swing < GUNS.sabre.swing - .1) { P.swung = true; meleeArc(GUNS.sabre.reach, GUNS.sabre.arc, GUNS.sabre.dmg, GUNS.sabre.push); } }
  if (corkT > 0 && (corkT -= dt) <= 0) vmCork.visible = true;
  if (pumpT > 0) pumpT -= dt;
  if (flashT <= 0) { flashMesh.visible = false; vmFlash.intensity = 0; }
  if (P.reload > 0 && (P.reload -= dt) <= 0) { P.reload = 0; P.mags[P.gun] += KIT.take(P.gun, G.mag - P.mags[P.gun]); if (P.gun === 'cannon') vmBall.visible = true; updHud(); }
  if (firing && hook('canShoot') !== false) fire();
  P.kick = Math.max(0, P.kick - dt * 7);
  spinV = Math.max(0, spinV - dt * 40); vmSpin.rotation.z += spinV * dt;
  if (G.kind === 'lob' && P.swap <= 0 && P.reload <= 0 && !KIT.aiming) { const a = lobLaunch(); ARMS.showArc(a.o, a.v, 20, G.splash); }
  else if (!KIT.aiming) ARMS.hideArc();
  // the gun in your hands
  const rl = P.reload > 0 && !isMelee(P.gun) ? Math.sin((1 - P.reload / G.reload) * Math.PI) : 0;
  const st = P.stab > 0 ? Math.sin((1 - P.stab / .28) * Math.PI) : 0;
  const vmG = VM[P.gun];
  if (vmG && !isMelee(P.gun)) {
    vmG.position.set(GUNPOS.x - st * .12 + Math.cos(P.bob * .5) * .012 * moving, GUNPOS.y + st * .08 + Math.abs(Math.sin(P.bob * .5)) * .015 * moving - rl * .22 - P.swap * .8 - (P.throwT > 0 ? .25 : 0), GUNPOS.z + P.kick * .09 - st * .35);
    vmG.rotation.set(P.kick * .18 + rl * .9 - st * .1, st * .25, rl * .3);
    if (G.kind === 'lob') vmG.position.y -= ARMS.aimK * .16; // keep the barrel low so the arc stays in view
  }
  vmPump.position.z = -.3 + (pumpT > 0 ? Math.sin((1 - pumpT / GUNS.popgun.cd) * Math.PI) * .12 : 0);
  if (P.throwT > 0) { const u = 1 - P.throwT / .35; vmOrn.visible = true; vmOrn.position.set(-.25 + u * .2, -.25 + Math.sin(u * Math.PI) * .25, -.5 - u * .4); } else vmOrn.visible = false;
  const off = ARSENAL.offhand && !isMelee(P.gun); // the sabre comes from the left, the gun stays in the right hand
  if (off) VM.sabre.visible = P.swing > 0 && state !== 'cut';
  if (P.swing > 0) {
    const sw = 1 - P.swing / GUNS.sabre.swing, e = Math.sin(sw * Math.PI), m = off ? -1 : 1;
    VM.sabre.position.set(m * (SABREPOS.x - sw * .6), SABREPOS.y + .12 + e * .1, SABREPOS.z - e * .12);
    sabre.rotation.set(-.2 - e * .3, -m * sw * .4, m * (1.5 - sw * 2.6));
    swishM.opacity = e * .45; swishFx.rotation.z = off ? -sw * 1.6 : Math.PI + sw * 1.6; swishFx.visible = true;
    if (off && vmG) vmG.position.y -= .12;
  } else {
    VM.sabre.position.set(SABREPOS.x + Math.cos(P.bob * .5) * .012 * moving, SABREPOS.y - P.swap * .8 + Math.abs(Math.sin(P.bob * .5)) * .015 * moving, SABREPOS.z);
    sabre.rotation.set(-.9, 0, .25); swishFx.visible = false;
  }
}
NUT.on('throw', () => { P.throwT = .35; });
NUT.on('pause', () => { firing = false; });

/* the HUD: rounds in the gun, the gun's name, and (with LEVEL.hud.weapons) the list of what you carry */
NUT.on('hud', () => {
  const G = gunDef(), melee = isMelee(P.gun), a = $('ammo');
  $('ammoN').textContent = melee ? '' : P.mags[P.gun];
  $('magS').textContent = melee ? '' : ' / ' + G.mag;
  $('ammoS').textContent = P.reload > 0 ? 'reloading' : G.name;
  a.classList.toggle('dry', !melee && P.mags[P.gun] === 0 && !KIT.canReload(P.gun));
  if (HUDC.weapons) $('wpn').innerHTML = ARSENAL.guns.map((g, i) => P.has[g] ? (g === P.gun ? `<b>${i + 1} ${GUNS[g].name}</b>` : `${i + 1} ${GUNS[g].name}`) : '').filter(Boolean).join('<br>');
});
