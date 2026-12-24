/* engine/cutscene.js: cutscenes played in the game's own world, with letterbox bars, a caption and Skip.
   CUT.play(shots, onEnd, { title, fov, onSkip, unlock }) where each shot is
     { d: seconds, cap: 'caption', title (a big title over this shot), cam(k) => [x, y, z, lookX, lookY, lookZ]   or p0, p1, l0, l1 ([x, y, z] or vectors)   or run(k, dt),
       start() when it begins, always() also run if the shot is skipped, tick(dt, k) }
   shot(d, cap, p0, p1, l0, l1, tick) builds the common kind. LEVEL.cutWorld(dt) keeps the world moving during a cutscene. */
const L3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const arr3 = v => Array.isArray(v) ? v : [v.x, v.y, v.z];
const shot = (d, cap, p0, p1, l0, l1, tick) => ({ d, cap, p0, p1, l0, l1, tick });
(() => {
  const el = document.createElement('div'); el.id = 'cut'; el.hidden = true;
  el.innerHTML = '<div class="lb top"></div><div class="lb bot"></div><div id="cutTitle"></div><div id="cap"></div><button id="skipB" type="button">Skip</button><div id="skipK">Space to skip</div>';
  document.body.appendChild(el);
})();
let cut = null;
const CUT = {
  play(shots, onEnd, o = {}) {
    cut = { shots, i: -1, t: 0, onEnd, onSkip: o.onSkip, age: 0, fov: camera.fov }; state = 'cut'; firing = false;
    ARMS.setAim(false); ARMS.hideArc();
    if (document.pointerLockElement && o.unlock) document.exitPointerLock?.();
    $('hud').hidden = true; $('touch').hidden = true; $('cut').hidden = false; $('hint').textContent = '';
    $('cutTitle').textContent = o.title || ''; $('skipK').hidden = isTouch;
    for (const k in VM) VM[k].visible = false;
    if (o.fov) { camera.fov = o.fov; camera.updateProjectionMatrix(); }
    this.next();
  },
  next() {
    cut.i++; cut.t = 0;
    if (cut.i >= cut.shots.length) { this.end(); return; }
    const s = cut.shots[cut.i], c = $('cap');
    c.style.opacity = 0; setTimeout(() => { if (cut && cut.shots[cut.i] === s) { c.textContent = s.cap || s.text || s.txt || ''; c.style.opacity = 1; } }, 120);
    if (s.title !== undefined) $('cutTitle').textContent = s.title; else if (cut.i > 0) $('cutTitle').textContent = '';
    s.start?.(); s.always?.(); s.on?.();
  },
  update(dt) {
    if (!cut) return;
    cut.t += dt; cut.age += dt;
    const s = cut.shots[cut.i], k = clamp(cut.t / s.d, 0, 1);
    if (s.run) s.run(k, dt);
    else {
      let c;
      if (s.cam) c = s.cam(k);
      else { const e = smooth(k); c = [...L3(arr3(s.p0), arr3(s.p1 || s.p0), e), ...L3(arr3(s.l0), arr3(s.l1 || s.l0), e)]; }
      camera.position.set(c[0], c[1], c[2]); camera.lookAt(c[3], c[4], c[5]);
    }
    if (s.tick) s.tick(dt, k);
    if (cut.t >= s.d) this.next();
  },
  skip() {
    if (!cut || cut.age < .4) return;
    for (let j = cut.i + 1; j < cut.shots.length; j++) { cut.shots[j].always?.(); cut.shots[j].on?.(); }
    if (cut.onSkip) cut.onSkip();
    this.end();
  },
  end() {
    const c = cut; if (!c) return; cut = null;
    $('cut').hidden = true; $('cap').textContent = ''; $('cutTitle').textContent = '';
    if (camera.fov !== c.fov) { camera.fov = c.fov; camera.updateProjectionMatrix(); }
    if (state === 'cut') state = 'play';
    $('hud').hidden = false; setTouch(isTouch); showWeapon();
    if (c.onEnd) c.onEnd();
    if (state === 'play' && !isTouch && !locked) { lockTried = false; tryLock(); }
  },
  get on() { return !!cut; }
};
$('skipB').addEventListener('click', e => { e.stopPropagation(); CUT.skip(); });
// a click or tap anywhere skips too, and never fires a shot
$('pad').addEventListener('pointerdown', e => { if (state === 'cut') { e.stopImmediatePropagation(); e.preventDefault(); CUT.skip(); } }, true);
addEventListener('keydown', e => { if (state === 'cut' && ['Space', 'Enter', 'Escape'].includes(e.code)) { e.preventDefault(); CUT.skip(); } });
