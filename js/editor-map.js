/* ===== Editor – mapa propojení místností ===== */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const NS = 'http://www.w3.org/2000/svg';
  const svg = $('mapSvg'), mapEl = $('map');
  const NW = 160;                              // šířka uzlu
  const nodeH = () => $('mapThumbs').checked ? 122 : 48;
  let view = JSON.parse(localStorage.getItem('beznadej.editor.mapview') || 'null') || { x: 40, y: 40, k: 0.55 };
  let selected = null;
  let gView, gEdges, gNodes, tempLine;

  const s = (tag, attrs, parent) => {
    const el = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) el.setAttribute(k, v);
    if (parent) parent.appendChild(el);
    return el;
  };
  const D = () => ED.data;
  const pos = id => { const r = D().rooms[id]; if (!r.map) r.map = { x: 0, y: 0 }; return r.map; };

  function applyView() {
    gView.setAttribute('transform', `translate(${view.x},${view.y}) scale(${view.k})`);
    localStorage.setItem('beznadej.editor.mapview', JSON.stringify(view));
  }

  /** Seznam hran: {from, to, kind, label} */
  function edges() {
    const out = [], rooms = D().rooms;
    const gotoIn = (rules, from) => (rules || []).forEach(r => (r.actions || []).forEach(a => {
      if (a.do === 'goto' && rooms[a.room]) out.push({ from, to: String(a.room), kind: 'jump', label: 'akce' });
    }));
    for (const [id, r] of Object.entries(rooms)) {
      (r.exits || []).forEach(e => {
        if (e.to && rooms[e.to]) out.push({ from: id, to: String(e.to), kind: e.hidden ? 'hidden' : 'normal', label: e.label });
        (e.actions || []).forEach(a => { if (a.do === 'goto' && rooms[a.room]) out.push({ from: id, to: String(a.room), kind: 'jump', label: e.label }); });
      });
      gotoIn(r.onEnter, id);
      (r.objects || []).forEach(o => { gotoIn(o.onClick, id); gotoIn((o.terminal || {}).triggers, id); });
    }
    for (const it of Object.values(D().items)) (it.uses || []).forEach(u => { if (u.room && rooms[u.room]) gotoIn([u], String(u.room)); });
    return out;
  }
  const hasDeath = (r, id) => (r.exits || []).some(e => (e.actions || []).some(a => a.do === 'death')) ||
    Object.values(D().items).some(it => (it.uses || []).some(u => String(u.room) === id && (u.actions || []).some(a => a.do === 'death')));

  function render() {
    svg.innerHTML = '';
    const defs = s('defs', null, svg);
    [['normal', '#6b7385'], ['hidden', '#f2c14e'], ['jump', '#c58cff'], ['sel', '#ff8a3d']].forEach(([n, c]) => {
      const m = s('marker', { id: 'arr-' + n, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, defs);
      s('path', { d: 'M0,0 L10,5 L0,10 z', fill: c }, m);
    });
    gView = s('g', null, svg);
    gEdges = s('g', null, gView);
    gNodes = s('g', null, gView);
    applyView();
    drawEdges();
    const H = nodeH(), thumbs = $('mapThumbs').checked, start = String(D().meta.startRoom);
    for (const [id, r] of Object.entries(D().rooms)) {
      const p = pos(id);
      const g = s('g', { class: 'mnode' + (id === start ? ' start' : '') + (id === selected ? ' sel' : ''), transform: `translate(${p.x},${p.y})`, 'data-id': id }, gNodes);
      s('rect', { class: 'box', width: NW, height: H }, g);
      if (thumbs && r.image) {
        s('image', { href: BZ.paths.image(r.image), x: 4, y: 4, width: NW - 8, height: 76, preserveAspectRatio: 'xMidYMid slice' }, g);
      }
      const ty = thumbs ? 98 : 20;
      const t = s('text', { x: 8, y: ty }, g); t.textContent = trim(r.name || '(bez názvu)', 22);
      const t2 = s('text', { x: 8, y: ty + 15, class: 'mid' }, g);
      t2.textContent = '#' + id + (id === start ? '  ▶ START' : '');
      const icons = [];
      if ((r.objects || []).some(o => o.pickup)) icons.push('🔑');
      if ((r.exits || []).some(e => e.hidden)) icons.push('🔒');
      if (hasDeath(r, id)) icons.push('💀');
      if ((r.objects || []).some(o => o.kind === 'terminal')) icons.push('🖥️');
      if ((r.effects || []).length) icons.push('🌧️');
      if (icons.length) { const ic = s('text', { x: NW - 6, y: ty + 15, class: 'ico', 'text-anchor': 'end' }, g); ic.textContent = icons.join(''); }
      // úchyt pro tažení nové cesty
      const plus = s('g', { class: 'plus', transform: `translate(${NW},${H / 2})`, style: 'cursor:crosshair' }, g);
      s('circle', { r: 9, fill: '#16304a', stroke: '#4aa8ff' }, plus);
      const pt = s('text', { x: 0, y: 4, 'text-anchor': 'middle', fill: '#8cc8ff', 'font-size': 13 }, plus); pt.textContent = '+';
      const tip = s('title', null, plus); tip.textContent = 'Táhni na jinou místnost = vytvořit cestu';
      plus.addEventListener('pointerdown', e => startLink(e, id));
      g.addEventListener('pointerdown', e => startNodeDrag(e, id, g));
      g.addEventListener('dblclick', () => ED.openRoom(id));
    }
    highlight();
    showInfo();
  }
  const trim = (t, n) => t.length > n ? t.slice(0, n - 1) + '…' : t;

  function anchor(id, other) {
    const p = pos(id), q = pos(other), H = nodeH();
    const cx = p.x + NW / 2, cy = p.y + H / 2, ox = q.x + NW / 2, oy = q.y + H / 2;
    const dx = ox - cx, dy = oy - cy;
    const sx = Math.abs(dx) > 0 ? (NW / 2) / Math.abs(dx) : Infinity, sy = Math.abs(dy) > 0 ? (H / 2) / Math.abs(dy) : Infinity;
    const t = Math.min(sx, sy);
    return [cx + dx * t, cy + dy * t];
  }
  function drawEdges() {
    gEdges.innerHTML = '';
    const list = edges();
    const seen = {};
    for (const e of list) {
      const key = e.from + '>' + e.to;
      seen[key] = (seen[key] || 0) + 1;
      if (seen[key] > 1 && e.kind === 'normal') continue;          // duplicitní cesty stejného druhu
      const [x1, y1] = anchor(e.from, e.to), [x2, y2] = anchor(e.to, e.from);
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      const len = Math.hypot(x2 - x1, y2 - y1) || 1;
      const off = 14;                                             // obě směry vedle sebe
      const cx = mx + (-(y2 - y1) / len) * off, cy = my + ((x2 - x1) / len) * off;
      const path = s('path', { d: `M${x1},${y1} Q${cx},${cy} ${x2},${y2}`, class: 'medge ' + e.kind, 'marker-end': `url(#arr-${e.kind})`, 'data-from': e.from, 'data-to': e.to }, gEdges);
      const t = s('title', null, path); t.textContent = '#' + e.from + ' → #' + e.to + ': ' + e.label;
    }
  }

  function highlight() {
    const nodes = gNodes.querySelectorAll('.mnode');
    const near = new Set([selected]);
    gEdges.querySelectorAll('.medge').forEach(p => {
      const on = selected && (p.dataset.from === selected || p.dataset.to === selected);
      p.classList.toggle('hl', !!on);
      p.classList.toggle('dim', !!selected && !on);
      if (on) { near.add(p.dataset.from); near.add(p.dataset.to); }
    });
    nodes.forEach(n => { n.classList.toggle('sel', n.dataset.id === selected); n.classList.toggle('dim', !!selected && !near.has(n.dataset.id)); });
  }

  function showInfo() {
    const box = $('mapInfo');
    const r = selected && D().rooms[selected];
    if (!r) { box.classList.remove('show'); return; }
    const h = UI.h;
    box.innerHTML = '';
    const ex = (r.exits || []).map(e => h('li', null, e.label + ' → ' + (e.to ? '#' + e.to + ' ' + ((D().rooms[e.to] || {}).name || '?') : (e.actions || []).some(a => a.do === 'death') ? '💀 smrt' : 'akce') + (e.hidden ? ' 🔒' : '')));
    box.append(
      r.image ? h('img', { src: BZ.paths.image(r.image) }) : null,
      h('div', null, h('b', null, '#' + selected + ' ' + (r.name || ''))),
      h('ul', null, ex.length ? ex : h('li', null, 'žádné cesty')),
      h('div', { class: 'add-row' },
        h('button', { class: 'primary small', onclick: () => ED.openRoom(selected) }, '✎ Upravit místnost'),
        h('button', { class: 'small', onclick: () => window.open('index.html?preview=1&room=' + encodeURIComponent(selected), 'beznadej-test') }, '▶ Vyzkoušet'),
        h('button', { class: 'icon', onclick: () => { selected = null; highlight(); showInfo(); } }, '✕')));
    box.classList.add('show');
  }

  /* ---------- myš ---------- */
  const toWorld = (cx, cy) => { const r = svg.getBoundingClientRect(); return [(cx - r.left - view.x) / view.k, (cy - r.top - view.y) / view.k]; };

  function startNodeDrag(e, id, g) {
    if (e.button !== 0 || e.target.closest('.plus')) return;
    e.stopPropagation();
    const p = pos(id), sx = e.clientX, sy = e.clientY, ox = p.x, oy = p.y;
    let moved = false;
    const move = ev => {
      const dx = (ev.clientX - sx) / view.k, dy = (ev.clientY - sy) / view.k;
      if (!moved && Math.hypot(dx, dy) < 3) return;
      moved = true;
      p.x = Math.round((ox + dx) / 10) * 10; p.y = Math.round((oy + dy) / 10) * 10;
      g.setAttribute('transform', `translate(${p.x},${p.y})`);
      drawEdges(); highlight();
    };
    const up = () => {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up);
      if (moved) ED.changed({ stage: false });
      else { selected = id; highlight(); showInfo(); }
    };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
  }

  function startLink(e, from) {
    e.stopPropagation(); e.preventDefault();
    const [x0, y0] = [pos(from).x + NW, pos(from).y + nodeH() / 2];
    tempLine = s('line', { x1: x0, y1: y0, x2: x0, y2: y0, stroke: '#4aa8ff', 'stroke-width': 2.5, 'stroke-dasharray': '6 4', 'marker-end': 'url(#arr-sel)' }, gView);
    const move = ev => { const [x, y] = toWorld(ev.clientX, ev.clientY); tempLine.setAttribute('x2', x); tempLine.setAttribute('y2', y); };
    const up = ev => {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up);
      tempLine.remove(); tempLine = null;
      const [x, y] = toWorld(ev.clientX, ev.clientY);
      const H = nodeH();
      const to = Object.keys(D().rooms).find(id => { const p = pos(id); return id !== from && x >= p.x && x <= p.x + NW && y >= p.y && y <= p.y + H; });
      if (!to) return;
      const r = D().rooms[from], t = D().rooms[to];
      r.exits = r.exits || [];
      if (r.exits.some(ex => String(ex.to) === to)) { ED.toast('Cesta #' + from + ' → #' + to + ' už existuje'); return; }
      let n = r.exits.length + 1; while (r.exits.some(ex => ex.id === 'e' + n)) n++;
      r.exits.push({ id: 'e' + n, label: ('JÍT: ' + (t.name || to)).toUpperCase(), to });
      ED.changed({ stage: false }); render();
      ED.toast('Vytvořena cesta #' + from + ' → #' + to + ' (text tlačítka uprav v místnosti)', 'ok');
    };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
  }

  mapEl.addEventListener('pointerdown', e => {
    if (e.target.closest('.mnode') || e.button !== 0) return;
    const sx = e.clientX, sy = e.clientY, ox = view.x, oy = view.y;
    let moved = false;
    mapEl.classList.add('panning');
    const move = ev => { moved = true; view.x = ox + ev.clientX - sx; view.y = oy + ev.clientY - sy; applyView(); };
    const up = () => {
      mapEl.classList.remove('panning');
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up);
      if (!moved) { selected = null; highlight(); showInfo(); }
    };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
  });
  mapEl.addEventListener('wheel', e => {
    e.preventDefault();
    const r = svg.getBoundingClientRect();
    const mx = e.clientX - r.left, my = e.clientY - r.top;
    const k = Math.max(0.12, Math.min(2.5, view.k * (e.deltaY < 0 ? 1.12 : 1 / 1.12)));
    view.x = mx - (mx - view.x) * k / view.k; view.y = my - (my - view.y) * k / view.k; view.k = k;
    applyView();
  }, { passive: false });

  function fit() {
    const ids = Object.keys(D().rooms); if (!ids.length) return;
    let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
    ids.forEach(id => { const p = pos(id); x1 = Math.min(x1, p.x); y1 = Math.min(y1, p.y); x2 = Math.max(x2, p.x + NW); y2 = Math.max(y2, p.y + nodeH()); });
    const r = svg.getBoundingClientRect(), pad = 40;
    view.k = Math.min((r.width - pad * 2) / (x2 - x1), (r.height - pad * 2) / (y2 - y1), 1.2);
    view.x = pad - x1 * view.k + ((r.width - pad * 2) - (x2 - x1) * view.k) / 2;
    view.y = pad - y1 * view.k;
    applyView();
  }
  function autoLayout() {
    UI.ctx.confirm('Automaticky rozmístit všechny místnosti podle propojení? Tvé ruční rozmístění se přepíše (jde vrátit přes Ctrl+Z).', () => {
      const rooms = D().rooms, start = String(D().meta.startRoom);
      const adj = {}; edges().forEach(e => (adj[e.from] = adj[e.from] || []).push(e.to));
      const depth = {}; const q = [start]; depth[start] = 0;
      while (q.length) { const id = q.shift(); (adj[id] || []).forEach(t => { if (depth[t] == null) { depth[t] = depth[id] + 1; q.push(t); } }); }
      const maxD = Math.max(0, ...Object.values(depth));
      Object.keys(rooms).forEach(id => { if (depth[id] == null) depth[id] = maxD + 1; });
      const cols = {};
      UI.sortIds(Object.keys(rooms)).forEach(id => (cols[depth[id]] = cols[depth[id]] || []).push(id));
      Object.entries(cols).forEach(([d, ids]) => ids.forEach((id, i) => { rooms[id].map = { x: d * 230, y: i * (nodeH() + 40) - (ids.length * (nodeH() + 40)) / 2 }; }));
      ED.changed({ stage: false }); render(); fit();
    });
  }
  $('mapFit').onclick = fit;
  $('mapLayout').onclick = autoLayout;
  $('mapThumbs').onchange = render;

  window.EDMap = { render: () => { render(); if (!localStorage.getItem('beznadej.editor.mapview')) fit(); } };
})();
