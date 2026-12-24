/* Mission 9, the Land of Sweets: a celebration, with no fighting. Clara and the prince come through the portal, the Sugar Plum
   Fairy welcomes them, and her court dances for them on seven stages round a sugar plaza. You walk up to each stage to watch its
   dance (the game's music for it plays), cheer the dancers with the fire button, and when all seven are done you step into the
   middle for the pas de deux. Then Clara wakes under the tree on Christmas morning, holding her nutcracker, and the credits roll.
   Kept light for phones: few lights, instanced scenery, and dancers built from about a dozen parts each (castDancer in cast.js). */
(() => {
  const R = 27;                        // the plaza's radius; the balustrade stops you there
  const WATCH = LEVEL.watch || 10;
  const piece = ([name, fall]) => (NUTM.SCORES && NUTM.SCORES[name]) ? name : fall; // music.js loads after this file; a piece the score does not have yet falls back

  /* ---------- light and sky ---------- */
  scene.add(new THREE.HemisphereLight(0xfff4fb, 0xc890b0, .82));
  const sun = new THREE.DirectionalLight(0xfff0d8, .55); sun.position.set(30, 60, 20); scene.add(sun);
  const skyTex = canvasTex(8, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8fb8f0'); gr.addColorStop(.45, '#d8c8f4'); gr.addColorStop(.75, '#ffd3e6'); gr.addColorStop(1, '#ffe8d2'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const sky = mesh(new THREE.SphereGeometry(520, 24, 12), new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false, depthWrite: false })); sky.renderOrder = -2;

  /* ---------- the plaza: pink and white sugar tiles, a candy balustrade ---------- */
  const tileTex = canvasTex(256, 256, (g, w, h) => {
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#fbe0ec' : '#fff7fb'; g.fillRect(i * 32, j * 32, 32, 32); }
    g.strokeStyle = 'rgba(214,120,170,.35)'; g.lineWidth = 2; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); }
  }, [9, 9]);
  const plaza = mesh(new THREE.CircleGeometry(R + 2, 48), new THREE.MeshLambertMaterial({ map: tileTex }), 0, 0, 0); plaza.rotation.x = -Math.PI / 2;
  const grass = mesh(new THREE.PlaneGeometry(900, 900, 4, 4), L(0xb8e8b0), 0, -.05, 0); grass.rotation.x = -Math.PI / 2; // marzipan meadows
  {
    const n = 64, posts = new THREE.InstancedMesh(new THREE.CylinderGeometry(.22, .22, 1.3, 8), new THREE.MeshLambertMaterial({ map: stripeTex() }), n);
    const tops = new THREE.InstancedMesh(new THREE.SphereGeometry(.34, 8, 6), L(0xff8ab8), n), dm = new THREE.Object3D();
    for (let i = 0; i < n; i++) { const a = i / n * 6.283; if (Math.abs(Math.atan2(Math.sin(a - Math.PI / 2), Math.cos(a - Math.PI / 2))) < .12) { dm.position.set(0, -9, 0); } else dm.position.set(Math.cos(a) * (R + 1), .65, Math.sin(a) * (R + 1)); dm.updateMatrix(); posts.setMatrixAt(i, dm.matrix); dm.position.y += .8; dm.updateMatrix(); tops.setMatrixAt(i, dm.matrix); }
    scene.add(posts, tops);
    const rail = mesh(new THREE.TorusGeometry(R + 1, .12, 6, 96), L(0xffffff), 0, 1.35, 0); rail.rotation.x = Math.PI / 2;
  }

  /* ---------- the land beyond: the palace of sweets, candy trees, gumdrop hills, a lemonade lake ---------- */
  {
    const pal = new THREE.Group(); pal.position.set(0, 0, -70); scene.add(pal);
    const walls = [0xffd6e8, 0xfff1c8, 0xd8f0ff], domes = [0xff8ab8, 0x9fd8ff, 0xc8a0ff, 0xffe27a];
    mesh(new THREE.BoxGeometry(40, 14, 10), L(walls[0]), 0, 7, 0, pal);
    mesh(new THREE.BoxGeometry(42, 2, 11), L(0xffffff), 0, 14.5, 0, pal);
    for (let k = -4; k <= 4; k++) mesh(new THREE.BoxGeometry(2.4, 1.6, 11.2), L(0xffffff), k * 4.6, 16, 0, pal);
    [[-24, 22, 5], [24, 22, 5], [-12, 28, 4], [12, 28, 4], [0, 36, 6]].forEach(([x, h, r], i) => {
      mesh(new THREE.CylinderGeometry(r, r * 1.08, h, 14), L(walls[i % 3]), x, h / 2, -2, pal);
      mesh(new THREE.SphereGeometry(r * 1.15, 14, 10, 0, 6.283, 0, 1.6), L(domes[i % 4]), x, h, -2, pal);
      mesh(new THREE.ConeGeometry(r * .35, r * 1.6, 10), L(0xffe27a), x, h + r * 1.4, -2, pal);
      for (let k = 0; k < 3; k++) mesh(new THREE.TorusGeometry(r * 1.02, .25, 5, 20), L(0xffffff), x, h * (.25 + k * .25), -2, pal).rotation.x = Math.PI / 2;
    });
    mesh(new THREE.BoxGeometry(8, 9, 1), L(0xc86a9a), 0, 4.5, 5.1, pal); // the great door
    mesh(new THREE.CylinderGeometry(4, 4, 1, 16, 1, false, 0, Math.PI), L(0xc86a9a), 0, 9, 5.1, pal).rotation.set(Math.PI / 2, 0, Math.PI / 2);
    // steps down to the plaza
    for (let k = 0; k < 6; k++) mesh(new THREE.BoxGeometry(18 - k * .5, .5, 2.4), L(k % 2 ? 0xffffff : 0xffe0ee), 0, .25 + k * .5, 30 - 28 + 6 - k * 2.4 + 0, pal);
  }
  // candy trees: lollipops and cotton-candy puffs, instanced
  {
    const pts = []; let sd = 99; const sr = () => { sd = sd * 16807 % 2147483647; return (sd - 1) / 2147483646; };
    for (let k = 0; k < 90; k++) { const a = sr() * 6.283, r = 36 + sr() * 80, x = Math.cos(a) * r, z = Math.sin(a) * r; if (z < -50 && Math.abs(x) < 32) continue; pts.push([x, z, 1 + sr() * 1.2, sr()]); }
    const sticks = new THREE.InstancedMesh(new THREE.CylinderGeometry(.18, .22, 1, 6), L(0xffffff), pts.length);
    const pops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshLambertMaterial({ map: canvasTex(128, 128, (g, w) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, w); for (let k = 0; k < 8; k++) { g.fillStyle = ['#ff6fa8', '#ffd84a', '#8fd0ff', '#b98aff'][k % 4]; g.beginPath(); g.moveTo(w / 2, w / 2); g.arc(w / 2, w / 2, w, k / 8 * 6.283, (k + .5) / 8 * 6.283); g.fill(); } }) }), pts.length);
    const dm = new THREE.Object3D(), col = new THREE.Color();
    pts.forEach(([x, z, s, c], i) => {
      dm.rotation.set(0, 0, 0); dm.position.set(x, 3 * s, z); dm.scale.set(s, 6 * s, s); dm.updateMatrix(); sticks.setMatrixAt(i, dm.matrix);
      dm.position.set(x, 6.4 * s, z); dm.rotation.set(Math.PI / 2 * (c > .5 ? 1 : 0), c * 6, 0); dm.scale.set(2.6 * s, 2.6 * s, c > .5 ? .7 * s : 2.6 * s); dm.updateMatrix(); pops.setMatrixAt(i, dm.matrix);
      pops.setColorAt(i, col.setHSL(c, .6, .85));
    });
    scene.add(sticks, pops);
    const gum = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8, 0, 6.283, 0, 1.7), L(0xffffff), 26);
    for (let k = 0; k < 26; k++) { const a = k / 26 * 6.283 + .1, r = 140 + sr() * 60; dm.rotation.set(0, 0, 0); dm.position.set(Math.cos(a) * r, -4, Math.sin(a) * r); const s = 16 + sr() * 26; dm.scale.set(s, s * .8, s); dm.updateMatrix(); gum.setMatrixAt(k, dm.matrix); gum.setColorAt(k, col.setHSL(sr(), .55, .78)); }
    scene.add(gum);
    const lake = mesh(new THREE.CircleGeometry(40, 32), new THREE.MeshBasicMaterial({ color: 0xfff2a8, transparent: true, opacity: .85 }), 70, .02, 50); lake.rotation.x = -Math.PI / 2;
  }
  // floating sparkles in the air
  const sparkN = 160, sparkPos = new Float32Array(sparkN * 3);
  for (let i = 0; i < sparkN; i++) sparkPos.set([rnd(-40, 40), rnd(1, 16), rnd(-40, 40)], i * 3);
  const sparkGeo = new THREE.BufferGeometry(); sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  scene.add(new THREE.Points(sparkGeo, new THREE.PointsMaterial({ color: 0xffffff, size: .18, transparent: true, opacity: .9, depthWrite: false })));

  /* ---------- the portal you came through, at the south gate ---------- */
  const portal = new THREE.Group(); portal.position.set(0, 0, R + 4); scene.add(portal);
  mesh(new THREE.TorusGeometry(3.4, .35, 8, 32), M(0xe8b84a, { metalness: .6, roughness: .3, emissive: 0x3a2a08 }), 0, 3.6, 0, portal);
  const portalDisc = mesh(new THREE.CircleGeometry(3.2, 28), new THREE.MeshBasicMaterial({ color: 0xffc8ec, transparent: true, opacity: .75, side: THREE.DoubleSide }), 0, 3.6, 0, portal);
  const portalGlow = glowSprite(0xffb8e8, 12, .5); portalGlow.position.y = 3.6; portal.add(portalGlow);

  /* ---------- the stages ---------- */
  const obs = [];
  const addObs = (x, z, w, d, h) => { const b = { x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, h }; obs.push(b); return b; };
  const stageMat = c => new THREE.MeshLambertMaterial({ color: c });
  function dais(x, z, r, col, h = .3) {
    const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    mesh(new THREE.CylinderGeometry(r, r + .2, h, 28), stageMat(col), 0, h / 2, 0, g);
    mesh(new THREE.TorusGeometry(r, .08, 5, 40), L(0xffffff), 0, h, 0, g).rotation.x = Math.PI / 2;
    const ring = mesh(new THREE.RingGeometry(r - .25, r - .05, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .0, side: THREE.DoubleSide }), 0, h + .02, 0, g); ring.rotation.x = -Math.PI / 2;
    return { g, ring };
  }
  function sign(text, sub, col) { // a little painted board on a candy post
    const t = canvasTex(256, 96, (g, w, h) => { g.fillStyle = '#fffaf2'; g.fillRect(0, 0, w, h); g.strokeStyle = col; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = '#5a2a4a'; g.textAlign = 'center'; g.font = 'bold 30px Georgia, serif'; g.fillText(text, w / 2, 46); g.font = 'italic 20px Georgia, serif'; g.fillStyle = '#8a4a6a'; g.fillText(sub, w / 2, 76); });
    return new THREE.Mesh(new THREE.PlaneGeometry(2.6, .98), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide }));
  }
  const D = (o) => castDancer(o);
  const bow = (f, k) => { f.body.rotation.x = Math.sin(k * Math.PI) * .45; };
  const STAGES = [
    { id: 'spanish', name: 'Spanish Dance', sub: 'Chocolate', col: 0xc8584a, ink: '#a8302a', music: ['spanish', 'trepak'],
      make() { return [D({ top: 0xc81a2a, skirt: [24, 44], skirtCol: 0xa8101e, legs: 0x1a1410, shoe: 0x1a1410, hair: 0x1a1410, hat: h => { cpart(csph(2.4, 8), 0xff2040, 7, 6, -2, h); cpart(new THREE.BoxGeometry(8, 5, 1), 0x1a1410, 0, 9, -7, h, -.5); } }),
        D({ top: 0x1a1410, legs: 0x1a1410, shoe: 0x1a1410, arms: 0x1a1410, hair: 0x1a1410, hat: h => { cpart(new THREE.CylinderGeometry(11, 11, 1.2, 16), 0x1a1410, 0, 8, 0, h); cpart(new THREE.CylinderGeometry(6.5, 7, 6, 14), 0x1a1410, 0, 11, 0, h); } })]; },
      place(f, i) { f.g.position.set(i ? 1.2 : -1.2, 0, 0); f.g.rotation.y = i ? -Math.PI / 2 : Math.PI / 2; },
      anim(fs, t) { fs.forEach((f, i) => { const s = i ? -1 : 1, b = Math.sin(t * 6); pose(f, { armL: [-2.6 + b * .2, 0, .4 * s], armR: [-.4, 0, -.9 * s], legL: Math.max(0, b) * -.5, legR: Math.max(0, -b) * -.5 }); f.g.rotation.y = s * Math.PI / 2 + Math.sin(t * 1.5) * 1.2; f.g.position.y = Math.abs(Math.sin(t * 6)) * .08; }); } },
    { id: 'arabian', name: 'Arabian Dance', sub: 'Coffee', col: 0x2a8a8a, ink: '#1a6a6a', music: ['arabian', 'arabian'],
      make() { return [D({ top: 0x1a9a96, skirt: [15, 50], skirtCol: 0x7ad8d0, legs: 0x7ad8d0, hair: 0x2a1408, arms: 0xe8c0a0, skin: 0xe8c0a0, hat: h => { cpart(csph(10, 12), cmat(0xb8fff4, { transparent: true, opacity: .45 }), 0, 2, -2, h, 0, 0, 0, 1.2, 1.4, 1.3); cpart(new THREE.TorusGeometry(9, 1, 5, 18), 0xe8b84a, 0, 4, 0, h, Math.PI / 2); } })]; },
      place(f) { f.g.position.set(0, 0, 0); },
      anim(fs, t) { const f = fs[0], w = Math.sin(t * 1.4); pose(f, { armL: [-1.6 - w * .6, 0, .8 + w * .3], armR: [-1.6 + w * .6, 0, -.8 + w * .3], legL: -.15 - w * .15, legR: .1 }); f.body.rotation.z = w * .12; f.g.rotation.y = t * .5; f.g.position.y = .1 + Math.sin(t * 2.8) * .06; } },
    { id: 'chinese', name: 'Chinese Dance', sub: 'Tea', col: 0xe8b82a, ink: '#a87a10', music: ['chinese', 'chinese'],
      make() { const h = hh => { cpart(new THREE.ConeGeometry(15, 8, 16), 0xf6d04a, 0, 10, 0, hh); }; return [D({ top: 0xf6c02a, legs: 0xd4213a, arms: 0xf6c02a, shoe: 0x1a1410, hair: 0x1a1410, hat: h }), D({ top: 0xf6c02a, legs: 0xd4213a, arms: 0xf6c02a, shoe: 0x1a1410, hair: 0x1a1410, hat: h })]; },
      place(f, i) { f.g.position.set(i ? 1 : -1, 0, 0); },
      anim(fs, t) { fs.forEach((f, i) => { const hop = Math.abs(Math.sin(t * 7 + i * 1.6)); f.g.position.y = hop * .35; pose(f, { armL: [-2.9, 0, .2], armR: [-1.2, 0, -.3], legL: -hop * .6, legR: 0 }); f.g.rotation.y = Math.sin(t * 2 + i * 3) * .8; }); } },
    { id: 'trepak', name: 'Trepak', sub: 'Candy canes', col: 0xd4213a, ink: '#a8102a', music: ['trepak', 'trepak'],
      make() { const hat = h => cpart(new THREE.CylinderGeometry(9, 8, 9, 14), 0xf4f0e8, 0, 9, 0, h); return [0, 1, 2].map(() => D({ top: 0xd4213a, legs: 0xf8f4ee, arms: 0xd4213a, shoe: 0x1a1410, hair: 0x8a5a2a, hat })); },
      place(f, i) { f.g.position.set((i - 1) * 1.6, 0, i === 1 ? -.6 : .4); },
      anim(fs, t) { fs.forEach((f, i) => { const k = Math.sin(t * 9 + i * 2), down = i === 1 ? 0 : .55; f.g.position.y = i === 1 ? Math.abs(Math.sin(t * 5)) * .6 : -down * .55; pose(f, { legL: i === 1 ? -.4 : -1.3 * Math.max(0, k), legR: i === 1 ? .2 : -1.3 * Math.max(0, -k), armL: [i === 1 ? -2.8 : -1.5, 0, .3], armR: [i === 1 ? -2.8 : -1.5, 0, -.3] }); f.g.rotation.y = i === 1 ? t * 5 : 0; }); } },
    { id: 'reedflutes', name: 'Dance of the Reed Flutes', sub: 'Marzipan', col: 0x8ac0f0, ink: '#4a7ab0', music: ['reedflutes', 'reedflutes'],
      make() { return [0, 1, 2].map(() => { const f = D({ top: 0xbfe0ff, skirt: [20, 18], skirtCol: 0xdff0ff, hair: 0xe8c070, hat: h => cpart(csph(3, 8), 0x8ac0f0, 0, 9, -4, h) }); const fl = cpart(new THREE.CylinderGeometry(1, 1, 40, 8), 0xf4e0b0, 0, -34, 10, f.armR, Math.PI / 2 - .2); void fl; return f; }); },
      place(f, i) { f.g.position.set((i - 1) * 1.5, 0, Math.abs(i - 1) * .5); },
      anim(fs, t) { fs.forEach((f, i) => { const s = Math.sin(t * 10 + i); f.g.position.y = .06 + Math.abs(s) * .05; pose(f, { armR: [-1.4, 0, -.5], armL: [-1.4, 0, .5], legL: s * .15, legR: -s * .15 }); f.g.rotation.y = Math.sin(t * .8 + i) * .5; f.g.position.x = (i - 1) * 1.5 + Math.sin(t * .8 + i) * .3; }); } },
    { id: 'ginger', name: 'Mother Ginger', sub: 'and her Polichinelles', col: 0xf08a3a, ink: '#b0581a', music: ['ginger', 'march'],
      make() {
        const mom = D({ H: 4.6, top: 0xf08a3a, legs: 0xf08a3a, hair: 0xa8402a, hat: h => { cpart(new THREE.CylinderGeometry(14, 14, 1.5, 18), 0x8a3ac8, 0, 7, 0, h); cpart(new THREE.CylinderGeometry(8, 9, 10, 16), 0x8a3ac8, 0, 12, 0, h); cpart(csph(3, 8), 0xffe27a, 6, 13, 6, h); } });
        mom.skirt2 = cpart(clathe([[8, 76], [22, 60], [38, 30], [44, 4], [44, 0]], 24), new THREE.MeshLambertMaterial({ map: stripeTex(), side: THREE.DoubleSide }), 0, 0, 0, mom.body, 0, 0, 0, 1, 1, 1);
        const kids = [0, 1, 2, 3].map(k => D({ H: .95, top: [0xff4a6a, 0x4ac8ff, 0xffd84a, 0x8aff6a][k], legs: [0x4ac8ff, 0xff4a6a, 0x8aff6a, 0xffd84a][k], arms: 0xffffff, hair: 0x6a3a1a, hat: h => cpart(new THREE.ConeGeometry(7, 16, 10), 0xffffff, 0, 12, 0, h) }));
        return [mom, ...kids];
      },
      place(f, i) { if (i) { f.g.position.set(0, 0, 0); f.home = (i - 1) / 4 * 6.283; } },
      anim(fs, t) {
        const out = smooth((t - 2) / 2) * (1 - smooth((t - 20) / 2));
        fs[0].body.rotation.z = Math.sin(t * 2) * .06; pose(fs[0], { armL: [-.5, 0, 1.2 + Math.sin(t * 3) * .2], armR: [-.5, 0, -1.2 - Math.sin(t * 3) * .2] });
        fs.slice(1).forEach((f, i) => { const a = f.home + t * 1.3, r = .6 + out * 2.6; f.g.position.set(Math.cos(a) * r, Math.abs(Math.sin(t * 8 + i)) * .25 * out, Math.sin(a) * r); f.g.rotation.y = -a; f.g.visible = out > .02; pose(f, { armL: [-2.6, 0, .3], armR: [-2.6, 0, -.3], legL: Math.sin(t * 8 + i) * .5, legR: -Math.sin(t * 8 + i) * .5 }); });
      } },
    { id: 'flowers', name: 'Waltz of the Flowers', sub: 'with the Dewdrop', col: 0xff8ab8, ink: '#c04a80', music: ['flowers', 'flowers'],
      make() { const petals = c => h => { for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; cpart(csph(3.6, 8), c, Math.cos(a) * 8, 6, Math.sin(a) * 8, h, 0, 0, 0, 1, .5, 1); } };
        const dew = D({ top: 0xd8c8ff, skirt: [22, 16], skirtCol: 0xece4ff, hair: 0xe8c070, hat: h => cpart(new THREE.OctahedronGeometry(3), 0xffffff, 0, 12, 0, h) });
        return [dew, ...[0, 1, 2, 3, 4, 5].map(k => D({ top: k % 2 ? 0xff8ab8 : 0xffb0d0, skirt: [22, 16], skirtCol: k % 2 ? 0xffc8dc : 0xffe0ec, hair: 0x8a5a2a, hat: petals(k % 2 ? 0xff5a8a : 0xffe27a) }))]; },
      place(f, i) { if (i) f.home = (i - 1) / 6 * 6.283; },
      anim(fs, t) {
        const d = fs[0]; d.g.rotation.y = t * 2.4; pose(d, { armL: [-2.8, 0, .4], armR: [-2.8, 0, -.4], legL: -.2 }); d.g.position.y = .12 + Math.abs(Math.sin(t * 2.4)) * .1;
        fs.slice(1).forEach((f, i) => { const a = f.home + t * .55, r = 2.4 + Math.sin(t * 1.65 + i) * .25; f.g.position.set(Math.cos(a) * r, Math.abs(Math.sin(t * 3.3)) * .08, Math.sin(a) * r); f.g.rotation.y = -a + Math.PI + Math.sin(t * 3.3) * .4; const w = Math.sin(t * 3.3 + i); pose(f, { armL: [-1.8 + w * .3, 0, 1.1], armR: [-1.8 - w * .3, 0, -1.1], legL: -.1 - Math.max(0, w) * .3 }); });
      } }
  ];
  // six stages round the plaza, leaving the north (the throne) and the south (the portal) open; the Waltz of the Flowers takes the
  // big stage in the middle, where the pas de deux is danced at the end
  const SR = 15.5, ANG = [45, 90, 135, 225, 270, 315];
  const mid = dais(0, 0, 4.4, 0xffe6f2, .32); addObs(0, 0, 6, 6, .32);
  STAGES.forEach((s, i) => {
    const inMid = s.id === 'flowers', th = inMid ? 0 : ANG[i] * Math.PI / 180;
    s.x = inMid ? 0 : Math.sin(th) * SR; s.z = inMid ? 0 : -Math.cos(th) * SR; s.r = inMid ? 4.4 : s.id === 'ginger' ? 3.6 : 2.8;
    if (inMid) s.d = mid; else { s.d = dais(s.x, s.z, s.r, s.col); addObs(s.x, s.z, s.r * 1.4, s.r * 1.4, .3); }
    s.g = new THREE.Group(); s.g.position.set(s.x, inMid ? .32 : .3, s.z); s.g.rotation.y = inMid ? 0 : Math.atan2(-s.x, -s.z); scene.add(s.g);
    s.figs = s.make(); s.figs.forEach((f, k) => { s.g.add(f.g); s.place(f, k); });
    const sg = sign(s.name, s.sub, s.ink);
    if (inMid) sg.position.set(0, 2.6, -5.6); else { const t2 = th + (th < Math.PI ? .3 : -.3); sg.position.set(Math.sin(t2) * (SR + s.r + .6), 2.4, -Math.cos(t2) * (SR + s.r + .6)); }
    sg.lookAt(0, 2.4, inMid ? 20 : 0); scene.add(sg);
    mesh(new THREE.CylinderGeometry(.08, .08, 2, 6), new THREE.MeshLambertMaterial({ map: stripeTex() }), sg.position.x, 1, sg.position.z);
    s.seen = false; s.t = 0; s.watched = 0;
  });

  /* ---------- the middle: the pas de deux stage and the throne ---------- */
  const throne = new THREE.Group(); throne.position.set(0, 0, -21); scene.add(throne);
  mesh(new THREE.CylinderGeometry(3.4, 3.6, .5, 24), L(0xc8a0ff), 0, .25, 0, throne);
  mesh(new THREE.BoxGeometry(2.4, .6, 1.6), L(0xff8ab8), 0, 1.1, 0, throne);
  mesh(new THREE.BoxGeometry(2.4, 2.6, .4), L(0xff8ab8), 0, 2.2, -.7, throne);
  mesh(new THREE.TorusGeometry(1.1, .14, 6, 20, Math.PI), L(0xe8b84a), 0, 3.5, -.7, throne);
  addObs(0, -21, 5, 5, .5); addObs(0, -21.6, 2.6, 1.8, 3.4);

  /* ---------- the cast: Clara, you (the prince, for the cutscenes) and the Sugar Plum Fairy ---------- */
  const HUMAN = 1.8 / 62;                // Clara at the dancers' size
  const clara = castClara(); clara.g.scale.setScalar(.62 * HUMAN * 1.05); scene.add(clara.g);
  const prince = castNutcracker(); prince.prince(true); const PRINCE_SC = 2.2 / 128; prince.g.scale.setScalar(PRINCE_SC); prince.g.visible = false; scene.add(prince.g);
  const fairy = D({ H: 2, top: 0xc8a0ff, skirt: [24, 16], skirtCol: 0xe8d8ff, hair: 0xe8c070, arms: 0xf4d6bf, hat: h => { for (let k = 0; k < 5; k++) cpart(new THREE.ConeGeometry(1.2, 4, 4), 0xffe27a, -6 + k * 3, 9 + (k === 2 ? 2 : 0), 3, h); } });
  {
    const wingM = cmat(0xf0e8ff, { transparent: true, opacity: .55, side: THREE.DoubleSide });
    for (const s of [-1, 1]) cpart(new THREE.CircleGeometry(16, 12), wingM, s * 12, 70, -8, fairy.body, 0, s * .5, s * .6, 1, 1.6, 1);
    cpart(new THREE.CylinderGeometry(.6, .6, 30, 6), 0xffffff, 0, -30, 6, fairy.armR, Math.PI / 2);
    cpart(new THREE.OctahedronGeometry(3), 0xffe27a, 0, -30, 22, fairy.armR);
  }
  scene.add(fairy.g); const fairyGlow = glowSprite(0xe8d0ff, 5, .5); fairy.g.add(fairyGlow); fairyGlow.position.y = 90;
  function seatClara() { clara.g.position.set(0, .5 + .9, -21.2); clara.g.rotation.y = 0; pose(clara, { legL: -1.5, legR: -1.5, kneeL: 1.4, kneeR: 1.4, armL: [-.4, 0, .2], armR: [-.4, 0, -.2] }); clara.g.position.y = .5 + .62; }
  function fairyHome() { fairy.g.position.set(3.4, .5, -20.2); fairy.g.rotation.y = -.4; fairy.g.scale.setScalar(2 / 100); }

  /* ---------- the waking: Christmas morning, far off where nothing else can be seen ---------- */
  const WAKE = new THREE.Group(); WAKE.position.set(0, 0, 400); WAKE.visible = false; scene.add(WAKE);
  {
    const floor = mesh(new THREE.PlaneGeometry(16, 16), L(0x8a5a32), 0, 0, 0, WAKE); floor.rotation.x = -Math.PI / 2;
    mesh(new THREE.PlaneGeometry(16, 8), L(0x8a2a3a), 0, 4, -6, WAKE);
    mesh(new THREE.PlaneGeometry(3, 3.4), new THREE.MeshBasicMaterial({ color: 0xfff2d8 }), 3.4, 4, -5.98, WAKE);
    mesh(new THREE.BoxGeometry(5.6, .9, 2.2), L(0x4a6a8a), -.6, .45, -4.4, WAKE); mesh(new THREE.BoxGeometry(5.6, 1.6, .5), L(0x3a5a7a), -.6, 1.3, -5.4, WAKE);
    const tr = new THREE.Group(); tr.position.set(-4.6, 0, -4.2); WAKE.add(tr);
    [[1.8, 2.4, 1.5], [1.4, 2, 2.6], [.9, 1.6, 3.6]].forEach(([r, h, y]) => mesh(new THREE.ConeGeometry(r, h, 10), L(0x1d5a3a), 0, y, 0, tr));
    for (let k = 0; k < 14; k++) mesh(new THREE.SphereGeometry(.08, 6, 5), new THREE.MeshBasicMaterial({ color: [0xffd27a, 0xff4a5a, 0x8ad0ff][k % 3] }), Math.cos(k * 2.3) * (1.5 - k * .07), 1 + k * .2, Math.sin(k * 2.3) * (1.5 - k * .07), tr);
    const wl = new THREE.PointLight(0xfff0d0, 1.6, 22, 1.4); wl.position.set(3, 5, -2); WAKE.add(wl);
  }
  const wakeClara = castClara(); wakeClara.g.scale.setScalar(.62 * 1.3 / 62); wakeClara.g.position.set(-.8, .9, -4.4); WAKE.add(wakeClara.g);
  pose(wakeClara, { legL: -1.5, legR: -1.5, kneeL: 1.4, kneeR: 1.4, armL: [-1.1, 0, .5], armR: [-1.1, 0, -.5], elbowL: [-.9, 0, 0], elbowR: [-.9, 0, 0] });
  const wakeNut = castNutcracker(); wakeNut.bandage.visible = true; wakeNut.g.scale.setScalar(.36 / 128); wakeNut.g.position.set(-.8, 1.3, -4.1); WAKE.add(wakeNut.g);

  /* ---------- the dance card ---------- */
  const card = document.createElement('div'); card.id = 'danceCard'; card.className = 'panel'; card.dataset.hud = 'side';
  $('hp').appendChild(card);
  function drawCard() { card.innerHTML = '<b>Dance card</b>' + STAGES.map(s => `<div class="${s.seen ? 'done' : ''}">${s.seen ? '&#10003;' : '&#9675;'} ${s.name}</div>`).join(''); }
  const meter = document.createElement('div'); meter.id = 'watchM'; meter.innerHTML = '<span id="watchL"></span><div class="bar"><i id="watchI"></i></div>'; meter.hidden = true; $('hud').appendChild(meter);

  /* ---------- playing ---------- */
  let active = null, cheerCd = 0, allDone = false, finale = false, introSeen = false, doneT = 0;
  const seenCount = () => STAGES.filter(s => s.seen).length;
  function startDance(s) {
    active = s; s.t = 0; s.watched = 0; NUTM.use(piece(s.music));
    banner(s.name, s.sub + (s.seen ? '' : `. Watch for ${WATCH} seconds, and cheer them on`), 3);
    meter.hidden = s.seen; $('watchL').textContent = s.name;
  }
  function stopDance() {
    if (!active) return;
    active.figs.forEach((f, k) => { pose(f, { armL: 0, armR: 0, legL: 0, legR: 0 }); f.body.rotation.set(0, 0, 0); f.g.position.set(0, 0, 0); f.g.rotation.set(0, 0, 0); active.place(f, k); f.g.visible = true; });
    active = null; meter.hidden = true; NUTM.use('sugarplum');
  }
  function markSeen(s) {
    if (s.seen) return; s.seen = true; drawCard(); sfx.win(); meter.hidden = true;
    for (let k = 0; k < 24; k++) burst(new THREE.Vector3(s.x + rnd(-2, 2), 2 + rnd(0, 2), s.z + rnd(-2, 2)), [0xff8ab8, 0xffe27a, 0x9fd8ff, 0xc8a0ff][k % 4], 1, 4, .6, 1.4, 4);
    const n = seenCount();
    if (n < STAGES.length) { hint(`${n} of ${STAGES.length} dances seen`, 2400); setObjective(`Watch every dance on its stage (${n} of ${STAGES.length})`); }
    else { allDone = true; doneT = 3.5; banner('Every dance is done', 'The Sugar Plum Fairy calls you to the middle', 3.4); setObjective('Step into the middle for the pas de deux'); sfx.fanfare(); }
  }
  function cheer() {
    cheerCd = .35;
    const d = new THREE.Vector3(); camera.getWorldDirection(d);
    for (let k = 0; k < 10; k++) burst(new THREE.Vector3(P.x + d.x * 1.6, P.y + 1.4 + d.y, P.z + d.z * 1.6), [0xff8ab8, 0xffe27a, 0x9fd8ff, 0xc8a0ff, 0xffffff][k % 5], 1, 5, .5, 1.1, 3);
    [1568, 1976, 2349].forEach((f, i) => tone(f * rnd(.95, 1.05), .18, 'sine', .04, null, i * .05));
    if (active) active.figs.forEach(f => f.joy = .6);
  }
  function stageAt(x, z) { return STAGES.find(s => Math.hypot(x - s.x, z - s.z) < s.r + 1.6); }

  /* ---------- cutscenes ---------- */
  const camAt = (px, py, pz, lx, ly, lz) => { camera.position.set(px, py, pz); camera.lookAt(lx, ly, lz); };
  function walkPose(f, t, sp = 9) { const s = Math.sin(t * sp) * .5; pose(f, { legL: s, legR: -s, armL: -s * .5, armR: s * .5 }); }
  function playIntro() {
    const PZ = R + 4;
    CUT.play([
      { d: 5, title: 'The Land of Sweets', cap: 'Clara and the prince step through the portal into the Land of Sweets.', start() { prince.g.visible = true; clara.g.visible = true; fairy.g.visible = true; fairyHome(); fairy.g.position.set(0, .3, 18.4); fairy.g.rotation.y = 0; },
        run(k) { const z = lerp(PZ, PZ - 9.4, smooth(k)); prince.g.position.set(-.7, 0, z); clara.g.position.set(.7, 0, z); prince.g.rotation.y = clara.g.rotation.y = Math.PI; walkPose(prince, k * 5); walkPose(clara, k * 5 + 1); pose(clara, { kneeL: 0, kneeR: 0 }); portalGlow.scale.setScalar(12 + Math.sin(k * 20) * 1); camAt(lerp(2.8, 1.8, k), 1.8, z - lerp(6, 4.2, k), 0, 1.3, z); } },
      { d: 5, cap: 'The Sugar Plum Fairy welcomes them to her kingdom.', start() { sfx.win(); },
        run(k) { bow(fairy, smooth(k * 1.6)); pose(fairy, { armR: [-2.4 + Math.sin(k * 6) * .3, 0, -.4], armL: [-1, 0, .6] }); fairy.g.position.y = .3 + Math.sin(k * 6) * .1; if (Math.random() < .3) burst(new THREE.Vector3(rnd(-1, 1), 2.4, 18.4 + rnd(-1, 1)), 0xe8d0ff, 1, 2, .5, 1, -1); pose(prince, { armR: [-.3, 0, 0], legL: 0, legR: 0 }); pose(clara, { legL: 0, legR: 0, armL: [-.3, 0, .2] }); camAt(4.2, 1.5, 21.4, -.4, 1.3, 20); } },
      { d: 6, cap: 'Her court has come from every corner of the kingdom to dance for them.',
        run(k, dt) { STAGES.forEach(s => s.anim(s.figs, k * 6)); const a = lerp(-.4, 3.6, smooth(k)), r = 25; camAt(Math.sin(a) * r, 9, Math.cos(a) * r, 0, 1, 0); } },
      { d: 4.6, cap: 'Clara takes her seat of honour. Watch every dance, and cheer them on.', start() { STAGES.forEach(s => s.figs.forEach((f, i) => { pose(f, { armL: 0, armR: 0, legL: 0, legR: 0 }); f.body.rotation.set(0, 0, 0); f.g.position.set(0, 0, 0); f.g.rotation.set(0, 0, 0); s.place(f, i); })); seatClara(); fairyHome(); },
        run(k) { camAt(lerp(5, 3, k), lerp(3, 4, k), lerp(-12, -10, k), 0, 1.6, -21); } }
    ], afterIntro, { onSkip: afterIntro });
  }
  function afterIntro() {
    prince.g.visible = false; seatClara(); fairyHome(); clara.g.visible = fairy.g.visible = true;
    STAGES.forEach(s => s.figs.forEach((f, i) => { pose(f, { armL: 0, armR: 0, legL: 0, legR: 0 }); f.body.rotation.set(0, 0, 0); f.g.position.set(0, 0, 0); f.g.rotation.set(0, 0, 0); s.place(f, i); f.g.visible = true; }));
    NUTM.use('sugarplum');
    banner('The Land of Sweets', 'Walk up to a stage to watch its dance', 3.2);
    setObjective(`Watch every dance on its stage (0 of ${STAGES.length})`);
  }
  function playFinale() {
    finale = true; stopDance(); firing = false; NUTM.use('pasdedeux');
    const ring = []; // every dancer gathers round the middle to watch
    const all = STAGES.flatMap(s => s.figs.filter(f => f.H < 3).map(f => ({ f, s })));
    CUT.play([
      { d: 5, title: 'Pas de deux', cap: 'Every dancer in the kingdom gathers round as Clara and the prince take the floor.', start() {
          all.forEach(({ f, s }, i) => { scene.attach(f.g); const a = i / all.length * 6.283; f.g.position.set(Math.cos(a) * 7.5, 0, Math.sin(a) * 7.5); f.g.rotation.y = Math.atan2(-f.g.position.x, -f.g.position.z); f.g.visible = true; ring.push(f); });
          clara.g.position.set(.8, .32, 0); prince.g.position.set(-.8, .32, 0); prince.g.visible = true; pose(clara, { kneeL: 0, kneeR: 0, legL: 0, legR: 0 }); clara.g.rotation.y = -Math.PI / 2; prince.g.rotation.y = Math.PI / 2;
        },
        run(k) { const a = k * 1.4; camAt(Math.sin(a) * 4.8, 2.1, Math.cos(a) * 4.8, 0, 1, 0); ring.forEach((f, i) => pose(f, { armL: [-2.6 + Math.sin(k * 12 + i) * .3, 0, .4], armR: [-2.6 - Math.sin(k * 12 + i) * .3, 0, -.4] })); } },
      { d: 7, cap: 'They dance together, and the whole Land of Sweets dances with them.',
        run(k, dt) {
          const a = k * 6.283 * 1.5; clara.g.position.set(Math.cos(a) * .9, .32 + Math.max(0, Math.sin(k * 18)) * .15, Math.sin(a) * .9); prince.g.position.set(-Math.cos(a) * .9, .32, -Math.sin(a) * .9);
          clara.g.rotation.y = -a + Math.PI + k * 20; prince.g.rotation.y = -a;
          pose(clara, { armL: [-2.8, 0, .3], armR: [-2.4, 0, -.6], legR: -.6 * Math.abs(Math.sin(k * 9)) }); pose(prince, { armL: [-1.6, 0, .4], armR: [-1.6, 0, -.4] });
          ring.forEach((f, i) => { const b = 6.283 * i / ring.length + k * 2; f.g.position.set(Math.cos(b) * 7.5, Math.abs(Math.sin(k * 14 + i)) * .12, Math.sin(b) * 7.5); f.g.rotation.y = -b - Math.PI / 2; pose(f, { armL: [-2.4, 0, 1], armR: [-2.4, 0, -1], legL: Math.sin(k * 14 + i) * .3 }); });
          if (Math.random() < .5) burst(new THREE.Vector3(rnd(-6, 6), rnd(4, 8), rnd(-6, 6)), [0xff8ab8, 0xffe27a, 0x9fd8ff, 0xc8a0ff][Math.floor(rnd(0, 4))], 1, 1.5, .6, 2.2, 1.2);
          camAt(Math.sin(k * 2.4 + 1) * lerp(4.6, 3.2, k), lerp(1.9, 1.5, k), Math.cos(k * 2.4 + 1) * lerp(4.6, 3.2, k), 0, 1, 0);
        } },
      { d: 4.6, cap: 'The Sugar Plum Fairy lifts her wand, and the whole bright kingdom begins to fade like a dream.', start() { fairy.g.position.set(0, .32, -3.2); fairy.g.rotation.y = 0; sfx.chime && sfx.chime(); },
        run(k) { pose(fairy, { armR: [-2.9, 0, -.2] }); for (let n = 0; n < 3; n++) burst(new THREE.Vector3(rnd(-4, 4), rnd(1, 7), rnd(-4, 4)), 0xffffff, 1, 1, .5, 1.6, -1); camAt(0, lerp(2, 6, k), lerp(8, 14, k), 0, lerp(2, 5, k), 0); if (k > .8) whiteFlash(.15); } },
      { d: 6, cap: 'Christmas morning. Clara wakes under the tree, and the nutcracker is in her arms.', start() { whiteFlash(1); WAKE.visible = true; NUTM.use('sugarplum'); [523, 659, 784, 1046].forEach((f, i) => tone(f, 1.4, 'triangle', .07, null, i * .25)); },
        run(k) { const b = WAKE.position; wakeClara.head.rotation.x = lerp(.5, -.1, smooth(k * 1.5)); wakeClara.head.rotation.z = lerp(.3, 0, smooth(k * 1.5)); camAt(b.x + lerp(.7, .4, k), b.y + lerp(1.45, 1.35, k), b.z + lerp(-2.3, -2.7, k), b.x - .8, b.y + 1.2, b.z - 4.3); } },
      { d: 6.5, title: 'The End', cap: 'Merry Christmas, and thank you for playing.', start() { $('theEnd').style.opacity = 1; sfx.fanfare(); },
        run(k) { const b = WAKE.position; camAt(b.x + lerp(.4, 1.6, k), b.y + lerp(1.35, 2.2, k), b.z + lerp(-2.7, 1.4, k), b.x - 1.6, b.y + 1.4, b.z - 4.5); } }
    ], () => { $('theEnd').style.opacity = 0; endGame(true); }, { unlock: true });
  }

  /* ---------- the engine's hooks ---------- */
  const W = boxRoom(R + 30, 30, obs);
  LEVEL.world = {
    collide(e, r, feet) {
      const hit = W.collide(e, r, feet), d = Math.hypot(e.x, e.z), lim = R - r;
      if (d > lim) { e.x *= lim / d; e.z *= lim / d; }
      return hit;
    },
    ground: W.ground, hit: W.hit
  };
  LEVEL.targets = () => [];
  LEVEL.canShoot = () => false;
  LEVEL.canAim = () => false;
  LEVEL.reset = () => {
    STAGES.forEach(s => { s.seen = false; s.t = s.watched = 0; s.figs.forEach((f, i) => { s.g.add(f.g); f.g.position.set(0, 0, 0); f.g.rotation.set(0, 0, 0); pose(f, { armL: 0, armR: 0, legL: 0, legR: 0 }); f.body.rotation.set(0, 0, 0); s.place(f, i); f.g.visible = true; }); });
    active = null; allDone = false; finale = false; meter.hidden = true; WAKE.visible = false; $('theEnd').style.opacity = 0;
    placePlayer(0, 0, R - 3, 0); drawCard();
    seatClara(); fairyHome(); prince.g.visible = false; prince.g.scale.setScalar(PRINCE_SC);
    if (!introSeen) { introSeen = true; playIntro(); } else afterIntro();
  };
  LEVEL.update = dt => {
    for (const k in VM) VM[k].visible = false;
    if (firing && (cheerCd -= dt) <= 0) cheer(); else if (!firing) cheerCd = 0;
    const here = stageAt(P.x, P.z);
    if (here && here !== active) { stopDance(); startDance(here); }
    if (active) {
      active.t += dt;
      if (Math.hypot(P.x - active.x, P.z - active.z) > active.r + 9) stopDance();
      else {
        active.watched += dt; if (!active.seen) $('watchI').style.width = Math.min(100, active.watched / WATCH * 100) + '%';
        if (active.watched >= WATCH) markSeen(active);
      }
    }
    if (allDone && !finale) { objArrowTo(0, 0); if (Math.hypot(P.x, P.z) < 4.2 && (doneT -= dt) <= 0) playFinale(); }
    else if (!allDone) { const next = STAGES.filter(s => !s.seen).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0]; if (next) objArrowTo(next.x, next.z); }
  };
  LEVEL.always = dt => {
    const tt = performance.now() / 1000;
    if (active && state === 'play') active.anim(active.figs, active.t);
    if (active) active.figs.forEach(f => { if (f.joy > 0) { f.joy -= dt; f.g.position.y += Math.sin(f.joy / .6 * Math.PI) * .25; } });
    STAGES.forEach(s => { s.d.ring.material.opacity = s.seen ? .9 : .25 + Math.sin(tt * 3 + s.x) * .2; });
    if (allDone) mid.ring.material.opacity = .5 + Math.sin(tt * 4) * .4;
    portalDisc.rotation.z = -tt; portalGlow.material.opacity = .4 + Math.sin(tt * 2) * .1;
    if (state === 'play') { fairy.g.position.y = .5 + Math.sin(tt * 2) * .08; pose(fairy, { armR: [-1.2 + Math.sin(tt * 1.3) * .3, 0, -.3] }); }
    const a = sparkGeo.attributes.position.array;
    for (let i = 0; i < sparkN; i++) { const j = i * 3; a[j + 1] += dt * .5; if (a[j + 1] > 16) a[j + 1] = 1; }
    sparkGeo.attributes.position.needsUpdate = true;
  };
  LEVEL.endText = () => ({ title: 'The End', text: 'Clara woke on Christmas morning with her nutcracker in her arms. Thank you for playing.', quiet: true });
  LEVEL.menuCam = t => { t *= .06; camAt(Math.sin(t) * 24, 8, Math.cos(t) * 24, 0, 1, 0); };
  LEVEL.debug = () => ({ STAGES, markSeen, playFinale, startDance, clara, prince, fairy, get active() { return active; }, get allDone() { return allDone; } });
})();
