/* Mission 3, Inside the Clock: settings, text and tuning. The level's code is in level.js. */
const LEVEL = {
  id: 'clock', bestKey: 'nutcracker-clock-best', music: 'chinese',
  grunt: 'mouse', // the melee grunt's body here: 'mouse' or 'rat' (only the model changes; its numbers are in tuning/foes.js)
  // no log depth here: the clock's decals rely on polygon offset, and a far plane of 90 keeps depth fine enough
  render: { bg: 0x0d0805, fog: [0x0d0805, 10, 64], far: 90, logDepth: false },
  text: {
    kicker: 'Mission 3: midnight', title: 'Inside the Clock',
    story: "You squeezed out of the walls beside the grandfather clock's face. The mice have jammed it in three places at one minute to midnight. Free it bit by bit and follow it all the way down.",
    goals: ['Free the hands behind the dial, then run the chime gallery under the hammers.', 'Unjam the escapement and ride the lantern wheel into the works.',
      'Free the great wheel and ride the falling weights down as midnight strikes.', "Cut loose the mice's barricade, beat the Tinker Rat and open their hatch."],
    play: 'Climb in', again: 'Try again', pause: 'The clock is waiting.',
    bestHint: 'Long drops hurt. Checkpoints wait after the escapement, the great wheel and the barricade.'
  },
  hud: { hp: 'Nutcracker', boss: 'The Tinker Rat', score: 'Score', obj: true, arrow: true, weapons: true },
  actions: ['sights', 'jump', 'reload', 'melee', 'use', 'crouch', 'grenade', 'trap'],
  labels: { use: 'PRY' },
  help: { crouch: 'crouch: quieter, and hidden beside the crates', use: 'pry the jams, open the hatch', jump: 'hop between weights', swap: 'musket, cork shotgun, sabre, and the peppermint repeater once you find it', melee: 'jab with the bayonet' },
  arsenal: { guns: ['musket', 'popgun', 'sabre', 'pep'], has: ['musket', 'popgun', 'sabre'] },
  kit: { start: { musket: 16, popgun: 12 }, drop: .3, trickle: 35, maxItems: 3, grenades: 2, traps: 1 },
  cpHp: 80
};
