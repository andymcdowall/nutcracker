/* engine/king.js: the Mouse King and the Rat King, one model for every fight that has one.
   kingModel(o) builds a crowned rat in robes: a flowing cape, a wavy flamberge sword, and o.heads heads on necks that point
   out in different directions and move on their own (look around, watch you, snap and hiss). The Rat King has seven, the
   Mouse King one. Options: heads (1 or 7), scale (rig units to the parent's: 1 = the battle's size, about 7.3 m tall),
   fur, belly, cape, capeGlow, eye (a material), shine (a glow on the great crown).
   Returns K:
     K.g      outer group: the mission moves, turns and scales it (rotation order YXZ)
     K.body   inner group: bob, lean and hit flash      K.rig: the model itself, feet at 0, facing +z
     K.heads  [{ g, i, sc, crowned, alive, eyes, xs, tongue, jaw, yaw }]; K.crown is the crowned head
     K.armR (sword arm), K.armL, K.legs, K.tail, K.sword, K.blade, K.cape, K.mats
     K.animate(dt, { look, legs, mood, track })   call every frame; look = a world point the heads watch,
        legs = true to walk the legs and swish the tail from how fast K.g moves, mood 'roar' | 'dead', track = every head watches
     K.swing(t) a sword cut   K.cast(t) the left arm throws   K.snap(h) one head snaps   K.roar(t)
     K.headAt(h, v) the world point to aim at on head h    K.headR(h) its hit radius in world units
     K.dropHead(h, scene) knocks a head off (it is reparented to scene so the mission can throw it) and leaves a stump
     K.deadFace(h) crossed-out eyes and tongue    K.reset() puts every head back
     K.dropFor(frac) the outer heads a health bar at frac should have lost: drops the most-hurt ones, returns the heads dropped
     K.mark(h, n) records damage done near head h, so the next head to fall is the one you shot at.
   kingBarTicks(n) marks the boss bar into n pieces (0 clears). */
