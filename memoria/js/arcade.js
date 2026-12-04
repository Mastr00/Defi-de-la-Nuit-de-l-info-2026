'use strict';

(() => {
  const dialog = document.getElementById('arcade-dialog');
  const frame = document.getElementById('arcade-frame');
  const exit = document.getElementById('arcade-exit');
  const title = document.getElementById('arcade-title');
  const standalone = document.getElementById('arcade-link');
  const gameUrl = new URL(standalone.href);
  const caveUrl = new URL('Pingu/cave/', gameUrl);
  const progressKey = 'memoria:pingu:solo:v1';
  const levels = 3;
  let completed = readProgress();
  let onExit;
  let mode;

  function readProgress() {
    try {
      const value = localStorage.getItem(progressKey);
      return /^[0-3]$/.test(value ?? '') ? Number(value) : 0;
    } catch {
      return 0;
    }
  }

  function rememberProgress(count) {
    if (!Number.isInteger(count) || count < 0 || count > levels) return;
    completed = Math.max(completed, count, readProgress());
    try {
      localStorage.setItem(progressKey, String(completed));
    } catch {
      // The visitor can still enter the cave during this visit.
    }
  }

  function canEnterCave() {
    return completed === levels && window.MemoriaUI?.journalComplete();
  }

  function finish() {
    if (dialog.open || !onExit) return;
    const callback = onExit;
    onExit = undefined;
    mode = undefined;
    frame.removeAttribute('src');
    callback();
  }

  function close() {
    if (!dialog.open) return;
    dialog.close();
    finish();
  }

  function open(callback, { replay = false } = {}) {
    if (dialog.open) return;
    completed = Math.max(completed, readProgress());
    const cave = !replay && canEnterCave();
    onExit = callback;
    mode = cave ? 'cave' : 'game';
    dialog.dataset.arcadeMode = mode;
    delete dialog.dataset.arcadeReady;
    title.textContent = cave ? 'Passage de service' : 'Tux au relais polaire';
    frame.title = cave ? 'Sous-sol 01 · Passage de service' : 'Tux — Relais polaire';
    standalone.hidden = cave;
    exit.textContent = cave ? 'Revenir à la galerie' : 'Quitter le jeu';
    dialog.showModal();
    frame.src = (cave ? caveUrl : gameUrl).href;
  }

  function exitOnEscape(event) {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    event.preventDefault();
    event.stopPropagation();
    close();
  }

  function receive(event) {
    if (!dialog.open || event.source !== frame.contentWindow || event.origin !== gameUrl.origin)
      return;
    const { type, completed: count } = event.data ?? {};
    if (type === 'pingu:progress' && mode === 'game') rememberProgress(count);
    if (type === 'pingu:exit') close();
    if (type === 'pingu:cave:ready' && mode === 'cave' && canEnterCave()) {
      event.source.postMessage({ type: 'pingu:cave:access', granted: true }, gameUrl.origin);
      dialog.dataset.arcadeReady = '';
    }
  }

  exit.addEventListener('click', close);
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    close();
  });
  dialog.addEventListener('close', finish);
  frame.addEventListener('load', () => {
    if (!dialog.open) return;
    frame.contentDocument?.addEventListener('keydown', exitOnEscape, { capture: true });
    if (document.activeElement === exit) frame.focus();
  });
  window.addEventListener('message', receive);
  window.addEventListener('storage', (event) => {
    if (event.key === progressKey || event.key === null) completed = readProgress();
  });
  window.addEventListener('focus', () => {
    completed = Math.max(completed, readProgress());
  });

  window.MemoriaArcade = { open, close, canEnterCave, isOpen: () => dialog.open };
})();
