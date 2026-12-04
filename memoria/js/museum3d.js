'use strict';
(() => {
  const architecture = window.MemoriaArchitecture;
  const arcade = window.MemoriaArcade;
  const ui = window.MemoriaUI;
  const service = window.MemoriaService;
  const basement = window.MemoriaBasement;
  const $ = (id) => document.getElementById(id);
  const root = $('museum3d');
  const canvas = $('museum-view');
  const map = $('m3-map').getContext('2d');
  const renderer = window.MemoriaMuseumRenderer.create(
    canvas,
    architecture,
    window.MemoriaData.exhibits,
  );
  const navigation = window.MemoriaMuseumNavigation.create(architecture, () => renderer.scene);
  let active = false;
  let origin;
  let raf;
  let last = 0;
  let near = null;
  let nearCave = false;
  let special = '';
  let previousHint;
  const actions = {
    portrait: 'Lire le cartel',
    printer: 'Appuyer',
    register: 'Lire le registre',
    amber: 'Prendre la clé ambre',
    cyan: 'Prendre la clé cyan',
    console: 'Nuke !',
    returnLift: 'Reprendre la cabine',
    lift: 'Appeler la cabine',
    guard: 'Lire la pancarte',
  };
  let previousRoom = '';
  let projectionTime = 0;

  const canExit = () => active && !arcade.isOpen() && !ui.isModalOpen();
  const canExplore = () => canExit() && $('m3-intro').hidden;
  const canMove = () => canExplore() && !service.mission.busy;
  const controls = window.MemoriaMuseumControls.bind({
    root,
    canvas,
    canExit,
    canMove,
    onExit: close,
    onInteract: interact,
    turnView: navigation.turnView,
  });

  function updateLocationAndTarget() {
    const { room, atArcade, target, throughRotunda } = navigation.inspect();
    let label = throughRotunda ? 'Rotonde des archives' : 'Galerie centrale';
    if (room) label = room.name;
    else if (atArcade) label = 'Borne d’arcade';

    const below = navigation.pose.z >= basement.door;
    if (below) label = window.MemoriaBunker.sector(navigation.pose);
    updateBunkerStatus(below);
    const locationChanged = label !== previousRoom;
    if (locationChanged) {
      $('m3-location').textContent = label;
      $('m3-jump').value = below ? 'basement' : (room?.id ?? (atArcade ? 'arcade' : 'hall'));
      previousRoom = label;
    }
    const cave = target === architecture.arcade && arcade.canEnterCave();
    const action = service.target(navigation.pose);
    const hint = service.caption(navigation.pose);
    if (
      target !== near ||
      locationChanged ||
      cave !== nearCave ||
      action !== special ||
      previousHint !== hint
    ) {
      special = action;
      previousHint = hint;
      setInteraction(target, room, atArcade, cave);
    }
  }

  function updateBunkerStatus(below) {
    const { mission } = service,
      el = $('m3-bunker-state');
    const inBunker = below && navigation.pose.z >= basement.landing;
    el.hidden = !inBunker;
    $('m3-jump').disabled = mission.busy;
    if (!inBunker) return;
    const message = {
      search:
        'Clés du monte-charge · ' +
        mission.count +
        '/2' +
        (mission.count === 1 ? (mission.has('amber') ? ' · Ambre' : ' · Cyan') : ''),
      descending: 'Cabine en descente · −2',
      chamber: 'Chambre de lancement · Linus.exe',
      blast: 'NUKE · Impact en cours',
      won: 'Victoire · Linus.exe éliminé',
    }[mission.phase];
    if (el.textContent !== message) el.textContent = message;
  }
  function setInteraction(target, room, atArcade, cave) {
    near = target;
    nearCave = cave;
    const playing = target === architecture.arcade;
    let hint = 'Choisissez une salle sur le plan ou avancez sous la voûte.';
    if (room) hint = 'Regardez une archive pour la lire.';
    else if (atArcade) hint = 'Tournez-vous vers la borne pour jouer.';
    if (playing) hint = cave ? 'La serrure de la borne a cédé.' : 'Tux · Relais polaire';
    else if (target) hint = `${target.e.year} · ${target.e.title}`;
    if (special)
      hint = {
        portrait: 'Portrait de Linus',
        printer: 'Ne pas appuyer',
        register: 'Main courante du hall',
        amber: 'Archives',
        cyan: 'Dortoir',
        console: 'Bonus nucléaire',
        returnLift: 'Monte-charge',
        lift: 'Monte-charge de service',
        guard: 'Personnel de sécurité',
      }[special];
    $('m3-read').disabled = !target && !special;
    $('m3-replay').hidden = !cave || service.passageOpen();
    $('m3-action').textContent =
      actions[special] ??
      (cave
        ? service.passageOpen()
          ? 'Jouer'
          : 'Ouvrir le passage'
        : playing
          ? 'Jouer'
          : 'Lire l’archive');
    $('m3-hint').textContent = previousHint || hint;
  }

  function loop(t) {
    if (!active || arcade.isOpen()) return;
    const dt = Math.min(0.05, (t - (last || t)) / 1000);
    last = t;
    if (ui.reducedMotion()) projectionTime = 0;
    else if (!ui.isModalOpen()) projectionTime += dt;
    if (canExplore() && !document.hidden) {
      if (canMove()) navigation.walk(dt, controls.pressed);
      service.update(navigation.pose, dt, ui.reducedMotion());
      updateLocationAndTarget();
    }
    renderer.render(navigation.pose, projectionTime);
    window.MemoriaMuseumMap.draw(map, architecture, navigation.pose);
    raf = requestAnimationFrame(loop);
  }

  function inertPage(value) {
    for (const element of document.querySelectorAll(
      'body > header, body > main, body > footer, body > .skip',
    )) {
      element.inert = value;
    }
  }

  function showIntro(visible) {
    $('m3-intro').hidden = !visible;
    canvas.inert = visible;
    for (const control of root.querySelectorAll('.m3-top, .m3-map, .m3-bottom, .m3-caption')) {
      control.inert = visible;
    }
    (visible ? $('m3-start') : canvas).focus();
  }

  function open(event) {
    if (active) return;
    origin = event.currentTarget;
    root.hidden = false;
    document.body.classList.add('m3-open');
    try {
      renderer.init();
    } catch (error) {
      renderer.reset();
      root.hidden = true;
      document.body.classList.remove('m3-open');
      alert('La visite 3D est indisponible sur cet appareil.');
      console.error(error);
      return;
    }
    $('m3-plan').open = canvas.clientWidth > 700;
    inertPage(true);
    active = true;
    last = 0;
    const fromArcadeLink = origin.dataset.destination === 'arcade';
    if (fromArcadeLink) navigation.jump('arcade', canvas.clientWidth);
    showIntro(!fromArcadeLink);
    raf = requestAnimationFrame(loop);
  }

  function close() {
    if (!active) return;
    active = false;
    cancelAnimationFrame(raf);
    controls.release();
    arcade.close();
    root.hidden = true;
    document.body.classList.remove('m3-open');
    inertPage(false);
    origin?.focus();
  }

  function interact() {
    if (!canMove()) return;
    if (special) {
      if (['register', 'lift', 'console', 'returnLift'].includes(special)) controls.release();
      service.interact(special, navigation.pose, ui);
      if (special === 'printer') ui.refreshJournal();
      updateLocationAndTarget();
      return;
    }
    if (!near) return;
    if (near === architecture.arcade && arcade.canEnterCave() && !service.passageOpen()) {
      service.startDoor();
      canvas.focus();
    } else if (near === architecture.arcade) openArcade();
    else {
      controls.release();
      ui.openExhibit(near.e.id);
    }
  }

  function openArcade() {
    if (!canMove() || near !== architecture.arcade) return;
    controls.release();
    cancelAnimationFrame(raf);
    arcade.open(resumeFromArcade);
  }

  function resumeFromArcade() {
    if (!active) return;
    controls.release();
    last = 0;
    canvas.focus();
    raf = requestAnimationFrame(loop);
  }

  function jumpToRoom(event) {
    controls.release();
    navigation.jump(event.target.value, canvas.clientWidth);
    if (canvas.clientWidth <= 700) $('m3-plan').open = false;
    canvas.focus();
  }

  function resetRenderer(event) {
    event.preventDefault();
    close();
    renderer.reset();
    alert(
      'Contexte graphique interrompu. Vous pouvez relancer la visite ou utiliser la version classique.',
    );
  }

  function verifyGallery(event) {
    controls.release();
    const snapshot = ui.auditSnapshot({
      room: navigation.roomAt()?.id ?? 'all',
    });
    window.MemoriaDetective.open(snapshot, event.currentTarget);
  }

  function bindControls() {
    for (const button of document.querySelectorAll('[data-enter-3d]'))
      button.addEventListener('click', open);
    $('m3-exit').addEventListener('click', close);
    $('m3-cancel').addEventListener('click', close);
    $('m3-start').addEventListener('click', () => showIntro(false));
    $('m3-read').addEventListener('click', interact);
    $('m3-replay').addEventListener('click', openArcade);
    $('m3-sound').addEventListener('click', async () => {
      const enabled = await service.toggleSound();
      $('m3-sound').textContent = enabled ? 'Son activé' : 'Son coupé';
      $('m3-sound').setAttribute('aria-pressed', String(enabled));
      canvas.focus();
    });
    $('m3-carnet').addEventListener('click', () => {
      controls.release();
      ui.openCarnet();
    });
    $('m3-lock').addEventListener('click', controls.lockPointer);
    $('m3-verify').addEventListener('click', verifyGallery);
    $('m3-jump').append(...architecture.rooms.map((room) => new Option(room.name, room.id)));
    $('m3-jump').append(new Option('Borne d’arcade', 'arcade'));
    const floorLabel = new Option('Complexe souterrain', 'basement');
    floorLabel.disabled = true;
    floorLabel.hidden = true;
    $('m3-jump').append(floorLabel);
    $('m3-jump').addEventListener('change', jumpToRoom);
    canvas.addEventListener('webglcontextlost', resetRenderer);
  }

  bindControls();
})();
