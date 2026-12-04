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
  function guardPost(s) {
    const guard = B.features.T,
      y = B.floor;
    s.obstacles.push({ x: guard.x - 0.56, z: guard.z + 0.91, radius: 0.79 });
    art.tux(s, guard.x - 0.56, guard.z + 0.91, y, 1.4);
    s.box(guard.x + 0.57, guard.z + 1.23, 1.12, 0.12, 1.54, '#42504a', y, 3);
    s.panelZ(
      guard.z + 1.15,
      guard.x + 0.57,
      y + 0.96,
      1.06,
      0.55,
      s.makeTexture(128, 64, art.drawFish),
    );
    s.panelZ(
      guard.z + 1.14,
      guard.x + 0.57,
      y + 0.77,
      1.08,
      0.19,
      s.signTexture('Personnel de sécurité', '', '#dbbe86'),
    );
    s.group(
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
      window.MemoriaBunkerScenery.build(s);
      guardPost(s);
    },
  };
})();
