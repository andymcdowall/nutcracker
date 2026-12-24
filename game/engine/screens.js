/* engine/screens.js: the title, pause and result screens, starting and ending a run, and the way back to the menu.
   LEVEL.text = { kicker: 'line above the title', title, sub, story, goals: ['numbered goals'], play: 'start button', bestLine(best) or bestHint, pause: 'pause text', again: 'retry button', checkpoint: 'checkpoint button', resumeCp: 'start card button for a kept checkpoint' }
   LEVEL.help = { jump: 'what jump does here', use: '...', extra: [[key, phone button, what]] }
   Hooks: LEVEL.reset(levelData, cp)  LEVEL.endText(won, why) => { title, text }  LEVEL.onPause() LEVEL.onResume() LEVEL.onEnd(won, why) */
const TXT = Object.assign({ title: document.title, kicker: '', goals: null, sub: '', story: '', play: 'Start', bestHint: '', pause: 'The mice are waiting.', again: 'Try again', checkpoint: 'From the checkpoint', resumeCp: 'Continue from the checkpoint', resume: 'Resume' }, LEVEL.text || {});
(() => {
  const add = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); const el = t.content.firstChild; document.body.appendChild(el); return el; };
  add(`<div class="screen" id="startS"><div class="card">${TXT.kicker ? `<div class="mission">${TXT.kicker}</div>` : ''}<h1>${TXT.title}</h1>${TXT.sub ? `<div class="sub">${TXT.sub}</div>` : ''}<p>${TXT.story}</p>${TXT.goals ? `<ol class="obj">${TXT.goals.map(g => `<li>${g}</li>`).join('')}</ol>` : ''}<div class="diff" id="diffRow" role="group" aria-label="Difficulty">${TUNE_DIFFICULTY.order.map(d => `<button type="button" data-d="${d}">${TUNE_DIFFICULTY[d].name}</button>`).join('')}</div><div class="small" id="diffAbout"></div><div class="keys" id="keys"></div><button class="big" id="cpStartB" hidden>${TXT.resumeCp}</button><button class="big" id="playB">${TXT.play}</button><div class="small" id="bestL">${TXT.bestHint}</div></div></div>`);
  add(`<div class="screen" id="pauseS" hidden><div class="card"><h2>Paused</h2><p id="pauseP">${TXT.pause}</p><p class="small" id="pauseD"></p><button class="big" id="resumeB">${TXT.resume}</button></div></div>`);
  add(`<div class="screen" id="endS" hidden><div class="card"><h2 id="endT">Victory</h2><p id="endP"></p><button class="big" id="cpB" hidden>${TXT.checkpoint}</button><button class="big" id="againB">${TXT.again}</button></div></div>`);
})();

/* the controls list on the title screen, for keyboard or for a phone */
function renderHelp() {
  const H = LEVEL.help || {}, t = isTouch, rows = [];
  const row = (act, d) => { const h = TUNE_HELP[act]; if (!h) return; const k = t ? (LEVEL.labels && LEVEL.labels[act]) || h[1] : h[0]; if (k) rows.push([k, H[act] || d || h[2]]); };
  row('move'); row('look'); row('fire', t ? 'hold to shoot, drag it to aim' : 'fire (hold for more)'); if (!t) row('run');
  if (ARSENAL.guns.length > 1) row('swap', H.swap || ARSENAL.guns.map(g => GUNS[g].name).join(', '));
  for (const a of LEVEL.actions || []) row(a);
  for (const [k, b, d] of H.extra || []) { const key = t ? b : k; if (key) rows.push([key, d]); }
  if (!t) row('sound');
  $('keys').innerHTML = rows.map(([k, v]) => `<b>${k}</b><span>${v}</span>`).join('');
}
NUT.on('touchmode', renderHelp);
/* difficulty: picked on the start card (or the title menu); each one keeps its own best score */
function showDifficulty() {
  for (const b of document.querySelectorAll('#diffRow button')) { const on = b.dataset.d === DIFF.id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }
  $('diffAbout').textContent = TUNE_DIFFICULTY[DIFF.id].about; $('pauseD').textContent = `Difficulty: ${DIFF.name}`;
}
$('diffRow').addEventListener('click', e => { const b = e.target.closest('button[data-d]'); if (b) DIFF.set(b.dataset.d); });
NUT.on('difficulty', () => { showDifficulty(); SAVE.loadBest(); showBest(); showSaved(); });
showDifficulty();
/* a checkpoint kept from an earlier visit (engine/save.js): the start card offers it first, and Start becomes the outlined button */
function showSaved() { const has = !!SAVE.stored(); $('cpStartB').hidden = !has; $('playB').classList.toggle('alt', has); }
showSaved();
function showBest() { $('bestL').textContent = best ? (LEVEL.text && LEVEL.text.bestLine ? LEVEL.text.bestLine(best) : `Best score on ${DIFF.name}: ${best.toLocaleString()}. ${TXT.bestHint}`) : TXT.bestHint; }

