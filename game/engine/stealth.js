/* engine/stealth.js: how enemies notice you in the stealth missions (numbers in tuning/stealth.js).
   Every enemy sees in a cone, hears noise, and goes from unaware to suspicious (?) to alert (!). Wave missions don't
   turn this on: their enemies always know where you are.
   A mission turns it on with STEALTH.use({...}) and keeps its own bodies, movement and fighting. Its options:
     foes()                 the enemy list (for noise and calls for help)
     los(ax,ay,az,bx,by,bz) true when nothing blocks the view between two points
     feet(e)                an enemy's foot height (default e.y, or e.fy)
     eye(e)                 its eye height (default feet + 1 x its size)
     light(x,y,z)           sight is multiplied by this where you stand: over 1 for firelight or open ice, under 1 for shadow
     walk(e,tx,tz,sp,dt)    step toward a point, return the distance left (0 if it can't go on)
     canWalk(e)             false for an enemy that never leaves its spot (default: !e.fixed)
     ignore(e)              enemies that take no part (cutscene extras, fixed targets)
     keepAlert(e)           never lose track of you once alert (bosses, waves)
     stayPut                when a search ends, guard the spot it reached instead of walking back to its post
     mates(e)               who it calls when it turns alert (default: anyone within shoutR)
     onAlert(e, was)        after it turns alert (sound, banners, the horn)
     onWake(e)              a sleeper stirs (stand it up)
     onSus(e)               it turns suspicious (default: a small rising 'huh?' when it is near you)
     hideName               what hiding places are called in the status line ('in a bush', 'in cover'); a spot's own name wins
     noiseY                 how much height difference counts in noise distance (0: none)
     muffle                 noise with something solid in the way carries this much as far (1: no muffling)
     lookout                false: standing higher doesn't let a guard see further (a tall clock full of floors)
     hud                    false to leave out the Hidden / Seen status line
   Each enemy: STEALTH.join(e, { mode: 'sentry'|'patrol'|'sleep'|'alert', yaw, route }), then every frame
     STEALTH.sense(e, dt, d, dx, dz)   senses and moods (sets e.vis, e.seenT, e.lastX/Z, e.aware, e.mode)
     STEALTH.behave(e, dt)             walks, looks round and goes back to its post while not alert; returns its speed
     STEALTH.showMark(e, d)            the ? / ! / z over its head (STEALTH.mark(e, y) adds it)
   STEALTH.noise(x,y,z,R), STEALTH.alert(e), STEALTH.unaware(e) (a blade from behind is silent), STEALTH.hide(x,z,r[,y,h]). */
