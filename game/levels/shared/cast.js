/* levels/shared/cast.js: the people of the story, built from smooth rounded parts with joints, so cutscenes can pose them.
   A page loads it with data-shared="cast" (after the room, if it has one).
     castNutcracker()   you: the classic wooden nutcracker, toy size (about 2.4 tall with his hat). .prince(true) turns him into the
                        prince: the same red coat, white trousers and black boots, a young man's face and a gold crown.
     castClara()        Clara at the guests' size (about 62 tall); scale her group by CAST_TOY (about .028) and she is toy size.
     castFritz()        her brother (about 64 tall).   castDrosselmeyer()  the old toymaker (about 104 tall with his hat).
   Every figure faces +z with its feet at y = 0 and returns { g, body, head, armL, armR, elbowL, elbowR, legL, legR, kneeL, kneeR }.
   Limbs hang straight down at rotation 0; rotation.x < 0 swings an arm or leg forward. pose(f, {..}) sets several at once. */
const CAST_TOY = 1.75 / 62; // Clara shrunk to the toys' size: as tall as a toy soldier's shoulder
const _castMats = {};
const cmat = (c, o) => { const k = c + (o ? JSON.stringify(o) : ''); return _castMats[k] || (_castMats[k] = new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .62, metalness: 0, envMapIntensity: .5 }, o || {}))); };
// lacquered paint over carved wood, for the toys (a clear coat that catches the candlelight)
const clacq = c => _castMats['lq' + c] || (_castMats['lq' + c] = new THREE.MeshPhysicalMaterial({ color: c, roughness: .45, clearcoat: 1, clearcoatRoughness: .08, map: LOOK.tex.grain, envMapIntensity: .5 }));
function cpart(geo, col, x, y, z, parent, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
  const m = new THREE.Mesh(geo, typeof col === 'number' ? cmat(col) : col); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.scale.set(sx, sy, sz); parent.add(m); return m;
}
const clathe = (pts, seg = 32) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
const csph = (r, seg = 24) => new THREE.SphereGeometry(r, seg, Math.ceil(seg * .75));
const ctube = (r0, r1, len, seg = 18) => { const g = new THREE.CylinderGeometry(r1, r0, len, seg); g.translate(0, -len / 2, 0); return g; }; // hangs down from its joint
const cgroup = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };

