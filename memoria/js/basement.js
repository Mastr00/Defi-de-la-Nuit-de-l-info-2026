'use strict';
(() => {
  // North follows the gallery's +z axis. The first open tile meets the last stair.
  const layout = [
    '#.#######',
    '#S..#..E#',
    '#.#.#.#.#',
    '#.#...#.#',
    '#.#####.#',
    '#...T.B.#',
    '#########',
  ];
  const tile = 3;
  const door = 54,
    landing = 62,
    floor = -3.2;
  const directions = [
    [0, 1],
    [1, 0],
    [0, -1],
    [-1, 0],
  ];
  const center = (col, row) => ({ x: (col - 1) * tile, z: landing + (row + 0.5) * tile });
  const cell = ({ x, z }) => [Math.floor(x / tile + 1.5), Math.floor((z - landing) / tile)];
  const open = (col, row) => Boolean(layout[row]?.[col] && layout[row][col] !== '#');
  const features = {};
  layout.forEach((line, row) =>
    [...line].forEach((letter, col) => {
      if ('STBE'.includes(letter)) features[letter] = center(col, row);
    }),
  );
  function pointInside(x, z) {
    if (z < landing) return Math.abs(x) < 1.5 && z >= door - 1;
    return open(...cell({ x, z }));
  }
  function fits(x, z) {
    return [-0.28, 0.28].every((dx) => [-0.28, 0.28].every((dz) => pointInside(x + dx, z + dz)));
  }
  const elevation = (z) => floor * Math.max(0, Math.min(1, (z - door) / (landing - door)));
  const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  function nextCell(from, to) {
    const [sx, sz] = cell(from),
      [gx, gz] = cell(to);
    if (sx === gx && sz === gz) return { x: to.x, z: to.z };
    const queue = [[sx, sz, null]],
      seen = new Set([sx + '/' + sz]);
    for (let i = 0; i < queue.length; i++) {
      const [x, z, first] = queue[i];
      for (const [dx, dz] of directions) {
        const col = x + dx,
          row = z + dz,
          key = col + '/' + row;
        if (seen.has(key) || !open(col, row)) continue;
        const step = first || center(col, row);
        if (col === gx && row === gz) return step;
        seen.add(key);
        queue.push([col, row, step]);
      }
    }
    return null;
  }
  function createChase() {
    let elapsed = 0,
      target = null;
    const hunter = { ...features.S };
    const state = { hunter, active: false, visible: false, power: false };
    function reset() {
      Object.assign(hunter, center(1, 0), { yaw: 0 });
      Object.assign(state, { active: false, visible: false, power: false });
      elapsed = 0;
      target = null;
    }
    function step(player, dt) {
      if (player.z < landing + tile || !state.active) return false;
      elapsed += dt;
      if (elapsed < 6) return false;
      state.visible = true;
      if (!target || distance(hunter, target) < 0.035) target = nextCell(hunter, player);
      if (target) {
        const gap = distance(hunter, target);
        const ratio = gap ? Math.min(1, ((state.power ? 2.45 : 1.95) * dt) / gap) : 0;
        if (gap > 0.01) hunter.yaw = Math.atan2(target.x - hunter.x, target.z - hunter.z);
        hunter.x += (target.x - hunter.x) * ratio;
        hunter.z += (target.z - hunter.z) * ratio;
      }
      return distance(hunter, player) < 0.68;
    }
    reset();
    return { state, reset, step };
  }
  const basement = {
    layout,
    tile,
    door,
    landing,
    floor,
    center,
    cell,
    open,
    elevation,
    fits,
    features,
    distance,
    nextCell,
    createChase,
  };
  if (typeof window !== 'undefined') window.MemoriaBasement = basement;
  if (typeof module !== 'undefined') module.exports = basement;
})();
