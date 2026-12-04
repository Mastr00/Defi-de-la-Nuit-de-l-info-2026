'use strict';
(() => {
  const key = 'memoria:service-notes:v1';
  function load() {
    try {
      return JSON.parse(localStorage.getItem(key)) || {};
    } catch {
      return {};
    }
  }
  const saved = load();
  const bounded = (n, max) => (Number.isInteger(n) ? Math.min(max, Math.max(0, n)) : 0);
  let tickets = bounded(saved.tickets, 2),
    watched = bounded(saved.watched, 9999);
  let page = typeof saved.page === 'string' ? saved.page.slice(0, 320) : '';
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify({ tickets, watched, page }));
    } catch {}
  }
  function ticket() {
    tickets = Math.min(tickets + 1, 2);
    save();
    return tickets;
  }
  function escape(firstArchive) {
    if (page) return;
    const detail =
      watched >= 1
        ? 'A levé les yeux vers ma verrière pendant ' +
          watched +
          (watched === 1 ? ' seconde.' : ' secondes.')
        : 'A commencé son journal par « ' + firstArchive + ' ».';
    page = detail + ' A retrouvé mes deux clés et mis Linus.exe K.-O. avec la Nuke. Demain, je change la serrure. — Tux';
    save();
  }
  const ticketText = [
    'Merci de signaler que ce bouton fonctionne.',
    'Contravention pour gaspillage de papier.',
  ];
  window.MemoriaVisitNotes = {
    ticket,
    ticketText,
    escape,
    watch() {
      watched = Math.min(9999, watched + 1);
    },
    flush: save,
    reset() {
      tickets = 0;
      watched = 0;
      page = '';
      save();
    },
    get tickets() {
      return tickets;
    },
    get page() {
      return page;
    },
  };
  window.addEventListener('pagehide', save);
})();
