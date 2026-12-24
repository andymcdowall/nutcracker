/* Mission 1, The Christmas Party: settings, text and tuning. The level's code is in level.js, the game's opening in opening.js. */
const LEVEL = {
  id: 'party', bestKey: 'nutcracker-party-best', music: 'flowers',
  grunt: 'mouse', // the melee grunt's body here: 'mouse' or 'rat' (only the model changes; its numbers are in tuning/foes.js)
  // no log depth here: the dancers' shadows are decals that rely on polygon offset
  render: { bg: 0x2a150a, fog: [0x3a2010, 70, 440], fov: 76, near: .12, far: 620, logDepth: false },
  speedScale: 1.15, // the room is big for a toy: a little quicker on your feet here
  text: {
    kicker: 'Mission 1: the party', title: 'The Christmas Party',
    story: "Fritz broke you, Drosselmeyer mended you, and Clara tucked you into her doll's bed under the tree. Now the guests are waltzing, they're giants, and they can't see you. The Rat King's mice are using the music for cover.",
    goals: ['Your sabre is all you have. Fight your way across the room to the punch table and get your musket back.', 'Cross back over the dance floor to the Christmas tree. Wherever a shadow falls, a shoe is coming down.', 'Stop the miners gnawing the tree, then beat the Rat Major.'],
    play: 'Join the party', again: 'Try again', pause: 'The music is waiting.',
    bestHint: 'Ammo is short. Presents hold more, matched to the color of each gun, and rats drop a few.'
  },
  hud: { hp: 'Nutcracker', boss: 'The Rat Major', score: 'Score', obj: true, arrow: true, weapons: true },
  actions: ['sights', 'jump', 'reload', 'melee', 'crouch', 'grenade', 'trap'],
  help: { crouch: 'crouch: quieter, and hidden under the armchair or beside presents and settees', swap: 'sabre, and your musket once you get it back', melee: 'quick sabre slash' },
  arsenal: { guns: ['musket', 'sabre'], has: ['sabre'] },
  // presents are drawn bigger here: the parlor floor is huge and you are toy-sized
  kit: { start: { musket: 16 }, drop: .3, maxItems: 4, grenades: 1, traps: 1, size: 1.7, reach: 1.9 },
  cpHp: 80
};
