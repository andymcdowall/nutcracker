/* engine/bodies.js: the two bodies, mouse and rat, worn by the enemies that are the same in every mission (the grunt and
   the miner; their numbers are in tuning/foes.js). The body only changes the model.
   gruntBody(T): the body one wears: T.body if set, else the mission's LEVEL.grunt, else 'rat'.
   buildGrunt(T, o): the model from separate meshes, scaled by T.s. Returns { g, body, head, feet, tail, eyes, xs, tongue, bits };
     bits repeats eyes, xs (as xeyes), tongue and feet for the missions that look for them there. Each foot is a group, and
     foot.userData.y0 is the height it rests at. o.eyeM swaps the eye material (default: red eyes that glow through fog).
   buildMiner(T, o): the same, wearing a miner's cap with a candle stub (returns the same parts, plus hat).
   buildBrute(T, o): the brute rat: always the rat body, with nothing in its paws (same parts as buildGrunt).
   buildShooter(T, o): the musket mouse: always the mouse body, a shako (yellow-fringed for a captain) and a carbine at the hip;
     bits.muzzle is the carbine (its muzzle at 0, 0, MUZZLE_Z) and bits.glint the red aim glint there.
   buildBomber(T, o): the bomber: the rat body with a cherry bomb on its back (R.cherry, a group; R.spark its lit fuse).
   cherryBomb(parent): just the cherry bomb with its fuse, for a mission that draws the bomber its own way.
   isShared(T) / buildShared(T, o): whether a TYPES entry is one of these, and its model, whichever it is.
   gruntGeo(T): a grunt or brute merged into a few vertex-coloured geometries, for a mission that draws a whole crowd cheaply:
     { body, eyes, xs, tongue, tail, foot, feetAt: [[x, y, z]...], tailAt: [x, y, z, rx] }. */
