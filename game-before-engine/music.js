/* ---------- music: our own small arrangements of tunes from Tchaikovsky's Nutcracker (1892), synthesized live ---------- */
const NUTM = (() => {
  const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const hz = n => { const m = /^([A-G])(#|b)?(\d)$/.exec(n); const k = NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] + 1) * 12; return 440 * Math.pow(2, (k - 69) / 12); };
  const seq = s => s.trim().split(/\s+/).map(t => { const [n, d] = t.split(':'); return [n === 'R' ? 0 : hz(n), +d]; });
  // a chord per bar: root note name with octave, 'm' for minor, '7' for a dominant seventh
  const chord = c => { const m = /^([A-G][#b]?)(m)?(7)?$/.exec(c); const r = hz(m[1] + '2'); const third = m[2] ? 3 : 4; const f = [r, r * Math.pow(2, third / 12), r * Math.pow(2, 7 / 12)]; if (m[3]) f.push(r * Math.pow(2, 10 / 12)); return f; };

  const PIECES = {
    // March: brisk, brassy, in G
    march: { bpm: 120, bar: 4, lead: 'square', lv: .07, acc: 'march',
      mel: 'G4:.5 G4:.25 G4:.25 G4:.5 B4:.5 D5:1 B4:1 C5:.5 C5:.25 C5:.25 C5:.5 E5:.5 D5:2 B4:.5 B4:.25 B4:.25 B4:.5 D5:.5 G5:1 F#5:.5 E5:.5 D5:.5 C5:.5 B4:.5 A4:.5 G4:2 ' +
           'D5:.5 D5:.25 D5:.25 D5:.5 E5:.5 F#5:1 D5:1 E5:.5 E5:.25 E5:.25 E5:.5 F#5:.5 G5:2 B5:.5 A5:.5 G5:.5 F#5:.5 E5:.5 D5:.5 C5:.5 B4:.5 A4:1 D5:1 G4:2',
      ch: 'G G C G G D G G D D A7 D G C D7 G' },
    // Dance of the Sugar Plum Fairy: a celesta tune over plucked strings, in E minor
    sugarplum: { bpm: 72, bar: 2, lead: 'bell', lv: .09, acc: 'pluck',
      mel: 'B4:.5 G4:.5 B4:.5 A#4:.5 F#4:1 G4:1 F#4:.5 E4:.5 E4:.5 E4:.5 D#4:.5 D4:.5 D4:.5 D4:.5 C#4:.5 C4:.5 C4:.5 C4:.5 B3:.5 C4:.5 B3:1 ' +
           'B4:.5 G4:.5 B4:.5 A#4:.5 F#4:1 G4:1 F#4:.5 E4:.5 E4:.5 E4:.5 D#4:.5 E4:.5 G4:.5 B4:.5 E5:2 R:2',
      ch: 'Em Em B7 Em Em B7 Am B7 Em Em B7 Em Am B7 Em Em' },
    // Overture: light, quick strings, in B flat
    overture: { bpm: 138, bar: 2, lead: 'triangle', lv: .09, acc: 'tick',
      mel: 'F5:.5 F5:.25 F5:.25 F5:.5 D5:.5 Eb5:.5 C5:.5 D5:.5 Bb4:.5 C5:.5 C5:.25 C5:.25 C5:.5 A4:.5 Bb4:1 F4:1 ' +
           'F5:.5 F5:.25 F5:.25 F5:.5 G5:.5 F5:.5 Eb5:.5 D5:.5 C5:.5 Bb4:.5 D5:.5 C5:.5 A4:.5 Bb4:2',
      ch: 'Bb Bb F Bb F7 F7 Bb Bb Bb Eb Bb F7 Bb F7 Bb Bb' },
    // Waltz of the Flowers: a sweeping waltz in D
    flowers: { bpm: 168, bar: 3, lead: 'triangle', lv: .1, acc: 'waltz',
      mel: 'A4:3 D5:2 F#5:1 A5:3 F#5:3 E5:2 D5:1 C#5:2 D5:1 E5:3 R:3 A4:3 C#5:2 E5:1 A5:3 G5:3 F#5:2 E5:1 D5:2 E5:1 F#5:3 D5:3',
      ch: 'D D D D A7 A7 A7 A7 A7 A7 A7 A7 D D D D' },
    // Russian Dance (Trepak): fast and stamping, in G
    trepak: { bpm: 152, bar: 2, lead: 'square', lv: .06, acc: 'stomp',
      mel: 'G5:.5 G5:.5 G5:.5 F#5:.25 E5:.25 D5:.5 B4:.5 C5:.5 A4:.5 G5:.5 G5:.5 G5:.5 F#5:.25 E5:.25 D5:.5 B4:.5 A4:1 ' +
           'G5:.5 G5:.5 G5:.5 A5:.25 B5:.25 C6:.5 A5:.5 B5:.5 G5:.5 A5:.5 F#5:.5 G5:.5 D5:.5 G5:1',
      ch: 'G G C D G G D D G G C C D D G G' },
    // Waltz of the Snowflakes: light flutes over a soft waltz, in E minor
    snowflakes: { bpm: 156, bar: 3, lead: 'sine', lv: .11, acc: 'waltz',
      mel: 'B4:2 E5:1 G5:2 F#5:1 E5:3 B4:3 C5:2 E5:1 A5:2 G5:1 F#5:3 R:3 A4:2 D5:1 F#5:2 E5:1 D5:3 A4:3 B4:2 D#5:1 F#5:2 A5:1 G5:3 E5:3',
      ch: 'Em Em Am Am D D B7 B7 Em Em Am Am D D B7 Em' },
    // Arabian Dance (Coffee): slow and veiled over a rocking drone, in G minor
    arabian: { bpm: 66, bar: 3, lead: 'sine', lv: .1, acc: 'drone',
      mel: 'D5:2 Eb5:.5 D5:.5 C5:1 Bb4:1 A4:1 Bb4:3 G4:3 D5:2 Eb5:.5 F5:.5 G5:1 F5:1 Eb5:1 D5:3 R:3',
      ch: 'Gm Gm Gm Gm Gm Gm Gm Gm' },
    // Journey through the pine forest: a slow climbing theme that keeps building, in G
    pine: { bpm: 84, bar: 3, lead: 'triangle', lv: .1, acc: 'swell',
      mel: 'B3:1 C4:1 D4:1 E4:2 F#4:1 G4:3 R:1 A4:1 B4:1 C5:2 B4:1 A4:3 R:1 G4:1 A4:1 B4:2 C5:1 D5:2 E5:1 F#5:3 G5:3',
      ch: 'G C G G Am D G Em C D D G' },
    // Chinese Dance (Tea): a ticking bassoon under a bright piccolo line, in B flat
    chinese: { bpm: 120, bar: 2, lead: 'triangle', lv: .08, acc: 'tick',
      mel: 'F5:.25 G5:.25 A5:.25 Bb5:.25 C6:.5 F5:.5 D6:.25 C6:.25 Bb5:.25 A5:.25 Bb5:.5 F5:.5 G5:.25 A5:.25 Bb5:.25 C6:.25 D6:.5 Bb5:.5 C6:.25 Bb5:.25 A5:.25 G5:.25 F5:1 ' +
           'F5:.25 G5:.25 A5:.25 Bb5:.25 C6:.5 F5:.5 Eb6:.25 D6:.25 C6:.25 Bb5:.25 A5:.5 F5:.5 G5:.25 Bb5:.25 A5:.25 C6:.25 Bb5:.5 D6:.5 C6:.5 A5:.5 Bb5:1',
      ch: 'Bb Bb F7 Bb Bb Eb F7 Bb Bb Bb F7 F7 Eb Bb F7 Bb' },
    // the broken nutcracker: a soft lullaby, the way Clara rocks him after Fritz breaks him, in A minor
    broken: { bpm: 60, bar: 3, lead: 'sine', lv: .1, acc: 'swell',
      mel: 'E5:1.5 D5:.5 C5:1 B4:3 C5:1.5 B4:.5 A4:1 G#4:3 A4:1 B4:1 C5:1 D5:1.5 C5:.5 B4:1 A4:3 R:3',
      ch: 'Am Am E7 E7 Am Dm E7 Am' },
    // the battle with the Mouse King: stormy and driving, in E minor
    battlescene: { bpm: 152, bar: 2, lead: 'square', lv: .055, acc: 'stomp',
      mel: 'E5:.25 F#5:.25 G5:.25 A5:.25 B5:.5 B4:.5 C6:.25 B5:.25 A5:.25 G5:.25 F#5:.5 B4:.5 E5:.25 F#5:.25 G5:.25 A5:.25 B5:.5 E6:.5 D#6:.5 B5:.5 F#5:1 ' +
           'G5:.5 G5:.25 A5:.25 B5:.5 G5:.5 A5:.5 A5:.25 B5:.25 C6:.5 A5:.5 B5:.5 C6:.25 D6:.25 E6:.5 B5:.5 C6:.25 B5:.25 A5:.25 F#5:.25 E5:1',
      ch: 'Em Em B7 B7 Em Em B7 B7 C C Am Am Em B7 Em Em' },
    // Pas de deux: the great falling scale, swelling at the end, in G
    pasdedeux: { bpm: 60, bar: 4, lead: 'triangle', lv: .11, acc: 'swell',
      mel: 'G5:2 F#5:1 E5:1 D5:2 C5:1 B4:1 A4:2 G4:2 R:4 E5:2 D5:1 C5:1 B4:2 A4:1 G4:1 F#4:2 E4:2 R:2 D5:2',
      ch: 'G C D7 G C G D7 D7' }
  };

  const BASE = .55; // music sits well under the sound effects
  let vol = .6, on = true, gain = null, nM = 0, nA = 0, iM = 0, iA = 0, piece = null, mel = null, chs = null;
  function load() { try { const v = localStorage.getItem('nutcracker-music'); if (v !== null) vol = Math.max(0, Math.min(1, +v)); on = localStorage.getItem('nutcracker-music-off') !== '1'; } catch (e) {} }
  load();
  function save() { try { localStorage.setItem('nutcracker-music', vol); localStorage.setItem('nutcracker-music-off', on ? '0' : '1'); } catch (e) {} }

  function voice(f, t, d, type, v) {
    if (!f) return;
    const o = ac.createOscillator(), g = ac.createGain();
    if (type === 'bell') { // celesta: a pure tone with a quick bright overtone
      o.type = 'sine'; const o2 = ac.createOscillator(), g2 = ac.createGain(); o2.type = 'sine'; o2.frequency.value = f * 4;
      g2.gain.setValueAtTime(v * .35, t); g2.gain.exponentialRampToValueAtTime(.0005, t + .25); o2.connect(g2); g2.connect(gain); o2.start(t); o2.stop(t + .3);
      d = Math.max(d, .9);
    } else o.type = type;
    o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .025);
    g.gain.setValueAtTime(v, t + Math.max(.03, d * .55)); g.gain.exponentialRampToValueAtTime(.0005, t + d + .12);
    o.connect(g); g.connect(gain); o.start(t); o.stop(t + d + .2);
  }
  function setPiece(name) {
    piece = PIECES[name] || PIECES.march; mel = seq(piece.mel); chs = piece.ch.split(' ').map(chord); iM = 0; iA = 0;
    nM = nA = ac ? ac.currentTime + .1 : 0;
  }
  setPiece(typeof NUT_PIECE !== 'undefined' ? NUT_PIECE : 'march');
  let swell = 0;

  function tick() {
    if (!ac) return;
    if (!gain) { // a soft music bus: gentle low-pass so no voice sounds harsh
      gain = ac.createGain(); gain.gain.value = 0;
      let out = master || ac.destination;
      try { const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; lp.Q.value = .5; lp.connect(out); out = lp; } catch (e) {}
      gain.connect(out); nM = nA = ac.currentTime + .1;
    }
    const live = state === 'play' || state === 'cut';
    const now = ac.currentTime, target = (muted || !on || !live) ? 0 : vol * BASE * (1 + swell);
    gain.gain.setTargetAtTime(target, now, .25);
    if (target === 0) { nM = nA = now + .1; return; }
    if (nM < now - .2) nM = now + .05;
    if (nA < now - .2) nA = now + .05;
    const beat = 60 / piece.bpm;
    while (nM < now + .4) { // the tune
      const [f, d] = mel[iM % mel.length];
      voice(f, nM, d * beat * .92, piece.lead === 'square' ? 'triangle' : piece.lead, piece.lead === 'square' ? piece.lv * 1.5 : piece.lv);
      nM += d * beat; iM++;
    }
    while (nA < now + .4) { // the accompaniment, one beat at a time
      const b = iA % piece.bar, c = chs[Math.floor(iA / piece.bar) % chs.length];
      const a = piece.acc, t = nA;
      if (a === 'march') { if (b === 0 || b === 2) voice(c[b === 0 ? 0 : 2] * .5, t, beat * .5, 'triangle', .14); else { voice(c[1], t, beat * .25, 'triangle', .035); voice(c[2], t, beat * .25, 'triangle', .03); } }
      else if (a === 'pluck') { voice(b === 0 ? c[0] : c[2], t, beat * .35, 'triangle', .1); }
      else if (a === 'tick') { voice(b === 0 ? c[0] : c[2], t, beat * .3, 'triangle', .09); voice(c[1] * 2, t + beat / 2, beat * .2, 'sine', .03); }
      else if (a === 'waltz') { if (b === 0) voice(c[0], t, beat * .9, 'triangle', .13); else { voice(c[1] * 2, t, beat * .4, 'sine', .04); voice(c[2] * 2, t, beat * .4, 'sine', .035); } }
      else if (a === 'stomp') { voice(c[b === 0 ? 0 : 2] * .5, t, beat * .3, 'triangle', .1); voice(c[0], t + beat / 2, beat * .2, 'triangle', .06); }
      else if (a === 'drone') { voice(c[0] * .5, t, beat * .9, 'sine', .12); if (b === 1) voice(c[2] * .5, t, beat * .9, 'sine', .08); }
      else if (a === 'swell') { if (b === 0) { voice(c[0] * .5, t, beat * piece.bar, 'sine', .12); voice(c[1], t, beat * piece.bar, 'sine', .04); voice(c[2], t, beat * piece.bar, 'sine', .04); } }
      nA += beat; iA++;
    }
  }

  /* a music control on the start and pause cards, and N to switch music on or off */
  const css = document.createElement('style');
  css.textContent = '.nutMus{display:flex;gap:10px;align-items:center;justify-content:center;margin:12px auto 0;font-size:14px;color:#f3dcc0}.nutMus input{width:150px;accent-color:#e8b84a;height:28px}.nutMus button{min-height:36px;padding:4px 14px;border-radius:999px;background:transparent;color:#e8b84a;border:2px solid #e8b84a;font:800 13px Nunito,sans-serif;cursor:pointer}';
  document.head.appendChild(css);
  const rows = [];
  function sync() { rows.forEach(r => { r.range.value = Math.round(vol * 100); r.btn.textContent = on ? 'Music on' : 'Music off'; }); }
  for (const id of ['startS', 'pauseS']) {
    const card = document.querySelector('#' + id + ' .card'); if (!card) continue;
    const row = document.createElement('div'); row.className = 'nutMus';
    row.innerHTML = '<label>Music <input type="range" min="0" max="100" aria-label="Music volume"></label><button type="button"></button>';
    const range = row.querySelector('input'), btn = row.querySelector('button');
    range.addEventListener('input', e => { e.stopPropagation(); vol = range.value / 100; if (vol > 0) on = true; save(); sync(); });
    btn.addEventListener('click', e => { e.stopPropagation(); on = !on; save(); sync(); });
    ['pointerdown', 'mousedown', 'touchstart'].forEach(ev => row.addEventListener(ev, e => e.stopPropagation()));
    card.appendChild(row); rows.push({ range, btn });
  }
  sync();
  addEventListener('keydown', e => { if (e.code === 'KeyN' && state === 'play') { on = !on; save(); sync(); hint(on ? 'Music on' : 'Music off'); } });

  return { tick, setPiece, PIECES, toggle() { on = !on; save(); sync(); return on; }, reload() { load(); sync(); }, use(name) { if (PIECES[name] && piece !== PIECES[name]) setPiece(name); }, get piece() { return piece; }, get vol() { return vol; }, set vol(v) { vol = v; sync(); }, get on() { return on; }, set swell(v) { swell = v; } };
})();
window.__music = window.nutMusic = NUTM;
