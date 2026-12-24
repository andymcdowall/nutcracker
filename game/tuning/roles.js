/* Tuning: one fur colour per enemy role, so a role looks the same in every mission. Bosses and mission leads keep their own colours.
   grunt: the plain mouse or rat that runs at you   runner: small, quick and fragile   shooter: keeps its distance and shoots or throws
   bomber: anything that explodes or lobs bombs (wind-up mice, powder sappers, ram sleds, cranberry bombers)
   brute: big, slow and tough   priority: goes for something else (a tree, a torch, a horn call, a blast), so kill it first */
const ROLE_COL = {
  grunt: 0xb2b2b2,     // light grey (melee)
  runner: 0xede69e,    // pale yellow
  shooter: 0x5d7e93,   // slate blue
  brute: 0x4e5647,     // dark olive
  priority: 0xbc7b0b,  // ginger-brown (special attackers)
  bomber: 0x7f3119,    // rust red: anything that explodes or lobs bombs
  runnerDark: 0x3b3a27 // the Last Stand's creeper only: runner yellow darkened, so it still hides in the dark as its mission intends
};
