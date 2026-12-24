/* engine/input.js: keyboard, mouse and phone controls, the same in every mission.
   Keys come from tuning/controls.js. A mission lists the actions it has in LEVEL.actions
   (jump reload swap melee use crouch sights grenade trap); modules attach what each does with
   INPUT.on(action, onPress, onRelease). Extra mission buttons: LEVEL.buttons = [{ act, label, key, hold, phone: false (keyboard only) }].
   Globals: keys (held keys), firing, using (use held), joy (left stick), locked, pad, turn(), jump() lives in player.js. */
const keys = {};
let firing = false, using = false, mouseLook = false, locked = false, lockTried = false;
const joy = { id: null, ox: 0, oy: 0, x: 0, y: 0 }, look = { id: null, lx: 0, ly: 0 };
const pad = $('pad');
const INPUT = {
  acts: {},
  on(name, down, up) { this.acts[name] = { down, up }; },
  has(name) { return ['fire', 'pause', 'mute', 'swap', 'slot'].includes(name) || (LEVEL.actions || []).includes(name) || (LEVEL.buttons || []).some(b => b.act === name); },
  press(name, e) { const a = this.acts[name]; if (a && a.down && this.has(name)) a.down(e); },
  release(name, e) { const a = this.acts[name]; if (a && a.up) a.up(e); }
};
const KEYMAP = {};
for (const [act, codes] of Object.entries(TUNE_KEYS)) for (const c of codes) KEYMAP[c] = act;
for (const b of LEVEL.buttons || []) if (b.key) for (const c of [].concat(b.key)) KEYMAP[c] = b.act;

INPUT.on('use', () => { using = true; }, () => { using = false; });
INPUT.on('mute', () => toggleMute());
INPUT.on('pause', () => pause());

addEventListener('keydown', e => {
  keys[e.code] = true;
  const act = KEYMAP[e.code];
  if (act === 'mute') { toggleMute(); return; }
  if (state !== 'play' || !act) return;
  if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
  if (e.repeat && act !== 'use') return;
  if (act.startsWith('slot')) { if (typeof swapGun === 'function') swapGun(+act.slice(4) - 1); return; }
  INPUT.press(act, e);
});
addEventListener('keyup', e => { keys[e.code] = false; const act = KEYMAP[e.code]; if (act) INPUT.release(act, e); });
addEventListener('wheel', e => { if (state === 'play' && Math.abs(e.deltaY) > 20 && typeof swapGun === 'function') swapGun(e.deltaY > 0 ? 'next' : 'prev'); }, { passive: true });
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('blur', () => { firing = false; using = false; for (const k in keys) keys[k] = false; NUT.emit('blur'); });

/* the mouse: pointer lock when the browser grants it, drag-to-look until then */
function tryLock() {
  if (isTouch || !pad.requestPointerLock) return;
  try { const r = pad.requestPointerLock(); if (r && r.catch) r.catch(() => { mouseLook = true; }); } catch (e) { mouseLook = true; }
  lockTried = true;
}
document.addEventListener('pointerlockchange', () => {
  locked = document.pointerLockElement === pad;
  if (locked) mouseLook = false;
  else if (state === 'play' && !isTouch && lockTried) pause();
});
document.addEventListener('pointerlockerror', () => { mouseLook = true; if (state === 'play') hint('Click again to lock the mouse, or drag to look'); });
pad.addEventListener('pointerdown', e => {
  if (state !== 'play') return;
  if (e.pointerType === 'mouse') {
    if (isTouch) setTouch(false);
    if (!locked) tryLock(); // ask again on every click until the browser grants it; drag-to-look works meanwhile
    if (e.button === 0) firing = true;
    if (e.button === 2) INPUT.press('melee', e);
    look.id = 'm'; look.lx = e.clientX; look.ly = e.clientY;
    return;
  }
  if (!isTouch) setTouch(true);
  e.preventDefault();
  if (e.clientX < innerWidth * .45 && joy.id === null) {
    joy.id = e.pointerId; joy.ox = e.clientX; joy.oy = e.clientY; joy.x = joy.y = 0;
    const s = $('stick'); s.classList.add('live'); s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px'; $('knob').style.transform = '';
  } else if (look.id === null) { look.id = e.pointerId; look.lx = e.clientX; look.ly = e.clientY; }
});
pad.addEventListener('pointermove', e => {
  if (state !== 'play') return;
  if (e.pointerType === 'mouse') {
    if (locked) turn(e.movementX * TUNE_PLAYER.mouse, e.movementY * TUNE_PLAYER.mouse);
    else if (look.id === 'm' && e.buttons) { turn((e.clientX - look.lx) * TUNE_PLAYER.drag, (e.clientY - look.ly) * TUNE_PLAYER.drag); look.lx = e.clientX; look.ly = e.clientY; }
    return;
  }
  if (e.pointerId === joy.id) {
    let dx = e.clientX - joy.ox, dy = e.clientY - joy.oy; const d = Math.hypot(dx, dy), m = TOUCH_LAY.reach;
    if (d > m) { dx *= m / d; dy *= m / d; }
    joy.x = dx / m; joy.y = dy / m; $('knob').style.transform = `translate(${dx}px,${dy}px)`;
  } else if (e.pointerId === look.id) { turn((e.clientX - look.lx) * TUNE_PLAYER.thumb, (e.clientY - look.ly) * TUNE_PLAYER.thumb); look.lx = e.clientX; look.ly = e.clientY; }
});
function endPtr(e) {
  if (e.pointerType === 'mouse') { if (e.button === 0) firing = false; look.id = null; return; }
  if (e.pointerId === joy.id) { joy.id = null; joy.x = joy.y = 0; stickHome(); }
  if (e.pointerId === look.id) look.id = null;
}
pad.addEventListener('pointerup', endPtr); pad.addEventListener('pointercancel', endPtr);

