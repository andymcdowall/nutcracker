/* Mission 6: Behind Rat Lines, a stealth raid up the forest trail to take back the clearing where the angels will open the portal.
   Settings, text and tuning; the level's code is in level.js. */
const LEVEL = {
  id: 'guerrilla', bestKey: 'nutcracker-guerrilla-best', music: 'snowflakes',
  grunt: 'rat', // the melee grunt's body here: 'mouse' or 'rat' (only the model changes; its numbers are in tuning/foes.js)
  render: { bg: 0x04060e, fog: [0x04060e, 9, 46], far: 520 },
  text: {
    kicker: 'Mission 6: take back the clearing', title: 'Behind Rat Lines',
    story: "Clara crossed the river safely, but while the army guarded her sleigh, the Rat King's rats seized the forest clearing where the angels will open the portal to the Land of Sweets. There are far too many to fight head on.",
    goals: ['Slip through the snowy forest and pick off their patrols one by one. Leave the trail and weave through the trees to get round them; the arrow and the red ribbons on the trunks lead you back.', 'Crouch in the snowy bushes to stay hidden. A ? over a rat means it heard or glimpsed you; ! means it saw you.', 'Kill the horn rats before they call for help, then take the clearing at the end of the trail.'],
    play: 'Into the trees', again: 'Try again', pause: "The rats haven't spotted you. Yet.",
    bestHint: "A scoped silenced pistol waits at the fallen camp up the trail. It's quiet, so it won't give you away."
  },
  hud: { hp: 'Nutcracker', score: 'Score', obj: true, arrow: true, weapons: true },
  actions: ['sights', 'jump', 'reload', 'melee', 'crouch', 'grenade', 'trap'],
  help: { crouch: 'crouch: quieter, and hidden in the snowy bushes', swap: 'musket, cork shotgun, sabre, peppermint repeater, toy cannon, and the silenced pistol once you find it', melee: 'jab with the bayonet: silent from behind' },
  arsenal: { guns: ['musket', 'popgun', 'sabre', 'pep', 'cannon', 'pistol'], has: ['musket', 'popgun', 'sabre', 'pep', 'cannon'] },
  kit: { start: { musket: 12, popgun: 6, pep: 15, cannon: 1 }, drop: .22, maxItems: 6, grenades: 2, traps: 2 },
  cpHp: 60
};
