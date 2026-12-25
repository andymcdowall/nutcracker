/* engine/bodies.js: the rat and mouse body that every enemy wears, shared or mission-only, and the gear that several of
   them carry. A mission keeps only what is truly its own enemy's: its hat or prop, its colour and how it behaves.
   The look is the concept art's: an upright, hunched little soldier with a big head, big ears and big shiny eyes.

   critter(kind, o): kind 'rat' or 'mouse'. o: { col (fur), s (scale), eyeM (eye material), bare (no fur or eye glow: for
     baking into crowds), belly (colour) }. Faces +z with its feet at y = 0, about 1.6 tall at s = 1. Returns
     { g, body, head, hatAt, handR, handL, back, chest, legs, feet, arms, tail, eyes, xs, tongue, bits, kind }:
       g      the outer group, scaled by o.s: the mission moves and turns it
       body   everything else: a mission bobs, leans, squashes and topples it (its pivot is between the feet)
       head   turns to look; hatAt sits on top of it, for hats (y up)
       handR / handL  in each paw, for props; back between the shoulder blades; chest in front of the belly
       legs   two hip joints (feet is the same list, for missions that call them feet); leg.userData.y0 is the hip height
       eyes / xs / tongue   the eyes, the X eyes and the tongue for a death face (bits repeats them as eyes, xeyes, tongue, feet)
     The legs and arms swing on their own while the critter moves (see the walk below), on top of anything a mission does.
   critterFall(body, f, wobble): lays a body on its back as f goes 0 -> 1 (for a death).
   critterLie(body, on): curls a body up on its side asleep, or stands it back up.
   Gear: gearThimble(R) a brass thimble helmet; gearNeedle(R, len) a sewing-needle spear in the right paw;
     gearCap(R) a bottle-cap shield in the left paw; gearCarbine(R) the musket mouse's carbine (returns { gun, glint }, its muzzle
     at 0, .03, MUZZLE_Z in gun's frame); cherryBomb(parent) a cherry bomb with a lit fuse; CARBINE_AT where gearCarbine holds it.
   The shared enemies (tuning/foes.js): gruntBody(T), buildGrunt, buildMiner, buildBrute, buildShooter, buildBomber,
     isShared(T) / buildShared(T, o). gruntGeo(T) / bakeGrunt(R) merge one into a few vertex-coloured geometries for a crowd:
     { body, eyes, xs, tongue, tail, tailAt, foot, feetAt, cherryAt }. */
