/* Mission 1, Midnight Parlor: settings, text and tuning. The level's code is in level.js. */
const LEVEL = {
  id: 'parlor', bestKey: 'nutcracker-best', music: 'reedflutes',
  grunt: 'mouse', // the melee grunt's body here: 'mouse' or 'rat' (only the model changes; its numbers are in tuning/foes.js)
  render: { bg: 0x0b1026, fog: [0x0b1026, 35, 165] },
  text: {
    title: 'Nutcracker: Midnight Parlor',
    story: "The clock strikes twelve and the parlor grows huge around you. The Mouse King's army is pouring out of the walls. Hold the rug, soldier.",
    play: 'March!', again: 'March again', pause: 'The mice are waiting.',
    bestHint: 'Five waves. The last one brings the King.',
    bestLine: b => `Best score on ${DIFF.name}: ${b.toLocaleString()}. Five waves, and the last one brings the King.`
  },
  hud: { hp: 'Nutcracker', boss: 'The Mouse King', score: 'Wave <span id="waveN">1</span> of 5' },
  actions: ['sights', 'jump', 'reload', 'melee'],
  help: { jump: 'hop onto blocks and drums', melee: 'jab with the bayonet' },
  arsenal: { guns: ['musket'] },
  kit: { start: { musket: 24 }, drop: .3, trickle: 15, maxItems: 4 },
  player: { z: 26 },
  // mice: hp, speed, melee damage, points, size, fur colour (the grunt's come from tuning/foes.js)
  types: {
    mouse: gruntType(), // the melee grunt: the same in every mission (tuning/foes.js)
    scout: { hp: 1, spd: 8.6, dmg: 5, pts: 75, s: .75, col: ROLE_COL.runner },
    gunner: shooterType({ ranged: 1 }), // the musket mouse: the same in every mission (tuning/foes.js); here it never bites
    captain: captainType({ ranged: 1 }), // its captain: gold fringe, bursts of three
    rat: bruteType(), // the brute rat: the same in every mission (tuning/foes.js)
    king: { hp: 70, spd: 2.6, dmg: 25, pts: 5000, s: 3, col: 0x56505e, ranged: 1, boss: 1 }
  },
  // half as many mice again as before the shared grunt: it now falls to one musket ball instead of two, but runs faster
  waves: [
    { mouse: 9 }, { mouse: 12, scout: 4 }, { mouse: 12, gunner: 3, rat: 2 },
    { mouse: 15, scout: 5, gunner: 3, captain: 1, rat: 3 }, { king: 1, mouse: 9, scout: 4, gunner: 2 }
  ],
  waveNames: ['Scouts at the baseboard', 'Quick feet', 'The musket mice', 'The whole regiment', 'The Mouse King'],
  plumChance: .18, aliveMax: 11
};
