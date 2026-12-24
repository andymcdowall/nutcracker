/* Tuning: how the toy soldier moves and looks, the same in every mission. */
const TUNE_PLAYER = {
  hp: 100,
  eye: 1.55,           // eye height above the feet
  radius: 0.55,
  walk: 7.5,           // walking speed
  run: 11,             // with Shift, or the stick pushed all the way
  crouch: 3.4,         // crouched (missions that let you crouch)
  aimSlow: 0.6,        // speed while looking down the sights
  gravity: 24,
  jump: 9.6,           // take-off speed of a jump
  pitch: 1.45,         // how far up and down you can look (radians)
  mouse: 0.0022,       // mouse look with the pointer locked
  drag: 0.005,         // mouse look by dragging (pointer not locked)
  thumb: 0.0065,       // phone: drag on the right side of the screen
  fireDrag: 0.0055,    // phone: drag on the FIRE button
  keyTurn: 1.8,        // turning with the arrow keys
  landShake: 0.06
};
