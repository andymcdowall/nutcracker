/* engine/core.js: small helpers and the game state every module shares.
   Globals here: $, clamp, rnd, lerp, smooth, TAU, isTouch, state, time, score, kills, best, NUT (events). */
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const rnd = (a, b) => a + Math.random() * (b - a);
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const TAU = Math.PI * 2;
const EYE = TUNE_PLAYER.eye;
let isTouch = matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 0 && !matchMedia('(pointer:fine)').matches;

/* the game state: 'menu' (title screen), 'play', 'pause', 'cut' (cutscene), 'end' (result screen) */
let state = 'menu', time = 0, score = 0, kills = 0, best = 0;
const playing = () => state === 'play';

/* NUT: engine events, so modules never reach into each other.
   reset(cp): a run starts (cp is checkpoint data or null)   update(dt): each frame while playing   frame(dt): each frame, any state
   pause / resume / end(won, why) / hud: the HUD should refresh   weapon(gun): the weapon in hand changed */
const NUT = {
  _h: {},
  on(name, fn) { (this._h[name] || (this._h[name] = [])).push(fn); return fn; },
  emit(name, ...a) { const h = this._h[name]; if (h) for (const fn of h) fn(...a); }
};

/* LEVEL (from levels/<name>/data.js) gets these defaults; the level's code fills in its hooks */
LEVEL.hooks = LEVEL.hooks || {};
const hook = (name, ...a) => { const f = LEVEL[name]; return typeof f === 'function' ? f(...a) : undefined; };

if (!window.THREE) {
  const e = $('err'); if (e) { e.hidden = false; e.textContent = 'The 3D library did not load. Check your connection and reload.'; }
  throw new Error('THREE missing');
}
