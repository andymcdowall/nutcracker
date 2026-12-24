/* Tuning: how every mission draws. Change a number here and every mission follows. */
const TUNE_RENDER = {
  fov: 74,              // field of view in degrees (a level may set LEVEL.render.fov for a wider room)
  near: 0.1,            // camera near plane; 0.1 with the log depth buffer keeps far surfaces from flickering
  far: 420,
  logDepth: true,       // logarithmic depth buffer: stops z-fighting on big floors and far walls
  antialiasPhone: false,
  pixelRatio: 2,        // most pixels drawn per screen pixel on a computer
  pixelRatioPhone: 1.4, // and on a phone
  vmFov: 60             // the gun-in-hand camera
};
