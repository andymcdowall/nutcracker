/* engine/devpage.js: the Developer page on the title menu (index.html). Two tabs:
   Music: every piece in the live music.js (NUTM.SCORES), its faithful and its looping version, played by the menu's own music engine.
   Enemies: a compendium of every enemy in every mission, bosses included, with a turning 3D model and its stats.
   There is no shared enemy list in the engine: each mission keeps its own enemy table (TYPES) and model builders in its level.js.
   So the compendium opens each mission page in a hidden frame, reads the table and builds the models with that mission's own code,
   photographs each model from 16 angles, and closes the frame. Numbers (health, damage, speed, size, score, drop chances) are read
   from the mission's own data, so they follow any retuning; the words about how each enemy fights are written here (ROSTER below).
   index.html only loads this file; it adds its own button, page and styles. The button shows only at /developer or #developer. */
(() => {
  if (!document.getElementById('titleV')) return;
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* ---------- styles ---------- */
  const css = document.createElement('style');
  css.textContent = `
#devB{min-height:44px;padding:8px 22px;border-radius:999px;background:transparent;color:#d9b98f;border:2px dashed #d9b98f88;font:800 15px Nunito,sans-serif}
#devB:hover{color:var(--gold);border-color:var(--gold)}
#devV{max-width:1100px;margin:0 auto;padding-top:24px}
#devV header{display:flex;flex-wrap:wrap;gap:12px;align-items:end;justify-content:space-between;margin-bottom:14px}
#devV h2{font-size:clamp(30px,5vw,46px)}
#devV header p{margin:4px 0 0;color:#f3dcc0}
.devTabs{display:flex;gap:8px;margin:0 0 16px;flex-wrap:wrap}
.devTabs button{min-height:44px;padding:8px 22px;border-radius:999px;background:transparent;color:var(--gold);border:2px solid var(--gold)}
.devTabs button[aria-selected=true]{background:var(--gold);color:#2a0510}
.devPane[hidden]{display:none}
.devCtl{display:flex;flex-wrap:wrap;gap:12px 18px;align-items:center;margin-bottom:14px;color:#f3dcc0;font-size:15px}
.devCtl label{display:flex;gap:10px;align-items:center;font-weight:800}
.devCtl input[type=range]{width:min(220px,50vw);accent-color:var(--gold);height:44px}
.devNote{font-size:14px;color:#d9b98f;margin:14px 0 0}
#devMusic ol{list-style:none;margin:0;padding:0;display:grid;gap:10px}
#devMusic li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 14px;align-items:center;padding:12px 14px;border-radius:14px;background:linear-gradient(180deg,#3a0816,#22050e);border:2px solid #8a6a3a}
#devMusic li.on{border-color:var(--gold);box-shadow:0 0 0 3px #e8b84a44}
#devMusic .t{font-weight:800;font-size:17px;color:var(--ink)}
#devMusic .w{font-size:14px;color:#f3dcc0}
#devMusic .k{font-size:12px;color:#c9a97f;font-family:ui-monospace,Menlo,monospace}
#devMusic .btns{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}
#devMusic .btns button{min-height:44px;min-width:104px;padding:6px 14px;border-radius:999px;background:transparent;color:var(--gold);border:2px solid var(--gold);font-size:14px;white-space:nowrap}
#devMusic .btns button.on{background:var(--gold);color:#2a0510}
#devMusic .btns button small{font-weight:600;opacity:.8;margin-left:4px}
#devMusic .bar{grid-column:1/-1;height:4px;border-radius:2px;background:#0006;overflow:hidden;display:none}
#devMusic li.on .bar{display:block}
#devMusic .bar i{display:block;height:100%;width:0;background:var(--gold)}
#devMusic .same{font-size:12px;color:#c9a97f}
@media (max-width:560px){.devFilter{flex-wrap:nowrap;overflow-x:auto;padding-bottom:6px;scrollbar-width:thin}.devFilter button{flex:none}#devMusic li{grid-template-columns:minmax(0,1fr)}#devMusic .btns{justify-content:flex-start}}
.devFilter{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}
.devFilter button{min-height:40px;padding:6px 14px;border-radius:999px;background:transparent;color:#f3dcc0;border:2px solid #8a6a3a;font-size:14px}
.devFilter button[aria-pressed=true]{background:var(--gold);color:#2a0510;border-color:var(--gold)}
#devProg{font-size:14px;color:#f3dcc0;margin:0 0 12px;min-height:1.5em}
#devProg .pb{display:block;height:5px;border-radius:3px;background:#0006;margin-top:6px;overflow:hidden;max-width:420px}
#devProg .pb i{display:block;height:100%;background:var(--gold);width:0;transition:width .3s}
#devGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,168px),1fr));gap:12px;list-style:none;margin:0;padding:0}
.foe{display:flex;flex-direction:column;width:100%;height:100%;text-align:left;padding:0;border-radius:14px;overflow:hidden;background:linear-gradient(180deg,#3a0816,#1c040b);border:2px solid #8a6a3a;transition:transform .15s}
.foe:hover,.foe:focus-visible{transform:translateY(-3px);border-color:var(--gold)}
.foe.boss{border-color:var(--gold);box-shadow:0 0 0 3px var(--deep)}
.foe .pic{display:block;width:100%;aspect-ratio:1;background:radial-gradient(ellipse at 50% 65%,#5a1a3a,#12040c 72%)}
.foe .pic i,#devFoe .devBig i{display:block;width:100%;height:100%;background-repeat:no-repeat}
.foe .pic.wait{position:relative}
.foe .pic.wait::after{content:'';position:absolute;inset:38%;border-radius:50%;border:3px solid #e8b84a55;border-top-color:var(--gold);animation:devSpin 1s linear infinite}
@keyframes devSpin{to{transform:rotate(360deg)}}
.foe .body{padding:8px 12px 12px;display:flex;flex-direction:column;gap:2px;flex:1}
.foe .nm{font-family:"Cinzel Decorative",Georgia,serif;color:var(--gold);font-size:16px;line-height:1.1;text-shadow:0 2px 0 #000}
.foe .ms{font-size:12px;color:#f3dcc0}
.foe .hp{font-size:13px;color:var(--ink);margin-top:auto;padding-top:4px}
.foe .cat{font-size:12px;color:#f3dcc0;display:flex;align-items:center;gap:6px;margin-top:3px}.foe .cat i{width:11px;height:11px;border-radius:50%;border:1px solid rgba(255,255,255,.5);flex:none}
.badge{display:inline-block;text-shadow:none;line-height:1.5;font:800 11px Nunito,sans-serif;padding:1px 8px;border-radius:999px;background:var(--gold);color:#2a0510;vertical-align:2px;margin-left:4px}
.badge.lead{background:#c9a0d8}.badge.obj{background:#9fc4ff}
#devFoe{position:fixed;inset:0;z-index:30;display:grid;place-items:center;padding:max(12px,env(safe-area-inset-top)) 12px max(12px,env(safe-area-inset-bottom));background:#05081add}
#devFoe[hidden]{display:none}
#devFoe .box{width:min(980px,100%);max-height:100%;overflow:auto;border-radius:18px;background:linear-gradient(180deg,#3a0816,#160309);border:3px solid var(--gold);box-shadow:0 0 0 5px var(--deep),0 20px 60px #000c;padding:16px;display:grid;grid-template-columns:minmax(0,320px) minmax(0,1fr);gap:18px;position:relative}
#devFoe .devBig{width:100%;aspect-ratio:1;border-radius:14px;overflow:hidden;background:radial-gradient(ellipse at 50% 65%,#5a1a3a,#12040c 72%)}
#devFoe h3{font-size:clamp(22px,3.4vw,30px);margin:0 44px 6px 0}
#devFoe .vers{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 10px}
#devFoe .vers button{min-height:40px;padding:4px 12px;border-radius:999px;background:transparent;color:#f3dcc0;border:2px solid #8a6a3a;font-size:13px}
#devFoe .vers button[aria-pressed=true]{background:var(--gold);color:#2a0510;border-color:var(--gold)}
#devFoe .how{color:var(--ink);margin:0 0 10px}
#devFoe table{width:100%;border-collapse:collapse;font-size:15px}
#devFoe th{text-align:left;color:var(--gold);font-weight:800;padding:6px 12px 6px 0;vertical-align:top;white-space:nowrap;width:1%}
#devFoe td{padding:6px 0;color:var(--ink);border-bottom:1px solid #ffffff14}
#devFoe td small{color:#d9b98f}
#devFoe .x{position:absolute;top:10px;right:10px;width:44px;height:44px;border-radius:50%;background:transparent;color:var(--gold);border:2px solid var(--gold);font-size:20px;line-height:1}
#devFoe .src{font-size:12px;color:#c9a97f;margin-top:10px}
@media (max-width:720px){#devFoe .box{grid-template-columns:minmax(0,1fr)}#devFoe .devBig{max-width:260px;margin:0 auto}}
#devFrames{position:fixed;left:-12000px;top:0;width:480px;height:320px;border:0;visibility:hidden;pointer-events:none}
@media (prefers-reduced-motion:reduce){.foe{transition:none}.foe .pic.wait::after{animation:none}}
`;
  document.head.appendChild(css);

  /* ---------- the page ---------- */
  const view = document.createElement('section');
  view.className = 'view'; view.id = 'devV'; view.hidden = true;
  view.innerHTML = `<div id="devV-in">
  <header><div><h2>Developer</h2><p>Tools for checking the game: its music and every enemy.</p></div><button class="ghost" id="devBack" type="button">Back to title</button></header>
  <div class="devTabs" role="tablist" aria-label="Developer tools">
    <button type="button" role="tab" id="devTabMusic" aria-controls="devMusic" aria-selected="true">Music</button>
    <button type="button" role="tab" id="devTabFoes" aria-controls="devFoes" aria-selected="false">Enemy compendium</button>
  </div>
  <div class="devPane" id="devMusic" role="tabpanel" aria-labelledby="devTabMusic">
    <div class="devCtl"><label for="devVol">Volume <input id="devVol" type="range" min="0" max="100"></label><button class="ghost" id="devStop" type="button">Stop</button><span id="devNow" aria-live="polite"></span></div>
    <ol></ol>
    <p class="devNote">Played live from music.js, exactly as the game plays it. The game uses the loop version of a piece when it has one; the faithful version is the score as written. Where both are the same notes for now, the row says so.</p>
  </div>
  <div class="devPane" id="devFoes" role="tabpanel" aria-labelledby="devTabFoes" hidden>
    <div class="devFilter" role="group" aria-label="Show enemies from"></div>
    <div id="devProg" aria-live="polite"></div>
    <ul id="devGrid"></ul>
    <p class="devNote">Every number here is read from the missions' own enemy tables each time this page opens, and the models are built by each mission's own code. Health counts in musket hits; speeds compare with your walk and run.</p>
  </div></div>`;
  document.querySelector('main').appendChild(view);
  const modal = document.createElement('div');
  modal.id = 'devFoe'; modal.hidden = true; modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true'); modal.setAttribute('aria-labelledby', 'devFoeName');
  modal.innerHTML = '<div class="box"><div><div class="devBig"><i></i></div></div><div><h3 id="devFoeName"></h3><div class="vers" role="group" aria-label="Mission"></div><p class="how"></p><table></table><p class="src"></p></div><button class="x" type="button" aria-label="Close">&#10005;</button></div>';
  document.body.appendChild(modal);

  /* The Developer button shows only at /developer (developer/index.html loads this same menu there), or with #developer
     on the address where a path can't be typed, as on the claude.ai artifact. Everything else works the same either way. */
  const row = document.querySelector('#titleV .row');
  const btn = document.createElement('button');
  btn.id = 'devB'; btn.type = 'button'; btn.textContent = 'Developer';
  const isDev = () => /\/developer(\/(index\.html)?)?$/.test(location.pathname) || location.hash === '#developer';
  const showBtn = () => { if (isDev()) { if (row && !btn.isConnected) row.appendChild(btn); } else btn.remove(); };
  showBtn(); addEventListener('hashchange', showBtn);

  let open = false, tab = 'music';
  function openDev() {
    open = true; $('titleV').hidden = true; $('selectV').hidden = true; view.hidden = false;
    scrollTo(0, 0); setTab(tab); $(tab === 'music' ? 'devTabMusic' : 'devTabFoes').focus({ preventScroll: true });
  }
  function closeDev() {
    open = false; closeFoe(); music.stop(); view.hidden = true; $('titleV').hidden = false; btn.focus({ preventScroll: true });
  }
  function setTab(t) {
    tab = t;
    $('devTabMusic').setAttribute('aria-selected', t === 'music'); $('devTabFoes').setAttribute('aria-selected', t === 'foes');
    $('devMusic').hidden = t !== 'music'; $('devFoes').hidden = t !== 'foes';
    if (t === 'music') music.draw(); else foes.start();
  }
  btn.addEventListener('click', openDev);
  $('devBack').addEventListener('click', closeDev);
  $('devTabMusic').addEventListener('click', () => setTab('music'));
  $('devTabFoes').addEventListener('click', () => setTab('foes'));
  view.querySelector('.devTabs').addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const t = tab === 'music' ? 'foes' : 'music'; setTab(t); $(t === 'music' ? 'devTabMusic' : 'devTabFoes').focus(); e.preventDefault();
  });
  addEventListener('keydown', e => {
    if (!open || e.key !== 'Escape') return;
    if (!modal.hidden) closeFoe(); else closeDev();
    e.preventDefault(); e.stopPropagation();
  }, true);

  /* ---------- music ---------- */
  /* names, and where each piece plays in the game; a piece not listed here still shows, under its key */
  const PIECE_INFO = {
    overture: ['Miniature Overture', 'Title menu'], march: ['March', 'Mission 5: The Great Battle'],
    sugarplum: ['Dance of the Sugar Plum Fairy', 'Mission 2: Inside the Walls'], chinese: ['Chinese Dance', 'Mission 3: Inside the Clock'],
    flowers: ['Waltz of the Flowers', 'Mission 4: The Christmas Party'], trepak: ['Trepak', "Mission 6: Clara's Ride"],
    snowflakes: ['Waltz of the Snowflakes', 'Mission 7: Behind Rat Lines'], arabian: ['Arabian Dance', 'Mission 8: Last Stand in the Snow Forest'],
    pine: ['The Pine Forest', 'Not used by any mission now'], battlescene: ['The Battle', 'Mission 9: the Rat King fight'],
    pasdedeux: ['Pas de deux', 'Mission 9: the angels and the ending'], broken: ["The broken nutcracker's lullaby", 'Every death screen'],
    reedflutes: ['Dance of the Reed Flutes', 'Mission 1: Midnight Parlor']
  };
  const music = (() => {
    const list = $('devMusic').querySelector('ol'), volEl = $('devVol');
    let cur = null, t0 = 0, timer = 0;
    const HAS = () => typeof NUTM !== 'undefined'; // music.js's NUTM is a global const, not a window property
    const S = () => (HAS() && NUTM.SCORES) || {};
    const lenOf = p => p && p.voices && p.voices[0] ? p.voices[0].n.reduce((a, b) => a + b[1], 0) * 60 / p.bpm : 0;
    const fmt = s => Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0');
    function pieces() {
      const s = S(), base = Object.keys(s).filter(k => !/_loop$/.test(k));
      for (const k of Object.keys(s)) if (/_loop$/.test(k) && !s[k.slice(0, -5)]) base.push(k);
      const order = Object.keys(PIECE_INFO);
      base.sort((a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99));
      return base;
    }
    function draw() {
      const s = S();
      volEl.value = Math.round((HAS() ? NUTM.vol : .6) * 100);
      if (!HAS()) { list.innerHTML = '<li>The music did not load.</li>'; return; }
      list.innerHTML = pieces().map(k => {
        const info = PIECE_INFO[k] || [k, 'Not used by any mission yet'], lk = k + '_loop', hasLoop = !!s[lk] && !/_loop$/.test(k), same = hasLoop && s[lk] === s[k];
        const b = (key, label) => `<button type="button" data-k="${esc(key)}" aria-label="Play ${esc(info[0])}, ${label.toLowerCase()} version">&#9654; ${label}<small>${fmt(lenOf(s[key]))}</small></button>`;
        return `<li data-p="${esc(k)}"><div><div class="t">${esc(info[0])}</div><div class="w">${esc(info[1])}</div>
          <div class="k">${esc(k)}${hasLoop ? ' · ' + esc(lk) : ''}${same ? ' <span class="same">(loop is the same notes as the faithful version for now)</span>' : ''}</div></div>
          <div class="btns">${hasLoop ? b(lk, 'Loop') : ''}${b(k, hasLoop ? 'Faithful' : 'Play')}</div><div class="bar"><i></i></div></li>`;
      }).join('');
      mark();
    }
    function mark() {
      list.querySelectorAll('button[data-k]').forEach(b => { const on = b.dataset.k === cur; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.innerHTML = b.innerHTML.replace(/^(&#9654;|▶|&#10074;&#10074;|❚❚)/, on ? '&#10074;&#10074;' : '&#9654;'); });
      list.querySelectorAll('li[data-p]').forEach(li => li.classList.toggle('on', !!cur && (cur === li.dataset.p || cur === li.dataset.p + '_loop')));
      const li = cur && list.querySelector(`li[data-p="${cur.replace(/_loop$/, '')}"] .t`);
      $('devNow').textContent = cur ? 'Playing: ' + (li ? li.textContent : cur) + (/_loop$/.test(cur) ? ' (loop)' : '') : '';
    }
    function play(k) {
      try { if (!window.ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = .55; master.connect(ac.destination); setInterval(() => NUTM.tick(), 120); } if (ac.resume) ac.resume(); } catch (e) { return; }
      if (!NUTM.on) { NUTM.toggle(); const mb = $('musB'); if (mb) mb.textContent = 'Music on'; }
      const pref = NUTM.preferLoop; NUTM.preferLoop = false; NUTM.setPiece(k); NUTM.preferLoop = pref; // the exact key, faithful or loop
      state = 'play'; cur = k; t0 = ac.currentTime + .1; mark();
      if (!timer) timer = setInterval(progress, 100);
    }
    function progress() {
      if (!cur || !window.ac) return;
      const L = lenOf(S()[cur]), bar = list.querySelector(`li[data-p="${cur.replace(/_loop$/, '')}"] .bar i`);
      if (bar && L) bar.style.width = (((ac.currentTime - t0) % L + L) % L / L * 100) + '%';
    }
    function stop() {
      if (!cur) return;
      cur = null; clearInterval(timer); timer = 0; mark();
      if (HAS()) { NUTM.preferLoop = true; NUTM.use('overture'); } // back to the menu music
      state = open ? 'off' : 'play';
    }
    list.addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (!b) return; if (cur === b.dataset.k) { stop(); state = 'off'; } else play(b.dataset.k); });
    $('devStop').addEventListener('click', () => { stop(); state = 'off'; });
    volEl.addEventListener('input', () => { if (HAS()) NUTM.vol = volEl.value / 100; });
    return { draw, stop: () => { stop(); state = 'play'; } };
  })();

  /* ---------- enemies ---------- */
  const MISSIONS = [
    ['parlor', 'Midnight Parlor'], ['walls', 'Inside the Walls'], ['clock', 'Inside the Clock'], ['party', 'The Christmas Party'],
    ['battle', 'The Great Battle'], ['clara', "Clara's Ride"], ['guerrilla', 'Behind Rat Lines'], ['stand', 'Last Stand in the Snow Forest'], ['finale', 'The Rat King Returns']
  ].map(([id, name], i) => ({ id, name, n: i + 1, file: id + '.html' }));

  /* ROSTER: for each mission, the enemies it has. Each function runs INSIDE that mission's page (so TYPES, LEVEL and the builders
     are that mission's own) and returns entries: { key, name, role ('boss' | 'lead' | 'obj'), obj (a THREE object to photograph),
     hp, dmg (bite or contact damage), spd, s (size), pts, range, how, drop (only where it differs from the mission's usual drops) }.
     h is a small helper: h.num(fn, regex, fallback) reads a number out of a mission function's source (projectile damage). */
  const ROSTER = {
    parlor(h) {
      const T = LEVEL.types, nut = h.num(window.throwAt, /dmg:\s*big\s*\?\s*\d+\s*:\s*(\d+)/, 7), chz = h.num(window.throwAt, /dmg:\s*big\s*\?\s*(\d+)/, 12);
      const e = (key, name, how, range, extra) => Object.assign({ key, name, obj: buildMouse(key).g, hp: T[key].hp, dmg: T[key].dmg, spd: T[key].spd, s: T[key].s, pts: T[key].pts, how, range }, extra || {});
      return [
        h.shared('mouse', 'Runs straight at you and bites.'),
        e('scout', 'Scout', 'Small, quick and fragile. Comes in packs from the second wave.', 'Close: sword reach'),
        h.shared('gunner', 'Hangs back in its shako and shoots its carbine whenever it can see you. It never closes in to bite.'),
        h.shared('captain', 'A musket mouse with a yellow fringe on its shako. One leads the fourth wave. It takes three hits and fires its carbine in bursts of three.'),
        h.shared('rat', 'A big, slow brawler that hits hard up close.'),
        e('king', 'The Mouse King', `One crowned head on a long neck, a flowing cape and a wavy flamberge sword: the Rat King's twin, with six heads fewer. Throws three cheese wedges at once (${chz} damage each), cuts and bites hard up close, and calls up a scout and two mice every 9 seconds. When he falls, his whole army flees.`, 'Close bite, and cheese up to 50 m', { role: 'boss', drop: 'Nothing: beating him ends the mission.' })
      ];
    },
    walls(h) {
      const nut = h.num(window.throwAt, /dmg:\s*big\s*\?\s*\d+\s*:\s*(\d+)/, 7), lump = h.num(window.throwAt, /dmg:\s*big\s*\?\s*(\d+)/, 12), bul = h.num(window.ratShot, /dmg:\s*(\d+)/, 7);
      const e = (key, name, how, range, extra) => Object.assign({ key, name, obj: buildMouse(key).g, hp: TYPES[key].hp, dmg: TYPES[key].dmg, spd: TYPES[key].spd, s: TYPES[key].s, pts: TYPES[key].pts, how, range }, extra || {});
      return [
        h.shared('mouse', 'Some sleep in the warren and stay asleep if you keep your shots away from them. Awake, they run at you and bite.'),
        e('scout', 'Scout', 'Small and quick, darting through the tunnels.', 'Close: sword reach'),
        h.shared('gunner', 'Keeps its distance and shoots its carbine when it can see you.'),
        h.shared('captain', 'A musket mouse with a yellow fringe on its shako. Two guard the sugar cache. It takes three hits and fires its carbine in bursts of three.'),
        h.shared('rat', 'Big and slow, and hits hard up close. In the tight tunnels it is hard to get around.'),
        e('warden', 'The Sugar Warden', `Guards the sugar cache in a thimble helmet with a sugar-tongs blade. Fans out five sugar lumps (${lump} damage each) from range, winds up and charges, and bites hard.`, 'Close bite and charge, lumps up to 48 m', { role: 'boss', drop: 'Always drops a sugar plum.' })
      ];
    },
    clock(h) {
      const nut = h.num(window.throwAt, /dmg:\s*big\s*\?\s*\d+\s*:\s*(\d+)/, 7), bul = h.num(window.ratShot, /dmg:\s*(\d+)/, 7);
      const mk = k => TYPES[k].fixed ? buildFixed(k).g : buildMouse(k).g;
      const e = (key, name, how, range, extra) => Object.assign({ key, name, obj: mk(key), hp: TYPES[key].hp, dmg: TYPES[key].dmg, spd: TYPES[key].spd, s: TYPES[key].s, pts: TYPES[key].pts, how, range }, extra || {});
      return [
        h.shared('mouse', "Runs at you and bites. It can't climb, so if you're up on a ledge it waits below."),
        e('scout', 'Scout', 'Small and quick. The Tinker Rat calls these through his hatch.', 'Close: sword reach'),
        h.shared('gunner', 'Shoots its carbine from the ledges and gears whenever it can see you.'),
        h.shared('captain', 'A musket mouse with a yellow fringe on its shako. One at the top of the trunk and one guarding the hatch; plain musket mice hold the high ledges. It takes three hits and fires its carbine in bursts of three.'),
        h.shared('rat', "Big and slow, and hits hard up close. It can't climb, so a ledge keeps you out of its reach."),
        e('roller', 'Roller mouse', 'Pauses, curls into a ball and rolls straight at you, knocking you off your feet. Step aside and shoot it while it pauses.', 'Contact while rolling'),
        e('windup', 'Wind-up mouse', `A clockwork mouse that runs at you and goes off like a firecracker (${TYPES.windup.boom} damage). It goes off wherever it dies, so shoot it early.`, 'Blast around it', { dmg: 'blast ' + TYPES.windup.boom }),
        e('bench', 'Wind-up bench', 'A workbench that keeps winding out wind-up mice until you break it.', 'None', { role: 'obj', spd: 0 }),
        e('lash', 'Barricade lashing', "Rope lashings that hold the mice's barricade together. Cut them all to get through.", 'None', { role: 'obj', spd: 0 }),
        e('tinker', 'The Tinker Rat', "Rolls spinning cogs across the floor (jump them or step aside), throws three nuts when you are above him, winds up and charges, and bites with a shove. At half health he's wound up: faster, with more cogs. He calls wind-up mice through the hatch, and the pendulum stuns him.", 'Close bite and charge, cogs and nuts up to 48 m', { role: 'boss', drop: 'No present or plum: beating him opens the hatch.' })
      ];
    },
    party(h) {
      const nut = h.num(window.throwAt, /dmg:\s*big\s*\?\s*\d+\s*:\s*(\d+)/, 7), bul = h.num(window.ratShot, /dmg:\s*e\.type === 'major'\s*\?\s*\d+\s*:\s*(\d+)/, 7), mbul = h.num(window.ratShot, /dmg:\s*e\.type === 'major'\s*\?\s*(\d+)/, 8);
      const e = (key, name, how, range, extra) => Object.assign({ key, name, obj: buildMouse(key).g, hp: TYPES[key].hp, dmg: TYPES[key].dmg, spd: TYPES[key].spd, s: TYPES[key].s, pts: TYPES[key].pts, how, range }, extra || {});
      return [
        h.shared('mouse', "Runs at you and bites. It can't climb, so if you're up on a ledge it waits below. The dancers' shoes squash it too."),
        e('scout', 'Scout', 'Small and quick across the dance floor.', 'Close: sword reach'),
        h.shared('gunner', 'Shoots its carbine from a distance.'),
        h.shared('captain', 'A musket mouse with a yellow fringe on its shako. One by the fireplace and one by the tree. It takes three hits and fires its carbine in bursts of three.'),
        h.shared('rat', "Big and slow, and hits hard up close. It can't climb, so a ledge keeps you out of its reach."),
        h.shared('sapper', 'Ignores you and runs for the Christmas tree to gnaw it. Stop every miner before the tree comes down.', { range: 'Goes for the tree', dmg: 'never bites; gnaws the tree' }),
        e('major', 'The Rat Major', `Bearskin hat and a big blunderbuss: after a short aim it fires three bullets (${mbul} damage each), winds up and charges, and bites with a shove. Rat traps and the dancers' shoes stun him.`, 'Close bite and charge, blunderbuss up to 48 m', { role: 'boss', drop: 'Nothing: beating him wins the party.' })
      ];
    },
    battle(h) {
      const arrow = h.num(window.updateArrows || null, /hurtPlayer\((\d+),\s*'arrow'/, 4);
      const e = (key, name, how, range, extra) => { const T = TYPES[key]; return Object.assign({ key, name, obj: buildRat(key).g, hp: T.hp, dmg: T.dmg, spd: T.sp, s: T.s, pts: T.pts, how, range, ally: T.adm }, extra || {}); };
      king.g.parent && king.g.parent.remove(king.g);
            return [
        h.shared('rat', 'Charges with the horde and fights your toy soldiers as readily as you.', { spd: TYPES.rat.sp, ally: TYPES.rat.adm }),
        h.shared('gunner', 'Shoots at you or your soldiers, and bites up close.', { spd: TYPES.gunner.sp, ally: TYPES.gunner.adm }),
        h.shared('captain', 'A musket mouse with a yellow fringe on its shako. Two guard the rat cannon. It takes three hits and fires in bursts of three.', { spd: TYPES.captain.sp, ally: TYPES.captain.adm }),
        h.shared('brute', 'Big and slow. Hits hard and shoves you back, and mauls your toy soldiers.', { spd: TYPES.brute.sp, ally: TYPES.brute.adm, drop: 'A present half the time.' }),
        e('cav', 'Cavalry', 'A rat rider on a mouse with a lance, the fastest thing on the field. Its lance charge throws you back.', 'Close: lance charge'),
        h.shared('sapper', `Carries a lit cherry bomb on its back and throws it at you, your soldiers or the fort wall from ${CHERRY.near} to ${CHERRY.far} m; a red ring shows where it will land. It lights a new one a few seconds later. Drop it while it still carries one and the bomb goes off where it falls.`, { spd: TYPES.sapper.sp, dmg: `cherry bomb ${TYPES.sapper.bomb.dmg}, ${TYPES.sapper.bomb.radius} m across the middle`, range: `Ranged: throws from ${CHERRY.near} to ${CHERRY.far} m` }),
        e('archer', 'Rat archer', `Perches on the book stacks and shoots arrows (${arrow} damage). It never moves. It has the musket mouse's numbers, but its own bow.`, 'Ranged: from the book stacks', { spd: 0, dmg: 'arrows ' + arrow }),
        e('siege', 'Siege rat', 'Pushes the battering ram at the fort gate in the counterattack. Bring it down before the gate breaks.', 'Close: bite; goes for the gate', { role: 'lead', drop: 'Nothing, but its ram stops.' }),
        { key: 'king', name: 'The Rat King', role: 'boss', obj: king.g, hp: king.max, hpNote: 'one bar in six pieces: a head falls as each empties', dmg: 'sweep 20, charge 22, bombs 12', spd: 'walks, leaps and charges', pts: 5000,
          how: "Seven heads on long necks that look about, watch you and snap on their own. His health bar is cut into six pieces: as each empties one of the outer heads falls off (the one you shot at most), and when the sixth empties he falls with only the crowned head left. Sweeps his wavy sword in a wide arc, leaps and charges, throws bombs and calls in rats.", range: 'Sword sweep about 7 m, charge, bombs', drop: 'Nothing: beating him wins the battle.' }
      ];
    },
    clara(h) {
      const out = [], nut = h.num(window.update || null, /hurtPlayer\((\d+),\s*'hp',\s*'nut'\)/, 4);
      const sled = kind => { const S = spawnSled(kind, 'side'); return S; };
      const pull = S => { S.g.parent && S.g.parent.remove(S.g); S.g.position.set(0, 0, 0); S.g.rotation.set(0, 0, 0); return S.g; };
      try {
        const r = sled('raider'), m = sled('ram'), w = sled('war');
        out.push({ key: 'raider', name: 'Raider sled', col: ROLE_COL.shooter, obj: pull(r), hp: r.hp, hpNote: 'the sled; its 2 riders have ' + r.riders.map(x => x.hp).join(' and '), dmg: 'bullets ' + GUNNER.shot.dmg + ', cherry bombs', spd: 'keeps pace with the sleigh', pts: 250,
          how: 'A gingerbread sled with a driver and a musket mouse who shoots its carbine at you and Clara, and now and then lobs a cherry bomb. Shoot the driver and the sled wrecks.', range: 'Ranged: shoots from beside the road' });
        out.push({ key: 'ram', name: 'Ram sled', col: ROLE_COL.bomber, obj: pull(m), hp: m.hp, hpNote: 'one rat steers it', dmg: 'firecracker blast', spd: 'rushes the sleigh', pts: 250,
          how: 'One rat steers a candy-striped firecracker charge straight at the sleigh. Shoot it before it reaches Clara.', range: 'Goes for the sleigh' });
        out.push({ key: 'war', name: 'Gingerbread war sled', role: 'boss', obj: pull(w), hp: w.hp, hpNote: 'the sled; ' + w.riders.length + ' riders ride it', dmg: 'cannon, bullets and bombs', spd: 'keeps pace with the sleigh', pts: 2000,
          how: 'Walls, a cannon, a driver, two musket mice and a bomber. Shoot the gunners down first, then break the sled apart before the bridge.', range: 'Ranged: cannon and throws', drop: 'Nothing: wrecking it ends the ride.' });
      } catch (err) { h.note('sleds: ' + err.message); }
      out.push({ key: 'gunner', name: GUNNER.name, col: GUNNER.col, obj: buildShooter(GUNNER).g, hp: GUNNER.hp, dmg: `bullets ${GUNNER.shot.dmg}, and cherry bombs`, spd: 'rides the sleds', s: GUNNER.s, pts: 100, how: 'Rides the raider and war sleds and shoots its carbine at you and Clara, now and then lobbing a cherry bomb.', range: `Ranged: carbine, up to ${GUNNER.shot.range} m` });
      out.push({ key: 'bomber', name: BOMBER.name, col: BOMBER.col, body: 'rat', obj: buildBomber(BOMBER).g, hp: BOMBER.hp, dmg: `cherry bomb ${BOMB.dmg}, ${BOMB.radius} m across the middle`, spd: 'waits beside the road and on the cliff tops', s: BOMBER.s, pts: BOMBER.pts, how: 'Waits beside the road and on the ravine cliff tops and lobs cherry bombs at you and Clara; a red ring shows where each will land. Shoot them down in the air, or bat them back with your sabre. Shoot the bomber and the bomb it carries goes off; shoot its pile and the whole lot goes up.', range: 'Ranged: lobs from up to 62 m' });
      return out;
    },
    guerrilla(h) {
      const e = (key, name, how, range, extra) => { const T = TYPES[key]; return Object.assign({ key, name, obj: buildRat(key, {}).g, hp: T.hp, dmg: T.dmg, spd: `walks ${T.walk}, rushes ${T.rush}`, spdMax: T.rush, s: T.s, pts: T.pts, how, range }, extra || {}); };
      return [
        h.shared('rat', 'Walks its patrol slowly and rushes you once it spots you. A ? over its head means it heard or glimpsed you; ! means it saw you. A bayonet from behind takes it down silently.', { spd: `walks ${TYPES.rat.walk}, rushes ${TYPES.rat.rush}`, spdMax: TYPES.rat.rush }),
        h.shared('rifle', 'Patrols with its carbine and shoots when it sees you, and bites up close. Crouch in the snowy bushes to stay hidden.', { spd: `walks ${TYPES.rifle.walk}, runs ${TYPES.rifle.rush}`, spdMax: TYPES.rifle.rush }),
        h.shared('capgun', 'A musket mouse with a yellow fringe on its shako, at the convoy and the portal. It takes three hits and fires in bursts of three.', { spd: `walks ${TYPES.capgun.walk}, runs ${TYPES.capgun.rush}`, spdMax: TYPES.capgun.rush }),
        e('horn', 'Horn rat', 'Blows its horn to call for help when it is alarmed. Kill it first.', 'Close: bite'),
        h.shared('brute', 'Big, slow and hits hard. Takes a lot of shots, but a bayonet from behind still takes it down silently.', { spd: `walks ${TYPES.brute.walk}, rushes ${TYPES.brute.rush}`, spdMax: TYPES.brute.rush }),
        e('captain', 'Rat captain', "Leads a camp. Too tough for a silent takedown, so you'll have to fight it.", 'Close: bite', { role: 'lead' })
      ];
    },
    stand(h) {
      const e = (key, name, how, extra) => { const T = TYPES[key]; return Object.assign({ key, name, obj: buildRat(key).g, hp: T.hp, dmg: T.dmg, spd: `creeps ${T.creep}, rushes ${T.rush}`, spdMax: T.rush, s: T.s, pts: T.pts, how, range: 'Close: bite' }, extra || {}); };
      return [
        h.shared('rat', 'Creeps through the dark trees with glowing eyes, then rushes the clearing.', { spd: `creeps ${TYPES.rat.creep}, rushes ${TYPES.rat.rush}`, spdMax: TYPES.rat.rush }),
        e('creeper', 'Creeper', 'Pitch black with no glowing eyes, so you only see it in a snow fairy\'s light, by its long shadow. The fastest rat in the forest.'),
        h.shared('snuffer', 'Creeps to the nearest lit torch and snuffs it out, then runs back into the trees. Stand next to a dark torch to light it again.', { range: 'Goes for the torches', dmg: 'never bites; snuffs torches', spd: `creeps ${TYPES.snuffer.creep}, rushes ${TYPES.snuffer.rush}`, spdMax: TYPES.snuffer.rush }),
        h.shared('brute', 'Comes in the second half of the night. Big and slow, but takes a lot of shots and hits hard.', { spd: `creeps ${TYPES.brute.creep}, rushes ${TYPES.brute.rush}`, spdMax: TYPES.brute.rush })
      ];
    },
    finale(h) {
      const nut = h.num(window.throwAt || null, /dmg:\s*big\s*\?\s*\d+\s*:\s*(\d+)/, 7);
      const e = (key, name, how, range, extra) => { const T = TYPES[key]; return Object.assign({ key, name, obj: buildRat(key).g, hp: T.hp, dmg: T.dmg, spd: T.spd, s: T.s, pts: T.pts, how: how + ` Chews the portal for ${T.pdmg} a bite if it gets there.`, range }, extra || {}); };
      const out = [
        h.shared('rat', `Goes for you, and some go for the portal. Chews the portal for ${TYPES.rat.pdmg} a bite if it gets there.`),
        h.shared('runner', `Ignores you and heads straight for the portal to chew it, ${TYPES.runner.pdmg} a bite.`, { range: 'Goes for the portal', dmg: 'never bites; chews the portal' }),
        h.shared('gunner', `Shoots its carbine from a distance. Chews the portal for ${TYPES.gunner.pdmg} a bite if it gets there.`),
        h.shared('captain', 'A musket mouse with a yellow fringe on its shako. Some come once two idols are broken. It takes three hits and fires in bursts of three.'),
        h.shared('brute', `Big and hits hard. Chews the portal for ${TYPES.brute.pdmg} a bite if it gets there. Drops two presents.`, { drop: 'Two presents, and sometimes a sugar plum.' })
      ];
      const id = idols[0];
      if (id) { id.g.parent && id.g.parent.remove(id.g); id.beam.visible = false; out.push({ key: 'idol', name: 'Cursed cheese idol', role: 'obj', obj: id.g, hp: id.max, dmg: 0, spd: 0, pts: 1000, how: "Three of them ward the Rat King with green beams, and they keep raising rats. Smash all three to break his ward.", range: 'None', drop: 'Nothing.' }); }
      try {
        spawnKing(true);
        out.push({ key: 'king', name: 'The Rat King', role: 'boss', obj: king.g, hp: king.hp, hpNote: 'warded until the three idols are broken', dmg: 'swipe 18, orbs 9, shock wave 14', spd: 'walks and teleports', s: king.s, pts: 5000,
          how: 'Raised from his ashes with seven heads, a flowing cape and a green aura. After the ward breaks his health bar is cut into six pieces, and an outer head falls as each empties. Swipes with his wavy sword up close, throws green orbs, sends shock waves along the floor that you can jump, teleports and calls in rats. He grows enraged as he weakens.', range: 'Swipe up close, orbs and waves at range', drop: 'Nothing: beating him wins the game.' });
      } catch (err) { h.note('king: ' + err.message); }
      return out;
    }
  };

  /* EXTRACT runs inside a mission page with that mission's roster. It photographs every model from 16 angles into one strip
     and leaves plain data (no THREE objects) on window.__devOut for the menu to read. */
  function EXTRACT(id, roster, FRAMES, SIZE) {
    const out = { id, foes: [], notes: [] };
    /* the compendium's role groups come from the colour each enemy wears (ROLE_COL in tuning/roles.js), so a merged or
       recoloured enemy lands in the right group by itself. Bosses and leaders are Boss; breakables are Object. */
    const CATS = { grunt: 'Melee', runner: 'Runner', runnerDark: 'Runner', shooter: 'Shooter', bomber: 'Bomber', brute: 'Brute', priority: 'Special' };
    const catOf = f => {
      if (f.role === 'boss' || f.role === 'lead') return { cat: 'Boss' };
      if (f.role === 'obj') return { cat: 'Object' };
      let T = null; try { const TT = typeof TYPES === 'object' && TYPES && !Array.isArray(TYPES) ? TYPES : LEVEL.types; T = TT && TT[f.key]; } catch (e) {}
      const c = f.col != null ? f.col : T && T.col;
      if (typeof ROLE_COL === 'object' && c != null) for (const k in ROLE_COL) if (ROLE_COL[k] === c) return { cat: CATS[k] || '', catCol: '#' + ROLE_COL[k === 'runnerDark' ? 'runner' : k].toString(16).padStart(6, '0') };
      return { cat: '' };
    };
    try { muted = true; } catch (e) {}
    window.__noRender = true;
    const h = {
      num(fn, re, fb) { try { const m = fn && String(fn).match(re); return m ? +m[1] : fb; } catch (e) { return fb; } },
      note(s) { out.notes.push(s); },
      /* the grunt, miner, brute and shooter are the same enemy in every mission (tuning/foes.js), named the same everywhere (one card), with the body this mission picked */
      shared(key, how, extra) {
        const TT = typeof TYPES === 'object' && !Array.isArray(TYPES) ? TYPES : LEVEL.types, T = TT[key], body = T.body || LEVEL.grunt || 'rat';
        const sh = T.shot ? `bullets ${T.shot.dmg}${T.shot.burst > 1 ? ', in bursts of ' + T.shot.burst : ''}` : '';
        return Object.assign({ key, name: T.name, body, obj: buildShared(T).g, hp: T.hp, dmg: sh || T.dmg || 'never bites', spd: T.spd, s: T.s, pts: T.pts, how,
          range: T.shot ? `Ranged: carbine, up to ${T.shot.range} m; a red glint means it is aiming` : T.dmg ? 'Close: bite' : 'Goes for its target, not you' }, extra || {});
      }
    };
    try { out.music = LEVEL.music; } catch (e) {}
    try { out.walk = TUNE_PLAYER.walk; out.run = TUNE_PLAYER.run; out.musket = TUNE_WEAPONS.musket.dmg; out.eye = TUNE_PLAYER.eye; } catch (e) {}
    try { out.present = LEVEL.kit && LEVEL.kit.drop; } catch (e) {}
    /* sugar plum chance: the number compared with Math.random() just before dropPlum in the mission's kill function */
    try {
      if (typeof LEVEL.plumChance === 'number') out.plum = LEVEL.plumChance;
      else {
        const src = String(id === 'clara' ? killFoot : kill), i = src.indexOf('dropPlum');
        if (i > 0) { const w = src.slice(Math.max(0, i - 90), i), m = [...w.matchAll(/([<>])\s*(0?\.\d+)/g)].pop(); if (m) out.plum = m[1] === '>' ? +(1 - m[2]).toFixed(3) : +m[2]; else { const n = w.match(/(0?\.\d+)(?!.*\d)/); if (n) out.plum = +n[1]; } }
      }
    } catch (e) {}
    let list = [];
    try { list = roster(h); } catch (e) { out.notes.push('roster: ' + e.message); }
    /* any enemy type in the mission's table that the roster doesn't know yet still shows, with its numbers */
    try {
      if (typeof TYPES === 'object' && !Array.isArray(TYPES)) for (const k of Object.keys(TYPES)) if (!list.some(x => x.key === k)) {
        const T = TYPES[k], b = typeof buildMouse === 'function' ? buildMouse(k) : typeof buildRat === 'function' ? buildRat(k) : null;
        list.push({ key: k, name: k[0].toUpperCase() + k.slice(1), obj: b && b.g, hp: T.hp, dmg: T.dmg, spd: T.spd || T.sp || T.rush || T.walk, s: T.s, pts: T.pts, how: 'New in this mission: no description yet.', range: T.ranged || T.gun ? 'Ranged' : 'Close', isNew: 1 });
      }
    } catch (e) { out.notes.push('extra: ' + e.message); }
    /* the camera: one renderer with a clear background and plain white light. Linear output with about 1.0 of light on a lit side
       shows each fur colour close to the hex it was picked as (brighter sRGB output washed them out: ginger-brown came out yellow) */
    let R = null; const strip = document.createElement('canvas'); strip.width = FRAMES * SIZE; strip.height = SIZE;
    const g2 = strip.getContext('2d');
    try { R = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(SIZE * 2, SIZE * 2, false); R.outputEncoding = THREE.LinearEncoding; R.setClearColor(0, 0); }
    catch (e) { out.notes.push('renderer: ' + e.message); }
    const sc = new THREE.Scene();
    sc.add(new THREE.HemisphereLight(0xffffff, 0x333333, .6));
    const key = new THREE.DirectionalLight(0xffffff, .7); key.position.set(3, 5, 4); sc.add(key);
    const rim = new THREE.DirectionalLight(0x9fb8ff, .25); rim.position.set(-4, 3, -3); sc.add(rim);
    const cam = new THREE.PerspectiveCamera(28, 1, .01, 500);
    const pivot = new THREE.Group(); sc.add(pivot);
    for (const f of list) {
      const rec = Object.assign({}, f); delete rec.obj; if (!rec.cat) Object.assign(rec, catOf(f)); delete rec.col;
      if (R && f.obj) {
        try {
          const o = f.obj; if (o.parent) o.parent.remove(o);
          const s0 = o.scale.clone(); o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.visible = true; o.traverse(m => { if (m.isSprite) m.visible = false; }); pivot.rotation.set(0, 0, 0); pivot.add(o); pivot.updateMatrixWorld(true);
          const box = new THREE.Box3(), tb = new THREE.Box3();
          o.traverseVisible(m => { if (m.isMesh && !m.isSprite && m.geometry && !(m.material && m.material.blending === THREE.AdditiveBlending)) { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); tb.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld); box.union(tb); } });
          if (box.isEmpty()) box.set(new THREE.Vector3(-1, 0, -1), new THREE.Vector3(1, 2, 1));
          const c = box.getCenter(new THREE.Vector3()), sz = box.getSize(new THREE.Vector3());
          o.position.set(-c.x, -box.min.y, -c.z); pivot.updateMatrixWorld(true);
          const hr = (Math.hypot(sz.x, sz.z) + Math.max(sz.x, sz.z)) / 4, rad = Math.max(.3, hr * .92, sz.y * .58), dist = rad / Math.sin(cam.fov * Math.PI / 360);
          cam.position.set(0, sz.y * .5 + dist * .26, dist); cam.lookAt(0, sz.y * .46, 0); cam.near = dist / 50; cam.far = dist * 4; cam.updateProjectionMatrix();
          rec.h = +sz.y.toFixed(2); rec.scale = +s0.x.toFixed(2);
          for (let i = 0; i < FRAMES; i++) { pivot.rotation.y = .55 + i / FRAMES * Math.PI * 2; R.clear(); R.render(sc, cam); g2.drawImage(R.domElement, i * SIZE, 0, SIZE, SIZE); }
          pivot.remove(o);
          rec.pic = strip.toDataURL('image/webp', .86);
          if (rec.pic.length < 64) rec.pic = strip.toDataURL();
          g2.clearRect(0, 0, strip.width, strip.height);
        } catch (e) { out.notes.push(f.key + ' picture: ' + e.message); }
      }
      out.foes.push(rec);
    }
    if (R) { R.dispose(); try { R.forceContextLoss(); } catch (e) {} }
    window.__devOut = out;
  }

  const foes = (() => {
    const FRAMES = 16, SIZE = 150;
    const data = {}; let started = false, busy = false, filter = 'all', frame = null;
    const grid = $('devGrid'), prog = $('devProg'), filt = view.querySelector('.devFilter');
    let shared = { walk: 7.5, run: 11, musket: 1 };
    const ROLES = ['Melee', 'Runner', 'Shooter', 'Bomber', 'Brute', 'Special', 'Boss', 'Object'];
    let rfilter = 'all'; const rfilt = document.createElement('div'); rfilt.className = 'devFilter'; rfilt.setAttribute('role', 'group'); rfilt.setAttribute('aria-label', 'Show roles'); filt.after(rfilt);
    rfilt.innerHTML = `<button type="button" data-r="all" aria-pressed="true">All roles</button>` + ROLES.map(r => `<button type="button" data-r="${r}" aria-pressed="false">${r === 'Boss' ? 'Bosses' : r === 'Object' ? 'Objects' : r}</button>`).join('');
    rfilt.addEventListener('click', e => { const b = e.target.closest('button[data-r]'); if (!b) return; rfilter = b.dataset.r; rfilt.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); });
    filt.innerHTML = `<button type="button" data-f="all" aria-pressed="true">All missions</button>` +
      MISSIONS.map(m => `<button type="button" data-f="${m.id}" aria-pressed="false">${m.n}. ${esc(m.name)}</button>`).join('');
    filt.addEventListener('click', e => { const b = e.target.closest('button[data-f]'); if (!b) return; filter = b.dataset.f; filt.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); });

    function start() { draw(); if (started) return; started = true; loadAll(); }
    async function loadAll() {
      for (let i = 0; i < MISSIONS.length; i++) {
        const m = MISSIONS[i];
        if (data[m.id]) continue;
        while (!open) await new Promise(r => setTimeout(r, 600)); // don't load missions in the background while you play
        showProg(i);
        data[m.id] = await loadOne(m);
        if (data[m.id].walk) shared = { walk: data[m.id].walk, run: data[m.id].run, musket: data[m.id].musket || 1 };
        draw();
      }
      showProg(MISSIONS.length);
      if (frame) { frame.remove(); frame = null; }
    }
    function showProg(i) {
      const bad = MISSIONS.filter(m => data[m.id] && data[m.id].error);
      if (i >= MISSIONS.length) { prog.innerHTML = bad.length ? `Couldn't read ${bad.map(m => esc(m.name)).join(', ')}. ${bad.map(m => esc(data[m.id].error)).join(' ')}` : ''; return; }
      prog.innerHTML = `Reading the enemies from mission ${i + 1} of ${MISSIONS.length}: ${esc(MISSIONS[i].name)}<span class="pb"><i style="width:${i / MISSIONS.length * 100}%"></i></span>`;
    }
    function loadOne(m) {
      return new Promise(done => {
        if (frame) frame.remove();
        frame = document.createElement('iframe'); frame.id = 'devFrames'; frame.setAttribute('aria-hidden', 'true'); frame.tabIndex = -1; frame.title = 'Enemy models';
        let finished = false;
        const end = r => { if (finished) return; finished = true; clearTimeout(to); try { frame.src = 'about:blank'; } catch (e) {} done(r); };
        const to = setTimeout(() => end({ id: m.id, foes: [], error: 'It took too long to load.' }), 40000);
        frame.addEventListener('load', () => {
          if (finished) return;
          const w = frame.contentWindow;
          try { if (!w || w.location.href === 'about:blank') return; } catch (e) { return end({ id: m.id, foes: [], error: 'The mission page could not be read.' }); }
          const tryRead = (n) => {
            try {
              if (!w.THREE || typeof w.frame !== 'function') { if (n > 0) return setTimeout(() => tryRead(n - 1), 250); return end({ id: m.id, foes: [], error: 'The mission did not finish loading.' }); }
              w.__noRender = true;
              const s = w.document.createElement('script');
              s.textContent = `(${EXTRACT})(${JSON.stringify(m.id)}, ${ROSTER[m.id] ? `({ ${ROSTER[m.id]} }).${m.id}` : '() => []'}, ${FRAMES}, ${SIZE});`;
              w.document.body.appendChild(s);
              const r = w.__devOut;
              end(r ? Object.assign(r, { error: r.foes.length ? null : 'No enemies found.' }) : { id: m.id, foes: [], error: 'The mission page did not answer.' });
            } catch (e) { end({ id: m.id, foes: [], error: e.message }); }
          };
          setTimeout(() => tryRead(40), 200);
        });
        frame.src = m.file;
        document.body.appendChild(frame);
      });
    }

    /* the cards: one per enemy name, with every mission it appears in */
    function groups() {
      const G = new Map();
      for (const m of MISSIONS) {
        const d = data[m.id]; if (!d) continue;
        for (const f of d.foes) {
          const g = G.get(f.name) || { name: f.name, vers: [] }; G.set(f.name, g);
          g.vers.push(Object.assign({ mission: m, d }, f));
        }
      }
      return [...G.values()];
    }
    // a card's roles: those of the missions shown (one enemy can be a different role in different missions)
    const shownVers = g => filter !== 'all' ? g.vers.filter(v => v.mission.id === filter) : g.vers;
    const catsOf = g => [...new Set(shownVers(g).map(v => v.cat).filter(Boolean))];
    const catCol = (g, c) => (g.vers.find(v => v.cat === c && v.catCol) || {}).catCol || '#888';
    const catRank = g => { const cs = catsOf(g); return cs.length ? Math.min(...cs.map(c => ROLES.indexOf(c) < 0 ? 99 : ROLES.indexOf(c))) : 98; };
    const roleOf = g => g.vers.some(v => v.role === 'boss') ? 'boss' : g.vers.some(v => v.role === 'lead') ? 'lead' : g.vers.every(v => v.role === 'obj') ? 'obj' : '';
    const badge = r => r === 'boss' ? '<span class="badge">Boss</span>' : r === 'lead' ? '<span class="badge lead">Leader</span>' : r === 'obj' ? '<span class="badge obj">Target</span>' : '';
    const hits = (hp, mus) => { const n = Math.ceil(hp / (mus || 1) - 1e-9); return n + (n === 1 ? ' musket hit' : ' musket hits'); };
    function draw() {
      let gs = groups();
      if (filter !== 'all') gs = gs.filter(g => g.vers.some(v => v.mission.id === filter));
      if (rfilter !== 'all') gs = gs.filter(g => catsOf(g).includes(rfilter));
      gs.sort((a, b) => catRank(a) - catRank(b)); // grouped by role, in the order of the role buttons
      const pending = MISSIONS.filter(m => !data[m.id] && (filter === 'all' || filter === m.id)).length;
      grid.innerHTML = gs.map(g => {
        const v = (filter !== 'all' && g.vers.find(x => x.mission.id === filter)) || g.vers[0], r = roleOf(g), cs = catsOf(g).filter(c => c !== 'Boss' && c !== 'Object');
        const hp = [...new Set(g.vers.map(x => x.hp))], hpT = hp.length > 1 ? Math.min(...hp) + ' to ' + Math.max(...hp) : hp[0];
        return `<li><button class="foe ${r}" type="button" data-g="${esc(g.name)}" data-m="${v.mission.id}" aria-label="${esc(g.name)}, ${r ? r + ', ' : ''}health ${esc(hpT)}, in ${g.vers.length} mission${g.vers.length > 1 ? 's' : ''}">
          <span class="pic${v.pic ? '' : ' wait'}">${v.pic ? `<i data-pic="1" style="background-image:url(${v.pic});background-size:${FRAMES * 100}% 100%;background-position:${100 / (FRAMES - 1) * 1}% 0"></i>` : ''}</span>
          <span class="body"><span class="nm">${esc(g.name)}${badge(r)}</span>${cs.length ? `<span class="cat">${cs.map(c => `<i style="background:${esc(catCol(g, c))}"></i>${c}`).join(' ')}</span>` : ''}<span class="ms">${g.vers.map(x => 'M' + x.mission.n).join(' · ')}</span><span class="hp">Health ${esc(hpT)}</span></span></button></li>`;
      }).join('') + (pending ? `<li><div class="foe" style="opacity:.6"><span class="pic wait"></span><span class="body"><span class="ms">${pending} more mission${pending > 1 ? 's' : ''} to read…</span></span></div></li>` : '');
      grid.querySelectorAll('.foe .pic i[data-pic="1"]').forEach(p => spinOnHover(p.closest('.foe'), p));
    }
    grid.addEventListener('click', e => { const b = e.target.closest('button.foe'); if (b) showFoe(b.dataset.g, b.dataset.m); });

    /* turning the models: step through the 16 photographs */
    const spinning = new Set(); let spinT = 0;
    function spin(el, on) { if (calm) return; if (on) spinning.add(el); else spinning.delete(el); if (spinning.size && !spinT) spinT = setInterval(stepSpin, 85); if (!spinning.size && spinT) { clearInterval(spinT); spinT = 0; } }
    function stepSpin() { for (const el of spinning) { if (!el.isConnected) { spinning.delete(el); continue; } el._f = ((el._f || 1) + 1) % FRAMES; el.style.backgroundPosition = (100 / (FRAMES - 1) * el._f) + '% 0'; } }
    function spinOnHover(card, pic) { card.addEventListener('pointerenter', () => spin(pic, true)); card.addEventListener('pointerleave', () => spin(pic, false)); card.addEventListener('focus', () => spin(pic, true)); card.addEventListener('blur', () => spin(pic, false)); }

    /* the detail card */
    let shownG = null, back = null;
    function fmtSpd(v) {
      if (v === 0) return "Doesn't move";
      if (typeof v === 'number') { const w = shared.walk, r = shared.run, cmp = v > r ? 'faster than you can run' : v > w ? 'between your walk and run' : v > w * .6 ? 'a bit slower than you walk' : 'much slower than you'; return `${v} <small>(${cmp}; you walk ${w}, run ${r})</small>`; }
      return esc(v);
    }
    function dropText(v) {
      if (v.drop) return esc(v.drop);
      const d = v.d, p = typeof d.present === 'number' ? Math.round(d.present * 100) + '% chance of a present' : null, pl = typeof d.plum === 'number' ? Math.round(d.plum * 100) + '% chance of a sugar plum' : null;
      return [p, pl].filter(Boolean).join(', ') || 'Nothing';
    }
    function showFoe(name, mid) {
      const g = groups().find(x => x.name === name); if (!g) return;
      shownG = g; back = document.activeElement;
      const vers = modal.querySelector('.vers');
      vers.innerHTML = g.vers.length > 1 ? g.vers.map(v => `<button type="button" data-m="${v.mission.id}">Mission ${v.mission.n}: ${esc(v.mission.name)}</button>`).join('') : `<span class="ms" style="color:#f3dcc0">Mission ${g.vers[0].mission.n}: ${esc(g.vers[0].mission.name)}</span>`;
      $('devFoeName').innerHTML = esc(g.name) + badge(roleOf(g));
      modal.hidden = false;
      pickVer(mid && g.vers.some(v => v.mission.id === mid) ? mid : g.vers[0].mission.id);
      modal.querySelector('.x').focus({ preventScroll: true });
    }
    function pickVer(mid) {
      const v = shownG.vers.find(x => x.mission.id === mid) || shownG.vers[0], mus = v.d.musket || shared.musket;
      modal.querySelectorAll('.vers button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === v.mission.id));
      const big = modal.querySelector('.devBig i');
      big.style.backgroundImage = v.pic ? `url(${v.pic})` : 'none'; big.style.backgroundSize = FRAMES * 100 + '% 100%'; big._f = 1; big.style.backgroundPosition = (100 / (FRAMES - 1)) + '% 0';
      big.parentNode.setAttribute('role', 'img'); big.parentNode.setAttribute('aria-label', `${shownG.name}, the model from ${v.mission.name}`);
      spin(big, !!v.pic);
      modal.querySelector('.how').textContent = v.how || '';
      const rows = [
        ['Role', v.cat ? esc(v.cat) : ''],
        ['Health', typeof v.hp === 'number' ? `${v.hp} <small>(${hits(v.hp, mus)}${v.hpNote ? '; ' + esc(v.hpNote) : ''})</small>` : esc(v.hp)],
        ['Damage', typeof v.dmg === 'number' ? (v.dmg ? v.dmg + ' a bite' : 'None') : esc(v.dmg)],
        v.ally !== undefined ? ['To your soldiers', v.ally ? v.ally + ' a bite' : 'None'] : null,
        v.body ? ['Body', esc(v.body[0].toUpperCase() + v.body.slice(1)) + ' <small>(each mission picks mouse or rat; only the look changes)</small>'] : null,
        ['Speed', fmtSpd(v.spd)],
        ['Attack', esc(v.range || '')],
        ['Size', [v.s && v.s !== 1 ? v.s + '× a plain mouse' : v.s === 1 && !v.role ? 'Plain mouse size' : '', v.h ? `${v.h} tall <small>(your eyes are ${v.d.eye || 1.55} up)</small>` : ''].filter(Boolean).join(', ')],
        ['Score', v.pts ? v.pts.toLocaleString() + ' points' : '0'],
        ['Drops', dropText(v)],
        ['Music', v.d.music ? esc((PIECE_INFO[v.d.music] || [v.d.music])[0]) : '']
      ].filter(r => r && r[1] !== '');
      modal.querySelector('table').innerHTML = rows.map(([k, t]) => `<tr><th scope="row">${k}</th><td>${t}</td></tr>`).join('');
      modal.querySelector('.src').textContent = `Read from levels/${v.mission.id}: ${v.key}${v.isNew ? ' (not described yet)' : ''}`;
    }
    modal.querySelector('.vers').addEventListener('click', e => { const b = e.target.closest('button[data-m]'); if (b) pickVer(b.dataset.m); });
    modal.querySelector('.x').addEventListener('click', () => closeFoe());
    modal.addEventListener('click', e => { if (e.target === modal) closeFoe(); });
    modal.addEventListener('keydown', e => { // keep Tab inside the card
      if (e.key !== 'Tab') return;
      const f = [...modal.querySelectorAll('button')]; if (!f.length) return;
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { f[f.length - 1].focus(); e.preventDefault(); } else if (!e.shiftKey && i === f.length - 1) { f[0].focus(); e.preventDefault(); }
    });
    function close() { if (modal.hidden) return; modal.hidden = true; spin(modal.querySelector('.devBig i'), false); shownG = null; if (back && back.isConnected) back.focus({ preventScroll: true }); }
    return { start, close, get data() { return data; } };
  })();
  function closeFoe() { foes.close(); }
  window.__dev = { foes, music, open: openDev, close: closeDev };
})();