let last = performance.now();
function startGame(fromCp) {
  const cp = fromCp ? SAVE.cp : null; if (!fromCp) SAVE.clear();
  ['startS', 'endS', 'pauseS'].forEach(i => $(i).hidden = true); $('hud').hidden = false;
  state = 'play'; firing = false; using = false;
  time = cp ? cp.time : 0; score = cp ? cp.score : 0; kills = cp ? cp.kills : 0;
  resetPlayer(); resetWeapons(cp); KIT.reset(cp && cp.kit); if (cp) P.hp = cp.hp;
  setObjective(''); bossBar(null);
  NUT.emit('reset', cp);
  hook('reset', cp ? cp.level : null, cp);
  if (state === 'play') { setTouch(isTouch); showWeapon(); }
  updHud(); last = performance.now();
}
function endGame(won, why) {
  if (state !== 'play' && state !== 'cut') return;
  if (cut) { cut = null; $('cut').hidden = true; }
  state = 'end'; firing = false; using = false; ARMS.setAim(false);
  if (document.pointerLockElement) document.exitPointerLock?.();
  const r = hook('endText', won, why) || { title: won ? 'Victory!' : 'Defeated', text: '' }; // may add the mission's bonus to the score
  const newBest = score > best; best = Math.max(best, score); SAVE.saveBest();
  if (won) SAVE.forget(); // the mission is done, so its kept checkpoint goes
  $('endT').textContent = r.title;
  $('endP').textContent = (r.text ? r.text + ' ' : '') + (r.noScore ? '' : `Score ${score.toLocaleString()}.` + (newBest && score > 0 ? ' New best!' : best ? ` Best ${best.toLocaleString()}.` : ''));
  $('cpB').hidden = won || !SAVE.cp;
  $('endS').hidden = false; $('hud').hidden = true; $('touch').hidden = true;
  if (!r.quiet) (won ? sfx.win : sfx.lose)();
  NUT.emit('end', won, why); hook('onEnd', won, why);
}
function pause() {
  if (state !== 'play') return;
  state = 'pause'; firing = false; using = false; $('pauseS').hidden = false; $('touch').hidden = true;
  if (HUDC.obj && $('objT').textContent) $('pauseP').textContent = 'Objective: ' + $('objT').textContent.replace(/\.$/, '') + '.';
  if (document.pointerLockElement) document.exitPointerLock?.();
  NUT.emit('pause'); hook('onPause');
}
function resume() {
  if (state !== 'pause') return;
  state = 'play'; $('pauseS').hidden = true; setTouch(isTouch); lockTried = false; if (!isTouch) tryLock(); last = performance.now();
  NUT.emit('resume'); hook('onResume');
}
const go = cp => { initAudio(); startGame(cp); lockTried = false; if (state === 'play') tryLock(); };
$('playB').addEventListener('click', () => go(false));
$('againB').addEventListener('click', () => go(false));
$('cpB').addEventListener('click', () => go(true));
$('cpStartB').addEventListener('click', () => { if (SAVE.resume()) go(true); else { showSaved(); go(false); } });
$('resumeB').addEventListener('click', () => { initAudio(); resume(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

/* the way back to the game menu (index.html): a button on each screen, and messages to the menu when it holds this page in a frame */
(() => {
  const inFrame = window.parent !== window;
  const say = msg => { if (inFrame) window.parent.postMessage(Object.assign({ nut: 1 }, msg), '*'); };
  const toMenu = () => { try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) {} if (inFrame) say({ type: 'menu' }); else location.href = 'index.html'; };
  for (const id of ['startS', 'pauseS', 'endS']) {
    const card = document.querySelector('#' + id + ' .card'); if (!card) continue;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'nutMenu';
    b.textContent = id === 'startS' ? 'Back to level select' : 'Level select';
    b.addEventListener('click', e => { e.stopPropagation(); toMenu(); });
    card.appendChild(b);
  }
  NUT.on('end', () => say({ type: 'end', title: $('endT').textContent.trim() }));
  NUT.on('reset', () => say({ type: 'again' }));
  NUT.on('booted', () => say({ type: 'ready' }));
})();
