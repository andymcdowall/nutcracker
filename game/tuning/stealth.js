/* Tuning: how enemies notice you in the stealth missions (the Party, the Walls, the Clock and Behind Rat Lines).
   engine/stealth.js uses these numbers; every stealth mission shares them. Wave missions don't use stealth at all:
   their enemies always know where you are.
   An enemy is asleep, standing guard (sentry), walking a patrol, suspicious (a ? over its head), searching, or alert (!).
   Awareness fills from 0 while it can see you; at sus it turns to look (?), at 1 it is alert (!). */
const TUNE_STEALTH = {
  // sight: how far a guard sees a standing, walking soldier, in paces. A guard standing higher sees up+1.5 paces per pace up.
  sight: 24, perHeight: 1.5, minSight: 2,
  asleep: 4.5,          // a sleeper notices you only this close
  alertSight: 60,       // once alert it keeps track of you this far, wherever it faces (if nothing blocks the view)
  crouch: .55,          // crouching shrinks how far you can be seen
  sprint: 1.2,          // running stretches it
  hideStand: .45,       // standing in a hiding place (a bush, under furniture, behind sacks, in shadow)
  hideCrouch: .12,      // crouching in one: very hard to spot
  // the view cone: dot of the facing with the direction to you. In front (over cone) it sees fully, to the side less,
  // behind not at all unless you are within closeAny. While suspicious it looks wider.
  cone: .5, coneSus: .2, side: .35, sideSus: .6, closeAny: 2.2,
  farFade: .65,         // how much harder you are to see at the edge of its sight than up close
  // awareness per second while seeing you (x how well it sees), and how fast it forgets
  gain: 1.5, gainSus: 2.4, closeBoost: 1.8, closeR: 6, forget: .25, forgetSus: .1,
  sus: .35,             // awareness that makes it suspicious
  calm: .1,             // below this a suspicious guard goes back to its post
  lose: 7,              // seconds without seeing you before an alert guard goes back to searching
  searchAware: .8,      // awareness it keeps when it starts searching
  susPace: 1.15, searchPace: 1.6, // walking speed while investigating, times its patrol walk
  // calling for help: an enemy that turns alert wakes those near it (they come to look, with a ?)
  shoutR: 24, shoutAware: .75, shoutDelay: [.4, .9],
  // noise: inside near x the radius a guard is fully alerted; further out it only gets suspicious
  near: .45, far: .6,
  heardRush: 2.5,       // seconds a guard alerted by a close noise rushes toward it before it starts searching
  steps: { run: 7, walk: 2.6, every: .45 }, // footsteps: how far running and walking carry; crouching is silent
  takedown: 3.5,        // a quiet kill (blade from behind, a trap) is heard this far
  behind: .35,          // a blade from behind is silent when you are this far behind its facing (dot under this)
  markDist: 60,         // ? and ! show within this distance
  markSize: .7          // how big the ? / ! / z are, in paces
};
