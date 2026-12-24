/* Mission 7: The Snow Forest, a last stand in the clearing while the angels open the portal. Settings, text and tuning; the level's code is in level.js. */
const LEVEL = {
  id: 'stand', bestKey: 'nutcracker-stand-best', music: 'arabian',
  grunt: 'rat', // the melee grunt's body here: 'mouse' or 'rat' (only the model changes; its numbers are in tuning/foes.js)
  render: { bg: 0x03050b, fog: [0x03050b, 7, 34] },
  mission: 200, // seconds until the angels have the portal open
  text: {
    kicker: 'Mission 7: hold the clearing', title: 'The Snow Forest',
    story: "Night has fallen on the clearing and the Rat King's rats are in the trees. Behind you the angels are singing the portal to the Land of Sweets open, and it takes them all night. Four torches and one prince. Keep the torches burning until the portal opens.",
    goals: ["You can't see far in the dark. Snow fairies fly out to light the snow, and any rat standing in that light throws a long black shadow.", 'Call a fairy yourself when one is ready.', 'If a rat snuffs a torch, stand next to it to light it again. Lose all four and the dark takes you.'],
    play: 'Light the torches', again: 'Stand again', pause: 'Something is moving in the trees.',
    bestHint: 'If a rat snuffs a torch, stand next to it to light it again.'
  },
  hud: { hp: 'Nutcracker', score: 'Score', weapons: true },
  actions: ['sights', 'jump', 'reload', 'melee', 'use', 'grenade', 'trap'],
  labels: { use: 'FAIRY' },
  help: { use: 'call a snow fairy to light the snow ahead', swap: 'every weapon you have found so far', melee: 'jab with the bayonet' },
  arsenal: { guns: ['musket', 'popgun', 'sabre', 'pep', 'cannon', 'pistol'] },
  kit: { start: { musket: 32, popgun: 18, pep: 72, cannon: 6, pistol: 20 }, drop: .3, trickle: 11, maxItems: 5, grenades: 3, traps: 3 }
};
