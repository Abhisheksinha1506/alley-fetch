'use strict';
(function () {
  const cv = document.getElementById('game');
  RENDER.init(cv);
  const s = SIM.create();
  const MODES = ['alley', 'hide', 'arcade'];

  function toGame(e) {
    const r = cv.getBoundingClientRect();
    const v = FX.view; // the canvas fills the window, so the 640x480 stage sits inside a larger view
    return { x: v.x + (e.clientX - r.left) * (v.w / r.width), y: v.y + (e.clientY - r.top) * (v.h / r.height) };
  }
  // left click = walk/interact (or use selected item)
  cv.addEventListener('click', (e) => {
    if (e.button !== 0) return;
    if (s.phase !== 'play') { if (s.phase === 'title') SIM.start(s, 'alley'); else s.phase = 'title'; return; }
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
  let menu = null; // open right-click menu, drawn every frame
  function showMenu(x, y) {
    if (menu) return;
    const items = ['Resume', 'Save game', 'Load game', 'Settings', 'Exit to title'];
    const mw = 150, mh = items.length * 24 + 8;
    const mx = Math.min(x, 640 - mw - 4), my = Math.min(y, 480 - mh - 4);
    menu = { x: mx, y: my, w: mw, h: mh, items };
    const h = (ev) => {
      menu = null;
      ev.stopPropagation(); // the click belongs to the menu, not to the scene behind it
      const q = toGame(ev);
      if (q.x < mx || q.x > mx + mw || q.y < my || q.y > my + mh) { window.removeEventListener('click', h, true); return; }
      const idx = Math.floor((q.y - my - 8) / 24);
      window.removeEventListener('click', h, true);
      if (idx === 1) { localStorage.setItem('alley-fetch_save', JSON.stringify({ mode: s.mode, score: s.score })); s.msg = 'Game saved'; s.msgT = 2; }
      if (idx === 2) { try { const sv = JSON.parse(localStorage.getItem('alley-fetch_save')); if (sv) { SIM.start(s, sv.mode); s.score = sv.score; s.msg = 'Game loaded'; s.msgT = 2; } } catch (e) {} }
      if (idx === 4) { s.phase = 'title'; }
      if (idx === 0) { /* resume = just close */ }
    };
    setTimeout(() => window.addEventListener('click', h, true), 0);
  }
  // drag & drop item use (README: "Drag'n'Drop it where you want to use it")
  let dragItem = null, dragPos = null, pointer = null;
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
  cv.addEventListener('mousemove', (e) => { pointer = toGame(e); if (dragItem) dragPos = pointer; });
  cv.addEventListener('mouseup', (e) => {
    if (!dragItem) return;
    const p = toGame(e);
    // dropped on world → use item there (equivalent to click-select)
    SIM.selectItem(s, dragItem); SIM.click(s, p.x, p.y);
    dragItem = null;
  });
  let last = performance.now();
  function frame(now) {
    const dt = (now - last) / 1000; last = now;
    if (s.phase !== 'title') SIM.step(s, {}, dt);
    RENDER.draw(s, { menu, pointer, drag: dragItem && { item: dragItem, x: dragPos.x, y: dragPos.y } });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
