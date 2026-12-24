/* engine/music-hook.js: tells music.js which piece this mission plays (LEVEL.music). music.js is loaded right after
   this file and reads NUT_PIECE; the loop calls musicTick() each frame. A mission can switch pieces with NUTM.use(name). */
var NUT_PIECE = LEVEL.music || 'march';