const GRUNT_BODY = (() => {
  const head = r => r.rotateX(Math.PI / 2);
  // a rounded head that runs into a long snout, as tall as a cone of radius r and length l (pointing +y before head() turns it forward)
  const snout = (r, l) => LOOK.lathe([[0, -l * .53], [r * .7, -l * .5], [r * .97, -l * .4], [r, -l * .26], [r * .88, -l * .05], [r * .64, l * .16], [r * .38, l * .35], [r * .17, l * .47], [0, l * .51]], 24);
  // a part: [geometry, material, x, y, z, rx, ry, rz, sx, sy, sz]
  return {
    mouse: {
      geo: {
        body: new THREE.SphereGeometry(.6, 28, 20), head: head(snout(.38, .85)), ear: new THREE.CylinderGeometry(.26, .26, .04, 28),
        eye: new THREE.SphereGeometry(.065, 16, 12), nose: new THREE.SphereGeometry(.09, 14, 10), foot: new THREE.SphereGeometry(.12, 14, 10),
        tail: LOOK.tube([[0, 0, 0], [0, .4, .04], [0, .8, -.04], [0, 1.1, .05], [0, 1.3, .14]], .05, .012, 28, 8), xbar: new THREE.BoxGeometry(.04, .19, .04),
        tongue: new THREE.BoxGeometry(.13, .38, .04).translate(0, .19, 0), brow: new THREE.BoxGeometry(.13, .03, .05), whisk: new THREE.CylinderGeometry(.004, .002, .34, 4)
      },
      col: { pink: 0xe99aac, eye: 0xff2230, x: 0x140808, tongue: 0xff5f86 },
      body: [['body', 'fur', 0, .62, 0, 0, 0, 0, .85, .8, 1.2]],
      tail: ['tail', 'tail', 0, .265, -.544, -1.2],
      feetAt: [[-.3, .1, .3], [.3, .1, .3], [-.3, .1, -.35], [.3, .1, -.35]], foot: [['foot', 'pink', 0, 0, 0]],
      headAt: [0, .95, .62],
      head: [['head', 'fur', 0, 0, .3], ['nose', 'pink', 0, 0, .74],
        ...[-1, 1].flatMap(s => [['ear', 'fur', s * .24, .3, .05, Math.PI / 2], ['ear', 'pink', s * .24, .3, .08, Math.PI / 2, 0, 0, .72, 1, .72],
          ['brow', 'brow', s * .14, .19, .4, .2, 0, s * .38], ...[-1, 0, 1].map(k => ['whisk', 'tooth', s * .2, -.03 + k * .03, .66, 0, s * .3, Math.PI / 2 + s * k * .18])])],
      eyes: [-1, 1].map(s => ['eye', 'eye', s * .14, .11, .38]),
      xs: [-1, 1].map(s => [s * .15, .12, .4, s * .45]),
      tongue: ['tongue', 'tongue', .07, -.12, .6]
    },
    rat: {
      geo: {
        body: new THREE.SphereGeometry(.6, 28, 20), head: head(snout(.34, .95)), ear: new THREE.CylinderGeometry(.19, .19, .035, 28),
        eye: new THREE.SphereGeometry(.08, 16, 12), nose: new THREE.SphereGeometry(.08, 14, 10), foot: new THREE.SphereGeometry(.12, 14, 10),
        leg: new THREE.CylinderGeometry(.055, .05, .28, 12), tooth: new THREE.BoxGeometry(.05, .1, .03),
        tail: LOOK.tube([[0, 0, 0], [0, .55, .05], [0, 1.05, -.05], [0, 1.45, .07], [0, 1.7, .2]], .055, .012, 32, 8), xbar: new THREE.BoxGeometry(.2, .035, .03),
        tongue: new THREE.BoxGeometry(.12, .03, .34), brow: new THREE.BoxGeometry(.15, .035, .05), whisk: new THREE.CylinderGeometry(.004, .002, .4, 4)
      },
      col: { pink: 0xc98a98, eye: 0xff3030, x: 0xf4f4f4, tongue: 0xff6f8c, tooth: 0xf3ead6 },
      body: [['body', 'fur', 0, .62, -.08, 0, 0, 0, .92, .8, 1.5]], // one rounded body, hips and all, so the rump never reads as a pack
      tail: ['tail', 'tail', 0, .27, -.68, -1.35],
      feetAt: [[-.32, .26, .4], [.32, .26, .4], [-.32, .26, -.42], [.32, .26, -.42]], foot: [['leg', 'fur', 0, -.05, 0], ['foot', 'pink', 0, -.17, 0]],
      headAt: [0, .86, .72],
      head: [['head', 'fur', 0, 0, .32], ['nose', 'pink', 0, 0, .8], ['tooth', 'tooth', -.03, -.12, .64], ['tooth', 'tooth', .03, -.12, .64],
        ...[-1, 1].flatMap(s => [['ear', 'fur', s * .23, .3, .02, Math.PI / 2], ['ear', 'pink', s * .23, .3, .045, Math.PI / 2, 0, 0, .72, 1, .72],
          ['brow', 'brow', s * .14, .21, .42, .2, 0, s * .38], ...[-1, 0, 1].map(k => ['whisk', 'tooth', s * .21, -.03 + k * .03, .7, 0, s * .3, Math.PI / 2 + s * k * .18])])],
      eyes: [-1, 1].map(s => ['eye', 'eye', s * .14, .12, .4]),
      xs: [-1, 1].map(s => [s * .15, .13, .45, s * .35]),
      tongue: ['tongue', 'tongue', .08, -.14, .76]
    }
  };
})();
const gruntBody = T => (T && T.body) || LEVEL.grunt || 'rat';
const _gruntMats = {};
function gruntMats(k, fur) {
  const key = k + fur; if (_gruntMats[key]) return _gruntMats[key];
  const c = GRUNT_BODY[k].col;
  return _gruntMats[key] = { fur: M(fur, { roughness: 1, envMapIntensity: .3 }), pink: M(c.pink, { roughness: .55 }), tail: M(c.pink, { roughness: .5, map: LOOK.tex.scales }), tooth: M(c.tooth || 0xf3ead6, { roughness: .4 }),
    eye: B(c.eye, { fog: false }), x: B(c.x), tongue: M(c.tongue, { roughness: .5 }), brow: M(0x1c1012, { roughness: .8 }) };
}
const _thimbleGeo = { cup: new THREE.CylinderGeometry(.17, .2, .22, 28), rim: new THREE.TorusGeometry(.2, .018, 8, 28) };
const _thimbleMat = M(0xd8a64e, { metalness: .9, roughness: .35, map: LOOK.tex.dimple, bumpMap: LOOK.tex.dimple, bumpScale: .02, envMapIntensity: 1.3 });
function buildGrunt(T, o = {}) {
  const k = gruntBody(T), D = GRUNT_BODY[k], mats = Object.assign({}, gruntMats(k, T.col), o.eyeM ? { eye: o.eyeM } : {});
  const put = (parent, p) => {
    const m = new THREE.Mesh(D.geo[p[0]], mats[p[1]]); m.position.set(p[2], p[3], p[4]); m.rotation.set(p[5] || 0, p[6] || 0, p[7] || 0);
    if (p[8] !== undefined) m.scale.set(p[8], p[9], p[10]); parent.add(m);
    if (p[1] === 'fur' && (p[0] === 'body' || p[0] === 'head') && !o.bare) LOOK.fur(m, undefined, p[0] === 'body' ? 26 : 20, p[0] === 'body' ? .05 : .03);
    return m;
  };
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  D.body.forEach(p => put(body, p));
  const tail = put(body, D.tail);
  const feet = D.feetAt.map(([x, y, z]) => { const f = new THREE.Group(); f.position.set(x, y, z); f.userData.y0 = y; body.add(f); D.foot.forEach(p => put(f, p)); return f; });
  const head = new THREE.Group(); head.position.set(...D.headAt); body.add(head);
  D.head.forEach(p => put(head, p));
  const eyes = D.eyes.map(p => put(head, p));
  const xs = D.xs.map(([x, y, z, ry]) => { const xg = new THREE.Group(); xg.position.set(x, y, z); xg.rotation.y = ry; xg.visible = false; head.add(xg); [.785, -.785].forEach(a => put(xg, ['xbar', 'x', 0, 0, 0, 0, 0, a])); return xg; });
  const tongue = put(head, D.tongue); tongue.visible = false;
  if (!o.bare) eyes.forEach(e => { const gl = glowSprite(mats.eye.color.getHex(), .38, .7); gl.position.z = .03; e.add(gl); }); // eyes that glow in the dark
  if (o.helmet) { // a brass thimble for a helmet, worn at an angle, as the concept art has it
    const h = new THREE.Group(); h.position.set(0, k === 'mouse' ? .3 : .28, .12); h.rotation.set(-.15, 0, .18); head.add(h);
    mesh(_thimbleGeo.cup, _thimbleMat, 0, .1, 0, h); mesh(_thimbleGeo.rim, _thimbleMat, 0, 0, 0, h).rotation.x = Math.PI / 2;
  }
  g.scale.setScalar(T.s); LOOK.cast(g);
  return { g, body, head, feet, tail, eyes, xs, tongue, bits: { eyes, xeyes: xs, tongue, feet } };
}
const _gruntGeo = {};
/* bake a model built by buildGrunt (or buildBrute) into vertex-coloured geometry: the body (with the head and anything
   worn) in one piece; eyes, X eyes, tongue, tail and one foot each apart, so a mission can still animate them */
