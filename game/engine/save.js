/* engine/save.js: best scores and checkpoints.
   LEVEL.bestKey: where the best score is kept.  SAVE.checkpoint(levelData, message) saves the run here
   (player, weapons, spare ammo, score); a restart from it hands levelData back to LEVEL.reset(levelData, cp).
   Restarts are never a dead end: health at least LEVEL.cpHp (80), two loads for every gun you own, an ornament and a trap. */
const SAVE = {
  cp: null,
  checkpoint(data, msg) {
    const kit = KIT.snap();
    for (const g of ARSENAL.guns) if (P.has[g] && !isMelee(g)) kit.res[g] = Math.max(kit.res[g] || 0, GUNS[g].mag * 2 - (P.mags[g] || 0));
    if (LEVEL.kit && LEVEL.kit.grenades !== false && LEVEL.kit.grenades !== undefined) kit.gren = Math.max(kit.gren, 1);
    if (LEVEL.kit && LEVEL.kit.traps !== false && LEVEL.kit.traps !== undefined) kit.traps = Math.max(kit.traps, 1);
    this.cp = { level: data, hp: Math.max(P.hp, LEVEL.cpHp || 80), gun: isMelee(P.gun) ? ARSENAL.guns.find(g => P.has[g] && !isMelee(g)) || P.gun : P.gun,
      has: Object.assign({}, P.has), mags: Object.assign({}, P.mags), kit, score, kills, time };
    if (msg !== false) hint(msg || 'Checkpoint saved', 1600);
  },
  clear() { this.cp = null; },
  loadBest(d) { try { best = +localStorage.getItem(LEVEL.bestKey) || 0; } catch (e) {} if (d && (d.diff || 'hard') === DIFF.id) best = Math.max(best, +d.best || 0); },
  saveBest() { try { localStorage.setItem(LEVEL.bestKey, best); } catch (e) {} }
};