/* a person: S gives the build (in a figure 100 tall) and the clothes */
function castPerson(S) {
  const cloth = c => cmat(c, { map: LOOK.tex.weave, roughness: .85 }); // woven cloth for everything worn
  const g = new THREE.Group(), body = cgroup(g), f = { g, body, S };
  // legs: hip -> knee -> ankle, shoes pointing forward
  for (const s of [-1, 1]) {
    const hip = cgroup(body, s * S.hw, S.hipY, 0); hip.add(new THREE.Mesh(ctube(S.lr, S.lr * .82, S.l1), cloth(S.thigh)));
    const knee = cgroup(hip, 0, -S.l1, 0); knee.add(new THREE.Mesh(ctube(S.lr * .82, S.lr * .66, S.l2), cloth(S.shin)));
    const shoe = cpart(csph(1, 10), S.shoe, 0, -S.l2 + 1.2, 2.2, knee, 0, 0, 0, S.lr * .95, S.lr * .6, S.lr * 1.9);
    f[s < 0 ? 'legL' : 'legR'] = hip; f[s < 0 ? 'kneeL' : 'kneeR'] = knee; f[s < 0 ? 'shoeL' : 'shoeR'] = shoe;
  }
  // the torso, turned on a lathe, and whatever is worn over it
  cpart(clathe(S.torso), cloth(S.coat), 0, 0, 0, body, 0, 0, 0, 1, 1, S.depth || .78);
  if (S.dress) for (const [pts, col, side] of S.dress) { const m = cpart(clathe(pts, 40), cloth(col), 0, 0, 0, body, 0, 0, 0, 1, 1, .9); if (side) m.material = cmat(col, { side: THREE.DoubleSide, map: LOOK.tex.weave, roughness: .85 }); }
  if (S.extra) S.extra(body, f);
  // arms: shoulder -> elbow -> hand
  for (const s of [-1, 1]) {
    const sh = cgroup(body, s * S.sw, S.shY, 0); sh.add(new THREE.Mesh(ctube(S.ar, S.ar * .85, S.a1), cloth(S.sleeve)));
    cpart(csph(S.ar * 1.25), S.shoulder || S.sleeve, 0, -S.ar * .3, 0, sh);
    const el = cgroup(sh, 0, -S.a1, 0); el.add(new THREE.Mesh(ctube(S.ar * .85, S.ar * .7, S.a2), (S.fore ? cmat(S.fore) : cloth(S.sleeve))));
    if (S.cuff) cpart(new THREE.TorusGeometry(S.ar * .78, S.ar * .3, 6, 12), S.cuff, 0, -S.a2 + S.ar * .3, 0, el, Math.PI / 2);
    const hand = cpart(csph(S.ar * .95), S.hand || S.skin, 0, -S.a2 - S.ar * .5, 0, el, 0, 0, 0, .85, 1.1, .85);
    f[s < 0 ? 'armL' : 'armR'] = sh; f[s < 0 ? 'elbowL' : 'elbowR'] = el; f[s < 0 ? 'handL' : 'handR'] = hand;
  }
  // neck and head; the face is painted on with small parts
  cpart(new THREE.CylinderGeometry(S.hr * .38, S.hr * .42, S.headY - S.hr - S.shY + 4, 10), S.skin, 0, (S.headY - S.hr + S.shY - 2) / 2 + 1, 0, body);
  const head = cgroup(body, 0, S.headY, 0); f.head = head;
  cpart(csph(S.hr, 16), S.skin, 0, 0, 0, head, 0, 0, 0, .92, 1.04, .96);
  for (const s of [-1, 1]) {
    cpart(csph(S.hr * .13, 16), 0xfbf6ee, s * S.hr * .34, S.hr * .08, S.hr * .8, head, 0, 0, 0, 1, 1.1, .6);
    cpart(csph(S.hr * .085, 14), S.iris || 0x5a3a22, s * S.hr * .34, S.hr * .07, S.hr * .865, head, 0, 0, 0, 1, 1, .5);
    cpart(csph(S.hr * .045, 10), 0x0e0a08, s * S.hr * .34, S.hr * .07, S.hr * .9, head, 0, 0, 0, 1, 1, .5);
    cpart(csph(S.hr * .022, 8), 0xffffff, s * S.hr * .34 - S.hr * .025, S.hr * .1, S.hr * .915, head);
    cpart(csph(S.hr * .14, 8), 0xe8a0a0, s * S.hr * .5, -S.hr * .25, S.hr * .74, head, 0, 0, 0, 1, .7, .4); // rosy cheeks
    cpart(new THREE.BoxGeometry(S.hr * .24, S.hr * .05, S.hr * .05), S.brow || S.hair, s * S.hr * .34, S.hr * .27, S.hr * .88, head, 0, 0, -s * .12);
  }
  cpart(csph(S.hr * .13, 8), S.skin, 0, -S.hr * .05, S.hr * .97, head, 0, 0, 0, .8, 1, S.nose || 1.1);
  cpart(csph(S.hr * .12, 8), 0xb84050, 0, -S.hr * .42, S.hr * .82, head, 0, 0, 0, 1.6, .45, .5); // mouth
  if (S.head) S.head(head, f);
  return f;
}
function pose(f, o) { for (const k in o) { const v = o[k], j = f[k]; if (!j) continue; if (typeof v === 'number') j.rotation.x = v; else j.rotation.set(v[0], v[1] || 0, v[2] || 0); } return f; }

