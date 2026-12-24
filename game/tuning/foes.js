/* Tuning: enemies that are the same in every mission. Only how they behave changes from mission to mission.
   Each mission picks the body its grunt and miner wear in its data.js with  grunt: 'mouse'  or  grunt: 'rat'.
   The body only changes the model: the numbers below stay the same, and so does the hit size.
   hp: musket hits to kill (a musket ball does 1)   spd: running speed (you walk 7.5 and run 11)   dmg: one bite (0: never bites)
   bite: seconds between bites   pts: score   s: size (hit size and model scale) */

/* the grunt (melee), called the Mouse in the game: runs at you and bites. No sword, no thrown nuts. Grey fur. */
const TUNE_GRUNT = { name: 'Mouse', hp: 1, spd: 7.2, dmg: 5, bite: .95, pts: 100, s: 1.15 };

/* the miner (special): wears a miner's cap and ignores you to wreck something you need: it gnaws the party's
   Christmas tree, and in the snow forest it snuffs the torches. It never bites, so kill it first. Ginger-brown fur. */
const TUNE_MINER = { name: 'Miner', hp: 1, spd: 8.2, dmg: 0, bite: .95, pts: 200, s: 1 };

/* the brute (big), called the Rat in the game: the brute rat, bigger than the rest, in every mission. Melee only: no gun. Slow and tough,
   and it bites hard. Dark olive fur. It always wears the rat body, whatever the mission's grunt wears. */
const TUNE_BRUTE = { name: 'Rat', hp: 6, spd: 5, dmg: 12, bite: 1.3, pts: 400, s: 2 };

/* the shooter (ranged): the musket mouse in its shako, carrying a carbine like yours, in every mission (always the mouse body).
   A red glint at the muzzle shows it taking aim, then it fires real bullets. It never reloads, but fires slower than you.
   Where a mission lets it, it also bites if you come right up to it.
   shot: dmg per bullet, speed, every (seconds from one shot, or burst, to the next aim), aim (seconds the glint shows first),
   range, spread (radians of wobble), burst (bullets per trigger pull) and gap (seconds between them) */
const TUNE_SHOOTER = { name: 'Musket mouse', hp: 2, spd: 4.6, dmg: 6, bite: .95, pts: 150, s: 1.05,
  shot: { dmg: 7, speed: 38, every: 2.4, aim: .6, range: 48, spread: .035, burst: 1, gap: 0 } };
/* its captain: the same mouse with a yellow fringe on its shako; it takes three hits and fires bursts of three */
const TUNE_CAPTAIN = { name: 'Musket mouse captain', hp: 3, spd: 4.6, dmg: 6, bite: .95, pts: 300, s: 1.1,
  shot: { dmg: 7, speed: 38, every: 3.2, aim: .75, range: 48, spread: .05, burst: 3, gap: .16 } };

/* the bomber: a rat with a cherry bomb on its back and a lit fuse. It throws the bomb (a red ring marks where it will land),
   then lights another. A bomb it is still carrying goes off when it is shot. It never bites. Rust-red fur.
   bomb: dmg to you at the middle of the blast, radius, every (seconds between throws), wind (seconds of wind-up) */
const TUNE_BOMBER = { name: 'Bomber', hp: 1, spd: 7.4, dmg: 0, bite: .95, pts: 200, s: 1.25,
  bomb: { dmg: 10, radius: 3.4, every: 3.6, wind: .55 } };

/* a mission's TYPES entry for one of these: the shared numbers and colour, plus settings only that mission's behaviour uses.
   as: { field: 'spd' } copies a shared number under the name that mission's code reads (the battle's sp, a stand rat's rush). */
function sharedFoe(tune, flag, col, extra = {}) {
  const { as, ...own } = extra, T = Object.assign({ [flag]: 1, col }, own, tune);
  if (as) for (const k in as) T[k] = T[as[k]];
  return T;
}
const gruntType = extra => sharedFoe(TUNE_GRUNT, 'grunt', ROLE_COL.grunt, extra);
const minerType = extra => sharedFoe(TUNE_MINER, 'miner', ROLE_COL.priority, extra);
const shooterType = extra => sharedFoe(TUNE_SHOOTER, 'shooter', ROLE_COL.shooter, Object.assign({ body: 'mouse' }, extra));
const captainType = extra => sharedFoe(TUNE_CAPTAIN, 'shooter', ROLE_COL.shooter, Object.assign({ body: 'mouse', captain: 1 }, extra));
const bomberType = extra => sharedFoe(TUNE_BOMBER, 'bomber', ROLE_COL.bomber, Object.assign({ body: 'rat' }, extra));
const bruteType = extra => sharedFoe(TUNE_BRUTE, 'brute', ROLE_COL.brute, Object.assign({ body: 'rat' }, extra));
