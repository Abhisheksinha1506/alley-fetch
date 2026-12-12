'use strict';
const RENDER = (() => {
  const D = DATA, W = D.WORLD.w, H = D.WORLD.h;
  let ctx;
  function init(cv) { ctx = cv.getContext('2d'); }
  function draw(s, dt) {
    const st = s.s;
    // ground
    ctx.fillStyle = '#4a5d3a'; ctx.fillRect(0, 0, W, H);
    // subtle texture
    ctx.fillStyle = 'rgba(0,0,0,0.06)';
    for (let i = 0; i < 40; i++) { const x = (i * 97) % W, y = (i * 61) % H; ctx.fillRect(x, y, 8, 5); }
    if (st) {
      const shx = st.shake ? (Math.random() - 0.5) * st.shake : 0;
      const shy = st.shake ? (Math.random() - 0.5) * st.shake : 0;
      ctx.save(); ctx.translate(shx, shy);
      // walls
      for (const w of st.scene.walls) { ctx.fillStyle = '#5d4037'; ctx.fillRect(w[0], w[1], w[2], w[3]); }
      // hide-mode seeker vision indicator
      if (s.mode === 'hide') {
        const sk = st.seeker;
        ctx.fillStyle = sk.state === 'chase' ? 'rgba(239,83,80,0.12)' : 'rgba(255,213,79,0.06)';
        ctx.beginPath(); ctx.arc(sk.x, sk.y, 220, 0, 7); ctx.fill();
        ctx.fillStyle = '#ffcc80'; ctx.font = '10px monospace'; ctx.textAlign = 'center';
        ctx.fillText('MAILMAN', sk.x, sk.y - 18);
      }
      // objects
      for (const o of st.objects) {
        if (o.taken || (o.kind === 'hidden' && !o.revealed)) continue;
        drawObject(s, o);
      }
      // alley cat
      if (s.mode === 'alley') {
        const c = st.cat;
        ctx.fillStyle = c.chasing ? '#ff7043' : '#78909c';
        ctx.beginPath(); ctx.arc(c.x, c.y, 10, 0, 7); ctx.fill();
        ctx.strokeStyle = '#263238'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#37474f'; ctx.font = '9px monospace'; ctx.textAlign = 'center';
        ctx.fillText('CAT', c.x, c.y - 14);
        if (c.chasing) { ctx.strokeStyle = '#ff7043'; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.arc(c.x, c.y, 16, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
      }
      // arcade ball
      if (st.ball) {
        ctx.fillStyle = '#ffd54f'; ctx.beginPath(); ctx.arc(st.ball.x, st.ball.y, 7, 0, 7); ctx.fill();
        ctx.strokeStyle = '#8d6e63'; ctx.lineWidth = 1; ctx.stroke();
      }
      // player dog
      const p = st.player;
      ctx.fillStyle = p.hidden ? 'rgba(120,144,156,0.4)' : '#d7ccc8';
      ctx.beginPath(); ctx.ellipse(p.x, p.y, 12, 9, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#4e342e'; ctx.lineWidth = 2; ctx.stroke();
      // ears + tail direction
      ctx.fillStyle = '#a1887f';
      ctx.beginPath(); ctx.arc(p.x - 8, p.y - 6, 4, 0, 7); ctx.arc(p.x + 8, p.y - 6, 4, 0, 7); ctx.fill();
      if (p.moving && p.target) {
        const a = Math.atan2(p.target.y - p.y, p.target.x - p.x);
        ctx.strokeStyle = '#4e342e'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(p.x - Math.cos(a) * 12, p.y - Math.sin(a) * 12);
        ctx.lineTo(p.x - Math.cos(a) * 20, p.y - Math.sin(a) * 20); ctx.stroke();
      }
      if (p.hidden) {
        ctx.fillStyle = '#78909c'; ctx.font = '9px monospace'; ctx.textAlign = 'center';
        ctx.fillText('HIDDEN', p.x, p.y - 18);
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
        ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, H - 48, W, 32);
        ctx.fillStyle = '#ffd54f'; ctx.font = '12px monospace'; ctx.textAlign = 'center';
        wrapText(ctx, s.msg, W / 2, H - 28, 560, 15);
      }
    }
  }
  function drawObject(s, o) {
    const ctx2 = ctx;
    switch (o.kind) {
      case 'pickup':
        ctx2.fillStyle = D.ITEMS[o.item].color;
        ctx2.beginPath(); ctx.arc(o.x, o.y, 8, 0, 7); ctx2.fill();
        ctx2.strokeStyle = '#333'; ctx2.lineWidth = 1.5; ctx2.stroke();
        break;
      case 'use':
        if (o.id === 'mat') { ctx2.fillStyle = '#8d6e63'; ctx2.fillRect(o.x - 16, o.y - 8, 32, 16); ctx2.strokeStyle = '#4e342e'; ctx2.strokeRect(o.x - 16, o.y - 8, 32, 16); }
        if (o.id === 'thrower') { ctx2.fillStyle = '#ffd54f'; ctx2.font = 'bold 11px monospace'; ctx2.textAlign = 'center'; ctx2.fillText('FETCH!', o.x, o.y - 16); }
        break;
      case 'hidden':
        ctx2.fillStyle = D.ITEMS[o.item].color;
        ctx2.beginPath(); ctx.arc(o.x, o.y, 7, 0, 7); ctx2.fill();
        break;
      case 'exit':
        ctx2.strokeStyle = o.needs && !s.s.inventory.includes('key') ? '#546e7a' : '#66bb6a';
        ctx2.lineWidth = 3; ctx2.setLineDash([5, 4]);
        ctx2.strokeRect(o.x - 10, o.y - 22, 20, 44); ctx2.setLineDash([]);
        ctx2.fillStyle = '#b0bec5'; ctx2.font = '9px monospace'; ctx2.textAlign = 'center';
        ctx2.fillText('GATE', o.x, o.y + 32);
        break;
      case 'npc':
        if (o.npc === 'cat') { ctx2.fillStyle = '#78909c'; ctx2.font = '10px monospace'; ctx2.textAlign = 'center'; ctx2.fillText('cat', o.x, o.y + 4); }
        break;
      case 'hide': {
        const cols = { bush: '#33691e', bench: '#6d4c41', house: '#8d6e63' };
        ctx2.fillStyle = cols[o.spot] || '#555';
        ctx2.beginPath(); ctx.arc(o.x, o.y, 18, 0, 7); ctx2.fill();
        ctx2.strokeStyle = '#263238'; ctx2.lineWidth = 2; ctx2.stroke();
        ctx2.fillStyle = '#eceff1'; ctx2.font = '9px monospace'; ctx2.textAlign = 'center';
        ctx2.fillText(o.label.split(' ')[0].toUpperCase(), o.x, o.y + 3);
        break;
      }
      case 'flavor':
        ctx2.fillStyle = '#90a4ae'; ctx2.font = '9px monospace'; ctx2.textAlign = 'center';
        ctx2.fillText('·', o.x, o.y + 3);
        break;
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
    ctx.fillStyle = 'rgba(10,14,10,0.75)'; ctx.fillRect(0, 0, W, 40);
    ctx.fillStyle = '#eceff1'; ctx.font = '11px monospace'; ctx.textAlign = 'left';
    ctx.fillText(st.scene.name, 10, 16);
    ctx.fillText('SCORE ' + s.score, 10, 31);
    if (s.mode === 'hide') {
      ctx.fillStyle = '#b0bec5'; ctx.fillText(`HIDDEN ${Math.floor(st.hidden)}/${st.hideNeeded}s`, 300, 16);
      ctx.fillStyle = st.seeker.state === 'chase' ? '#ef5350' : '#ffd54f';
      ctx.fillText('MAILMAN: ' + st.seeker.state.toUpperCase(), 300, 31);
    }
    if (s.mode === 'arcade') {
      ctx.fillStyle = '#ffd54f'; ctx.fillText(`TIME ${Math.max(0, st.fetchT).toFixed(0)}s`, 520, 16);
      ctx.fillStyle = st.ball ? '#66bb6a' : '#ef5350';
      ctx.fillText(st.ball ? 'BALL LIVE' : 'BALL DOWN', 520, 31);
    }
    // inventory
    let ix = W - 20;
    for (let i = st.inventory.length - 1; i >= 0; i--) {
      const it = st.inventory[i]; ix -= 34;
      ctx.fillStyle = st.selected === it ? '#ffd54f' : D.ITEMS[it].color;
      ctx.beginPath(); ctx.arc(ix, 20, 12, 0, 7); ctx.fill();
      ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = '#000'; ctx.font = 'bold 10px monospace'; ctx.textAlign = 'center';
      ctx.fillText(D.ITEMS[it].icon, ix, 24);
    }
    // mode tabs
    ctx.fillStyle = '#37474f'; ctx.font = '10px monospace'; ctx.textAlign = 'center';
    ['ALLEY', 'HIDE', 'ARCADE'].forEach((m, i) => {
      const on = ['alley', 'hide', 'arcade'][i] === s.mode;
      ctx.fillStyle = on ? '#ffd54f' : '#455a64';
      ctx.fillText(m, 90 + i * 70, 470);
    });
  }
  return { init, draw };
})();
if (typeof module !== 'undefined') module.exports = RENDER;