const STEALTH = (() => {
  const T = TUNE_STEALTH, spots = [];
  let C = null, maxAware = 0, anySeen = false, stepT = 0, lastSt = '';
  const S = {
    T, spots, seen: { x: 0, z: 0, t: -99 }, // where an alert enemy last saw you (any of them)
    get on() { return !!C; }, get cfg() { return C; },
    get maxAware() { return maxAware; }, get anySeen() { return anySeen; },
    use(o) {
      C = Object.assign({ foes: () => [], los: () => true, light: () => 1, canWalk: e => !e.fixed, ignore: () => false, keepAlert: () => false,
        walk: null, onAlert: null, onWake: null, onSus: null, hideName: 'in cover', noiseY: 1.5, muffle: 1, lookout: true, hud: true }, o);
      if (C.hud) hudEl();
      return S;
    },
    /* hiding places: crouch in one and you are very hard to see (the forest's bushes, cover under furniture, sacks, shadows) */
    hide(x, z, r, y, h) { const s = { x, z, r, y: y === undefined ? null : y, h: h || 3 }; spots.push(s); return s; },
    clearHides() { spots.length = 0; },
    hidden(x, y, z) { for (const s of spots) if (Math.hypot(x - s.x, z - s.z) < s.r && (s.y === null || (y >= s.y - .6 && y <= s.y + s.h))) return s; return null; },
    feet: e => C && C.feet ? C.feet(e) : (e.y !== undefined ? e.y : e.fy || 0),
    join(e, o = {}) {
      const mode = o.mode || 'sentry', yaw = o.yaw !== undefined ? o.yaw : e.yaw || 0;
      Object.assign(e, { mode, home: mode, yaw, hx: e.x, hz: e.z, hyaw: yaw, route: o.route || e.route || null, ri: 0, wait: rnd(.5, 2),
        aware: 0, lastX: e.x, lastZ: e.z, seenT: 99, vis: 0, losT: Math.random() * .2, shout: 0, lookT: 0, ph: e.ph || Math.random() * 6 });
      if (mode === 'alert') { e.aware = 1; e.seenT = 0; e.lastX = P.x; e.lastZ = P.z; }
      return e;
    },
    /* how well it sees you now: 0 (not at all) to 1 */
    perceive(e, d, dx, dz) {
      const s = e.T && e.T.s || 1, fy = S.feet(e);
      let r;
      if (e.mode === 'alert') r = T.alertSight;
      else if (e.mode === 'sleep') r = T.asleep;
      else {
        r = T.sight + (C.lookout ? Math.max(0, fy - P.y) * T.perHeight : 0);
        const run = !P.crouch && typeof moveInput === 'function' && moveInput().run;
        r *= P.crouch ? T.crouch : run ? T.sprint : 1;
        if (S.hidden(P.x, P.y, P.z)) r *= P.crouch ? T.hideCrouch : T.hideStand;
        r *= C.light(P.x, P.y, P.z);
        r = Math.max(r, T.minSight);
      }
      if (d > r) return 0;
      let cone = 1;
      if (e.mode !== 'alert' && e.mode !== 'sleep') {
        const c = (dx * Math.sin(e.yaw) + dz * Math.cos(e.yaw)) / (d || 1), wide = e.mode === 'sus' || e.mode === 'search';
        cone = c > (wide ? T.coneSus : T.cone) ? 1 : c > 0 ? (wide ? T.sideSus : T.side) : d < T.closeAny ? 1 : 0;
      }
      if (!cone) return 0;
      const ey = C.eye ? C.eye(e) : fy + 1.0 * s;
      if (!C.los(e.x, ey, e.z, P.x, P.y + (P.crouch ? .95 : EYE) * .8, P.z)) return 0;
      return cone * (1 - (d / r) * T.farFade);
    },
    /* senses and moods, every frame. d, dx, dz: flat distance and direction to you */
    sense(e, dt, d, dx, dz) {
      if ((e.losT -= dt) <= 0) { e.losT = (e.mode === 'alert' ? .1 : .14) + Math.random() * .08; e.vis = S.perceive(e, d, dx, dz); }
      const seeing = e.vis > 0, mild = e.mode === 'sus' || e.mode === 'search';
      if (seeing) {
        e.seenT = 0; e.lastX = P.x; e.lastZ = P.z;
        if (e.mode === 'alert') { S.seen.x = P.x; S.seen.z = P.z; S.seen.t = time; }
        else e.aware += e.vis * dt * (mild ? T.gainSus : T.gain) * (d < T.closeR ? T.closeBoost : 1);
      } else { e.seenT += dt; if (e.mode !== 'alert') e.aware = Math.max(0, e.aware - dt * (mild ? T.forgetSus : T.forget)); }
      if (e.shout > 0 && (e.shout -= dt) <= 0) { e.aware = Math.max(e.aware, T.shoutAware); e.lastX = P.x; e.lastZ = P.z; if (e.mode === 'sleep') { e.mode = 'sus'; e.wait = .6; wake(e); } }
      if (e.mode !== 'alert' && e.aware >= 1) S.alert(e);
      else if ((e.mode === 'patrol' || e.mode === 'sentry' || e.mode === 'sleep') && e.aware >= T.sus) {
        const was = e.mode; e.mode = 'sus'; e.wait = .7; e.lookT = 0; if (was === 'sleep') wake(e); if (C.onSus) C.onSus(e); else if (d < 30) tone(700, .12, 'triangle', .09, 1100, 0, panOf(e.x, e.z));
      }
      if (e.mode === 'alert' && e.seenT > T.lose && !C.keepAlert(e)) { e.mode = 'search'; e.aware = T.searchAware; e.wait = 0; }
      if (e.mode === 'alert' && e.seenT < 2) anySeen = true;
      maxAware = Math.max(maxAware, e.mode === 'alert' ? (e.seenT < 4 ? 1 : .6) : e.aware);
      return seeing;
    },
    /* while not alert: stand guard, walk the patrol, go and look, then settle down again. Returns its walking speed. */
    behave(e, dt) {
      const walkSp = e.T.walk || (e.T.spd || 5) * .32, moves = C.canWalk(e) && C.walk;
      let sp = 0;
      if (e.mode === 'sleep') { /* curled up */ }
      else if (e.mode === 'sentry') {
        if (moves && Math.hypot(e.hx - e.x, e.hz - e.z) > 1 && C.walk(e, e.hx, e.hz, walkSp, dt) > 0) sp = walkSp;
        else S.faceTo(e, e.hyaw + Math.sin(time * .45 + e.ph) * .7, dt, 2);
      } else if (e.mode === 'patrol') {
        const w = e.route && e.route[e.ri % e.route.length];
        if (!w || !moves) S.faceTo(e, e.hyaw + Math.sin(time * .45 + e.ph) * .7, dt, 2);
        else if (e.wait > 0) { e.wait -= dt; S.faceTo(e, e.yaw + Math.sin(time * 1.2 + e.ph) * .4, dt, 1.5); }
        else if (C.walk(e, w.x, w.z, walkSp, dt) < .8) { e.ri++; e.wait = rnd(.8, 2.2); }
        else sp = walkSp;
      } else if (e.mode === 'sus' || e.mode === 'search') {
        const ta = Math.atan2(e.lastX - e.x, e.lastZ - e.z), dl = Math.hypot(e.lastX - e.x, e.lastZ - e.z);
        if (e.wait > 0) { e.wait -= dt; S.faceTo(e, ta, dt, 4); }
        else if (dl > 1.6 && moves && !(e.stopT > 0)) {
          if (C.walk(e, e.lastX, e.lastZ, walkSp * (e.mode === 'search' ? T.searchPace : T.susPace), dt) > 0) sp = walkSp;
          else e.stopT = 2; // blocked (a ledge, a wall): look round from here for a while
        } else { if (e.stopT > 0) e.stopT -= dt; e.lookT += dt; S.faceTo(e, ta + Math.sin(e.lookT * 1.3) * 1.6, dt, 3); }
        if (e.aware < T.calm) {
          e.stopT = 0; e.mode = e.home === 'sleep' ? 'sentry' : e.home === 'alert' ? 'sentry' : e.home;
          if (e.home === 'sleep' || e.home === 'alert' || C.stayPut || !moves) { e.hx = e.x; e.hz = e.z; e.hyaw = e.yaw; }
          e.wait = 1;
        }
      }
      return sp;
    },
    faceTo(e, a, dt, k = 8) { let dr = a - e.yaw; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); e.yaw += dr * Math.min(1, dt * k); },
    /* a sound at x,y,z heard out to R: close by it alerts, further out it makes them come and look */
    noise(x, y, z, R) {
      if (!C || R <= 0) return;
      for (const e of C.foes()) {
        if (e.dying || e.dead || e.mode === 'alert' || C.ignore(e)) continue;
        const fy = S.feet(e), d = Math.hypot(e.x - x, (fy - y) * C.noiseY, e.z - z); if (d > R) continue;
        if (C.muffle < 1 && d > R * C.muffle && !C.los(x, y + 1.2, z, e.x, fy + .9, e.z)) continue; // through a wall or a floor it carries less far
        e.aware = Math.max(e.aware, d < R * T.near ? 1 : T.far); e.lastX = x; e.lastZ = z;
        if (d < R * T.near) e.heard = T.heardRush; // close and loud: it rushes that way before it starts searching
        if (e.mode === 'sleep' && e.aware < 1) { e.mode = 'sus'; e.wait = .8; wake(e); }
      }
    },
    /* it has seen you (or been hurt): it knows where you are and calls the others near it */
    alert(e) {
      if (!C || e.mode === 'alert' || e.dying) return;
      const was = e.mode; e.mode = 'alert'; e.aware = 1; e.lastX = P.x; e.lastZ = P.z; e.lookT = 0; e.stopT = 0;
      if (e.heard > 0) { e.seenT = Math.min(e.seenT, T.lose - e.heard); e.heard = 0; }
      S.seen.x = P.x; S.seen.z = P.z; S.seen.t = time;
      if (was === 'sleep') wake(e);
      const mates = C.mates ? C.mates(e) : C.foes().filter(o => Math.hypot(o.x - e.x, o.z - e.z) < T.shoutR);
      for (const o of mates) if (o !== e && !o.dying && o.mode !== 'alert' && !C.ignore(o)) o.shout = rnd(T.shoutDelay[0], T.shoutDelay[1]);
      if (C.onAlert) C.onAlert(e, was);
    },
    /* asleep, or you are behind it and it hasn't spotted you: a blade kills it without a sound */
    unaware(e) {
      if (e.mode === 'sleep') return true;
      if (e.mode === 'alert') return false;
      const dx = P.x - e.x, dz = P.z - e.z, d = Math.hypot(dx, dz) || 1;
      return (dx * Math.sin(e.yaw) + dz * Math.cos(e.yaw)) / d < T.behind;
    },
    /* the ? / ! / z over its head. y: height in the enemy's own model units */
    markSprite(s = 1, y = 1.75) {
      const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: MARKS().sus, transparent: true, depthTest: false, depthWrite: false, fog: false }));
      m.scale.set(T.markSize / s, T.markSize / s, 1); m.position.set(0, y, .3); m.visible = false; m.renderOrder = 5; return m;
    },
    mark(e, y) { if (!e.mark) { e.mark = S.markSprite(e.g.scale.x || 1, y); e.g.add(e.mark); } return e.mark; },
    showMark(e, d) {
      const m = e.mark; if (!m) return;
      if (e.dying) { m.visible = false; return; }
      const mk = e.mode === 'alert' ? 'alert' : (e.mode === 'sus' || e.mode === 'search' || e.aware > .3) ? 'sus' : e.mode === 'sleep' ? 'sleep' : null, tx = MARKS();
      m.visible = !!mk && d < T.markDist; if (mk && m.material.map !== tx[mk]) { m.material.map = tx[mk]; m.material.needsUpdate = true; }
      m.material.opacity = mk === 'sus' ? .45 + Math.min(1, e.aware) * .55 : 1;
    },
    /* the status line: Hidden / Unseen / Something heard you / Seen! */
    hudText() {
      const h = S.hidden(P.x, P.y, P.z), nm = h && h.name || C.hideName, In = nm.charAt(0).toUpperCase() + nm.slice(1);
      return anySeen ? 'seen|Seen!|Break line of sight, or fight' : maxAware > .3 ? 'sus|Something heard you|Keep still and stay low'
        : `|${h && P.crouch ? 'Hidden' : 'Unseen'}|${h ? (P.crouch ? `${In}: very hard to spot` : `${In}: crouch to vanish`) : P.crouch ? 'Crouching' : 'Standing'}`;
    }
  };
  function wake(e) { if (C.onWake) C.onWake(e); }
  let marks = null;
  function MARKS() {
    if (marks) return marks;
    const tex = (ch, col) => canvasTex(64, 64, g => { g.font = '900 54px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 7; g.strokeStyle = '#000'; g.strokeText(ch, 32, 36); g.fillStyle = col; g.fillText(ch, 32, 36); });
    return (marks = { sus: tex('?', '#ffd76a'), alert: tex('!', '#ff4a4a'), sleep: tex('z', '#9fc4ff') });
  }
  S.MARKS = MARKS;
  function hudEl() {
    if ($('stealth')) return;
    const d = document.createElement('div'); d.id = 'stealth'; d.dataset.hud = ''; d.innerHTML = 'Hidden<small id="stealthS"></small>';
    const hud = $('hud'); (hud || document.body).appendChild(d);
  }
  // footsteps (running is loud, walking a little, crouching silent), then the status line. Runs after the mission's update.
  NUT.on('update', dt => {
    if (!C) return;
    const moving = P.moving || 0;
    if (moving > .2 && !P.crouch && P.ground !== false && (stepT -= dt) <= 0) { stepT = T.steps.every; const run = typeof moveInput === 'function' && moveInput().run; S.noise(P.x, P.y, P.z, run ? T.steps.run : T.steps.walk); }
    if (C.hud && $('stealth')) {
      const st = S.hudText();
      if (st !== lastSt) { lastSt = st; const [c, a, b] = st.split('|'), el = $('stealth'); el.className = c; el.firstChild.textContent = a; $('stealthS').textContent = b; }
    }
    maxAware = 0; anySeen = false;
  });
  NUT.on('reset', () => { S.seen.t = -99; maxAware = 0; anySeen = false; lastSt = ''; });
  return S;
})();
