'use strict';
(() => {
  // A linocut-style portrait. The same room stays in the frame as its sitter moves.
  function portrait(ctx, w, h, phase) {
    ctx.fillStyle = '#282f2b';
    ctx.fillRect(0, 0, w, h);
    const rect = (x, y, a, b, c) => {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, a, b);
    };
    const poly = (color, ...points) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath();
      ctx.fill();
    };
    const gradient = ctx.createLinearGradient(0, 0, w, h);
    gradient.addColorStop(0, '#243b36');
    gradient.addColorStop(0.65, '#9b8a64');
    gradient.addColorStop(1, '#594b3d');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 6; i++) {
      const x = 18 + i * 19,
        y = 18 + i * 14,
        bw = w - 2 * x,
        bh = h - 1.6 * y;
      ctx.strokeStyle = i % 2 ? '#314239' : '#b9a576';
      ctx.lineWidth = 5 - i * 0.52;
      ctx.beginPath();
      ctx.moveTo(x, y + bh);
      ctx.lineTo(x, y + 38);
      ctx.quadraticCurveTo(w / 2, y - 39, w - x, y + 38);
      ctx.lineTo(w - x, y + bh);
      ctx.stroke();
    }
    for (let i = -3; i <= 4; i++) poly('#574f41', [127, 184], [i * 72, h], [i * 72 + 3, h]);
    if (phase < 3) {
      ctx.save();
      const scale = [0.6, 1.15, 2.1][phase];
      ctx.translate(127, phase === 2 ? 223 : 205);
      ctx.scale(scale, scale);
      poly('#202e31', [-44, 73], [-37, 15], [-14, 4], [12, 4], [35, 14], [46, 73]);
      poly('#98a5a3', [-14, 7], [-2, 15], [10, 7], [6, 42], [-3, 54]);
      poly('#705b46', [-12, -11], [13, -13], [10, 8], [-1, 16], [-13, 5]);
      poly(
        '#c4aa8b',
        [-20, -44],
        [-11, -57],
        [11, -59],
        [22, -43],
        [19, -22],
        [8, -10],
        [-5, -8],
        [-16, -19],
      );
      poly('#d7bb96', [-12, -43], [7, -49], [16, -40], [13, -20], [5, -15], [-8, -17], [-14, -28]);
      poly(
        '#514c40',
        [-23, -33],
        [-23, -51],
        [-12, -63],
        [11, -65],
        [23, -52],
        [21, -36],
        [14, -46],
        [6, -50],
        [-12, -45],
        [-19, -32],
      );
      for (const x of [-15, 3]) {
        ctx.strokeStyle = '#303c39';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, -36, 12, 8);
        rect(x + 5, -33, 2, 2, '#262c27');
      }
      rect(-3, -34, 6, 2, '#333a31');
      rect(-3, -19, 10, 1.5, '#5d4940');
      poly('#506367', [-34, 21], [-16, 11], [-6, 55], [-20, 38]);
      rect(13, 25, 11, 7, '#c7aa74');
      ctx.restore();
    }
    for (let y = 1; y < h; y += 3) rect(0, y, w, 1, 'rgba(33,31,24,.10)');
    ctx.strokeStyle = '#cbb78b';
    ctx.lineWidth = 2;
    ctx.strokeRect(5, 5, w - 10, h - 10);
  }
  function linus({ box }) {
    const part = (x, y, z, w, h, d, color) => box(x, z, w, d, h, color, y);
    for (const x of [-0.15, 0.15]) {
      part(x, 0, -0.05, 0.23, 0.14, 0.42, '#302c28');
      part(x, 0.13, 0, 0.22, 0.63, 0.27, '#494c4a');
      part(x * 2.6, 0.81, 0, 0.16, 0.53, 0.23, '#435863');
      part(x * 2.6, 0.69, 0, 0.13, 0.16, 0.16, '#bd997c');
    }
    part(0, 0.72, 0, 0.6, 0.7, 0.33, '#40555b');
    part(0, 1.06, 0.18, 0.14, 0.34, 0.035, '#b1b8ab');
    part(0.17, 1.12, 0.18, 0.1, 0.07, 0.035, '#d7c299');
    for (const x of [-0.085, 0.085]) {
      part(x, 1.6, 0.157, 0.146, 0.071, 0.036, '#333b38');
      part(x, 1.616, 0.18, 0.095, 0.035, 0.021, '#a99d88');
    }
    part(0, 1.39, 0, 0.36, 0.4, 0.31, '#c2a184');
    part(0, 1.74, 0, 0.39, 0.11, 0.33, '#595244');
  }
  function featherBody(s, x, y, z, rx, ry, rz, palette) {
    const point = (u, v) => [
      x + rx * Math.cos(u) * Math.sin(v),
      y + ry * Math.cos(v),
      z + rz * Math.sin(u) * Math.sin(v),
    ];
    for (let i = 0; i < 14; i++)
      for (let j = 0; j < 8; j++) {
        const u = (i * Math.PI) / 7,
          v = (j * Math.PI) / 8,
          step = Math.PI / 7,
          next = Math.PI / 8;
        s.face(
          point(u, v),
          point(u + step, v),
          point(u + step, v + next),
          point(u, v + next),
          palette[(i + j * 3) % palette.length],
          0,
        );
      }
  }
  function tux(s, x, z, y, scale = 1) {
    const { cylinder, box } = s;
    const ring = (h, r, t, c) => cylinder(x, z, y + h * scale, r * scale, t * scale, c, c, 0);
    if (scale < 1) {
      ring(0.14, 0.32, 0.18, '#25272a');
      ring(0.31, 0.45, 0.51, '#202829');
      ring(0.82, 0.33, 0.36, '#24292c');
    } else {
      const feather = ['#252e32', '#2a3335', '#303537', '#262f33'];
      const form = (dx, h, dz, rx, ry, rz, colors) =>
        featherBody(
          s,
          x + dx * scale,
          y + h * scale,
          z + dz * scale,
          rx * scale,
          ry * scale,
          rz * scale,
          colors,
        );
      form(0, 0.61, 0, 0.46, 0.54, 0.38, feather);
      form(0, 1.03, 0, 0.33, 0.32, 0.32, feather);
      for (const side of [-1, 1]) form(side * 0.39, 0.56, 0.01, 0.13, 0.36, 0.19, feather);
      form(0, 0.57, -0.3, 0.33, 0.38, 0.12, ['#ded4b6', '#d3c9ad', '#c6bd9f']);
    }
    const part = (dx, h, dz, w, t, d, c) =>
      box(x + dx * scale, z + dz * scale, w * scale, d * scale, t * scale, c, y + h * scale);
    if (scale < 1) part(0, 0.32, -0.365, 0.47, 0.43, 0.09, '#c9c4a8');
    part(-0.09, 0.48, -0.42, 0.065, 0.27, 0.025, '#813733');
    for (const dx of [-0.105, 0.105]) {
      part(dx, 1.03, -0.298, 0.084, 0.112, 0.05, '#e0c49c');
      part(dx, 1.055, -0.328, 0.042, 0.067, 0.02, '#542c2c');
      part(dx * 1.7, 0, -0.045, 0.26, 0.15, 0.54, '#bb863c');
    }
    part(0, 0.9, -0.34, 0.2, 0.1, 0.16, '#d49a48');
  }
  const fish = ['   aaa    a', ' abbbbba aa', 'abbcbbbaaab', ' abbbbba aa', '   aa     a'];
  function drawFish(ctx, w, h) {
    ctx.fillStyle = '#ded0a5';
    ctx.fillRect(0, 0, w, h);
    const size = Math.floor(w / 13);
    const colors = { a: '#327579', b: '#8bd7bf', c: '#182e37' };
    fish.forEach((row, y) =>
      [...row].forEach((ch, x) => {
        if (colors[ch]) {
          ctx.fillStyle = colors[ch];
          ctx.fillRect((x + 1) * size, (y + 1) * size, size, size);
        }
      }),
    );
  }
  window.MemoriaServiceArt = { portrait, linus, tux, drawFish };
})();