const KING_HEADS7 = [
  { yaw: 0, pitch: .5, len: 1.1, sc: 1.25, crowned: 1, base: [0, 5.15, .35] },
  { yaw: -.75, pitch: .1, len: 1.75, sc: .92 }, { yaw: .75, pitch: .1, len: 1.75, sc: .92 },
  { yaw: -1.5, pitch: .55, len: 1.85, sc: .92 }, { yaw: 1.5, pitch: .55, len: 1.85, sc: .92 },
  { yaw: -2.4, pitch: .85, len: 1.7, sc: .9 }, { yaw: 2.4, pitch: .85, len: 1.7, sc: .9 }
];
const KING_HEAD1 = [{ yaw: 0, pitch: .45, len: 1.15, sc: 1.4, crowned: 1, base: [0, 5.15, .35] }];
/* one geometry from several, each placed by a matrix (draw calls are what phones feel) */
function kingMerge(parts) {
  let n = 0;
  const gs = parts.map(([g, m]) => { const q = g.index ? g.toNonIndexed() : g.clone(); q.applyMatrix4(m); n += q.attributes.position.count; return q; });
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3); let o = 0;
  for (const q of gs) { pos.set(q.attributes.position.array, o * 3); nor.set(q.attributes.normal.array, o * 3); o += q.attributes.position.count; q.dispose(); }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.computeBoundingSphere(); return out;
}
const kingMx = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
let KING_G = null;
function kingGeos() {
  if (KING_G) return KING_G;
  const C = THREE, PI2 = Math.PI / 2, ear = new C.CylinderGeometry(.3, .3, .06, 24), earIn = new C.CylinderGeometry(.21, .21, .07, 24);
  const crown = (r0, r1, h, y, n, pr, ph) => { const p = [[new C.CylinderGeometry(r0, r1, h, 32, 1, true), kingMx(0, y, -.05)]]; for (let k = 0; k < n; k++) { const a = k / n * 6.283; p.push([new C.ConeGeometry(pr, ph, 4), kingMx(Math.cos(a) * r0 * .95, y + h / 2 + ph / 2 - .02, Math.sin(a) * r0 * .95 - .05)]); p.push([new C.SphereGeometry(pr * .8, 10, 8), kingMx(Math.cos(a) * r0 * .95, y + h / 2 + ph - .02, Math.sin(a) * r0 * .95 - .05)]); } return kingMerge(p); };
  // the blade: a flamberge, its edges waving along its length (it lies along +z, flat side to the sides)
  const sh = new C.Shape(), N = 36, L = 3.5, left = [], right = [];
  for (let k = 0; k <= N; k++) { const t = k / N, c = Math.sin(t * Math.PI * 5.5) * .13 * (1 - t * .45), w = .2 * Math.pow(1 - t, .55) + .012; left.push([c - w, t * L]); right.push([c + w, t * L]); }
  sh.moveTo(left[0][0], left[0][1]); left.forEach(p => sh.lineTo(p[0], p[1])); right.reverse().forEach(p => sh.lineTo(p[0], p[1])); sh.lineTo(left[0][0], left[0][1]);
  const blade = new C.ExtrudeGeometry(sh, { depth: .07, bevelEnabled: false, curveSegments: 1 }); blade.translate(0, 0, -.035); blade.rotateX(PI2); blade.rotateZ(PI2); blade.translate(0, 0, .3);
  KING_G = {
    fur: kingMerge([[LOOK.lathe([[.55, -.75], [.53, -.55], [.45, -.3], [.34, -.05], [.22, .25], [.11, .55], [0, .75]], 24), kingMx(0, 0, .45, PI2)], [new C.SphereGeometry(.52, 24, 16), kingMx(0, .06, -.12)], [ear, kingMx(-.4, .45, 0, PI2)], [ear, kingMx(.4, .45, 0, PI2)]]),
    jaw: kingMerge([[new C.ConeGeometry(.3, 1.0, 16), kingMx(0, 0, .5, PI2, 0, 0, 1, 1, .6)]]),
    pink: kingMerge([[new C.SphereGeometry(.13, 14, 10), kingMx(0, 0, 1.2)], [earIn, kingMx(-.4, .45, .03, PI2)], [earIn, kingMx(.4, .45, .03, PI2)]]),
    eyes: kingMerge([[new C.SphereGeometry(.1, 16, 12), kingMx(-.22, .18, .62)], [new C.SphereGeometry(.1, 16, 12), kingMx(.22, .18, .62)]]),
    brows: kingMerge([-1, 1].map(s => [new C.BoxGeometry(.3, .07, .1), kingMx(s * .22, .32, .64, .2, 0, s * .4)])),
    teeth: kingMerge([[new C.BoxGeometry(.07, .15, .04), kingMx(-.05, -.2, .98)], [new C.BoxGeometry(.07, .15, .04), kingMx(.05, -.2, .98)]]),
    xs: kingMerge([-1, 1].flatMap(s => [[new C.BoxGeometry(.26, .05, .04), kingMx(s * .23, .19, .7, 0, 0, .785)], [new C.BoxGeometry(.26, .05, .04), kingMx(s * .23, .19, .7, 0, 0, -.785)]])),
    tongue: new C.BoxGeometry(.16, .04, .5),
    crown: crown(.42, .38, .38, .62, 5, .07, .26),
    great: crown(.5, .42, .55, .72, 7, .09, .36),
    gem: new C.SphereGeometry(.1, 14, 10),
    neck: new C.CylinderGeometry(.24, .34, 1, 18, 1, true).translate(0, .5, 0),
    stump: new C.CylinderGeometry(.25, .25, .08, 18).translate(0, .04, 0),
    blade,
    guard: kingMerge([[new C.BoxGeometry(1.0, .1, .16), kingMx(0, 0, .22)], [new C.SphereGeometry(.12, 12, 8), kingMx(-.52, .06, .22)], [new C.SphereGeometry(.12, 12, 8), kingMx(.52, .06, .22)], [new C.TorusGeometry(.17, .04, 8, 20, Math.PI), kingMx(0, .02, .22, 0, 0, Math.PI)]]),
    grip: new C.CylinderGeometry(.08, .08, .55, 12).rotateX(PI2).translate(0, 0, -.08),
    pommel: new C.SphereGeometry(.13, 14, 10)
  };
  return KING_G;
}
function kingModel(o = {}) {
  const G = kingGeos(), C = THREE;
  const mats = {
    fur: M(o.fur != null ? o.fur : 0x3a3038, { roughness: 1, envMapIntensity: .3 }), belly: M(o.belly != null ? o.belly : 0x6a5a62, { roughness: 1, envMapIntensity: .3 }), pink: M(0xc98a98, { roughness: .55 }), erm: M(0xffffff, { map: LOOK.tex.ermine, roughness: .9 }),
    tail: M(0xc98a98, { roughness: .5, map: LOOK.tex.scales }), brow: M(0x140a0c), robe: M(0xffffff, { map: LOOK.tex.fleur, roughness: .75, side: C.DoubleSide }),
    cape: M(o.cape != null ? o.cape : 0x5a1a6a, { side: C.DoubleSide, emissive: o.capeGlow || 0, map: LOOK.tex.weave, roughness: .8 }), lining: M(0xb0203a),
    gold: M(0xe8b84a, { metalness: .85, roughness: .3, side: C.DoubleSide, emissive: 0x1a1000, envMapIntensity: 1.4 }), steel: M(0xe6ecf6, { metalness: .7, roughness: .25, emissive: 0x15161a, side: C.DoubleSide, envMapIntensity: 1.6 }),
    gem: M(0xd4213a, { emissive: 0x500010, roughness: .1, metalness: .2 }), tooth: M(0xf3ead6, { roughness: .4 }), eye: o.eye || B(0xff2020, { fog: false }), x: B(0xf4f4f4), tongue: M(0xff6f8c), grip: M(0x3a1a12), stump: M(0x8a1a2a)
  };
  const g = new C.Group(), body = new C.Group(), rig = new C.Group(); g.rotation.order = 'YXZ'; g.add(body); body.add(rig); rig.scale.setScalar(o.scale || 1);
  const K = { g, body, rig, mats, heads: [], swingT: 0, swingD: 0, castT: 0, castD: 0, roarT: 0, walkPh: 0, last: null, lastYaw: 0, blow: 0, turnS: 0, t: Math.random() * 10 };
  // legs, body, collar, arms
  K.legs = [-1, 1].map(s => { const l = new C.Group(); l.position.set(s * .75, 2.0, 0); rig.add(l); LOOK.fur(mesh(new C.CylinderGeometry(.45, .38, 2.0, 18), mats.fur, 0, -1.0, 0, l), undefined, 14, .1); const f = mesh(new C.SphereGeometry(.5, 18, 12), mats.pink, 0, -2.0, .35, l); f.scale.set(1, .5, 1.8); return l; });
  LOOK.fur(mesh(new C.SphereGeometry(1, 32, 24), mats.fur, 0, 3.4, 0, rig), undefined, 30, .08).scale.set(1.5, 2.0, 1.2);
  LOOK.fur(mesh(new C.SphereGeometry(1, 32, 24), mats.belly, 0, 3.2, .7, rig), undefined, 30, .06).scale.set(1.05, 1.45, .6);
  // the royal robe from the concept art: purple velvet with gold fleurs over the body, open at the front to show the fur belly, a gold hem and gold edges
  const robeG = new C.LatheGeometry([[1.62, 1.55], [1.66, 1.75], [1.68, 2.6], [1.62, 3.6], [1.48, 4.4], [1.25, 4.9], [.95, 5.12]].map(([a, b]) => new C.Vector2(a, b)), 40, .5, Math.PI * 2 - 1); robeG.scale(1, 1, .9);
  K.robe = mesh(robeG, mats.robe, 0, 0, -.06, rig); K.robe.rotation.y = 0;
  const hem = mesh(new C.TorusGeometry(1.64, .07, 8, 48, Math.PI * 2 - 1), mats.gold, 0, 1.58, -.06, rig); hem.rotation.set(Math.PI / 2, 0, Math.PI / 2 + .5); hem.scale.set(1, .9, 1);
  for (const s of [-1, 1]) { const a = s < 0 ? .5 : -.5, edge = LOOK.tube([[1.64, 1.58], [1.68, 2.6], [1.62, 3.6], [1.48, 4.4], [1.25, 4.9], [.95, 5.12]].map(([r, y]) => [Math.sin(a) * r, y, Math.cos(a) * r * .9]), .06, .05, 30, 8); mesh(edge, mats.gold, 0, 0, -.06, rig); }
  mesh(new C.TorusGeometry(1.5, .1, 8, 40, 2.2), mats.gold, 0, 3.6, .2, rig).rotation.set(1.25, 0, -1.1 + Math.PI); // a gold chain across the chest
  const col = mesh(new C.TorusGeometry(1.2, .3, 14, 40), mats.erm, 0, 5.0, -.05, rig); col.rotation.x = Math.PI / 2;
  [-1, 1].forEach(s => mesh(new C.SphereGeometry(.2, 14, 10), mats.gold, s * 1.25, 4.95, -.9, rig)); // the cape's clasps
  const arm = (s) => { const a = new C.Group(); a.position.set(s * 1.5, 4.6, 0); rig.add(a); LOOK.fur(mesh(new C.CylinderGeometry(.3, .25, 2.0, 14), mats.fur, 0, -1.0, 0, a), undefined, 14, .07); mesh(new C.SphereGeometry(.36, 16, 12), mats.pink, 0, -2.05, 0, a); return a; };
  K.armL = arm(-1); K.armR = arm(1); K.armL.rotation.x = -.3; K.armR.rotation.x = -.6;
  K.sword = new C.Group(); K.sword.position.set(0, -2.05, 0); K.armR.add(K.sword);
  K.blade = mesh(G.blade, mats.steel, 0, 0, 0, K.sword); mesh(G.guard, mats.gold, 0, 0, 0, K.sword); mesh(G.grip, mats.grip, 0, 0, 0, K.sword); mesh(G.pommel, mats.gem, 0, 0, -.42, K.sword);
  // the tail: three joints, so it curls
  K.tail = new C.Group(); K.tail.position.set(0, .7, -.95); rig.add(K.tail); K.tail.rotation.x = -1.45;
  K.tailJ = []; let par = K.tail;
  [[.2, .15, 1.8], [.15, .09, 1.6], [.09, .04, 1.5]].forEach(([r0, r1, l], k) => { const j = new C.Group(); j.position.y = k ? (k === 1 ? 1.8 : 1.6) : 0; par.add(j); mesh(new C.CylinderGeometry(r1, r0, l, 12).translate(0, l / 2, 0), mats.tail, 0, 0, 0, j); K.tailJ.push(j); par = j; });
  // the cape: a cloth that hangs from the shoulders and streams back as he walks and turns
  const CW = 14, CH = 18, cg = new C.PlaneGeometry(1, 1, CW, CH), cp = cg.attributes.position, rest = new Float32Array(cp.count * 3), vv = new Float32Array(cp.count);
  for (let k = 0; k < cp.count; k++) {
    const u = cp.getX(k) + .5, v = .5 - cp.getY(k), x = (u - .5) * 3.6 * (1 + .3 * v), edge = Math.pow(Math.abs(u - .5) * 2, 2);
    rest[k * 3] = x; rest[k * 3 + 1] = 4.95 - v * 4.3; rest[k * 3 + 2] = -1.15 - v * .55 + edge * (1 - v) * .7; vv[k] = v;
  }
  cp.array.set(rest); cp.needsUpdate = true; cg.computeVertexNormals(); cg.computeBoundingSphere(); cg.boundingSphere.radius += 3;
  K.cape = mesh(cg, mats.cape, 0, 0, 0, rig); K.capeRest = rest; K.capeV = vv;
  // the heads, each on its own neck
  const UP = new C.Vector3(0, 1, 0);
  (o.heads === 1 ? KING_HEAD1 : KING_HEADS7).forEach((d, i) => {
    const base = new C.Vector3(...(d.base || [Math.sin(d.yaw) * .85, 5.05, Math.cos(d.yaw) * .6 + .05]));
    const hg = new C.Group(); hg.rotation.order = 'YXZ'; hg.scale.setScalar(d.sc); rig.add(hg);
    LOOK.fur(mesh(G.fur, mats.fur, 0, 0, 0, hg), undefined, 22, .05); mesh(G.pink, mats.pink, 0, 0, 0, hg); mesh(G.teeth, mats.tooth, 0, 0, 0, hg); mesh(G.brows, mats.brow, 0, 0, 0, hg);
    const jaw = mesh(G.jaw, mats.fur, 0, -.25, 0, hg);
    const eyes = [mesh(G.eyes, mats.eye, 0, 0, 0, hg)], xs = [mesh(G.xs, mats.x, 0, 0, 0, hg)]; xs[0].visible = false;
    const tongue = mesh(G.tongue, mats.tongue, .1, -.3, 1.0, hg); tongue.visible = false;
    mesh(d.crowned ? G.great : G.crown, mats.gold, 0, 0, 0, hg);
    if (d.crowned) mesh(G.gem, mats.gem, 0, .74, .45, hg);
    let shine = null; if (d.crowned && o.shine) { shine = glowSprite(0xffd060, 2.6, 0); shine.position.set(0, .75, 0); hg.add(shine); }
    const neck = LOOK.fur(mesh(G.neck, mats.fur, base.x, base.y, base.z, rig), undefined, 14, .06), stump = mesh(G.stump, mats.stump, 0, 0, 0, rig); stump.visible = false;
    K.heads.push({ g: hg, i, sc: d.sc, crowned: !!d.crowned, alive: true, eyes, xs, tongue, jaw, shine, neck, stump, base, yaw: d.yaw, pitch: d.pitch, len: d.len, dmg: 0,
      oy: 0, op: 0, ty: 0, tp: 0, mode: 'look', mt: Math.random() * 1.5, jawA: 0, lunge: 0, ph: Math.random() * 6.283, pos: new C.Vector3() });
  });
  K.crown = K.heads.find(h => h.crowned);
  const tv = new C.Vector3(), dv = new C.Vector3(), wp = new C.Vector3();
  const pose = (h, T) => { // where the neck puts the head this frame (rig units)
    const sy = Math.sin(T * 1.1 + h.ph) * .1, sp = Math.sin(T * 1.3 + h.ph * 1.7) * .08, yw = h.yaw + sy, pt = h.pitch + sp;
    dv.set(Math.sin(yw) * Math.cos(pt), Math.sin(pt), Math.cos(yw) * Math.cos(pt));
    h.pos.copy(h.base).addScaledVector(dv, h.len);
    if (h.lunge) { const fy = h.yaw + h.oy, fp = h.pitch + h.op; h.pos.x += Math.sin(fy) * Math.cos(fp) * h.lunge; h.pos.y += Math.sin(fp) * h.lunge; h.pos.z += Math.cos(fy) * Math.cos(fp) * h.lunge; }
  };
  const setNeck = (h, to, len) => { dv.subVectors(to, h.base); const l = len || dv.length(); h.neck.quaternion.setFromUnitVectors(UP, dv.normalize()); h.neck.scale.set(1, l, 1); return l; };
  K.animate = (dt, a = {}) => {
    const T = (K.t += dt), mood = K.roarT > 0 ? 'roar' : a.mood;
    if (K.roarT > 0) K.roarT -= dt;
    // how fast and which way the whole king is moving, for the cape and the legs
    g.updateMatrixWorld(true); wp.setFromMatrixPosition(g.matrixWorld);
    const ws = g.scale.x * rig.scale.x || 1, yaw = g.rotation.y;
    let spd = 0, turn = 0;
    if (K.last && dt > 0) { spd = Math.hypot(wp.x - K.last.x, wp.z - K.last.z) / dt / ws; let dy = yaw - K.lastYaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); turn = dy / dt; }
    K.last = (K.last || new C.Vector3()).copy(wp); K.lastYaw = yaw;
    const k = Math.min(1, dt * 3);
    K.blow += (Math.min(2.5, spd / 4) - K.blow) * k; K.turnS += (Math.max(-3, Math.min(3, turn)) - K.turnS) * k;
    // the cape
    const arr = K.cape.geometry.attributes.position.array, R = K.capeRest, V = K.capeV, bl = K.blow, tn = K.turnS;
    for (let n = 0, c = V.length; n < c; n++) {
      const v = V[n], x = R[n * 3], v15 = v * Math.sqrt(v), rip = Math.sin(T * 5 - v * 4 + x * .8) * (.07 + bl * .08) * v;
      const back = bl * .75 * v15 + rip, side = -tn * .35 * v15 + Math.sin(T * 3.3 - v * 3 + x) * .05 * v;
      arr[n * 3] = x + side; arr[n * 3 + 1] = R[n * 3 + 1] + back * .45 * v; arr[n * 3 + 2] = R[n * 3 + 2] - back;
    }
    K.cape.geometry.attributes.position.needsUpdate = true;
    // legs and tail
    if (a.legs) {
      K.walkPh += dt * Math.min(spd, 8) * 1.2; if (spd < .2) K.walkPh *= Math.max(0, 1 - dt * 6);
      K.legs.forEach((l, n) => l.rotation.x = Math.sin(K.walkPh + n * Math.PI) * .6 * Math.min(1, spd / 2));
      K.tail.rotation.y = Math.sin(T * 3) * .4;
    }
    K.tailJ.forEach((j, n) => { j.rotation.x = n ? .35 + Math.sin(T * 2.2 + n) * .2 : 0; j.rotation.z = n ? Math.sin(T * 1.7 + n * 1.3) * .35 : 0; });
    // the sword arm and the throwing arm, when the model plays them itself
    if (K.swingT > 0) { K.swingT -= dt; const u = 1 - Math.max(0, K.swingT) / K.swingD; if (u < .45) { const e = u / .45; K.armR.rotation.set(-.6 - e * 2.1, e * .9, 0); } else { const e = Math.min(1, (u - .45) / .3); K.armR.rotation.set(-2.7 + e * 2.2, .9 - e * 1.9, 0); } if (K.swingT <= 0) K.armR.rotation.set(-.6, 0, 0); }
    if (K.castT > 0) { K.castT -= dt; const u = 1 - Math.max(0, K.castT) / K.castD; K.armL.rotation.x = u < .6 ? -.3 - u / .6 * 2.5 : -2.8 + (u - .6) / .4 * 2.5; if (K.castT <= 0) K.armL.rotation.x = -.3; }
    // the heads: each looks about on its own, watches you, snaps and hisses
    let look = null; if (a.look) { rig.updateMatrixWorld(true); look = rig.worldToLocal(tv.copy(a.look)); }
    for (const h of K.heads) {
      if (!h.alive) { // a stump on a shortened neck
        dv.set(Math.sin(h.yaw) * Math.cos(h.pitch), Math.sin(h.pitch), Math.cos(h.yaw) * Math.cos(h.pitch));
        h.pos.copy(h.base).addScaledVector(dv, .5); dv.x += Math.sin(T * 7 + h.ph) * .1; h.pos.copy(h.base).addScaledVector(dv.normalize(), .5);
        setNeck(h, h.pos); h.stump.position.copy(h.pos); h.stump.quaternion.copy(h.neck.quaternion); continue;
      }
      h.mt -= dt;
      if (mood === 'dead') { h.ty = Math.sin(h.ph) * .4; h.tp = -h.pitch - .5; h.jawA += (.5 - h.jawA) * Math.min(1, dt * 4); h.lunge *= .9; }
      else if (mood === 'roar') { h.ty = Math.sin(T * 2 + h.ph) * .2; h.tp = .7 - h.pitch * .5; h.jawA += (.85 - h.jawA) * Math.min(1, dt * 8); h.lunge *= .9; }
      else {
        if (h.mt <= 0) {
          const r = Math.random(), one = K.heads.length === 1;
          if (r < (one ? .6 : .38)) { h.mode = 'track'; h.mt = 1.5 + Math.random() * 1.6; }
          else if (r < (one ? .82 : .76)) { h.mode = 'look'; h.mt = .8 + Math.random() * 1.6; h.ty = (Math.random() - .5) * 1.4; h.tp = -.35 + Math.random() * .8; }
          else if (r < .9) { h.mode = 'hiss'; h.mt = .7; }
          else { h.mode = 'snap'; h.mt = .45; }
        }
        if ((h.mode === 'track' || a.track) && look) {
          dv.subVectors(look, h.pos); let dy = Math.atan2(dv.x, dv.z) - h.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
          h.ty = Math.max(-1.1, Math.min(1.1, dy)); h.tp = Math.max(-.7, Math.min(.5, Math.atan2(dv.y, Math.hypot(dv.x, dv.z)) - h.pitch));
        }
        let jaw = 0;
        if (h.mode === 'snap') { const u = 1 - Math.max(0, h.mt) / .45; h.lunge = Math.sin(u * Math.PI) * .7; jaw = Math.sin(u * Math.PI) * .8; }
        else { h.lunge *= Math.max(0, 1 - dt * 10); if (h.mode === 'hiss') jaw = .45 + Math.sin(T * 30) * .08; }
        h.jawA += (jaw - h.jawA) * Math.min(1, dt * 14);
      }
      const ke = Math.min(1, dt * (h.mode === 'track' ? 6 : 3.5));
      h.oy += (h.ty - h.oy) * ke; h.op += (h.tp - h.op) * ke;
      pose(h, T);
      h.g.position.copy(h.pos); h.g.rotation.set(-(h.pitch + h.op) * .7 + (h.mode === 'hiss' && mood == null ? Math.sin(T * 40) * .04 : 0), h.yaw + h.oy, 0);
      h.jaw.rotation.x = h.jawA; h.tongue.visible = h.tongue.userData.dead || h.jawA > .5;
      setNeck(h, h.pos);
    }
  };
  K.swing = (t = .5) => { K.swingD = K.swingT = t; };
  K.cast = (t = .6) => { K.castD = K.castT = t; };
  K.roar = (t = .9) => { K.roarT = t; };
  K.snap = h => { h = h || K.heads.filter(x => x.alive)[Math.floor(Math.random() * K.heads.filter(x => x.alive).length)]; if (h && h.alive) { h.mode = 'snap'; h.mt = .45; } };
  const hc = new C.Vector3(0, 0, .4);
  K.headAt = (h, v = new C.Vector3()) => { h.g.updateWorldMatrix(true, false); return h.g.localToWorld(v.copy(hc)); };
  K.headR = h => .8 * h.sc * (h.g.parent === rig ? rig.scale.x * g.scale.x : 1);
  K.deadFace = h => { h.eyes.forEach(m => m.visible = false); h.xs.forEach(m => m.visible = true); h.tongue.visible = true; h.tongue.userData.dead = true; };
  K.dropHead = (h, into) => {
    if (!h.alive) return null;
    h.alive = false; K.deadFace(h); h.stump.visible = true;
    if (!into) { h.g.visible = false; return h.g; }
    const p = new C.Vector3(), q = new C.Quaternion(), s = new C.Vector3(); h.g.updateWorldMatrix(true, false); h.g.matrixWorld.decompose(p, q, s);
    rig.remove(h.g); into.add(h.g); h.g.position.copy(p); h.g.quaternion.copy(q); h.g.scale.copy(s);
    return h.g;
  };
  K.mark = (h, n) => { if (h && h.alive && !h.crowned) h.dmg += n; };
  K.dropFor = frac => {
    const outer = K.heads.filter(h => !h.crowned), keep = Math.max(0, Math.ceil(frac * outer.length - 1e-6)), out = [];
    let alive = outer.filter(h => h.alive);
    while (alive.length > keep) { alive.sort((a, b) => b.dmg - a.dmg || Math.random() - .5); const h = alive.shift(); out.push(h); }
    return out;
  };
  K.reset = () => {
    for (const h of K.heads) {
      if (h.g.parent !== rig) { h.g.parent && h.g.parent.remove(h.g); rig.add(h.g); }
      Object.assign(h, { alive: true, dmg: 0, oy: 0, op: 0, ty: 0, tp: 0, mode: 'look', mt: Math.random(), jawA: 0, lunge: 0 });
      h.g.visible = true; h.g.scale.setScalar(h.sc); h.g.rotation.order = 'YXZ'; h.eyes.forEach(m => m.visible = true); h.xs.forEach(m => m.visible = false); h.tongue.visible = false; h.tongue.userData.dead = false; h.stump.visible = false;
    }
    K.swingT = K.castT = K.roarT = 0; K.armR.rotation.set(-.6, 0, 0); K.armL.rotation.set(-.3, 0, 0); K.legs.forEach(l => l.rotation.set(0, 0, 0));
    K.last = null; K.blow = K.turnS = 0; K.animate(0);
  };
  K.animate(0);
  LOOK.cast(g);
  return K;
}
/* the boss bar in n pieces: thin dark marks where each piece ends */
function kingBarTicks(n) {
  const bar = document.querySelector('#boss .bar'); if (!bar) return;
  let t = document.getElementById('bossTicks');
  if (!n) { if (t) t.remove(); return; }
  if (t && +t.dataset.n === n) return;
  if (!t) { t = document.createElement('div'); t.id = 'bossTicks'; bar.style.position = 'relative'; bar.appendChild(t); }
  t.dataset.n = n; t.style.cssText = 'position:absolute;inset:0;pointer-events:none';
  t.innerHTML = Array.from({ length: n - 1 }, (_, k) => `<b style="position:absolute;top:-2px;bottom:-2px;left:${(k + 1) / n * 100}%;width:2px;margin-left:-1px;background:rgba(10,6,14,.85)"></b>`).join('');
}
