/* engine/loop.js: the frame loop and start-up. Runs last, after the mission's code and the music.
   Each frame while playing: the player moves (or LEVEL.move), the camera follows, the gun updates, presents update,
   then LEVEL.update(dt, moving) runs the mission. During a cutscene: CUT.update and LEVEL.cutWorld. On the title: LEVEL.menuCam(t). */
function frame(now) {
  fixCull(now);
  const dt = clamp((now - last) / 1000, 0, .05); last = now; // never backwards, never a huge jump
  if (state === 'play') {
    time += dt;
    hook('preUpdate', dt);
    const moving = LEVEL.move ? LEVEL.move(dt) : movePlayer(dt);
    P.moving = moving;
    if (!LEVEL.ownCamera) followCam(moving, dt);
    ARMS.update(dt);
    if (state === 'play') updateWeapons(dt, moving);
    if (state === 'play') KIT.update(dt);
    if (state === 'play') hook('update', dt, moving);
    if (state === 'play') NUT.emit('update', dt);
    musicTick();
  } else if (state === 'cut') { CUT.update(dt); hook('cutWorld', dt); KIT.update(dt); musicTick(); }
  else if (state === 'menu') hook('menuCam', now / 1000);
  else if (state === 'end' || state === 'pause') musicTick();
  NUT.emit('frame', dt); hook('always', dt);
  renderFrame(state === 'play' || state === 'pause');
  requestAnimationFrame(frame);
}
function boot(d) {
  SAVE.loadBest(d); showBest(); renderHelp(); setTouch(isTouch);
  window.claude?.hot?.snapshot?.(() => ({ best, diff: DIFF.id }));
  hook('boot', d);
  last = performance.now(); requestAnimationFrame(frame);
  window.__game = Object.assign({ get state() { return state; }, P, KIT, ARMS, CUT, SAVE, LEVEL, startGame, endGame, get score() { return score; }, get time() { return time; } }, LEVEL.debug ? LEVEL.debug() : {});
  NUT.emit('booted');
}
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data ?? {});