function bakeGrunt(R) {
  const s0 = R.g.scale.x; R.g.scale.setScalar(1); R.g.position.set(0, 0, 0); R.g.rotation.set(0, 0, 0); R.g.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(R.body.matrixWorld).invert(), c = new THREE.Color();
  const own = new Set(), mark = (o, k) => o.traverse(m => { if (m.isMesh) own.add(m); });
  [...R.eyes, ...R.xs, R.tongue, R.tail, ...R.feet, ...(R.apart || [])].forEach(o => mark(o));
  const merge = (meshes, rel) => {
    const pos = [], cols = [];
    for (const m of meshes) {
      const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(rel(m), m.matrixWorld)); c.copy(m.material.color);
      const a = g.attributes.position.array; for (let i = 0; i < a.length; i++) pos.push(a[i]);
      for (let i = 0; i < a.length / 3; i++) cols.push(c.r, c.g, c.b);
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    out.computeVertexNormals(); out.computeBoundingSphere(); return out;
  };
  const meshesOf = o => { const l = []; o.traverse(m => { if (m.isMesh && !m.userData.shell) l.push(m); }); return l; };
  const inBody = () => inv, local = o => () => new THREE.Matrix4().copy(o.matrixWorld).invert();
  const body = []; R.body.traverse(m => { if (m.isMesh && !own.has(m) && !m.userData.shell) body.push(m); });
  const out = {
    body: merge(body, inBody), eyes: merge(R.eyes, inBody), xs: merge(R.xs.flatMap(meshesOf).map(m => m), inBody), tongue: merge([R.tongue], inBody),
    tail: merge([R.tail], local(R.tail)), tailAt: [R.tail.position.x, R.tail.position.y, R.tail.position.z, R.tail.rotation.x],
    foot: merge(meshesOf(R.feet[0]), local(R.feet[0])), feetAt: R.feet.map(f => [f.position.x, f.position.y, f.position.z])
  };
  R.g.scale.setScalar(s0); return out;
}
function gruntGeo(T) {
  const key = (T.brute ? 'brute' : T.shooter ? (T.captain ? 'captain' : 'shooter') : T.bomber ? 'bomber' : T.miner ? 'miner' + gruntBody(T) : gruntBody(T)) + T.col; if (_gruntGeo[key]) return _gruntGeo[key];
  const R = buildShared(T, { bare: true }); R.xs.forEach(x => x.visible = true);
  return _gruntGeo[key] = bakeGrunt(R);
}
const _minerMats = { cap: M(0x3a2a1a, { roughness: .9 }), brim: M(0x2e2014), candle: M(0xf3ecd8), wick: B(0x1a1410) };
const _minerGeo = { cap: new THREE.SphereGeometry(.3, 24, 10, 0, TAU, 0, Math.PI / 2), brim: new THREE.CylinderGeometry(.4, .4, .04, 28),
  candle: new THREE.CylinderGeometry(.055, .055, .2, 12), wick: new THREE.CylinderGeometry(.012, .012, .06, 4) };
