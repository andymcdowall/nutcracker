/* Joins a level page to the game menu. build.py adds this to each level copy. */
(() => {
  const inFrame = window.parent !== window;
  const say = msg => { if (inFrame) window.parent.postMessage(Object.assign({ nut: 1 }, msg), '*'); };
  const toMenu = () => {
    try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) {}
    if (inFrame) say({ type: 'menu' }); else location.href = 'index.html';
  };

  const css = document.createElement('style');
  css.textContent = '.nutMenu{display:block;margin:12px auto 0;min-height:44px;padding:8px 22px;border-radius:999px;background:transparent;color:var(--gold,#e8b84a);border:2px solid var(--gold,#e8b84a);font:800 15px Nunito,system-ui,sans-serif;cursor:pointer}.nutMenu:hover{background:#e8b84a22}.nutMenu:focus-visible{outline:3px solid #fff;outline-offset:3px}';
  document.head.appendChild(css);

  for (const id of ['startS', 'pauseS', 'endS']) {
    const card = document.querySelector('#' + id + ' .card');
    if (!card) continue;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'nutMenu';
    b.textContent = id === 'startS' ? 'Back to level select' : 'Level select';
    b.addEventListener('click', e => { e.stopPropagation(); toMenu(); });
    const btns = card.querySelectorAll('button');
    const last = btns[btns.length - 1];
    if (last) last.after(b); else card.appendChild(b);
  }

  const endS = document.getElementById('endS'), endT = document.getElementById('endT');
  if (endS) {
    let shown = !endS.hidden;
    new MutationObserver(() => {
      if (!endS.hidden && !shown) say({ type: 'end', title: endT ? endT.textContent.trim() : '' });
      if (endS.hidden && shown) say({ type: 'again' });
      shown = !endS.hidden;
    }).observe(endS, { attributes: true, attributeFilter: ['hidden'] });
  }
  say({ type: 'ready' });
})();
