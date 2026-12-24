/* engine/difficulty.js: which difficulty is on (tuning/difficulty.js has the settings). It is kept in the browser under
   'nutcracker-difficulty', shared with the title menu. Each difficulty keeps its own best score: Hard uses the mission's
   own LEVEL.bestKey, the others add '-story' or '-normal' to it.
   DIFF.id, DIFF.name, DIFF.ammo (multiplier, Infinity for no limits), DIFF.endless, DIFF.set(id) */
const DIFF = (() => {
  const T = TUNE_DIFFICULTY, STORE = 'nutcracker-difficulty', baseKey = LEVEL.bestKey;
  const read = () => { try { const v = localStorage.getItem(STORE); return T.order.includes(v) ? v : T.start; } catch (e) { return T.start; } };
  const D = {
    id: read(),
    get name() { return T[this.id].name; }, get ammo() { return T[this.id].ammo; }, get endless() { return T[this.id].ammo === Infinity; },
    key(id = this.id) { return id === 'hard' ? baseKey : baseKey + '-' + id; },
    set(id) {
      if (!T.order.includes(id) || id === this.id) return;
      this.id = id; LEVEL.bestKey = this.key(); try { localStorage.setItem(STORE, id); } catch (e) {}
      NUT.emit('difficulty', id);
    }
  };
  LEVEL.bestKey = D.key();
  addEventListener('storage', e => { if (e.key === STORE && state === 'menu') { const v = read(); if (v !== D.id) D.set(v); } });
  return D;
})();