function buildMiner(T, o = {}) {
  const R = buildGrunt(T, o), hat = new THREE.Group(), k = gruntBody(T);
  hat.position.set(0, k === 'mouse' ? .24 : .22, k === 'mouse' ? .06 : .1); hat.rotation.x = -.12; R.head.add(hat);
  mesh(_minerGeo.brim, _minerMats.brim, 0, 0, .05, hat);
  mesh(_minerGeo.cap, _minerMats.cap, 0, 0, 0, hat).scale.set(1, .8, 1.1);
  mesh(_minerGeo.candle, _minerMats.candle, 0, .2, .26, hat).rotation.x = .25;
  mesh(_minerGeo.wick, _minerMats.wick, 0, .32, .29, hat);
  R.hat = hat; return R;
}
/* the brute rat: the rat body, bigger, and nothing in its paws (its old collar read as a musket) */
function buildBrute(T, o = {}) {
  return buildGrunt(Object.assign({}, T, { body: 'rat' }), o);
}
/* any of the shared enemies (tuning/foes.js), whichever it is */
const isShared = T => !!(T && (T.grunt || T.miner || T.brute || T.shooter || T.bomber));
const buildShared = (T, o = {}) => T.miner ? buildMiner(T, o) : T.brute ? buildBrute(T, Object.assign({ helmet: true }, o)) : T.shooter ? buildShooter(T, o) : T.bomber ? buildBomber(T, o) : buildGrunt(T, Object.assign({ helmet: true }, o));
/* the musket mouse: shako and a carbine like yours (steel barrel, wooden stock, brass bands), held at the hip */
const MUZZLE_Z = .78;
const _shooterMats = { shako: M(0x1d2a5a, { roughness: .4 }), peak: M(0x10162e), plume: M(0xd4213a), gold: M(0xe8b84a, { metalness: .6, roughness: .35 }), yellow: M(0xffd60a, { roughness: .6 }),
  steel: M(0x3a3f4a, { metalness: .7, roughness: .35 }), wood: M(0x6a3a1a) };
