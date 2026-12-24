/* engine/viewmodels.js: the weapons you see in your hands, one model per weapon in tuning/weapons.js.
   VM[name] is each model's group; weapons.js shows the one in hand and animates it. */
const GUNPOS = new THREE.Vector3(.3, -.3, -.55), SABREPOS = new THREE.Vector3(.36, -.38, -.5);
const VM = {};
const vmMat = {
  wood: M(0x6a2a18, { roughness: .45, map: LOOK.tex.grain }), steel: M(0x2b2f3a, { metalness: .75, roughness: .3, envMapIntensity: 1.3 }), bright: M(0xdfe6f2, { metalness: .85, roughness: .18, envMapIntensity: 1.5 }),
  gold: M(0xe8b84a, { metalness: .9, roughness: .28, envMapIntensity: 1.4 }),
  red: new THREE.MeshPhysicalMaterial({ color: 0xa8102a, roughness: .45, clearcoat: 1, clearcoatRoughness: .08, map: LOOK.tex.grain, envMapIntensity: .6 }), cuff: M(0xf3ead6, { roughness: .8 }) // lacquered sleeve, cotton glove
};
function vmArm(g) { // the nutcracker's arm: a round red wooden sleeve with gold braid at the cuff, and a white glove on the grip
  const sl = mesh(new THREE.CylinderGeometry(.09, .11, .5, 24), vmMat.red, .08, -.1, .3, g); sl.rotation.x = Math.PI / 2 + .3;
  const br = mesh(new THREE.CylinderGeometry(.1, .1, .07, 12), vmMat.gold, .055, -.04, .08, g); br.rotation.x = Math.PI / 2 + .3;
  const st = mesh(new THREE.TorusGeometry(.095, .014, 5, 14), vmMat.gold, .065, -.07, .18, g); st.rotation.x = .3; // a stripe of braid
  const gl = mesh(new THREE.SphereGeometry(.075, 20, 14), vmMat.cuff, .03, -.01, .0, g); gl.scale.set(1, .85, 1.25);
}
function vmGroup(name, pos = GUNPOS) { const g = new THREE.Group(); g.position.copy(pos); g.visible = false; vmScene.add(g); VM[name] = g; return g; }
// musket with a bayonet
{
  const g = vmGroup('musket');
  const barrel = mesh(new THREE.CylinderGeometry(.03, .036, .95, 8), vmMat.steel, 0, .04, -.38, g); barrel.rotation.x = Math.PI / 2;
  mesh(new THREE.BoxGeometry(.085, .11, .7), vmMat.wood, 0, -.01, -.02, g);
  mesh(new THREE.BoxGeometry(.09, .18, .2), vmMat.wood, 0, -.08, .3, g);
  [-.7, -.45, -.2].forEach(z => { const r = mesh(new THREE.CylinderGeometry(.05, .05, .035, 8), vmMat.gold, 0, .03, z, g); r.rotation.x = Math.PI / 2; });
  mesh(new THREE.BoxGeometry(.012, .035, .36), vmMat.bright, .045, 0, -1.0, g);
  const tip = mesh(new THREE.ConeGeometry(.02, .08, 4), vmMat.bright, .045, 0, -1.21, g); tip.rotation.x = -Math.PI / 2;
  vmArm(g);
}
const flashMesh = mesh(new THREE.OctahedronGeometry(.11), new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: .95 }), 0, .04, -.93, VM.musket);
flashMesh.scale.set(1, 1, 2.2); flashMesh.visible = false;
// cork shotgun: a toy pump gun that blasts a handful of corks
let vmCork, vmPump;
function buildPopgun(g, withArm) {
  const blue = M(0x2f6fdf, { roughness: .5 }), yel = M(0xf2c230, { roughness: .5 }), corkM = M(0xc08a50);
  const b = mesh(new THREE.CylinderGeometry(.075, .085, .62, 12), blue, 0, .04, -.3, g); b.rotation.x = Math.PI / 2;
  [-.55, -.1].forEach(z => { const r = mesh(new THREE.CylinderGeometry(.09, .09, .045, 12), yel, 0, .04, z, g); r.rotation.x = Math.PI / 2; });
  const c = new THREE.Group(); c.position.set(0, .04, -.62); g.add(c);
  [[0, 0], [.035, .03], [-.035, .03], [.03, -.03], [-.03, -.03]].forEach(([x, y]) => { const k = mesh(new THREE.CylinderGeometry(.03, .026, .07, 8), corkM, x, y, 0, c); k.rotation.x = Math.PI / 2; });
  const pump = new THREE.Group(); pump.position.set(0, -.06, -.3); g.add(pump);
  mesh(new THREE.BoxGeometry(.1, .07, .2), M(0xd4213a), 0, 0, 0, pump);
  [-.06, 0, .06].forEach(z => mesh(new THREE.BoxGeometry(.104, .074, .015), yel, 0, 0, z, pump));
  mesh(new THREE.BoxGeometry(.1, .12, .32), yel, 0, -.01, .07, g);
  const grip = mesh(new THREE.BoxGeometry(.07, .2, .09), M(0xd4213a), 0, -.14, .17, g); grip.rotation.x = -.3;
  if (withArm) vmArm(g);
  return { c, pump };
}
{ const r = buildPopgun(vmGroup('popgun'), true); vmCork = r.c; vmPump = r.pump; }
// sabre, held in the right hand
const sabre = new THREE.Group();
{
  const g = vmGroup('sabre', SABREPOS); g.add(sabre);
  mesh(new THREE.CylinderGeometry(.085, .1, .4, 12), vmMat.red, 0, -.04, .16, g).rotation.x = Math.PI / 2 + .3;
  mesh(new THREE.CylinderGeometry(.092, .092, .06, 12), vmMat.gold, 0, -.01, .0, g).rotation.x = Math.PI / 2 + .3;
  mesh(new THREE.BoxGeometry(.12, .11, .12), vmMat.cuff, 0, 0, 0, sabre);
  mesh(new THREE.BoxGeometry(.16, .03, .06), vmMat.gold, 0, .06, 0, sabre);
  const guard = mesh(new THREE.TorusGeometry(.07, .012, 4, 8, Math.PI), vmMat.gold, -.04, .04, 0, sabre); guard.rotation.y = -Math.PI / 2;
  const blade = mesh(new THREE.BoxGeometry(.018, .78, .045), vmMat.bright, 0, .46, -.02, sabre); blade.rotation.x = -.06;
  mesh(new THREE.ConeGeometry(.024, .1, 4), vmMat.bright, 0, .89, -.05, sabre);
}
sabre.rotation.set(-.9, 0, .25);
const swishM = new THREE.MeshBasicMaterial({ color: 0xdfe9ff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
const swishFx = mesh(new THREE.RingGeometry(.5, .95, 20, 1, -.3, 2.2), swishM, 0, -.05, -.9, vmScene); swishFx.visible = false;
// peppermint repeater: three spinning candy-striped barrels and a peppermint drum
const vmSpin = new THREE.Group();
{
  const g = vmGroup('pep');
  const caneM = new THREE.MeshStandardMaterial({ map: stripeTex(), roughness: .45 }), mintM = new THREE.MeshStandardMaterial({ map: mintTex, roughness: .4 });
  vmSpin.position.set(0, .04, -.45); g.add(vmSpin);
  for (let k = 0; k < 3; k++) { const a = k * 2.094, b = mesh(new THREE.CylinderGeometry(.026, .026, .62, 8), caneM, Math.cos(a) * .05, Math.sin(a) * .05, 0, vmSpin); b.rotation.x = Math.PI / 2; }
  const ring = mesh(new THREE.CylinderGeometry(.09, .09, .03, 12), M(0xd4213a), 0, 0, -.28, vmSpin); ring.rotation.x = Math.PI / 2;
  mesh(new THREE.BoxGeometry(.13, .14, .34), M(0xf3ead6, { roughness: .5 }), 0, .02, -.04, g);
  const drum = mesh(new THREE.CylinderGeometry(.13, .13, .06, 18), mintM, -.1, -.03, -.08, g); drum.rotation.z = Math.PI / 2;
  const grip = mesh(new THREE.BoxGeometry(.07, .2, .09), M(0xd4213a), 0, -.14, .14, g); grip.rotation.x = -.3;
  vmArm(g);
}
// toy cannon: brass barrel with the next ball showing in the muzzle
let vmBall;
{
  const g = vmGroup('cannon');
  const brass = M(0xc9a040, { metalness: .7, roughness: .3 });
  const b = mesh(new THREE.CylinderGeometry(.095, .13, .72, 14), brass, 0, .05, -.32, g); b.rotation.x = Math.PI / 2;
  mesh(new THREE.TorusGeometry(.1, .025, 6, 14), brass, 0, .05, -.68, g);
  vmBall = mesh(new THREE.SphereGeometry(.075, 10, 8), M(0x15151a, { metalness: .5, roughness: .4 }), 0, .05, -.64, g);
  const w = mesh(new THREE.CylinderGeometry(.12, .12, .04, 12), vmMat.red, .14, -.05, -.12, g); w.rotation.z = Math.PI / 2;
  mesh(new THREE.BoxGeometry(.1, .13, .3), M(0x6a3a1a), 0, -.03, .12, g);
  vmArm(g);
}
// scoped silenced pistol: slide, suppressor, grip and a little brass scope
{
  const g = vmGroup('pistol');
  const black = M(0x1e2026, { metalness: .6, roughness: .35 }), dark = M(0x34373f, { metalness: .5, roughness: .4 });
  mesh(new THREE.BoxGeometry(.07, .08, .3), black, 0, .02, -.18, g);
  const sup = mesh(new THREE.CylinderGeometry(.03, .03, .26, 10), dark, 0, .02, -.46, g); sup.rotation.x = Math.PI / 2;
  const grip = mesh(new THREE.BoxGeometry(.06, .15, .08), black, 0, -.08, -.08, g); grip.rotation.x = -.25;
  const sc = mesh(new THREE.CylinderGeometry(.025, .025, .16, 10), vmMat.gold, 0, .095, -.16, g); sc.rotation.x = Math.PI / 2;
  [-.24, -.08].forEach(z => { const r = mesh(new THREE.CylinderGeometry(.034, .03, .03, 10), vmMat.gold, 0, .095, z, g); r.rotation.x = Math.PI / 2; });
  vmArm(g);
}
// an ornament held in the left hand while you throw one
const vmOrn = new THREE.Group(); vmScene.add(vmOrn); vmOrn.visible = false;
mesh(new THREE.SphereGeometry(.09, 12, 10), M(0xd4213a, { metalness: .6, roughness: .2, flatShading: false }), 0, 0, 0, vmOrn);
mesh(new THREE.CylinderGeometry(.03, .03, .04, 8), vmMat.gold, 0, .1, 0, vmOrn);
mesh(new THREE.BoxGeometry(.12, .12, .3), vmMat.red, 0, -.1, .2, vmOrn);