/* Clara: a pink party frock with a rose sash and lace at the hem, white stockings and pink slippers (one comes off at the climax) */
function castClara() {
  const H = 62, S = {
    hipY: 44, l1: 21, l2: 20, lr: 3.4, hw: 4.2, shY: 72, sw: 9, a1: 14, a2: 13, ar: 2.5, headY: 85, hr: 10.5,
    skin: 0xf4d6bf, hair: 0x6a3a1a, coat: 0xf6c8d6, thigh: 0xf8f4ee, shin: 0xf8f4ee, shoe: 0xf08aa8, sleeve: 0xf6c8d6, fore: 0xf4d6bf,
    torso: [[0, 50], [7.4, 50], [7.8, 58], [8.6, 66], [8.2, 71], [5.6, 74], [3, 75], [0, 75.2]], depth: .74,
    dress: [
      [[[8.4, 57], [11, 52], [15.5, 44], [19, 36], [21, 30], [21.6, 28.5]], 0xf6c8d6, true], // the skirt, a bell to the knee
      [[[19.8, 31], [21, 28.6], [21.2, 27], [20.6, 26.4]], 0xfffaf4, true] // lace petticoat at the hem
    ],
    extra(b) {
      cpart(new THREE.TorusGeometry(8.2, 1.3, 8, 24), 0xd4507a, 0, 57.5, 0, b, Math.PI / 2, 0, 0, 1, .78, 1); // sash
      cpart(csph(2.6), 0xd4507a, -2.8, 57, -6.8, b, 0, 0, .5, 1.3, .8, .6); cpart(csph(2.6), 0xd4507a, 2.8, 57, -6.8, b, 0, 0, -.5, 1.3, .8, .6); // its bow
      cpart(new THREE.TorusGeometry(4.2, .7, 6, 18), 0xfffaf4, 0, 74.2, .4, b, Math.PI / 2 - .2); // lace collar
    },
    shoulder: 0xf6c8d6,
    head(h) {
      cpart(csph(10.9, 16), 0x6a3a1a, 0, 1.6, -1.2, h, -.35, 0, 0, .98, 1, 1); // hair over the back of the head
      cpart(csph(6.5, 12), 0x6a3a1a, 0, -8, -6.5, h, .2, 0, 0, 1.2, 1.7, .7); // long curls down her back
      for (const s of [-1, 1]) cpart(csph(3, 10), 0x6a3a1a, s * 8.6, -6, -.5, h, 0, 0, 0, .8, 1.8, .9); // curls by her ears
      for (const s of [-1, 1]) cpart(csph(3.4, 10), 0xd4507a, s * 4, 10.6, -3.4, h, 0, 0, s * .6, 1.4, .8, .6); // a big ribbon bow
      cpart(csph(1.6, 8), 0xd4507a, 0, 10.8, -3.2, h);
      cpart(new THREE.BoxGeometry(14, 1.6, 5), 0x6a3a1a, 0, 7.6, 7, h, .35); // her fringe
    }
  };
  const f = castPerson(S); f.g.scale.setScalar(H / 100);
  f.slipper = f.shoeR; f.H = H;
  return f;
}
/* Fritz: a navy jacket with gold buttons, red breeches, white stockings and black buckled shoes */
function castFritz() {
  const H = 64, S = {
    hipY: 45, l1: 21, l2: 21, lr: 3.5, hw: 4.4, shY: 73, sw: 9.8, a1: 15, a2: 13.5, ar: 2.6, headY: 86, hr: 10,
    skin: 0xf0c8a8, hair: 0x8a5a2a, coat: 0x1d2a5a, thigh: 0x8a1a2a, shin: 0xf4f0e8, shoe: 0x141018, sleeve: 0x1d2a5a, hand: 0xf0c8a8,
    torso: [[0, 42], [8.2, 42], [8.6, 47], [8.4, 58], [9.2, 68], [7.4, 72.5], [3.6, 74.4], [0, 74.6]], depth: .76,
    extra(b) {
      for (let k = 0; k < 4; k++) cpart(csph(.9, 8), 0xe8b84a, 0, 50 + k * 5.5, 7.2, b);
      cpart(new THREE.TorusGeometry(4.4, 1.2, 6, 18), 0xf4f0e8, 0, 73.6, .3, b, Math.PI / 2 - .25); // a sailor collar
    },
    head(h) {
      cpart(csph(10.4, 16), 0x8a5a2a, 0, 2.6, -1, h, -.5, 0, 0, 1, .9, 1); // short hair
      cpart(new THREE.BoxGeometry(12, 2.4, 4), 0x8a5a2a, 0, 8.4, 6.6, h, .5);
      cpart(new THREE.BoxGeometry(5, .8, 1), 0x7a3020, 0, -4.6, 9.4, h, 0, 0, .15); // a cheeky grin
    }
  };
  const f = castPerson(S); f.g.scale.setScalar(H / 100); f.H = H;
  return f;
}
/* Drosselmeyer: the old toymaker. A long black coat and cape with a red lining, a plum waistcoat, white hair, an eyepatch and a top hat */
function castDrosselmeyer() {
  const H = 92, S = {
    hipY: 50, l1: 25, l2: 23, lr: 3.6, hw: 4.6, shY: 82, sw: 11, a1: 18, a2: 16, ar: 2.8, headY: 92, hr: 7, nose: 1.8,
    skin: 0xe8c4a4, hair: 0xf0eee8, brow: 0xd8d6d0, coat: 0x4a2a5a, thigh: 0x2a2a30, shin: 0x2a2a30, shoe: 0x0e0e12, sleeve: 0x15121c, hand: 0xf4f0e8, cuff: 0xf4f0e8,
    torso: [[0, 48], [9, 48], [9.6, 56], [10.2, 70], [10.4, 78], [8.4, 82.5], [4, 84.6], [0, 84.8]], depth: .8,
    dress: [[[[10.6, 82], [11.4, 74], [12.2, 60], [13.6, 44], [15.4, 30], [16, 26]], 0x15121c, true]], // the long coat, open at the front
    extra(b) {
      for (let k = 0; k < 5; k++) cpart(csph(.8, 8), 0xe8b84a, 0, 56 + k * 4.8, 8.2, b);
      cpart(csph(2.6), 0xf4f0e8, 0, 80, 6.4, b, 0, 0, 0, 1.3, .9, .7); // cravat
      const cape = new THREE.ConeGeometry(19, 66, 20, 1, true, Math.PI * .55, Math.PI * .9); // the cape hangs round his back
      cpart(cape, cmat(0x0e0b12, { side: THREE.FrontSide }), 0, 52, -1.5, b);
      cpart(cape.clone(), cmat(0x6a0f1c, { side: THREE.BackSide }), 0, 52, -1.5, b, 0, 0, 0, .985, 1, .985);
      cpart(new THREE.TorusGeometry(1.6, .3, 6, 12), 0xe8b84a, 6, 66, 8.4, b); // a watch chain's fob
    },
    head(h) {
      for (const s of [-1, 1]) cpart(csph(3.4, 10), 0xf0eee8, s * 6.4, -.8, -1.6, h, 0, 0, 0, .7, 1.2, 1); // wild white hair at the sides
      cpart(new THREE.CylinderGeometry(2.1, 2.1, .6, 14), 0x0a0a0c, -2.4, .6, 6.8, h, Math.PI / 2); // the eyepatch
      cpart(new THREE.TorusGeometry(7, .25, 4, 24), 0x0a0a0c, 0, 1.6, 0, h, Math.PI / 2 - .25, 0, -.2, 1, 1, .9);
      cpart(new THREE.CylinderGeometry(6.6, 6.2, 16, 18), 0x0e0b12, 0, 12, -.4, h); // top hat
      cpart(new THREE.CylinderGeometry(10.4, 10.4, .9, 22), 0x0e0b12, 0, 4.6, -.4, h);
      cpart(new THREE.CylinderGeometry(6.4, 6.4, 2, 18), 0x6a0f1c, 0, 5.8, -.4, h);
      cpart(new THREE.BoxGeometry(5, 1.4, 1), 0xd8d6d0, 0, -3.2, 6.6, h); // a moustache
    }
  };
  const f = castPerson(S); f.g.scale.setScalar(H / 100); f.H = H + 12;
  return f;
}

