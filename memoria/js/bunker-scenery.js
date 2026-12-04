'use strict';
(() => {
  const B = window.MemoriaBasement,
    game = window.MemoriaBunker,
    mission = window.MemoriaService.mission;
  const steel = '#38474a',
    trim = '#909a8d',
    amber = '#efb854',
    cyan = '#70d2d0',
    ink = '#1c272d';
  const zero = [0, 0, 0];
  const visible = (predicate) => () => (predicate() ? zero : null);

  function plate(s, small, large, accent) {
    return s.makeTexture(512, 256, (c, w, h) => {
      c.fillStyle = ink;
      c.fillRect(0, 0, w, h);
      c.fillStyle = accent;
      c.fillRect(0, 0, 11, h);
      c.fillStyle = '#b9c9b9';
      c.font = 'bold 30px monospace';
      c.fillText(small, 32, 62, 455);
      c.fillStyle = '#f0eee3';
      c.font = 'bold 66px sans-serif';
      c.fillText(large, 30, 155, 455);
      c.fillStyle = accent;
      for (let x = 32; x < 215; x += 26) {
        c.beginPath();
        c.moveTo(x, 199);
        c.lineTo(x + 14, 199);
        c.lineTo(x + 3, 218);
        c.lineTo(x - 11, 218);
        c.fill();
      }
      c.strokeStyle = '#657374';
      c.strokeRect(17, 12, 484, 232);
    });
  }
  function shell(s) {
    const y = B.floor,
      h = 3.55,
      t = B.tile / 2;
    B.layout.forEach((line, row) =>
      [...line].forEach((_, col) => {
        if (!B.open(col, row)) return;
        const { x, z } = B.center(col, row);
        s.floor(x - t, z - t, x + t, z + t, y, '#595e58', 2);
        s.floor(x - t, z - t, x + t, z + t, y + h, '#465152', 2);
        if (col === B.entryCol || row === 3 || row === 10)
          s.floor(x - 0.09, z - t, x + 0.09, z + t, y + 0.009, '#b3894f', 3);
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
          const strip = (lo, hi, color, d = 0, finish = 2) =>
            s.face(
              [ax - dx * d, y + lo, az - dz * d],
              [bx - dx * d, y + lo, bz - dz * d],
              [bx - dx * d, y + hi, bz - dz * d],
              [ax - dx * d, y + hi, az - dz * d],
              color,
              finish,
            );
          strip(0, h, '#82897c');
          strip(0, 0.74, '#465e5b', 0.016);
          strip(0.75, 0.84, col < 6 ? amber : col > 10 ? cyan : trim, 0.022, 3);
          if ((row + col) % 2 === 0) strip(2.85, 2.96, steel, 0.08, 3);
        }
        if ((col + 2 * row) % 4 === 0 || (col === B.entryCol && row % 2 === 1)) {
          s.box(x, z, 1.3, 0.4, 0.1, steel, y + h - 0.12, 3);
          s.box(x, z, 1.13, 0.27, 0.035, '#e1d8ae', y + h - 0.14, 4);
        }
      }),
    );
  }
  function pedestal(s, id) {
    const key = game.keys[id],
      { x, z } = game.targets[id],
      y = B.floor;
    s.box(x, z - 0.17, 1.55, 0.42, 1.42, steel, y, 3);
    s.panelZ(
      z + 0.06,
      x,
      y + 0.5,
      1.3,
      0.52,
      plate(s, key.room.toUpperCase(), key.name, key.color),
      true,
    );
    s.obstacles.push({ x, z: z - 0.2, radius: 0.54 });
    s.group(
      visible(() => !mission.has(id)),
      () => {
        // A hollow bow and two teeth keep each pickup legible against its dark mounting plate.
        const piece = (dx, up, w, h) => s.box(x + dx, z, w, 0.13, h, key.color, y + up, 4);
        piece(-0.25, 1.75, 0.36, 0.085);
        piece(-0.25, 2.04, 0.36, 0.085);
        piece(-0.39, 1.81, 0.085, 0.24);
        piece(-0.11, 1.81, 0.085, 0.24);
        piece(0.15, 1.89, 0.54, 0.085);
        piece(0.3, 1.75, 0.08, 0.16);
        piece(0.41, 1.79, 0.08, 0.13);
      },
    );
  }
  function furnish(s) {
    const y = B.floor;
    for (const [col, row, type] of [
      [1, 2, 'files'],
      [1, 4, 'files'],
      [5, 2, 'files'],
      [15, 2, 'bunk'],
      [15, 4, 'bunk'],
      [11, 2, 'bunk'],
      [1, 7, 'pump'],
      [5, 7, 'pump'],
      [14, 10, 'freight'],
    ]) {
      const pos = B.center(col, row),
        x = pos.x + (col === 1 ? -0.91 : 0.91),
        z = pos.z;
      if (type === 'files') {
        s.box(x, z, 0.72, 2.15, 2.2, '#445954', y, 3);
        for (let i = 0; i < 5; i++) {
          s.box(x, z, 0.78, 2.18, 0.042, trim, y + 0.21 + i * 0.42, 3);
          s.box(x, z - 0.22, 0.8, 0.36, 0.09, amber, y + 0.37 + i * 0.42);
        }
      } else if (type === 'bunk') {
        for (const h of [0.41, 1.57]) {
          s.box(x, z, 0.94, 2.18, 0.13, steel, y + h, 3);
          s.box(x, z, 0.89, 2.02, 0.15, '#64867f', y + h + 0.12, 2);
          s.box(x, z + 0.69, 0.73, 0.45, 0.14, '#bec1aa', y + h + 0.23);
        }
        for (const dx of [-0.43, 0.43])
          for (const dz of [-1, 1]) s.box(x + dx, z + dz, 0.065, 0.065, 1.97, steel, y, 3);
      } else if (type === 'pump') {
        s.cylinder(x, z, y, 0.6, 1.95, '#435f63', '#81978e', 3);
        for (const h of [0.14, 0.98, 1.78]) s.cylinder(x, z, y + h, 0.63, 0.065, amber, trim, 3);
      } else {
        for (let i = 0; i < 2; i++) s.box(x, z, 1.15, 1.9, 0.75, '#7c7151', y + 0.82 * i, 2);
      }
      s.obstacles.push({ x, z, radius: type === 'pump' ? 0.81 : 0.72 });
    }
    const hub = B.center(B.entryCol, 2);
    s.panelZ(
      hub.z + 1.13,
      0,
      y + 2.55,
      2.85,
      0.79,
      plate(s, 'ABRI ATOME   /   −1', '← Archives     Dortoir →', amber),
    );
    const depot = B.center(B.entryCol, 8);
    s.panelZ(
      depot.z + 1.42,
      depot.x,
      y + 2.55,
      2.8,
      0.76,
      plate(s, 'FRET   /   −1', 'Monte-charge   ↑', cyan),
    );
  }
  function lift(s, x, z, y, direction, lower) {
    const face = z - direction * 0.15;
    s.box(x, z, 2.72, 0.29, 3.04, steel, y, 3);
    for (const side of [-1, 1]) {
      s.box(x + side * 0.59, face, 1.13, 0.12, 2.45, '#738078', y, 3);
      for (let i = 0; i < 5; i++)
        s.box(
          x + side * 0.59,
          face - direction * 0.07,
          0.9,
          0.035,
          0.035,
          ink,
          y + 0.3 + i * 0.37,
          3,
        );
    }
    s.panelZ(
      face - direction * 0.09,
      x,
      y + 2.49,
      2.35,
      0.51,
      plate(s, lower ? '−2   /   CABINE' : '−1   /   QUAI', 'MONTE-CHARGE', amber),
      direction < 0,
    );
    if (!lower)
      s.group(
        () => (mission.phase === 'descending' ? [0, -Math.min(1.1, mission.time * 0.82), 0] : null),
        () => {
          for (let i = 0; i < 3; i++)
            s.box(x, face - 0.11, 0.22 + 0.1 * i, 0.06, 0.045, cyan, y + 1.82 + i * 0.09, 4);
        },
      );
    if (!lower)
      Object.entries(game.keys).forEach(([id, key], i) => {
        for (const held of [false, true])
          s.group(
            visible(() => mission.has(id) === held),
            () => {
              s.box(
                x + (i ? 0.25 : -0.25),
                face - 0.09,
                0.34,
                0.11,
                0.14,
                held ? key.color : ink,
                y + 1.6,
                held ? 4 : 3,
              );
            },
          );
      });
  }
  function monitors(s, z, y) {
    for (const side of [-1, 1]) {
      const x = side * 3.86;
      s.box(x, z, 2.1, 0.44, 1.66, steel, y + 0.12, 3);
      const screen = s.makeTexture(256, 128, (c) => {
        c.fillStyle = '#132323';
        c.fillRect(0, 0, 256, 128);
        c.strokeStyle = '#2e5045';
        c.lineWidth = 1;
        for (let x = 10; x < 248; x += 20) {
          c.beginPath();
          c.moveTo(x, 29);
          c.lineTo(x, 112);
          c.stroke();
        }
        for (let row = 1; row <= 4; row++) {
          c.beginPath();
          c.moveTo(9, 24 * row);
          c.lineTo(247, 24 * row);
          c.stroke();
        }
        c.strokeStyle = side < 0 ? '#84cdae' : '#e2af6a';
        c.lineWidth = 2;
        c.beginPath();
        for (let i = 0; i < 238; i++) {
          const n =
            side < 0 ? Math.sin(i * 0.082) * Math.cos(i * 0.024) : Math.sin(i * 0.061 + 1.4);
          const yy = 77 - 23 * n;
          if (!i) c.moveTo(10, yy);
          else c.lineTo(i + 10, yy);
        }
        c.stroke();
        c.font = 'bold 14px monospace';
        c.fillStyle = '#c7dcbd';
        c.fillText(side < 0 ? 'LINUS.EXE' : 'ARCADE / NUKE', 12, 20);
      });
      s.panelZ(z - 0.24, x, y + 0.68, 1.78, 0.92, screen);
      for (let i = 0; i < 5; i++)
        s.box(x - 0.64 + i * 0.23, z - 0.25, 0.12, 0.08, 0.08, i === 0 ? cyan : trim, y + 0.39, 3);
    }
  }
  function arena(s) {
    const c = B.chamber,
      y = c.floor,
      h = 6.9;
    s.floor(c.x1, c.z1, c.x2, c.z2, y, '#4a5455', 2);
    s.floor(c.x1, c.z1, c.x2, c.z2, y + h, '#3e4a4b', 2);
    for (const x of [c.x1, c.x2])
      s.box(x, (c.z1 + c.z2) / 2, 0.22, c.z2 - c.z1, h, '#657472', y, 2);
    for (const z of [c.z1, c.z2]) s.box(0, z, c.x2 - c.x1, 0.2, h, steel, y, 2);
    for (let z = c.z1 + 1.6; z < c.z2; z += 3.8) {
      for (const x of [-5.79, 5.79]) {
        s.box(x, z, 0.35, 0.44, h, steel, y, 3);
        s.box(x * 0.97, z, 0.08, 0.3, 2.42, cyan, y + 2.7, 4);
      }
      s.box(0, z, 11.7, 0.35, 0.28, steel, y + h - 0.3, 3);
    }
    const p = game.targets.console;
    s.box(0, p.z + 0.27, 2.72, 0.85, 1.08, steel, y, 3);
    s.box(0, p.z + 0.23, 2.83, 0.94, 0.15, '#9b9f88', y + 1.07, 3);
    s.cylinder(0, p.z + 0.04, y + 1.22, 0.24, 0.08, amber, '#ffb355', 4);
    s.panelZ(p.z - 0.22, 0, y + 0.39, 2.2, 0.53, plate(s, 'BONUS ARCADE', 'NUKE', amber));
    s.obstacles.push({ x: 0, z: p.z + 0.27, radius: 0.93 });
    for (const x of [-4.6, -2.35, 0, 2.35, 4.6]) s.box(x, c.barrier, 0.12, 0.16, 1.12, trim, y, 3);
    s.box(0, c.barrier, 11.92, 0.12, 0.12, amber, y + 1.05, 3);
    const b = game.boss;
    s.cylinder(b.x, b.z, y, 2.12, 0.2, ink, amber);
    s.cylinder(b.x, b.z, y + 0.2, 1.94, 0.25, steel, '#696655');
    s.panelZ(
      c.z2 - 0.14,
      0,
      y + 3.99,
      7.8,
      1.9,
      plate(s, 'ABRI ATOME   /   −2', 'CHAMBRE DE LANCEMENT', cyan),
    );
    monitors(s, c.barrier + 1.5, y + 0.45);
    lift(s, 0, c.z1 + 0.22, y, -1, true);
  }
  function cloud(s, x, h, z, radius, height, colors) {
    const point = (i, j) => {
      const a = (i * Math.PI) / 4,
        b = (j * Math.PI) / 4;
      return [
        x + radius * Math.cos(a) * Math.sin(b),
        h + height * Math.cos(b),
        z + radius * Math.sin(a) * Math.sin(b),
      ];
    };
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 4; j++)
        s.face(
          point(i, j),
          point(i + 1, j),
          point(i + 1, j + 1),
          point(i, j + 1),
          colors[(i + j) % colors.length],
          4,
        );
  }
  function burst(s, b, y) {
    const hot = ['#f8ae43', '#f2bf57', '#dc8234'],
      smoke = ['#a85737', '#b76c3d', '#cb783c'];
    s.group(
      () => (mission.phase === 'blast' && mission.time >= 1 ? [b.x, y, b.z] : null),
      () => {
        cloud(s, 0, 0.64, 0, 0.52, 0.86, hot);
        cloud(s, -0.08, 1.45, 0.06, 0.47, 0.74, hot);
        cloud(s, 0, 2.32, 0, 1.36, 0.95, hot);
      },
    );
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI * i) / 4,
        dx = Math.cos(angle),
        dz = Math.sin(angle);
      s.group(
        () => {
          if (mission.phase !== 'blast' || mission.time < 1.1) return null;
          const t = Math.min(1, (mission.time - 1.1) / 0.82),
            dist = 0.44 + t * 0.97;
          return [b.x + dx * dist, y + 1.78 + t * 0.64, b.z + dz * dist];
        },
        () => {
          cloud(s, 0, 0, 0, 0.65, 0.6, i % 2 ? hot : smoke);
          s.box(dx * 0.7, dz * 0.7, 0.12, 0.12, 0.12, '#ffc460', -0.58, 4);
        },
      );
    }
  }
  function finale(s) {
    const b = game.boss,
      y = B.chamber.floor + 0.45;
    const phase = () => mission.phase;
    // The oversized arcade avatar faces the control gallery.
    s.group(
      () =>
        phase() === 'chamber' || (phase() === 'blast' && mission.time < 1)
          ? [b.x, y, b.z, Math.PI]
          : null,
      () =>
        window.MemoriaServiceArt.linus({
          box: (x, z, w, d, h, color, base) =>
            s.box(x * 1.6, z * 1.6, w * 1.6, d * 1.6, h * 1.6, color, base * 1.6),
        }),
    );
    s.group(
      () =>
        phase() === 'blast' && mission.time < 1 ? [b.x, y + 4.8 - 3.1 * mission.time, b.z] : null,
      () => {
        s.box(0, 0, 0.7, 0.72, 1.0, amber);
        s.box(0, 0, 0.48, 0.5, 0.21, '#ffe9a7', -0.21, 4);
        s.box(0, 0, 0.84, 0.84, 0.18, '#8e6249', 0.69);
      },
    );
    burst(s, b, y);
    s.group(
      visible(() => phase() === 'won'),
      () => {
        s.panelZ(
          b.z + 0.42,
          0,
          y + 0.77,
          3.9,
          1.24,
          plate(s, 'BOSS   /   00 PV', 'LINUS.EXE  ·  K.-O.', amber),
        );
        for (const side of [-1, 1]) s.box(side * 0.77, b.z, 0.36, 0.35, 0.22, steel, y, 3);
      },
    );
  }
  window.MemoriaBunkerScenery = {
    build(s) {
      shell(s);
      furnish(s);
      pedestal(s, 'amber');
      pedestal(s, 'cyan');
      const e = B.features.E;
      lift(s, e.x, e.z + 1.24, B.floor, 1, false);
      arena(s);
      finale(s);
    },
  };
})();
