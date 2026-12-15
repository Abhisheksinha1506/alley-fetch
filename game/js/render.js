'use strict';
// Alley Fetch — canvas renderer. Point-and-click backyard scenes:
// brick yard, wooden fence, porch; detailed dog/cat/seeker sprites,
// hide spots, gate, arc'd tennis ball, particles and a clean HUD.
const RENDER = (() => {
  const D = DATA, W = D.WORLD.w, H = D.WORLD.h;
  const FX = (typeof window !== 'undefined' ? window.FX : require('./fx.js'));
  let ctx;
  function init(cv) { ctx = cv.getContext('2d'); }

  // ---------- scenery per scene ----------
  function backdrop(s) {
    const mode = s.mode;
    if (mode === 'hide') {
      // garden park: grass, hedge line, path
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#1c3a24'); g.addColorStop(0.55, '#2e5233'); g.addColorStop(1, '#4a6b3a');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      // distant hedge
      ctx.fillStyle = '#1f4429';
      for (let i = 0; i < 16; i++) {
        ctx.beginPath(); ctx.arc(i * 44 + 10, 60 + (i % 2) * 6, 26, Math.PI, 0); ctx.fill();
      }
      ctx.fillRect(0, 60, W, 40);
      // path
      ctx.fillStyle = '#8d6e63'; ctx.fillRect(0, 300, W, 180);
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      for (let i = 0; i < 12; i++) ctx.fillRect(i * 56 + 8, 320 + (i % 3) * 30, 40, 6);
      // grass tufts
      ctx.strokeStyle = '#4a7c3a'; ctx.lineWidth = 2;
      for (let i = 0; i < 40; i++) {
        const gx = (i * 97) % W, gy = 90 + (i * 53) % 200;
        ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx - 3, gy - 8); ctx.moveTo(gx, gy); ctx.lineTo(gx + 3, gy - 8); ctx.stroke();
      }
    } else {
      // alley/arcade: brick wall top, wooden fence, dirt ground
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#3e2723'); g.addColorStop(0.5, '#5d4037'); g.addColorStop(1, '#6d4c41');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, 220);
      // brick courses
      ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1;
      for (let y = 8; y < 220; y += 18) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      for (let y = 0, r = 0; y < 220; y += 18, r++) {
        for (let x = (r % 2) * 30; x < W; x += 60) {
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 18); ctx.stroke();
        }
      }
      // ivy patches
      ctx.fillStyle = 'rgba(46,94,46,0.5)';
      for (let i = 0; i < 10; i++) {
        const ix = (i * 211) % W, iy = 30 + (i * 37) % 170;
        ctx.beginPath(); ctx.arc(ix, iy, 10 + (i % 3) * 4, 0, 7); ctx.fill();
      }
      // wooden fence at y=220
      ctx.fillStyle = '#8d6e63'; ctx.fillRect(0, 220, W, 24);
      ctx.fillStyle = '#6d4c41';
      for (let x = 6; x < W; x += 34) ctx.fillRect(x, 214, 8, 34);
      ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(0, 240, W, 4);
      // dirt ground
      const g2 = ctx.createLinearGradient(0, 244, 0, H);
      g2.addColorStop(0, '#795548'); g2.addColorStop(1, '#4e342e');
      ctx.fillStyle = g2; ctx.fillRect(0, 244, W, H - 244);
      // pebbles
      ctx.fillStyle = 'rgba(0,0,0,0.15)';
      for (let i = 0; i < 30; i++) {
        const px = (i * 89) % W, py = 260 + (i * 67) % (H - 280);
        ctx.beginPath(); ctx.arc(px, py, 2 + (i % 3), 0, 7); ctx.fill();
      }
    }
    // scene walls (solid barriers)
    const st = s.s;
    if (st) for (const w of st.scene.walls) {
      ctx.fillStyle = 'rgba(38,50,56,0.55)';
      ctx.fillRect(w[0], w[1], w[2], w[3]);
      ctx.strokeStyle = '#263238'; ctx.lineWidth = 2; ctx.strokeRect(w[0], w[1], w[2], w[3]);
    }
  }

  function drawDog(ctx, x, y, o) {
    // o: {chasing, moving, dir, wag}
    ctx.save(); ctx.translate(x, y);
    const wag = Math.sin((o.t || 0) * 8) * (o.chasing ? 0.6 : 0.25);
    // tail
    ctx.strokeStyle = '#8d6e63'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-10, -4);
    ctx.quadraticCurveTo(-18, -10 - wag * 8, -22, -4 - wag * 10); ctx.stroke();
    // body
    const bg = ctx.createLinearGradient(0, -12, 0, 6);
    bg.addColorStop(0, '#eceff1'); bg.addColorStop(1, '#b0bec5');
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.ellipse(0, -4, 12, 9, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#455a64'; ctx.lineWidth = 1.5; ctx.stroke();
    // chest
    ctx.fillStyle = '#cfd8dc'; ctx.beginPath(); ctx.ellipse(8, -2, 6, 6, 0, 0, 7); ctx.fill();
    // head
    ctx.fillStyle = '#eceff1'; ctx.beginPath(); ctx.arc(10, -9, 8, 0, 7); ctx.fill();
    ctx.strokeStyle = '#455a64'; ctx.lineWidth = 1.5; ctx.stroke();
    // snout + nose
    ctx.fillStyle = '#eceff1'; ctx.beginPath(); ctx.ellipse(16, -6, 5, 4, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#263238'; ctx.beginPath(); ctx.arc(20, -6, 2.4, 0, 7); ctx.fill();
    // eyes
    ctx.fillStyle = '#263238';
    ctx.beginPath(); ctx.arc(11, -11, 1.8, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(15, -11, 1.8, 0, 7); ctx.fill();
    // ears (floppy)
    ctx.fillStyle = '#b0a49a';
    ctx.beginPath(); ctx.ellipse(5, -14, 3.5, 6, 0.5, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(12, -15, 3.5, 6, -0.5, 0, 7); ctx.fill();
    // legs (walk cycle)
    const sw = o.moving ? Math.sin((o.t || 0) * 10) * 3 : 0;
    ctx.strokeStyle = '#b0bec5'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-6, 2); ctx.lineTo(-6 + sw, 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, 2); ctx.lineTo(6 - sw, 8); ctx.stroke();
    // collar
    ctx.strokeStyle = o.chasing ? '#ef5350' : '#e53935'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(9, -6, 7, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    ctx.restore();
  }

  function drawCat(ctx, x, y, chasing, t) {
    ctx.save(); ctx.translate(x, y);
    const stretch = chasing ? 1.25 : 1;
    ctx.scale(stretch, 1);
    // tail up
    ctx.strokeStyle = '#78909c'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-8, -2);
    ctx.quadraticCurveTo(-16, -12 - Math.sin(t * 4) * 3, -18, -18); ctx.stroke();
    // body
    ctx.fillStyle = chasing ? '#ff7043' : '#90a4ae';
    ctx.beginPath(); ctx.ellipse(0, -2, 10, 7, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#37474f'; ctx.lineWidth = 1.5; ctx.stroke();
    // head
    ctx.beginPath(); ctx.arc(8, -6, 6, 0, 7); ctx.fill(); ctx.stroke();
    // ears
    ctx.beginPath(); ctx.moveTo(4, -11); ctx.lineTo(5, -16); ctx.lineTo(8, -12); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, -12); ctx.lineTo(12, -17); ctx.lineTo(13, -11); ctx.fill(); ctx.stroke();
    // eyes (angry when chasing)
    ctx.fillStyle = '#263238';
    ctx.beginPath(); ctx.arc(9, -7, 1.5, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(12, -7, 1.5, 0, 7); ctx.fill();
    if (chasing) {
      ctx.strokeStyle = '#d32f2f'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(6, -9); ctx.lineTo(10, -8); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(14, -9); ctx.lineTo(10, -8); ctx.stroke();
    }
    ctx.restore();
    if (chasing) {
      ctx.strokeStyle = 'rgba(239,83,80,0.8)'; ctx.lineWidth = 2; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.arc(x, y - 2, 18 + Math.sin(t * 10) * 3, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    }
  }

  function drawSeeker(ctx, x, y, st, t) {
    // mailman with cap + mailbag
    ctx.save(); ctx.translate(x, y);
    const walk = Math.sin(t * 8) * 3;
    // legs
    ctx.strokeStyle = '#37474f'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-2, 2); ctx.lineTo(-2 + walk, 10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4, 2); ctx.lineTo(4 - walk, 10); ctx.stroke();
    // body (uniform blue)
    ctx.fillStyle = '#3949ab';
    ctx.fillRect(-6, -14, 14, 16);
    ctx.strokeStyle = '#1a237e'; ctx.lineWidth = 1.5; ctx.strokeRect(-6, -14, 14, 16);
    // arms
    ctx.strokeStyle = '#3949ab'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-4, -10); ctx.lineTo(-10 - walk, -2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, -10); ctx.lineTo(12 + walk, -2); ctx.stroke();
    // mailbag
    ctx.fillStyle = '#6d4c41'; ctx.beginPath(); ctx.arc(-12, 2, 6, 0, 7); ctx.fill();
    ctx.strokeStyle = '#4e342e'; ctx.lineWidth = 1.5; ctx.stroke();
    // head + cap
    ctx.fillStyle = '#ffcc9e'; ctx.beginPath(); ctx.arc(2, -20, 6, 0, 7); ctx.fill();
    ctx.fillStyle = '#283593'; ctx.beginPath(); ctx.arc(2, -22, 6.5, Math.PI, 0); ctx.fill();
    ctx.fillRect(2, -24, 8, 3);
    // eyes
    ctx.fillStyle = '#263238'; ctx.beginPath(); ctx.arc(4, -20, 1.2, 0, 7); ctx.fill();
    // state tint ring
    const col = st === 'chase' ? '#ef5350' : st === 'investigate' ? '#ffca28' : '#66bb6a';
    ctx.strokeStyle = col; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 20, 0, 7); ctx.stroke();
    ctx.fillStyle = col; ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center';
    ctx.fillText(st.toUpperCase(), 0, -30);
    ctx.restore();
  }

  function drawObject(s, o, t) {
    switch (o.kind) {
      case 'pickup': {
        const it = D.ITEMS[o.item];
        FX.glow(ctx, o.x, o.y, 14, it.color, 0.5);
        ctx.fillStyle = it.color;
        ctx.beginPath(); ctx.arc(o.x, o.y, 8, 0, 7); ctx.fill();
        const gg = ctx.createRadialGradient(o.x - 2, o.y - 2, 1, o.x, o.y, 8);
        gg.addColorStop(0, 'rgba(255,255,255,0.8)'); gg.addColorStop(1, 'rgba(0,0,0,0.3)');
        ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(o.x, o.y, 8, 0, 7); ctx.fill();
        ctx.strokeStyle = '#333'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 8px monospace'; ctx.textAlign = 'center';
        ctx.fillText(it.icon, o.x, o.y + 3);
        break;
      }
      case 'use':
        if (o.id === 'mat') {
          ctx.fillStyle = '#8d6e63'; ctx.fillRect(o.x - 18, o.y - 8, 36, 16);
          ctx.strokeStyle = '#4e342e'; ctx.lineWidth = 2; ctx.strokeRect(o.x - 18, o.y - 8, 36, 16);
          ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 1;
          for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(o.x - 18 + i * 9, o.y - 8); ctx.lineTo(o.x - 18 + i * 9, o.y + 8); ctx.stroke(); }
          ctx.fillStyle = '#5d4037'; ctx.font = '8px monospace'; ctx.textAlign = 'center';
          ctx.fillText('DOORMAT', o.x, o.y - 14);
        }
        if (o.id === 'thrower') {
          FX.glow(ctx, o.x, o.y, 30, '#ffd54f', 0.4 + Math.sin(t * 4) * 0.15);
          ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 13px monospace'; ctx.textAlign = 'center';
          ctx.fillText('FETCH!', o.x, o.y - 20);
          ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]);
          ctx.beginPath(); ctx.arc(o.x, o.y, 26, 0, 7); ctx.stroke(); ctx.setLineDash([]);
        }
        break;
      case 'hidden': {
        if (!o.revealed) break;
        FX.glow(ctx, o.x, o.y, 16, D.ITEMS[o.item].color, 0.7);
        ctx.fillStyle = D.ITEMS[o.item].color;
        ctx.beginPath(); ctx.arc(o.x, o.y, 7, 0, 7); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
        break;
      }
      case 'exit': {
        const unlocked = !(o.needs && !s.s.inventory.includes('key'));
        const col = unlocked ? '#66bb6a' : '#78909c';
        // gate posts + arch
        ctx.fillStyle = '#5d4037';
        ctx.fillRect(o.x - 14, o.y - 30, 8, 52);
        ctx.fillRect(o.x + 6, o.y - 30, 8, 52);
        ctx.fillStyle = '#6d4c41'; ctx.fillRect(o.x - 18, o.y - 34, 36, 8);
        // bars
        ctx.strokeStyle = unlocked ? '#81c784' : '#546e7a'; ctx.lineWidth = 2;
        for (let i = -1; i <= 1; i++) {
          ctx.beginPath(); ctx.moveTo(o.x + i * 6, o.y - 26); ctx.lineTo(o.x + i * 6, o.y + 22); ctx.stroke();
        }
        ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.setLineDash([5, 4]);
        ctx.strokeRect(o.x - 10, o.y - 22, 20, 44); ctx.setLineDash([]);
        ctx.fillStyle = col; ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center';
        ctx.fillText(unlocked ? 'OPEN' : 'LOCKED', o.x, o.y + 34);
        break;
      }
      case 'npc':
        if (o.npc === 'cat') drawCat(ctx, o.x, o.y, s.s.cat && s.s.cat.chasing, t);
        if (o.npc === 'seeker') drawSeeker(ctx, o.x, o.y, s.s.seeker ? s.s.seeker.state : 'patrol', t);
        break;
      case 'hide': {
        const cols = { bush: '#33691e', bench: '#6d4c41', house: '#8d6e63' };
        ctx.fillStyle = cols[o.spot] || '#555';
        if (o.spot === 'bush') {
          ctx.beginPath(); ctx.arc(o.x, o.y, 18, 0, 7); ctx.fill();
          ctx.fillStyle = '#558b2f';
          ctx.beginPath(); ctx.arc(o.x - 6, o.y - 6, 10, 0, 7); ctx.fill();
          ctx.beginPath(); ctx.arc(o.x + 7, o.y - 4, 9, 0, 7); ctx.fill();
        } else if (o.spot === 'bench') {
          ctx.fillStyle = '#8d6e63'; ctx.fillRect(o.x - 20, o.y - 12, 40, 6); ctx.fillRect(o.x - 20, o.y - 4, 40, 5);
          ctx.fillStyle = '#5d4037'; ctx.fillRect(o.x - 16, o.y - 2, 5, 14); ctx.fillRect(o.x + 11, o.y - 2, 5, 14);
        } else if (o.spot === 'house') {
          ctx.fillStyle = '#8d6e63'; ctx.fillRect(o.x - 16, o.y - 14, 32, 26);
          ctx.fillStyle = '#a1887f'; ctx.beginPath(); ctx.moveTo(o.x - 20, o.y - 14); ctx.lineTo(o.x, o.y - 26); ctx.lineTo(o.x + 20, o.y - 14); ctx.fill();
          ctx.fillStyle = '#4e342e'; ctx.beginPath(); ctx.arc(o.x, o.y + 2, 5, 0, 7); ctx.fill();
        }
        ctx.strokeStyle = '#263238'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(o.x, o.y, 18, 0, 7); ctx.stroke();
        ctx.fillStyle = '#eceff1'; ctx.font = 'bold 8px monospace'; ctx.textAlign = 'center';
        ctx.fillText(o.label.split(' ')[0].toUpperCase(), o.x, o.y - 24);
        break;
      }
      case 'flavor':
        ctx.fillStyle = '#90a4ae'; ctx.font = '9px monospace'; ctx.textAlign = 'center';
        ctx.fillText('·', o.x, o.y + 3);
        break;
    }
  }

  function draw(s, dt) {
    const t = (s.s ? s.s.time : 0) || 0;
    backdrop(s);
    const st = s.s;
    if (!st) return; // title screen: game.js draws its own overlay
    const shx = st.shake ? (Math.random() - 0.5) * st.shake : 0;
    const shy = st.shake ? (Math.random() - 0.5) * st.shake : 0;
    ctx.save(); ctx.translate(shx, shy);

    // cat npc follows its own x/y from sim (may differ from object pos while chasing)
    const catObj = st.scene.objects.find(o => o.npc === 'cat');
    const seekerObj = st.scene.objects.find(o => o.npc === 'seeker');

    for (const o of st.objects) {
      if (o.taken || (o.kind === 'hidden' && !o.revealed)) continue;
      if (o.npc === 'cat') {
        drawCat(ctx, st.cat.x, st.cat.y, st.cat.chasing, t);
        continue;
      }
      if (o.npc === 'seeker') {
        drawSeeker(ctx, st.seeker.x, st.seeker.y, st.seeker.state, t);
        continue;
      }
      drawObject(s, o, t);
    }
    // hide-mode vision indicator
    if (s.mode === 'hide') {
      const sk = st.seeker;
      ctx.fillStyle = sk.state === 'chase' ? 'rgba(239,83,80,0.14)' : 'rgba(255,213,79,0.07)';
      ctx.beginPath(); ctx.arc(sk.x, sk.y, 220, 0, 7); ctx.fill();
      // investigate marker
      if (sk.investigate) {
        ctx.strokeStyle = '#ffca28'; ctx.lineWidth = 2; ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.arc(sk.investigate.x, sk.investigate.y, 30, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      }
    }
    // arcade ball with trail
    if (st.ball) {
      // trail
      if (st.ball.trail) {
        for (let i = 0; i < st.ball.trail.length; i++) {
          const tp = st.ball.trail[i];
          ctx.globalAlpha = (i / st.ball.trail.length) * 0.4;
          ctx.fillStyle = '#ffd54f';
          ctx.beginPath(); ctx.arc(tp.x, tp.y, 5 - i * 0.4, 0, 7); ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      FX.glow(ctx, st.ball.x, st.ball.y, 16, '#ffd54f', 0.6);
      ctx.fillStyle = '#ffd54f'; ctx.beginPath(); ctx.arc(st.ball.x, st.ball.y, 7, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(st.ball.x - 2, st.ball.y - 2, 2.5, 0, 7); ctx.fill();
      ctx.strokeStyle = '#8d6e63'; ctx.lineWidth = 1; ctx.stroke();
    }
    // player dog
    const p = st.player;
    if (p.hidden) {
      ctx.fillStyle = 'rgba(120,144,156,0.35)';
      ctx.beginPath(); ctx.ellipse(p.x, p.y, 12, 9, 0, 0, 7); ctx.fill();
    }
    drawDog(ctx, p.x, p.y, { chasing: s.mode === 'alley' && st.cat.chasing, moving: p.moving, t });
    if (p.hidden) {
      ctx.fillStyle = '#90a4ae'; ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center';
      ctx.fillText('HIDDEN', p.x, p.y - 20);
    }
    // particles
    for (const pt of (st.parts || [])) {
      ctx.globalAlpha = Math.max(0, pt.t * 2); ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x - 1.5, pt.y - 1.5, 3, 3);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    hud(s);
    if (s.msg && s.msgT > 0) {
      FX.panel(ctx, W / 2 - 300, H - 50, 600, 36, { radius: 10, fill: 'rgba(10,16,10,0.85)', border: '#ffd54f' });
      ctx.fillStyle = '#ffd54f'; ctx.font = '12px monospace'; ctx.textAlign = 'center';
      wrapText(ctx, s.msg, W / 2, H - 28, 560, 15);
    }
  }

  function wrapText(c, text, x, y, maxW, lh) {
    const words = text.split(' '); let line = '', yy = y;
    for (const w of words) {
      const t = line + w + ' ';
      if (c.measureText(t).width > maxW && line) { c.fillText(line, x, yy); line = w + ' '; yy += lh; }
      else line = t;
    }
    c.fillText(line, x, yy);
  }

  function hud(s) {
    const st = s.s;
    FX.panel(ctx, 0, 0, W, 42, { radius: 0, fill: 'rgba(8,12,8,0.8)', border: 'rgba(255,255,255,0.1)' });
    ctx.fillStyle = '#eceff1'; ctx.font = 'bold 12px monospace'; ctx.textAlign = 'left';
    ctx.fillText(st.scene.name, 10, 17);
    ctx.fillStyle = '#b0bec5'; ctx.font = '10px monospace';
    ctx.fillText(st.scene.sub, 10, 31);
    ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 12px monospace'; ctx.textAlign = 'right';
    ctx.fillText('SCORE ' + s.score, W - 10, 17);
    if (s.mode === 'hide') {
      ctx.fillStyle = '#b0bec5'; ctx.textAlign = 'center'; ctx.font = '11px monospace';
      ctx.fillText(`HIDDEN ${Math.floor(st.hidden)}/${st.hideNeeded}s`, 340, 18);
      ctx.fillStyle = st.seeker.state === 'chase' ? '#ef5350' : '#ffd54f';
      ctx.fillText('MAILMAN: ' + st.seeker.state.toUpperCase(), 340, 33);
    }
    if (s.mode === 'arcade') {
      ctx.fillStyle = '#ffd54f'; ctx.textAlign = 'center'; ctx.font = '11px monospace';
      ctx.fillText(`TIME ${Math.max(0, st.fetchT).toFixed(0)}s`, 520, 18);
      ctx.fillStyle = st.ball ? '#66bb6a' : '#ef5350';
      ctx.fillText(st.ball ? 'BALL LIVE' : 'BALL DOWN', 520, 33);
    }
    // inventory
    let ix = W - 20;
    for (let i = st.inventory.length - 1; i >= 0; i--) {
      const it = st.inventory[i]; ix -= 36;
      const itd = D.ITEMS[it];
      ctx.fillStyle = st.selected === it ? '#ffd54f' : itd.color;
      ctx.beginPath(); ctx.arc(ix, 21, 13, 0, 7); ctx.fill();
      ctx.strokeStyle = '#000'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 10px monospace'; ctx.textAlign = 'center';
      ctx.fillText(itd.icon, ix, 25);
      ctx.fillStyle = '#ffd54f'; ctx.font = '8px monospace';
      ctx.fillText(itd.label.split(' ')[0], ix, 42);
    }
    // mode tabs
    ctx.textAlign = 'center'; ctx.font = 'bold 10px monospace';
    ['ALLEY', 'HIDE', 'ARCADE'].forEach((m, i) => {
      const on = ['alley', 'hide', 'arcade'][i] === s.mode;
      if (on) { ctx.fillStyle = '#ffd54f'; ctx.fillText(m, 110 + i * 80, 472); }
      else { ctx.fillStyle = '#78909c'; ctx.fillText(m, 110 + i * 80, 472); }
    });
  }
  return { init, draw };
})();
if (typeof module !== 'undefined') module.exports = RENDER;
