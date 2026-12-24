/* Mission 8: The Rat King Returns, in the forest clearing where the angels open the portal. Settings, text and tuning; the level's code is in level.js. */
const LEVEL = {
  id: 'finale', bestKey: 'nutcracker-finale-best', music: 'battlescene',
  grunt: 'rat', // the melee grunt's body here: 'mouse' or 'rat' (only the model changes; its numbers are in tuning/foes.js)
  render: { bg: 0x0b1226, fog: [0x0b1226, 45, 190], far: 520 },
  text: {
    kicker: 'Mission 8: the portal clearing', title: 'The Rat King Returns',
    story: "The angels have opened the portal to the Land of Sweets in the forest clearing. But before Clara can cross, the last rats crept back, and their dark magic has raised the Rat King from his ashes.",
    goals: ['Keep the portal open: if the rats chew through it, it closes for good and Clara can never cross.', 'Smash the three cursed cheese idols to break his ward, then bring him down.', 'Ammo is short: open the presents the angels left in the snow for more bullets, ornament grenades and rat traps.'],
    play: 'Through the portal', again: 'Try again', pause: 'The Rat King is waiting.',
    bestHint: 'If the rats chew through the portal, it closes for good.'
  },
  hud: { hp: 'Nutcracker', score: 'Score', weapons: true },
  actions: ['sights', 'jump', 'reload', 'melee', 'grenade', 'trap'],
  help: { swap: 'musket, cork shotgun, sabre, peppermint repeater, toy cannon, silenced pistol' },
  arsenal: { guns: ['musket', 'popgun', 'sabre', 'pep', 'cannon', 'pistol'], has: ['musket', 'popgun', 'sabre', 'pep', 'cannon', 'pistol'] },
  kit: { start: { musket: 40, popgun: 18, pep: 80, cannon: 6, pistol: 20 }, drop: .22, trickle: 6, maxItems: 12, size: 1.2, grenades: 3, traps: 3 },
  cpHp: 85,
  portalHp: 200 // the portal's health (100 until Dec 24); it mends .8 a second while nothing chews it
};
