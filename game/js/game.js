'use strict';
(function () {
  const cv = document.getElementById('game');
  RENDER.init(cv);
  const s = SIM.create();
  const MODES = ['alley', 'hide', 'arcade'];

  function toGame(e) {
    const r = cv.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (640 / r.width), y: (e.clientY - r.top) * (480 / r.height) };
  }
  // left click = walk/interact (or use selected item)
  cv.addEventListener('click', (e) => {
    if (e.button !== 0) return;
    if (s.phase !== 'play') { if (s.phase === 'title') { SIM.start(s, 'alley'); } return; }
    const p = toGame(e);
    // mode tab clicks (bottom bar)
    if (p.y > 458) {
      const idx = Math.floor((p.x - 55) / 70);
      if (idx >= 0 && idx < 3 && Math.abs(p.x - (90 + idx * 70)) < 32) { SIM.start(s, MODES[idx]); return; }
    }
    // inventory item clicks (top-right)
    const st = s.s;
    let ix = 640 - 20;
    for (let i = st.inventory.length - 1; i >= 0; i--) {
      ix -= 34;
      if (Math.hypot(p.x - ix, p.y - 20) < 14) { SIM.selectItem(s, st.inventory[i]); return; }
    }
    SIM.click(s, p.x, p.y);
  });
  // right-click = context menu (README: settings/save/load/record/exit)
  cv.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    const p = toGame(e);
    showMenu(p.x, p.y);
  });
  function showMenu(x, y) {
    const ctx = cv.getContext('2d');
    const items = ['Resume', 'Save game', 'Load game', 'Settings', 'Exit to title'];
    const mw = 150, mh = items.length * 24 + 8;
    const mx = Math.min(x, 640 - mw - 4), my = Math.min(y, 480 - mh - 4);
    ctx.fillStyle = 'rgba(20,24,18,0.95)'; ctx.fillRect(mx, my, mw, mh);
    ctx.strokeStyle = '#ffd54f'; ctx.strokeRect(mx, my, mw, mh);
    ctx.fillStyle = '#ffd54f'; ctx.font = '11px monospace'; ctx.textAlign = 'left';
    items.forEach((it, i) => ctx.fillText(it, mx + 8, my + 18 + i * 24));
    const h = (ev) => {
      const q = toGame(ev);
      if (q.x < mx || q.x > mx + mw || q.y < my || q.y > my + mh) { window.removeEventListener('click', h); return; }
      const idx = Math.floor((q.y - my - 8) / 24);
      window.removeEventListener('click', h);
      if (idx === 1) { localStorage.setItem('alley-fetch_save', JSON.stringify({ mode: s.mode, score: s.score })); s.msg = 'Game saved'; s.msgT = 2; }
      if (idx === 2) { try { const sv = JSON.parse(localStorage.getItem('alley-fetch_save')); if (sv) { SIM.start(s, sv.mode); s.score = sv.score; s.msg = 'Game loaded'; s.msgT = 2; } } catch (e) {} }
      if (idx === 4) { s.phase = 'title'; }
      if (idx === 0) { /* resume = just close */ }
    };
    setTimeout(() => window.addEventListener('click', h), 0);
  }
  // drag & drop item use (README: "Drag'n'Drop it where you want to use it")
  let dragItem = null, dragPos = null;
  cv.addEventListener('mousedown', (e) => {
    if (e.button !== 0 || s.phase !== 'play') return;
    const p = toGame(e);
    const st = s.s;
    let ix = 640 - 20;
    for (let i = st.inventory.length - 1; i >= 0; i--) {
      ix -= 34;
      if (Math.hypot(p.x - ix, p.y - 20) < 14) { dragItem = st.inventory[i]; dragPos = p; }
    }
  });
  cv.addEventListener('mouseup', (e) => {
    if (!dragItem) return;
    const p = toGame(e);
    // dropped on world → use item there (equivalent to click-select)
    SIM.selectItem(s, dragItem); SIM.click(s, p.x, p.y);
    dragItem = null;
  });
  function title() {
    RENDER.draw({ s: null }, 0);
    const ctx = cv.getContext('2d');
    ctx.fillStyle = 'rgba(8,14,8,0.8)'; ctx.fillRect(0, 0, 640, 480);
    ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 32px monospace'; ctx.textAlign = 'center';
    ctx.fillText('ALLEY FETCH', 320, 150);
    ctx.fillStyle = '#b0bec5'; ctx.font = '12px monospace';
    ctx.fillText('A dog, a key and a tennis ball', 320, 176);
    ctx.fillStyle = '#eceff1';
    ['Click to walk & interact · drag items onto targets', 'Right-click for menu · bottom tabs switch modes', 'ALLEY: escape the yard · HIDE: evade the mailman · ARCADE: fetch!'].forEach((l, i) => ctx.fillText(l, 320, 250 + i * 24));
    ctx.fillStyle = '#66bb6a'; ctx.fillText('CLICK TO START', 320, 360);
  }
  let last = performance.now();
  function frame(now) {
    const dt = (now - last) / 1000; last = now;
    if (s.phase === 'title') title();
    else {
      SIM.step(s, {}, dt);
      RENDER.draw(s, dt);
      if (s.phase === 'win' || s.phase === 'lose') {
        const ctx = cv.getContext('2d');
        ctx.fillStyle = 'rgba(8,14,8,0.7)'; ctx.fillRect(0, 180, 640, 120);
        ctx.fillStyle = s.phase === 'win' ? '#66bb6a' : '#ef5350';
        ctx.font = 'bold 22px monospace'; ctx.textAlign = 'center';
        ctx.fillText(s.phase === 'win' ? 'WELL DONE!' : 'TRY AGAIN', 320, 235);
        ctx.fillStyle = '#eceff1'; ctx.font = '13px monospace';
        ctx.fillText(`SCORE ${s.score} — CLICK TO CONTINUE`, 320, 270);
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