/* the nutcracker: you. Built 100 tall, scaled to toy size. A tall black shako with a gold badge and a red plume, a painted face,
   white hair, a white beard on a big square lever jaw, a red coat with gold trim, white trousers and black boots */
const NUT_H = 2.4;
function castNutcracker() {
  const g = new THREE.Group(), body = cgroup(g), f = { g, body };
  const RED = clacq(0xa8102a), GOLD = cmat(0xe8b84a, { metalness: .85, roughness: .28, envMapIntensity: 1.3 }), WHITE = clacq(0xf3ead6), BLACK = clacq(0x141018), SKIN = clacq(0xf3d3b0);
  for (const s of [-1, 1]) { // legs: white trousers into tall black boots
    const hip = cgroup(body, s * 5.4, 44, 0); hip.add(new THREE.Mesh(ctube(4.6, 4.3, 22), WHITE));
    const knee = cgroup(hip, 0, -22, 0); knee.add(new THREE.Mesh(ctube(4.6, 4.8, 19), BLACK));
    cpart(new THREE.BoxGeometry(9.4, 4.4, 14), BLACK, 0, -19 + 2.2, 2.4, knee);
    cpart(new THREE.TorusGeometry(4.7, .7, 6, 14), GOLD, 0, -1.4, 0, knee, Math.PI / 2);
    f[s < 0 ? 'legL' : 'legR'] = hip; f[s < 0 ? 'kneeL' : 'kneeR'] = knee;
  }
  cpart(clathe([[0, 40], [11.6, 40], [12, 50], [11.4, 62], [11.8, 68], [10, 71.5], [6, 73], [0, 73.2]]), RED, 0, 0, 0, body, 0, 0, 0, 1, 1, .86); // the coat
  cpart(clathe([[11.8, 50], [13, 44], [14.2, 36], [14.4, 34.4]], 18), (RED.side = THREE.DoubleSide, RED), 0, 0, 0, body, 0, 0, 0, 1, 1, .88); // its skirt
  cpart(new THREE.TorusGeometry(14.2, .9, 6, 24), GOLD, 0, 34.6, 0, body, Math.PI / 2, 0, 0, 1, .88, 1); // gold hem
  cpart(new THREE.TorusGeometry(11.9, 1.6, 6, 24), BLACK, 0, 50, 0, body, Math.PI / 2, 0, 0, 1, .86, 1); // black belt
  cpart(new THREE.BoxGeometry(4.2, 3.6, 1.2), GOLD, 0, 50, 10.6, body); // buckle
  for (const y of [54, 59, 64, 69]) for (const s of [-1, 1]) cpart(csph(.9, 8), GOLD, s * 3, y, 10.2 - (y - 54) * .02, body);
  cpart(new THREE.BoxGeometry(2.2, 22, .8), WHITE, 0, 61, 10.2, body); // white front panel
  for (const s of [-1, 1]) { // arms: red sleeves, gold cuffs, white gloves, gold epaulettes with fringe
    const sh = cgroup(body, s * 13, 68, 0); sh.add(new THREE.Mesh(ctube(4, 3.7, 15), RED));
    cpart(csph(5.4, 12), GOLD, 0, 2, 0, sh, 0, 0, 0, 1.1, .5, 1);
    for (let k = 0; k < 7; k++) cpart(new THREE.CylinderGeometry(.5, .5, 3, 4), GOLD, Math.cos(k) * 4.6, -.6, Math.sin(k) * 4.6, sh);
    const el = cgroup(sh, 0, -15, 0); el.add(new THREE.Mesh(ctube(3.7, 3.4, 12), RED));
    cpart(new THREE.CylinderGeometry(4, 4, 2.6, 12), GOLD, 0, -11, 0, el);
    const hand = cpart(csph(3.6, 10), WHITE, 0, -15.2, 0, el, 0, 0, 0, .9, 1.1, 1);
    f[s < 0 ? 'armL' : 'armR'] = sh; f[s < 0 ? 'elbowL' : 'elbowR'] = el; f[s < 0 ? 'handL' : 'handR'] = hand;
  }
  // the nutcracker's head: big and blocky, painted
  const head = cgroup(body, 0, 73, 0); f.head = head;
  const nut = cgroup(head); f.nutHead = nut;
  cpart(new THREE.CylinderGeometry(10.4, 10.8, 20, 16), SKIN, 0, 11, 0, nut);
  for (const s of [-1, 1]) {
    cpart(csph(2.4, 16), 0xfffaf0, s * 4, 14, 9.6, nut, 0, 0, 0, 1.15, 1, .5); cpart(csph(1.4, 14), 0x2c5fb6, s * 3.8, 13.9, 10.4, nut, 0, 0, 0, 1, 1, .4); cpart(csph(.75, 10), 0x0d0b12, s * 3.8, 13.9, 10.8, nut, 0, 0, 0, 1, 1, .4); cpart(csph(.35, 8), 0xffffff, s * 3.8 - .5, 14.5, 10.95, nut);
    cpart(new THREE.BoxGeometry(5, 1.3, 1), BLACK, s * 4, 17.6, 10.2, nut, 0, 0, s * -.25);
    cpart(csph(2, 8), 0xe07a7a, s * 6.4, 9.4, 9.4, nut, 0, 0, 0, 1, .7, .3);
    cpart(csph(4.4, 10), WHITE, s * 9.6, 13, -2, nut, 0, 0, 0, .7, 1.4, 1.2); // white hair at the sides
  }
  cpart(new THREE.BoxGeometry(2.6, 4.8, 3.4), SKIN, 0, 11.4, 11, nut, -.2); // a long straight nose
  cpart(new THREE.BoxGeometry(13, 2.4, 2.4), WHITE, 0, 7.8, 10.4, nut, 0, 0, 0); // moustache
  cpart(new THREE.BoxGeometry(12, 3.2, 1), 0x2a0808, 0, 5.4, 10.2, nut); // the open mouth
  for (let k = 0; k < 5; k++) cpart(new THREE.BoxGeometry(1.8, 1.6, .6), WHITE, -4.4 + k * 2.2, 6.2, 10.6, nut); // big square teeth
  const jaw = cgroup(nut, 0, 4.8, -7); f.jaw = jaw; // the lever jaw hinges at the back
  cpart(new THREE.BoxGeometry(13.6, 5, 17), SKIN, 0, -2.6, 7.8, jaw);
  for (let k = 0; k < 5; k++) cpart(new THREE.BoxGeometry(1.8, 1.4, .6), WHITE, -4.4 + k * 2.2, -.6, 16.4, jaw);
  cpart(clathe([[0, -12], [3, -10], [6, -5], [7, 0], [0, 0.1]], 12), WHITE, 0, -4.2, 11, jaw, 0, 0, 0, 1, 1, .45); // the beard
  const lever = cpart(new THREE.BoxGeometry(5, 3, 14), RED, 0, -1.4, -6, jaw); void lever; // the lever, down his back
  const band = cgroup(nut); band.visible = false; f.bandage = band; // Clara's handkerchief, tied round the mended jaw
  cpart(new THREE.CylinderGeometry(11.4, 11.6, 3.4, 18, 1, true), cmat(0xfbf8f2, { side: THREE.DoubleSide }), 0, 3.2, 0, band, .12);
  for (const s of [-1, 1]) cpart(csph(2, 8), 0xfbf8f2, 11.2, 3.6 + s * 1.2, -2.4, band, 0, 0, s * .6, 1, .6, 1.4); // the knot
  const hat = cgroup(nut, 0, 21, 0); f.hat = hat; // the tall shako
  cpart(new THREE.CylinderGeometry(11.6, 10.8, 26, 18), BLACK, 0, 13, 0, hat);
  cpart(new THREE.TorusGeometry(11, 1.1, 6, 24), GOLD, 0, 3, 0, hat, Math.PI / 2); cpart(new THREE.TorusGeometry(11.6, 1.1, 6, 24), GOLD, 0, 25.4, 0, hat, Math.PI / 2);
  cpart(new THREE.OctahedronGeometry(3.6), GOLD, 0, 14, 11.2, hat, 0, 0, 0, 1, 1.2, .4); // badge
  cpart(new THREE.BoxGeometry(16, 1.2, 7), BLACK, 0, .8, 10, hat, .15); // visor
  cpart(csph(3.6, 10), RED, 0, 30, 0, hat, 0, 0, 0, 1, 1.7, 1); // plume
  cpart(new THREE.TorusGeometry(10.2, .5, 4, 20, Math.PI), GOLD, 0, 1, 1, hat, 0, 0, Math.PI); // chin strap
  // the prince: a young man's face and a gold crown, the same coat
  const pr = cgroup(head); pr.visible = false; f.princeHead = pr;
  cpart(new THREE.CylinderGeometry(3.2, 3.6, 6, 10), 0xf3d3b0, 0, 2, 0, pr);
  cpart(csph(8.2, 16), 0xf3d3b0, 0, 11, 0, pr, 0, 0, 0, .92, 1.06, .96);
  cpart(csph(8.6, 16), 0x5a3418, 0, 13, -1.4, pr, -.45, 0, 0, .98, .95, 1);
  for (const s of [-1, 1]) { cpart(csph(.8, 8), 0x1a1410, s * 2.8, 12, 7.4, pr); cpart(new THREE.BoxGeometry(2.4, .5, .5), 0x5a3418, s * 2.8, 14, 7.6, pr); }
  cpart(csph(1, 8), 0xf3d3b0, 0, 10.6, 8, pr); cpart(new THREE.BoxGeometry(3, .6, .6), 0xb84050, 0, 7.6, 7.4, pr);
  const crown = cgroup(pr, 0, 19.6, 0);
  cpart(new THREE.CylinderGeometry(6.4, 6, 3.2, 16, 1, true), cmat(0xe8b84a, { metalness: .7, roughness: .3, side: THREE.DoubleSide }), 0, 0, 0, crown);
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; cpart(new THREE.ConeGeometry(1.1, 3.4, 4), GOLD, Math.sin(a) * 6.2, 3, Math.cos(a) * 6.2, crown); }
  cpart(csph(1.1, 8), 0xd4213a, 0, .4, 6.4, crown);
  const cape = new THREE.ConeGeometry(14, 52, 18, 1, true, Math.PI * .6, Math.PI * .8);
  const capeM = cpart(cape, cmat(0xf6f0e4, { side: THREE.DoubleSide }), 0, 46, -1.5, body); capeM.visible = false; f.cape = capeM;
  f.prince = on => { nut.visible = !on; pr.visible = !!on; capeM.visible = !!on; };
  g.scale.setScalar(NUT_H / 128);
  f.H = NUT_H;
  return f;
}
/* a little musket for the nutcracker to carry (and to lose), at the same toy scale */
function castMusket() {
  const g = new THREE.Group();
  cpart(new THREE.BoxGeometry(.09, .1, 1.1), 0x6a2a18, 0, 0, 0, g);
  cpart(new THREE.CylinderGeometry(.03, .03, .9, 8), cmat(0x2b2f3a, { metalness: .6, roughness: .35 }), 0, .06, .55, g, Math.PI / 2);
  cpart(new THREE.BoxGeometry(.012, .03, .3), cmat(0xdfe6f2, { metalness: .8, roughness: .2 }), .04, .06, 1.15, g);
  return g;
}
/* a toy soldier of the Nutcracker's army, toy size like you (about 2 tall with his shako): blue coat, white crossbelts,
   red trousers, a shako with a plume, and a musket on his shoulder. Arms swing like everyone else's. */
