/* engine/audio.js: the sound system. Every sound is made live from tones and noise (no recordings).
   tone(freq, dur, type, vol, toFreq, delay, pan)   noise(dur, vol, cutoff, delay, pan, filterType)
   sfx: the sounds every mission shares; a mission adds its own with Object.assign(sfx, { ... }).
   Music: music.js (its own file, its own thread) plays the score; musicTick() is the one hook into it. */
let ac = null, master = null, muted = false, noiseBuf = null;
function initAudio() {
  if (ac) { ac.resume?.(); return; }
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = .58; master.connect(ac.destination); } catch (e) { ac = null; }
}
function audioOut(pan) { if (pan == null || !ac.createStereoPanner) return master; const p = ac.createStereoPanner(); p.pan.value = clamp(pan, -1, 1); p.connect(master); return p; }
function tone(f, d, type = 'square', v = .2, f2 = null, delay = 0, pan = null) {
  if (!ac || muted) return; const t = ac.currentTime + delay;
  const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(audioOut(pan)); o.start(t); o.stop(t + d + .02);
}
function noise(d, v = .4, cut = 1800, delay = 0, pan = null, type = 'lowpass') {
  if (!ac || muted) return; const t = ac.currentTime + delay;
  if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const ch = noiseBuf.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; }
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; s.loop = true; f.type = type; f.frequency.value = cut;
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + Math.min(.02, d * .2)); g.gain.exponentialRampToValueAtTime(.001, t + d);
  s.connect(f); f.connect(g); g.connect(audioOut(pan)); s.start(t, Math.random()); s.stop(t + d + .02);
}
/* left/right pan for a sound at x, z, from where you stand and face */
function panOf(x, z) { if (typeof P === 'undefined') return 0; const dx = x - P.x, dz = z - P.z, r = Math.cos(P.yaw) * dx - Math.sin(P.yaw) * dz; return clamp(r / (Math.hypot(dx, dz) + 3), -1, 1); }
const sfx = {
  hit() { tone(1100, .06, 'square', .07, 1500); },
  squeak(pan) { tone(rnd(1700, 2200), .16, 'triangle', .14, 700, 0, pan); },
  alert() { tone(1400, .08, 'square', .06, 2200); tone(2200, .1, 'square', .05, 1600, .09); },
  hurt() { tone(160, .25, 'sawtooth', .18, 70); },
  pick() { tone(880, .12, 'sine', .2); tone(1320, .2, 'sine', .2, null, .1); },
  heal() { tone(660, .1, 'sine', .18); tone(990, .16, 'sine', .16, null, .08); tone(1320, .22, 'sine', .12, null, .16); },
  click() { tone(1800, .03, 'square', .08); tone(900, .03, 'square', .05, null, .05); },
  reload() { noise(.04, .3, 4000); noise(.04, .3, 4000, .35); tone(600, .05, 'square', .05, null, .35); },
  pump() { noise(.05, .25, 2500); noise(.05, .25, 2500, .12); },
  swish() { noise(.14, .25, 5000); tone(900, .12, 'sine', .06, 300); },
  stab() { noise(.12, .25, 3000, 0, null, 'highpass'); tone(320, .08, 'triangle', .08, 180); },
  throw() { noise(.18, .2, 1500); },
  snap(pan) { noise(.06, .5, 5000, 0, pan, 'highpass'); tone(500, .08, 'square', .12, 120, 0, pan); },
  boom(v = 1, pan = null) { noise(.7, .75 * v, 700, 0, pan); tone(70, .6, 'sine', .6 * v, 28, 0, pan); noise(.3, .4 * v, 3000, .02, pan); },
  thud(v = 1, pan) { tone(80, .3, 'sine', .4 * v, 40, 0, pan); noise(.2, .3 * v, 600, 0, pan); },
  nut() { tone(500, .05, 'square', .05, 300); },
  ratShot(pan) { noise(.2, .45, 1400, 0, pan); tone(110, .16, 'sine', .32, 50, 0, pan); },
  roar(pan = null) { tone(70, 1.1, 'sawtooth', .2, 40, 0, pan); tone(105, .9, 'square', .07, 55, .05, pan); noise(.9, .25, 600, 0, pan); },
  drum() { noise(.18, .5, 400); tone(80, .2, 'sine', .4, 40); noise(.1, .3, 600, .25); tone(80, .2, 'sine', .3, 40, .25); },
  win() { [0, .15, .3, .5].forEach((d, i) => tone([523, 659, 784, 1046][i], .5, 'triangle', .15, null, d)); },
  lose() { [0, .25, .5].forEach((d, i) => tone([392, 330, 262][i], .6, 'triangle', .12, null, d)); },
  fanfare() { [[523, 0], [659, .15], [784, .3], [1046, .5], [784, .8], [1046, 1.0]].forEach(([f, d]) => tone(f, .35, 'triangle', .12, null, d)); }
};
function toggleMute() { muted = !muted; hint(muted ? 'Sound off' : 'Sound on'); }
/* the music hook: music.js defines NUTM; the loop calls this every frame */
function musicTick() { if (typeof NUTM !== 'undefined') NUTM.tick(); hook('onMusic'); }
