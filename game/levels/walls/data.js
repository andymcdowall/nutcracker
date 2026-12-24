/* Mission 2, Inside the Walls: settings, text and tuning. The level's code is in level.js. */
const LEVEL = {
  id: 'walls', bestKey: 'nutcracker-walls-best', music: 'sugarplum',
  grunt: 'mouse', // the melee grunt's body here: 'mouse' or 'rat' (only the model changes; its numbers are in tuning/foes.js)
  render: { bg: 0x120b07, fog: [0x120b07, 5, 42], far: 200 },
  text: {
    kicker: 'Mission 2: the sugar cache', title: 'Inside the Walls',
    story: "The mice ran from the party into the walls, where they've been hauling the house's sugar to feed the Rat King's army. Slip through the hole behind the baseboard and break their supply. Their tunnels wind up and down inside the wall, up toward the old grandfather clock.",
    goals: ['Find the sugar cache deep in the warren.', 'Plant a firecracker on each of the three sugar stacks.', 'Run! You have 60 seconds to get out of the walls before it all goes up.'],
    play: 'Slip inside', again: 'Try again', pause: 'The warren is waiting.',
    bestHint: 'Sleeping mice stay asleep if you keep your shots away from them.'
  },
  hud: { hp: 'Nutcracker', boss: 'The Sugar Warden', score: 'Score', obj: true, arrow: true },
  actions: ['sights', 'jump', 'reload', 'melee', 'use', 'crouch', 'grenade', 'trap'],
  labels: { use: 'PLANT' },
  help: { crouch: 'crouch: quieter, and hidden beside sugar sacks and spools', use: 'set a firecracker on a sugar stack', swap: 'musket, sabre, and the cork shotgun once you find it', melee: 'jab with the bayonet' },
  arsenal: { guns: ['musket', 'popgun', 'sabre'], has: ['musket', 'sabre'] },
  kit: { start: { musket: 16, popgun: 8 }, drop: .3, trickle: 45, maxItems: 3, grenades: 1, traps: 1 },
  cpHp: 60
};
