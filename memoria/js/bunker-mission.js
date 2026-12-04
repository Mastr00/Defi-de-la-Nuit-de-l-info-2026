'use strict';
(() => {
  const B = typeof window !== 'undefined' ? window.MemoriaBasement : require('./basement.js');
  const { features: F, chamber } = B;
  const keys = {
    amber: { name: 'Clé ambre', room: 'Archives', color: '#ffc06a', point: F.A },
    cyan: { name: 'Clé cyan', room: 'Dortoir', color: '#79dddf', point: F.C },
  };
  const targets = {
    amber: { x: F.A.x, z: F.A.z - 0.98 },
    cyan: { x: F.C.x, z: F.C.z - 0.98 },
    lift: { x: F.E.x, z: F.E.z + 1.12 },
    guard: { x: F.T.x + 0.57, z: F.T.z + 1.18 },
    console: { x: 0, z: chamber.barrier - 1.05 },
    returnLift: { x: 0, z: chamber.z1 + 0.22 },
  };
  const arrival = { x: 0, z: chamber.z1 + 2.25, yaw: 0, pitch: 0 };
  const boss = { x: 0, z: chamber.z2 - 3.1 };
  function sector(p) {
    if (p.z < B.landing) return 'Escalier de service';
    if (B.lowerDeck(p.z)) return 'Chambre de lancement · −2';
    const [col, row] = B.cell(p);
    if (row >= 10 || (row >= 6 && col >= 11)) return 'Quai de fret · −1';
    if (col <= 5) return row < 5 ? 'Archives · −1' : 'Salle des pompes · −1';
    if (col >= 11) return 'Dortoir · −1';
    return 'Bunker nucléaire · −1';
  }
  function create() {
    const held = new Set();
    let phase = 'search',
      time = 0;
    function collect(id) {
      if (phase !== 'search' || !Object.hasOwn(keys, id) || held.has(id)) return false;
      held.add(id);
      return true;
    }
    function board() {
      if (phase !== 'search' || held.size !== 2) return false;
      phase = 'descending';
      time = 0;
      return true;
    }
    function fire() {
      if (phase !== 'chamber') return false;
      phase = 'blast';
      time = 0;
      return true;
    }
    function advance(dt, reduced) {
      const duration = phase === 'descending' ? 1.4 : phase === 'blast' ? 2.6 : 0;
      if (!duration) return null;
      time = reduced ? duration : Math.min(duration, time + dt);
      if (time < duration) return null;
      phase = phase === 'descending' ? 'chamber' : 'won';
      time = 0;
      return phase;
    }
    function backToQuay() {
      if (phase === 'chamber') phase = 'search';
    }
    function reset() {
      held.clear();
      phase = 'search';
      time = 0;
    }
    return {
      collect,
      board,
      fire,
      advance,
      reset,
      backToQuay,
      has: (id) => held.has(id),
      get count() {
        return held.size;
      },
      get phase() {
        return phase;
      },
      get time() {
        return time;
      },
      get busy() {
        return phase === 'descending' || phase === 'blast';
      },
    };
  }
  const api = { create, keys, targets, sector, arrival, boss };
  if (typeof window !== 'undefined') window.MemoriaBunker = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
