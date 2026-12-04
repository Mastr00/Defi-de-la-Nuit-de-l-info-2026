'use strict';
(() => {
  // The plan follows the player's position and heading.

  function cellarMap(c, p) {
    const B = window.MemoriaBasement,
      side = 23;
    const sx = (x) => 26 + (x / B.tile + 1.5) * side;
    const sz = (z) => 215 - ((z - B.landing) / B.tile) * side;
    c.clearRect(0, 0, 240, 300);
    c.fillStyle = '#766e53';
    for (let row = 0; row < B.layout.length; row++)
      for (let col = 0; col < B.layout[row].length; col++)
        if (B.open(col, row))
          c.fillRect(26 + col * side, 215 - (row + 1) * side, side + 0.5, side + 0.5);
    c.fillRect(sx(-1.5), sz(B.landing), side, sz(B.door) - sz(B.landing));
    c.font = 'bold 14px sans-serif';
    c.textAlign = 'center';
    c.fillStyle = '#efe4c2';
    c.fillText('SOUS-SOL 01', 120, 28);
    for (const [id, label] of [
      ['B', '⚡'],
      ['E', '↑'],
    ]) {
      const pos = B.features[id];
      c.fillText(label, sx(pos.x), sz(pos.z) + 5);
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
