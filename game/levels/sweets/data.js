/* Mission 9, the Land of Sweets: the last mission, a celebration with no fighting. Settings and text; the code is in level.js. */
const LEVEL = {
  id: 'sweets', bestKey: 'nutcracker-sweets-best', music: 'sugarplum',
  render: { bg: 0xf6cfe4, fog: [0xf6cfe4, 60, 230], far: 600 },
  look: { exposure: .66, vignette: .35 }, // a bright pastel daytime: less film exposure and a lighter vignette keep the sugar colours rich
  text: {
    kicker: 'Mission 9: the Land of Sweets', title: 'The Land of Sweets',
    story: "Clara and the prince have come through the portal to the Land of Sweets. The Sugar Plum Fairy's court has gathered to dance for them. There is nothing left to fight.",
    goals: ['Walk up to each of the seven stages and watch its dance.', 'Cheer the dancers on with the fire button, and hop along with jump.', 'When every dance is done, step into the middle for the pas de deux.'],
    play: 'Join the celebration', again: 'Dance again', pause: 'The dancers are waiting for you.',
    bestHint: 'There is no hurry and nothing can hurt you here.'
  },
  hud: { hp: 'The Prince', obj: true, arrow: true },
  actions: ['jump'],
  labels: { fire: 'CHEER' },
  help: { fire: 'cheer the dancers: a shower of sugar sparkles' },
  arsenal: { guns: ['musket'] },       // nothing is ever drawn: the hands stay empty here
  kit: { start: {}, drop: 0, maxItems: 0 },
  watch: 10                             // seconds you watch a dance before it counts on your dance card
};