const _shooterGeo = { shako: new THREE.CylinderGeometry(.2, .22, .34, 24), peak: new THREE.BoxGeometry(.3, .03, .14), plume: new THREE.SphereGeometry(.06, 12, 8),
  fringe: new THREE.CylinderGeometry(.215, .215, .06, 24, 1, true), barrel: new THREE.CylinderGeometry(.035, .042, .62, 12), stock: new THREE.BoxGeometry(.09, .12, .5),
  butt: new THREE.BoxGeometry(.1, .2, .16), band: new THREE.CylinderGeometry(.055, .055, .04, 12) };
function buildShooter(T, o = {}) {
  const R = buildGrunt(Object.assign({}, T, { body: 'mouse' }), o), body = R.body, G_ = _shooterGeo, Mt = _shooterMats;
  const hat = new THREE.Group(); hat.position.set(0, .4, -.02); R.head.add(hat);
  mesh(G_.shako, Mt.shako, 0, 0, 0, hat); mesh(G_.peak, Mt.peak, 0, -.15, .17, hat); mesh(G_.plume, Mt.plume, 0, .21, .1, hat);
  if (T.captain) { mesh(G_.fringe, Mt.yellow, 0, .15, 0, hat); mesh(G_.plume, Mt.yellow, 0, .23, .1, hat).scale.setScalar(1.3); } // a bright yellow fringe, so a captain reads at a glance
  const gun = new THREE.Group(); gun.position.set(.36, .72, .3); body.add(gun);
  mesh(G_.barrel, Mt.steel, 0, .03, .45, gun).rotation.x = Math.PI / 2;
  mesh(G_.stock, Mt.wood, 0, -.01, .12, gun); mesh(G_.butt, Mt.wood, 0, -.06, -.17, gun);
  [.3, .55].forEach(z => mesh(G_.band, Mt.gold, 0, .03, z, gun).rotation.x = Math.PI / 2);
  const gl = glowSprite(0xff4a30, .8, 1); gl.position.set(0, .03, MUZZLE_Z); gl.visible = false; gun.add(gl);
  R.bits.glint = gl; R.bits.muzzle = gun; R.hat = hat; return R;
}
/* the bomber: a cherry bomb on its back with a lit fuse */
const CHERRY_GEO = new THREE.SphereGeometry(.3, 20, 14), _cherryMats = { bomb: M(0xc8142a, { roughness: .45 }), fuse: M(0x2a2a2a) };
function cherryBomb(parent) {
  const c = new THREE.Group(); c.position.set(0, 1.3, -.35); parent.add(c);
  mesh(CHERRY_GEO, _cherryMats.bomb, 0, 0, 0, c); mesh(new THREE.CylinderGeometry(.03, .03, .3, 4), _cherryMats.fuse, .05, .42, 0, c).rotation.z = -.3;
  const spark = glowSprite(0xffa030, .7, 1); spark.position.set(.1, .6, 0); c.add(spark);
  return { cherry: c, spark };
}
function buildBomber(T, o = {}) {
  const R = buildGrunt(Object.assign({}, T, { body: 'rat' }), o), cb = cherryBomb(R.body);
  R.cherry = cb.cherry; R.spark = cb.spark; R.apart = [cb.cherry]; return R;
}
