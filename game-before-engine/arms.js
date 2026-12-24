/* ---------- arms: gun sounds, iron sights (Z), hip-fire spread, range falloff and aiming arcs (the same in every mission) ---------- */
const ARMS = (() => {
  const C = typeof ARMS_CFG !== 'undefined' ? ARMS_CFG : {};
  // range: the distance a gun stays accurate; past it the spread grows. fall: damage falloff (shotgun only)
  const SPEC = Object.assign({
    musket: { range: 45, sound: 'musket' },
    pistol: { range: 20, sound: 'pistol', scope: 1 },
    popgun: { range: 14, sound: 'shotgun', fall: [5, 20, .25] },
    pep: { range: 24, sound: 'smg' }, repeater: { range: 24, sound: 'smg' },
    cannon: { range: 1e9, sound: 'cannon' }, sabre: { range: 1e9 }
  }, C.spec || {});
  const HIP = 2.2, ADS = .45;
  let aim = false, aimK = 0, baseFov = null, baseVmFov = null;

  /* sounds: built from noise and tones to sound like the real thing (no recordings) */
  let nb = null;
  function noiseBuf() { if (!nb) { nb = ac.createBuffer(1, ac.sampleRate * 1.2, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return nb; }
  function burstN(t, dur, v, type, f, q = .7, decay = dur) {
    const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + decay);
    s.connect(fl); fl.connect(g); g.connect(master || ac.destination); s.start(t); s.stop(t + dur + .05);
  }
  function thump(t, f0, f1, dur, v) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine';
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g); g.connect(master || ac.destination); o.start(t); o.stop(t + dur + .05);
  }
  const SOUNDS = {
    musket(t) { burstN(t, .05, .9, 'highpass', 2500); burstN(t, .5, .8, 'lowpass', 1400, .7, .45); thump(t, 120, 38, .35, .7); burstN(t + .04, .9, .15, 'lowpass', 500, .5, .9); },
    shotgun(t) { burstN(t, .06, 1, 'highpass', 1800); burstN(t, .6, .95, 'lowpass', 1000, .6, .55); thump(t, 95, 30, .45, .9); burstN(t + .05, 1.1, .2, 'lowpass', 400, .5, 1.1); burstN(t + .42, .05, .25, 'bandpass', 3200, 4); burstN(t + .55, .06, .25, 'bandpass', 2600, 4); },
    pistol(t) { burstN(t, .09, .45, 'bandpass', 1800, 1.2, .08); burstN(t, .02, .3, 'highpass', 5000); thump(t, 260, 120, .06, .25); burstN(t + .06, .03, .18, 'bandpass', 3500, 5); },
    smg(t) { burstN(t, .03, .6, 'highpass', 2200); burstN(t, .12, .45, 'lowpass', 1800, .7, .11); thump(t, 150, 70, .08, .35); },
    cannon(t) { burstN(t, .1, .9, 'highpass', 900); burstN(t, 1.4, 1, 'lowpass', 600, .5, 1.3); thump(t, 70, 22, 1.0, 1); burstN(t + .1, 2, .25, 'lowpass', 250, .5, 2); },
    click(t) { burstN(t, .02, .2, 'bandpass', 4000, 6); }
  };
  function sound(gun) {
    if (!ac || muted) return;
    const k = (SPEC[gun] && SPEC[gun].sound) || gun;
    if (SOUNDS[k]) SOUNDS[k](ac.currentTime);
  }

  /* where you're aiming: the nearest enemy or wall straight down the sights */
  function aimDist(o, dir) {
    let best = C.hit ? C.hit(o, dir, 300) : 300;
    if (C.enemies) for (const e of C.enemies()) {
      if (e.dying || e.dead) continue;
      const c = C.center ? C.center(e) : { x: e.x, y: (e.y || e.fy || 0) + .8, z: e.z };
      const ox = o.x - c.x, oy = o.y - c.y, oz = o.z - c.z, b = ox * dir.x + oy * dir.y + oz * dir.z, cc = ox * ox + oy * oy + oz * oz - 1.6, disc = b * b - cc;
      if (disc >= 0) { const t = -b - Math.sqrt(disc); if (t > 0 && t < best) best = t; }
    }
    return best;
  }
  // spread for this shot: tight down the sights, loose from the hip, and wider past the gun's range
  function spread(gun, base, dist) {
    const s = SPEC[gun] || {}, r = s.range || 40;
    const over = dist > r ? 1 + 2 * (dist - r) / r : 1;
    return base * (aim ? ADS : HIP) * Math.min(over, 6);
  }
  // damage left at this distance: only the shotgun falls off
  function falloff(gun, dist) {
    const f = SPEC[gun] && SPEC[gun].fall; if (!f) return 1;
    const [a, b, min] = f; return dist <= a ? 1 : dist >= b ? min : 1 - (1 - min) * (dist - a) / (b - a);
  }

  /* iron sights: Z (or AIM on phones) narrows the view, steadies the aim and brings the gun to the centre */
  const css = document.createElement('style');
  css.textContent = '#armsScope{position:fixed;inset:0;z-index:4;pointer-events:none;background:radial-gradient(circle at 50% 50%,transparent 0,transparent 30vmin,#000 30.4vmin)}#armsScope[hidden]{display:none}' +
    '#armsScope::before{content:"";position:absolute;left:50%;top:50%;width:60vmin;height:1px;margin-left:-30vmin;background:#d4213acc}#armsScope::after{content:"";position:absolute;left:50%;top:50%;height:60vmin;width:1px;margin-top:-30vmin;background:#d4213acc}' +
    '#tAim{position:absolute;pointer-events:auto;right:30px;bottom:330px;width:56px;height:56px;border-radius:50%;font:800 12px Nunito,sans-serif;color:#2a0510;background:#e8b84add;box-shadow:0 3px 0 #8a6010;touch-action:none}#tAim.on{background:#bfe6ff}';
  document.head.appendChild(css);
  const scopeEl = document.createElement('div'); scopeEl.id = 'armsScope'; scopeEl.hidden = true; document.body.appendChild(scopeEl);
  const touch = document.getElementById('touch');
  const aimB = document.createElement('button'); aimB.id = 'tAim'; aimB.textContent = 'AIM'; aimB.setAttribute('aria-label', 'Aim down the sights');
  aimB.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); setAim(!aim); });
  if (touch) touch.appendChild(aimB);
  const cur = () => (C.cur ? C.cur() : 'musket');
  function canAim() { const g = cur(); return state === 'play' && g !== 'sabre' && !(C.melee && C.melee(g)); }
  function setAim(on) {
    on = !!on && canAim();
    if (on === aim) return;
    aim = on; aimB.classList.toggle('on', on);
    if (C.onAim) C.onAim(on);
  }
  addEventListener('keydown', e => { if (e.code === 'KeyZ' && state === 'play' && !e.repeat) setAim(!aim); });
  function update(dt) {
    if (aim && !canAim()) setAim(false);
    if (baseFov === null) baseFov = C.fov || camera.fov;
    if (typeof vmCam !== 'undefined' && baseVmFov === null) baseVmFov = vmCam.fov;
    aimK += ((aim ? 1 : 0) - aimK) * Math.min(1, dt * 12);
    const scoped = aim && SPEC[cur()] && SPEC[cur()].scope;
    const want = baseFov - (scoped ? baseFov - 26 : 22) * aimK;
    if (!C.ownFov && Math.abs(camera.fov - want) > .05) { camera.fov = want; camera.updateProjectionMatrix(); }
    scopeEl.hidden = !(scoped && aimK > .8);
    const cross = document.getElementById('cross'); if (cross) cross.style.visibility = aimK > .5 ? 'hidden' : '';
    if (typeof vmCam !== 'undefined') { // slide the view-model camera so the gun's sights line up in the middle
      vmCam.position.set(.3 * aimK, -.22 * aimK, 0); vmCam.visible = true;
      const vf = baseVmFov - 14 * aimK; if (Math.abs(vmCam.fov - vf) > .05) { vmCam.fov = vf; vmCam.updateProjectionMatrix(); }
      if (typeof vmScene !== 'undefined') vmScene.visible = !(scoped && aimK > .8);
    }
    aimB.hidden = !canAim() && !aim;
  }
  const sens = () => 1 - .55 * aimK;

  /* aiming arcs: a dotted path and a ring where a lob will land */
  const dotG = new THREE.SphereGeometry(.06, 6, 4), dotM = new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: .85, depthWrite: false });
  const ringM = new THREE.MeshBasicMaterial({ color: 0xff5a4a, transparent: true, opacity: .8, depthWrite: false, side: THREE.DoubleSide });
  const dots = [], N = 28; let ring = null;
  function ensure() {
    if (ring) return;
    for (let i = 0; i < N; i++) { const d = new THREE.Mesh(dotG, dotM); d.visible = false; d.frustumCulled = false; d.renderOrder = 5; scene.add(d); dots.push(d); }
    ring = new THREE.Mesh(new THREE.RingGeometry(.5, .7, 24), ringM); ring.rotation.x = -Math.PI / 2; ring.visible = false; ring.renderOrder = 5; scene.add(ring);
  }
  // simulate the same flight the lob will take: o, v, gravity, floor(x, z, y), wall hit
  function showArc(o, v, grav, floor, R) {
    ensure();
    const p = o.clone(), vv = v.clone(), dt = .045, step = new THREE.Vector3();
    let landed = false, i = 0;
    for (let s = 0; s < 120 && !landed; s++) {
      vv.y -= grav * dt; step.copy(vv).multiplyScalar(dt);
      const L = step.length();
      if (C.hit && L > 0) { const t = C.hit(p, step.clone().divideScalar(L), L); if (t < L) { p.addScaledVector(step, t / L); landed = true; break; } }
      p.add(step);
      const fl = floor ? floor(p.x, p.z, p.y + .3) : 0;
      if (p.y <= fl) { p.y = fl; landed = true; }
      if (s % 2 === 0 && i < N) { dots[i].position.copy(p); dots[i].visible = true; i++; }
    }
    for (; i < N; i++) dots[i].visible = false;
    ring.visible = true; ring.position.set(p.x, p.y + .05, p.z); ring.scale.setScalar(R ? R / .7 : 1);
    return p;
  }
  function hideArc() { if (!ring) return; dots.forEach(d => d.visible = false); ring.visible = false; }

  return { sound, aimDist, spread, falloff, update, sens, setAim, get aim() { return aim; }, get aimK() { return aimK; }, showArc, hideArc, SPEC, SOUNDS };
})();
window.__arms = ARMS;
