/* Tuning: every weapon, the same in every mission. A mission only says which ones you carry and how much spare ammo you start with.
   mag: rounds per load   cd: seconds between shots   dmg: damage per hit (a plain mouse has 2 hp)   reload: seconds
   spread: hip-fire wobble before the sights and range rules in engine/arms.js   range: how far it stays accurate
   noise: how far away enemies hear it   ammo: what its presents hold   give: ammo in one present   cap: most spare ammo you can carry
   fall: [start, end, least] damage falloff with distance (shotgun only)   scope: looking down its sights shows a scope */
const TUNE_WEAPONS = {
  musket: { name: 'musket', kind: 'shot', mag: 8, cd: .27, dmg: 1, reload: 1.15, spread: .012, range: 45, noise: 24, sound: 'musket',
    ammo: 'musket balls', give: 8, cap: 40, paper: 0xc8102e, kick: 1, shake: .05, tracer: 0xffe0a0 },
  popgun: { name: 'cork shotgun', kind: 'pellets', mag: 6, cd: .62, dmg: .45, pellets: 7, reload: 1.6, spread: .075, range: 14, noise: 18, sound: 'shotgun',
    fall: [5, 20, .25], ammo: 'cork shells', give: 6, cap: 30, paper: 0x1f7a3a, kick: 1.3, shake: .09, push: 1.6 },
  sabre: { name: 'sabre', kind: 'melee', dmg: 2, reach: 3.3, arc: .1, push: 11, swing: .32, cd: .45, noise: 4 },
  pep: { name: 'peppermint repeater', kind: 'shot', auto: 1, mag: 36, cd: .08, dmg: .4, reload: 1.9, spread: .03, range: 24, noise: 20, sound: 'smg',
    ammo: 'peppermints', give: 36, cap: 144, paper: 0xff8fb8, kick: .4, shake: .02, tracer: 0xff8a9a, mint: 1 },
  cannon: { name: 'toy cannon', kind: 'lob', mag: 3, cd: 1, dmg: 7, splash: 4, reload: 2.3, range: 1e9, noise: 45, sound: 'cannon',
    ammo: 'cannonballs', give: 3, cap: 12, paper: 0xe8b84a, kick: 1.8, shake: .14, speed: 26, lift: 4 },
  pistol: { name: 'silenced pistol', kind: 'shot', mag: 10, cd: .28, dmg: 2, reload: 1.3, spread: .008, range: 20, noise: 5, sound: 'pistol', scope: 1,
    ammo: 'pistol rounds', give: 10, cap: 40, paper: 0x3a3d46, kick: .8, shake: .03, tracer: 0xffd0d0, quiet: 1 }
};
const TUNE_THROWN = {
  gren: { name: 'ornament', plural: 'ornaments', give: 1, cap: 5, radius: 4, dmg: 7, paper: 0x2a4fb0, fuse: 1.35, landFuse: .6, speed: 15, up: 4.5 },
  trap: { name: 'rat trap', plural: 'rat traps', give: 1, cap: 5, dmg: 10, paper: 0x8a2fbf, speed: 9, up: 3, most: 6 },
  plum: { heal: 25, life: 20 }  // sugar plums dropped by enemies
};
/* hip fire is this many times looser than the base spread, and looking down the sights this many times tighter */
const TUNE_AIM = { hip: 2.2, ads: .45, zoom: 22, scopeFov: 26, slowLook: .55, assist: .085, assistPellets: .12 };
/* what a present dropped by a beaten enemy holds: each gun you own is weighted by how empty its spare ammo is (1.6 empty, .6 full),
   and the gun in your hand when the enemy fell gets killGun more on top, so it tends to refill what you're using */
const TUNE_DROPS = { killGun: 1.2 };
