'use strict';

(() => {
  const dialog = document.getElementById('arcade-dialog');
  const frame = document.getElementById('arcade-frame');
  const exit = document.getElementById('arcade-exit');
  const standalone = document.getElementById('arcade-link');
  const gameUrl = new URL(standalone.href);
  const progressKey = 'memoria:pingu:solo:v1';
  const levels = 3;
  let completed = readProgress();
  let onExit;
  let caughtFish = false;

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
    frame.removeAttribute('src');
    callback();
  }

  function close() {
    if (!dialog.open) return;
    dialog.close();
    finish();
  }

  function open(callback) {
    if (dialog.open) return;
    onExit = callback;
    dialog.showModal();
    frame.src = gameUrl.href;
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
    if (type === 'pingu:progress') rememberProgress(count);
    if (type === 'pingu:fish') {
      caughtFish = true;
      try {
        localStorage.setItem('memoria:pingu:fish:v1', '1');
      } catch {}
    }
    if (type === 'pingu:exit') close();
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

  function hasFish() {
    try {
      return caughtFish || localStorage.getItem('memoria:pingu:fish:v1') === '1';
    } catch {
      return caughtFish;
    }
  }
  window.MemoriaArcade = { open, close, hasFish, canEnterCave, isOpen: () => dialog.open };
})();