const CRIT = (() => {
  const C = THREE, tube = LOOK.tube, turn = g => g.rotateX(Math.PI / 2);
  // a head's snout: round at the back, tapering to a point along +z (r its radius, l its length)
  const snout = (r, l) => turn(LOOK.lathe([[0, -l * .1], [r * .8, -l * .05], [r, l * .12], [r * .86, l * .36], [r * .6, l * .62], [r * .3, l * .86], [0, l]], 28));
  const geo = {
    ball: new C.SphereGeometry(1, 32, 24), small: new C.SphereGeometry(1, 16, 12),
    ear: new C.CylinderGeometry(1, 1, .08, 32), shin: tube([[0, 0, 0], [0, -.17, -.05], [0, -.34, .01]], .075, .05, 10, 12),
    upper: tube([[0, 0, 0], [0, -.13, .03], [0, -.25, .07]], .066, .052, 8, 12), fore: tube([[0, 0, 0], [0, -.11, .05], [0, -.2, .1]], .052, .042, 8, 12),
    claw: new C.ConeGeometry(.013, .055, 6), tooth: new C.BoxGeometry(.04, .08, .02), brow: new C.BoxGeometry(.13, .032, .05),
    whisk: new C.CylinderGeometry(.003, .0015, .34, 4), xbar: new C.BoxGeometry(.03, .17, .03), tongue: new C.BoxGeometry(.08, .24, .025).translate(0, -.12, 0),
    snoutR: snout(.19, .46), snoutM: snout(.18, .3)
  };
  geo.tailR = tube([[0, 0, 0], [0, -.2, -.25], [.05, -.38, -.62], [.3, -.42, -.9], [.6, -.4, -.78], [.68, -.37, -.45]], .055, .008, 56, 8);
  geo.tailM = tube([[0, 0, 0], [0, -.2, -.22], [-.05, -.36, -.55], [-.28, -.4, -.78], [-.52, -.38, -.62], [-.56, -.35, -.36]], .04, .007, 56, 8);
  // the build of each body (s = 1): the rat lanky with a long snout and a long scaly tail, the mouse round with huge ears
  const kinds = {
    rat: { skin: 0xd98f9c, torso: [0, .78, 0, .4, .5, .36, .38], hip: .44, hipX: .17, head: [0, 1.2, .2], skull: [.27, .92, 1.04], snout: 'snoutR', ear: .17, eye: .078, tail: 'tailR', arm: [.3, 1.0, .12], teeth: 1 },
    mouse: { skin: 0xe99aac, torso: [0, .74, 0, .37, .45, .34, .26], hip: .42, hipX: .16, head: [0, 1.17, .14], skull: [.3, .95, 1], snout: 'snoutM', ear: .25, eye: .088, tail: 'tailM', arm: [.28, .96, .1], teeth: 0 }
  };
  const mats = {};
  const mat = (k, c, o) => mats[k + c] || (mats[k + c] = M(c, o));
  return { geo, kinds, mat, browM: M(0x1c1012, { roughness: .8 }), whiskM: M(0xf0e6d0, { roughness: .5 }), toothM: M(0xf3ead6, { roughness: .35 }),
    pupilM: B(0x120808), shineM: B(0xffffff), xM: B(0x140808), tongueM: M(0xff6f8c, { roughness: .5 }), clawM: M(0xf0e4c8, { roughness: .4 }) };
})();
const _critters = [];
function critter(kind, o = {}) {
  const K = CRIT.kinds[kind] || CRIT.kinds.rat, G = CRIT.geo, fur = o.col != null ? o.col : kind === 'mouse' ? 0x9a9298 : 0x4a3f42;
  const furM = CRIT.mat('fur', fur, { roughness: 1, envMapIntensity: .3 }), bellyC = o.belly != null ? o.belly : new THREE.Color(fur).lerp(new THREE.Color(0xf0dcc8), .45).getHex();
  const bellyM = CRIT.mat('belly', bellyC, { roughness: 1, envMapIntensity: .3 }), skinM = CRIT.mat('skin', K.skin, { roughness: .55 }), tailM = CRIT.mat('tail', K.skin, { roughness: .5, map: LOOK.tex.scales });
  const eyeM = o.eyeM || CRIT.mat('eye', 0xff2a30, { roughness: .12, metalness: .1, emissive: 0x8a0008, envMapIntensity: 1.2 });
  const fluff = (m, rep, len) => { if (!o.bare) LOOK.fur(m, undefined, rep, len); return m; };
  const part = (geo, m, parent, x, y, z, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) => { const p = new THREE.Mesh(geo, m); p.position.set(x, y, z); p.scale.set(sx, sy, sz); p.rotation.set(rx, ry, rz); parent.add(p); return p; };
  const grp = (parent, x, y, z, rx = 0, ry = 0, rz = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.set(rx, ry, rz); parent.add(g); return g; };
  const g = new THREE.Group(), body = grp(g, 0, 0, 0), R = { g, body, kind, eyes: [], xs: [], arms: [], legs: [] };
  // the body: a pear, hunched forward, with a pale belly
  const [tx, ty, tz, sx, sy, sz, lean] = K.torso;
  fluff(part(G.ball, furM, body, tx, ty, tz, sx, sy, sz, lean), 30, .05);
  fluff(part(G.ball, bellyM, body, tx, ty - .03, tz + sz * .52, sx * .76, sy * .8, sz * .54, lean), 30, .03); // stands a little proud of the body, so the two never flicker
  R.chest = grp(body, 0, ty - .02, tz + sz + .02); R.back = grp(body, 0, ty + .12, tz - sz * .9);
  // legs: a round haunch, a thin shin and a long pink foot, hinged at the hip
  for (const s of [-1, 1]) {
    const hip = grp(body, s * K.hipX, K.hip, -.02); hip.userData.y0 = K.hip; const sw = grp(hip, 0, 0, 0); hip.userData.swing = sw;
    fluff(part(G.ball, furM, sw, 0, -.02, -.03, .16, .19, .2), 20, .04);
    fluff(part(G.shin, furM, sw, 0, -.08, -.04), 14, .02);
    const foot = grp(sw, 0, -K.hip + .035, .06);
    part(G.small, skinM, foot, 0, 0, 0, .075, .04, .17);
    for (const k of [-1, 0, 1]) part(G.small, skinM, foot, k * .04, -.005, .15, .025, .02, .03);
    R.legs.push(hip);
  }
  R.feet = R.legs;
  // arms: upper arm and forearm in the fur, pink paws with little claws
  const [ax, ay, az] = K.arm;
  for (const s of [-1, 1]) {
    const sh = grp(body, s * ax, ay, az, -.35, 0, s * .12); const sw = grp(sh, 0, 0, 0); sh.userData.swing = sw;
    fluff(part(G.upper, furM, sw, 0, 0, 0), 14, .025);
    const el = grp(sw, 0, -.25, .07, -.55);
    fluff(part(G.fore, furM, el, 0, 0, 0), 14, .02);
    const paw = grp(el, 0, -.22, .11); part(G.small, skinM, paw, 0, 0, 0, .055, .06, .05);
    for (const k of [-1, 0, 1]) part(G.claw, CRIT.clawM, paw, k * .022, -.05, .03, 1, 1, 1, Math.PI * .85);
    R.arms.push(sh); R[s < 0 ? 'handL' : 'handR'] = paw;
  }
  // the head: a big round skull running into a snout, big round ears, big glossy eyes with a pupil and a catch light
  const head = R.head = grp(body, ...K.head);
  const [sr, ssy, ssz] = K.skull;
  fluff(part(G.ball, furM, head, 0, 0, 0, sr, sr * ssy, sr * ssz), 22, .03);
  fluff(part(G[K.snout], furM, head, 0, -.05, sr * .55), 18, .018);
  const tipZ = sr * .55 + (K.snout === 'snoutR' ? .46 : .3);
  part(G.small, skinM, head, 0, -.04, tipZ, .045, .04, .04);
  for (const s of [-1, 1]) {
    const ear = grp(head, s * sr * .72, sr * .78, -.03, 0, s * .35, s * .45);
    fluff(part(G.ear, furM, ear, 0, 0, 0, K.ear, 1, K.ear * 1.1, Math.PI / 2), 10, .01);
    part(G.ear, skinM, ear, 0, -.003, .012, K.ear * .74, 1, K.ear * .82, Math.PI / 2);
    const ex = s * sr * .42, ey = sr * .22, ez = sr * .78;
    const eye = part(G.ball, eyeM, head, ex, ey, ez, K.eye, K.eye * 1.08, K.eye * .8);
    part(G.small, CRIT.pupilM, eye, 0, -.05, .82, .42, .52, .3); part(G.small, CRIT.shineM, eye, -.32, .38, .86, .18, .18, .1);
    if (!o.bare) { const gl = glowSprite(0xff3030, K.eye * 4.5, .55); gl.position.set(ex, ey, ez + .04); head.add(gl); }
    R.eyes.push(eye);
    part(G.brow, CRIT.browM, head, ex, ey + K.eye * 1.25, ez + .02, 1, 1, 1, .25, 0, s * .4);
    const xg = grp(head, ex, ey, ez + K.eye * .7, 0, s * .4, 0); xg.visible = false; [.785, -.785].forEach(a => part(G.xbar, CRIT.xM, xg, 0, 0, 0, 1, 1, 1, 0, 0, a)); R.xs.push(xg);
    for (const k of [-1, 0, 1]) part(G.whisk, CRIT.whiskM, head, s * .16, -.06 + k * .025, tipZ - .1, 1, 1, 1, 0, s * .35, Math.PI / 2 + s * k * .16);
  }
  if (K.teeth) for (const s of [-1, 1]) part(G.tooth, CRIT.toothM, head, s * .022, -.14, tipZ - .1, 1, 1, 1, .12);
  else for (const s of [-1, 1]) part(G.tooth, CRIT.toothM, head, s * .02, -.12, tipZ - .07, .8, .7, 1, .1);
  R.tongue = part(G.tongue, CRIT.tongueM, head, .03, -.12, tipZ - .12, 1, 1, 1, .2); R.tongue.visible = false;
  R.hatAt = grp(head, 0, sr * ssy * .9, -.02, -.12);
  // the tail: bare and scaly, curling round behind
  R.tail = grp(body, 0, .52, -.3); part(G[K.tail], tailM, R.tail, 0, 0, 0);
  R.bits = { eyes: R.eyes, xeyes: R.xs, tongue: R.tongue, feet: R.feet };
  g.scale.setScalar(o.s || 1); LOOK.cast(g);
  if (!o.bare) { R.walk = { last: null, ph: Math.random() * 6, amp: 0 }; _critters.push(R); }
  return R;
}
/* the walk: legs and arms swing, the tail sways, whenever a critter's group is moving (any mission, no code of its own) */
const _cw = new THREE.Vector3();
NUT.on('frame', dt => {
  if (!dt) return;
  for (let i = _critters.length - 1; i >= 0; i--) {
    const R = _critters[i], W = R.walk;
    if (!R.g.parent) { if ((W.gone = (W.gone || 0) + 1) > 900) _critters.splice(i, 1); continue; } // left the world: forget it after a while
    W.gone = 0; R.g.getWorldPosition(_cw);
    const s = R.g.scale.x || 1, sp = W.last ? Math.hypot(_cw.x - W.last.x, _cw.z - W.last.z) / dt / s : 0;
    (W.last || (W.last = new THREE.Vector3())).copy(_cw);
    W.amp += ((sp > .3 ? Math.min(1, sp / 4) : 0) - W.amp) * Math.min(1, dt * 8); W.ph += dt * (4 + Math.min(sp, 12) * 1.1);
    const a = W.amp, sw = Math.sin(W.ph);
    R.legs[0].userData.swing.rotation.x = sw * .8 * a; R.legs[1].userData.swing.rotation.x = -sw * .8 * a;
    R.arms[0].userData.swing.rotation.x = -sw * .6 * a; R.arms[1].userData.swing.rotation.x = sw * .6 * a;
    R.tail.rotation.y = Math.sin(W.ph * .5) * (.15 + .25 * a);
  }
});
function critterFall(body, f, wobble = 0) { body.rotation.set(-f * Math.PI / 2, 0, wobble); body.position.set(0, f * .32, 0); }
function critterLie(body, on) { if (on) { body.rotation.set(0, 0, 1.45); body.position.set(.1, .3, 0); } else { body.rotation.set(0, 0, 0); body.position.set(0, 0, 0); } }

