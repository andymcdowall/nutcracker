const fs = require('fs');
const file = process.argv[2] || require('path').join(__dirname, '../../game/music.js');
const src = fs.readFileSync(file, 'utf8');
global.window = {}; global.document = { createElement: () => ({}), head: { appendChild() {} }, querySelector: () => null }; global.addEventListener = () => {};
global.localStorage = { getItem: () => null, setItem() {} };
let notes = [];
function param() { return { value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} }; }
const ac = { currentTime: 0, destination: {},
  createOscillator() { const o = { type: 'sine', frequency: { set value(v) { o.f = v; }, get value() { return o.f; }, setValueAtTime(v) { o.f = v; } }, connect() {}, start(t) { o.t = t; }, stop(t) { notes.push({ f: o.f, t: o.t }); } }; return o; },
  createGain() { return { gain: param(), connect() {} }; },
  createBiquadFilter() { return { type: '', frequency: { value: 0 }, Q: { value: 0 }, connect() {} }; } };
const NUTM = new Function('ac', 'master', 'state', 'muted', 'hint', src + '; return NUTM;')(ac, null, 'play', false, () => {});
let bad = 0;
for (const name of Object.keys(NUTM.SCORES)) {
  const P = NUTM.SCORES[name];
  const lens = P.voices.map(v => v.n.reduce((s, e) => s + e[1], 0));
  const loopSec = lens[0] * 60 / P.bpm;
  notes = []; ac.currentTime = 0; NUTM.setPiece(name);
  for (let t = 0; t <= loopSec * 2 + 1; t += 1 / 30) { ac.currentTime = t; NUTM.tick(); }
  const badf = notes.filter(n => !isFinite(n.f) || n.f <= 0).length;
  const same = lens.every(l => Math.abs(l - lens[0]) < .05);
  const ok = same && badf === 0 && notes.length > 0;
  if (!ok) bad++;
  const per = (notes.length / (loopSec * 2 + 1)).toFixed(1);
  console.log(`${ok ? 'ok ' : 'BAD'} ${name.padEnd(12)} ${P.voices.length} voices, loop ${loopSec.toFixed(1)}s, beats per voice ${lens.map(l => l.toFixed(1)).join('/')}, ${per} oscillators/s, bad freqs ${badf}`);
}
// the game asks for a piece by its plain name and should get the looping version; the faithful one stays reachable
for (const name of Object.keys(NUTM.SCORES).filter(n => !n.endsWith('_loop'))) {
  NUTM.preferLoop = true; NUTM.setPiece(name);
  const want = NUTM.SCORES[name + '_loop'] || NUTM.SCORES[name];
  const ok1 = NUTM.piece === want;
  NUTM.preferLoop = false; NUTM.use(name); const ok2 = NUTM.piece === NUTM.SCORES[name];
  NUTM.preferLoop = true; NUTM.use(name); const ok3 = NUTM.piece === want;
  if (!(ok1 && ok2 && ok3)) bad++;
  console.log(`${ok1 && ok2 && ok3 ? 'ok ' : 'BAD'} ${name.padEnd(12)} game plays ${want === NUTM.SCORES[name] ? name : name + '_loop'}; faithful version reachable`);
}
notes = []; NUTM.toggle(); for (let t = 100; t < 105; t += 1 / 30) { ac.currentTime = t; NUTM.tick(); }
console.log('music off -> voices scheduled:', notes.length);
process.exit(bad ? 1 : 0);
