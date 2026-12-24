/* levels/shared/parlor-room.js: the Stahlbaums' parlor, the room of mission 1 and of the finale.
   A page loads it with data-shared="parlor-room"; the mission sets HALF and WALLH first, then calls
     const ROOM = parlorRoom({ wicked, gifts, letters, drums })
   wicked: the finale's version (darker boards, scorch marks, green fire, glowing mouse holes).
   gifts / letters / drums: where the cover stands, if a mission moves it.
   It returns { obs, addObs, spawnPts, flames, flameMat, winMat, moonPatch, star, treeLights }:
   obs is the list of boxes for boxRoom(HALF, WALLH, obs), spawnPts the mouse holes. */
const PARLOR_GIFTS = [[-36, -26, 8, 7, 6, 0x2f5fbf, 0xe8b84a], [-24, -40, 10, 8, 8, 0xd4213a, 0xf0f0f0], [-40, -18, 5, 5, 4, 0xe8b84a, 0xd4213a],
  [-30, -33, 4, 4, 3, 0x6a2fbf, 0xe8b84a], [18, -10, 7, 6, 5, 0x1f7a4a, 0xd4213a], [-14, 10, 6, 6, 4, 0xd4213a, 0xe8b84a],
  [26, 24, 9, 7, 7, 0x2f5fbf, 0xf0f0f0], [-30, 34, 8, 8, 6, 0xe8b84a, 0x1f7a4a], [44, -22, 6, 9, 5, 0xd4213a, 0xe8b84a],
  [52, 44, 7, 7, 9, 0x6a2fbf, 0xf0f0f0], [-56, 10, 6, 6, 5, 0x1f7a4a, 0xe8b84a], [8, -40, 6, 5, 4, 0x2f5fbf, 0xe8b84a]];
const PARLOR_LETTERS = [[6, 18, 'N', '#b3122e'], [8, 18, 'U', '#2f5fbf'], [7, 18, 'T', '#1f7a4a', 2], [-6, -18, 'M', '#e8a33a'], [-8, -16, 'K', '#6a2fbf'], [34, 6, 'A', '#b3122e'], [-20, 22, 'B', '#2f5fbf']];
const PARLOR_DRUMS = [[-4, 36], [40, -40], [-50, 40]];

