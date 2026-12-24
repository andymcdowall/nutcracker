/* engine/hud.js: builds the on-screen HUD every mission shares and the calls that drive it.
   LEVEL.hud = { hp: 'label over the health bar', boss: 'boss bar label', score: 'HTML line above the score',
                 obj: true (objective box), arrow: true (objective arrow), weapons: true (weapon list) }
   A mission's own HUD pieces sit in its page with a data-hud attribute; they are moved into #hud here
   (data-hud="side": into the column under the health bar, so they never cover the weapon list).
   Calls: useBar(frac, label) whiteFlash() hint(text, secs) banner(title, sub, secs) hurtFlash() hitMark(kind) bossBar(frac, label)
          setObjective(text) objArrowTo(x, z) threat(x, z, strength) updHud() */
const HUDC = Object.assign({ hp: 'Nutcracker', boss: '', score: '', obj: false, arrow: false, weapons: false }, LEVEL.hud || {});
(() => {
  const add = (html, parent = document.body) => { const t = document.createElement('template'); t.innerHTML = html.trim(); const el = t.content.firstChild; parent.appendChild(el); return el; };
  const c = $('c');
  c.after(add('<div id="pad"></div>'));
  add('<div id="hurt"></div>'); add('<div id="flashW"></div>');
  const hud = add('<div id="hud" hidden></div>');
  add(`<div id="hp"><div class="lab">${HUDC.hp}</div><div class="bar"><i id="hpI"></i></div><div id="wpn"${HUDC.weapons ? '' : ' hidden'}></div><div id="kitHud"></div></div>`, hud);
  add(`<div id="obj"${HUDC.obj ? '' : ' hidden'}><span id="arrow"${HUDC.arrow ? '' : ' hidden'}>&#x2191;</span><span id="objT"></span></div>`, hud);
  add(`<div id="boss" hidden><span id="bossL">${HUDC.boss}</span><div class="bar"><i id="bossI"></i></div></div>`, hud);
  add(`<div id="score"><span id="scoreL">${HUDC.score}</span><b id="scoreN">0</b></div>`, hud);
  add('<div id="cross"></div>', hud);
  add('<div id="useBar" hidden><span id="useL"></span><div class="bar"><i id="useI"></i></div></div>', hud);
  add('<div class="warn" id="warnL"></div>', hud); add('<div class="warn" id="warnR"></div>', hud);
  add('<div id="banner"></div>', hud);
  add('<div id="ammo"><span id="ammoN">0</span><span id="magS"></span><small id="ammoS"></small></div>', hud);
  add('<div id="hint"></div>');
  add('<div id="armsScope" hidden></div>');
  // data-hud="side" pieces (a map, a gauge) stack under the health bar and weapon list; others go anywhere in the HUD
  for (const el of [...document.querySelectorAll('[data-hud]')]) (el.dataset.hud === 'side' ? $('hp') : hud).appendChild(el);
})();

function hint(t, dur = 2600) { const h = $('hint'); h.textContent = t; clearTimeout(hint.t); hint.t = setTimeout(() => h.textContent = '', dur); }
let bannerT = 0;
function banner(t, sub = '', dur = 2.6) { const b = $('banner'); b.innerHTML = ''; b.append(t); if (sub) { const s = document.createElement('small'); s.textContent = sub; b.append(s); } b.style.opacity = 1; bannerT = dur; }
function hurtFlash(el = 'hurt', peak = .9, fade = .5) { const h = $(el); h.style.transition = 'none'; h.style.opacity = peak; requestAnimationFrame(() => { h.style.transition = `opacity ${fade}s`; h.style.opacity = 0; }); }
/* a white-out flash for a big explosion */
const whiteFlash = (peak = .9, fade = 1.4) => hurtFlash('flashW', peak, fade);
/* the hold-to-use bar (prying, planting): frac 0..1, or null to hide */
function useBar(frac, label) { const b = $('useBar'); if (frac == null) { b.hidden = true; return; } b.hidden = false; if (label) $('useL').textContent = label; $('useI').style.width = clamp(frac, 0, 1) * 100 + '%'; }
function hitMark(kind = 'hit') { const c = $('cross'); c.classList.add(kind); clearTimeout(hitMark.t); hitMark.t = setTimeout(() => c.classList.remove('hit', 'ting'), 110); }
function bossBar(frac, label) {
  const b = $('boss'); if (frac == null) { b.hidden = true; return; }
  b.hidden = false; if (label) $('bossL').textContent = label; $('bossI').style.width = clamp(frac, 0, 1) * 100 + '%';
}
function setObjective(t) { $('obj').hidden = !t; $('objT').textContent = t || ''; }
function objArrowTo(x, z) {
  const a = $('arrow'); if (x == null || !HUDC.arrow) { a.hidden = true; return; }
  a.hidden = false; a.style.transform = `rotate(${relAngle(x, z)}rad)`;
}
/* an enemy outside your view that is about to hit you: call each frame; the red arrow on that side lights up */
let warnL = 0, warnR = 0;
function threat(x, z, w = 1) {
  const ra = relAngle(x, z), half = Math.atan(Math.tan(camera.fov * Math.PI / 360) * camera.aspect);
  if (Math.abs(ra) < half) return;
  if (ra < 0) warnL = Math.max(warnL, w); else warnR = Math.max(warnR, w);
}
/* the angle of a point from where you face: negative is to your left */
function relAngle(x, z) { const b = Math.atan2(x - P.x, -(z - P.z)), r = b + P.yaw; return Math.atan2(Math.sin(r), Math.cos(r)); }
function updHud() {
  $('hpI').style.width = clamp(P.hp / P.maxHp, 0, 1) * 100 + '%';
  $('scoreN').textContent = score.toLocaleString();
  NUT.emit('hud'); hook('hud');
}
NUT.on('frame', dt => {
  if (bannerT > 0 && (bannerT -= dt) <= 0) $('banner').style.opacity = 0;
  $('warnL').style.opacity = warnL ? .3 + warnL * .7 : 0; $('warnR').style.opacity = warnR ? .3 + warnR * .7 : 0; warnL = warnR = 0;
});
