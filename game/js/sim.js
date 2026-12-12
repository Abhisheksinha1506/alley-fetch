'use strict';
const SIM = (() => {
  const D = DATA, W = D.WORLD;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rand = (a, b) => a + Math.random() * (b - a);
  const TAU = Math.PI * 2;

  function create() { return { phase: 'title', mode: 'alley', score: 0, msg: '', msgT: 0, hidden: 0 }; }
  function start(s, mode) {
    s.mode = mode || 'alley';
    const sc = D.SCENES[s.mode];
    s.s = {
      scene: sc, time: 0,
      player: { x: sc.player.x, y: sc.player.y, target: null, moving: false, hidden: false, hiddenT: 0 },
      objects: sc.objects.map(o => ({ ...o, taken: false, revealed: o.kind !== 'hidden' })),
      inventory: [], selected: null,
      cat: { x: 330, y: 200, distracted: 0, chasing: false },
      seeker: { x: 320, y: 60, state: 'patrol', wp: 0, investigate: null, seesYou: false },
      ball: null, score: 0, fetchT: 60, hideNeeded: 20, hidden: 0,
      shake: 0, won: false,
    };
    s.phase = 'play';
    s.msg = sc.goal; s.msgT = 4;
    if (s.mode === 'alley') s.score = 0;
  }
  function toast(s, m) { s.msg = m; s.msgT = 2.4; }

  function sceneObjs(s) { return s.s.objects; }
  function objAt(s, x, y) {
    let best = null, bd = 1e9;
    for (const o of sceneObjs(s)) {
      if (o.taken || o.done || (o.kind === 'hidden' && !o.revealed)) continue;
      const d = Math.hypot(o.x - x, o.y - y);
      if (d < 30 && d < bd) { bd = d; best = o; }
    }
    return best;
  }
  function invHas(s, item) { return s.s.inventory.includes(item); }

  // ---- point-and-click: walk to point, then interact ----
  function click(s, x, y) {
    const st = s.s, p = st.player;
    if (st.selected) { useItem(s, x, y); return; }
    const o = objAt(s, x, y);
    if (!o || o.kind !== 'hide') { p.hidden = false; p.hiddenSpot = null; }
    p.target = { x, y, obj: o }; p.moving = true;
  }
  function arrive(s) {
    const st = s.s, p = st.player, t = p.target;
    if (!t) return;
    const o = t.obj;
    if (o) interact(s, o);
    p.target = null; p.moving = false;
  }
  function interact(s, o) {
    const st = s.s, p = st.player;
    switch (o.kind) {
      case 'pickup':
        o.taken = true; st.inventory.push(o.item); st.score += 50;
        toast(s, `Got ${D.ITEMS[o.item].label}`);
        break;
      case 'use':
        if (o.id === 'mat') { o.revealed = true; o.done = true; st.objects.find(x => x.id === 'key').revealed = true; toast(s, 'Something glints under the mat…'); st.score += 25; }
        if (o.id === 'thrower') throwBall(s);
        break;
      case 'hidden':
        if (o.revealed) { o.taken = true; st.inventory.push(o.item); st.score += 50; toast(s, `Got ${D.ITEMS[o.item].label}`); }
        else toast(s, 'It\'s stuck — try the doormat first.');
        break;
      case 'exit':
        if (invHas(s, 'key')) {
          if (!(st.cat.chasing && st.cat.distracted > 0)) { toast(s, 'The cat blocks the gate — distract it first!'); break; }
          s.phase = 'win'; st.won = true; toast(s, 'YOU ESCAPED THE ALLEY!'); s.msgT = 999;
        } else toast(s, 'Locked. The key must be nearby…');
        break;
      case 'npc':
        if (o.npc === 'cat') {
          if (st.selected === 'ball' || invHas(s, 'ball')) {
            st.cat.chasing = true; st.cat.distracted = 6; st.cat.tx = rand(100, 500); st.cat.ty = rand(100, 400);
            // consume ball if selected
            if (st.selected === 'ball') { st.inventory.splice(st.inventory.indexOf('ball'), 1); st.selected = null; }
            toast(s, 'The cat is OFF after the ball!'); st.score += 100;
          } else toast(s, 'The cat eyes you hungrily. It likes tennis balls…');
        }
        break;
      case 'hide':
        p.hidden = true; p.hiddenSpot = o.spot; p.hiddenT = 0;
        toast(s, `Hidden in the ${o.label.toLowerCase()}`);
        break;
      case 'flavor': toast(s, 'Just a quiet ' + o.label.toLowerCase() + '.'); break;
    }
  }
  function useItem(s, x, y) {
    const st = s.s, item = st.selected;
    if (!item) return;
    const o = objAt(s, x, y);
    st.selected = null;
    if (item === 'key' && o && o.id === 'gate' && invHas(s, 'key')) {
      // handled via exit interact path
      st.player.target = { x: o.x, y: o.y, obj: o }; st.player.moving = true;
      return;
    }
    if (item === 'ball' && o && o.npc === 'cat') {
      st.cat.chasing = true; st.cat.distracted = 6; st.cat.tx = rand(100, 500); st.cat.ty = rand(100, 400);
      st.inventory.splice(st.inventory.indexOf('ball'), 1);
      toast(s, 'Bullseye — cat is chasing the ball!'); st.score += 100; return;
    }
    toast(s, `Used ${D.ITEMS[item].label}`);
  }
  function selectItem(s, item) {
    s.s.selected = s.s.selected === item ? null : item;
    toast(s, s.s.selected ? `Selected: ${D.ITEMS[item].label} — click a target` : 'Put it away');
  }
  function throwBall(s) {
    const st = s.s;
    st.ball = { x: st.player.x, y: st.player.y - 20, vx: rand(-120, 120), vy: rand(-260, -180), t: 0 };
    toast(s, 'Fetch!');
  }

  // ---- per-frame update ----
  function step(s, inp, dt) {
    dt = Math.min(dt, 0.05);
    const st = s.s; if (!st) return;
    if (s.phase === 'title') return;
    if (['win', 'lose'].includes(s.phase)) {
      for (const pt of st.parts || []) { pt.t -= dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; }
      st.parts = (st.parts || []).filter(p => p.t > 0);
      if (s.msgT > 0 && s.msgT < 900) s.msgT -= dt;
      return;
    }
    st.time += dt;
    const p = st.player;
    // point-and-click movement: ease toward target
    if (p.target && p.moving) {
      const dx = p.target.x - p.x, dy = p.target.y - p.y, d = Math.hypot(dx, dy);
      const sp = 170;
      if (d < 8) arrive(s);
      else { p.x += (dx / d) * Math.min(sp * dt, d); p.y += (dy / d) * Math.min(sp * dt, d); }
    }
    // hide mode: hidden spots conceal; seeker AI
    if (s.mode === 'hide') {
      if (p.hidden) { p.hiddenT += dt; st.hidden += dt; }
      const sk = st.seeker;
      const pd = Math.hypot(p.x - sk.x, p.y - sk.y);
      // line of sight blocked if player hidden and spot between? simplify: hidden = invisible unless seeker adjacent & investigates
      sk.stateT = (sk.stateT || 0) - dt;
      if (sk.state === 'patrol') {
        // patrol waypoints
        const wps = [[320, 100], [120, 200], [520, 200], [320, 350]];
        const wp = wps[sk.wp];
        const dx = wp[0] - sk.x, dy = wp[1] - sk.y, d = Math.hypot(dx, dy);
        if (d < 15) { sk.wp = (sk.wp + 1) % wps.length; sk.stateT = 1; }
        else { sk.x += (dx / d) * 90 * dt; sk.y += (dy / d) * 90 * dt; }
        // spot player: not hidden, within 220, roughly same area
        if (!p.hidden && pd < 220) { sk.state = 'chase'; sk.stateT = 0; }
      } else if (sk.state === 'chase') {
        if (p.hidden) {
          // investigate last seen pos once
          if (sk.stateT <= 0) { sk.state = 'search'; sk.stateT = 3; sk.investigate = { x: p.x, y: p.y }; }
        } else {
          const dx = p.x - sk.x, dy = p.y - sk.y, d = Math.hypot(dx, dy) || 1;
          sk.x += (dx / d) * 130 * dt; sk.y += (dy / d) * 130 * dt;
          if (pd < 26 && !p.hidden) { s.phase = 'lose'; toast(s, 'TAGGED! The mailman got you.'); s.msgT = 999; }
          if (pd > 300) sk.state = 'patrol';
        }
      } else if (sk.state === 'search') {
        const iv = sk.investigate || { x: sk.x, y: sk.y };
        const dx = iv.x - sk.x, dy = iv.y - sk.y, d = Math.hypot(dx, dy);
        if (d > 12) { sk.x += (dx / d) * 110 * dt; sk.y += (dy / d) * 110 * dt; }
        else sk.stateT -= dt;
        if (sk.stateT <= 0) sk.state = 'patrol';
        // re-spot if player unhidden close
        if (!p.hidden && pd < 180) { sk.state = 'chase'; }
      }
      // win: accumulate 20 hidden seconds
      if (st.hidden >= st.hideNeeded && s.phase === 'play') {
        s.phase = 'win'; toast(s, `HIDDEN LONG ENOUGH — ${Math.round(st.hidden)}s`); s.msgT = 999;
      }
      // leaving hide spot
      if (!p.hidden && p.hiddenSpot) { /* moved via click elsewhere */ }
    }
    // alley cat AI
    if (s.mode === 'alley') {
      const c = st.cat;
      if (c.chasing && c.distracted > 0) {
        c.distracted -= dt;
        const dx = (c.tx ?? c.x) - c.x, dy = (c.ty ?? c.y) - c.y, d = Math.hypot(dx, dy);
        if (d > 12) { c.x += (dx / d) * 140 * dt; c.y += (dy / d) * 140 * dt; }
        else { c.tx = rand(80, 580); c.ty = rand(60, 420); }
        if (c.distracted <= 0) c.chasing = false;
      } else {
        // cat patrols near gate
        c.x += Math.sin(st.time * 0.7) * 12 * dt;
        c.y += Math.cos(st.time * 0.9) * 8 * dt;
        c.x = clamp(c.x, 310, 620); c.y = clamp(c.y, 60, 420);
      }
      // gate blocked while cat near & not distracted
      const g = st.objects.find(o => o.id === 'gate');
      const gd = Math.hypot(p.x - g.x, p.y - g.y);
      // reveal key only after mat lifted (handled in interact)
    }
    // arcade fetch ball physics
    if (s.mode === 'arcade' && st.ball) {
      const b = st.ball;
      b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 500 * dt;
      // walls bounce/stop
      for (const w of st.scene.walls) {
        if (b.x > w[0] && b.x < w[0] + w[2] && b.y > w[1] && b.y < w[1] + w[3]) { b.vy = -b.vy * 0.4; b.y = w[1] - 4; }
      }
      b.x = clamp(b.x, 10, W.w - 10); b.y = clamp(b.y, 10, W.h - 10);
      const pd = Math.hypot(b.x - p.x, b.y - p.y);
      if (pd < 22) { // caught
        st.score += 100; st.fetchT += 2; toast(s, 'GOOD FETCH! +100');
        st.ball = null;
      } else if (b.y > W.h - 12 && Math.abs(b.vy) < 40) { // landed
        st.ball = { x: b.x, y: b.y, vx: 0, vy: 0, t: 99, landed: true };
        toast(s, 'Ball down — click THROW to go again');
      }
      st.fetchT -= dt;
    } else if (s.mode === 'arcade') st.fetchT -= dt;
    if (s.mode === 'arcade' && st.fetchT <= 0 && s.phase === 'play') { s.phase = 'lose'; toast(s, `TIME! Score ${st.score}`); s.msgT = 999; }
    if (s.msgT > 0 && s.msgT < 900) s.msgT -= dt;
    if (st.shake > 0) st.shake = Math.max(0, st.shake - dt * 20);
  }
  return { create, start, step, click, selectItem, objAt };
})();
if (typeof module !== 'undefined') module.exports = SIM;
