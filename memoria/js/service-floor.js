'use strict';
(() => {
  const B = window.MemoriaBasement,
    notes = window.MemoriaVisitNotes;
  const chase = B.createChase();
  const targets = {
    portrait: { x: -5.26, z: 5.85 },
    printer: { x: -4.7, z: 8.08 },
    register: { x: 5.18, z: 5.85 },
    breaker: { ...B.features.B, z: B.features.B.z + 1.1 },
    lift: { ...B.features.E, z: B.features.E.z - 1.04 },
    guard: { x: B.features.T.x + 0.57, z: B.features.T.z + 1.18 },
  };
  let door = 0,
    opening = false,
    portrait = 0,
    observed = false,
    glimpsed = false;
  let idle = 0,
    saver = 0,
    glance = 0,
    revision = 0,
    notice = '',
    remaining = 0;
  let lastPose,
    stride = 0,
    echoes = 0,
    echoDelay = 0,
    stops = 0,
    moving = false;
  let audio,
    backing = false;
  function sound(low = false) {
    if (audio?.state !== 'running') return;
    const tone = audio.createOscillator(),
      gain = audio.createGain(),
      now = audio.currentTime;
    tone.type = 'triangle';
    tone.frequency.setValueAtTime(low ? 79 : 132, now);
    tone.frequency.exponentialRampToValueAtTime(36, now + 0.13);
    gain.gain.setValueAtTime(0.13, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
    tone.connect(gain).connect(audio.destination);
    tone.start(now);
    tone.stop(now + 0.18);
  }
  async function toggleSound() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return false;
    try {
      if (!audio) audio = new Context();
      else if (audio.state === 'running') {
        await audio.suspend();
        return false;
      }
      await audio.resume();
      return audio.state === 'running';
    } catch {
      return false;
    }
  }
  function say(message, seconds = 3.5) {
    notice = message;
    remaining = seconds;
  }
  function alignment(p, target) {
    const dx = target.x - p.x,
      dz = target.z - p.z;
    return (dx * Math.sin(p.yaw) + dz * Math.cos(p.yaw)) / (Math.hypot(dx, dz) || 1);
  }
  function looking(p, name, range, threshold = 0.8) {
    const target = targets[name];
    return (
      Math.abs(p.pitch) < 0.68 && B.distance(p, target) < range && alignment(p, target) > threshold
    );
  }
  function updateHall(p, dt) {
    if (looking(p, 'portrait', 8, 0.94)) {
      if (!observed && glimpsed && portrait < 3) {
        portrait++;
        revision++;
      }
      observed = true;
      glimpsed = true;
    } else if (alignment(p, targets.portrait) < 0.35 || B.distance(p, targets.portrait) > 10) {
      observed = false;
    }
    const oculus = { x: 0, z: 5.85 };
    if (B.distance(p, oculus) < 4.8 && p.pitch > 0.64 && alignment(p, oculus) > 0.55) {
      glance += dt;
      if (glance >= 1) {
        notes.watch();
        glance--;
      }
    }
  }
  function footsteps(moved, dt, backwards) {
    if (moved > 0.002) {
      moving = true;
      backing = backwards;
      echoes = 0;
      stride += moved;
      if (stride > 0.95) {
        stride = 0;
        sound();
      }
    } else if (moving) {
      moving = false;
      echoes = 1 + (stops++ % 2);
      echoDelay = 0.36;
    } else if (echoes > 0 && (echoDelay -= dt) <= 0) {
      sound(true);
      echoes--;
      echoDelay = 0.44;
      say(backing ? '… quelqu’un recule aussi.' : '… un pas derrière vous.', 0.85);
    }
  }
  function startDoor() {
    if (!window.MemoriaArcade.canEnterCave()) return;
    if (!opening) {
      opening = true;
      sound(true);
      say('La borne coulisse. Avancez dans l’escalier derrière elle.', 6);
    }
  }
  function update(p, dt, reduced) {
    remaining = Math.max(0, remaining - dt);
    if (opening && !window.MemoriaArcade.canEnterCave()) {
      if (p.z > B.door - 1) Object.assign(p, { x: 0, z: B.door - 5, yaw: 0, pitch: 0 });
      opening = false;
      door = 0;
      revision++;
    }
    if (opening && door < 1) {
      door = reduced ? 1 : Math.min(1, door + dt * 0.85);
      revision++;
    }
    const moved = lastPose ? B.distance(p, lastPose) : 0;
    const backwards =
      lastPose &&
      (p.x - lastPose.x) * Math.sin(p.yaw) + (p.z - lastPose.z) * Math.cos(p.yaw) < -0.002;
    const still = lastPose && moved < 0.008 && Math.abs(p.yaw - lastPose.yaw) < 0.01;
    lastPose = { x: p.x, z: p.z, yaw: p.yaw };
    if (p.z < 12) updateHall(p, dt);
    const cabinet = window.MemoriaArchitecture.arcade;
    if (!opening && still && B.distance(p, cabinet) < 4.5 && alignment(p, cabinet) > 0.88)
      idle += dt;
    else idle = 0;
    const wasSaver = saver;
    saver = Math.max(0, idle - 5);
    if (wasSaver !== saver && (!reduced || !wasSaver || !saver)) revision++;
    if (wasSaver < 6 && saver >= 6) {
      sound(true);
      say('Clac. Vous avez entendu aussi ?', 4);
    }
    if (p.z < B.landing + B.tile) {
      if (chase.state.active) chase.reset();
      moving = false;
      echoes = 0;
      return;
    }
    if (!chase.state.active) {
      chase.state.active = true;
      say('Sous-sol 01. Réarmez le disjoncteur pour appeler le monte-charge.', 5);
    }
    footsteps(moved < 1 ? moved : 0, dt, backwards);
    if (chase.step(p, dt)) {
      chase.reset();
      Object.assign(p, { x: 0, z: B.landing - 1, yaw: 0, pitch: 0 });
      say('Linus vous a rattrapé. Vous reprenez au pied de l’escalier.', 5);
    }
    if (chase.state.visible) revision++;
  }
  function target(p) {
    if (p.z < 12) {
      if (looking(p, 'printer', 3.6, 0.88)) return 'printer';
      if (looking(p, 'register', 4.2)) return 'register';
      if (looking(p, 'portrait', 6, 0.9)) return 'portrait';
    }
    if (p.z >= B.landing) {
      for (const id of ['breaker', 'lift', 'guard']) if (looking(p, id, 2.4, 0.42)) return id;
    }
    return '';
  }
  function interact(id, pose, ui) {
    if (id === 'printer') {
      const n = notes.ticket();
      say(notes.ticketText[n - 1] + ' Ticket glissé dans le journal.');
    }
    if (id === 'portrait')
      say(
        portrait === 3
          ? 'Prêt temporaire au sous-sol.'
          : 'Linus, gardien de nuit. Artiste inconnu.',
      );
    if (id === 'register') ui.openRegister();
    if (id === 'guard')
      say(
        window.MemoriaArcade.hasFish()
          ? 'Le poisson du blizzard vous reconnaît. Son badge indique « Sécurité ».'
          : 'Personnel de sécurité. Le poisson vous observe.',
      );
    if (id === 'breaker') {
      chase.state.power = true;
      revision++;
      say('Le courant revient. Rejoignez le monte-charge.');
    }
    if (id === 'lift') {
      if (!chase.state.power) {
        say('Hors service. Suivez les conduites jusqu’au disjoncteur.');
        return;
      }
      notes.escape(ui.firstArchive());
      chase.reset();
      Object.assign(pose, { x: 1.65, z: 51.4, yaw: Math.PI, pitch: 0 });
      say('De retour dans la galerie. Un feuillet signé Tux dépasse du journal.', 7);
    }
  }
  function caption(p) {
    if (remaining > 0) return notice;
    if (p.z < B.door) return '';
    if (p.z < B.landing + B.tile) return 'Escalier de service · Sous-sol 01';
    return chase.state.power
      ? 'Le monte-charge est sous tension.'
      : 'Local électrique · Cherchez le disjoncteur.';
  }
  window.MemoriaService = {
    update,
    target,
    interact,
    caption,
    startDoor,
    toggleSound,
    chase: chase.state,
    targets,
    passageOpen: () => door >= 0.98,
    cabinetOffset: () => -1.84 * door,
    get door() {
      return door;
    },
    get portrait() {
      return portrait;
    },
    get saver() {
      return saver;
    },
    get version() {
      return revision;
    },
  };
})();