/* phone buttons, built from the actions this mission has. layoutTouch() places them:
   the stick rests bottom-left (a thumb anywhere on the left half picks it up), FIRE sits in the bottom-right corner,
   the buttons you press most on a ring round it (TOUCH_RING1), the rest on an outer ring (TOUCH_RING2, mission buttons at '*'), pause top-right.
   Every button except pause also turns the view if you drag from it, like FIRE. Looks: engine/style.css (#touch). */
const TOUCH_BTNS = [ // [action, element id, label, hold?]
  ['fire', 'tFire', 'FIRE', 1], ['reload', 'tReload', 'LOAD'], ['jump', 'tJump', 'JUMP'], ['melee', 'tMelee', 'STAB'],
  ['swap', 'tSwap', 'SWAP'], ['sights', 'tAim', 'AIM'], ['grenade', 'tNade', 'ORN', 1], ['trap', 'tTrap', 'TRAP', 1],
  ['use', 'tUse', 'USE', 1], ['crouch', 'tCrouch', 'DUCK'], ['pause', 'tPause', 'II']
];
const TOUCH_RING1 = ['jump', 'reload', 'melee', 'sights'];          // inner ring, from beside FIRE (bottom) round to above it
const TOUCH_RING2 = ['swap', 'trap', 'grenade', '*', 'use', 'crouch']; // outer ring, from above FIRE round to the bottom
const TOUCH_LAY = { reach: 55, home: { x: 90, y: 300 } };
const touchActs = {};
(() => {
  const t = document.createElement('div'); t.id = 'touch'; t.hidden = true;
  t.innerHTML = '<div id="stick"><div id="knob"></div></div><div id="saProbe"></div>'; document.body.appendChild(t);
  const labels = LEVEL.labels || {};
  const list = TOUCH_BTNS.slice();
  (LEVEL.buttons || []).forEach((b, i) => { if (b.phone !== false) list.push([b.act, b.id || 'tX' + (i + 1), b.label, b.hold, 1]); });
  for (const [act, id, label, hold, own] of list) {
    if (act !== 'fire' && act !== 'pause' && act !== 'swap' && !INPUT.has(act)) continue;
    const b = document.createElement('button'); b.id = id; b.type = 'button'; b.textContent = labels[act] || label; b.setAttribute('aria-label', b.textContent);
    t.appendChild(b); touchActs[own ? '*' + act : act] = b;
    let fl = null; // the finger on this button: dragging it turns the view
    const down = e => { fl = { id: e.pointerId, x: e.clientX, y: e.clientY }; b.classList.add('down'); try { b.setPointerCapture(e.pointerId); } catch (_) {} };
    const up = e => { if (!fl || e.pointerId !== fl.id) return; fl = null; b.classList.remove('down'); return true; };
    if (act !== 'pause') b.addEventListener('pointermove', e => { if (fl && e.pointerId === fl.id && state === 'play') { turn((e.clientX - fl.x) * TUNE_PLAYER.fireDrag, (e.clientY - fl.y) * TUNE_PLAYER.fireDrag); fl.x = e.clientX; fl.y = e.clientY; } });
    if (act === 'fire') {
      b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); firing = true; down(e); });
      const end = e => { if (up(e)) firing = false; }; b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end);
      continue;
    }
    b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); down(e); if (state === 'play' || act === 'pause') INPUT.press(act, e); });
    const end = e => { if (up(e) && hold) INPUT.release(act, e); }; b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end);
  }
  addEventListener('resize', () => { if (isTouch) layoutTouch(); });
  addEventListener('orientationchange', () => setTimeout(() => { if (isTouch) layoutTouch(); }, 250));
})();
/* place the phone controls for this screen size and shape (sizes scale with the screen; portrait squeezes the rings sideways) */
function layoutTouch() {
  const W = innerWidth, H = innerHeight, port = H > W * 1.1, pr = getComputedStyle($('saProbe'));
  const sa = { t: parseFloat(pr.paddingTop) || 0, r: parseFloat(pr.paddingRight) || 0, b: parseFloat(pr.paddingBottom) || 0, l: parseFloat(pr.paddingLeft) || 0 };
  const s = port ? clamp(W / 430, .76, 1) : clamp(H / 400, .8, 1.12), rx = port ? .76 : 1, ry = port ? 1.32 : 1;
  const F = 100 * s, B1 = 60 * s, B2 = 54 * s, C = 24 * s + F / 2, R1 = 120 * s, R2 = 190 * s;
  let tcW = 0, tcH = 0;
  const place = (el, x, y, d) => {
    if (!el) return;
    el.style.width = el.style.height = d + 'px'; el.style.fontSize = Math.round(d * (el.id === 'tFire' ? .18 : .2)) + 'px';
    el.style.right = sa.r + x - d / 2 + 'px'; el.style.bottom = sa.b + y - d / 2 + 'px'; el.style.top = el.style.left = '';
    tcW = Math.max(tcW, sa.r + x + d / 2); tcH = Math.max(tcH, sa.b + y + d / 2);
  };
  const arc = (els, r, d, from, to, step) => els.forEach((el, i) => { const a = (from + i * Math.sign(to - from) * step) * Math.PI / 180; place(el, C - Math.cos(a) * r * rx, C + Math.sin(a) * r * ry, d); });
  place(touchActs.fire, C, C, F);
  arc(TOUCH_RING1.map(a => touchActs[a] || null), R1, B1, 190, 90, 100 / 3);
  const ring2 = [];
  for (const a of TOUCH_RING2) if (a === '*') { for (const k in touchActs) if (k[0] === '*') ring2.push(touchActs[k]); } else if (touchActs[a]) ring2.push(touchActs[a]);
  arc(ring2, R2, B2, 90, 190, ring2.length > 4 ? 25 : 100 / 3);
  const p = touchActs.pause;
  if (p) { const d = 40 * clamp(s, .9, 1.1); p.style.width = p.style.height = d + 'px'; p.style.fontSize = Math.round(d * .32) + 'px'; p.style.right = sa.r + 10 + 'px'; p.style.top = sa.t + 10 + 'px'; p.style.left = p.style.bottom = ''; }
  // the stick: 120 across, resting bottom-left
  const st = $('stick'), D = 120 * s, home = { x: sa.l + 20 * s + D / 2, y: H - sa.b - 18 * s - D / 2 };
  st.style.width = st.style.height = D + 'px'; st.style.margin = -D / 2 + 'px'; $('knob').style.width = $('knob').style.height = D * .44 + 'px'; $('knob').style.margin = -D * .22 + 'px';
  TOUCH_LAY.reach = D * .45; TOUCH_LAY.home = home; TOUCH_LAY.port = port;
  if (joy.id === null) stickHome();
  // room the controls take, so the HUD can keep clear of them (engine/style.css: body.touch ...)
  const bs = document.body.style;
  bs.setProperty('--tc-w', Math.round(tcW + 8) + 'px'); bs.setProperty('--tc-h', Math.round(tcH + 8) + 'px');
  bs.setProperty('--st-w', Math.round(home.x + D / 2 + 10) + 'px'); bs.setProperty('--st-h', Math.round(H - home.y + D / 2 + 10) + 'px');
  bs.setProperty('--pause-w', Math.round(sa.r + 10 + 40 * clamp(s, .9, 1.1) + 8) + 'px');
  document.body.classList.toggle('portrait', port);
}
function stickHome() { const s = $('stick'); s.classList.remove('live'); s.style.left = TOUCH_LAY.home.x + 'px'; s.style.top = TOUCH_LAY.home.y + 'px'; $('knob').style.transform = ''; }
function touchBtn(act) {
  const row = TOUCH_BTNS.find(r => r[0] === act), bs = LEVEL.buttons || [], i = bs.findIndex(b => b.act === act);
  const id = row ? row[1] : i >= 0 ? bs[i].id || 'tX' + (i + 1) : null; return id ? $(id) : null;
}
function setTouch(on) { isTouch = on; $('touch').hidden = !on || state === 'cut'; document.body.classList.toggle('touch', on); if (on) layoutTouch(); NUT.emit('touchmode', on); }