function parlorRoom(o = {}) {
  const W = !!o.wicked, obs = [];
  const addObs = (x, z, w, d, h, extra) => { const b = Object.assign({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, h }, extra || {}); obs.push(b); return b; };

  // floorboards, and the rug in the middle
  const floorTex = canvasTex(512, 512, (g, w, h) => {
    const rows = 8, rh = h / rows;
    for (let r = 0; r < rows; r++) {
      let x = -(r % 3) * 70;
      while (x < w) {
        const len = rnd(140, 260), l = W ? rnd(24, 33) : rnd(26, 36);
        g.fillStyle = `hsl(26,${W ? 48 : 52}%,${l}%)`; g.fillRect(x, r * rh, len, rh);
        for (let k = 0; k < 6; k++) { g.fillStyle = `hsla(24,50%,${l - 8}%,.35)`; g.fillRect(x, r * rh + rnd(4, rh - 4), len, 1.5); }
        g.fillStyle = '#2a1408'; g.fillRect(x, r * rh, 3, rh); x += len;
      }
      g.fillStyle = '#1e0e05'; g.fillRect(0, r * rh, w, 3);
    }
  }, [10, 10]);
  mesh(new THREE.PlaneGeometry(HALF * 2, HALF * 2), new THREE.MeshStandardMaterial({ map: floorTex, roughness: .7 })).rotation.x = -Math.PI / 2;
  const rugTex = canvasTex(512, 384, (g, w, h) => {
    g.fillStyle = '#7a0c1e'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#e8b84a'; g.lineWidth = 14; g.strokeRect(14, 14, w - 28, h - 28);
    g.strokeStyle = '#1d2a5a'; g.lineWidth = 10; g.strokeRect(38, 38, w - 76, h - 76);
    for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) {
      const x = 74 + i * 46, y = 70 + j * 49; g.save(); g.translate(x, y); g.rotate(Math.PI / 4);
      g.fillStyle = (i + j) % 2 ? '#1d2a5a' : '#b8862e'; g.fillRect(-10, -10, 20, 20); g.restore();
    }
    if (W) { // scorch marks from the rat magic
      for (let k = 0; k < 14; k++) { g.fillStyle = 'rgba(10,6,4,.35)'; g.beginPath(); g.ellipse(rnd(60, w - 60), rnd(40, h - 40), rnd(10, 30), rnd(6, 16), rnd(0, 3), 0, 7); g.fill(); }
    } else {
      g.fillStyle = '#e8b84a'; g.beginPath(); g.ellipse(w / 2, h / 2, 70, 50, 0, 0, 7); g.fill();
      g.fillStyle = '#7a0c1e'; g.beginPath(); g.ellipse(w / 2, h / 2, 50, 34, 0, 0, 7); g.fill();
    }
  });
  mesh(new THREE.PlaneGeometry(78, 58), new THREE.MeshStandardMaterial({ map: rugTex, roughness: 1 }), 4, .03, 8).rotation.x = -Math.PI / 2;

  // walls, baseboards, ceiling
  const wallTex = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#173a2c'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#1f4a38'; for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 26, h);
    g.fillStyle = '#c9a24a55';
    for (let x = 13; x < w; x += 64) for (let y = 20; y < h; y += 64) { g.beginPath(); g.moveTo(x, y - 10); g.lineTo(x + 8, y); g.lineTo(x, y + 10); g.lineTo(x - 8, y); g.fill(); }
  }, [14, 6]);
  const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: .95 });
  [[0, -HALF, 0], [0, HALF, Math.PI], [-HALF, 0, Math.PI / 2], [HALF, 0, -Math.PI / 2]].forEach(([x, z, r]) => {
    mesh(new THREE.PlaneGeometry(HALF * 2, WALLH), wallMat, x, WALLH / 2, z).rotation.y = r;
    const bb = mesh(new THREE.BoxGeometry(HALF * 2, 3.2, .8), M(0xe9dcc3), x, 1.6, z); bb.rotation.y = r; bb.translateZ(.4);
  });
  mesh(new THREE.PlaneGeometry(HALF * 2, HALF * 2), M(0x10142a), 0, WALLH, 0).rotation.x = Math.PI / 2;

  // mouse holes in the baseboard: where the mice come in
  const holes = [[-HALF, 22, Math.PI / 2], [-HALF, -14, Math.PI / 2], [HALF, 30, -Math.PI / 2], [HALF, -38, -Math.PI / 2], [38, HALF, Math.PI], [-46, HALF, Math.PI], [40, -HALF, 0], [-22, -HALF, 0]];
  const spawnPts = holes.map(([x, z, r]) => {
    const h = mesh(new THREE.CircleGeometry(2.6, 14, 0, Math.PI), B(0x050305), x, 0, z); h.rotation.y = r; h.translateZ(.85);
    if (W) { const gl = glowSprite(0x66ff55, 5, .35); gl.position.copy(h.position); gl.position.y = 1.2; scene.add(gl); }
    return { x: x - Math.sign(x) * (Math.abs(x) === HALF ? 3 : 0), z: z - Math.sign(z) * (Math.abs(z) === HALF ? 3 : 0) };
  });

  // the fireplace on the north wall, with the clock on the mantel
  const flames = [], flameMat = new THREE.MeshBasicMaterial({ color: W ? 0x6aff4a : 0xff8a20 });
  {
    const fx = 0, fz = -HALF + 4;
    mesh(new THREE.BoxGeometry(34, 26, 8), M(0x6b2a22), fx, 13, fz);
    mesh(new THREE.BoxGeometry(40, 2.5, 11), M(0x3b2418), fx, 27, fz + 1);
    mesh(new THREE.BoxGeometry(18, 12, 2), B(0x0a0505), fx, 6, fz + 3.6);
    for (let i = -1; i <= 1; i++) { const l = mesh(new THREE.CylinderGeometry(.8, .8, 9, 6), M(0x3a2010), fx + i * 2.2, 1.2, fz + 3); l.rotation.z = Math.PI / 2; l.rotation.y = i * .3; }
    for (let i = 0; i < 5; i++) flames.push(mesh(new THREE.ConeGeometry(1.4, rnd(4, 7), 5), flameMat, fx + (i - 2) * 2.4, 4, fz + 3.2));
    addObs(fx, fz, 34, 8.4, 26);
    mesh(new THREE.BoxGeometry(5, 8, 3), M(0x2a1a10), fx + 12, 32, fz + 1);
    mesh(new THREE.CircleGeometry(1.8, 16), M(0xf0e6cc), fx + 12, 33.4, fz + 2.6);
    mesh(new THREE.BoxGeometry(.15, 1.5, .1), B(0x111111), fx + 12, 34.1, fz + 2.7).geometry.translate(0, .1, 0);
  }

  // the window on the east wall, and the moonlight it lets in
  const winMat = B(W ? 0x3a5a9a : 0x4a6fb8);
  let moonPatch;
  {
    const wx = HALF - .3, wy = 36, wz = 4;
    mesh(new THREE.PlaneGeometry(26, 36), winMat, wx, wy, wz).rotation.y = -Math.PI / 2;
    const frame = M(0xe9dcc3);
    mesh(new THREE.BoxGeometry(1, 38, 1.4), frame, wx, wy, wz); mesh(new THREE.BoxGeometry(1, 1.4, 28), frame, wx, wy, wz);
    [-13, 13].forEach(d => mesh(new THREE.BoxGeometry(1, 38, 1.2), frame, wx, wy, wz + d));
    [-18, 18].forEach(d => mesh(new THREE.BoxGeometry(1, 1.2, 28), frame, wx, wy + d, wz));
    mesh(new THREE.CircleGeometry(3, 20), B(W ? 0xe4f8c8 : 0xf4f1d8), wx - .2, wy + 9, wz - 6).rotation.y = -Math.PI / 2;
    moonPatch = mesh(new THREE.PlaneGeometry(40, 30), new THREE.MeshBasicMaterial({ map: glowTex, color: 0xaac8ff, transparent: true, opacity: W ? .25 : .32, blending: THREE.AdditiveBlending, depthWrite: false }), wx - 26, .06, wz);
    moonPatch.rotation.x = -Math.PI / 2;
  }

  // the Christmas tree in the north-west corner
  let star, treeLights;
  {
    const tx = -48, tz = -48;
    mesh(new THREE.CylinderGeometry(3, 3.6, 12, 7), M(0x4a2a14), tx, 6, tz); addObs(tx, tz, 6.4, 6.4, 60);
    mesh(new THREE.CylinderGeometry(7, 6, 4, 8), M(0x8a1020), tx, 2, tz); addObs(tx, tz, 13, 13, 4);
    const green = M(0x1d5a34), green2 = M(0x236b3e);
    const tiers = [[30, 28, 10], [24, 24, 30], [17, 20, 47], [10, 16, 61]];
    tiers.forEach(([r, h, y], i) => mesh(new THREE.ConeGeometry(r, h, 9), i % 2 ? green2 : green, tx, y + h / 2, tz));
    star = mesh(new THREE.OctahedronGeometry(3.2), B(0xffe27a), tx, 80, tz); star.scale.y = 1.4;
    const ornCols = [0xd4213a, 0xe8b84a, 0x3a6be0, 0xb04ad8, 0xe8e8e8];
    const orn = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), M(0xffffff, { roughness: .25, metalness: .6, flatShading: false }), 46);
    treeLights = new THREE.InstancedMesh(new THREE.SphereGeometry(.45, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffffff }), 90);
    const dummy = new THREE.Object3D(), col = new THREE.Color();
    const onCone = () => { const t = tiers[Math.floor(Math.random() * 4)]; const f = Math.random() * .85; const a = Math.random() * 6.283; const rr = t[0] * (1 - f) + .6; return [tx + Math.cos(a) * rr, t[2] + t[1] * f, tz + Math.sin(a) * rr]; };
    for (let i = 0; i < 46; i++) { dummy.position.set(...onCone()); dummy.scale.setScalar(rnd(1.2, 2.2)); dummy.updateMatrix(); orn.setMatrixAt(i, dummy.matrix); orn.setColorAt(i, col.setHex(ornCols[i % 5])); }
    for (let i = 0; i < 90; i++) { dummy.position.set(...onCone()); dummy.scale.setScalar(1); dummy.updateMatrix(); treeLights.setMatrixAt(i, dummy.matrix); treeLights.setColorAt(i, col.setHex([0xffd27a, 0xff6a6a, 0x7affb0, 0x7ab8ff][i % 4])); }
    scene.add(orn, treeLights);
  }

  // cover: big gifts, letter blocks, drums, the sofa and the side table
  function gift(x, z, w, d, h, c, rc) {
    mesh(new THREE.BoxGeometry(w, h, d), M(c), x, h / 2, z);
    const rib = M(rc, { roughness: .5 });
    mesh(new THREE.BoxGeometry(w + .08, h + .08, Math.min(1, d * .14)), rib, x, h / 2, z);
    mesh(new THREE.BoxGeometry(Math.min(1, w * .14), h + .08, d + .08), rib, x, h / 2, z);
    const bow = new THREE.TorusGeometry(Math.min(w, d) * .14, Math.min(w, d) * .05, 5, 10);
    mesh(bow, rib, x - Math.min(w, d) * .12, h + .4, z).rotation.y = .6;
    mesh(bow, rib, x + Math.min(w, d) * .12, h + .4, z).rotation.y = -.6;
    addObs(x, z, w, d, h);
  }
  (o.gifts || PARLOR_GIFTS).forEach(a => gift(...a));
  const letterTex = (ch, bg) => canvasTex(64, 64, (g) => { g.fillStyle = bg; g.fillRect(0, 0, 64, 64); g.strokeStyle = '#f6ecd9'; g.lineWidth = 5; g.strokeRect(4, 4, 56, 56); g.fillStyle = '#f6ecd9'; g.font = '900 40px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 32, 35); });
  (o.letters || PARLOR_LETTERS).forEach(([x, z, ch, bg, y = 0]) => {
    mesh(new THREE.BoxGeometry(2, 2, 2), new THREE.MeshStandardMaterial({ map: letterTex(ch, bg), roughness: .8 }), x, 1 + y, z);
    if (!y) addObs(x, z, 2, 2, 2); else obs.forEach(b => { if (b.x0 < x && b.x1 > x && b.z0 < z && b.z1 > z) b.h = 4; });
  });
  (o.drums || PARLOR_DRUMS).forEach(([x, z]) => {
    mesh(new THREE.CylinderGeometry(2.4, 2.4, 3, 12), M(0xb3122e), x, 1.5, z);
    [.15, 2.85].forEach(y => mesh(new THREE.CylinderGeometry(2.5, 2.5, .3, 12), M(0xe8b84a, { metalness: .5, roughness: .4 }), x, y, z));
    mesh(new THREE.CylinderGeometry(2.3, 2.3, .05, 12), M(0xf3ead6), x, 3.02, z);
    addObs(x, z, 4.4, 4.4, 3);
  });
  { // the sofa along the south wall
    const sx = 0, sz = HALF - 10, plush = M(0x5a1a2e);
    mesh(new THREE.BoxGeometry(56, 13, 20), plush, sx, 6.5, sz);
    mesh(new THREE.BoxGeometry(56, 18, 6), plush, sx, 22, sz + 7);
    [-30, 30].forEach(d => mesh(new THREE.BoxGeometry(6, 18, 20), plush, sx + d, 9, sz));
    addObs(sx, sz, 64, 20, 30);
  }
  { // the side table on the east side (you can walk under it)
    const x = 54, z = 0, wood = M(0x5a3418);
    mesh(new THREE.BoxGeometry(22, 1.4, 16), wood, x, 22, z);
    [[-9, -6], [9, -6], [-9, 6], [9, 6]].forEach(([a, b]) => { mesh(new THREE.BoxGeometry(1.4, 22, 1.4), wood, x + a, 11, z + b); addObs(x + a, z + b, 1.4, 1.4, 22); });
    mesh(new THREE.CylinderGeometry(1.6, 2.4, 6, 8), M(0x2f5fbf, { roughness: .3 }), x, 26, z);
    if (!W) { mesh(new THREE.CylinderGeometry(.6, .6, 4, 8), M(0xf3ead6), x + 6, 24.7, z + 3); mesh(new THREE.ConeGeometry(.35, 1, 5), B(0xffc860), x + 6, 27.3, z + 3); }
  }
  return { obs, addObs, spawnPts, flames, flameMat, winMat, moonPatch, star, treeLights };
}
