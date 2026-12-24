/* ---------- kit: limited ammo, presents, ornament grenades and rat traps (the same in every mission) ---------- */
const KIT = (() => {
  const C = KIT_CFG;
  const NAMES = Object.assign({ musket: 'musket balls', popgun: 'cork shells', pep: 'peppermints', cannon: 'cannonballs', sniper: 'sniper rounds', pistol: 'pistol rounds', gren: 'ornament', trap: 'rat trap' }, C.names || {});
  const GIVE = Object.assign({ musket: 8, popgun: 6, pep: 36, cannon: 3, sniper: 5, pistol: 10, gren: 1, trap: 1 }, C.give || {});
  const CAP = Object.assign({ musket: 40, popgun: 30, pep: 144, cannon: 12, sniper: 25, pistol: 40, gren: 5, trap: 5 }, C.cap || {});
  const S = { res: {}, gren: 0, traps: 0, dryT: 0, trickT: 0, dryFor: 0, gcd: 0, tcd: 0 };
  const items = [], nades = [], traps = [];
  const ey = C.ey || (e => e.y !== undefined ? e.y : e.fy !== undefined ? e.fy : 0);
  const floor = C.floor || (() => 0);
  const hurt = C.hurt || ((e, n, at) => damage(e, n, at));
  const playing = () => state === 'play';
  const owned = () => C.guns.filter(g => C.has(g));
  const sfxK = {
    click() { tone(1500, .03, 'square', .12); },
    pick() { tone(660, .07, 'triangle', .22); tone(990, .1, 'triangle', .2, null, .07); tone(1320, .14, 'triangle', .16, null, .15); },
    throw() { noise(.12, .25, 2500); },
    boom() { if (C.boom) return C.boom(); noise(.8, .8, 600); tone(90, .7, 'sine', .6, 30); },
    snap() { tone(1100, .04, 'square', .3); noise(.1, .6, 5000); }
  };

  /* presents: a wrapped box, ribbon and bow; paper colour says what's inside */
  const mat = c => new THREE.MeshStandardMaterial({ color: c, roughness: .5, flatShading: true });
  const PAPER = { musket: mat(0xc8102e), popgun: mat(0x1f7a3a), pep: mat(0xff8fb8), cannon: mat(0xe8b84a), sniper: mat(0xf6f0f2), pistol: mat(0x3a3d46), gren: mat(0x2a4fb0), trap: mat(0x8a2fbf) };
  const ribM = mat(0xe8b84a), ribAlt = mat(0xf3ead6), redRib = mat(0xc8102e);
  const boxG = new THREE.BoxGeometry(.6, .46, .6), ribG = new THREE.BoxGeometry(.64, .48, .13), ribG2 = new THREE.BoxGeometry(.66, .51, .125), bowG = new THREE.TorusGeometry(.1, .035, 5, 10);
  function present(kind, x, y, z, life) {
    const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
    const rib = kind === 'cannon' || kind === 'sniper' ? redRib : kind === 'gren' ? ribAlt : ribM;
    const b = new THREE.Mesh(boxG, PAPER[kind] || PAPER.musket); b.position.y = .23; body.add(b);
    const r1 = new THREE.Mesh(ribG, rib); r1.position.y = .23; body.add(r1);
    const r2 = new THREE.Mesh(ribG2, rib); r2.position.y = .23; r2.rotation.y = Math.PI / 2; body.add(r2); // a hair taller and wider, so the crossing ribbons never share a surface
    for (const s of [-1, 1]) { const bw = new THREE.Mesh(bowG, rib); bw.position.set(s * .09, .5, 0); bw.rotation.y = Math.PI / 2; bw.rotation.x = s * .5; body.add(bw); }
    g.position.set(x, y, z); scene.add(g);
    const it = { kind, g, body, x, y, z, vy: 0, life: life || 0, ph: Math.random() * 6 };
    items.push(it); return it;
  }
  function dropKind() {
    const own = owned().filter(g => !C.melee || !C.melee(g));
    const opts = own.map(g => [g, 1.6 - Math.min(1, S.res[g] / CAP[g])]);
    if (C.grenades) opts.push(['gren', S.gren >= CAP.gren ? .05 : .35]);
    if (C.traps) opts.push(['trap', S.traps >= CAP.trap ? .05 : .3]);
    let sum = opts.reduce((a, o) => a + o[1], 0), r = Math.random() * sum;
    for (const o of opts) if ((r -= o[1]) <= 0) return o[0];
    return opts.length ? opts[0][0] : 'musket';
  }
  const totalAmmo = () => owned().filter(g => !C.melee || !C.melee(g)).reduce((a, g) => a + S.res[g] + C.mag(g), 0);
  function drop(e) {
    const dry = totalAmmo() === 0;
    if (!dry && Math.random() > C.drop) return;
    const y = ey(e);
    const kind = dry ? owned().find(g => !C.melee || !C.melee(g)) || 'musket' : dropKind();
    const it = present(kind, e.x, y + 1.2, e.z, 40); it.vy = 3;
  }
  function give(it) {
    const k = it.kind;
    if (k === 'gren') { if (S.gren >= CAP.gren) return false; S.gren = Math.min(CAP.gren, S.gren + GIVE.gren); }
    else if (k === 'trap') { if (S.traps >= CAP.trap) return false; S.traps = Math.min(CAP.trap, S.traps + GIVE.trap); }
    else { if (S.res[k] >= CAP[k]) return false; S.res[k] = Math.min(CAP[k], S.res[k] + GIVE[k]); }
    const n = GIVE[k], what = k === 'gren' ? (n > 1 ? 'ornaments' : 'ornament') : k === 'trap' ? (n > 1 ? 'rat traps' : 'rat trap') : NAMES[k];
    hint(`Present: ${what} +${n}`); sfxK.pick();
    if (C.hasGun && !C.has(k) && C.guns.includes(k)) { /* ammo for a gun not found yet: keep it for later */ }
    return true;
  }
  function spawnAt(kind) {
    const sp = C.spots && C.spots();
    if (!sp || !sp.length) return null;
    const far = sp.filter(s => Math.hypot(s.x - P.x, s.z - P.z) > 6 && !items.some(i => Math.hypot(i.x - s.x, i.z - s.z) < 1));
    const s = (far.length ? far : sp)[Math.floor(Math.random() * (far.length ? far.length : sp.length))];
    return present(kind, s.x, s.y || 0, s.z, 0);
  }

  /* ornament grenades */
  const ornG = new THREE.SphereGeometry(.17, 10, 8), capG = new THREE.CylinderGeometry(.06, .06, .08, 6);
  const ornMs = [0xc8102e, 0x1f9a4a, 0x2a6fd8, 0xe8b84a].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: .15, metalness: .6, emissive: c, emissiveIntensity: .25 }));
  const fwd = new THREE.Vector3(), tmp = new THREE.Vector3();
  // where a lob starts and how fast it leaves the hand (the aiming arc uses the same numbers)
  function lobStart(kind) {
    camera.getWorldDirection(fwd);
    const o = camera.position.clone().addScaledVector(fwd, .6); o.y -= .15;
    const iv = C.vel ? C.vel() : { x: 0, z: 0 }, sp = kind === 'trap' ? 9 : 15, up = kind === 'trap' ? 3 : 4.5;
    return { o, v: new THREE.Vector3(fwd.x * sp + iv.x, fwd.y * sp + up, fwd.z * sp + iv.z) };
  }
  function throwNade() {
    if (!playing() || !C.grenades) return;
    if (S.gcd > 0) return;
    if (S.gren <= 0) { sfxK.click(); hint('No ornaments left. Presents with blue paper have more'); return; }
    S.gren--; S.gcd = .7; sfxK.throw();
    const g = new THREE.Group();
    g.add(new THREE.Mesh(ornG, ornMs[Math.floor(Math.random() * ornMs.length)]));
    const cap = new THREE.Mesh(capG, ribM); cap.position.y = .18; g.add(cap);
    const { o, v } = lobStart('gren');
    g.position.copy(o); scene.add(g);
    nades.push({ g, p: o, v, t: 1.35, spin: rnd(-8, 8), impact: true, landFuse: .6 });
    hud();
  }
  let flash = null;
  function explode(p, R0, D0) {
    sfxK.boom();
    burst(p.clone(), 0xffd36b, 18, 9, 1.3); burst(p.clone(), 0xc8102e, 12, 7, 1); burst(p.clone(), 0x2a9a4a, 8, 6, .8);
    if (!flash) { flash = new THREE.PointLight(0xffc870, 0, 14); scene.add(flash); }
    flash.position.copy(p); flash.intensity = 6;
    const R = R0 || C.gRadius || 4;
    for (const e of C.enemies()) {
      if (e.dying) continue;
      const d = Math.hypot(e.x - p.x, (ey(e) + .6) - p.y, e.z - p.z);
      if (d < R) hurt(e, (D0 || C.gDmg || 7) * (1 - d / R * .55), new THREE.Vector3(e.x, ey(e) + .6, e.z));
    }
    if (C.hurtP && Math.hypot(P.x - p.x, P.z - p.z) < 2 && Math.abs((P.y || 0) - p.y) < 2) C.hurtP(8);
    if (C.noise) C.noise(p, 22);
  }

  /* rat traps: snap shut on the first rat that steps on one */
  const woodM = mat(0xa8763e), steelM = new THREE.MeshStandardMaterial({ color: 0xc8ccd6, metalness: .8, roughness: .3 }), cheeseM = mat(0xffd24a);
  const baseG = new THREE.BoxGeometry(.9, .07, .55), barG = new THREE.BoxGeometry(.04, .04, .5), cheeseG = new THREE.CylinderGeometry(.12, .12, .1, 3);
  function placeTrap() {
    if (!playing() || !C.traps) return;
    if (S.tcd > 0) return;
    if (S.traps <= 0) { sfxK.click(); hint('No rat traps left. Presents with purple paper have more'); return; }
    if (traps.filter(t => !t.snapped).length >= 6) { hint('Six traps out already'); return; }
    S.traps--; S.tcd = .5; tone(300, .06, 'square', .15);
    const { o, v } = lobStart('trap');
    const fly = new THREE.Mesh(baseG, woodM); fly.position.copy(o); scene.add(fly);
    nades.push({ g: fly, p: o, v, t: 4, spin: 3, trap: true });
    hud();
  }
  function setTrap(x, y, z, yaw) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = yaw;
    const base = new THREE.Mesh(baseG, woodM); base.position.y = .035; g.add(base);
    const pivot = new THREE.Group(); pivot.position.set(-.38, .09, 0); g.add(pivot);
    const bar = new THREE.Mesh(barG, steelM); bar.position.x = 0; pivot.add(bar);
    const bar2 = new THREE.Mesh(new THREE.BoxGeometry(.62, .04, .04), steelM); bar2.position.set(.31, 0, .23); pivot.add(bar2);
    const bar3 = bar2.clone(); bar3.position.z = -.23; pivot.add(bar3);
    const ch = new THREE.Mesh(cheeseG, cheeseM); ch.position.set(.2, .1, 0); g.add(ch);
    pivot.rotation.z = Math.PI * .92;
    scene.add(g);
    traps.push({ g, pivot, ch, x, y, z, arm: .5, snapped: false, t: 0 });
    hud();
  }

  /* hud: spare ammo for the gun in hand, then ornaments and traps */
  const box = document.createElement('div'); box.id = 'kitHud';
  const css = document.createElement('style');
  css.textContent = '#kitHud{position:absolute;left:16px;bottom:40px;font-size:14px;line-height:1.35;color:#f6ecd9;text-shadow:0 2px 0 #000}#kitHud b{color:#e8b84a}#kitHud .low{color:#ff8a8a}' +
    '#touch .kitB{position:absolute;pointer-events:auto;width:56px;height:56px;border-radius:50%;font:800 11px Nunito,sans-serif;color:#2a0510;background:#e8b84add;box-shadow:0 3px 0 #8a6010;touch-action:none}' +
    '#tGren{left:16px;top:96px}#tTrap{left:80px;top:96px}#touch .kitB[hidden]{display:none}';
  document.head.appendChild(css);
  const hudRoot = document.getElementById('hud'); if (hudRoot) hudRoot.appendChild(box);
  const touch = document.getElementById('touch');
  const mk = (id, label, k) => { const b = document.createElement('button'); b.id = id; b.className = 'kitB'; b.textContent = label; b.setAttribute('aria-label', label); b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); try { b.setPointerCapture(e.pointerId); } catch (_) {} startAim(k); }); b.addEventListener('pointerup', e => { e.preventDefault(); release(k); }); b.addEventListener('pointercancel', () => release(k)); if (touch) touch.appendChild(b); return b; };
  const tG = mk('tGren', 'ORN', 'gren'), tT = mk('tTrap', 'TRAP', 'trap');
  function hud() {
    const g = C.cur(), melee = C.melee && C.melee(g), lines = [];
    if (!melee && S.res[g] !== undefined) lines.push(`Spare ${NAMES[g]}: <b class="${S.res[g] === 0 ? 'low' : ''}">${S.res[g]}</b>`);
    const extra = [];
    if (C.grenades) extra.push(`Ornaments <b>${S.gren}</b>`);
    if (C.traps) extra.push(`Traps <b>${S.traps}</b>`);
    if (extra.length) lines.push(extra.join(' · '));
    box.innerHTML = lines.join('<br>');
    tG.hidden = !C.grenades; tT.hidden = !C.traps;
    tG.textContent = 'ORN ' + S.gren; tT.textContent = 'TRAP ' + S.traps;
  }

  // hold G or T to aim (an arc shows where it lands), let go to throw
  let aiming = null;
  const startAim = k => { if (!playing() || (k === 'gren' ? !C.grenades : !C.traps)) return; aiming = k; };
  const release = k => { if (aiming !== k) return; aiming = null; if (typeof ARMS !== 'undefined') ARMS.hideArc(); if (k === 'gren') throwNade(); else placeTrap(); };
  addEventListener('keydown', e => {
    if (!playing() || e.repeat) return;
    if (e.code === 'KeyG') startAim('gren');
    if (e.code === 'KeyT') startAim('trap');
  });
  addEventListener('keyup', e => { if (e.code === 'KeyG') release('gren'); if (e.code === 'KeyT') release('trap'); });

  function clear() {
    for (const a of [items, nades, traps]) { a.forEach(o => scene.remove(o.g)); a.length = 0; }
  }
  return {
    S, items, nades, traps,
    reset() {
      clear();
      S.res = Object.assign({}, C.start); S.gren = C.grenades ? C.startGren || 0 : 0; S.traps = C.traps ? C.startTraps || 0 : 0;
      S.trickT = C.trickle || 0; S.dryFor = 0;
      for (const [kind, x, y, z] of (C.placed ? C.placed() : [])) present(kind, x, y, z, 0);
      hud();
    },
    snap() { return { res: Object.assign({}, S.res), gren: S.gren, traps: S.traps }; },
    restore(o) { if (!o) return; S.res = Object.assign({}, o.res); S.gren = o.gren; S.traps = o.traps; hud(); },
    canReload(g) { return (S.res[g] || 0) > 0; },
    take(g, n) { const k = Math.max(0, Math.min(n, S.res[g] || 0)); S.res[g] -= k; hud(); return k; },
    dry(g) {
      if (S.dryT > 0) return; S.dryT = 1.4; sfxK.click();
      const others = owned().filter(o => o !== g && ((C.melee && C.melee(o)) || C.mag(o) + S.res[o] > 0));
      hint(others.length ? `Out of ${NAMES[g]}. Switch weapons (${isTouch ? 'tap SWAP' : 'Q'}) or grab a present` : `Out of ${NAMES[g]}. Grab a present!`);
    },
    drop, hud, throwNade, placeTrap, present,
    // a cannonball (or any shell): flies from o with velocity v and bursts on impact
    shell(o, v, R, D) {
      const g = new THREE.Mesh(new THREE.SphereGeometry(.16, 10, 8), new THREE.MeshStandardMaterial({ color: 0x15151a, metalness: .5, roughness: .4 }));
      g.position.copy(o); scene.add(g);
      nades.push({ g, p: o.clone(), v: v.clone(), t: 3, spin: 0, impact: true, R, D });
    },
    update(dt) {
      S.dryT = Math.max(0, S.dryT - dt); S.gcd = Math.max(0, S.gcd - dt); S.tcd = Math.max(0, S.tcd - dt);
      if (aiming && typeof ARMS !== 'undefined') { if (!playing()) { aiming = null; ARMS.hideArc(); } else { const { o, v } = lobStart(aiming); ARMS.showArc(o, v, 20, floor, aiming === 'gren' ? (C.gRadius || 4) : .7); } }
      if (flash && flash.intensity > 0) flash.intensity = Math.max(0, flash.intensity - dt * 30);
      const t = performance.now() / 1000;
      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        if (C.follow) C.follow(it, dt);
        const fl = floor(it.x, it.z, it.y + .3);
        if (it.y > fl + .01 || it.vy > 0) { it.vy -= 16 * dt; it.y = Math.max(fl, it.y + it.vy * dt); if (it.y <= fl) it.vy = 0; }
        it.g.position.set(it.x, it.y, it.z);
        it.body.rotation.y = t * 1.4 + it.ph; it.body.position.y = .08 + Math.sin(t * 3 + it.ph) * .06;
        if (it.life) { it.life -= dt; if (it.life < 4) it.g.visible = Math.floor(it.life * 6) % 2 === 0; if (it.life <= 0) { scene.remove(it.g); items.splice(i, 1); continue; } }
        if (playing() && Math.hypot(P.x - it.x, P.z - it.z) < (C.reach || 1.4) && (C.ignoreY || Math.abs((P.y || 0) - it.y) < 2.2) && give(it)) { scene.remove(it.g); items.splice(i, 1); hud(); }
      }
      for (let i = nades.length - 1; i >= 0; i--) {
        const n = nades[i];
        n.t -= dt; n.v.y -= 20 * dt;
        const step = tmp.copy(n.v).multiplyScalar(dt), L = step.length();
        if (L > 0 && C.hit) {
          const dir = step.clone().divideScalar(L), hitT = C.hit(n.p, dir, L);
          if (hitT < L) { n.p.addScaledVector(dir, Math.max(0, hitT - .2)); n.v.x *= -.35; n.v.z *= -.35; if (dir.y > .5) n.v.y *= -.3; if (n.impact && n.landFuse === undefined) n.t = 0; }
          else n.p.add(step);
        } else n.p.add(step);
        const fl = floor(n.p.x, n.p.z, n.p.y + .3) + .17;
        if (n.p.y < fl) {
          if (n.trap) { setTrap(n.p.x, fl, n.p.z, Math.atan2(n.v.x, n.v.z)); scene.remove(n.g); nades.splice(i, 1); continue; }
          n.p.y = fl; n.v.y = Math.abs(n.v.y) * .3; n.v.x *= .6; n.v.z *= .6;
          if (n.landFuse !== undefined) { n.t = Math.min(n.t, n.landFuse); n.landFuse = undefined; n.impact = false; } else if (n.impact) n.t = 0;
        }
        n.g.position.copy(n.p); n.g.rotation.x += n.spin * dt; n.g.rotation.z += n.spin * .7 * dt;
        if (n.trap) { n.g.rotation.y += dt * 4; if (n.t <= 0) { scene.remove(n.g); nades.splice(i, 1); } continue; }
        const touching = C.enemies().some(e => !e.dying && Math.hypot(e.x - n.p.x, e.z - n.p.z) < (e.r || .6) + .3 && Math.abs(ey(e) + .6 - n.p.y) < 1.2);
        if (n.t <= 0 || touching) { explode(n.p.clone(), n.R, n.D); scene.remove(n.g); nades.splice(i, 1); }
      }
      for (let i = traps.length - 1; i >= 0; i--) {
        const tr = traps[i];
        if (tr.snapped) {
          tr.t += dt; tr.pivot.rotation.z = Math.max(0, tr.pivot.rotation.z - dt * 30);
          if (tr.t > 1.5) { scene.remove(tr.g); traps.splice(i, 1); }
          continue;
        }
        if ((tr.arm -= dt) > 0) continue;
        for (const e of C.enemies()) {
          if (e.dying || C.trapSkip && C.trapSkip(e)) continue;
          if (Math.hypot(e.x - tr.x, e.z - tr.z) < .7 + (e.r || .5) * .35 && Math.abs(ey(e) - tr.y) < 1.2) {
            tr.snapped = true; tr.ch.visible = false; sfxK.snap();
            hurt(e, C.tDmg || 10, new THREE.Vector3(tr.x, tr.y + .3, tr.z));
            break;
          }
        }
      }
      if (!playing()) return;
      // a steady trickle of presents, and never leave a careful player stuck
      if (C.trickle && (S.trickT -= dt) <= 0) { S.trickT = C.trickle; if (items.filter(i => !i.life).length < (C.maxItems || 4)) spawnAt(dropKind()); }
      if (totalAmmo() === 0 && !items.some(i => C.guns.includes(i.kind))) {
        if ((S.dryFor += dt) > 5) {
          S.dryFor = 0;
          const kind = owned().find(g => !C.melee || !C.melee(g)) || 'musket';
          present(kind, P.x, (P.y || 0) + 5, P.z, 0);
          hint('A present tumbles down from above');
        }
      } else S.dryFor = 0;
    }
  };
})();
