/* Tuning: the three difficulty settings, the same for every mission. Chosen on the title menu (or a mission's start card)
   and kept between visits. ammo multiplies each mission's spare ammo at the start, what every present holds and the most
   you can carry, for every gun, ornaments and rat traps alike. Infinity means it never runs out; then every present
   becomes a candy that heals candy health. Hard is the game as first tuned,
   and keeps the best scores saved before difficulties existed. */
const TUNE_DIFFICULTY = {
  order: ['story', 'normal', 'hard'],
  start: 'normal', // for a player who has never picked one
  story: { name: 'Story', ammo: Infinity, candy: 10, about: 'No ammo limits: spare ammo, ornaments and rat traps never run out, and enemies drop candies that heal you instead of presents.' },
  normal: { name: 'Normal', ammo: 2, about: 'Twice the ammo: double the spare ammo you start with, in every present and that you can carry.' },
  hard: { name: 'Hard', ammo: 1, about: 'The original ammo. Every shot counts.' }
};
