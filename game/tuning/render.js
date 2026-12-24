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

/* Tuning: the candlelit toybox look (engine/look.js). A mission can override any of these in LEVEL.look. */
const TUNE_LOOK = {
  exposure: .8,         // film-style colour: brighter or darker overall
  fill: .7,             // the missions' flat sky-and-ground fill light, scaled down
  warmBoost: 1.35,      // and their warm candle, lamp and fire lights, scaled up
  vignette: .7,         // how dark the edges of the screen get (0 for none)
  shadows: true,        // soft shadows from the main light, on a computer
  shadowsPhone: false,  // and on a phone (costly)
  shadowSize: 2048,     // shadow map size
  shadowRange: 40,      // how far around you shadows reach
  castMax: 30,          // things bigger than this (floors, walls) only receive shadows
  fur: 10,              // fur shells on rats and mice on a computer
  furPhone: 0,          // and on a phone
  envBase: 0x1a1214,    // the little room that lacquer and gold reflect: its walls,
  envWarm: 0x8a5a38,    //   a warm firelit wall,
  envCool: 0x3a4a6a,    //   a cool moonlit window,
  envFire: 0xb05a20,    //   and the fire itself
  envMap: .6,           // how strongly materials reflect it
  flicker: true,        // warm point lights flicker like candles and fire
  halo: .16,            // a soft glow round each warm light, this much of the light's reach across
  haloMax: 9,           //   and never wider than this
  haloAlpha: .32,       //   at this strength
  grain: true,          // a faint brush and wood grain on untextured painted surfaces
  grade: 'sepia(.12) saturate(1.18) contrast(1.06)', // a warm colour grade over the whole picture ('' for none)
  flickAmt: .06
};
