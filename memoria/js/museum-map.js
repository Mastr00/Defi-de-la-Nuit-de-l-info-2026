'use strict';
(() => {
  // The plan follows the player's position and heading.

  function cellarMap(c, p) {
    const B = window.MemoriaBasement,
      game = window.MemoriaBunker,
      m = window.MemoriaService.mission;
    const lower = B.lowerDeck(p.z),
      side = 12.4,
      xCenter = 120,
      base = 226;
    const sx = lower ? (x) => 120 + x * 10 : (x) => xCenter + (x / B.tile) * side;
    const sz = lower
      ? (z) => 254 - (z - B.chamber.z1) * 9.4
      : (z) => base - ((z - B.landing) / B.tile) * side;
    c.clearRect(0, 0, 240, 300);
    c.textAlign = 'center';
    c.font = 'bold 14px sans-serif';
    c.fillStyle = '#efe4c2';
    c.fillText(lower ? 'CHAMBRE DE LANCEMENT' : 'ABRI ATOME  /  −1', 120, 28);
    if (lower) {
      const ch = B.chamber;
      c.fillStyle = '#405558';
      c.fillRect(sx(ch.x1), sz(ch.z2), 120, sz(ch.z1) - sz(ch.z2));
      c.fillStyle = '#8c7657';
      c.fillRect(sx(ch.x1), sz(ch.barrier), 120, 2);
      c.fillStyle = '#ffcf88';
      c.fillText(m.phase === 'won' ? 'K.-O.' : 'LINUS', 120, sz(game.boss.z));
      c.fillText('↑', 120, sz(ch.z1) + 2);
    } else {
      c.fillStyle = '#69736a';
      B.layout.forEach((line, row) =>
        [...line].forEach((_, col) => {
          if (!B.open(col, row)) return;
          const { x, z } = B.center(col, row);
          c.fillRect(sx(x) - side / 2, sz(z) - side / 2, side + 0.4, side + 0.4);
        }),
      );
      c.fillRect(xCenter - side / 2, base, side, sz(B.door) - base);
      for (const [id, key] of Object.entries(game.keys)) {
        if (m.has(id)) continue;
        c.fillStyle = key.color;
        c.fillText(id === 'amber' ? 'A' : 'C', sx(key.point.x), sz(key.point.z) + 4);
      }
      c.fillStyle = '#fff0c8';
      c.fillText('↕', sx(B.features.E.x), sz(B.features.E.z) + 5);
      c.font = '13px sans-serif';
      c.fillText('A · Archives     C · Dortoir     ↕ · Fret', 120, 285);
    }
    marker(c, sx(p.x), sz(p.z), p.yaw);
  }
  function draw(c, architecture, p) {
    if (p.z >= window.MemoriaBasement.door) {
      cellarMap(c, p);
      return;
    }
    const { atrium, corridor, arcade, rooms } = architecture;
    const sx = (x) => 120 + x * 6.8,
      sz = (z) => 287 - z * 5.12;
    c.clearRect(0, 0, 240, 300);
    c.fillStyle = '#85775d';
    c.fillRect(sx(-3), sz(corridor.end), sx(3) - sx(-3), sz(corridor.start) - sz(corridor.end));
    c.beginPath();
    c.ellipse(sx(0), sz(atrium.z), atrium.radius * 6.8, atrium.radius * 5.12, 0, 0, 2 * Math.PI);
    c.fill();
    rooms.forEach((room, i) => {
      const a = room.z,
        b = a + 10,
        center = a + 5;
      c.beginPath();
      c.moveTo(sx(room.side * 3), sz(a));
      c.lineTo(sx(room.side * 13.1), sz(a));
      for (let j = 1; j <= 16; j++) {
        const t = (j * Math.PI) / 16;
        c.lineTo(sx(room.side * (13.1 + 1.7 * Math.sin(t))), sz(center - 5 * Math.cos(t)));
      }
      c.lineTo(sx(room.side * 3), sz(b));
      c.closePath();
      c.fillStyle = room.stone;
      c.fill();
      c.fillStyle = room.tint;
      c.font = 'bold 14px sans-serif';
      c.textAlign = 'center';
      c.fillText(String(i + 1), sx(room.side * 8.6), sz(center) + 5);
    });
    c.fillStyle = '#a0e3c2';
    c.fillRect(sx(arcade.x) - 6, sz(arcade.z) - 4, 12, 8);
    marker(c, sx(p.x), sz(p.z), p.yaw);
  }
  function marker(c, x, z, yaw) {
    c.fillStyle = '#ffedbe';
    c.beginPath();
    c.arc(x, z, 5, 0, 2 * Math.PI);
    c.fill();
    c.strokeStyle = '#ffedbe';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x, z);
    c.lineTo(x + Math.sin(yaw) * 12, z - Math.cos(yaw) * 12);
    c.stroke();
  }

  window.MemoriaMuseumMap = { draw };
})();
