'use strict';
(() => {
  const B = window.MemoriaBasement,
    service = window.MemoriaService,
    art = window.MemoriaServiceArt;
  const origin = [0, 0, 0];
  const visible = (when) => () => (when() ? origin : null);
  function rotunda(s) {
    const { box, panelX, signTexture, makeTexture, group } = s;
    const px = -5.19,
      z = 5.85;
    box(px, z, 0.14, 2.05, 2.17, '#614a32', 0.66, 3);
    box(px + 0.078, z, 0.03, 1.94, 2.06, '#c8a667', 0.715, 3);
    for (let phase = 0; phase < 4; phase++) {
      group(
        visible(() => service.portrait === phase),
        () => {
          panelX(
            px + 0.1,
            z,
            0.78,
            1.78,
            1.91,
            -1,
            makeTexture(256, 256, (c, w, h) => art.portrait(c, w, h, phase)),
          );
          panelX(
            px + 0.1,
            z,
            0.39,
            1.7,
            0.23,
            -1,
            signTexture(
              phase === 3 ? 'Prêt temporaire au sous-sol' : 'Linus · Gardien de nuit',
              '',
              '#c4b48d',
            ),
          );
        },
      );
    }
    const p = service.targets.printer;
    box(p.x, p.z, 0.57, 0.76, 1.04, '#504c43', 0, 2);
    box(p.x, p.z, 0.63, 0.82, 0.22, '#69736b', 1.04, 3);
    s.cylinder(p.x, p.z, 1.26, 0.14, 0.08, '#9f473b', '#e18a71');
    panelX(p.x + 0.324, p.z, 0.61, 0.72, 0.18, -1, signTexture('Ne pas appuyer', '', '#f0c089'));
    const r = service.targets.register;
    box(r.x, r.z, 0.2, 1.8, 1.02, '#34443f', 1.04, 3);
    for (const full of [false, true])
      group(
        visible(() => window.MemoriaUI.journalComplete() === full),
        () => {
          panelX(
            r.x - 0.11,
            r.z,
            1.12,
            1.7,
            0.86,
            1,
            signTexture(
              full ? '18 visiteurs' : 'Main courante',
              'Registre des passages',
              '#b8c5a1',
            ),
          );
        },
      );
  }
  function cabinet(s, arcade) {
    const { box, panelZ, signTexture, group } = s,
      { x, z } = arcade;
    group(
      () => [0, service.door * 3.06, 0],
      () => {
        box(0, B.door, 2.98, 0.16, 2.94, '#53605a', 0, 3);
        for (let y = 0.16; y < 2.8; y += 0.22)
          box(0, B.door - 0.09, 2.94, 0.035, 0.025, '#333e39', y, 3);
      },
    );
    const on = () => service.saver > 0 && service.door === 0;
    group(visible(on), () => box(x, z - 0.056, 1.42, 0.018, 0.85, '#13232a', 1.41));
    group(
      () => {
        if (!on()) return null;
        const t = window.MemoriaUI.reducedMotion() ? 3 : service.saver;
        const bounce = (n) => 1 - Math.abs(1 - ((t * n) % 2));
        return [x - 0.53 + 1.06 * bounce(0.5), 1.46 + 0.58 * bounce(1 / 6), z - 0.106];
      },
      () => art.tux(s, 0, 0, 0, 0.17),
    );
    group(
      visible(() => service.saver >= 6),
      () =>
        panelZ(
          z - 0.09,
          0,
          1.42,
          1.2,
          0.13,
          signTexture('Vous avez entendu aussi ?', '', '#afd9c7'),
        ),
    );
  }
  function stairs(s) {
    const { box, floor, face, panelZ, signTexture } = s;
    const count = 16,
      run = (B.landing - B.door) / count,
      rise = -B.floor / count;
    for (let i = 0; i < count; i++) {
      const z = B.door + i * run,
        y = -(i + 1) * rise;
      floor(-1.5, z, 1.5, z + run, y, '#80766a', 2);
      face([-1.5, y, z], [1.5, y, z], [1.5, y + rise, z], [-1.5, y + rise, z], '#514c45', 2);
      floor(-1.5, z, 1.5, z + 0.055, y + 0.003, '#c6ac74', 3);
    }
    for (const x of [-1.5, 1.5]) {
      const strip = (offset, height, color, finish) =>
        face(
          [x, offset, B.door],
          [x, offset + B.floor, B.landing],
          [x, offset + B.floor + height, B.landing],
          [x, offset + height, B.door],
          color,
          finish,
        );
      strip(-0.21, 3.3, '#696951', 2);
      const inner = x * 0.96;
      face(
        [inner, 0.9, B.door],
        [inner, B.floor + 0.9, B.landing],
        [inner, B.floor + 0.98, B.landing],
        [inner, 0.98, B.door],
        '#c49d55',
        3,
      );
    }
    face(
      [-1.5, 3.03, B.door],
      [1.5, 3.03, B.door],
      [1.5, B.floor + 3.03, B.landing],
      [-1.5, B.floor + 3.03, B.landing],
      '#5d6154',
      2,
    );
    for (let i = 1; i < 4; i++) {
      const z = B.door + i * 2;
      box(0, z, 0.72, 0.2, 0.045, '#f3d09a', B.elevation(z) + 2.91, 4);
    }
    panelZ(
      B.door - 0.12,
      0,
      2.98,
      2.72,
      0.31,
      signTexture('Escalier de service · −1', '', '#e6bd78'),
    );
  }
  function passages(s) {
    const { box, face, floor } = s,
      h = 2.78,
      y = B.floor,
      t = B.tile / 2;
    B.layout.forEach((line, row) =>
      [...line].forEach((ch, col) => {
        if (!B.open(col, row)) return;
        const { x, z } = B.center(col, row);
        floor(x - t, z - t, x + t, z + t, y, '#726b54', 2);
        floor(x - t, z - t, x + t, z + t, y + h, '#858374', 2);
        for (const [dx, dz] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          if (B.open(col + dx, row + dz) || (row === 0 && dz === -1)) continue;
          const ax = x + (dx - dz) * t,
            az = z + (dz + dx) * t,
            bx = x + (dx + dz) * t,
            bz = z + (dz - dx) * t;
          const slab = (lo, hi, color, depth = 0, finish = 2) =>
            face(
              [ax - dx * depth, y + lo, az - dz * depth],
              [bx - dx * depth, y + lo, bz - dz * depth],
              [bx - dx * depth, y + hi, bz - dz * depth],
              [ax - dx * depth, y + hi, az - dz * depth],
              color,
              finish,
            );
          slab(0, h, (col + row) % 3 === 1 ? '#a69964' : '#b1a67b');
          slab(0, 0.19, '#464d43', 0.018);
          slab(0.88, 0.94, '#8e653d', 0.025, 3);
          slab(2.42, 2.48, '#6c6857', 0.036, 3);
        }
        if ((col + row) % 2 === 0 || row === 0) {
          box(x, z, 1.05, 0.36, 0.09, '#41483d', y + h - 0.1, 3);
          box(x, z, 0.91, 0.26, 0.045, '#e8d19b', y + h - 0.14, 4);
        }
      }),
    );
  }
  function equipment(s) {
    const { box, panelZ, signTexture, group } = s,
      y = B.floor;
    const b = B.features.B,
      e = B.features.E,
      guard = B.features.T;
    box(b.x, b.z + 1.29, 1.1, 0.27, 1.17, '#515c50', y + 0.65, 3);
    panelZ(b.z + 1.14, b.x, y + 1.43, 0.98, 0.24, signTexture('Disjoncteur', '', '#ebd293'));
    for (const powered of [false, true])
      group(
        visible(() => service.chase.power === powered),
        () => {
          box(
            b.x,
            b.z + 1.09,
            0.19,
            0.15,
            0.36,
            powered ? '#85d093' : '#b65e44',
            y + (powered ? 1.05 : 0.85),
            4,
          );
          box(e.x, e.z - 0.99, 0.19, 0.055, 0.09, powered ? '#82d6a1' : '#c07751', y + 2.35, 4);
        },
      );
    box(e.x, e.z - 1.2, 1.84, 0.22, 2.64, '#3b4e48', y, 3);
    for (const side of [-1, 1]) box(e.x + side * 0.42, e.z - 1.06, 0.8, 0.1, 2.14, '#738078', y, 3);
    panelZ(e.z - 1.01, e.x, y + 2.39, 1.5, 0.2, signTexture('Monte-charge', '', '#d4e4b7'), true);
    s.obstacles.push({ x: guard.x - 0.56, z: guard.z + 0.91, radius: 0.79 });
    art.tux(s, guard.x - 0.56, guard.z + 0.91, y, 1.4);
    s.panelZ(
      guard.z + 1.19,
      guard.x + 0.57,
      y + 0.96,
      1.06,
      0.55,
      s.makeTexture(128, 64, art.drawFish),
    );
    panelZ(
      guard.z + 1.18,
      guard.x + 0.57,
      y + 0.77,
      1.08,
      0.19,
      signTexture('Personnel de sécurité', '', '#dbbe86'),
    );
    group(
      () =>
        service.chase.visible
          ? [service.chase.hunter.x, y, service.chase.hunter.z, service.chase.hunter.yaw]
          : null,
      () => art.linus(s),
    );
  }
  window.MemoriaServiceScenery = {
    build(s, arcade) {
      rotunda(s);
      cabinet(s, arcade);
      stairs(s);
      passages(s);
      equipment(s);
    },
  };
})();
