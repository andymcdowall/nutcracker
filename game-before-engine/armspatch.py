"""Put the shared arms module (arms.js: gun sounds, Z iron sights, hip-fire spread, range falloff, aiming arcs)
into a mission's SOURCE file. The block between the ARMS markers is replaced with arms.js each run; the hook
edits in each mission's own code are made once. Usage: python3 armspatch.py [parlor walls clara stand guerrilla finale party]"""
import pathlib, sys
here = pathlib.Path(__file__).resolve().parent
src = here.parent
ARMS = (here / 'arms.js').read_text(encoding='utf-8')
B, E = '/* ARMS-BEGIN */', '/* ARMS-END */'
TURN = ("function turn(dx, dy) {", "function turn(dx, dy) { dx *= ARMS.sens(); dy *= ARMS.sens();")
UPD = ("  KIT.update(dt);\n", "  KIT.update(dt);\n  ARMS.update(dt);\n")
LEVELS = {
  'parlor': ('index.html', """const ARMS_CFG = { cur: () => 'musket', enemies: () => mice, center: e => ({ x: e.x, y: .8 * e.T.s, z: e.z }), hit: sceneHit };
""", [TURN, UPD,
    ("  sfx.shot(); flashMesh.visible = true; flashMesh.rotation.z = Math.random() * 3; flashL.intensity = 2.5;", "  ARMS.sound('musket'); flashMesh.visible = true; flashMesh.rotation.z = Math.random() * 3; flashL.intensity = 2.5;"),
    ("  const sp = .012; dirV.x", "  const sp = ARMS.spread('musket', .012, ARMS.aimDist(o, dirV)); dirV.x"),
  ]),
  'walls': ('walls.html', """const ARMS_CFG = { cur: () => P.gun, enemies: () => mice, center: e => ({ x: e.x, y: e.fy + .8 * e.T.s, z: e.z }), hit: sceneHit };
""", [TURN, UPD,
    ("  if (!shotgun) { sfx.shot(); flashMesh.visible", "  if (!shotgun) { ARMS.sound(P.gun); flashMesh.visible"),
    ("  else { sfx.bigPop(); vmCork.visible = false;", "  else { ARMS.sound(P.gun); vmCork.visible = false;"),
    ("  const hits = new Map(), pd = new THREE.Vector3();\n", "  const hits = new Map(), pd = new THREE.Vector3(), aimD = ARMS.aimDist(o, dirV);\n"),
    ("    const sp = G_.spread; pd.copy(dirV);", "    const sp = ARMS.spread(P.gun, G_.spread, aimD); pd.copy(dirV);"),
    ("    damage(e, G_.dmg * h.n, h.at);", "    damage(e, G_.dmg * h.n * ARMS.falloff(P.gun, o.distanceTo(h.at)), h.at);"),
  ]),
  'clara': ('snow-forest.html', """const ARMS_CFG = { cur: () => 'musket', ownFov: true, enemies: () => targets().map(t => ({ x: t.p.x, y: t.p.y - .8, z: t.p.z })) };
""", [TURN, UPD,
    ("  sfx.shot(); flashMesh.visible = true; flashMesh.rotation.z = Math.random() * 3; flashL.intensity = 2.5;", "  ARMS.sound('musket'); flashMesh.visible = true; flashMesh.rotation.z = Math.random() * 3; flashL.intensity = 2.5;"),
    ("  const sp = .01; dirV.x", "  const sp = ARMS.spread('musket', .01, ARMS.aimDist(o, dirV)); dirV.x"),
  ]),
  'stand': ('snowforest.html', """const ARMS_CFG = { cur: () => P.gun, melee: g => g === 'sabre', enemies: () => rats, center: e => ({ x: e.x, y: .7 * e.T.s, z: e.z }), hit: sceneHit };
""", [UPD]),  # its fire() edits were made by hand: pistol swap, cannon arc
  'guerrilla': ('guerrilla.html', """const ARMS_CFG = { cur: () => P.gun, melee: g => g === 'sabre', fov: 74, spec: { sniper: { range: 22, sound: 'pistol', scope: 1 } },
  enemies: () => rats.filter(e => e.mode !== 'show'), center: e => ({ x: e.x, y: e.y + .7 * e.T.s, z: e.z }), hit: sceneHit,
  onAim: on => { P.scoped = on && P.gun === 'sniper'; scene.fog.far = P.scoped ? 85 : 46; } }; // the 'sniper' slot now holds the scoped silenced pistol
""", []),  # its edits were made by hand: pistol swap, shared sights, thrown traps, arcs
  'finale': ('finale.html', """const ARMS_CFG = { cur: () => P.gun, melee: g => g === 'sabre', fov: 74, spec: { cane: { range: 20, sound: 'pistol', scope: 1 }, mint: { range: 24, sound: 'smg' } },
  enemies: () => targets().filter(t => t.kind !== 'ward'), center: t => t.c, hit: sceneHit, onAim: on => { P.scope = on; } }; // the 'cane' slot now holds the scoped silenced pistol
""", []),  # its edits were made by hand: pistol swap, shared sights, thrown traps, arcs
  'party': ('party.html', """const ARMS_CFG = { cur: () => P.gun, melee: g => g === 'sabre', fov: 76, spec: { pepper: { range: 24, sound: 'smg' } },
  enemies: () => mice, center: e => ({ x: e.x, y: e.y + .8 * e.T.s, z: e.z }), hit: sceneHit };
""", []),  # its edits were made by hand: sights, thrown traps, arcs
  'battle': ('battle.html', """const ARMS_CFG = { cur: () => P.gun, melee: g => g === 'sabre', fov: 74, enemies: () => rats, center: e => ({ x: e.x, y: (e.y || 0) + .7 * e.T.s, z: e.z }), hit: sceneHit };
""", [TURN,
    ("function update(dt) {\n  time += dt;", "function update(dt) {\n  ARMS.update(dt);\n  time += dt;"),
    ("  if (shotgun) { sfx.bigPop(); vmCork.visible = false;", "  ARMS.sound(P.gun);\n  if (shotgun) { vmCork.visible = false;"),
    ("  else if (isPep) { sfx.pep(); spinV = 30; }", "  else if (isPep) { spinV = 30; }"),
    ("  else if (isCan) { sfx.cannon(); vmBall.visible = false; }", "  else if (isCan) { vmBall.visible = false; }"),
    ("  else { sfx.shot(); flashMesh.visible = true;", "  else { flashMesh.visible = true;"),
    ("  if (isTouch && !isCan) { // gentle aim assist on phones", "  if (isTouch && !isCan && !ARMS.aim) { // gentle aim assist on phones (from the hip)"),
    ("    const hits = new Map(), pd = new THREE.Vector3();\n", "    const hits = new Map(), pd = new THREE.Vector3(), aimD = ARMS.aimDist(o, dirV);\n"),
    ("      const sp = G_.spread; pd.copy(dirV);", "      const sp = ARMS.spread(P.gun, G_.spread, aimD); pd.copy(dirV);"),
    ("      else if (r.kp) hurtKing(G_.dmg, r.kp.part, end, true);", "      else if (r.kp) hurtKing(G_.dmg * ARMS.falloff(P.gun, r.t), r.kp.part, end, true);"),
    ("      damage(e, G_.dmg * h.n, h.at, true);", "      damage(e, G_.dmg * h.n * ARMS.falloff(P.gun, o.distanceTo(h.at)), h.at, true);"),
  ]),  # its toy cannon, grenades and traps were changed by hand: hold to aim on a shown arc, thrown traps, no cannon falloff
  'clock': ('clock.html', """const ARMS_CFG = { cur: () => P.gun, melee: g => g === 'sabre', fov: 74, enemies: () => mice, center: e => ({ x: e.x, y: e.y + .8 * e.T.s, z: e.z }), hit: sceneHit };
""", [TURN, UPD,
    ("  if (!shotgun) { sfx.shot(); flashMesh.visible", "  ARMS.sound(P.gun);\n  if (!shotgun) { flashMesh.visible"),
    ("  else { sfx.bigPop(); vmCork.visible = false;", "  else { vmCork.visible = false;"),
    ("  if (isTouch) { // gentle aim assist on phones: bend the aim toward a mouse", "  if (isTouch && !ARMS.aim) { // gentle aim assist on phones (from the hip): bend the aim toward a mouse"),
    ("  const hits = new Map(), pd = new THREE.Vector3(), cen = new THREE.Vector3();\n", "  const hits = new Map(), pd = new THREE.Vector3(), cen = new THREE.Vector3(), aimD = ARMS.aimDist(o, dirV);\n"),
    ("    const sp = G_.spread; pd.copy(dirV);", "    const sp = ARMS.spread(P.gun, G_.spread, aimD); pd.copy(dirV);"),
    ("    damage(e, G_.dmg * h.n, h.at);\n  }", "    damage(e, G_.dmg * h.n * ARMS.falloff(P.gun, o.distanceTo(h.at)), h.at);\n  }"),
  ]),
}

def patch(name):
    fname, cfg, edits = LEVELS[name]
    p = src / fname; s = p.read_text(encoding='utf-8')
    if B not in s:
        for a, b in edits:
            assert s.count(a) == 1, (name, a[:70], s.count(a))
            s = s.replace(a, b)
        i = s.index('function frame(')
        s = s[:i] + B + '\n' + E + '\n' + s[i:]
    a, b = s.index(B), s.index(E) + len(E)
    s = s[:a] + B + '\n' + cfg + ARMS + E + s[b:]
    p.write_text(s, encoding='utf-8'); print('arms ->', fname)

for n in sys.argv[1:] or LEVELS:
    patch(n)
