/* engine/arms.js: gun sounds, iron sights (Z or AIM), hip-fire spread, range falloff and lob arcs.
   Ranges, sounds, falloff and scopes come from tuning/weapons.js; hip and sights numbers from TUNE_AIM.
   Hooks: LEVEL.onAim(on) when the sights go up or down; LEVEL.ownFov = true if the mission drives the camera's fov itself. */
const ARMS = (() => {
  const spec = g => TUNE_WEAPONS[g] || {};
  let aim = false, aimK = 0, baseFov = null, baseVmFov = null;

  /* sounds: noise and tones shaped to sound like the real thing */
  let nb = null;
  function noiseB() { if (!nb) { nb = ac.createBuffer(1, ac.sampleRate * 1.2, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return nb; }
  function burstN(t, dur, v, type, f, q = .7, decay = dur) {
    const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseB(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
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
  function sound(gun) { if (!ac || muted) return; const k = spec(gun).sound || gun; if (SOUNDS[k]) SOUNDS[k](ac.currentTime); }

  /* where you're aiming: the nearest enemy or wall straight down the sights */
  function aimDist(o, dir) {
    let best = worldHit(o, dir, 300);
    for (const t of hitTargets()) { const d = raySphere(o, dir, t, Math.max(t.r, 1.26)); if (d > 0 && d < best) best = d; }
    return best;
  }
  // spread for this shot: tight down the sights, loose from the hip, and wider past the gun's range
  function spread(gun, base, dist) {
    const r = spec(gun).range || 40, over = dist > r ? 1 + 2 * (dist - r) / r : 1;
    return base * (aim ? TUNE_AIM.ads : TUNE_AIM.hip) * Math.min(over, 6);
  }
  // damage left at this distance: only guns with a fall entry (the shotgun) lose any
  function falloff(gun, dist) {
    const f = spec(gun).fall; if (!f) return 1;
    const [a, b, min] = f; return dist <= a ? 1 : dist >= b ? min : 1 - (1 - min) * (dist - a) / (b - a);
  }

  /* iron sights narrow the view, steady the aim and bring the gun to the middle */
  const scopeEl = $('armsScope');
  const canAim = () => state === 'play' && spec(P.gun).kind !== 'melee' && hook('canAim') !== false;
  function setAim(on) {
    on = !!on && canAim();
    if (on === aim) return;
    aim = on; const b = touchBtn('sights'); if (b) b.classList.toggle('on', on);
    hook('onAim', on);
  }
  INPUT.on('sights', () => setAim(!aim));
  NUT.on('pause', () => setAim(false)); NUT.on('reset', () => { setAim(false); aimK = 0; });
  function update(dt) {
    if (aim && !canAim()) setAim(false);
    if (baseFov === null) baseFov = RC.fov;
    if (baseVmFov === null) baseVmFov = vmCam.fov;
    aimK += ((aim ? 1 : 0) - aimK) * Math.min(1, dt * 12);
    const scoped = aim && spec(P.gun).scope;
    const want = baseFov - (scoped ? baseFov - TUNE_AIM.scopeFov : TUNE_AIM.zoom) * aimK;
    if (!LEVEL.ownFov && Math.abs(camera.fov - want) > .05) { camera.fov = want; camera.updateProjectionMatrix(); }
    scopeEl.hidden = !(scoped && aimK > .8);
    $('cross').style.visibility = aimK > .5 ? 'hidden' : '';
    vmCam.position.set(.3 * aimK, -.22 * aimK, 0);
    const vf = baseVmFov - 14 * aimK; if (Math.abs(vmCam.fov - vf) > .05) { vmCam.fov = vf; vmCam.updateProjectionMatrix(); }
    vmScene.visible = !(scoped && aimK > .8);
    const b = touchBtn('sights'); if (b) b.hidden = !canAim() && !aim;
  }
  const sens = () => 1 - TUNE_AIM.slowLook * aimK;

  /* aiming arcs: a dotted path and a ring where a lob will land */
  const dotG = new THREE.SphereGeometry(.06, 6, 4), dotM = new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: .85, depthWrite: false });
  const ringM = new THREE.MeshBasicMaterial({ color: 0xff5a4a, transparent: true, opacity: .8, depthWrite: false, side: THREE.DoubleSide });
  const dots = [], N = 28; let ring = null;
  function ensure() {
    if (ring) return;
    for (let i = 0; i < N; i++) { const d = new THREE.Mesh(dotG, dotM); d.visible = false; d.frustumCulled = false; d.renderOrder = 5; scene.add(d); dots.push(d); }
    ring = new THREE.Mesh(new THREE.RingGeometry(.5, .7, 24), ringM); ring.rotation.x = -Math.PI / 2; ring.visible = false; ring.renderOrder = 5; scene.add(ring);
  }
  // simulate the same flight the lob will take (launch point o, velocity v, gravity); R is the ring's radius
  function showArc(o, v, grav, R) {
    ensure();
    const p = o.clone(), vv = v.clone(), dt = .045, step = new THREE.Vector3();
    let landed = false, i = 0;
    for (let s = 0; s < 120 && !landed; s++) {
      vv.y -= grav * dt; step.copy(vv).multiplyScalar(dt);
      const L = step.length();
      if (L > 0) { const t = worldHit(p, step.clone().divideScalar(L), L); if (t < L) { p.addScaledVector(step, t / L); landed = true; break; } }
      p.add(step);
      const fl = worldGround(p.x, p.z, p.y + .3, 0);
      if (p.y <= fl) { p.y = fl; landed = true; }
      if (s % 2 === 0 && i < N) { dots[i].position.copy(p); dots[i].visible = true; i++; }
    }
    for (; i < N; i++) dots[i].visible = false;
    ring.visible = true; ring.position.set(p.x, p.y + .05, p.z); ring.scale.setScalar(R ? R / .7 : 1);
    return p;
  }
  function hideArc() { if (!ring) return; dots.forEach(d => d.visible = false); ring.visible = false; }
  NUT.on('pause', hideArc);

  return { sound, aimDist, spread, falloff, update, sens, setAim, get aim() { return aim; }, get aimK() { return aimK; }, showArc, hideArc, SOUNDS };
})();
window.__arms = ARMS;
