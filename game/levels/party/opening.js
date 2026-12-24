/* The opening of the game, played in the party's own world before mission 1 (levels/shared/cast.js builds the people):
   Drosselmeyer gives Clara the nutcracker, Fritz snatches it and breaks it on a walnut at the punch table, the musket flies
   under the table, Drosselmeyer mends him, Clara ties her handkerchief round his jaw and lays him in her doll's bed under the
   tree, and the mice slip in under cover of the music. playOpening(mice, done) is called by level.js; Skip lands in the same place. */
let OPEN = null;
function openingCast() {
  if (OPEN) return OPEN;
  const C = castClara(), F = castFritz(), D = castDrosselmeyer(), N = castNutcracker(), musket = castMusket();
  const nut = new THREE.Mesh(new THREE.SphereGeometry(.55, 10, 8), M(0x8a5a2a)); nut.scale.set(1, .85, 1); // the walnut
  const shell = []; for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.5, 8, 6, 0, Math.PI), M(0x7a4a22)); m.visible = false; scene.add(m); shell.push({ m, v: new THREE.Vector3() }); }
  [C.g, F.g, D.g, N.g, musket, nut].forEach(o => scene.add(o));
  // the musket rides in the nutcracker's right arm until it flies
  N.elbowR.add(musket); musket.scale.setScalar(128 / NUT_H); musket.position.set(0, -12, 4); musket.rotation.set(-.2, 0, 0);
  OPEN = { C, F, D, N, musket, nut, shell, mv: new THREE.Vector3(), slide: 0, all: [C.g, F.g, D.g, N.g, nut] };
  return OPEN;
}
const _hw = new THREE.Vector3(), _np = new THREE.Vector3();
// a camera close to the little nutcracker, so the giants loom over it: offset from him, looking at him (and a little toward a point)
function nutCam(N, dx, dy, dz, toward, w = .25) { const p = N.g.position; _np.set(p.x, p.y + 1.2, p.z); if (toward) _np.lerp(toward, w); return [p.x + dx, p.y + dy, p.z + dz, _np.x, _np.y, _np.z]; }
// stand a figure at x, z facing a point, and swing its legs if it is walking
function standAt(f, x, z, fx, fz, walk = 0, t = 0) {
  f.g.position.set(x, 0, z); f.g.rotation.set(0, Math.atan2(fx - x, fz - z), 0);
  const sw = Math.sin(t * 9) * .55 * walk;
  pose(f, { legL: sw, legR: -sw, kneeL: walk ? Math.max(0, -sw) * .8 : 0, kneeR: walk ? Math.max(0, sw) * .8 : 0 });
  f.body.position.y = walk ? Math.abs(Math.sin(t * 9)) * 1.2 : 0;
}
// put the little nutcracker in a giant's hand (both hands, if two are given)
function holdNut(N, a, b, lie = 0) {
  a.getWorldPosition(_hw); if (b) { const v = b.getWorldPosition(new THREE.Vector3()); _hw.add(v).multiplyScalar(.5); }
  N.g.position.set(_hw.x, _hw.y + (b ? 1.4 : 1.7), _hw.z); N.g.rotation.set(lie, N.g.rotation.y, 0); // standing on the palm
}
// a camera beside the giant who holds him: fwd along the giant's facing, side to its right, up
function holdCam(f, N, fwd, side, up, lookUp = 1.2) {
  const r = f.g.rotation.y, fx = Math.sin(r), fz = Math.cos(r), p = N.g.position;
  return [p.x + fx * fwd + fz * side, p.y + up, p.z + fz * fwd - fx * side, p.x, p.y + lookUp, p.z];
}
function playOpening(mice, done) {
  const O = openingCast(), { C, F, D, N, musket, nut, shell } = O, B = PARLOR.BED, T = PARLOR.TABLE;
  O.all.forEach(o => o.visible = true); N.prince(false); N.bandage.visible = false; N.jaw.rotation.x = 0; nut.visible = false;
  if (musket.parent !== N.elbowR) { N.elbowR.add(musket); musket.scale.setScalar(128 / NUT_H); musket.position.set(0, -12, 4); musket.rotation.set(-.2, 0, 0); }
  musket.visible = true; shell.forEach(s => s.m.visible = false);
  pose(N, { armL: 0, armR: 0, elbowL: 0, elbowR: 0 });
  // the mice that slip in, walked from the hole to where they wait
  const H = PARLOR.HOLES[0], incoming = mice.map(e => ({ e, x0: H.x - 1.5, z0: H.z + rnd(-1.5, 1.5), x1: e.x, z1: e.z }));
  incoming.forEach(m => { m.e.x = m.x0; m.e.z = m.z0; m.e.g.position.set(m.x0, 0, m.z0); m.e.g.visible = false; });
  const finish = () => {
    O.all.forEach(o => o.visible = false); musket.visible = false; shell.forEach(s => s.m.visible = false);
    incoming.forEach(m => { m.e.x = m.x1; m.e.z = m.z1; m.e.g.position.set(m.x1, 0, m.z1); m.e.g.visible = true; m.e.body.position.y = 0; });
    done();
  };
  const tick = (k, dt) => { O.t = (O.t || 0) + dt; };
  const giver = { x: 108, z: 50 }, girl = { x: 121, z: 68 };
  CUT.play([
    { d: 6, title: 'The Nutcracker', cap: "Christmas Eve at the Stahlbaums'. The guests are waltzing, and old Drosselmeyer the toymaker has brought the children their gifts.",
      start() { standAt(D, giver.x, giver.z, girl.x, girl.z); standAt(C, girl.x, girl.z, giver.x, giver.z); F.g.position.set(150, 0, 34); standAt(F, 150, 34, girl.x, girl.z);
        pose(D, { armR: -.9, elbowR: -.6, armL: .1 }); pose(C, { armL: -.4, armR: -.4 }); },
      cam: k => { const s = smooth(k); return [lerp(30, 96, s), lerp(135, 108, s), lerp(-40, 0, s), lerp(40, 114, s), lerp(50, 40, s), lerp(40, 60, s)]; },
      tick(dt) { holdNut(N, D.handR); N.g.rotation.y = D.g.rotation.y; } },
    { d: 5, cap: 'To Clara he gives a wooden nutcracker with a tall hat and a big square jaw. That nutcracker is you.',
      cam: k => holdCam(k < .7 ? D : C, N, 4.2, lerp(4.4, 3.6, k), 1.8),
      tick(dt, k) {
        const u = smooth(clamp((k - .25) / .45, 0, 1));
        pose(D, { armR: lerp(-.9, -1.25, u), elbowR: lerp(-.6, -.2, u) }); pose(C, { armL: lerp(-.4, -1.2, u), armR: lerp(-.4, -1.2, u), elbowL: -.3 * u, elbowR: -.3 * u });
        if (k < .7) holdNut(N, D.handR); else holdNut(N, C.handL, C.handR);
        N.g.rotation.y = Math.atan2(giver.x - girl.x, giver.z - girl.z) + (k < .7 ? Math.PI : 0);
      } },
    { d: 4.4, cap: 'But her brother Fritz wants you for himself. He snatches you out of her hands and runs.',
      start() { O.t = 0; sfx.swish?.(); },
      cam: k => k < .45 ? holdCam(C, N, 4.5, -4, 2) : holdCam(F, N, 4, 3.6, 2),
      tick(dt, k) {
        O.t += dt;
        if (k < .45) { const u = smooth(k / .45); const x = lerp(150, girl.x + 4, u), z = lerp(34, girl.z - 6, u); standAt(F, x, z, girl.x, girl.z, 1, O.t); pose(F, { armR: -1.2 * u, armL: -1.2 * u }); holdNut(N, C.handL, C.handR); }
        else { const u = smooth((k - .45) / .55); const x = lerp(girl.x + 4, 150, u), z = lerp(girl.z - 6, 14, u); standAt(F, x, z, 170, -20, 1, O.t); pose(F, { armR: -1.4, elbowR: -.8 }); holdNut(N, F.handR); N.g.rotation.y = F.g.rotation.y;
          standAt(C, girl.x, girl.z, x, z); pose(C, { armL: -1.6, armR: -.8, elbowL: 0 }); }
      } },
    { d: 4.4, cap: 'At the punch table he jams the biggest walnut in the bowl between your teeth, and presses down hard.',
      start() { standAt(F, -150, -16, -170, -16); pose(F, { armR: -1.75, elbowR: -.55, armL: -1.55, elbowL: -.9 }); nut.visible = true; standAt(C, -138, 4, -150, -16); standAt(D, 60, 60, 0, 0); D.g.visible = false; },
      cam: k => holdCam(F, N, 3.4, lerp(2.6, 2.2, k), 1.5, 1.4),
      tick(dt, k) {
        holdNut(N, F.handR); N.g.rotation.y = F.g.rotation.y; N.jaw.rotation.x = Math.min(.25, k * .5) + (k > .6 ? Math.sin(k * 60) * .02 : 0);
        N.nutHead.getWorldPosition(_hw); nut.position.set(_hw.x + Math.sin(N.g.rotation.y) * .32, _hw.y + .12, _hw.z + Math.cos(N.g.rotation.y) * .32);
        pose(F, { elbowL: -.9 - Math.sin(k * 20) * .05 * k });
      } },
    { d: 5, cap: 'Crack! Your jaw splits wide, and your musket flies off and slides away under the tablecloth.',
      start() {
        sfx.snap?.(); if (typeof noise === 'function') noise(.2, .5, 2200);
        N.jaw.rotation.x = .95; nut.visible = false; holdNut(N, F.handR);
        N.nutHead.getWorldPosition(_hw); shell.forEach((s, i) => { s.m.visible = true; s.m.position.copy(_hw); s.v.set(rnd(-4, 4), rnd(3, 6), rnd(-4, 4)); });
        scene.attach(musket); musket.scale.setScalar(2); O.mv.set(-3.2, 8, 1.6); O.slide = 0;
      },
      cam: k => k < .38 ? holdCam(F, N, 3.4, 2.2, 1.5, 1.4) : [lerp(-158, -169, smooth((k - .38) / .62)), lerp(2.2, 1.3, smooth((k - .38) / .62)), lerp(-6, -7.5, smooth((k - .38) / .62)), musket.position.x, .3, musket.position.z],
      tick(dt) {
        for (const s of shell) { if (!s.m.visible) continue; s.v.y -= 22 * dt; s.m.position.addScaledVector(s.v, dt); s.m.rotation.x += dt * 8; if (s.m.position.y < .2) { s.m.position.y = .2; s.v.set(0, 0, 0); } }
        const p = musket.position;
        if (O.slide === 0) { O.mv.y -= 40 * dt; p.addScaledVector(O.mv, dt); musket.rotation.x += dt * 9; musket.rotation.y += dt * 5; if (p.y <= .12) { p.y = .12; O.slide = 1; musket.rotation.set(0, -Math.PI / 2 + .3, 0); sfx.tink?.(); } }
        else if (O.slide === 1) { const tx = PEP.x + 1, tz = PEP.z; p.x += (tx - p.x) * Math.min(1, dt * 2.2); p.z += (tz - p.z) * Math.min(1, dt * 2.2); musket.rotation.y += dt * .8 * (tx - p.x) / 20; }
        F.handR.getWorldPosition(_hw); N.g.position.set(_hw.x, _hw.y + 1.7, _hw.z);
      } },
    { d: 5.6, cap: 'Clara is heartbroken. Drosselmeyer mends you with a little of his magic, and Clara ties her handkerchief round your jaw.',
      start() { musket.visible = false; shell.forEach(s => s.m.visible = false);
        D.g.visible = true; standAt(D, -140, -30, -146, -12); standAt(C, -146, 2, -146, -14); standAt(F, -128, -4, -146, -14); pose(F, { armR: 0, elbowR: 0, armL: 0, elbowL: 0 });
        pose(D, { armR: -1.3, elbowR: -.9, armL: -1.2, elbowL: -1 }); pose(C, { armL: -1, armR: -1, elbowL: -.6, elbowR: -.6 }); },
      cam: k => k < .55 ? holdCam(D, N, 4, 4.2, 1.8) : holdCam(C, N, 4, -4, 1.8),
      tick(dt, k) {
        if (k < .55) { holdNut(N, D.handL, D.handR); N.g.rotation.y = D.g.rotation.y + Math.PI; N.jaw.rotation.x = lerp(.95, 0, smooth(clamp((k - .15) / .3, 0, 1)));
          if (Math.random() < .5) { N.g.getWorldPosition(_hw); burst(new THREE.Vector3(_hw.x + rnd(-1, 1), _hw.y + 1 + rnd(-.5, 1), _hw.z + rnd(-1, 1)), [0xffe08a, 0xffffff, 0xaad8ff][Math.floor(Math.random() * 3)], 1, 1.5, .5, .8, 1); } }
        else { holdNut(N, C.handL, C.handR); N.g.rotation.y = C.g.rotation.y + Math.PI; N.bandage.visible = k > .7; }
      } },
    { d: 5, cap: "She carries you back and lays you in her doll's bed under the tree. Then she goes back to the dancing.",
      start() { D.g.visible = F.g.visible = false; standAt(C, B.x - 6, B.z - 9, B.x, B.z); pose(C, { armL: -1, armR: -1, elbowL: -.4, elbowR: -.4 }); },
      cam: k => [lerp(B.x + 7, B.x + 5.5, k), lerp(5, 3, k), lerp(B.z - 6, B.z - 5, k), B.x - 1, lerp(5, 1, k), B.z],
      tick(dt, k) {
        const u = smooth(clamp(k / .6, 0, 1));
        pose(C, { armL: lerp(-1, -.5, u), armR: lerp(-1, -.5, u), elbowL: lerp(-.4, -.1, u), elbowR: lerp(-.4, -.1, u) });
        C.handL.getWorldPosition(_hw); const hx = _hw.x, hy = _hw.y, hz = _hw.z;
        N.g.position.set(lerp(hx, B.x, u), lerp(hy - .9, .55, u), lerp(hz, B.z + .2, u)); N.g.rotation.set(-Math.PI / 2 * u, 0, 0);
        if (k > .75) { C.g.visible = true; standAt(C, lerp(B.x - 6, B.x - 30, (k - .75) * 4), lerp(B.z - 9, B.z - 40, (k - .75) * 4), B.x - 60, B.z - 80, 1, k * 8); }
      } },
    { d: 4.6, cap: 'And under cover of the music, the mice come slipping out of the holes in the wall.',
      start() { C.g.visible = false; incoming.forEach(m => m.e.g.visible = true); },
      cam: k => [lerp(171, 169, k), 3.6, lerp(47, 45, k), 191, 1.4, 57],
      tick(dt, k) {
        incoming.forEach((m, i) => {
          const u = clamp(k * 1.3 - i * .25, 0, 1) * .36, x = lerp(m.x0, m.x1, u), z = lerp(m.z0, m.z1, u);
          m.e.x = x; m.e.z = z; m.e.g.position.set(x, 0, z); m.e.g.rotation.y = Math.atan2(m.x1 - m.x0, m.z1 - m.z0);
          m.e.body.position.y = u > 0 && u < .36 ? Math.abs(Math.sin(k * 40 + i)) * .14 : 0;
        });
      } },
    { d: 3.6, cap: 'Your sabre is still at your side. Your musket is somewhere under the punch table, clear across the room.',
      start() { O.all.forEach(o => o.visible = false); },
      cam: k => { const s = smooth(k), fx = -Math.sin(START.yaw), fz = -Math.cos(START.yaw); return [START.x, lerp(4, START.y + EYE, s), START.z, START.x + fx * 10, lerp(-2, EYE + .4, s), START.z + fz * 10]; } }
  ], finish, { onSkip: () => {}, unlock: true });
}
