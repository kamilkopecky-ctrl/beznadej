/* ===== Editor – formulářové prvky (pole, výběry, podmínky, akce) ===== */
(function () {
  'use strict';
  const UI = {};
  // UI.ctx nastavuje editor.js: { data, assets, changed(opts), pickImage(cur, cb), playSound(file, type), curRoom() }
  UI.ctx = null;

  /* ---------- DOM pomocník ---------- */
  UI.h = function (tag, attrs, ...kids) {
    const el = document.createElement(tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k === 'html') el.innerHTML = v;
      else if (k in el && k !== 'list') { try { el[k] = v; } catch (e) { el.setAttribute(k, v); } }
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const k of kids.flat()) if (k != null && k !== false) el.append(k.nodeType ? k : document.createTextNode(k));
    return el;
  };
  const h = UI.h;

  const ch = (o) => UI.ctx.changed(o);
  function setVal(obj, key, v, keep) {
    if (!keep && (v === '' || v == null)) delete obj[key]; else obj[key] = v;
  }

  /* ---------- základní pole ---------- */
  UI.field = (label, control, hint) =>
    h('div', { class: 'field' }, h('label', null, label), control, hint ? h('div', { class: 'hint' }, hint) : null);

  UI.card = (title, desc, ...content) =>
    h('div', { class: 'card' }, h('h3', null, ...[].concat(title)), desc ? h('div', { class: 'desc' }, desc) : null, ...content);

  UI.text = function (obj, key, o = {}) {
    const el = h(o.area ? 'textarea' : 'input', {
      value: obj[key] == null ? '' : obj[key], placeholder: o.placeholder || '', rows: o.rows || 3,
      oninput: e => { setVal(obj, key, e.target.value, o.keep); if (o.onInput) o.onInput(e.target.value); ch(o.ch || {}); },
    });
    if (o.mono) el.style.fontFamily = 'Consolas, monospace';
    if (o.style) Object.assign(el.style, o.style);
    return el;
  };

  /** Formátovaný text – píše se jako v textovém editoru (tučně, podtržení, zvýraznění, nové řádky).
   *  Uvnitř se ukládá jako jednoduché HTML, ale autor ho nikdy nevidí. */
  UI.html = function (obj, key, o = {}) {
    const ed = h('div', { class: 'rich', contentEditable: 'true', spellcheck: true, html: obj[key] || '' });
    ed.style.minHeight = ((o.rows || 3) * 1.45) + 'em';
    if (o.placeholder) ed.dataset.ph = o.placeholder;
    const clean = html => html
      .replace(/<div><br><\/div>/g, '<br>').replace(/<div>/g, '<br>').replace(/<\/div>/g, '')
      .replace(/<span style="[^"]*">(.*?)<\/span>/g, '$1')
      .replace(/&nbsp;/g, ' ').replace(/^(<br>)+$/, '');
    const sync = () => { setVal(obj, key, clean(ed.innerHTML), o.keep); if (o.onInput) o.onInput(obj[key]); ch(o.ch || {}); };
    ed.addEventListener('input', sync);
    ed.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); document.execCommand('insertLineBreak'); } });
    ed.addEventListener('paste', e => { e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain')); });
    const cmd = c => e => { e.preventDefault(); ed.focus(); document.execCommand(c); sync(); };
    const hl = e => {
      e.preventDefault(); ed.focus();
      const sel = window.getSelection(); if (!sel.rangeCount) return;
      const r = sel.getRangeAt(0); if (!ed.contains(r.commonAncestorContainer)) return;
      const inHl = (r.commonAncestorContainer.nodeType === 1 ? r.commonAncestorContainer : r.commonAncestorContainer.parentElement).closest('.hl');
      if (inHl && ed.contains(inHl)) { inHl.replaceWith(...inHl.childNodes); }
      else { if (r.collapsed) return; const sp = document.createElement('span'); sp.className = 'hl'; sp.append(r.extractContents()); r.insertNode(sp); }
      sync();
    };
    const btn = (label, title, fn) => h('button', { type: 'button', class: 'small', title, onmousedown: fn }, label);
    const bar = h('div', { class: 'rich-bar' },
      btn(h('b', null, 'B'), 'Tučně (Ctrl+B)', cmd('bold')),
      btn(h('u', null, 'U'), 'Podtržení (Ctrl+U)', cmd('underline')),
      btn(h('span', { class: 'hl' }, 'zvýraznit'), 'Zvýraznit barvou (znovu = zrušit)', hl),
      btn('⌫ formát', 'Zrušit formátování označeného textu', cmd('removeFormat')));
    return h('div', { class: 'rich-wrap' }, bar, ed);
  };

  UI.num = function (obj, key, o = {}) {
    return h('input', {
      type: 'number', value: obj[key] == null ? '' : obj[key], step: o.step || 1, min: o.min, max: o.max,
      placeholder: o.placeholder || '', style: o.style,
      oninput: e => { const v = e.target.value === '' ? '' : Number(e.target.value); setVal(obj, key, v); if (o.onInput) o.onInput(v); ch(o.ch || {}); },
    });
  };

  UI.check = function (obj, key, label, o = {}) {
    return h('label', { class: 'chk', style: { color: 'var(--fg)' } },
      h('input', {
        type: 'checkbox', checked: !!obj[key],
        onchange: e => { if (e.target.checked) obj[key] = true; else delete obj[key]; if (o.onChange) o.onChange(e.target.checked); ch(o.ch || {}); },
      }), label);
  };

  UI.select = function (obj, key, options, o = {}) {
    const sel = h('select', {
      onchange: e => { setVal(obj, key, e.target.value, o.keep); if (o.onChange) o.onChange(e.target.value); ch(o.ch || {}); },
    });
    if (o.empty !== undefined) sel.append(h('option', { value: '' }, o.empty));
    const cur = obj[key] == null ? '' : String(obj[key]);
    let found = cur === '';
    for (const [v, l] of options) { sel.append(h('option', { value: v, selected: String(v) === cur }, l)); if (String(v) === cur) found = true; }
    if (!found) sel.append(h('option', { value: cur, selected: true }, cur + ' (neexistuje!)'));
    if (o.style) Object.assign(sel.style, o.style);
    return sel;
  };

  /* ---------- seznamy ---------- */
  UI.sortIds = ids => ids.sort((a, b) => (isNaN(a) || isNaN(b)) ? String(a).localeCompare(b) : a - b);
  UI.roomOptions = () => UI.sortIds(Object.keys(UI.ctx.data.rooms)).map(id => [id, id + ' · ' + (UI.ctx.data.rooms[id].name || '')]);
  UI.itemOptions = () => Object.entries(UI.ctx.data.items).map(([id, it]) => [id, (it.name || id) + ' (' + id + ')']);
  UI.objectOptions = roomId => {
    const r = UI.ctx.data.rooms[roomId];
    return r ? (r.objects || []).map(o => [o.id, o.id + (o.kind ? ' · ' + (BZ.KINDS[o.kind] || o.kind).split(' ')[0].toLowerCase() : '')]) : [];
  };
  UI.exitOptions = roomId => {
    const r = UI.ctx.data.rooms[roomId];
    return r ? (r.exits || []).map(e => [e.id, e.label + (e.hidden ? ' (skrytý)' : '')]) : [];
  };
  UI.allFlags = function () {
    const set = new Set();
    const walk = x => {
      if (Array.isArray(x)) return x.forEach(walk);
      if (x && typeof x === 'object') {
        if (x.flag && typeof x.flag === 'string') set.add(x.flag);
        if (x.notFlag) set.add(x.notFlag);
        Object.values(x).forEach(walk);
      }
    };
    walk(UI.ctx.data);
    return [...set].filter(f => !f.startsWith('_')).sort();
  };
  UI.flagInput = function (obj, key) {
    const id = 'fl' + Math.random().toString(36).slice(2);
    return h('span', { style: { flex: 1, minWidth: '140px' } },
      h('input', { value: obj[key] || '', placeholder: 'název příznaku, např. dvereOtevreny', list: id, oninput: e => { obj[key] = e.target.value.trim(); ch({}); } }),
      h('datalist', { id }, UI.allFlags().map(f => h('option', { value: f }))));
  };

  /* ---------- obrázky a zvuky ---------- */
  UI.imageField = function (obj, key, o = {}) {
    const box = h('div', { class: 'img-field' });
    const draw = () => {
      box.innerHTML = '';
      const v = obj[key];
      const open = () => UI.ctx.pickImage(v, f => { setVal(obj, key, f); if (o.onChange) o.onChange(f); ch(o.ch || {}); draw(); });
      box.append(...[
        v ? h('img', { class: 'preview', src: BZ.paths.image(v), onclick: open, title: 'Změnit obrázek' }) : h('div', { class: 'preview', onclick: open, style: { display: 'grid', placeItems: 'center', color: 'var(--muted)' } }, '—'),
        h('span', { class: 'fname' }, v || (o.emptyText || 'bez obrázku')),
        h('button', { type: 'button', class: 'small', onclick: open }, 'Vybrat…'),
        (v && o.allowEmpty !== false) ? h('button', { type: 'button', class: 'icon', title: 'Odebrat', onclick: () => { delete obj[key]; if (o.onChange) o.onChange(''); ch(o.ch || {}); draw(); } }, '✕') : null].filter(Boolean));
    };
    draw();
    return box;
  };

  UI.soundField = function (obj, key, o = {}) {
    const type = o.type || 'sound';
    const list = (UI.ctx.assets[type === 'music' ? 'music' : 'sounds'] || []).map(f => [f, f]);
    return h('div', { class: 'row', style: { flex: 1 } },
      UI.select(obj, key, list, { empty: o.empty || '— žádný —', onChange: o.onChange, ch: o.ch }),
      h('button', { type: 'button', class: 'small', title: 'Přehrát / zastavit', onclick: () => UI.ctx.playSound(obj[key], type) }, '▶'));
  };

  UI.effectSelect = function (obj, key, o = {}) {
    return UI.select(obj, key, Object.entries(BZEffects.TYPES).map(([k, v]) => [k, v.label]), Object.assign({ empty: '— bez efektu —' }, o));
  };

  /* ---------- PODMÍNKY ---------- */
  const COND = [
    ['visited', 'hráč už navštívil místnost', 'room'],
    ['notVisited', 'hráč ještě nenavštívil místnost', 'room'],
    ['has', 'hráč má u sebe předmět', 'item'],
    ['notHas', 'hráč nemá u sebe předmět', 'item'],
    ['found', 'hráč někdy našel předmět', 'item'],
    ['flag', 'příznak je zapnutý', 'flag'],
    ['notFlag', 'příznak je vypnutý', 'flag'],
    ['any', 'platí aspoň jedna z…', 'group'],
  ];
  UI.COND = COND;
  const condType = c => COND.find(x => x[0] in c) || COND[0];

  UI.describeCond = function (c) {
    const t = condType(c);
    if (t[0] === 'any') return '(' + (c.any || []).map(UI.describeCond).join(' nebo ') + ')';
    let v = c[t[0]];
    if (t[2] === 'room') { const r = UI.ctx.data.rooms[v]; v = r ? r.name || v : v; }
    if (t[2] === 'item') { const it = UI.ctx.data.items[v]; v = it ? it.name : v; }
    return t[1] + ' „' + v + '“';
  };

  /** Editor seznamu podmínek. owner[key] = pole podmínek. */
  UI.conditions = function (owner, key, o = {}) {
    const box = h('div');
    const draw = () => {
      box.innerHTML = '';
      const list = owner[key] || [];
      if (!list.length) box.append(h('div', { class: 'empty' }, o.emptyText || 'vždy (bez podmínky)'));
      list.forEach((c, i) => {
        const t = condType(c);
        const typeSel = h('select', {
          onchange: e => {
            const nt = COND.find(x => x[0] === e.target.value);
            list[i] = nt[2] === 'group' ? { any: [] } : { [nt[0]]: nt[2] === 'room' ? (UI.ctx.curRoom() || '') : '' };
            ch({}); draw();
          },
        }, COND.map(([k, l]) => h('option', { value: k, selected: k === t[0] }, l)));
        let valEl;
        if (t[2] === 'room') valEl = UI.select(c, t[0], UI.roomOptions(), { keep: true, style: { flex: 1 } });
        else if (t[2] === 'item') valEl = UI.select(c, t[0], UI.itemOptions(), { keep: true, empty: '— vyber —', style: { flex: 1 } });
        else if (t[2] === 'flag') valEl = UI.flagInput(c, t[0]);
        else valEl = h('div', { style: { flex: '1 1 100%', paddingLeft: '20px', borderLeft: '2px solid var(--line)' } }, UI.conditions(c, 'any', { emptyText: 'přidej možnosti' }));
        box.append(h('div', { class: 'cond' }, i > 0 ? h('span', { class: 'pill' }, 'a zároveň') : null, typeSel, valEl,
          h('button', { type: 'button', class: 'icon', title: 'Odebrat podmínku', onclick: () => { list.splice(i, 1); if (!list.length) delete owner[key]; ch({}); draw(); } }, '✕')));
      });
      box.append(h('div', { class: 'add-row' }, h('button', {
        type: 'button', class: 'small',
        onclick: () => { (owner[key] = owner[key] || []).push({ visited: UI.ctx.curRoom() || '' }); ch({}); draw(); },
      }, '＋ podmínka')));
    };
    draw();
    return box;
  };

  /* ---------- AKCE ---------- */
  // pole: [klíč, typ, popisek]
  const ACTIONS = {
    message: ['💬 Zobrazit zprávu', [['text', 'html', 'Text zprávy'], ['image', 'image', 'Obrázek ve zprávě'], ['imageWidth', 'number', 'Šířka obrázku (%)']]],
    sound: ['🔊 Přehrát zvuk', [['file', 'sound', 'Zvuk'], ['duck', 'bool', 'ztlumit hudbu (např. namluvený text)']]],
    music: ['🎵 Změnit hudbu', [['file', 'music', 'Hudba']]],
    giveItem: ['🎒 Dát hráči předmět', [['item', 'item', 'Předmět']]],
    removeItem: ['🗑️ Odebrat předmět z inventáře', [['item', 'item', 'Předmět']]],
    setFlag: ['🚩 Nastavit příznak', [['flag', 'flag', 'Příznak'], ['value', 'onoff', 'Hodnota']]],
    showExit: ['🚪 Zobrazit východ (odemknout cestu)', [['room', 'room', 'V místnosti'], ['exit', 'exit', 'Východ']]],
    hideExit: ['🚫 Skrýt východ', [['room', 'room', 'V místnosti'], ['exit', 'exit', 'Východ']]],
    showObject: ['👁️ Zobrazit objekt', [['room', 'room', 'V místnosti'], ['object', 'object', 'Objekt']]],
    hideObject: ['🙈 Skrýt objekt', [['room', 'room', 'V místnosti'], ['object', 'object', 'Objekt']]],
    setRoomImage: ['🖼️ Změnit obrázek místnosti', [['room', 'room', 'Místnost'], ['image', 'image', 'Nový obrázek']]],
    setDescription: ['📝 Změnit popis místnosti', [['room', 'room', 'Místnost'], ['text', 'html', 'Nový popis']]],
    setObjectImage: ['🎭 Změnit obrázek objektu', [['room', 'room', 'V místnosti'], ['object', 'object', 'Objekt'], ['image', 'image', 'Nový obrázek']]],
    setHint: ['💡 Změnit popisek objektu', [['room', 'room', 'V místnosti'], ['object', 'object', 'Objekt'], ['text', 'text', 'Nový popisek']]],
    setObjectText: ['🔤 Změnit text panelu', [['room', 'room', 'V místnosti'], ['object', 'object', 'Objekt'], ['text', 'html', 'Nový text']]],
    setHoverSound: ['🔉 Změnit zvuk při najetí', [['room', 'room', 'V místnosti'], ['object', 'object', 'Objekt'], ['file', 'sound', 'Zvuk']]],
    jolt: ['🫨 Škubnutí / výpad objektu', [['room', 'room', 'V místnosti'], ['object', 'object', 'Objekt']]],
    animate: ['↗️ Posunout objekt (animace)', [['room', 'room', 'V místnosti'], ['object', 'object', 'Objekt'], ['dx', 'number', 'Posun X (px)'], ['dy', 'number', 'Posun Y (px)'], ['duration', 'number', 'Trvání (ms)'], ['hideAfter', 'bool', 'pak zmizí']]],
    effect: ['✨ Krátký efekt (obrázek na chvíli)', [['image', 'image', 'Obrázek / GIF'], ['x', 'number', 'X'], ['y', 'number', 'Y'], ['w', 'number', 'Šířka'], ['duration', 'number', 'Trvání (ms)']]],
    setEffect: ['🌧️ Změnit počasí / efekt místnosti', [['room', 'room', 'Místnost'], ['effect', 'fx', 'Efekt'], ['intensity', 'number', 'Síla (0.2–3)']]],
    flash: ['⚡ Záblesk obrazovky', [['strength', 'number', 'Síla (0.1–1)']]],
    goto: ['➡️ Přejít do místnosti', [['room', 'roomReq', 'Cíl']]],
    death: ['💀 Smrt hráče (konec hry)', [['text', 'html', 'Text o smrti']]],
    restart: ['🔄 Začít hru od začátku', []],
    ending: ['🏁 Konec příběhu (závěr hry)', [['ending', 'ending', 'Který konec']]],
    puzzle: ['🧩 Hádanka – spojit dráty', [['title', 'text', 'Nadpis'], ['text', 'html', 'Zadání / nápověda (štítek)'], ['wires', 'text', 'Dráty: barva:značka, … (např. červená:⚡, modrá:⇄)'], ['solvedText', 'text', 'Text po vyřešení'], ['onSolve', 'actions', 'Co se stane po vyřešení']]],
  };
  UI.ACTIONS = ACTIONS;

  UI.describeAction = function (a) {
    const d = ACTIONS[a.do];
    return d ? d[0] : a.do;
  };

  /** Editor seznamu akcí. o.ctxRoom() = místnost, ve které se akce odehrávají. */
  UI.actions = function (owner, key, o = {}) {
    const box = h('div');
    const ctxRoom = () => (o.ctxRoom && o.ctxRoom()) || UI.ctx.curRoom();
    const draw = () => {
      box.innerHTML = '';
      const list = owner[key] = owner[key] || [];
      if (!list.length) box.append(h('div', { class: 'empty' }, 'zatím nic'));
      list.forEach((a, i) => box.append(actionRow(list, i, ctxRoom, draw)));
      const sel = h('select', {
        style: { width: 'auto' },
        onchange: e => {
          if (!e.target.value) return;
          const a = { do: e.target.value };
          if (a.do === 'setFlag') a.value = true;
          list.push(a); ch({}); draw();
        },
      }, h('option', { value: '' }, '＋ přidat akci…'), Object.entries(ACTIONS).map(([k, v]) => h('option', { value: k }, v[0])));
      box.append(h('div', { class: 'add-row' }, sel));
    };
    draw();
    return box;
  };

  function actionRow(list, i, ctxRoom, redraw) {
    const a = list[i];
    const def = ACTIONS[a.do] || ['? ' + a.do, []];
    const fields = h('div', { class: 'act-fields' });
    const room = () => (a.room != null && a.room !== '') ? String(a.room) : ctxRoom();
    for (const [k, type, label] of def[1]) {
      let ctl;
      switch (type) {
        case 'text': ctl = UI.text(a, k); break;
        case 'html': ctl = UI.html(a, k); break;
        case 'number': ctl = UI.num(a, k, { step: k === 'intensity' || k === 'strength' ? 0.1 : 1, style: { width: '100%' } }); break;
        case 'bool': ctl = UI.check(a, k, label); break;
        case 'onoff': ctl = UI.select(a, k, [['true', 'zapnout'], ['false', 'vypnout']], { keep: true }); ctl.value = a[k] === false ? 'false' : 'true'; ctl.onchange = e => { a[k] = e.target.value === 'true'; ch({}); }; break;
        case 'image': ctl = UI.imageField(a, k); break;
        case 'sound': ctl = UI.soundField(a, k); break;
        case 'music': ctl = UI.soundField(a, k, { type: 'music' }); break;
        case 'item': ctl = UI.select(a, k, UI.itemOptions(), { empty: '— vyber —' }); break;
        case 'ending': ctl = UI.select(a, k, Object.entries(UI.ctx.data.endings || {}).map(([id, e]) => [id, (e.title || id) + ' (' + id + ')']), { empty: '— vyber —' }); break;
        case 'flag': ctl = UI.flagInput(a, k); break;
        case 'actions': ctl = h('div', { class: 'nested-actions' }, UI.actions(a, k, { ctxRoom })); break;
        case 'fx': ctl = UI.effectSelect(a, k); break;
        case 'room': ctl = UI.select(a, k, UI.roomOptions(), { empty: '(tato místnost' + (ctxRoom() ? ' – ' + ctxRoom() : '') + ')', onChange: () => redraw() }); break;
        case 'roomReq': ctl = UI.select(a, k, UI.roomOptions(), { empty: '— vyber —' }); break;
        case 'object': {
          const opts = UI.objectOptions(room());
          ctl = opts.length ? UI.select(a, k, opts, { empty: '— vyber —' }) : UI.text(a, k, { placeholder: 'id objektu' });
          break;
        }
        case 'exit': {
          const opts = UI.exitOptions(room());
          ctl = opts.length ? UI.select(a, k, opts, { empty: '— vyber —' }) : UI.text(a, k, { placeholder: 'id východu' });
          break;
        }
      }
      const wide = type === 'html' || type === 'image' || type === 'text' || type === 'actions';
      fields.append(h('div', { class: 'af' + (wide ? ' wide' : '') }, type === 'bool' ? null : h('span', null, label), ctl));
    }
    if (!def[1].length) fields.append(h('div', { class: 'empty' }, 'bez nastavení'));
    const move = d => { const j = i + d; if (j < 0 || j >= list.length) return; [list[i], list[j]] = [list[j], list[i]]; ch({}); redraw(); };
    return h('div', { class: 'act' },
      h('div', { class: 'act-type' }, h('b', null, (i + 1) + '. ' + def[0])),
      fields,
      h('div', { class: 'tools' },
        h('button', { type: 'button', class: 'icon', title: 'Posunout nahoru', onclick: () => move(-1) }, '▲'),
        h('button', { type: 'button', class: 'icon', title: 'Posunout dolů', onclick: () => move(1) }, '▼'),
        h('button', { type: 'button', class: 'icon', title: 'Smazat akci', onclick: () => { list.splice(i, 1); ch({}); redraw(); } }, '✕')));
  }

  /* ---------- PRAVIDLA (varianty: kde + podmínky + akce) ---------- */
  UI.rules = function (owner, key, o = {}) {
    const box = h('div');
    const draw = () => {
      box.innerHTML = '';
      const list = owner[key] || [];
      if (o.help) box.append(h('div', { class: 'desc', style: { color: 'var(--muted)', fontSize: '12px', marginBottom: '8px' } }, o.help));
      if (!list.length) box.append(h('div', { class: 'empty' }, o.emptyText || 'Nic se nestane.'));
      list.forEach((r, i) => {
        const move = d => { const j = i + d; if (j < 0 || j >= list.length) return; [list[i], list[j]] = [list[j], list[i]]; ch({}); draw(); };
        const head = h('div', { class: 'rule-head' },
          h('span', { class: 'n' }, list.length > 1 ? 'Varianta ' + (i + 1) : 'Co se stane'),
          o.withRoom ? h('span', { class: 'row' }, h('span', { style: { color: 'var(--muted)' } }, 'kde:'),
            UI.select(r, 'room', UI.roomOptions(), { empty: '🌍 kdekoli', style: { width: '230px' }, onChange: () => draw() })) : null,
          h('span', { class: 'spacer', style: { flex: 1 } }),
          list.length > 1 ? h('button', { type: 'button', class: 'icon', title: 'Výš (dřív se vyhodnotí)', onclick: () => move(-1) }, '▲') : null,
          list.length > 1 ? h('button', { type: 'button', class: 'icon', title: 'Níž', onclick: () => move(1) }, '▼') : null,
          h('button', { type: 'button', class: 'icon', title: 'Smazat variantu', onclick: () => UI.ctx.confirm('Smazat tuto variantu?', () => { list.splice(i, 1); if (!list.length) delete owner[key]; ch({}); draw(); }) }, '🗑'));
        const ctxRoom = () => (r.room != null && r.room !== '') ? String(r.room) : (o.ctxRoom ? o.ctxRoom() : UI.ctx.curRoom());
        box.append(h('div', { class: 'rule' }, head,
          h('div', { class: 'rule-sec' }, 'Podmínky'), UI.conditions(r, 'when'),
          h('div', { class: 'rule-sec' }, 'Akce'), UI.actions(r, 'actions', { ctxRoom })));
      });
      box.append(h('button', {
        type: 'button', class: 'small',
        onclick: () => { const r = { actions: [] }; if (o.withRoom && o.defaultRoom) r.room = o.defaultRoom(); (owner[key] = owner[key] || []).push(r); ch({}); draw(); },
      }, list.length ? '＋ další varianta' : (o.addLabel || '＋ nastavit')));
    };
    draw();
    return box;
  };

  window.UI = UI;
})();
