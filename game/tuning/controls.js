/* Tuning: which key does what. Every mission uses these; a mission only says which actions it has. */
const TUNE_KEYS = {
  jump: ['Space'], reload: ['KeyR'], use: ['KeyE', 'KeyF'], swap: ['KeyQ'], melee: ['KeyV'],
  sights: ['KeyZ'], grenade: ['KeyG'], trap: ['KeyT'], crouch: ['KeyC', 'ControlLeft'],
  mute: ['KeyM'], pause: ['KeyP'], slot1: ['Digit1'], slot2: ['Digit2'], slot3: ['Digit3'], slot4: ['Digit4'], slot5: ['Digit5'], slot6: ['Digit6']
};
/* how each action is described on the start screen: [keyboard key, phone button] */
const TUNE_HELP = {
  move: ['WASD', 'Left thumb', 'move'],
  look: ['Mouse', 'Right thumb', 'look'],
  fire: ['Click', 'FIRE', 'fire (hold for more), drag FIRE to aim on a phone'],
  sights: ['Z', 'AIM', 'raise the sights: steadier aim'],
  run: ['Shift', null, 'run'],
  jump: ['Space', 'JUMP', 'jump'],
  reload: ['R', 'LOAD', 'reload'],
  swap: ['Q, 1-6, wheel', 'SWAP', 'change weapon'],
  melee: ['Right-click / V', 'STAB', 'quick sabre slash'],
  use: ['Hold E', 'USE', 'use'],
  crouch: ['C', 'CROUCH', 'crouch'],
  grenade: ['G (hold)', 'ORN', 'aim an ornament on the arc, let go to throw'],
  trap: ['T (hold)', 'TRAP', 'aim a rat trap on the arc, let go to throw'],
  sound: ['M / N / P', null, 'sound / music / pause']
};
