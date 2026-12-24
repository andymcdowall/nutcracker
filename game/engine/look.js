/* engine/look.js: the candlelit toybox look, shared by every mission.
   Numbers come from TUNE_LOOK (tuning/render.js); a mission can override any of them in LEVEL.look.
     film-style colour (ACES tone mapping) at TUNE_LOOK.exposure
     soft reflections from a small warm room (scene.environment), so lacquer, gold and steel catch the light
     soft shadows from the mission's main directional light, following the player (off on phones)
     a gentle flicker on warm candle and fire lights
   Helpers for models:
     LOOK.fur(mesh, color, rep, len)  gives a mesh fur: thin shells pushed out along its normals (none on phones)
     LOOK.tex.grain / weave / scales / ermine  canvas textures for wood, cloth, scaly tails and ermine
     LOOK.tube(points, r0, r1) a tapering tube along a curve; LOOK.lathe(points) a turned shape
     LOOK.cast(obj)  marks every mesh under obj to cast and receive shadows (characters call it when built) */
const LOOK = (() => {
  const T = Object.assign({}, TUNE_LOOK, LEVEL.look || {});
  const phone = isTouch;
  const furN = phone ? T.furPhone : T.fur;
  if (T.grade) $('c').style.filter = T.grade; // a candlelit colour grade on the canvas: warmer, a little richer

  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = T.exposure;
  const shadows = phone ? T.shadowsPhone : T.shadows;
  if (shadows) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; }

  /* a warm grade that darkens toward the edges of the screen, like a room lit by candles (a multiply layer over the canvas) */
  if (T.vignette) { const v = document.createElement('div'); v.id = 'vignette'; v.style.cssText = `position:fixed;inset:0;pointer-events:none;z-index:1;mix-blend-mode:multiply;opacity:${T.vignette};background:radial-gradient(ellipse 75% 80% at 50% 46%,#fff7ec 0%,#fbe6cc 45%,#c79a72 80%,#3a2414 120%)`; const c = $('c'); c.parentNode.insertBefore(v, c.nextSibling); }

  /* textures */
  let seed = 11; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const tex = {
    grain: canvasTex(256, 256, (g, w, h) => {
      g.fillStyle = '#f2f2f2'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 140; i++) { g.strokeStyle = `rgba(${r() < .5 ? '0,0,0' : '255,255,255'},${.03 + r() * .05})`; g.lineWidth = 1 + r() * 3; const x = r() * w; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + r() * 20 - 10, h * .3, x + r() * 20 - 10, h * .7, x + r() * 10 - 5, h); g.stroke(); }
    }, [2, 1]),
    weave: canvasTex(64, 64, (g, w, h) => {
      g.fillStyle = '#ececec'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < w; i += 4) { g.fillStyle = 'rgba(0,0,0,.07)'; g.fillRect(i, 0, 2, h); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(0, i, w, 1); }
    }, [10, 10]),
    scales: canvasTex(256, 32, (g, w, h) => {
      g.fillStyle = '#f0f0f0'; g.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 8) { g.fillStyle = 'rgba(80,30,40,.3)'; g.fillRect(x, 0, 2, h); }
    }, [6, 1]),
    dimple: canvasTex(128, 128, (g, w, h) => {
      g.fillStyle = '#e6e6e6'; g.fillRect(0, 0, w, h);
      for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const cx = x * 16 + (y % 2) * 8 + 4, cy = y * 16 + 8, gr = g.createRadialGradient(cx - 1, cy - 1, 0, cx, cy, 5); gr.addColorStop(0, '#8a8a8a'); gr.addColorStop(1, '#e6e6e6'); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, 5, 0, TAU); g.fill(); }
    }, [6, 2]),
    fleur: canvasTex(256, 256, (g, w, h) => { // royal velvet: deep purple with gold fleurs
      g.fillStyle = '#4a1b5c'; g.fillRect(0, 0, w, h); g.fillStyle = '#d9a640';
      const fl = (x, y) => { g.save(); g.translate(x, y); g.scale(1.3, 1.3); g.beginPath(); g.moveTo(0, -14); g.bezierCurveTo(7, -6, 5, 2, 0, 6); g.bezierCurveTo(-5, 2, -7, -6, 0, -14); g.fill();
        for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * 2, 2); g.bezierCurveTo(k * 14, -8, k * 16, 6, k * 6, 8); g.bezierCurveTo(k * 8, 4, k * 5, 4, k * 2, 2); g.fill(); }
        g.fillRect(-7, 7, 14, 3); g.beginPath(); g.moveTo(-3, 10); g.lineTo(3, 10); g.lineTo(0, 17); g.fill(); g.restore(); };
      for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) fl(x * 64 + (y % 2) * 32 + 16, y * 64 + 30);
    }, [6, 3]),
    ermine: canvasTex(256, 128, (g, w, h) => {
      g.fillStyle = '#f7f3ea'; g.fillRect(0, 0, w, h); g.fillStyle = '#16110f';
      for (let y = 0; y < 4; y++) for (let x = 0; x < 8; x++) { const cx = x * 32 + (y % 2) * 16 + 16, cy = y * 32 + 12; g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(cx + 5, cy + 10, cx, cy + 16); g.quadraticCurveTo(cx - 5, cy + 10, cx, cy); g.fill(); g.fillRect(cx - 1, cy - 3, 2, 4); }
    }, [6, 1])
  };

  /* fur: shells, each sparser and lighter than the one under it. A shell keeps its push when a mission clones its material. */
  const noise = canvasEl(128, 128, (g, w, h) => { const d = g.createImageData(w, h); for (let i = 0; i < d.data.length; i += 4) { const v = r() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); });
  const noiseTex = {};
  const furTex = rep => noiseTex[rep] || (noiseTex[rep] = (() => { const t = new THREE.CanvasTexture(noise); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; return t; })());
  class ShellMat extends THREE.MeshStandardMaterial {
    copy(s) { super.copy(s); this.onBeforeCompile = s.onBeforeCompile; return this; }
  }
  const shellMats = {};
  function shellMat(color, k, rep, len) {
    const key = [color, k, rep, len].join(':'); if (shellMats[key]) return shellMats[key];
    const f = k / furN, off = len * f, m = new ShellMat({ color: new THREE.Color(color).multiplyScalar(.42 + .38 * Math.sqrt(f)), roughness: 1, envMapIntensity: .08, alphaMap: furTex(rep), alphaTest: .1 + .84 * f });
    m.onBeforeCompile = sh => { sh.uniforms.uOff = { value: off }; sh.vertexShader = 'uniform float uOff;\n' + sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normal * uOff - vec3(0.0, uOff * uOff * 5.0, 0.0);'); };
    return (shellMats[key] = m);
  }
  const noRay = () => {};
  function fur(m, color, rep = 20, len = .04) {
    if (!furN) return m;
    const c = color !== undefined ? color : m.material.color.getHex();
    for (let k = 1; k <= furN; k++) { const s = new THREE.Mesh(m.geometry, shellMat(c, k, rep, len)); s.userData.shell = 1; s.raycast = noRay; m.add(s); }
    return m;
  }
  /* a smooth tube along a curve, tapering from r0 to r1 (tails, necks, ringlets) */
  function tube(points, r0, r1, segs = 32, radial = 10) {
    const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), fr = curve.computeFrenetFrames(segs, false);
    const pos = [], nor = [], uv = [], idx = [], n = new THREE.Vector3();
    for (let i = 0; i <= segs; i++) {
      const u = i / segs, p = curve.getPointAt(u), rr = r0 + (r1 - r0) * u, N = fr.normals[i], B = fr.binormals[i];
      for (let j = 0; j <= radial; j++) { const a = j / radial * TAU; n.set(0, 0, 0).addScaledVector(N, Math.cos(a)).addScaledVector(B, Math.sin(a)); pos.push(p.x + n.x * rr, p.y + n.y * rr, p.z + n.z * rr); nor.push(n.x, n.y, n.z); uv.push(u, j / radial); }
    }
    for (let i = 0; i < segs; i++) for (let j = 0; j < radial; j++) { const a = i * (radial + 1) + j, b = a + radial + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    return g;
  }
  /* a turned shape: [radius, height] points from bottom to top, spun round the y axis, its seam at the back */
  const lathe = (pts, seg = 24) => new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), seg, Math.PI);
  /* shared shapes for the missions' own rats and mice: drop-in for the old faceted parts, tagged so they get fur, brows and whiskers */
  const snoutCache = {}, bodyGeo = new THREE.SphereGeometry(.6, 28, 20); bodyGeo.userData.fur = { rep: 26, len: .05 };
  function snout(r, l) { // a rounded head running into a long snout, the size of ConeGeometry(r, l) and pointing +y like it
    const k = r + ':' + l; if (snoutCache[k]) return snoutCache[k].clone();
    const g = lathe([[0, -l * .53], [r * .7, -l * .5], [r * .97, -l * .4], [r, -l * .26], [r * .88, -l * .05], [r * .64, l * .16], [r * .38, l * .35], [r * .17, l * .47], [0, l * .51]], 24);
    g.userData.fur = { rep: 20, len: .03, snout: { r, l } }; snoutCache[k] = g; return g.clone();
  }
  const ratBody = () => bodyGeo;
  function needle(len) { // a sewing needle for a rat's sword: a steel shaft along +z with a sharp point and an eye at the back
    const parts = [[new THREE.CylinderGeometry(.018, .022, len * .8, 12), 0, len * -.05], [new THREE.ConeGeometry(.018, len * .22, 12), 0, len * .45]];
    const out = parts.map(([g, x, z]) => { g.rotateX(Math.PI / 2); g.translate(x, 0, z); return g.toNonIndexed(); });
    const eye = new THREE.TorusGeometry(.025, .008, 6, 16); eye.scale(1, 2, 1); eye.rotateY(Math.PI / 2); eye.translate(0, 0, -len * .48); out.push(eye.toNonIndexed());
    let n = 0; out.forEach(g => n += g.attributes.position.count);
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3); let o = 0;
    out.forEach(g => { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); o += g.attributes.position.count; });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); return g;
  }
  /* brows and whiskers on a tagged snout, placed in the snout's own frame (it points +z once a mission turns it) */
  const browG = new THREE.BoxGeometry(.13, .032, .05), whiskG = new THREE.CylinderGeometry(.004, .002, .36, 4), browM = new THREE.MeshStandardMaterial({ color: 0x1c1012, roughness: .8 }), whiskM = new THREE.MeshStandardMaterial({ color: 0xf0e6d0, roughness: .5 });
  function face(m) {
    const sn = m.geometry.userData.fur.snout, z0 = sn.l * .1, s = sn.r / .36;
    for (const sd of [-1, 1]) {
      const b = new THREE.Mesh(browG, browM); b.position.set(sd * .14 * s, .2 * s, z0); b.rotation.set(.2, 0, sd * .38); b.userData.look = 1; m.add(b);
      for (const k of [-1, 0, 1]) { const w = new THREE.Mesh(whiskG, whiskM); w.position.set(sd * .2 * s, -.03 + k * .03, sn.l * .4); w.rotation.set(0, sd * .3, Math.PI / 2 + sd * k * .18); w.userData.look = 1; m.add(w); }
    }
  }
  /* smoother versions of the round parts that missions build with few sides (cylinders, cones, spheres, rings).
     A shape that was moved or turned after it was made keeps its old self, since rebuilding it would lose that. */
  const smoothCache = new Map(), box1 = new THREE.Box3(), box2 = new THREE.Box3();
  function smoother(g) {
    if (smoothCache.has(g)) return smoothCache.get(g);
    let n = null; const p = g.parameters;
    if (p) {
      if (g.type === 'CylinderGeometry' && p.radialSegments >= 5 && p.radialSegments < 20) n = new THREE.CylinderGeometry(p.radiusTop, p.radiusBottom, p.height, Math.max(20, p.radialSegments * 2), p.heightSegments, p.openEnded, p.thetaStart, p.thetaLength);
      else if (g.type === 'ConeGeometry' && p.radialSegments >= 6 && p.radialSegments < 20) n = new THREE.ConeGeometry(p.radius, p.height, Math.max(20, p.radialSegments * 2), p.heightSegments, p.openEnded, p.thetaStart, p.thetaLength);
      else if (g.type === 'SphereGeometry' && p.widthSegments < 16) n = new THREE.SphereGeometry(p.radius, Math.max(18, p.widthSegments * 2), Math.max(12, p.heightSegments * 2), p.phiStart, p.phiLength, p.thetaStart, p.thetaLength);
      else if (g.type === 'TorusGeometry' && p.radialSegments >= 4 && (p.radialSegments < 8 || p.tubularSegments < 24)) n = new THREE.TorusGeometry(p.radius, p.tube, Math.max(10, p.radialSegments), Math.max(32, p.tubularSegments * 2), p.arc);
    }
    if (n) { // keep it only if it sits exactly where the old one did
      if (!g.boundingBox) g.computeBoundingBox(); box1.copy(g.boundingBox); n.computeBoundingBox(); box2.copy(n.boundingBox);
      const d = box1.min.distanceTo(box2.min) + box1.max.distanceTo(box2.max), sz = box1.getSize(new THREE.Vector3()).length() || 1;
      if (d > sz * .08) { n.dispose(); n = null; }
    }
    smoothCache.set(g, n); return n;
  }
  /* untextured painted surfaces get a faint brush and wood grain, so the toys read as made things */
  const grained = new Set();
  function grain(m) {
    if (!T.grain || !m || grained.has(m) || !m.isMeshStandardMaterial || m.map || m.vertexColors || m.metalness > .45 || m.transparent || m instanceof ShellMat) return;
    grained.add(m); m.map = tex.grain; m.needsUpdate = true;
  }
  /* everything a mission puts in the world passes through here once */
  function dress(root) {
    root.traverse(o => {
      if (!o.isMesh || o.userData.shell || o.userData.look) return;
      o.userData.look = 1;
      if (!o.isInstancedMesh && o.geometry) { const n = smoother(o.geometry); if (n) o.geometry = n; }
      [].concat(o.material).forEach(grain);
      const fu = o.geometry && o.geometry.userData.fur;
      if (fu) {
        if (o.material && o.material.isMeshStandardMaterial && !o.material.userData.furred) { o.material.userData.furred = 1; o.material.roughness = 1; o.material.envMapIntensity = .3; }
        fur(o, undefined, fu.rep, fu.len); if (fu.snout) face(o);
        if (shadows) { o.castShadow = true; o.receiveShadow = true; }
      }
    });
  }
  function cast(o) { if (!shadows) return o; o.traverse(m => { if (m.isMesh && !m.userData.shell) { m.castShadow = true; m.receiveShadow = true; } }); return o; }

  /* reflections: a small warm room, made once per page */
  const pm = new THREE.PMREMGenerator(renderer), es = new THREE.Scene();
  es.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 12), new THREE.MeshBasicMaterial({ color: T.envBase, side: THREE.BackSide })));
  const panel = (c, p, s) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(s[0], s[1]), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); es.add(m); };
  panel(T.envWarm, [-8, 6, 8], [8, 6]); panel(T.envCool, [9, 7, -8], [6, 8]); panel(T.envFire, [-3, 0, 10], [6, 2]); panel(0x2a1e18, [0, -10, 0], [30, 30]);
  const env = pm.fromScene(es, .04).texture; pm.dispose();
  scene.environment = env; vmScene.environment = env;

  /* once the mission has built its world: shadows and candle flicker */
  let key = null; const flick = [], halos = [];
  NUT.on('booted', () => {
    const dirs = [], pts = [];
    scene.traverse(o => { if (o.isDirectionalLight) dirs.push(o); else if (o.isPointLight || o.isSpotLight) pts.push(o); else if (o.isHemisphereLight || o.isAmbientLight) o.intensity *= T.fill; });
    // less flat fill and brighter candles and fires: warm pools of light with darker corners between them
    const warm = l => { const c = l.color; return c.r > c.g && c.g > c.b * 1.05; };
    for (const l of pts) if (warm(l)) l.intensity *= T.warmBoost;
    if (shadows && dirs.length) {
      key = dirs.sort((a, b) => b.intensity - a.intensity)[0];
      key.castShadow = true; key.shadow.mapSize.set(T.shadowSize, T.shadowSize);
      const c = key.shadow.camera, R = T.shadowRange; c.left = -R; c.right = R; c.top = R; c.bottom = -R; c.near = .5; c.far = R * 6;
      key.shadow.bias = -.0005; key.shadow.normalBias = .04; key.shadow.radius = 3;
      key.userData.dir = key.position.clone().sub(key.target.position).normalize();
      if (!key.target.parent) scene.add(key.target);
      scene.traverse(m => {
        if (!m.isMesh || m.userData.shell || m.material.transparent || m.material.blending === THREE.AdditiveBlending) return;
        m.receiveShadow = true;
        if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
        const s = m.geometry.boundingSphere.radius * Math.max(m.scale.x, m.scale.y, m.scale.z);
        if (s < T.castMax) m.castShadow = true;
      });
    }
    if (T.flicker) for (const l of pts) if (l.intensity > 0 && warm(l)) flick.push({ l, base: l.intensity, set: l.intensity, ph: Math.random() * 9 });
    // a soft glow round each warm light, so candles, lamps and fires read as pools of light (cheap, so phones keep it)
    if (T.halo) for (const l of pts) if (warm(l) && l.distance > 0) {
      const sz = Math.min(T.haloMax, l.distance * T.halo), sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: l.color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0 }));
      sp.scale.set(sz, sz, 1); sp.userData.look = 1; l.add(sp); halos.push({ l, sp, base: Math.max(l.intensity, .001) });
    }
    dress(scene); dress(vmScene);
    const add0 = scene.add.bind(scene); scene.add = (...o) => { for (const x of o) if (x && x.traverse) dress(x); return add0(...o); };
  });
  let t = 0;
  NUT.on('frame', dt => {
    t += dt;
    if (key) { // the shadow box follows the camera
      const p = camera.position; key.target.position.set(p.x, p.y, p.z); key.position.copy(p).addScaledVector(key.userData.dir, T.shadowRange * 3);
      key.target.updateMatrixWorld();
    }
    for (const h of halos) h.sp.material.opacity = Math.min(1, T.haloAlpha * h.l.intensity / h.base) * (h.l.visible !== false ? 1 : 0);
    for (const f of flick) {
      if (Math.abs(f.l.intensity - f.set) > 1e-4) f.base = f.l.intensity; // the mission changed it: follow the mission
      f.set = f.l.intensity = f.base * (1 + T.flickAmt * (Math.sin(t * 7.3 + f.ph) * .6 + Math.sin(t * 13.1 + f.ph * 2) * .4));
    }
  });

  return { T, tex, fur, cast, tube, lathe, snout, ratBody, needle, dress, env, phone, furN, shadows };
})();
