/* levels/finale/clearing.js: the forest clearing where the angels open the portal to the Land of Sweets, for the finale.
   Loaded before level.js (data-extra="clearing.js"). The mission sets HALF first, then calls
     const ROOM = forestClearing()
   It returns what the old parlor room returned, so the rest of the mission works the same:
   { obs, addObs, spawnPts, flames, flameMat, winMat, moonPatch, star, treeLights }.
   obs is the list of boxes for boxRoom(HALF, WALLH, obs); spawnPts are the gaps in the trees the rats run out of.
   Everything is big: you are toy size, so a pine is a giant and a rock is a hill. Trees and rocks are instanced, to stay light on phones. */
function forestClearing() {
  const obs = [];
  const addObs = (x, z, w, d, h, extra) => { const b = Object.assign({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, h }, extra || {}); obs.push(b); return b; };
  let sd = 4242; const sr = () => { sd = sd * 16807 % 2147483647; return (sd - 1) / 2147483646; };
  const L = (c, o) => new THREE.MeshLambertMaterial(Object.assign({ color: c }, o || {}));

  // snow underfoot, trampled a little where the rats have danced
  const snowTex = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#d6e0f0'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { g.fillStyle = 'hsla(222,35%,74%,.35)'; g.beginPath(); g.ellipse(rnd(0, w), rnd(0, h), rnd(8, 26), rnd(3, 9), rnd(0, 3), 0, 7); g.fill(); }
    for (let i = 0; i < 1200; i++) { g.fillStyle = `hsla(215,40%,${rnd(80, 100)}%,.5)`; g.fillRect(rnd(0, w), rnd(0, h), rnd(1, 3), rnd(1, 3)); }
  }, [26, 26]);
  const ground = mesh(new THREE.PlaneGeometry(420, 420, 12, 12), new THREE.MeshStandardMaterial({ map: snowTex, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;

  // the night sky: stars, the moon, and a band of glow low on the horizon that turns gold at dawn (winMat)
  {
    const n = 360, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const a = sr() * 6.283, e = .2 + sr() * 1.3, r = 380; pos.set([Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xd8e2ff, size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: .85 })));
  }
  const moon = mesh(new THREE.CircleGeometry(14, 24), new THREE.MeshBasicMaterial({ color: 0xe4eaff, fog: false }), 150, 170, -300); moon.lookAt(0, 0, 0);
  const moonGlow = glowSprite(0x7a90e0, 120, .4); moonGlow.position.copy(moon.position); scene.add(moonGlow);
  const winMat = new THREE.MeshBasicMaterial({ color: 0x24305a, transparent: true, opacity: .45, fog: false, side: THREE.BackSide, depthWrite: false });
  const band = mesh(new THREE.CylinderGeometry(330, 330, 70, 32, 1, true), winMat, 0, 30, 0); band.renderOrder = -1;
  // moonlight lying on the snow in the middle of the clearing (it warms to sunlight at dawn)
  const moonPatch = mesh(new THREE.CircleGeometry(30, 32), new THREE.MeshBasicMaterial({ color: 0x9fb0e8, transparent: true, opacity: .25, depthWrite: false }), 10, .06, 6);
  moonPatch.rotation.x = -Math.PI / 2;

  // pines: a thick wall of them all round the clearing, and a few inside it for cover
  const pines = [];
  const pine = (x, z, s, solid) => { pines.push({ x, z, s }); if (solid) addObs(x, z, 3.2 * s, 3.2 * s, 60 * s); };
  for (let k = 0; k < 150; k++) {
    const a = sr() * 6.283, r = 88 + sr() * 70, x = Math.cos(a) * r, z = Math.sin(a) * r;
    pine(x, z, 1.4 + sr() * 1.4, false);
  }
  for (const [x, z] of [[-77, 0], [-80, 50], [-60, 80], [0, -84], [60, -82], [82, 60], [84, -10], [-84, -50]]) pine(x + rnd(-3, 3), z + rnd(-3, 3), 1.3 + sr() * .5, false);
  [[-58, -46, 1.25], [56, 22, 1.05], [-62, 38, 1], [36, -56, .9], [62, -42, 1.1]].forEach(([x, z, s]) => pine(x, z, s, true));
  {
    const N = pines.length, cone = new THREE.ConeGeometry(1, 1, 8), cyl = new THREE.CylinderGeometry(1, 1.15, 1, 7);
    const iT = new THREE.InstancedMesh(cyl, L(0x3a2618), N), iF = new THREE.InstancedMesh(cone, L(0x163a2a), N * 3), iC = new THREE.InstancedMesh(cone, L(0xe4ebf6), N * 3);
    const dm = new THREE.Object3D();
    pines.forEach((t, i) => {
      const s = t.s * 10; dm.rotation.set(0, sr() * 6, 0);
      dm.position.set(t.x, 1.2 * s, t.z); dm.scale.set(.17 * s, 2.4 * s, .17 * s); dm.updateMatrix(); iT.setMatrixAt(i, dm.matrix);
      [[1.35, 2.2, 2.2], [1.05, 1.9, 3.5], [.7, 1.6, 4.7]].forEach(([r, h, y], k) => {
        dm.position.set(t.x, y * s, t.z); dm.scale.set(r * s, h * s, r * s); dm.updateMatrix(); iF.setMatrixAt(i * 3 + k, dm.matrix);
        dm.position.set(t.x, (y + h * .3) * s, t.z); dm.scale.set(r * .5 * s, h * .42 * s, r * .5 * s); dm.updateMatrix(); iC.setMatrixAt(i * 3 + k, dm.matrix);
      });
    });
    scene.add(iT, iF, iC);
  }

  // the angels' tree: a tall pine they hung with lanterns and a gold star, where the Christmas tree stood in the parlor
  const treeLights = [];
  addObs(-48, -48, 6.4, 6.4, 60);
  {
    const g = new THREE.Group(); g.position.set(-48, 0, -48); scene.add(g);
    mesh(new THREE.CylinderGeometry(2.2, 2.8, 14, 8), L(0x3a2618), 0, 7, 0, g);
    [[17, 22, 18], [14, 20, 32], [10, 17, 44], [6, 13, 54]].forEach(([r, h, y]) => { mesh(new THREE.ConeGeometry(r, h, 10), L(0x1b4a32), 0, y, 0, g); mesh(new THREE.ConeGeometry(r * .5, h * .42, 10), L(0xe4ebf6), 0, y + h * .3, 0, g); });
    const lamp = new THREE.MeshBasicMaterial({ color: 0xffd27a });
    for (let k = 0; k < 26; k++) { const y = 12 + k * 1.7, r = 17 - y * .27, a = k * 2.4; const m = mesh(new THREE.SphereGeometry(.7, 6, 5), lamp, Math.cos(a) * r, y, Math.sin(a) * r, g); treeLights.push(m); }
  }
  const star = new THREE.Group(); star.position.set(-48, 65, -48); scene.add(star);
  {
    const sh = new THREE.Shape(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 1.6 : 4, a = k / 10 * 6.283 + Math.PI / 2; k ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    mesh(new THREE.ExtrudeGeometry(sh, { depth: .8, bevelEnabled: false }).translate(0, 0, -.4), new THREE.MeshBasicMaterial({ color: 0xffe27a }), 0, 0, 0, star);
    const gl = glowSprite(0xffe08a, 22, .6); star.add(gl);
  }

  // rocks and snowbanks for cover, roughly where the presents and blocks stood in the parlor
  const rocks = [];
  const rock = (x, z, w, d, h) => { addObs(x, z, w, d, h); rocks.push({ x, z, w, d, h }); };
  [[-36, -26, 8, 7, 6], [-24, -40, 10, 8, 8], [-40, -18, 5, 5, 4], [18, -10, 7, 6, 5], [-14, 10, 6, 6, 4], [22, 22, 9, 7, 7], [-30, 34, 8, 8, 6],
   [46, -16, 6, 9, 5], [52, 44, 7, 7, 9], [-56, 10, 6, 6, 5], [8, -40, 6, 5, 4], [34, 6, 3, 3, 2.4], [-20, 22, 3, 3, 2.4], [6, 22, 3.6, 3, 2]].forEach(r => rock(...r));
  {
    const geo = new THREE.DodecahedronGeometry(1, 0), iR = new THREE.InstancedMesh(geo, L(0x5c6474), rocks.length), iS = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 9, 5, 0, 6.283, 0, 1.4), L(0xe8eef8), rocks.length);
    const dm = new THREE.Object3D();
    rocks.forEach((r, i) => {
      dm.position.set(r.x, r.h * .42, r.z); dm.rotation.set(sr(), sr() * 6, sr() * .4); dm.scale.set(r.w * .62, r.h * .62, r.d * .62); dm.updateMatrix(); iR.setMatrixAt(i, dm.matrix);
      dm.position.set(r.x, r.h * .72, r.z); dm.rotation.set(0, sr() * 6, 0); dm.scale.set(r.w * .5, r.h * .32, r.d * .5); dm.updateMatrix(); iS.setMatrixAt(i, dm.matrix);
    });
    scene.add(iR, iS);
  }
  // fallen logs, to hop over or hide behind
  [[-28, 40, .3], [40, -40, 1.2], [-50, 40, .6], [16, 38, 2.2]].forEach(([x, z, a]) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = a; scene.add(g);
    const lg = mesh(new THREE.CylinderGeometry(1.5, 1.6, 12, 9), L(0x4a3020), 0, 1.5, 0, g); lg.rotation.z = Math.PI / 2;
    mesh(new THREE.BoxGeometry(11, .6, 2.2), L(0xe8eef8), 0, 3, 0, g);
    const c = Math.cos(a), s = Math.sin(a), w = Math.abs(c) * 12 + Math.abs(s) * 3, d = Math.abs(s) * 12 + Math.abs(c) * 3;
    addObs(x, z, w, d, 3);
  });

  // the rats' green fire at the far end, ringed with stones (flames, flameMat)
  const flameMat = new THREE.MeshBasicMaterial({ color: 0x6aff5a, transparent: true, opacity: .85, blending: THREE.AdditiveBlending, depthWrite: false });
  const flames = [];
  {
    const g = new THREE.Group(); g.position.set(0, 0, -74); scene.add(g);
    for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283; mesh(new THREE.DodecahedronGeometry(1.6, 0), L(0x4a505c), Math.cos(a) * 6, 1, Math.sin(a) * 6, g); }
    for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; const l = mesh(new THREE.CylinderGeometry(.5, .6, 8, 6), L(0x3a2618), Math.cos(a) * 2, 1.4, Math.sin(a) * 2, g); l.rotation.set(Math.sin(a) * .9, 0, -Math.cos(a) * .9); }
    [[0, 0, 3, 9], [-1.8, .8, 2, 6], [1.6, -.6, 2.2, 6.5], [.4, 1.8, 1.8, 5], [-.6, -1.8, 1.8, 5.4]].forEach(([x, z, r, h]) => { const f = mesh(new THREE.ConeGeometry(r, h, 7).translate(0, h / 2, 0), flameMat, x, 1.4, z, g); flames.push(f); });
    addObs(0, -74, 15, 15, 3);
  }

  // the gaps in the trees the rats come running out of
  const spawnPts = [{ x: -77, z: 22 }, { x: -77, z: -14 }, { x: 77, z: 30 }, { x: 77, z: -38 }, { x: 38, z: 77 }, { x: -46, z: 77 }, { x: 40, z: -77 }, { x: -22, z: -77 }];

  // a light snowfall around you
  const fN = 500, fPos = new Float32Array(fN * 3), fV = new Float32Array(fN);
  for (let i = 0; i < fN; i++) { fPos.set([rnd(-40, 40), rnd(0, 40), rnd(-40, 40)], i * 3); fV[i] = rnd(1.2, 2.6); }
  const fGeo = new THREE.BufferGeometry(); fGeo.setAttribute('position', new THREE.BufferAttribute(fPos, 3));
  const flakes = new THREE.Points(fGeo, new THREE.PointsMaterial({ color: 0xf0f6ff, size: .22, transparent: true, opacity: .85, depthWrite: false }));
  flakes.frustumCulled = false; scene.add(flakes);
  const snowTick = dt => {
    const a = fGeo.attributes.position.array, cx = camera.position.x, cz = camera.position.z;
    for (let i = 0; i < fN; i++) {
      const j = i * 3; a[j + 1] -= fV[i] * dt; a[j] += Math.sin(a[j + 1] * .4 + i) * dt * .4;
      if (a[j + 1] < 0) { a[j] = cx + rnd(-40, 40); a[j + 1] = rnd(30, 40); a[j + 2] = cz + rnd(-40, 40); }
      if (Math.abs(a[j] - cx) > 42) a[j] = cx + rnd(-40, 40); if (Math.abs(a[j + 2] - cz) > 42) a[j + 2] = cz + rnd(-40, 40);
    }
    fGeo.attributes.position.needsUpdate = true;
  };

  return { obs, addObs, spawnPts, flames, flameMat, winMat, moonPatch, star, treeLights, snowTick };
}
