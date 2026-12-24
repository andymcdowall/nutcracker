/* engine/load.js: loads the shared engine and one mission, in order.
   A mission page has one line:  <script src="engine/load.js" data-level="parlor"></script>
   data-engine="solids" adds optional engine modules; data-shared="parlor-room" adds scenery that several missions share (from levels/shared/);
   data-extra="a.js b.js" adds more of that mission's own files (from levels/<name>/) before its level.js.
   To add an engine module, add it to ENGINE below: every mission picks it up. */
(() => {
  const me = document.currentScript, lvl = me.dataset.level, words = a => (me.dataset[a] || '').split(/\s+/).filter(Boolean), extra = words('extra'), opt = words('engine'), shared = words('shared');
  const THREE_URL = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  const TUNING = ['render', 'player', 'controls', 'weapons', 'difficulty', 'roles', 'foes', 'stealth'].map(n => 'tuning/' + n + '.js');
  const ENGINE = ['core', 'difficulty', 'render', 'materials', 'look', 'audio', 'hud', 'input', 'collide', 'fx', 'player', 'viewmodels', 'arms', 'weapons', 'kit', 'foes', 'stealth', 'bodies', 'king', 'cutscene', 'save', 'screens']
    .map(n => 'engine/' + n + '.js');
  const files = [window.NUT_THREE_URL || THREE_URL, ...TUNING, `levels/${lvl}/data.js`, ...ENGINE,
    ...opt.map(n => `engine/${n}.js`), ...shared.map(n => `levels/shared/${n}.js`), ...extra.map(f => `levels/${lvl}/${f}`), `levels/${lvl}/level.js`, 'engine/music-hook.js', 'music.js', 'engine/loop.js'];
  for (const f of files) {
    const s = document.createElement('script'); s.src = f; s.async = false;
    s.onerror = () => { const e = document.getElementById('err'); if (e) { e.hidden = false; e.textContent = 'A game file did not load (' + f + '). Check your connection and reload.'; } };
    document.head.appendChild(s);
  }
})();
