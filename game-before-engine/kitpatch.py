"""Put the shared kit (limited ammo, presents, ornament grenades, rat traps) into the built missions.
Edits the level SOURCE files in nutcracker/ (their own threads are finished). Safe to run again:
the hook edits are made once, and the kit block between the KIT markers is replaced with kit.js each run.
Usage: python3 kitpatch.py [parlor walls clock stand clara]"""
import pathlib, sys
here = pathlib.Path(__file__).resolve().parent
src = here.parent
KIT = (here / 'kit.js').read_text(encoding='utf-8')
B, E = '/* KIT-BEGIN */', '/* KIT-END */'

LEVELS = {
  'parlor': ('index.html', r"""const KIT_CFG = {
  guns: ['musket'], has: () => true, cur: () => 'musket', mag: () => P.ammo,
  start: { musket: 24 }, cap: { musket: 48 }, give: { musket: 8 }, drop: .3, trickle: 15, maxItems: 4,
  enemies: () => mice, ey: () => 0, floor: (x, z, y) => groundAt(x, z, y, .2), hit: sceneHit,
  spots: (() => { let s = null; return () => s || (s = (() => { const out = []; for (let x = -26; x <= 26; x += 6.5) for (let z = -18; z <= 30; z += 6.5) if (!obs.some(o => x > o.x0 - 1 && x < o.x1 + 1 && z > o.z0 - 1 && z < o.z1 + 1)) out.push({ x, y: 0, z }); return out; })()); })(),
  grenades: false, traps: false
};
""", [
    ("function startReload() { if (P.reload > 0 || P.ammo === 8 || state !== 'play') return;",
     "function startReload() { if (P.reload > 0 || P.ammo === 8 || state !== 'play') return; if (!KIT.canReload('musket')) { KIT.dry('musket'); return; }"),
    ("P.reload = 0; P.ammo = 8;", "P.reload = 0; P.ammo += KIT.take('musket', 8 - P.ammo);"),
    ("  if (!quiet && Math.random() < (e.T.boss ? 0 : .18)) dropPlum(e.x, e.z);\n",
     "  if (!quiet && Math.random() < (e.T.boss ? 0 : .18)) dropPlum(e.x, e.z);\n  if (!quiet && !e.T.boss) KIT.drop(e);\n"),
    ("  ['startS', 'endS', 'pauseS'].forEach(i => $(i).hidden = true); $('hud').hidden = false;\n",
     "  ['startS', 'endS', 'pauseS'].forEach(i => $(i).hidden = true); $('hud').hidden = false;\n  KIT.reset();\n"),
    ("function update(dt) {\n", "function update(dt) {\n  KIT.update(dt);\n"),
  ]),
  'walls': ('walls.html', r"""const KIT_CFG = {
  guns: ['musket', 'popgun'], has: g => !!P.has[g], cur: () => P.gun, mag: g => P.mags[g],
  start: { musket: 16, popgun: 8 }, cap: { musket: 40, popgun: 24 }, drop: .3, trickle: 45, maxItems: 3,
  enemies: () => mice, ey: e => e.fy, floor: (x, z) => fh(x, z), hit: sceneHit,
  noise: (p, r) => noiseAt(p.x, p.z, r), hurtP: n => hurtPlayer(n, 'blast'),
  grenades: true, startGren: 1, traps: true, startTraps: 1
};
{ // presents tucked into side tunnels, plus spots for the trickle
  const open = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (MAP[r][c] === '.' && DIST[r * COLS + c] > 3) open.push([r, c]);
  const every = (n, off) => open.filter((_, i) => i % Math.max(1, Math.floor(open.length / n)) === off);
  const spots = every(24, 3).map(([r, c]) => ({ x: tx(c), y: fh(tx(c), tz(r)), z: tz(r) }));
  const kinds = ['musket', 'musket', 'gren', 'musket', 'trap', 'popgun', 'musket', 'popgun', 'gren', 'musket'];
  const placed = every(11, 7).map(([r, c], i) => [kinds[i % kinds.length], tx(c), fh(tx(c), tz(r)), tz(r)]);
  KIT_CFG.spots = () => spots; KIT_CFG.placed = () => placed;
}
""", [
    ("function startReload() { if (P.reload > 0 || P.mags[P.gun] === gun().mag || state !== 'play') return;",
     "function startReload() { if (P.reload > 0 || P.mags[P.gun] === gun().mag || state !== 'play') return; if (!KIT.canReload(P.gun)) { KIT.dry(P.gun); return; }"),
    ("P.reload = 0; P.mags[P.gun] = gun().mag;", "P.reload = 0; P.mags[P.gun] += KIT.take(P.gun, gun().mag - P.mags[P.gun]);"),
    ("  if (!quiet && Math.random() < (e.type === 'warden' ? 1 : .16)) dropPlum(e.x, e.z);\n",
     "  if (!quiet && Math.random() < (e.type === 'warden' ? 1 : .16)) dropPlum(e.x, e.z);\n  if (!quiet) KIT.drop(e);\n"),
    ("hp: Math.max(P.hp, 60), has: { ...P.has }, mags: { ...P.mags },", "hp: Math.max(P.hp, 60), has: { ...P.has }, mags: { ...P.mags }, kit: KIT.snap(),"),
    ("  ['startS', 'endS', 'pauseS'].forEach(i => $(i).hidden = true); $('hud').hidden = false;\n",
     "  ['startS', 'endS', 'pauseS'].forEach(i => $(i).hidden = true); $('hud').hidden = false;\n  KIT.reset(); if (cp && cp.kit) KIT.restore(cp.kit);\n"),
    ("function update(dt) {\n", "function update(dt) {\n  KIT.update(dt);\n"),
    ("  $('ammoN').textContent = P.mags[P.gun]; $('magN').textContent = gun().mag;\n",
     "  $('ammoN').textContent = P.mags[P.gun]; $('magN').textContent = gun().mag;\n  KIT.hud();\n"),
  ]),
  'clock': ('clock.html', r"""const KIT_CFG = {
  guns: ['musket', 'popgun', 'sabre'], melee: g => g === 'sabre', has: g => !!P.has[g], cur: () => P.gun, mag: g => P.mags[g] || 0,
  start: { musket: 16, popgun: 12 }, cap: { musket: 40, popgun: 30 }, drop: .3, trickle: 35, maxItems: 3,
  enemies: () => mice, ey: e => e.y, floor: (x, z, y) => groundAt(x, z, y, .2).h, hit: sceneHit,
  noise: (p, r) => noiseAt(p.x, p.y, p.z, r), hurtP: n => hurtPlayer(n, 'mice'),
  spots: () => [{ x: CP[0].x, y: CP[0].y, z: CP[0].z }, { x: POP.x + 1.5, y: POP.y, z: POP.z }, { x: CP[1].x, y: CP[1].y, z: CP[1].z }, { x: JAM.stand.x, y: SEAT, z: JAM.stand.z }],
  placed: () => [['gren', CP[0].x - 1.2, CP[0].y, CP[0].z + .4], ['musket', POP.x + 1.6, POP.y, POP.z + 1], ['trap', CP[1].x + 1.2, CP[1].y, CP[1].z], ['popgun', CP[1].x - 1, CP[1].y, CP[1].z + 1.2]],
  grenades: true, startGren: 2, traps: true, startTraps: 1
};
""", [
    ("function startReload() { const G_ = gun(); if (G_.melee || P.reload > 0 || P.mags[P.gun] === G_.mag || state !== 'play') return;",
     "function startReload() { const G_ = gun(); if (G_.melee || P.reload > 0 || P.mags[P.gun] === G_.mag || state !== 'play') return; if (!KIT.canReload(P.gun)) { KIT.dry(P.gun); return; }"),
    ("P.reload = 0; P.mags[P.gun] = gun().mag;", "P.reload = 0; P.mags[P.gun] += KIT.take(P.gun, gun().mag - P.mags[P.gun]);"),
    ("  if (!quiet && Math.random() < .14 && e.type !== 'tinker') dropPlum(e.x, e.y, e.z);\n",
     "  if (!quiet && Math.random() < .14 && e.type !== 'tinker') dropPlum(e.x, e.y, e.z);\n  if (!quiet) KIT.drop(e);\n"),
    ("mags: { ...P.mags }, has: { ...P.has }, score, kills, time };", "mags: { ...P.mags }, has: { ...P.has }, kit: KIT.snap(), score, kills, time };"),
    ("  ['startS', 'endS', 'pauseS'].forEach(i => $(i).hidden = true); $('hud').hidden = false;\n",
     "  ['startS', 'endS', 'pauseS'].forEach(i => $(i).hidden = true); $('hud').hidden = false;\n  KIT.reset(); if (cp && cp.kit) KIT.restore(cp.kit);\n"),
    ("function update(dt) {\n", "function update(dt) {\n  KIT.update(dt);\n"),
    ("  else { $('ammoN').textContent = P.mags[P.gun]; $('magN').textContent = G_.mag; }\n",
     "  else { $('ammoN').textContent = P.mags[P.gun]; $('magN').textContent = G_.mag; }\n  KIT.hud();\n"),
  ]),
  'stand': ('snowforest.html', r"""const KIT_CFG = {
  guns: ['musket', 'popgun', 'sabre', 'pep', 'cannon', 'pistol'], melee: g => g === 'sabre', has: () => true, cur: () => P.gun, mag: g => P.mags[g] || 0,
  start: { musket: 32, popgun: 18, pep: 72, cannon: 6, pistol: 20 }, cap: { musket: 56, popgun: 36, pep: 144, cannon: 12, pistol: 40, gren: 6, trap: 6 }, drop: .3, trickle: 11, maxItems: 5,
  enemies: () => rats, ey: () => 0, floor: () => 0, hit: sceneHit, hurtP: n => hurtPlayer(n),
  spots: () => [0, 1, 2, 3, 4, 5, 6, 7].map(i => ({ x: Math.cos(i * .785 + .4) * (i % 2 ? 3 : 4.8), y: 0, z: Math.sin(i * .785 + .4) * (i % 2 ? 3 : 4.8) })),
  placed: () => [['musket', 2, 0, -2], ['popgun', -2, 0, -2], ['gren', 0, 0, 3]],
  grenades: true, startGren: 3, traps: true, startTraps: 3
};
""", [
    ("function startReload() { const G_ = gunDef(); if (G_.melee || P.reload > 0 || P.mags[P.gun] === G_.mag || state !== 'play') return;",
     "function startReload() { const G_ = gunDef(); if (G_.melee || P.reload > 0 || P.mags[P.gun] === G_.mag || state !== 'play') return; if (!KIT.canReload(P.gun)) { KIT.dry(P.gun); return; }"),
    ("P.reload = 0; P.mags[P.gun] = gunDef().mag;", "P.reload = 0; P.mags[P.gun] += KIT.take(P.gun, gunDef().mag - P.mags[P.gun]);"),
    ("  if (!quiet && Math.random() < .12) dropPlum(e.x, e.z);\n", "  if (!quiet && Math.random() < .12) dropPlum(e.x, e.z);\n  if (!quiet) KIT.drop(e);\n"),
    ("  ['startS', 'endS', 'pauseS'].forEach(i => $(i).hidden = true); $('hud').hidden = false;\n",
     "  ['startS', 'endS', 'pauseS'].forEach(i => $(i).hidden = true); $('hud').hidden = false;\n  KIT.reset();\n"),
    ("function update(dt) {\n", "function update(dt) {\n  KIT.update(dt);\n"),
    ("  $('ammoN').textContent = gunDef().melee ? '' : P.mags[P.gun] + ' / ' + gunDef().mag;\n",
     "  $('ammoN').textContent = gunDef().melee ? '' : P.mags[P.gun] + ' / ' + gunDef().mag;\n  KIT.hud();\n"),
  ]),
  'clara': ('snow-forest.html', r"""const KIT_CFG = {
  guns: ['musket'], has: () => true, cur: () => 'musket', mag: () => P.ammo,
  start: { musket: 32 }, cap: { musket: 48 }, drop: .35, trickle: 14, maxItems: 2, reach: 3, ignoreY: true,
  enemies: () => targets().map(t => ({ x: t.p.x, y: t.p.y - .6, z: t.p.z, r: t.r, dying: false, t })),
  hurt: (e, n) => { for (let k = 0; k < Math.max(1, Math.round(n / 2)); k++) e.t.hit(e.t.p.clone()); },
  vel: () => ({ x: P.vx || 0, z: P.vz || 0 }),
  // Clara tosses presents from the sleigh, and dropped ones bounce along to you
  spots: () => [{ x: sleigh.x, y: 2, z: sleigh.z }],
  follow: (it, dt) => { const k = Math.min(1, dt * 2.5); it.x += (P.vx || 0) * dt + (P.x - it.x) * k; it.z += (P.vz || 0) * dt + (P.z - it.z) * k; },
  grenades: true, startGren: 2, traps: false
};
""", [
    ("function startReload() { if (P.reload > 0 || P.ammo === 8 || state !== 'play') return;",
     "function startReload() { if (P.reload > 0 || P.ammo === 8 || state !== 'play') return; if (!KIT.canReload('musket')) { KIT.dry('musket'); return; }"),
    ("P.reload = 0; P.ammo = 8;", "P.reload = 0; P.ammo += KIT.take('musket', 8 - P.ammo);"),
    ("  ratDeath(r.g, (S.wx || 0) * .6, (S.wz || 0) * .6);\n", "  ratDeath(r.g, (S.wx || 0) * .6, (S.wz || 0) * .6);\n  KIT.drop({ x: wp.x, y: 0, z: wp.z });\n"),
    ("  if (S.kind !== 'ram' && Math.random() < .3) dropPlum(S.g.position.x, S.g.position.z);\n",
     "  if (S.kind !== 'ram' && Math.random() < .3) dropPlum(S.g.position.x, S.g.position.z);\n  KIT.drop({ x: S.g.position.x, y: 0, z: S.g.position.z });\n"),
    ("  ['startS', 'endS', 'pauseS'].forEach(i => $(i).hidden = true); $('hud').hidden = false;\n",
     "  ['startS', 'endS', 'pauseS'].forEach(i => $(i).hidden = true); $('hud').hidden = false;\n  KIT.reset(); if (cp && cp.kit) KIT.restore(cp.kit);\n"),
    ("checkpoint = { s: BAR_S - 13, hp: sleigh.hp, wrecked, time };", "checkpoint = { s: BAR_S - 13, hp: sleigh.hp, wrecked, time, kit: KIT.snap() };"),
    ("ratDeath(f.g); if (Math.random() < .35) dropPlum(f.x, f.z); }", "ratDeath(f.g); if (Math.random() < .35) dropPlum(f.x, f.z); KIT.drop({ x: f.x, y: 0, z: f.z }); }"),
    ("  $('ammoN').textContent = P.ammo;\n}\nfunction saveBest() { try { localStorage.setItem('nutcracker-snow-best'", "  $('ammoN').textContent = P.ammo;\n  KIT.hud();\n}\nfunction saveBest() { try { localStorage.setItem('nutcracker-snow-best'"),
    ("function update(dt) {\n", "function update(dt) {\n  KIT.update(dt);\n"),
  ]),
}

def patch(name):
    fname, cfg, edits = LEVELS[name]
    p = src / fname
    s = p.read_text(encoding='utf-8')
    if B not in s:
        for a, b in edits:
            assert s.count(a) == 1, (name, a[:70], s.count(a))
            s = s.replace(a, b)
        i = s.index('function frame(')
        s = s[:i] + B + '\n' + E + '\n' + s[i:]
    a, b = s.index(B), s.index(E) + len(E)
    s = s[:a] + B + '\n' + cfg + KIT + 'window.__kit = KIT;\n' + E + s[b:]
    p.write_text(s, encoding='utf-8')
    print('patched', fname)

for n in sys.argv[1:] or LEVELS:
    patch(n)
