/* Mission: Clara's Sleigh. Ride beside Clara on the rocking horse and keep the gingerbread sleds off her.
   Settings, text and tuning; the level's code is in level.js. */
const LEVEL = {
  id: 'clara', bestKey: 'nutcracker-clara-score', music: 'trepak',
  render: { bg: 0x8ea3c4, fog: [0x8ea3c4, 40, 190], far: 600 },
  ownCamera: true, ownFov: true, // the camera rides in the saddle and widens as you gallop
  text: {
    kicker: 'Mission 5: the sleigh ride', title: 'Snow Forest Escort',
    story: "Clara's sleigh has to reach the river crossing before the Rat King's rats cut the road. Ride beside her on your rocking horse and keep the gingerbread sleds off her.",
    goals: ['The rats throw cherry bombs: shoot them down, or bat them back with your sabre.', 'Get Clara through the ravines: bombers wait beside the road and on the cliff tops.', 'Wreck the gingerbread war sled before the bridge.'],
    play: 'Ride out!', again: 'Ride again', checkpoint: 'Retry from the ravines', pause: 'Clara is waiting at the reins.',
    bestHint: 'Let go of the controls and your horse eases back beside Clara.'
  },
  hud: { hp: 'Nutcracker', boss: 'Gingerbread war sled', score: 'Score', obj: true },
  actions: ['sights', 'jump', 'reload', 'melee', 'grenade'],
  labels: { melee: 'SABRE', jump: 'HOP' },
  help: { move: 'ride where you like; hands off and your horse keeps pace beside Clara', run: 'gallop', jump: 'hop the rocking horse', melee: 'swing the sabre: bats bombs back at the rats', fire: 'fire (a red X means Clara is in the way)' },
  arsenal: { guns: ['musket'], offhand: true },
  // Clara tosses presents from the sleigh, and they bounce along to you
  kit: { start: { musket: 32 }, drop: .35, trickle: 14, maxItems: 2, reach: 3, ignoreY: true, grenades: 2, traps: false },
  cpHp: 80
};