function castSoldier(coat = 0x1d3a8a) {
  const S = {
    hipY: 44, l1: 22, l2: 20, lr: 4, hw: 5, shY: 70, sw: 11.5, a1: 15, a2: 13, ar: 3.4, headY: 82, hr: 9,
    skin: 0xf3d3b0, hair: 0x2a1a10, coat, thigh: 0xb3122e, shin: 0x141018, shoe: 0x141018, sleeve: coat, hand: 0xf3ead6, cuff: 0xe8b84a,
    torso: [[0, 40], [10.4, 40], [10.8, 50], [10.4, 62], [10.6, 67], [8.4, 70.6], [4, 72], [0, 72.2]], depth: .84,
    extra(b) {
      cpart(new THREE.BoxGeometry(2.4, 34, 1), 0xf6f0e4, 0, 56, 9.2, b, 0, 0, .62); cpart(new THREE.BoxGeometry(2.4, 34, 1), 0xf6f0e4, 0, 56, 9.2, b, 0, 0, -.62); // crossbelts
      cpart(new THREE.TorusGeometry(10.7, 1.3, 6, 20), 0x141018, 0, 46, 0, b, Math.PI / 2, 0, 0, 1, .84, 1);
      for (const s of [-1, 1]) cpart(csph(4.4, 10), 0xe8b84a, s * 11.5, 71, 0, b, 0, 0, 0, 1.1, .45, 1); // epaulettes
    },
    head(h) {
      cpart(new THREE.CylinderGeometry(9.6, 8.8, 20, 14), 0x141018, 0, 14, -.4, h); // shako
      cpart(new THREE.TorusGeometry(9.2, .9, 5, 18), 0xe8b84a, 0, 5, -.4, h, Math.PI / 2);
      cpart(new THREE.OctahedronGeometry(2.6), 0xe8b84a, 0, 13, 8.8, h, 0, 0, 0, 1, 1.2, .4);
      cpart(csph(2.8, 8), 0xd4213a, 0, 27, -.4, h, 0, 0, 0, 1, 1.8, 1);
      cpart(new THREE.BoxGeometry(12, 2.2, 2), 0x3a2414, 0, -2.6, 8.2, h); // moustache
    }
  };
  const f = castPerson(S); f.g.scale.setScalar(2 / 100); f.H = 2;
  const gun = castMusket(); gun.scale.setScalar(36); gun.rotation.set(-1.45, 0, 0); gun.position.set(0, -10, 2); f.elbowR.add(gun); f.gun = gun;
  return f;
}
/* a light dancer for the Land of Sweets: ten-odd smooth parts instead of castPerson's fifty, so a stage full of them stays easy
   on a phone. o = { H, skin, hair, top, skirt (a [radius, length] tutu or a gown), skirtCol, legs, shoe, arms, hat(headGroup) }.
   Returns { g, body, head, armL, armR, legL, legR } with the same joints as castPerson: limbs hang down at rotation 0. */
