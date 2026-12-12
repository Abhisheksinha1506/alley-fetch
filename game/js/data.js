'use strict';
// point-and-click ("click on parts of the screen"), drag'n'drop item
// use, right-click context menu (settings/save/load/record/exit),
// Mode archives: ARCADE/ALLEY/HIDE + INDEX.NDX.
const DATA = (() => {
  const WORLD = { w: 640, h: 480 };
  // Shared scenes. Objects: {id,x,y,r,label,kind,...}
  // kinds: pickup, obstacle, exit, hide, npc, use
  const SCENES = {
    alley: {
      name: 'THE ALLEY', sub: 'ALLEY mode — the demo',
      player: { x: 80, y: 400 },
      walls: [[300, 0, 30, 480], [0, 220, 640, 24]], // fence + path edge
      objects: [
        { id: 'ball', kind: 'pickup', x: 560, y: 120, label: 'Tennis ball', item: 'ball' },
        { id: 'bone', kind: 'pickup', x: 120, y: 120, label: 'Big bone', item: 'bone' },
        { id: 'mat', kind: 'use', x: 540, y: 400, label: 'Doormat', action: 'lift' },
        { id: 'key', kind: 'hidden', x: 540, y: 400, label: 'Gate key', item: 'key', needs: 'mat' },
        { id: 'gate', kind: 'exit', x: 615, y: 240, label: 'Alley gate', needs: 'key' },
        { id: 'cat', kind: 'npc', x: 330, y: 200, label: 'Neighbor’s cat', npc: 'cat' },
        { id: 'porch', kind: 'flavor', x: 200, y: 100, label: 'Porch' },
      ],
      goal: 'Free yourself: find the key under the mat, distract the cat with the ball, unlock the gate.',
    },
    hide: {
      name: 'HIDE AND SEEK', sub: 'HIDE mode',
      player: { x: 320, y: 380 },
      walls: [[0, 300, 640, 20], [150, 60, 30, 240], [460, 60, 30, 240]],
      objects: [
        { id: 'bush1', kind: 'hide', x: 80, y: 380, label: 'Hydrangea bush', spot: 'bush' },
        { id: 'bench', kind: 'hide', x: 320, y: 200, label: 'Park bench', spot: 'bench' },
        { id: 'doghouse', kind: 'hide', x: 560, y: 380, label: 'Doghouse', spot: 'house' },
        { id: 'seeker', kind: 'npc', x: 320, y: 60, label: 'Mailman', npc: 'seeker' },
      ],
      goal: 'Stay hidden from the mailman for 20 seconds to win.',
    },
    arcade: {
      name: 'FETCH!', sub: 'ARCADE mode — 60 second fetch',
      player: { x: 320, y: 420 },
      walls: [[200, 200, 40, 120], [420, 160, 40, 160]],
      objects: [
        { id: 'thrower', kind: 'use', x: 320, y: 420, label: 'Throw the ball!' },
      ],
      goal: 'Click to throw. Catch the ball before it lands. +100 per catch.',
    },
  };
  const ITEMS = {
    ball:  { label: 'Tennis ball', icon: 'o', color: '#ffd54f' },
    bone:  { label: 'Big bone',     icon: '/', color: '#eceff1' },
    key:   { label: 'Gate key',     icon: 'K', color: '#ffd700' },
    slipper:{ label: 'Slipper',     icon: 'U', color: '#ff8a65' },
  };
  return { WORLD, SCENES, ITEMS };
})();
if (typeof module !== 'undefined') module.exports = DATA;