/* ---------- gear several enemies carry ---------- */
const GEAR = {
  thimble: { cup: new THREE.CylinderGeometry(.17, .2, .22, 28), rim: new THREE.TorusGeometry(.2, .018, 8, 28), m: M(0xd8a64e, { metalness: .9, roughness: .35, map: LOOK.tex.dimple, bumpMap: LOOK.tex.dimple, bumpScale: .02, envMapIntensity: 1.3 }) },
  needle: { m: M(0xdfe4ec, { metalness: .85, roughness: .22, envMapIntensity: 1.5 }), thread: M(0xc8202a, { roughness: .8 }) },
  cap: { m: M(0xb81f24, { roughness: .4, metalness: .3 }), face: M(0xffffff, { roughness: .4, map: canvasTex(256, 256, g => {
    g.fillStyle = '#b81f24'; g.beginPath(); g.arc(128, 128, 128, 0, TAU); g.fill();
    for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(90,45,20,${.15 + Math.random() * .3})`; g.beginPath(); g.arc(Math.random() * 256, Math.random() * 256, 3 + Math.random() * 14, 0, TAU); g.fill(); }
    g.strokeStyle = '#f3ead6'; g.lineWidth = 12; g.beginPath(); g.arc(128, 128, 92, 0, TAU); g.stroke();
    g.fillStyle = '#f3ead6'; g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 22 : 52, a = -Math.PI / 2 + k * Math.PI / 5; g.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } g.fill();
  }) }) }
};
GEAR.cap.geo = (() => { const g = new THREE.CylinderGeometry(.22, .22, .05, 96), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); if (r > .18) { const k = 1 + .06 * Math.max(0, Math.sin(Math.atan2(z, x) * 21)); p.setX(i, x * k); p.setZ(i, z * k); } } g.computeVertexNormals(); return g; })();
function gearThimble(R) { const h = new THREE.Group(); h.position.y = .02; h.rotation.z = .15; R.hatAt.add(h); mesh(GEAR.thimble.cup, GEAR.thimble.m, 0, .1, 0, h); mesh(GEAR.thimble.rim, GEAR.thimble.m, 0, 0, 0, h).rotation.x = Math.PI / 2; return h; }
function gearNeedle(R, len = 1.5) {
  const n = new THREE.Group(); n.rotation.set(.55, 0, -.1); R.handR.add(n); // held upright as the arm hangs
  mesh(new THREE.CylinderGeometry(.016, .02, len * .86, 12), GEAR.needle.m, 0, len * .28, 0, n);
  mesh(new THREE.ConeGeometry(.016, len * .16, 12), GEAR.needle.m, 0, len * .79, 0, n);
  mesh(new THREE.TorusGeometry(.022, .008, 6, 18), GEAR.needle.m, 0, -len * .17, 0, n).scale.set(1, 2, 1);
  mesh(LOOK.tube([[0, -len * .17, 0], [.04, -len * .22, .02], [.02, -len * .32, -.02], [.05, -len * .4, .01]], .008, .006, 14, 6), GEAR.needle.thread, 0, 0, 0, n);
  return n;
}
function gearCap(R) { const c = new THREE.Group(); c.position.set(-.02, 0, .1); c.rotation.set(.9, -.25, 0); c.scale.setScalar(1.3); R.handL.add(c); mesh(GEAR.cap.geo, GEAR.cap.m, 0, 0, 0, c).rotation.x = Math.PI / 2; mesh(new THREE.CircleGeometry(.21, 48), GEAR.cap.face, 0, 0, .027, c); return c; }

const gruntBody = T => (T && T.body) || LEVEL.grunt || 'rat';
function buildGrunt(T, o = {}) {
  const R = critter(gruntBody(T), { col: T.col, s: T.s, eyeM: o.eyeM, bare: o.bare });
  if (o.helmet) R.hat = gearThimble(R);
  if (o.shield) R.shield = gearCap(R);
  if (o.spear) R.spear = gearNeedle(R, o.spear === true ? 1.5 : o.spear);
  return R;
}
const _gruntGeo = {};
/* bake a model built by critter() into vertex-coloured geometry: the body (with the head, arms and anything worn) in one piece;
   eyes, X eyes, tongue, tail and one leg each apart, so a mission can still animate them */
function bakeGrunt(R) {
  const s0 = R.g.scale.x; R.g.scale.setScalar(1); R.g.position.set(0, 0, 0); R.g.rotation.set(0, 0, 0); R.g.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(R.body.matrixWorld).invert(), c = new THREE.Color();
  const own = new Set(), mark = o => o.traverse(m => { if (m.isMesh) own.add(m); });
  [...R.eyes, ...R.xs, R.tongue, R.tail, ...R.feet, ...(R.apart || [])].forEach(mark);
  const merge = (meshes, rel) => { // keeps each part's own smooth normals, so the merged crowd isn't faceted
    const pos = [], nor = [], cols = [];
    for (const m of meshes) {
      const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(), mx = new THREE.Matrix4().multiplyMatrices(rel(m), m.matrixWorld);
      if (!g.attributes.normal) g.computeVertexNormals();
      g.applyMatrix4(mx); c.copy(m.material.color);
      const a = g.attributes.position.array, n = g.attributes.normal.array;
      for (let i = 0; i < a.length; i++) { pos.push(a[i]); nor.push(n[i]); }
      for (let i = 0; i < a.length / 3; i++) cols.push(c.r, c.g, c.b);
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    out.computeBoundingSphere(); return out;
  };
  const meshesOf = o => { const l = []; o.traverse(m => { if (m.isMesh && !m.userData.shell) l.push(m); }); return l; };
  const inBody = () => inv, local = o => () => new THREE.Matrix4().copy(o.matrixWorld).invert();
  const body = []; R.body.traverse(m => { if (m.isMesh && !own.has(m) && !m.userData.shell) body.push(m); });
  const tp = R.tail.getWorldPosition(new THREE.Vector3());
  const out = {
    body: merge(body, inBody), eyes: merge(R.eyes.flatMap(meshesOf), inBody), xs: merge(R.xs.flatMap(meshesOf), inBody), tongue: merge([R.tongue], inBody),
    tail: merge(meshesOf(R.tail), () => new THREE.Matrix4().makeTranslation(-tp.x, -tp.y, -tp.z)), tailAt: [tp.x, tp.y, tp.z, 0], // in the body's frame, wherever the tail hangs
    foot: merge(meshesOf(R.feet[0]), local(R.feet[0])), feetAt: R.feet.map(f => [f.position.x, f.position.y, f.position.z]),
    cherryAt: R.cherry ? R.cherry.getWorldPosition(new THREE.Vector3()).toArray() : undefined
  };
  R.g.scale.setScalar(s0); return out;
}
function gruntGeo(T) {
  const key = (T.brute ? 'brute' : T.shooter ? (T.captain ? 'captain' : 'shooter') : T.bomber ? 'bomber' : T.miner ? 'miner' + gruntBody(T) : gruntBody(T)) + T.col; if (_gruntGeo[key]) return _gruntGeo[key];
  const R = buildShared(T, { bare: true }); R.xs.forEach(x => x.visible = true);
  return _gruntGeo[key] = bakeGrunt(R);
}
/* the miner: a miner's cap with a candle stub; it never fights, so its paws are empty */
const _minerMats = { cap: M(0x3a2a1a, { roughness: .9 }), brim: M(0x2e2014), candle: M(0xf3ecd8), wick: B(0x1a1410) };
const _minerGeo = { cap: new THREE.SphereGeometry(.3, 24, 10, 0, TAU, 0, Math.PI / 2), brim: new THREE.CylinderGeometry(.4, .4, .04, 28),
  candle: new THREE.CylinderGeometry(.055, .055, .2, 12), wick: new THREE.CylinderGeometry(.012, .012, .06, 4) };
function buildMiner(T, o = {}) {
  const R = buildGrunt(T, o), hat = new THREE.Group(); hat.position.set(0, -.04, .02); R.hatAt.add(hat);
  mesh(_minerGeo.brim, _minerMats.brim, 0, 0, .04, hat);
  mesh(_minerGeo.cap, _minerMats.cap, 0, 0, 0, hat).scale.set(1, .8, 1.1);
  mesh(_minerGeo.candle, _minerMats.candle, 0, .2, .26, hat).rotation.x = .25;
  mesh(_minerGeo.wick, _minerMats.wick, 0, .32, .29, hat);
  R.hat = hat; return R;
}
/* the brute rat: the rat body, bigger, with a thimble helmet and a needle spear */
function buildBrute(T, o = {}) { return buildGrunt(Object.assign({}, T, { body: 'rat' }), Object.assign({ helmet: true, spear: 1.6 }, o)); }
/* any of the shared enemies (tuning/foes.js), whichever it is; the plain grunt wears a thimble and carries a bottle-cap shield */
const isShared = T => !!(T && (T.grunt || T.miner || T.brute || T.shooter || T.bomber));
const buildShared = (T, o = {}) => T.miner ? buildMiner(T, o) : T.brute ? buildBrute(T, o) : T.shooter ? buildShooter(T, o) : T.bomber ? buildBomber(T, o) : buildGrunt(T, Object.assign({ helmet: true, shield: true }, o));
/* the musket mouse: shako and a carbine like yours (steel barrel, wooden stock, brass bands), held at the hip in both paws */
const MUZZLE_Z = .78, CARBINE_AT = [.14, .72, .2];
const _shooterMats = { shako: M(0x1d2a5a, { roughness: .4 }), peak: M(0x10162e), plume: M(0xd4213a), gold: M(0xe8b84a, { metalness: .6, roughness: .35 }), yellow: M(0xffd60a, { roughness: .6 }),
  steel: M(0x3a3f4a, { metalness: .7, roughness: .35 }), wood: M(0x6a3a1a) };
const _shooterGeo = { shako: new THREE.CylinderGeometry(.2, .22, .34, 24), peak: new THREE.BoxGeometry(.3, .03, .14), plume: new THREE.SphereGeometry(.06, 12, 8),
  fringe: new THREE.CylinderGeometry(.215, .215, .06, 24, 1, true), barrel: new THREE.CylinderGeometry(.035, .042, .62, 12), stock: new THREE.BoxGeometry(.09, .12, .5),
  butt: new THREE.BoxGeometry(.1, .2, .16), band: new THREE.CylinderGeometry(.055, .055, .04, 12) };
function gearShako(R, captain) {
  const G_ = _shooterGeo, Mt = _shooterMats, hat = new THREE.Group(); hat.position.set(0, .12, 0); R.hatAt.add(hat);
  mesh(G_.shako, Mt.shako, 0, 0, 0, hat); mesh(G_.peak, Mt.peak, 0, -.15, .17, hat); mesh(G_.plume, Mt.plume, 0, .21, .1, hat);
  if (captain) { mesh(G_.fringe, Mt.yellow, 0, .15, 0, hat); mesh(G_.plume, Mt.yellow, 0, .23, .1, hat).scale.setScalar(1.3); } // a bright yellow fringe, so a captain reads at a glance
  return hat;
}
function gearCarbine(R) {
  const G_ = _shooterGeo, Mt = _shooterMats, gun = new THREE.Group(); gun.position.set(...CARBINE_AT); R.body.add(gun);
  mesh(G_.barrel, Mt.steel, 0, .03, .45, gun).rotation.x = Math.PI / 2;
  mesh(G_.stock, Mt.wood, 0, -.01, .12, gun); mesh(G_.butt, Mt.wood, 0, -.06, -.17, gun);
  [.3, .55].forEach(z => mesh(G_.band, Mt.gold, 0, .03, z, gun).rotation.x = Math.PI / 2);
  const gl = glowSprite(0xff4a30, .8, 1); gl.position.set(0, .03, MUZZLE_Z); gl.visible = false; gun.add(gl);
  // both paws on the gun: the arms reach forward to it
  R.arms.forEach((a, k) => a.rotation.set(-.95, 0, k ? -.35 : .5));
  return { gun, glint: gl };
}
function buildShooter(T, o = {}) {
  const R = buildGrunt(Object.assign({}, T, { body: 'mouse' }), o), c = gearCarbine(R);
  R.hat = gearShako(R, T.captain); R.bits.glint = c.glint; R.bits.muzzle = c.gun; return R;
}
/* the bomber: a cherry bomb on its back with a lit fuse */
const CHERRY_GEO = new THREE.SphereGeometry(.3, 20, 14), _cherryMats = { bomb: M(0xc8142a, { roughness: .45 }), fuse: M(0x2a2a2a) };
function cherryBomb(parent, at = [0, 1.3, -.35]) {
  const c = new THREE.Group(); c.position.set(...at); parent.add(c);
  mesh(CHERRY_GEO, _cherryMats.bomb, 0, 0, 0, c); mesh(new THREE.CylinderGeometry(.03, .03, .3, 6), _cherryMats.fuse, .05, .42, 0, c).rotation.z = -.3;
  const spark = glowSprite(0xffa030, .7, 1); spark.position.set(.1, .6, 0); c.add(spark);
  return { cherry: c, spark };
}
function buildBomber(T, o = {}) {
  const R = buildGrunt(Object.assign({}, T, { body: 'rat' }), o), cb = cherryBomb(R.back, [0, .12, -.18]);
  R.cherry = cb.cherry; R.spark = cb.spark; R.apart = [cb.cherry]; return R;
}