function castDancer(o) {
  const g = new THREE.Group(), body = cgroup(g), f = { g, body };
  const H = o.H || 1.8, top = o.top || 0xf6c8d6;
  for (const s of [-1, 1]) {
    const hip = cgroup(body, s * 5, 50, 0); hip.add(new THREE.Mesh(ctube(4, 2.6, 48, 8), cmat(o.legs || 0xf8f4ee)));
    cpart(csph(3, 8), o.shoe || 0xf08aa8, 0, -48, 1.6, hip, 0, 0, 0, .9, .6, 1.7);
    f[s < 0 ? 'legL' : 'legR'] = hip;
  }
  cpart(clathe([[0, 48], [9, 48], [7.6, 60], [9.4, 72], [7, 77], [0, 78]], 12), top, 0, 0, 0, body, 0, 0, 0, 1, 1, .76);
  if (o.skirt) {
    const [r, len] = o.skirt;
    const m = cpart(clathe([[7.8, 56], [r * .7, 56 - len * .5], [r, 56 - len], [r * .9, 55.6 - len]], 18), cmat(o.skirtCol || top, { side: THREE.DoubleSide }), 0, 0, 0, body, 0, 0, 0, 1, 1, .9);
    f.skirt = m;
  }
  for (const s of [-1, 1]) {
    const sh = cgroup(body, s * 10, 74, 0); sh.add(new THREE.Mesh(ctube(2.6, 1.8, 34, 7), cmat(o.arms || o.skin || 0xf4d6bf)));
    f[s < 0 ? 'armL' : 'armR'] = sh;
  }
  const head = cgroup(body, 0, 88, 0); f.head = head;
  cpart(csph(9, 12), o.skin || 0xf4d6bf, 0, 0, 0, head, 0, 0, 0, .92, 1.05, .96);
  cpart(csph(9.4, 12), o.hair || 0x6a3a1a, 0, 2, -1.2, head, -.45, 0, 0, .98, .95, 1);
  for (const s of [-1, 1]) cpart(csph(.9, 6), 0x1a1410, s * 3, .6, 8.2, head);
  if (o.hat) o.hat(head, f);
  g.scale.setScalar(H / 100); f.H = H;
  return f;
}
