/* Mission: The Great Battle under the tree. Settings, text and tuning; the level's code is in level.js. */
const LEVEL = {
  id: 'battle', bestKey: 'nutcracker-battle-best', music: 'march',
  grunt: 'rat', // the melee grunt's body here: 'mouse' or 'rat' (only the model changes; its numbers are in tuning/foes.js)
  render: { bg: 0x0b0710, fog: [0x0b0710, 36, 135] },
  text: {
    kicker: "Mission 4: the Nutcracker's army against the Rat King", title: 'The Great Battle',
    story: "Midnight in the dark parlor. Clara has shrunk to toy size, the toys have woken, and the Rat King's army is pouring out of the mouse holes. Hold the line, keep Clara from being carried off, and bring the king down.",
    goals: ['Hold the line, then storm the rats\u2019 cannon.', 'Fall back and hold the toy fort against the counterattack and its battering ram.', 'Bring down the Rat King. His health bar is cut into six pieces, and one of his seven heads falls as each piece empties.'],
    play: 'Sound the charge', again: 'Try again', pause: 'The armies hold their breath.',
    bestHint: 'Order your soldiers to advance, hold or rally to you. Blast the tall block tower to bring it down on the rats.'
  },
  hud: { hp: 'Nutcracker', boss: 'The Rat King', score: 'Score', obj: true, weapons: true },
  actions: ['sights', 'jump', 'reload', 'melee', 'grenade', 'trap'],
  // orders: the phone button cycles through them; the keyboard has one key each
  buttons: [{ act: 'order', label: 'ORDER' }, { act: 'advance', key: 'KeyF', phone: false }, { act: 'holdLine', key: 'KeyX', phone: false }, { act: 'rally', key: 'KeyC', phone: false }],
  help: { swap: 'musket, cork shotgun, sabre, peppermint repeater, and the toy cannon once you grab it', melee: 'jab with the bayonet', extra: [['F / X / C', 'ORDER', 'order your soldiers to advance, hold the line, or rally to you']] },
  arsenal: { guns: ['musket', 'popgun', 'sabre', 'pep', 'cannon'], has: ['musket', 'popgun', 'sabre', 'pep'] },
  kit: { start: { musket: 24, popgun: 12, pep: 60 }, drop: .12, maxItems: 8, grenades: 2, traps: 2, size: 1.5, reach: 1.6 },
  cpHp: 80
};
