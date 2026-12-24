/* engine/player.js: the toy soldier: health, walking, jumping, looking, the camera, getting hurt and healed.
   Numbers come from tuning/player.js. A mission can add its own fields to P (LEVEL.player = { ... })
   and replace the walking with LEVEL.move(dt) (it must return how fast you are moving, for the gun bob).
   Calls: turn(dx, dy) jump() movePlayer(dt) followCam(moving) hurtPlayer(n, why, src) healPlayer(n, what) placePlayer(x, y, z, yaw) */
const P = Object.assign({ x: 0, y: 0, z: 0, vy: 0, yaw: 0, pitch: 0, hp: TUNE_PLAYER.hp, maxHp: TUNE_PLAYER.hp, r: TUNE_PLAYER.radius,
  ground: true, gs: null, peak: 0, bob: 0, kick: 0, shake: 0, kx: 0, kz: 0, crouch: false, moving: 0, speed: 0 }, LEVEL.player || {});
const PLAYER_START = Object.assign({}, P);
let deathBy = '';
const _fwd = new THREE.Vector3();

function turn(dx, dy) {
  const k = typeof ARMS !== 'undefined' ? ARMS.sens() : 1;
  P.yaw -= dx * k; P.pitch = clamp(P.pitch - dy * k, -TUNE_PLAYER.pitch, TUNE_PLAYER.pitch);
}
function jump() {
  if (hook('onJump') === true) return; // a mission can take over
  if (P.crouch) { setCrouch(false); return; } // jumping while crouched stands you up first
  if (P.ground) { P.vy = TUNE_PLAYER.jump; P.ground = false; P.gs = null; }
}
INPUT.on('jump', jump);
// crouch (missions with the 'crouch' action): a toggle, slower and lower
function setCrouch(on) {
  if (P.crouch === on) return;
  P.crouch = on; const b = touchBtn('crouch'); if (b) b.classList.toggle('on', on);
  hint(on ? 'Crouching' : 'Standing', 1000); hook('onCrouch', on);
}
INPUT.on('crouch', () => setCrouch(!P.crouch));
function placePlayer(x, y, z, yaw = 0, pitch = 0) { Object.assign(P, { x, y, z, yaw, pitch, vy: 0, kx: 0, kz: 0, ground: true, gs: null, peak: y }); }
function resetPlayer() {
  for (const k of Object.keys(PLAYER_START)) if (typeof PLAYER_START[k] !== 'object' || PLAYER_START[k] === null) P[k] = PLAYER_START[k];
  P.hp = P.maxHp; deathBy = '';
  const b = typeof touchBtn === 'function' && touchBtn('crouch'); if (b) b.classList.remove('on');
}

/* walk: WASD or the left stick; run with Shift or the stick pushed all the way */
function moveInput() {
  let mf = 0, ms = 0;
  if (keys.KeyW || keys.ArrowUp) mf += 1; if (keys.KeyS || keys.ArrowDown) mf -= 1;
  if (keys.KeyD || keys.ArrowRight) ms += 1; if (keys.KeyA || keys.ArrowLeft) ms -= 1;
  if (joy.id !== null) { mf -= joy.y; ms += joy.x; }
  const ml = Math.hypot(mf, ms); if (ml > 1) { mf /= ml; ms /= ml; }
  const run = keys.ShiftLeft || keys.ShiftRight || (joy.id !== null && Math.hypot(joy.x, joy.y) > .95);
  return { mf, ms, run };
}
function walkSpeed(run) {
  let s = P.crouch ? TUNE_PLAYER.crouch : run ? TUNE_PLAYER.run : TUNE_PLAYER.walk;
  if (typeof ARMS !== 'undefined' && ARMS.aimK > .5) s *= TUNE_PLAYER.aimSlow + (1 - TUNE_PLAYER.aimSlow) * (1 - ARMS.aimK);
  return s * (LEVEL.speedScale || 1);
}
function movePlayer(dt) {
  const W = LEVEL.world || {};
  if (W.carry) W.carry(P, dt);
  const { mf, ms, run } = moveInput(), speed = walkSpeed(run);
  const sy = Math.sin(P.yaw), cy = Math.cos(P.yaw);
  P.x += ((-sy * mf + cy * ms) * speed + P.kx) * dt; P.z += ((-cy * mf - sy * ms) * speed + P.kz) * dt;
  const kd = Math.exp(-5 * dt); P.kx *= kd; P.kz *= kd;
  if (W.collide) W.collide(P, P.r, P.y);
  const prevY = P.y;
  P.vy = Math.max(P.vy - TUNE_PLAYER.gravity * dt, -45);
  if (W.ceil && P.vy > 0 && P.y + 1.8 + P.vy * dt > W.ceil(P.x, P.z, P.y + 1.8, P.r)) P.vy = 0;
  P.y += P.vy * dt;
  let g = W.ground ? W.ground(P.x, P.z, Math.max(prevY, P.y) + .01, P.r) : 0, gs = null;
  if (typeof g === 'object') { gs = g.s; g = g.h; }
  if (P.y <= g || (W.snap && P.ground && P.vy <= 0 && P.y - g < W.snap)) { // snap: walk down slopes and small steps
    if (!P.ground) {
      const drop = P.peak - g;
      if (!(W.land && W.land(P, drop)) && P.vy < -6) P.shake = Math.max(P.shake, TUNE_PLAYER.landShake);
    }
    P.y = g; P.vy = 0; P.ground = true; P.gs = gs; P.peak = P.y;
  } else { if (P.y > g + .05) { P.ground = false; P.gs = null; } P.peak = Math.max(P.peak, P.y); }
  P.speed = speed;
  return Math.min(1, Math.hypot(mf, ms)) * (P.ground ? 1 : 0);
}
/* the camera rides at eye height with a little walking bob, recoil kick and shake */
function followCam(moving, dt, eye = EYE) {
  P.bob += dt * (P.speed || TUNE_PLAYER.walk) * 1.4 * moving;
  P.shake = Math.max(0, P.shake - dt);
  const sh = P.shake * .6;
  camera.position.set(P.x + rnd(-sh, sh) * .3, P.y + (P.crouch ? eye * .62 : eye) + Math.sin(P.bob) * .06 * moving, P.z);
  camera.rotation.set(P.pitch + P.kick * .035 + rnd(-sh, sh) * .05, P.yaw, 0);
}
/* the direction you face, flat on the ground */
function facing() { return { x: -Math.sin(P.yaw), z: -Math.cos(P.yaw) }; }

function hurtPlayer(n, why = 'hp', src = '') {
  if (window.__dmgLog) window.__dmgLog.push([time, n, src || why]);
  if (state !== 'play' || n <= 0 || hook('canHurt', n, why) === false) return;
  P.hp = Math.max(0, P.hp - n); P.shake = Math.max(P.shake, .25); sfx.hurt(); hurtFlash();
  updHud(); if (P.hp <= 0) { deathBy = why; endGame(false, why); }
}
function healPlayer(n, what) {
  if (P.hp >= P.maxHp) return false;
  P.hp = Math.min(P.maxHp, P.hp + n); sfx.pick(); if (what) hint(`${what}: +${n} health`); updHud(); return true;
}
