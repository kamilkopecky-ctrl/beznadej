/* ===== Beznaděj – editor =====
 * Data se upravují v paměti a ukládají do data/game.js přes File System Access API
 * (Chrome / Edge). Stačí jednou vybrat složku projektu „new“ – pak Ctrl+S ukládá rovnou.
 */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const h = UI.h;
  const DRAFT_KEY = 'beznadej.editor.draft.v1';

  const ED = window.ED = {
    data: JSON.parse(JSON.stringify(window.GAME_DATA)),
    assets: window.GAME_ASSETS || { images: [], sounds: [], music: [] },
    tab: 'rooms', room: null, obj: null, item: null, page: 0,
    dir: null, dirty: false,
  };
  let base = BZ.base(ED.data);
  const fileSnapshot = JSON.stringify(ED.data);
  ED.room = localStorage.getItem('beznadej.editor.room') || String(ED.data.meta.startRoom);
  if (!ED.data.rooms[ED.room]) ED.room = Object.keys(ED.data.rooms)[0];

  /* ================= pomocné ================= */
  let toastT;
  function toast(msg, kind) {
    const t = $('toast'); t.textContent = msg; t.className = 'toast show ' + (kind || '');
    clearTimeout(toastT); toastT = setTimeout(() => t.className = 'toast', kind === 'err' ? 5000 : 2200);
  }
  ED.toast = toast;
  function confirmDlg(text, yes, yesLabel) {
    $('confirmText').innerHTML = text;
    $('confirmYes').textContent = yesLabel || 'Ano';
    const d = $('confirmDlg');
    $('confirmYes').onclick = () => { d.close(); yes(); };
    $('confirmNo').onclick = () => d.close();
    d.showModal();
  }
  const room = () => ED.data.rooms[ED.room];
  const sel = () => ED.obj && room() && (room().objects || []).find(o => o.id === ED.obj);
  function uniqueId(prefix, taken) {
    prefix = (prefix || 'obj').replace(/\.[a-z0-9]+$/i, '').replace(/[^a-zA-Z0-9_]/g, '_').replace(/^item_/, '') || 'obj';
    if (!taken.includes(prefix)) return prefix;
    let i = 2; while (taken.includes(prefix + i)) i++;
    return prefix + i;
  }
  function imgSize(file) {
    return new Promise(res => { const i = new Image(); i.onload = () => res({ w: i.naturalWidth, h: i.naturalHeight }); i.onerror = () => res(null); i.src = BZ.paths.image(file); });
  }
  let audio = null;
  function playSound(file, type) {
    if (audio) { audio.pause(); const same = audio._f === file; audio = null; if (same) return; }
    if (!file) return;
    audio = new Audio(type === 'music' ? BZ.paths.music(file) : BZ.paths.sound(file));
    audio._f = file; audio.volume = .6; audio.play().catch(() => toast('Soubor nelze přehrát', 'err'));
  }

  UI.ctx = {
    get data() { return ED.data; },
    get assets() { return ED.assets; },
    changed: o => changed(o),
    pickImage: (cur, cb) => openPicker(cur, cb),
    playSound,
    curRoom: () => ED.room,
    confirm: confirmDlg,
  };

  /* ================= změny, zpět/znovu, koncept ================= */
  const undoStack = [], redoStack = [];
  let lastSnap = JSON.stringify(ED.data), snapT, draftT, lightT;
  function changed(o = {}) {
    ED.dirty = true; updateStatus();
    clearTimeout(snapT); snapT = setTimeout(commitSnap, 500);
    clearTimeout(draftT); draftT = setTimeout(saveDraft, 800);
    if (ED.tab === 'rooms' && o.stage !== false) renderStage();
    if (ED.tab === 'diary' && o.preview !== false) renderDiaryPreview();
    clearTimeout(lightT); lightT = setTimeout(() => {
      if (ED.tab === 'rooms') renderRoomList();
      if (ED.tab === 'items') renderItemList();
      if (ED.tab === 'diary') renderPageList();
      updateIssueCount();
    }, 300);
  }
  ED.changed = changed;
  function commitSnap() {
    const s = JSON.stringify(ED.data);
    if (s === lastSnap) return;
    undoStack.push(lastSnap); if (undoStack.length > 150) undoStack.shift();
    redoStack.length = 0; lastSnap = s; updateUndoBtns();
  }
  function undo() {
    clearTimeout(snapT); commitSnap();
    if (!undoStack.length) return toast('Není co vracet');
    redoStack.push(lastSnap); lastSnap = undoStack.pop();
    ED.data = JSON.parse(lastSnap); afterDataSwap(); toast('↶ Vráceno');
  }
  function redo() {
    if (!redoStack.length) return;
    undoStack.push(lastSnap); lastSnap = redoStack.pop();
    ED.data = JSON.parse(lastSnap); afterDataSwap(); toast('↷ Znovu');
  }
  function afterDataSwap() {
    ED.dirty = true; base = BZ.base(ED.data);
    if (!ED.data.rooms[ED.room]) ED.room = Object.keys(ED.data.rooms)[0];
    if (!sel()) ED.obj = null;
    updateStatus(); updateUndoBtns(); saveDraft(); renderTab();
  }
  function updateUndoBtns() { $('undoBtn').disabled = !undoStack.length; $('redoBtn').disabled = !redoStack.length; }
  function saveDraft() {
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ time: Date.now(), base: fileSnapshot.length + ':' + hash(fileSnapshot), json: JSON.stringify(ED.data) })); } catch (e) { }
  }
  function clearDraft() { localStorage.removeItem(DRAFT_KEY); }
  function hash(s) { let x = 0; for (let i = 0; i < s.length; i++) x = (x * 31 + s.charCodeAt(i)) | 0; return x; }
  function updateStatus() {
    const st = $('status');
    if (ED.dirty) { st.textContent = '● neuložené změny'; st.className = 'status dirty'; }
    else { st.textContent = ED.savedAt ? '✓ uloženo ' + ED.savedAt : (ED.dir ? 'složka: ' + ED.dir.name : ''); st.className = 'status ok'; }
    $('folderBtn').textContent = ED.dir ? '📁 ' + ED.dir.name : '📁 Vybrat složku projektu';
  }

  /* ================= ukládání (File System Access API) ================= */
  const idb = {
    db: () => new Promise((res, rej) => { const r = indexedDB.open('beznadej-editor', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }),
    async get(k) { const db = await this.db(); return new Promise(res => { const r = db.transaction('kv').objectStore('kv').get(k); r.onsuccess = () => res(r.result); r.onerror = () => res(null); }); },
    async set(k, v) { const db = await this.db(); return new Promise(res => { const t = db.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = () => res(); }); },
  };
  async function hasPerm(dir, ask) {
    const o = { mode: 'readwrite' };
    if ((await dir.queryPermission(o)) === 'granted') return true;
    return ask ? (await dir.requestPermission(o)) === 'granted' : false;
  }
  async function findProjectDir(dir) {
    try { await (await dir.getDirectoryHandle('data')).getFileHandle('game.js'); return dir; } catch (e) { }
    try { const n = await dir.getDirectoryHandle('new'); await (await n.getDirectoryHandle('data')).getFileHandle('game.js'); return n; } catch (e) { }
    return null;
  }
  async function chooseFolder() {
    if (!window.showDirectoryPicker) {
      toast('Tento prohlížeč neumí ukládat do složky – použij Chrome nebo Edge. Uložím jako stažený soubor.', 'err');
      return false;
    }
    try {
      const picked = await window.showDirectoryPicker({ id: 'beznadej', mode: 'readwrite' });
      const dir = await findProjectDir(picked);
      if (!dir) { toast('Ve složce není data/game.js – vyber složku „new“ s hrou.', 'err'); return false; }
      ED.dir = dir; await idb.set('dir', dir);
      await scanAssets();
      updateStatus(); toast('Složka projektu připojena: ' + dir.name, 'ok');
      return true;
    } catch (e) { if (e.name !== 'AbortError') toast('Složku se nepodařilo otevřít: ' + e.message, 'err'); return false; }
  }
  ED.chooseFolder = () => chooseFolder();
  ED.hasPerm = (d, ask) => hasPerm(d, ask);
  async function writeFile(dir, name, text) {
    const fh = await dir.getFileHandle(name, { create: true });
    const w = await fh.createWritable(); await w.write(text); await w.close();
  }
  async function scanAssets() {
    if (!ED.dir) return;
    try {
      const a = await ED.dir.getDirectoryHandle('assets');
      const list = async n => { const out = []; try { for await (const [name, hnd] of (await a.getDirectoryHandle(n)).entries()) if (hnd.kind === 'file' && !name.startsWith('.')) out.push(name); } catch (e) { } return out.sort(); };
      ED.assets = { images: await list('images'), sounds: await list('sounds'), music: await list('music') };
    } catch (e) { }
  }
  const dataText = () => 'window.GAME_DATA = ' + JSON.stringify(ED.data, null, 2) + ';\n';
  async function save() {
    clearTimeout(snapT); commitSnap();
    if (!ED.dir && !(await chooseFolder())) { if (!window.showDirectoryPicker) download(); return; }
    try {
      if (!(await hasPerm(ED.dir, true))) { toast('Bez povolení zápisu nelze uložit.', 'err'); return; }
      const dataDir = await ED.dir.getDirectoryHandle('data');
      // záloha předchozí verze
      try {
        const old = await (await (await dataDir.getFileHandle('game.js')).getFile()).text();
        const bdir = await dataDir.getDirectoryHandle('zalohy', { create: true });
        const d = new Date(), p = n => String(n).padStart(2, '0');
        await writeFile(bdir, `game-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}.js`, old);
        const names = []; for await (const [n] of bdir.entries()) if (n.startsWith('game-')) names.push(n);
        names.sort(); while (names.length > 40) await bdir.removeEntry(names.shift());
      } catch (e) { console.warn('Záloha se nepodařila', e); }
      await writeFile(dataDir, 'game.js', dataText());
      await scanAssets();
      await writeFile(dataDir, 'assets.js', 'window.GAME_ASSETS = ' + JSON.stringify(ED.assets, null, 1) + ';\n');
      ED.dirty = false; clearDraft();
      ED.savedAt = new Date().toLocaleTimeString('cs-CZ', { hour: '2-digit', minute: '2-digit' });
      updateStatus(); toast('💾 Uloženo do data/game.js', 'ok');
    } catch (e) { toast('Uložení selhalo: ' + e.message, 'err'); console.error(e); }
  }
  function download() {
    const a = h('a', { href: URL.createObjectURL(new Blob([dataText()], { type: 'text/javascript' })), download: 'game.js' });
    a.click(); toast('Staženo game.js – nahraď jím soubor new/data/game.js');
  }
  async function copyIntoAssets(file) {
    if (!ED.dir) { if (!(await chooseFolder())) return null; }
    if (!(await hasPerm(ED.dir, true))) return null;
    const imgs = await (await ED.dir.getDirectoryHandle('assets')).getDirectoryHandle('images');
    let name = file.name.replace(/\s+/g, '_');
    if (ED.assets.images.includes(name)) {
      const ok = confirm('Obrázek „' + name + '“ už existuje. Přepsat? (Zrušit = uložit pod novým jménem)');
      if (!ok) { const m = name.match(/^(.*?)(\.[^.]+)?$/); let i = 2; while (ED.assets.images.includes(m[1] + '_' + i + (m[2] || ''))) i++; name = m[1] + '_' + i + (m[2] || ''); }
    }
    const fh = await imgs.getFileHandle(name, { create: true });
    const w = await fh.createWritable(); await w.write(file); await w.close();
    if (!ED.assets.images.includes(name)) { ED.assets.images.push(name); ED.assets.images.sort(); }
    ED.dirty = true; updateStatus();
    return name;
  }

  /* ================= výběr obrázku ================= */
  let pickerCb = null, pickerCur = null;
  function openPicker(cur, cb) {
    pickerCb = cb; pickerCur = cur;
    $('pickerSearch').value = '';
    renderPicker();
    $('picker').showModal();
    $('pickerSearch').focus();
  }
  function renderPicker() {
    const q = $('pickerSearch').value.toLowerCase();
    const g = $('pickerGrid'); g.innerHTML = '';
    const imgs = ED.assets.images.filter(f => /\.(png|jpe?g|gif|webp|svg)$/i.test(f) && f.toLowerCase().includes(q));
    const groups = [
      ['Scény', f => /^\d+[a-z]*\.(jpe?g|png)$/i.test(f) || /^\d+(locked|unlocked|letadlo)/.test(f) || f === 'working.png' || f === 'dead1.png'],
      ['Ikony do inventáře', f => /^item_/.test(f)],
      ['Animace (GIF)', f => /\.gif$/i.test(f)],
      ['Deník', f => /^diary/.test(f)],
      ['Ostatní', () => true],
    ];
    const used = new Set();
    for (const [title, test] of groups) {
      const list = imgs.filter(f => !used.has(f) && test(f));
      if (!list.length) continue;
      list.forEach(f => used.add(f));
      g.append(h('h4', null, title + ' (' + list.length + ')'));
      list.forEach(f => g.append(h('div', {
        class: 'pi' + (f === pickerCur ? ' cur' : ''), title: f,
        onclick: () => { $('picker').close(); pickerCb && pickerCb(f); },
      }, h('img', { src: BZ.paths.image(f), loading: 'lazy' }), h('span', null, f))));
    }
    if (!imgs.length) g.append(h('div', { class: 'empty' }, 'Nic nenalezeno.'));
  }
  $('pickerSearch').oninput = renderPicker;
  $('pickerClose').onclick = () => $('picker').close();
  $('pickerUpload').onclick = async () => {
    try {
      const hs = await window.showOpenFilePicker({ multiple: true, types: [{ description: 'Obrázky', accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp'] } }] });
      let last = null;
      for (const fh of hs) last = await copyIntoAssets(await fh.getFile()) || last;
      if (last) { pickerCur = last; $('pickerSearch').value = last; renderPicker(); toast('Nahráno do assets/images', 'ok'); }
    } catch (e) { if (e.name !== 'AbortError') toast(e.message, 'err'); }
  };

  /* ================= záložky ================= */
  $('tabs').addEventListener('click', e => {
    const b = e.target.closest('button[data-tab]'); if (!b) return;
    showTab(b.dataset.tab);
  });
  function showTab(t) {
    ED.tab = t;
    document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('active', b.dataset.tab === t));
    document.querySelectorAll('.view').forEach(v => v.hidden = v.id !== 'view-' + t);
    renderTab();
  }
  ED.showTab = showTab;
  function renderTab() {
    if (ED.tab === 'rooms') renderRoomsTab();
    else if (ED.tab === 'map') window.EDMap && EDMap.render();
    else if (ED.tab === 'items') renderItemsTab();
    else if (ED.tab === 'diary') renderDiaryTab();
    else if (ED.tab === 'check') renderCheck();
    else if (ED.tab === 'settings') renderSettings();
    updateIssueCount();
  }
  /** panel s hlasem u popisu – překreslí se, když se změní text popisu */
  function voicePanel(id) {
    const p = EDVoice.panel(id);
    let t;
    p._watch = () => { clearTimeout(t); t = setTimeout(() => p.isConnected && p._redraw(), 400); };
    setTimeout(() => { const fld = p.closest('.card'); if (fld) { fld.addEventListener('input', p._watch); fld.addEventListener('focusout', p._watch); } });
    return p;
  }

  ED.openRoom = function (id, objId) {
    ED.room = String(id); ED.obj = objId || null;
    localStorage.setItem('beznadej.editor.room', ED.room);
    showTab('rooms');
  };

  /* ================= MÍSTNOSTI ================= */
  function roomTags(r) {
    const t = [];
    if ((r.objects || []).some(o => o.pickup)) t.push('🔑');
    if ((r.objects || []).some(o => o.kind === 'terminal')) t.push('🖥️');
    if ((r.exits || []).some(e => e.hidden)) t.push('🔒');
    if ((r.exits || []).some(e => (e.actions || []).some(a => a.do === 'death'))) t.push('💀');
    if ((r.effects || []).length) t.push('🌧️');
    return t.join(' ');
  }
  function renderRoomList() {
    const q = $('roomSearch').value.toLowerCase().trim();
    const ul = $('roomList'); ul.innerHTML = '';
    UI.sortIds(Object.keys(ED.data.rooms)).forEach(id => {
      const r = ED.data.rooms[id];
      if (q && !(id + ' ' + (r.name || '') + ' ' + (r.description || '')).toLowerCase().includes(q)) return;
      const li = h('li', { class: id === ED.room ? 'active' : '', onclick: () => { ED.room = id; ED.obj = null; localStorage.setItem('beznadej.editor.room', id); renderRoomsTab(); } },
        r.image ? h('img', { class: 'thumb', src: BZ.paths.image(r.image), loading: 'lazy' }) : h('div', { class: 'thumb' }),
        h('div', { class: 'meta' },
          h('div', { class: 'name' }, r.name || '(bez názvu)'),
          h('div', { class: 'sub' }, '#' + id + (String(ED.data.meta.startRoom) === id ? ' · ▶ start' : '') + ' ' + roomTags(r))));
      ul.append(li);
    });
    const act = ul.querySelector('.active'); if (act && !ul._scrolled) { act.scrollIntoView({ block: 'nearest' }); }
  }
  $('roomSearch').oninput = renderRoomList;

  function renderRoomsTab() {
    renderRoomList();
    const r = room();
    if (!r) { $('roomCenter').style.visibility = 'hidden'; return; }
    $('roomCenter').style.visibility = '';
    $('roomIdLabel').textContent = '#' + ED.room;
    $('roomName').value = r.name || '';
    renderStage();
    renderRoomForm();
    renderInspector();
  }
  $('roomName').oninput = e => { room().name = e.target.value; changed({ stage: false }); };

  /* ---------- scéna ---------- */
  const stage = $('stage');
  const fx = new BZEffects($('stageFx'));
  function renderStage() {
    const r = room(); if (!r) return;
    const bg = $('stageBg');
    const src = r.image ? BZ.paths.image(r.image) : '';
    if (bg.getAttribute('src') !== src) { if (src) bg.src = src; else bg.removeAttribute('src'); }
    fx.set(r.effects || []);
    stage.querySelectorAll('.eobj').forEach(e => e.remove());
    const showHidden = $('showHidden').checked;
    (r.objects || []).forEach((o, i) => {
      if (o.hidden && !showHidden) return;
      const kind = o.kind || 'decor';
      const el = h('div', { class: 'obj eobj kind-' + kind + (kind === 'hotspot' ? ' hotspot' : '') + (o.hidden ? ' hidden-obj' : '') + (o.id === ED.obj ? ' sel' : '') + (o.className ? ' ' + o.className : '') });
      el.dataset.id = o.id;
      if (kind === 'item' || kind === 'decor') {
        el.append(o.image ? h('img', { src: BZ.paths.image(o.image), draggable: false }) : h('div', { style: { padding: '6px', background: '#433', color: '#fcc', fontSize: '12px' } }, 'bez obrázku'));
        BZ.decorate(el, o);
        el.querySelectorAll('img.head').forEach(im => { im.src = BZ.paths.image(o.image); });
      }
      else if (kind === 'text') el.innerHTML = o.text || '';
      else if (kind === 'light') BZ.buildLight(el, o);
      else if (kind === 'terminal') {
        const t = o.terminal || {};
        el.innerHTML = '<div class="term-log"><div class="ai"></div></div><div class="term-form"><input placeholder=""><button type="button">Odeslat</button></div>';
        el.querySelector('.ai').textContent = t.greeting || '';
        el.querySelector('input').placeholder = t.placeholder || '';
      }
      BZ.place(el, o, base);
      el.style.zIndex = 10 + i + (o.z ? Number(o.z) * 100 : 0);
      el.append(h('span', { class: 'tag' }, o.id + (o.pickup ? ' 🔑' : '')), h('span', { class: 'handle', title: 'Táhni pro změnu velikosti' }));
      el.addEventListener('pointerdown', e => startDrag(e, o, el));
      stage.append(el);
    });
  }
  $('showHidden').onchange = renderStage;

  function selectObj(id) {
    ED.obj = id;
    stage.querySelectorAll('.eobj').forEach(e => e.classList.toggle('sel', e.dataset.id === id));
    renderInspector();
  }

  function startDrag(e, o, el) {
    if (e.button !== 0) return;
    e.preventDefault(); e.stopPropagation();
    if (ED.obj !== o.id) selectObj(o.id);
    const rect = stage.getBoundingClientRect();
    const k = base.w / rect.width;
    const resize = e.target.classList.contains('handle');
    const s = { x: e.clientX, y: e.clientY, ox: o.x, oy: o.y, ow: o.w, oh: o.h };
    let moved = false;
    el.setPointerCapture(e.pointerId);
    const move = ev => {
      let dx = (ev.clientX - s.x) * k, dy = (ev.clientY - s.y) * k;
      if (!moved && Math.abs(dx) + Math.abs(dy) < 2) return;
      moved = true;
      if (resize) {
        o.w = Math.max(4, Math.round(s.ow + dx));
        if (s.oh) {
          if (o.kind === 'hotspot' && !ev.shiftKey) o.h = o.w;           // kruh zůstává kruhem
          else o.h = Math.max(4, Math.round(s.oh + dy));
        }
      } else {
        if (ev.shiftKey) { if (Math.abs(dx) > Math.abs(dy)) dy = 0; else dx = 0; }
        o.x = Math.round(s.ox + dx); o.y = Math.round(s.oy + dy);
      }
      BZ.place(el, o, base);
      updateInspectorNums();
    };
    const up = () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      if (moved) changed({ stage: false });
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
  }

  stage.addEventListener('pointerdown', e => { if (e.target === stage || e.target.id === 'stageBg' || e.target.id === 'stageFx') selectObj(null); });
  stage.addEventListener('mousemove', e => {
    const r = stage.getBoundingClientRect(), k = base.w / r.width;
    $('coords').textContent = 'x ' + Math.round((e.clientX - r.left) * k) + ', y ' + Math.round((e.clientY - r.top) * k);
  });
  stage.addEventListener('mouseleave', () => $('coords').textContent = 'x –, y –');

  // přetažení obrázku z počítače do scény
  stage.addEventListener('dragover', e => { if ([...e.dataTransfer.items].some(i => i.kind === 'file')) { e.preventDefault(); stage.classList.add('dragover'); } });
  stage.addEventListener('dragleave', () => stage.classList.remove('dragover'));
  stage.addEventListener('drop', async e => {
    e.preventDefault(); stage.classList.remove('dragover');
    const files = [...e.dataTransfer.files].filter(f => f.type.startsWith('image/'));
    if (!files.length) return;
    const r = stage.getBoundingClientRect(), k = base.w / r.width;
    let x = Math.round((e.clientX - r.left) * k), y = Math.round((e.clientY - r.top) * k);
    for (const f of files) {
      const name = await copyIntoAssets(f);
      if (!name) return;
      await addObject('decor', { image: name, cx: x, cy: y });
      x += 30; y += 30;
    }
    toast('Obrázek vložen do scény', 'ok');
  });

  document.querySelectorAll('[data-add]').forEach(b => b.onclick = () => {
    const kind = b.dataset.add;
    if (kind === 'item' || kind === 'decor') openPicker(null, f => addObject(kind, { image: f }));
    else addObject(kind, {});
  });

  async function addObject(kind, o) {
    const r = room();
    r.objects = r.objects || [];
    const taken = r.objects.map(x => x.id);
    const ob = { id: uniqueId(o.image || ({ hotspot: 'oblast', text: 'text', terminal: 'terminal' }[kind] || kind), taken), kind };
    if (o.image) {
      ob.image = o.image;
      const sz = await imgSize(o.image);
      ob.w = sz ? Math.min(sz.w, Math.round(base.w * .6)) : 150;
      const hgt = sz ? ob.w * sz.h / sz.w : ob.w;
      ob.x = Math.round((o.cx != null ? o.cx : base.w / 2) - ob.w / 2);
      ob.y = Math.round((o.cy != null ? o.cy : base.h / 2) - hgt / 2);
    } else if (kind === 'hotspot') Object.assign(ob, { x: 628, y: 308, w: 200, h: 200, hint: 'Popisek, který se ukáže po najetí myší.' });
    else if (kind === 'text') Object.assign(ob, { x: 478, y: 330, w: 500, text: 'Nový text' });
    else if (kind === 'light') Object.assign(ob, { x: 628, y: 250, w: 200, h: 160, light: { color: '#ffb347', top: [30, 70], intensity: 0.55, flicker: true } });
    else if (kind === 'terminal') Object.assign(ob, {
      x: 256, y: 143, w: 865, h: 501,
      terminal: { name: 'AI', greeting: 'Spojení navázáno.', placeholder: 'Napiš zprávu...', persona: 'Jsi umělá inteligence ve hře Beznaděj. Mluvíš česky a stručně.', useGameState: true, maxExchanges: 20, offline: [], offlineDefault: ['...'], triggers: [] },
    });
    if (kind === 'item') ob.hint = 'Co hráč uvidí po najetí myší.';
    r.objects.push(ob);
    ED.obj = ob.id;
    changed();
    renderInspector();
  }

  /* ---------- formulář místnosti ---------- */
  function renderRoomForm() {
    const r = room(), id = ED.room, f = $('roomForm');
    f.innerHTML = '';
    r.exits = r.exits || [];

    // Základ
    const effBox = h('div');
    const drawEff = () => {
      effBox.innerHTML = '';
      (r.effects || []).forEach((ef, i) => effBox.append(h('div', { class: 'effects-row' },
        UI.effectSelect(ef, 'type', { keep: true, empty: undefined }),
        h('span', { style: { color: 'var(--muted)' } }, 'síla'),
        UI.num(ef, 'intensity', { step: .1, min: .1, max: 3, placeholder: '1' }),
        h('input', { type: 'range', min: .1, max: 3, step: .1, value: ef.intensity || 1, style: { width: '120px' }, oninput: e => { ef.intensity = +e.target.value; effBox.querySelectorAll('input[type=number]')[i].value = ef.intensity; changed(); } }),
        h('button', { class: 'icon', title: 'Odebrat', onclick: () => { r.effects.splice(i, 1); if (!r.effects.length) delete r.effects; changed(); drawEff(); } }, '✕'))));
      effBox.append(h('button', { class: 'small', onclick: () => { (r.effects = r.effects || []).push({ type: 'fallout', intensity: 1 }); changed(); drawEff(); } }, '＋ přidat efekt'));
    };
    drawEff();
    f.append(UI.card('🏚️ Místnost', null,
      UI.field('Obrázek scény', UI.imageField(r, 'image', { allowEmpty: false }), 'Ideálně 1456 × 816 px (všechny scény mají stejný poměr stran).'),
      UI.field('Popis', UI.html(r, 'description', { rows: 3 })),
      window.EDVoice ? UI.field('Hlas', voicePanel(id)) : null,
      UI.field('Hudba', UI.soundField(r, 'music', { type: 'music', empty: '— beze změny —' }), 'Hraje od vstupu do místnosti. Když je stejná jako předchozí, plynule pokračuje.'),
      UI.field('Počasí a efekty', effBox, 'Celoobrazovkový efekt přes scénu (spad, déšť, mlha…). Náhled vidíš rovnou ve scéně nahoře.')));

    // Východy
    const exBox = h('div');
    const drawExits = () => {
      exBox.innerHTML = '';
      if (!r.exits.length) exBox.append(h('div', { class: 'empty' }, 'Z místnosti zatím nevede žádná cesta.'));
      r.exits.forEach((ex, i) => {
        const isDeath = (ex.actions || []).some(a => a.do === 'death');
        const adv = h('div', { class: 'exit-extra', hidden: !ex._open });
        const move = d => { const j = i + d; if (j < 0 || j >= r.exits.length) return; [r.exits[i], r.exits[j]] = [r.exits[j], r.exits[i]]; changed(); drawExits(); };
        const row = h('div', { class: 'exit-row' },
          UI.text(ex, 'label', { placeholder: 'Text tlačítka, např. JÍT KE ŠKOLE', keep: true }),
          UI.select(ex, 'to', UI.roomOptions(), { empty: ex.actions && ex.actions.length ? '— jen akce —' : '— vyber cíl —', onChange: () => drawExits() }),
          h('span', { class: 'row' },
            ex.to && ED.data.rooms[ex.to] ? h('button', { class: 'icon', title: 'Otevřít cílovou místnost', onclick: () => ED.openRoom(ex.to) }, '↪') : null,
            h('button', { class: 'icon', title: 'Posunout nahoru', onclick: () => move(-1) }, '▲'),
            h('button', { class: 'icon', title: 'Posunout dolů', onclick: () => move(1) }, '▼')),
          h('span', { class: 'row' },
            ex.hidden ? h('span', { class: 'pill warn', title: 'Na začátku je skrytý, odemkne ho akce „Zobrazit východ“' }, '🔒 skrytý') : null,
            isDeath ? h('span', { class: 'pill err' }, '💀 smrt') : null,
            (ex.actions || []).length && !isDeath ? h('span', { class: 'pill blue' }, '⚙ ' + ex.actions.length + ' akce') : null,
            ex.when ? h('span', { class: 'pill blue' }, '❓ podmínka') : null),
          h('span', { class: 'row' },
            h('button', { class: 'small', title: 'Podrobné nastavení', onclick: () => { ex._open = !ex._open; adv.hidden = !ex._open; } }, '⚙'),
            h('button', { class: 'icon', title: 'Smazat cestu', onclick: () => confirmDlg('Smazat cestu „' + BZ.esc(ex.label) + '“?', () => { r.exits.splice(i, 1); changed(); drawExits(); }) }, '🗑')),
          adv);
        adv.append(h('div', { class: 'card', style: { margin: '6px 0 0', background: 'var(--bg2)' } },
          UI.field('Na začátku', UI.check(ex, 'hidden', 'skrytý – zobrazí ho až akce „Zobrazit východ“', { onChange: () => drawExits() })),
          UI.field('ID východu', UI.text(ex, 'id', { keep: true, mono: true }), 'Podle ID ho najdou akce „Zobrazit / Skrýt východ“.'),
          UI.field('Zobrazit jen když', UI.conditions(ex, 'when', { emptyText: 'vždy' })),
          UI.field('Po kliknutí', UI.actions(ex, 'actions', { ctxRoom: () => ED.room }), 'Akce se provedou před přechodem do cílové místnosti (např. změna hudby, smrt…).')));
        delete ex._open;
        exBox.append(row);
      });
      const tgt = { to: '' };
      exBox.append(h('div', { class: 'add-row', style: { marginTop: '8px' } },
        h('button', { class: 'small', onclick: () => { r.exits.push({ id: uniqueId('e' + (r.exits.length + 1), r.exits.map(e => e.id)), label: 'NOVÁ CESTA', to: '' }); changed(); drawExits(); } }, '＋ přidat cestu'),
        h('span', { style: { color: 'var(--muted)', marginLeft: '12px' } }, 'nebo propojit oběma směry s:'),
        UI.select(tgt, 'to', UI.roomOptions().filter(o => o[0] !== id), { empty: '— vyber místnost —', ch: { stage: false } }),
        h('button', {
          class: 'small', onclick: () => {
            const t = ED.data.rooms[tgt.to]; if (!t) return toast('Vyber místnost', 'err');
            r.exits.push({ id: uniqueId('e' + (r.exits.length + 1), r.exits.map(e => e.id)), label: ('JÍT: ' + (t.name || tgt.to)).toUpperCase(), to: tgt.to });
            t.exits = t.exits || [];
            if (!t.exits.some(e => e.to === id)) t.exits.push({ id: uniqueId('e' + (t.exits.length + 1), t.exits.map(e => e.id)), label: 'VRÁTIT SE', to: id });
            changed(); drawExits(); toast('Propojeno tam i zpět', 'ok');
          },
        }, '⇄ propojit')));
    };
    drawExits();
    f.append(UI.card('🚪 Cesty z místnosti', 'Tlačítka pod popisem. Skryté cesty se objeví až po splnění úkolu (akce „Zobrazit východ“).', exBox));

    // Při vstupu
    f.append(UI.card('⚡ Při vstupu do místnosti', 'Volitelné – co se stane pokaždé, když hráč vstoupí (např. zvuk, zpráva při prvním příchodu s podmínkou).',
      UI.rules(r, 'onEnter', { addLabel: '＋ nastavit akci při vstupu', emptyText: 'Nic zvláštního.' })));

    // Předměty použité v této místnosti (např. jak zahnat příšeru)
    f.append(roomItemsCard(id));

    // Odkazy sem
    const inc = [];
    for (const [rid, rr] of Object.entries(ED.data.rooms)) (rr.exits || []).forEach(e => { if (String(e.to) === id) inc.push([rid, rr, e]); });
    f.append(UI.card('↩ Sem vedou cesty z', null,
      inc.length ? h('div', { class: 'add-row' }, inc.map(([rid, rr, e]) => h('button', { class: 'small', onclick: () => ED.openRoom(rid), title: e.label }, '#' + rid + ' ' + (rr.name || '') + (e.hidden ? ' 🔒' : ''))))
        : h('div', { class: 'empty' }, String(ED.data.meta.startRoom) === id ? 'Začátek hry.' : 'Nikam – místnost je nedostupná!')));
  }

  /* ---------- předměty v místnosti: co se stane, když tu hráč použije předmět ---------- */
  /** seznam [itemId, item, rule] pro pravidla použití, která platí v místnosti id */
  function roomItemRules(id) {
    const out = [];
    for (const [iid, it] of Object.entries(ED.data.items)) (it.uses || []).forEach(u => { if (u.room != null && String(u.room) === String(id)) out.push([iid, it, u]); });
    return out;
  }
  /** objekty, kterých se akce týkají (posun, skrytí, změna obrázku…) */
  const ruleObjects = u => [...new Set((u.actions || []).map(a => a.object).filter(Boolean))];
  function roomItemsCard(id) {
    const box = h('div');
    const r = room();
    const objName = oid => { const o = (r.objects || []).find(x => x.id === oid); return o ? oid : oid + ' (jinde)'; };
    const draw = () => {
      box.innerHTML = '';
      const list = roomItemRules(id);
      if (!list.length) box.append(h('div', { class: 'empty' }, 'Žádný předmět tu zatím nemá zvláštní účinek.'));
      list.forEach(([iid, it, u]) => {
        const objs = ruleObjects(u);
        const head = h('div', { class: 'rule-head' },
          h('img', { src: BZ.paths.image(it.icon || 'circle.png'), style: { width: '28px', height: '28px', borderRadius: '50%', background: '#000' } }),
          h('b', null, it.name || iid),
          objs.length ? h('span', { class: 'ri-objs' }, '→ ', objs.map(objName).join(', ')) : null,
          h('span', { style: { flex: 1 } }),
          h('button', { type: 'button', class: 'small', title: 'Otevřít předmět se všemi jeho variantami (pořadí, podmínky)', onclick: () => { ED.item = iid; showTab('items'); } }, 'u předmětu ↗'),
          h('button', { type: 'button', class: 'icon', title: 'Smazat', onclick: () => confirmDlg('Smazat účinek předmětu <b>' + BZ.esc(it.name) + '</b> v této místnosti?', () => { it.uses.splice(it.uses.indexOf(u), 1); if (!it.uses.length) delete it.uses; changed(); draw(); }, 'Smazat') }, '🗑'));
        box.append(h('div', { class: 'rule' }, head,
          h('div', { class: 'rule-sec' }, 'Podmínky'), UI.conditions(u, 'when'),
          h('div', { class: 'rule-sec' }, 'Akce'), UI.actions(u, 'actions', { ctxRoom: () => id })));
      });
      // přidat nový účinek
      const sel = h('select', null, h('option', { value: '' }, '— vyber předmět —'),
        ...Object.entries(ED.data.items).map(([iid, it]) => h('option', { value: iid }, it.name || iid)));
      const add = h('button', { class: 'small primary' }, '＋ přidat účinek');
      add.onclick = () => {
        const iid = sel.value; if (!iid) { toast('Vyber předmět.', 'err'); return; }
        const it = ED.data.items[iid]; it.uses = it.uses || [];
        const rule = { room: id, actions: [{ do: 'message', text: '' }] };
        // místní varianta musí být před obecnou „kdekoli“, jinak by se k ní hra nedostala
        const gi = it.uses.findIndex(x => x.room == null || x.room === '');
        if (gi >= 0) it.uses.splice(gi, 0, rule); else it.uses.push(rule);
        changed(); draw();
      };
      box.append(h('div', { class: 'add-row', style: { marginTop: '8px' } }, h('span', { style: { color: 'var(--muted)' } }, 'Když tu hráč použije'), sel, add));
    };
    draw();
    const card = UI.card('🎒 Předměty v této místnosti', 'Co se stane, když hráč v této místnosti klikne na předmět v inventáři – třeba jak zahnat pavouka nebo uspat bestie. Upravuje se rovnou tady (ukládá se k předmětu).', box);
    card.id = 'roomItemsCard';
    return card;
  }
  /** pro inspektor: které předměty v místnosti působí na objekt */
  function itemsAffecting(objId) {
    return roomItemRules(ED.room).filter(([, , u]) => ruleObjects(u).includes(objId)).map(([iid, it]) => it.name || iid);
  }

  /* ---------- menu místnosti ---------- */
  $('roomMoreBtn').onclick = e => {
    e.stopPropagation();
    document.querySelectorAll('.menu').forEach(m => m.remove());
    const id = ED.room;
    const m = h('div', { class: 'menu' },
      h('button', { onclick: () => duplicateRoom(id) }, '⧉ Duplikovat místnost'),
      h('button', { onclick: () => renameRoomDlg(id) }, '✎ Změnit ID místnosti'),
      h('button', { onclick: () => { ED.data.meta.startRoom = id; changed(); toast('Hra teď začíná v místnosti #' + id, 'ok'); } }, '▶ Nastavit jako začátek hry'),
      h('button', { onclick: () => deleteRoom(id), style: { color: 'var(--err)' } }, '🗑 Smazat místnost'));
    e.target.parentElement.append(m);
    setTimeout(() => document.addEventListener('click', () => m.remove(), { once: true }));
  };
  /* ---------- nová místnost (okno) ---------- */
  function nextRoomId() {
    const ids = Object.keys(ED.data.rooms);
    let n = Math.max(0, ...ids.filter(x => !isNaN(x)).map(Number).filter(x => x < 98)) + 1;
    while (ED.data.rooms[n]) n++;
    return String(n);
  }
  function newRoomDlg() {
    const curId = ED.room, cur = room();
    const f = { id: nextRoomId(), name: '', image: '', description: '', music: cur && cur.music, link: !!cur, there: '', back: 'VRÁTIT SE' };
    const err = h('div', { class: 'nr-err' });
    const idIn = h('input', { value: f.id, oninput: e => { f.id = e.target.value.trim(); check(); } });
    const nameIn = h('input', { placeholder: 'např. Opuštěná továrna', oninput: e => { f.name = e.target.value; if (!thereIn._touched) thereIn.value = f.name ? ('JÍT: ' + f.name).toUpperCase() : ''; check(); } });
    const thereIn = h('input', { placeholder: 'JÍT DO …', oninput: e => { thereIn._touched = true; } });
    const backIn = h('input', { value: f.back });
    const desc = h('textarea', { rows: 3, placeholder: 'Co hráč uvidí pod obrázkem…' });
    const linkChk = h('input', { type: 'checkbox', checked: f.link, onchange: e => { linkBox.hidden = !e.target.checked; } });
    const linkBox = h('div', { class: 'nr-link', hidden: !f.link },
      UI.field('Cesta tam', thereIn, 'Odkaz v místnosti #' + curId + (cur && cur.name ? ' (' + cur.name + ')' : '') + ', který vede sem.'),
      UI.field('Cesta zpět', backIn, 'Odkaz v nové místnosti, který vede zpátky.'));
    const musicChk = h('input', { type: 'checkbox', checked: !!f.music });
    const create = h('button', { class: 'primary' }, '＋ Vytvořit místnost');
    function check() {
      let m = '';
      if (!f.id) m = 'Zadej číslo (ID) místnosti.';
      else if (!/^[a-zA-Z0-9_-]+$/.test(f.id)) m = 'ID smí obsahovat jen písmena bez diakritiky, číslice, _ a -.';
      else if (ED.data.rooms[f.id]) m = 'Místnost #' + f.id + ' už existuje (' + (ED.data.rooms[f.id].name || '') + ').';
      else if (!f.name.trim()) m = 'Zadej název místnosti.';
      err.textContent = m; create.disabled = !!m;
      return !m;
    }
    const dlg = h('dialog', { class: 'newroom' },
      h('h3', null, '🏚️ Nová místnost'),
      h('div', { class: 'nr-body' },
        UI.field('Název', nameIn),
        UI.field('Číslo (ID)', idIn, 'Navrženo první volné číslo. Podle ID se na místnost odkazují cesty a pravidla.'),
        UI.field('Obrázek scény', UI.imageField(f, 'image', {}), 'Ideálně 1456 × 816 px. Můžeš vybrat i později.'),
        UI.field('Popis', desc),
        cur && cur.music ? UI.field('Hudba', h('label', { class: 'chk', style: { color: 'var(--fg)' } }, musicChk, 'stejná jako v #' + curId + ' (' + cur.music + ')')) : null,
        cur ? UI.field('Propojit', h('label', { class: 'chk', style: { color: 'var(--fg)' } }, linkChk, 'vytvořit cestu tam i zpět s místností #' + curId)) : null,
        linkBox,
        err),
      h('div', { class: 'dlg-actions' }, h('button', { onclick: () => dlg.close() }, 'Zrušit'), create));
    create.onclick = () => {
      if (!check()) return;
      const id = f.id;
      const r = { name: f.name.trim(), image: f.image || '', description: desc.value.trim() || '', objects: [], exits: [],
        map: cur && cur.map ? { x: cur.map.x + 180, y: cur.map.y + 60 } : { x: 0, y: 0 } };
      if (musicChk.checked && cur && cur.music) r.music = cur.music;
      if (linkChk.checked && cur) {
        cur.exits = cur.exits || [];
        cur.exits.push({ id: uniqueId('e' + (cur.exits.length + 1), cur.exits.map(e => e.id)), label: (thereIn.value.trim() || ('JÍT: ' + r.name)).toUpperCase(), to: id });
        r.exits.push({ id: 'e1', label: (backIn.value.trim() || 'VRÁTIT SE').toUpperCase(), to: curId });
      }
      ED.data.rooms[id] = r;
      dlg.close();
      changed(); ED.openRoom(id);
      toast('Vytvořena místnost #' + id + (r.image ? '' : ' – ještě jí vyber obrázek'), 'ok');
    };
    dlg.addEventListener('close', () => dlg.remove());
    dlg.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); create.click(); } });
    document.body.append(dlg);
    check(); dlg.showModal(); nameIn.focus();
  }
  ED.newRoom = newRoomDlg;
  $('addRoomBtn').onclick = newRoomDlg;
  function duplicateRoom(id) {
    let n = id + '_kopie', i = 2; while (ED.data.rooms[n]) n = id + '_kopie' + i++;
    const c = JSON.parse(JSON.stringify(ED.data.rooms[id]));
    c.name = (c.name || '') + ' (kopie)';
    if (c.map) c.map = { x: c.map.x + 40, y: c.map.y + 40 };
    ED.data.rooms[n] = c; changed(); ED.openRoom(n);
  }
  function renameRoomDlg(id) {
    const nid = (prompt('Nové ID místnosti (krátké, bez mezer):', id) || '').trim();
    if (!nid || nid === id) return;
    if (ED.data.rooms[nid]) return toast('Místnost s tímto ID už existuje', 'err');
    renameRoom(id, nid); changed(); ED.openRoom(nid); toast('ID změněno a všechny odkazy upraveny', 'ok');
  }
  function renameRoom(oid, nid) {
    const D = ED.data;
    D.rooms[nid] = D.rooms[oid]; delete D.rooms[oid];
    if (String(D.meta.startRoom) === oid) D.meta.startRoom = nid;
    if (String(D.meta.deathRoom) === oid) D.meta.deathRoom = nid;
    const walk = x => {
      if (Array.isArray(x)) return x.forEach(walk);
      if (!x || typeof x !== 'object') return;
      if (String(x.to) === oid && 'label' in x) x.to = nid;
      if (String(x.room) === oid) x.room = nid;
      if (String(x.visited) === oid) x.visited = nid;
      if (String(x.notVisited) === oid) x.notVisited = nid;
      Object.values(x).forEach(walk);
    };
    walk(D);
  }
  function deleteRoom(id) {
    const refs = [];
    for (const [rid, rr] of Object.entries(ED.data.rooms)) (rr.exits || []).forEach(e => { if (String(e.to) === id && rid !== id) refs.push('#' + rid); });
    confirmDlg('Opravdu smazat místnost <b>#' + id + ' ' + BZ.esc(room().name) + '</b>?' + (refs.length ? '<br><br>⚠️ Vedou sem cesty z: ' + refs.join(', ') + ' – ty pak budou vést nikam.' : ''), () => {
      delete ED.data.rooms[id];
      ED.room = String(ED.data.meta.startRoom); if (!ED.data.rooms[ED.room]) ED.room = Object.keys(ED.data.rooms)[0];
      ED.obj = null; changed(); renderRoomsTab();
    }, 'Smazat');
  }

  /* ---------- inspektor objektu ---------- */
  let numEls = {};
  function updateInspectorNums() {
    const o = sel(); if (!o) return;
    for (const k of ['x', 'y', 'w', 'h']) if (numEls[k] && document.activeElement !== numEls[k]) numEls[k].value = o[k] == null ? '' : o[k];
  }
  function renderInspector() {
    const ins = $('inspector');
    ins.innerHTML = '';
    numEls = {};
    const r = room(); if (!r) return;
    const o = sel();
    if (o) ins.append(...objectForm(o, r));
    else ins.append(h('div', { class: 'empty-state' }, h('div', { style: { fontSize: '34px' } }, '🖱️'),
      'Klikni na objekt ve scéně', h('br'), 'nebo přidej nový tlačítky nad scénou.', h('br'), h('br'),
      h('span', { style: { fontSize: '12px' } }, 'Obrázek můžeš do scény i přetáhnout z počítače.')));
    // vrstvy
    const ul = h('ul', { class: 'layers' });
    (r.objects || []).slice().reverse().forEach(ob => {
      const ic = ob.kind === 'hotspot' ? '⭕' : ob.kind === 'text' ? '🔤' : ob.kind === 'terminal' ? '🖥️' : ob.kind === 'light' ? '💡' : null;
      ul.append(h('li', { class: ob.id === ED.obj ? 'sel' : '', onclick: () => selectObj(ob.id), title: BZ.KINDS[ob.kind || 'decor'] },
        ic ? h('span', { style: { width: '26px', textAlign: 'center' } }, ic) : h('img', { src: ob.image ? BZ.paths.image(ob.image) : '' }),
        h('span', { class: 'ln' }, ob.id), ob.pickup ? h('span', { class: 'pill ok' }, '🔑') : null, ob.hidden ? h('span', { class: 'pill' }, 'skrytý') : null,
        ob.note ? h('span', { class: 'pill warn', title: ob.note }, '!') : null));
    });
    ins.append(h('div', { class: 'card', style: { marginTop: '14px' } }, h('h3', null, '🗂️ Objekty ve scéně', h('span', { class: 'spacer' }), h('span', { class: 'pill' }, (r.objects || []).length)),
      h('div', { class: 'desc' }, 'Nahoře = v popředí.'), (r.objects || []).length ? ul : h('div', { class: 'empty' }, 'Scéna je prázdná.')));
  }

  function objectForm(o, r) {
    const kind = o.kind || 'decor';
    const out = [];
    const reRender = () => { renderStage(); renderInspector(); };
    const idInput = h('input', {
      value: o.id, style: { fontWeight: 600, fontSize: '15px' },
      onchange: e => {
        const v = e.target.value.trim().replace(/\s+/g, '_');
        if (!v || v === o.id) return (e.target.value = o.id);
        if (r.objects.some(x => x.id === v)) { toast('Objekt s tímto ID už v místnosti je', 'err'); e.target.value = o.id; return; }
        renameObject(ED.room, o.id, v); o.id = v; ED.obj = v; changed(); renderInspector();
      },
    });
    out.push(h('h2', null, idInput, h('span', { class: 'kind-badge' }, BZ.KINDS[kind])));
    if (o.note) out.push(h('div', { class: 'card', style: { borderColor: '#5a4a20', background: '#2a2412' } }, '⚠️ ' + o.note, h('br'),
      h('button', { class: 'small', style: { marginTop: '6px' }, onclick: () => { delete o.note; changed(); renderInspector(); } }, '✓ Pozice je v pořádku')));

    // vzhled
    const look = [];
    if (kind === 'item' || kind === 'decor') {
      look.push(UI.field('Obrázek', UI.imageField(o, 'image', { allowEmpty: false, onChange: () => reRender() })));
    }
    if (kind === 'text') look.push(UI.field('Text', UI.html(o, 'text', { rows: 4 })));
    if (kind === 'text') {
      const GS = [['', 'Panel (černý rámeček)'], ['g-red', 'Sprej – rudý'], ['g-white', 'Sprej – bílý'], ['g-yellow', 'Sprej – žlutý'], ['g-green', 'Sprej – jedovatě zelený'], ['g-black', 'Sprej – černý'], ['g-chalk', 'Křída / uhel (ručně psané)']];
      const cur = (o.className || '').split(/\s+/);
      const st = { v: (GS.find(g => g[0] && cur.includes(g[0])) || [''])[0] };
      look.push(UI.field('Styl nápisu', UI.select(st, 'v', GS.filter(g => g[0]), { empty: GS[0][1], onChange: v => {
        const c = cur.filter(x => x && x !== 'graffiti' && !GS.some(g => g[0] === x)); if (v) c.push('graffiti', v);
        if (c.length) o.className = c.join(' '); else delete o.className; reRender(); renderInspector(); } }),
        'Sprej / křída = nápis přímo na zdi. Velikost písma řídí šířka objektu, náklon „Otočení“, sílu „Průhlednost“.'));
      look.push(UI.field('Velikost písma (×)', UI.num(o, 'fs', { min: 0.3, max: 4, step: 0.05, onInput: () => reRender() }),
        'Násobek velikosti písma u nápisu na zdi (1 = podle šířky objektu). Prázdné = 1.'));
    }
    if (kind === 'light') {
      const L = o.light = o.light || { color: '#ffb347', top: [30, 70], intensity: 0.55, flicker: true };
      L.top = L.top || [30, 70];
      const upd = () => { changed(); const el = document.querySelector('.eobj[data-id="' + o.id + '"]'); if (el) BZ.buildLight(el, o); };
      const rng = (val, min, max, step, set) => h('input', { type: 'range', min, max, step, value: val, style: { flex: 1 }, oninput: e => { set(+e.target.value); upd(); } });
      look.push(
        UI.field('Barva světla', h('input', { type: 'color', value: L.color || '#ffb347', oninput: e => { L.color = e.target.value; upd(); } })),
        UI.field('Síla', rng(L.intensity != null ? L.intensity : .55, .1, 1, .05, v => L.intensity = v)),
        UI.field('Stínítko vlevo', rng(L.top[0], 0, 100, 1, v => L.top[0] = v), 'Kde začíná horní (úzký) okraj kuželu, v % šířky objektu.'),
        UI.field('Stínítko vpravo', rng(L.top[1], 0, 100, 1, v => L.top[1] = v)),
        UI.field('Blikání', h('label', { class: 'chk', style: { color: 'var(--fg)' } }, h('input', { type: 'checkbox', checked: L.flicker !== false, onchange: e => { L.flicker = e.target.checked; upd(); } }), 'jemně pomrkává jako stará žárovka')));
    }
    if (kind === 'decor' || kind === 'text' || kind === 'hotspot') {
      const aff = itemsAffecting(o.id);
      const go = () => { const c = $('roomItemsCard'); if (c) { c.scrollIntoView({ behavior: 'smooth', block: 'start' }); c.classList.add('flash'); setTimeout(() => c.classList.remove('flash'), 1200); } };
      look.push(UI.field('Předměty', h('div', null,
        aff.length ? h('div', { style: { marginBottom: '4px' } }, '⚔️ Působí na něj: ', h('b', null, aff.join(', '))) : h('div', { class: 'hint', style: { margin: 0 } }, 'Žádný předmět na něj zatím nepůsobí.'),
        h('button', { class: 'small', onclick: go }, aff.length ? 'upravit ↓' : '＋ nastavit, co na něj platí ↓'))));
    }
    look.push(UI.field('Druh', UI.select(o, 'kind', Object.entries(BZ.KINDS), {
      keep: true, onChange: v => {
        if ((v === 'hotspot' || v === 'terminal' || v === 'light') && !o.h) o.h = o.w;
        if (v === 'terminal' && !o.terminal) o.terminal = { name: 'AI', greeting: 'Spojení navázáno.', persona: '', offline: [], offlineDefault: ['...'], triggers: [] };
        changed(); renderInspector();
      },
    })));
    out.push(UI.card('🎨 Vzhled', null, ...look));

    // pozice a velikost
    const num = (k, label, ph) => {
      const el = UI.num(o, k, { placeholder: ph, ch: {}, style: { width: '100%' } });
      numEls[k] = el;
      return h('div', null, h('label', null, label), el);
    };
    const natural = async () => {
      const sz = o.image && await imgSize(o.image);
      if (!sz) return toast('Nelze zjistit velikost obrázku', 'err');
      o.w = sz.w; delete o.h; changed(); updateInspectorNums();
      toast('Šířka nastavena na ' + sz.w + ' px (původní velikost obrázku)');
    };
    const center = axis => () => {
      const el = stage.querySelector('.eobj[data-id="' + CSS.escape(o.id) + '"]');
      if (axis === 'x') o.x = Math.round((base.w - o.w) / 2);
      else { const hh = o.h || (el ? el.offsetHeight * base.w / stage.clientWidth : o.w); o.y = Math.round((base.h - hh) / 2); }
      changed(); updateInspectorNums();
    };
    const opacity = h('input', { type: 'range', min: 0, max: 1, step: .05, value: o.opacity == null ? 1 : o.opacity, oninput: e => { const v = +e.target.value; if (v >= 1) delete o.opacity; else o.opacity = v; changed(); } });
    const idx = r.objects.indexOf(o);
    const layer = d => {
      const j = d === 'top' ? r.objects.length - 1 : d === 'bottom' ? 0 : idx + d;
      if (j < 0 || j >= r.objects.length || j === idx) return;
      r.objects.splice(idx, 1); r.objects.splice(j, 0, o); changed(); renderInspector();
    };
    out.push(UI.card('📐 Pozice a velikost', 'V pixelech originálu 1456 × 816. Na každé obrazovce to vypadá stejně.',
      h('div', { class: 'grid4' }, num('x', 'X (zleva)'), num('y', 'Y (shora)'), num('w', 'Šířka'), num('h', 'Výška', 'auto')),
      h('div', { class: 'add-row', style: { marginTop: '8px' } },
        (kind === 'item' || kind === 'decor') ? h('button', { class: 'small', title: 'Velikost 1:1 podle souboru', onclick: natural }, '⊡ původní velikost') : null,
        (kind === 'item' || kind === 'decor') && o.h ? h('button', { class: 'small', title: 'Výšku dopočítat podle poměru stran', onclick: () => { delete o.h; changed(); updateInspectorNums(); renderInspector(); } }, '↕ výška auto') : null,
        h('button', { class: 'small', onclick: center('x') }, '↔ na střed'),
        h('button', { class: 'small', onclick: center('y') }, '↕ na střed')),
      h('div', { class: 'grid4', style: { marginTop: '10px' } },
        h('div', null, h('label', null, 'Otočení (°)'), UI.num(o, 'rotate', { style: { width: '100%' } })),
        h('div', null, h('label', null, 'Zrcadlit'), UI.check(o, 'flip', '↔')),
        h('div', { style: { gridColumn: 'span 2' } }, h('label', null, 'Průhlednost'), opacity)),
      h('div', { class: 'add-row', style: { marginTop: '10px' } },
        h('span', { style: { color: 'var(--muted)' } }, 'Vrstva:'),
        h('button', { class: 'small', onclick: () => layer('top') }, '⤒ do popředí'),
        h('button', { class: 'small', onclick: () => layer(1) }, '▲'),
        h('button', { class: 'small', onclick: () => layer(-1) }, '▼'),
        h('button', { class: 'small', onclick: () => layer('bottom') }, '⤓ do pozadí'))));

    // chování
    if (kind !== 'terminal') {
      const beh = [
        UI.field('Popisek', UI.text(o, 'hint', { area: true, rows: 3, placeholder: 'Text, který se ukáže po najetí myší' })),
      ];
      if (kind === 'item' || kind === 'decor') {
        const itemBox = h('div');
        const drawItem = () => {
          itemBox.innerHTML = '';
          itemBox.append(h('div', { class: 'row' },
            UI.select(o, 'pickup', UI.itemOptions(), { empty: '— nelze sebrat —', onChange: v => { if (v && o.kind !== 'item') o.kind = 'item'; changed(); renderInspector(); } }),
            !o.pickup ? h('button', { class: 'small', title: 'Vytvoří nový předmět do inventáře z tohoto obrázku', onclick: () => createItemFromObject(o) }, '＋ nový předmět') : h('button', { class: 'small', onclick: () => { ED.item = o.pickup; showTab('items'); } }, 'upravit ↗')));
        };
        drawItem();
        beh.push(UI.field('Sebrat do inventáře', itemBox, 'Po kliknutí objekt zmizí a hráč získá předmět.'));
      }
      beh.push(
        UI.field('Na začátku', UI.check(o, 'hidden', 'skrytý', { onChange: () => reRender() }), 'Skrytý objekt zobrazí akce „Zobrazit objekt“ (např. papírek v trezoru).'),
        UI.field('Zvuk při najetí', UI.soundField(o, 'hoverSound')),
        UI.field('Zvuk při kliknutí', UI.soundField(o, 'clickSound')),
        ...[['blink', 'Blikání', 'pomalu bliká'], ['shade', 'Ztmavit', 'přizpůsobit tmavé scéně (příšery v šeru)'], ['ground', 'Stín na zemi', 'vrhá pod sebe stín – stojí na zemi'], ['enemy', 'Nepřítel', 'stoupají přes něj rudé jiskry a svítící oči občas mrknou – hráč ho hned pozná'], ...BZ.MOTIONS].map(([cls, lab, txt]) =>
          UI.field(lab, UI.check({ v: (o.className || '').split(/\s+/).includes(cls) }, 'v', txt, {
            onChange: v => { const c = (o.className || '').split(/\s+/).filter(x => x && x !== cls); if (v) c.push(cls); if (c.length) o.className = c.join(' '); else delete o.className; reRender(); },
          }))));
      out.push(UI.card('🖐️ Chování', null, ...beh));
      if (kind === 'decor' && o.image) {
        const hd = o.head;
        out.push(UI.card('🐜 Pohyblivá hlava', 'Hlava příšery se pomalu natáčí ze strany na stranu. Zadej střed hlavy a její velikost v % obrázku – výsledek hned uvidíš na scéně.',
          UI.check({ v: !!hd }, 'v', 'hýbat hlavou', { onChange: v => { if (v) o.head = { x: 50, y: 30, rx: 14, ry: 22 }; else delete o.head; reRender(); } }),
          hd ? h('div', { class: 'row4' },
            UI.field('Střed X %', UI.num(hd, 'x', { min: 0, max: 100 })), UI.field('Střed Y %', UI.num(hd, 'y', { min: 0, max: 100 })),
            UI.field('Šířka %', UI.num(hd, 'rx', { min: 1, max: 60 })), UI.field('Výška %', UI.num(hd, 'ry', { min: 1, max: 60 }))) : null));
        const ANIMS = [['flap', 'Mávání (křídla)'], ['flapx', 'Mávání do stran (křídla zepředu)'], ['flapxf', 'Rychlé mávání do stran (hmyz za letu)'], ['nod', 'Kývání / natočení (hlava)'], ['kick', 'Kopnutí (noha)'], ['wiggle', 'Kmitání sem a tam'], ['dangle', 'Houpání (visící nohy za letu)'], ['pinch', 'Cvakání kusadlem – levé'], ['pinchr', 'Cvakání kusadlem – pravé'], ['scrab', 'Hrabání (nohy na skle)']];
        const partsBox = h('div');
        const drawParts = () => {
          partsBox.innerHTML = '';
          (o.parts || []).forEach((p, i) => partsBox.append(h('div', { class: 'para-row' },
            h('div', { class: 'row-head' }, 'Díl ' + (i + 1), h('span', { class: 'spacer', style: { flex: 1 } }),
              h('button', { class: 'icon', title: 'Odebrat díl', onclick: () => { o.parts.splice(i, 1); if (!o.parts.length) delete o.parts; changed(); reRender(); drawParts(); } }, '✕')),
            UI.field('Obrázek dílu', UI.imageField(p, 'image', { allowEmpty: false, onChange: () => reRender() })),
            UI.field('Pohyb', UI.select(p, 'anim', ANIMS, { keep: true, onChange: () => reRender() })),
            h('div', { class: 'row4' },
              UI.field('Kloub X %', UI.num(p, 'px', { min: 0, max: 100 })), UI.field('Kloub Y %', UI.num(p, 'py', { min: 0, max: 100 }))),
            UI.check(p, 'under', 'díl je ZA tělem (např. křídla)', { onChange: () => reRender() }))));
          partsBox.append(h('button', { class: 'small', onclick: () => { (o.parts = o.parts || []).push({ image: '', anim: 'flap', px: 50, py: 50 }); changed(); drawParts(); } }, '＋ přidat díl'));
        };
        drawParts();
        const eyesBox = h('div');
        const drawEyes = () => {
          eyesBox.innerHTML = '';
          (o.eyes || []).forEach((ey, i) => eyesBox.append(h('div', { class: 'row4' },
            UI.field('X %', UI.num(ey, 'x', { min: 0, max: 100 })), UI.field('Y %', UI.num(ey, 'y', { min: 0, max: 100 })),
            UI.field('Velikost %', UI.num(ey, 's', { min: 1, max: 30 })),
            UI.field('Barva', h('div', { class: 'row' }, h('input', { type: 'color', value: ey.c || '#ff2a1a', oninput: ev => { ey.c = ev.target.value; changed(); } }),
              h('button', { class: 'icon', title: 'Odebrat oko', onclick: () => { o.eyes.splice(i, 1); if (!o.eyes.length) delete o.eyes; changed(); reRender(); drawEyes(); } }, '✕'))))));
          eyesBox.append(h('button', { class: 'small', onclick: () => { (o.eyes = o.eyes || []).push({ x: 50, y: 30, s: 4, c: '#ff2a1a' }); changed(); reRender(); drawEyes(); } }, '＋ přidat oko'));
        };
        drawEyes();
        out.push(UI.card('👁️ Svítící oči', 'Barevné svítící oči – hodí se hlavně pro černobílé příšery. Pozice středu a velikost v % šířky obrázku.', eyesBox));
        const drBox = h('div');
        const drawDrips = () => {
          drBox.innerHTML = '';
          (o.drips || []).forEach((d, i) => drBox.append(h('div', { class: 'row4' },
            UI.field('X %', UI.num(d, 'x', { min: 0, max: 100, onInput: () => reRender() })), UI.field('Y %', UI.num(d, 'y', { min: 0, max: 100, onInput: () => reRender() })),
            h('button', { class: 'icon', title: 'Odebrat kapku', onclick: () => { o.drips.splice(i, 1); if (!o.drips.length) { delete o.drips; delete o.dripColor; } changed(); reRender(); drawDrips(); } }, '✕'))));
          if ((o.drips || []).length) drBox.append(UI.field('Barva kapek', h('input', { type: 'color', value: o.dripColor || '#c8e03a', oninput: ev => { o.dripColor = ev.target.value; changed(); reRender(); } })));
          drBox.append(h('button', { class: 'small', onclick: () => { (o.drips = o.drips || []).push({ x: 50, y: 90 }); changed(); reRender(); drawDrips(); } }, '＋ přidat místo, odkud kape'));
        };
        drawDrips();
        out.push(UI.card('💧 Kapky (sliz, krev…)', 'Místa na obrázku (v % šířky a výšky), kde se tvoří kapky a padají dolů – třeba konce křídel nebo tlama.', drBox));
        const atBox = h('div');
        const drawAttack = () => {
          atBox.innerHTML = '';
          const at = o.attack || {};
          atBox.append(UI.field('Co udělá', UI.select(at, 'mode', [['splat', 'Skočí na obrazovku a nechá slizké skvrny'], ['miss', 'Výpad, který těsně mine'], ['slap', 'Připlácne se na obrazovku a odletí'], ['crawl', 'Odplazí se dozadu do místnosti a vrátí se'], ['shoo', 'Přiběhne, odeženeš ho rukama'], ['mud', 'Hodí po tobě bláto'], ['stick', 'Přilepí se na obrazovku břichem, hrabe nohama a spadne'], ['reveal', 'Škubne sebou a na chvíli ukáže jiný obrázek (např. otevřený kokon)']],
            { empty: '— nic —', onChange: v => { if (v) o.attack = at; else delete o.attack; changed(); drawAttack(); } })));
          if (o.attack) {
            atBox.append(UI.field('Zvuk útoku', UI.soundField(at, 'sound', { empty: '— výchozí —' })));
            atBox.append(UI.field('Ruce, které ho odhání', UI.select(at, 'hands', [['', 'Výchozí (fotka)'], ['foto', 'Fotka'], ['komiks', 'Komiksové'], ['cb', 'Černobílé (kreslené)'], ['none', 'Žádné ruce']]), 'Podle stylu místnosti.'));
            atBox.append(UI.field('Hláška na konci', UI.soundField(at, 'say', { empty: '— žádná —' }), 'Namluvený povzdech hrdiny, např. hlas_uff.mp3, hlas_potvora.mp3, hlas_ksa.mp3.'));
            if (at.mode === 'stick') atBox.append(UI.field('Obrázek zespodu', UI.imageField ? UI.imageField(at, 'flyImage') : UI.text(at, 'flyImage'), 'Tělo tvora zespodu (bez noh). Nohy jsou v datech jako flyParts (díly s animací Hrabání).'));
            if (at.mode === 'stick') atBox.append(UI.field('Létavec', h('input', { type: 'checkbox', checked: !!at.fly, onchange: ev => { at.fly = ev.target.checked || undefined; changed(); } }), 'Visí ve vzduchu a mává křídly, ruce ho odeženou nahoru (místo přilepení a sjetí dolů).'));
            if (at.mode === 'reveal') atBox.append(UI.field('Obrázek po otevření', UI.imageField ? UI.imageField(at, 'image') : UI.text(at, 'image'), 'Ukáže se místo běžného obrázku, pak se vrátí.'));
            if (at.mode === 'reveal') atBox.append(UI.field('Bez škubnutí', h('input', { type: 'checkbox', checked: at.shake === false, onchange: ev => { at.shake = ev.target.checked ? false : undefined; changed(); } }), 'Obrázek se jen prolne.'));
            if (at.mode === 'reveal') atBox.append(UI.field('Jen na dvojklik', h('input', { type: 'checkbox', checked: !!at.dbl, onchange: ev => { at.dbl = ev.target.checked; changed(); } })));
            if (at.mode === 'slap') atBox.append(UI.field('Obrázek při odletu', UI.imageField ? UI.imageField(at, 'flyImage') : UI.text(at, 'flyImage', { placeholder: 'např. kobylka_letici.png' }), 'Nepovinné – třeba s roztaženými křídly.'));
            if (at.mode === 'splat' || at.mode === 'mud') atBox.append(UI.field('Barva skvrn', h('input', { type: 'color', value: at.color || (at.mode === 'mud' ? '#80592f' : '#9fcf2a'), oninput: ev => { at.color = ev.target.value; changed(); } })));
          }
        };
        drawAttack();
        out.push(UI.card('⚔️ Útok po kliknutí', 'Když na tvora hráč klikne, tvor „zaútočí“ přes celou obrazovku. Hlášky z „Po kliknutí“ se ukážou až po útoku.', atBox));
        out.push(UI.card('💤 Chrápání', 'Nad spícím tvorem stoupají komiksové nápisy (střídají se se „Zzz…“). Nech prázdné = nic.', h('div', {},
          UI.field('Text', UI.text(o, 'snore', { placeholder: 'CHRRR…', onInput: () => reRender() })),
          h('div', { class: 'row4' }, UI.field('Odkud X %', UI.num(o, 'snoreX', { min: 0, max: 100, onInput: () => reRender() })), UI.field('Odkud Y %', UI.num(o, 'snoreY', { min: 0, max: 100, onInput: () => reRender() }))))));
        const frBox = h('div');
        const drawFrames = () => {
          frBox.innerHTML = '';
          const fr = o.frames || [];
          fr.forEach((f, i) => {
            const holder = { image: f };
            frBox.append(h('div', { class: 'row' },
              UI.field('Fáze ' + (i + 2), UI.imageField(holder, 'image', { allowEmpty: false, onChange: () => { o.frames[i] = holder.image; changed(); reRender(); } })),
              h('button', { class: 'icon', title: 'Odebrat fázi', onclick: () => { o.frames.splice(i, 1); if (!o.frames.length) delete o.frames; changed(); reRender(); drawFrames(); } }, '✕')));
          });
          if (fr.length) frBox.append(UI.field('Jak dlouho držet poslední fázi (s)', UI.num(o, 'frameHold', { min: 0.1, max: 10, step: 0.1 })));
          frBox.append(h('button', { class: 'small', onclick: () => { (o.frames = o.frames || []).push(o.image || ''); changed(); drawFrames(); } }, '＋ přidat fázi'));
        };
        drawFrames();
        out.push(UI.card('🎞️ Fáze (snímky)', 'Hlavní obrázek je fáze 1 (např. zavřená tlama). Další fáze (pootevřená, otevřená…) hra občas přehraje tam a zpátky. Obrázky musí mít stejný výřez.', frBox));
        out.push(UI.card('🦋 Pohyblivé díly', 'Křídla, hlava nebo noha jako samostatný obrázek přes tělo (stejné plátno jako tělo, průhledné pozadí). Díl se hýbe kolem „kloubu“ – bodu v % obrázku, kde je přirostlý k tělu.', partsBox));
      }
      if (!o.pickup) out.push(UI.card('👆 Po kliknutí', 'Např. vypínač, který rozsvítí světlo. Více variant = různé chování podle podmínek.',
        UI.rules(o, 'onClick', { addLabel: '＋ nastavit, co se stane po kliknutí', emptyText: 'Kliknutí nic nedělá.' })));
      out.push(UI.card('🖱️ Při najetí myší', 'Např. nastavit příznak „hráč si přečetl knihu“.',
        UI.rules(o, 'onHover', { addLabel: '＋ nastavit akci při najetí', emptyText: 'Jen popisek a zvuk.' })));
    } else out.push(...terminalForm(o));

    out.push(UI.card('🗒️ Poznámka pro autora', null, UI.text(o, 'note', { area: true, rows: 2, placeholder: 'Neukazuje se ve hře' })));
    out.push(h('div', { class: 'add-row' },
      h('button', { onclick: () => duplicateObj(o) }, '⧉ Duplikovat (Ctrl+D)'),
      h('button', { class: 'danger', onclick: () => deleteObj(o) }, '🗑 Smazat (Del)')));
    return out;
  }

  function terminalForm(o) {
    const t = o.terminal = o.terminal || {};
    t.offline = t.offline || []; t.triggers = t.triggers || [];
    const offBox = h('div');
    const drawOff = () => {
      offBox.innerHTML = '';
      t.offline.forEach((x, i) => offBox.append(h('div', { class: 'para-row' },
        h('div', { class: 'row-head' }, 'Když hráč napíše slovo', h('span', { class: 'spacer', style: { flex: 1 } }), h('button', { class: 'icon', onclick: () => { t.offline.splice(i, 1); changed(); drawOff(); } }, '✕')),
        h('input', { value: (x.keywords || []).join(', '), placeholder: 'klíčová slova oddělená čárkou', oninput: e => { x.keywords = e.target.value.split(',').map(s => s.trim()).filter(Boolean); changed({ stage: false }); } }),
        h('div', { class: 'row-head', style: { marginTop: '6px' } }, 'odpoví:'),
        UI.text(x, 'reply', { area: true, rows: 2, keep: true }))));
      offBox.append(h('button', { class: 'small', onclick: () => { t.offline.push({ keywords: [], reply: '' }); changed(); drawOff(); } }, '＋ odpověď'));
    };
    drawOff();
    const trBox = h('div');
    const drawTr = () => {
      trBox.innerHTML = '';
      t.triggers.forEach((x, i) => trBox.append(h('div', { class: 'rule' },
        h('div', { class: 'rule-head' }, h('span', { class: 'n' }, 'Spouštěč ' + (i + 1)), h('span', { style: { flex: 1 } }),
          h('button', { class: 'icon', onclick: () => { t.triggers.splice(i, 1); changed(); drawTr(); } }, '🗑')),
        UI.field('Když', UI.select(x, 'on', [['player', 'hráč napíše'], ['reply', 'AI odpoví']], { keep: true })),
        UI.field('slovo / frázi', h('input', { value: (x.keywords || []).join(', '), placeholder: 'např. naděje, heslo', oninput: e => { x.keywords = e.target.value.split(',').map(s => s.trim()).filter(Boolean); changed({ stage: false }); } })),
        UI.field('Podmínky', UI.conditions(x, 'when')),
        h('div', { class: 'rule-sec' }, 'Akce'), UI.actions(x, 'actions'))));
      trBox.append(h('button', { class: 'small', onclick: () => { t.triggers.push({ on: 'player', keywords: [], actions: [] }); changed(); drawTr(); } }, '＋ spouštěč'));
    };
    drawTr();
    const defs = h('textarea', { rows: 4, value: (t.offlineDefault || []).join('\n'), oninput: e => { t.offlineDefault = e.target.value.split('\n').map(s => s.trim()).filter(Boolean); changed({ stage: false }); } });
    return [
      UI.card('🖥️ Terminál – osobnost AI', 'Persona se posílá AI jako systémový pokyn. Na webu ji čte api/erebus.php ze souboru hry, API klíč zůstává na serveru.',
        UI.field('Jméno', UI.text(t, 'name')),
        UI.field('Připojování', h('textarea', { rows: 4, class: 'mono', value: (t.boot || []).join('\n'), oninput: e => { const v = e.target.value.split('\n').map(x => x.trimEnd()).filter(Boolean); if (v.length) t.boot = v; else delete t.boot; changed({ stage: false }); } }), 'Řádky, které se vypíšou při připojení k terminálu (každý řádek zvlášť).'),
        UI.field('ASCII grafika', h('textarea', { rows: 12, class: 'mono', spellcheck: false, style: { whiteSpace: 'pre', fontFamily: 'Consolas, monospace', fontSize: '12px' }, value: t.banner || '', oninput: e => { if (e.target.value.trim()) t.banner = e.target.value.replace(/\s+$/, ''); else delete t.banner; changed({ stage: false }); } }), 'Vykreslí se po řádcích při připojení. Znak @ svítí červeně jako oko. Prázdné = bez grafiky.'),
        UI.field('Zvuk připojení', UI.soundField(t, 'bootSound')),
        UI.field('Úvodní text', UI.text(t, 'greeting', { area: true, rows: 2 })),
        UI.field('Nápověda v poli', UI.text(t, 'placeholder')),
        UI.field('Osobnost (prompt)', UI.text(t, 'persona', { area: true, rows: 10 })),
        UI.field('Znalosti navíc', UI.text(t, 'knowledge', { area: true, rows: 3 }), 'Fakta ze světa hry, která má AI znát.'),
        UI.field('Stav hry', UI.check(t, 'useGameState', 'AI ví, kde hráč byl a co má u sebe')),
        UI.field('Max. dotazů', UI.num(t, 'maxExchanges', { placeholder: 'bez limitu' }), 'Pak AI „ukončí spojení“ (šetří náklady).')),
      UI.card('🔌 Offline odpovědi', 'Když hra běží bez serveru (otevřená z disku), AI odpovídá těmito hláškami.', offBox,
        UI.field('Jinak náhodně', defs, 'Jedna odpověď na řádek.')),
      UI.card('🎯 Spouštěče', 'Herní akce podle obsahu rozhovoru – např. když hráč napíše heslo, odemkne se cesta.', trBox),
    ];
  }

  function createItemFromObject(o) {
    const id = uniqueId(o.id, Object.keys(ED.data.items));
    const name = (prompt('Název předmětu (jak ho uvidí hráč v inventáři):', o.id) || '').trim();
    if (!name) return;
    const icon = ED.assets.images.includes('item_' + o.image) ? 'item_' + o.image : (ED.assets.images.includes('item_' + (o.image || '').replace(/\.\w+$/, '.png')) ? 'item_' + o.image.replace(/\.\w+$/, '.png') : o.image);
    ED.data.items[id] = { name, icon, hint: o.hint || '', uses: [{ actions: [{ do: 'message', text: name + '.', image: o.image, imageWidth: 30 }] }] };
    o.pickup = id; o.kind = 'item';
    changed(); renderInspector();
    toast('Předmět „' + name + '“ vytvořen – co dělá, nastavíš v záložce Předměty', 'ok');
  }
  function duplicateObj(o) {
    const r = room();
    const c = JSON.parse(JSON.stringify(o));
    c.id = uniqueId(o.id, r.objects.map(x => x.id)); c.x += 20; c.y += 20;
    r.objects.push(c); ED.obj = c.id; changed(); renderInspector();
  }
  function deleteObj(o) {
    confirmDlg('Smazat objekt <b>' + BZ.esc(o.id) + '</b>?', () => {
      const r = room(); r.objects = r.objects.filter(x => x !== o); ED.obj = null; changed(); renderInspector();
    }, 'Smazat');
  }
  /** Přejmenuje objekt a opraví odkazy v akcích, které míří do té místnosti. */
  function renameObject(roomId, oid, nid) {
    const fix = (acts, ctxRoom) => (acts || []).forEach(a => {
      if (a.object === oid && String(a.room || ctxRoom) === roomId) a.object = nid;
    });
    const fixRules = (rules, ctxRoom) => (rules || []).forEach(r => fix(r.actions, r.room || ctxRoom));
    for (const [rid, r] of Object.entries(ED.data.rooms)) {
      (r.exits || []).forEach(e => fix(e.actions, rid));
      fixRules(r.onEnter, rid);
      (r.objects || []).forEach(ob => { fixRules(ob.onClick, rid); fixRules(ob.onHover, rid); ((ob.terminal || {}).triggers || []).forEach(t => fix(t.actions, rid)); });
    }
    for (const it of Object.values(ED.data.items)) fixRules(it.uses, null);
  }

  /* ================= PŘEDMĚTY ================= */
  function itemPlaces(id) {
    const out = [];
    for (const [rid, r] of Object.entries(ED.data.rooms)) (r.objects || []).forEach(o => { if (o.pickup === id) out.push([rid, r, o]); });
    return out;
  }
  function renderItemList() {
    const q = $('itemSearch').value.toLowerCase();
    const ul = $('itemList'); ul.innerHTML = '';
    if (!ED.item || !ED.data.items[ED.item]) ED.item = Object.keys(ED.data.items)[0] || null;
    Object.entries(ED.data.items).forEach(([id, it]) => {
      if (q && !(id + ' ' + it.name).toLowerCase().includes(q)) return;
      const pl = itemPlaces(id);
      ul.append(h('li', { class: id === ED.item ? 'active' : '', onclick: () => { ED.item = id; renderItemsTab(); } },
        h('img', { class: 'icon-thumb', src: it.icon ? BZ.paths.image(it.icon) : '' }),
        h('div', { class: 'meta' }, h('div', { class: 'name' }, it.name || id),
          h('div', { class: 'sub' }, pl.length ? 'leží v #' + pl.map(p => p[0]).join(', #') : '⚠ nikde neleží'))));
    });
  }
  $('itemSearch').oninput = renderItemList;
  $('addItemBtn').onclick = () => {
    const name = (prompt('Název nového předmětu:') || '').trim(); if (!name) return;
    const id = uniqueId(name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, '_'), Object.keys(ED.data.items));
    ED.data.items[id] = { name, icon: '', hint: '', uses: [{ actions: [{ do: 'message', text: name + '.' }] }] };
    ED.item = id; changed(); renderItemsTab();
  };
  function renderItemsTab() {
    renderItemList();
    const f = $('itemForm'); f.innerHTML = '';
    const id = ED.item, it = ED.data.items[id];
    if (!it) { f.append(h('div', { class: 'empty' }, 'Žádný předmět. Přidej ho tlačítkem ＋.')); return; }
    const pl = itemPlaces(id);
    f.append(h('div', { class: 'room-head' }, h('div', { class: 'room-title' },
      it.icon ? h('img', { src: BZ.paths.image(it.icon), style: { width: '48px', height: '48px', borderRadius: '50%', background: '#000' } }) : null,
      h('input', { class: 'title-input', value: it.name || '', oninput: e => { it.name = e.target.value; changed(); } })),
      h('button', { class: 'danger', onclick: () => confirmDlg('Smazat předmět <b>' + BZ.esc(it.name) + '</b>?' + (pl.length ? '<br>Leží v místnostech: ' + pl.map(p => '#' + p[0]).join(', ') : ''), () => { delete ED.data.items[id]; ED.item = null; changed(); renderItemsTab(); }, 'Smazat') }, '🗑 Smazat')));
    f.append(UI.card('🎒 Předmět', null,
      UI.field('ID', h('input', {
        value: id, style: { fontFamily: 'Consolas, monospace' }, onchange: e => {
          const v = e.target.value.trim(); if (!v || v === id) return;
          if (ED.data.items[v]) { toast('Toto ID už existuje', 'err'); e.target.value = id; return; }
          renameItem(id, v); ED.item = v; changed(); renderItemsTab();
        },
      }), 'Změna ID opraví i všechny odkazy.'),
      UI.field('Ikona v inventáři', UI.imageField(it, 'icon', { onChange: () => renderItemsTab() }), 'Kulatá ikona (např. item_klic.png).'),
      UI.field('Popisek v inventáři', UI.text(it, 'hint', { area: true, rows: 2 }))));
    f.append(UI.card('📍 Kde se ve hře nachází', null,
      pl.length ? h('div', { class: 'add-row' }, pl.map(([rid, r, o]) => h('button', { class: 'small', onclick: () => ED.openRoom(rid, o.id) }, '#' + rid + ' ' + (r.name || '') + ' → ' + o.id + (o.hidden ? ' (skrytý)' : ''))))
        : h('div', null, h('div', { class: 'empty' }, 'Předmět zatím neleží v žádné místnosti (může ho dát jen akce).'),
          h('button', {
            class: 'small', onclick: () => {
              const r = ED.data.rooms[ED.room]; r.objects = r.objects || [];
              r.objects.push({ id: uniqueId(id, r.objects.map(x => x.id)), kind: 'item', image: it.icon || 'circle.png', x: 668, y: 600, w: 120, pickup: id, hint: it.hint || '' });
              changed(); ED.openRoom(ED.room, r.objects[r.objects.length - 1].id); toast('Položeno do místnosti #' + ED.room + ' – přesuň ho na správné místo', 'ok');
            },
          }, '＋ položit do místnosti #' + ED.room))));
    f.append(UI.card('✋ Použití předmětu', 'Co se stane, když hráč klikne na předmět v inventáři. Hra projde varianty shora dolů a použije první, která sedí (místnost + podmínky). Obecnou variantu „kdekoli“ dej proto na konec.',
      UI.rules(it, 'uses', { withRoom: true, defaultRoom: () => ED.room, addLabel: '＋ nastavit použití' })));
  }
  function renameItem(oid, nid) {
    const D = ED.data;
    D.items[nid] = D.items[oid]; delete D.items[oid];
    const keys = ['pickup', 'item', 'has', 'notHas', 'found'];
    const walk = x => {
      if (Array.isArray(x)) return x.forEach(walk);
      if (!x || typeof x !== 'object') return;
      keys.forEach(k => { if (x[k] === oid) x[k] = nid; });
      Object.values(x).forEach(walk);
    };
    walk(D.rooms); walk(D.items); walk(D.diary);
  }

  /* ================= DENÍK ================= */
  ED.diaryMode = 'all';
  const pages = () => (ED.data.diary = ED.data.diary || { pages: [] }).pages;
  function renderPageList() {
    const ul = $('pageList'); ul.innerHTML = '';
    pages().forEach((p, i) => ul.append(h('li', { class: i === ED.page ? 'active' : '', onclick: () => { ED.page = i; renderDiaryTab(); } },
      h('span', { class: 'pill' }, i + 1),
      h('div', { class: 'meta' }, h('div', { class: 'name' }, (p.title || '(bez názvu)') + (p.subtitle ? ' ' + p.subtitle : '')),
        h('div', { class: 'sub' }, p.when ? '🔒 ' + p.when.map(UI.describeCond).join(', ') : 'vždy viditelná')))));
  }
  $('addPageBtn').onclick = () => {
    pages().splice(ED.page + 1, 0, { title: 'Nový zápis', left: [{ text: 'Text zápisu...' }] });
    ED.page++; changed(); renderDiaryTab();
  };
  let diaryRefs = null, focusPara = null;
  function renderDiaryTab() {
    renderPageList();
    const f = $('pageForm'); f.innerHTML = '';
    const P = pages();
    if (!P.length) { f.append(h('div', { class: 'empty' }, 'Deník je prázdný. Přidej stránku tlačítkem ＋.')); return; }
    ED.page = Math.max(0, Math.min(ED.page, P.length - 1));
    const p = P[ED.page];

    // náhled knihy – vypadá stejně jako ve hře, dá se do něj přímo psát
    const sheet = h('div', { class: 'diary-preview' });
    diaryRefs = BZ.buildDiarySheet(sheet, ED.data.diary.background);
    diaryRefs.prev.onclick = () => { if (ED.page > 0) { ED.page--; renderDiaryTab(); } };
    diaryRefs.next.onclick = () => { if (ED.page < P.length - 1) { ED.page++; renderDiaryTab(); } };
    f.append(sheet);
    f.append(h('div', { class: 'diary-bar' },
      h('button', { class: 'small', disabled: ED.page === 0, onclick: diaryRefs.prev.onclick }, '◀ předchozí'),
      h('b', null, 'Stránka ' + (ED.page + 1) + ' / ' + P.length),
      h('button', { class: 'small', disabled: ED.page >= P.length - 1, onclick: diaryRefs.next.onclick }, 'další ▶'),
      h('span', { style: { width: '20px' } }),
      h('select', { style: { width: 'auto' }, onchange: e => { ED.diaryMode = e.target.value; renderDiaryPreview(); } },
        h('option', { value: 'all', selected: ED.diaryMode === 'all' }, '✎ upravovat (ukázat vše)'),
        h('option', { value: 'start', selected: ED.diaryMode === 'start' }, '🎮 jak to vidí hráč na začátku hry')),
      h('span', { class: 'help', style: { margin: 0 } }, 'Do stránky můžeš psát přímo kliknutím.')));
    renderDiaryPreview();

    // stránka
    const move = d => { const j = ED.page + d; if (j < 0 || j >= P.length) return; [P[ED.page], P[j]] = [P[j], P[ED.page]]; ED.page = j; changed(); renderDiaryTab(); };
    f.append(UI.card(['📄 Stránka ' + (ED.page + 1), h('span', { class: 'spacer' }),
      h('button', { class: 'small', onclick: () => move(-1) }, '▲ dříve'),
      h('button', { class: 'small', onclick: () => move(1) }, '▼ později'),
      h('button', { class: 'small', onclick: () => { P.splice(ED.page + 1, 0, JSON.parse(JSON.stringify(p))); ED.page++; changed(); renderDiaryTab(); } }, '⧉ duplikovat'),
      h('button', { class: 'small danger', onclick: () => confirmDlg('Smazat stránku „' + BZ.esc(p.title) + '“?', () => { P.splice(ED.page, 1); changed(); renderDiaryTab(); }, 'Smazat') }, '🗑')], null,
      UI.field('Nadpis', UI.text(p, 'title', { onInput: () => renderPageList() })),
      UI.field('Podnadpis', UI.text(p, 'subtitle', { placeholder: 'nepovinné, např. (2023-2030)' })),
      UI.field('Stránka se odemkne', UI.conditions(p, 'when', { emptyText: 'hned od začátku hry' }), 'Dokud podmínka neplatí, hráč vidí jen „???“. Typicky: hráč navštívil místnost…'),
      UI.field('Obrázek vpravo', UI.imageField(p, 'image', { emptyText: 'bez obrázku' }), 'Zobrazí se na pravé straně, pokud tam není text.')));
    f.append(UI.card('◧ Levá strana – odstavce', 'Každý odstavec může mít vlastní podmínku – objeví se až později (např. po návštěvě místnosti nebo nalezení předmětu).', paraList(p, 'left')));
    f.append(UI.card('◨ Pravá strana – odstavce', 'Když je prázdná, zobrazí se obrázek.', paraList(p, 'right')));
  }
  function paraList(p, side) {
    const box = h('div');
    const draw = () => {
      box.innerHTML = '';
      const list = p[side] || [];
      list.forEach((l, i) => {
        const move = d => { const j = i + d; if (j < 0 || j >= list.length) return; [list[i], list[j]] = [list[j], list[i]]; changed(); draw(); };
        box.append(h('div', { class: 'para-row' + (focusPara === side + i ? ' focus' : ''), 'data-para': side + i },
          h('div', { class: 'row-head' }, h('b', null, 'Odstavec ' + (i + 1)), l.when ? h('span', { class: 'pill warn' }, 'podmíněný') : h('span', { class: 'pill ok' }, 'vždy'),
            h('span', { style: { flex: 1 } }),
            h('button', { class: 'icon', onclick: () => move(-1) }, '▲'), h('button', { class: 'icon', onclick: () => move(1) }, '▼'),
            h('button', { class: 'icon', onclick: () => { list.splice(i, 1); if (!list.length) delete p[side]; changed(); draw(); } }, '✕')),
          UI.html(l, 'text', { rows: 3, keep: true }),
          h('div', { class: 'rule-sec' }, 'Zobrazit když'),
          UI.conditions(l, 'when', { emptyText: 'vždy' })));
      });
      box.append(h('div', { class: 'add-row' },
        h('button', { class: 'small', onclick: () => { (p[side] = p[side] || []).push({ text: '' }); changed(); draw(); } }, '＋ odstavec'),
        h('button', { class: 'small', onclick: () => { (p[side] = p[side] || []).push({ text: '', when: [{ visited: ED.room }] }); changed(); draw(); } }, '＋ odstavec, který se objeví po návštěvě místnosti')));
    };
    draw();
    return box;
  }
  function renderDiaryPreview() {
    if (!diaryRefs || ED.tab !== 'diary') return;
    const P = pages(); const p = P[ED.page]; if (!p) return;
    const ctx = ED.diaryMode === 'start' ? { flags: {}, visited: [String(ED.data.meta.startRoom)], found: [], inventory: [] } : null;
    const R = diaryRefs;
    R.no.textContent = (ED.page + 1) + '/' + P.length;
    R.prev.style.visibility = ED.page > 0 ? '' : 'hidden';
    R.next.style.visibility = ED.page < P.length - 1 ? '' : 'hidden';
    if (R.a.contains(document.activeElement) || R.b.contains(document.activeElement)) return; // nepřepisovat při psaní
    if (ctx) { const x = BZ.diaryPageHtml(p, ctx); R.a.innerHTML = x.left; R.b.innerHTML = x.right; return; }
    // editovatelná podoba
    R.a.innerHTML = ''; R.b.innerHTML = '';
    const ed = (obj, key, tag, cls) => {
      const el = h(tag, { class: cls || '', contentEditable: 'true', spellcheck: false, html: obj[key] || '' });
      el.addEventListener('input', () => { obj[key] = el.innerHTML.replace(/<div>/g, '<br>').replace(/<\/div>/g, '').replace(/&nbsp;/g, ' '); changed({ preview: false }); });
      el.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); document.execCommand('insertLineBreak'); } });
      el.addEventListener('paste', e => { e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain')); });
      el.addEventListener('blur', () => setTimeout(() => {
        if (!diaryRefs || (!diaryRefs.a.contains(document.activeElement) && !diaryRefs.b.contains(document.activeElement))) renderDiaryTab();
      }, 0));
      return el;
    };
    const h1 = h('h1');
    h1.append(ed(p, 'title', 'span'));
    if (p.subtitle) h1.append(ed(p, 'subtitle', 'small'));
    R.a.append(h1);
    const paras = (side, box) => (p[side] || []).forEach((l, i) => {
      const el = ed(l, 'text', 'span', 'para' + (l.when ? ' cond' : ''));
      el.title = l.when ? 'Zobrazí se, když: ' + l.when.map(UI.describeCond).join(' a ') : 'Zobrazí se vždy';
      el.addEventListener('focus', () => {
        focusPara = side + i;
        document.querySelectorAll('.para-row').forEach(r => r.classList.toggle('focus', r.dataset.para === focusPara));
        const row = document.querySelector('.para-row[data-para="' + focusPara + '"]'); if (row) row.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      });
      box.append(el);
    });
    paras('left', R.a);
    if ((p.right || []).length) paras('right', R.b);
    else if (p.image) R.b.append(h('img', { src: BZ.paths.image(p.image) }));
    else R.b.append(h('span', { class: 'empty-side' }, '(prázdná strana – přidej odstavec nebo obrázek níže)'));
    if (!BZ.pageUnlocked(p, { flags: {}, visited: [], found: [], inventory: [] }) && p.when) R.a.prepend(h('div', { class: 'empty-side', style: { marginBottom: '4px' } }, '🔒 ' + p.when.map(UI.describeCond).join(', ')));
  }

  /* ================= KONTROLA ================= */
  function computeIssues() {
    const D = ED.data, out = [];
    const imgs = new Set(ED.assets.images), snds = new Set(ED.assets.sounds), mus = new Set(ED.assets.music);
    const add = (lvl, text, go) => out.push({ lvl, text, go });
    const rooms = D.rooms;
    if (!rooms[D.meta.startRoom]) add('err', 'Úvodní místnost „' + D.meta.startRoom + '“ neexistuje.', () => showTab('settings'));
    // dosažitelnost
    const reach = new Set(); const q = [String(D.meta.startRoom)];
    const targets = r => {
      const t = [];
      (r.exits || []).forEach(e => { if (e.to) t.push(String(e.to)); (e.actions || []).forEach(a => { if (a.do === 'goto') t.push(String(a.room)); if (a.do === 'death') t.push(String(D.meta.deathRoom)); }); });
      const rs = [].concat(r.onEnter || [], ...(r.objects || []).map(o => [].concat(o.onClick || [], ((o.terminal || {}).triggers || []))));
      rs.forEach(x => (x.actions || []).forEach(a => { if (a.do === 'goto') t.push(String(a.room)); if (a.do === 'death') t.push(String(D.meta.deathRoom)); }));
      return t;
    };
    Object.values(D.items).forEach(it => (it.uses || []).forEach(u => (u.actions || []).forEach(a => { if (a.do === 'goto') q.push(String(a.room)); if (a.do === 'death') q.push(String(D.meta.deathRoom)); })));
    while (q.length) {
      const id = q.pop();
      if (reach.has(id) || !rooms[id]) continue;
      reach.add(id);
      targets(rooms[id]).forEach(t => { if (!reach.has(t)) q.push(t); });
    }
    for (const [id, r] of Object.entries(rooms)) {
      const go = (objId) => () => ED.openRoom(id, objId);
      const nm = '#' + id + ' ' + (r.name || '');
      if (!reach.has(id)) add('warn', nm + ': místnost je nedostupná – nevede do ní žádná cesta.', go());
      if (!r.image) add('warn', nm + ': chybí obrázek scény.', go());
      else if (!imgs.has(r.image)) add('err', nm + ': obrázek „' + r.image + '“ neexistuje.', go());
      if (r.music && !mus.has(r.music)) add('err', nm + ': hudba „' + r.music + '“ neexistuje.', go());
      if (!(r.exits || []).length && id !== String(D.meta.deathRoom)) add('warn', nm + ': z místnosti nevede žádná cesta (slepá ulička).', go());
      (r.exits || []).forEach(e => {
        if (e.to && !rooms[e.to]) add('err', nm + ': cesta „' + e.label + '“ vede do neexistující místnosti „' + e.to + '“.', go());
        if (!e.to && !(e.actions || []).length) add('warn', nm + ': cesta „' + e.label + '“ nikam nevede.', go());
      });
      const ids = new Set();
      (r.objects || []).forEach(o => {
        if (ids.has(o.id)) add('err', nm + ': dva objekty mají stejné ID „' + o.id + '“.', go(o.id)); ids.add(o.id);
        if (o.image && !imgs.has(o.image)) add('err', nm + ': objekt „' + o.id + '“ má neexistující obrázek „' + o.image + '“.', go(o.id));
        if ((o.kind === 'item' || o.kind === 'decor') && !o.image) add('err', nm + ': objekt „' + o.id + '“ nemá obrázek.', go(o.id));
        if (o.pickup && !D.items[o.pickup]) add('err', nm + ': objekt „' + o.id + '“ dává neexistující předmět „' + o.pickup + '“.', go(o.id));
        [o.hoverSound, o.clickSound].forEach(s => { if (s && !snds.has(s)) add('warn', nm + ': zvuk „' + s + '“ neexistuje.', go(o.id)); });
        if (o.note) add('info', nm + ': ' + o.id + ' – ' + o.note, go(o.id));
      });
    }
    // akce odkazující na neexistující věci
    const checkActs = (acts, ctxRoom, where, go) => (acts || []).forEach(a => {
      const rid = String(a.room != null && a.room !== '' ? a.room : ctxRoom || '');
      const r = rooms[rid];
      if ('object' in a && r && !(r.objects || []).some(o => o.id === a.object)) add('err', where + ': akce „' + UI.describeAction(a) + '“ míří na neexistující objekt „' + a.object + '“ v #' + rid + '.', go);
      if ('exit' in a && r && !(r.exits || []).some(e => e.id === a.exit)) add('err', where + ': akce „' + UI.describeAction(a) + '“ míří na neexistující východ „' + a.exit + '“ v #' + rid + '.', go);
      if (a.item && !D.items[a.item]) add('err', where + ': akce odkazuje na neexistující předmět „' + a.item + '“.', go);
      if (a.image && !imgs.has(a.image)) add('err', where + ': obrázek „' + a.image + '“ neexistuje.', go);
      if (a.do === 'sound' && a.file && !snds.has(a.file)) add('warn', where + ': zvuk „' + a.file + '“ neexistuje.', go);
      if (a.do === 'goto' && !rooms[a.room]) add('err', where + ': přesun do neexistující místnosti „' + a.room + '“.', go);
      if (('object' in a || 'exit' in a) && !rid) add('warn', where + ': akce „' + UI.describeAction(a) + '“ nemá určenou místnost.', go);
    });
    for (const [id, r] of Object.entries(rooms)) {
      const go = () => ED.openRoom(id);
      (r.exits || []).forEach(e => checkActs(e.actions, id, '#' + id + ' cesta „' + e.label + '“', go));
      (r.onEnter || []).forEach(x => checkActs(x.actions, x.room || id, '#' + id + ' při vstupu', go));
      (r.objects || []).forEach(o => [].concat(o.onClick || [], o.onHover || [], ((o.terminal || {}).triggers || [])).forEach(x => checkActs(x.actions, x.room || id, '#' + id + ' ' + o.id, () => ED.openRoom(id, o.id))));
    }
    for (const [id, it] of Object.entries(D.items)) {
      const go = () => { ED.item = id; showTab('items'); };
      (it.uses || []).forEach(u => checkActs(u.actions, u.room, 'Předmět ' + it.name, go));
      if (it.icon && !imgs.has(it.icon)) add('err', 'Předmět ' + it.name + ': ikona „' + it.icon + '“ neexistuje.', go);
      if (!it.icon) add('warn', 'Předmět ' + it.name + ': nemá ikonu.', go);
      const given = JSON.stringify(D).includes('"item":"' + id + '"');
      if (!itemPlaces(id).length && !given) add('warn', 'Předmět ' + it.name + ': nikde neleží a žádná akce ho nedává.', go);
    }
    return out;
  }
  function updateIssueCount() {
    const n = computeIssues().filter(i => i.lvl !== 'info').length;
    $('issueCount').textContent = n || '';
  }
  function renderCheck() {
    const box = $('checkList'); box.innerHTML = '';
    const list = computeIssues();
    const order = { err: 0, warn: 1, info: 2 };
    list.sort((a, b) => order[a.lvl] - order[b.lvl]);
    box.append(h('h2', null, list.filter(i => i.lvl !== 'info').length ? '✅ Kontrola hry' : '✅ Kontrola hry – vše v pořádku 🎉'));
    box.append(h('p', { class: 'help' }, 'Editor hlídá chyby, které by hru rozbily: cesty do neexistujících místností, chybějící obrázky, předměty, které nejdou získat, nedostupné místnosti… Kliknutím přejdeš na místo chyby.'));
    const icons = { err: '⛔', warn: '⚠️', info: '💡' };
    list.forEach(i => box.append(h('div', { class: 'issue', onclick: i.go }, h('span', { class: 'lvl' }, icons[i.lvl]), h('span', null, i.text))));
  }

  /* ================= KONCE PŘÍBĚHU ================= */
  /** Doslov konce: odstavce, které se přidají jen když platí podmínka (např. osud robota). */
  function epilogueEd(e) {
    const box = h('div', { class: 'epilogue-ed' });
    const draw = () => {
      box.innerHTML = '';
      box.append(h('label', null, 'Doslov podle toho, co hráč zažil'));
      (e.epilogue || []).forEach((x, i) => box.append(h('div', { class: 'epi' },
        h('div', { class: 'epi-head' }, h('span', null, (i + 1) + '. odstavec – zobrazí se, když:'),
          h('button', { type: 'button', class: 'icon', title: 'Smazat odstavec', onclick: () => { e.epilogue.splice(i, 1); if (!e.epilogue.length) delete e.epilogue; changed({}); draw(); } }, '✕')),
        UI.conditions(x, 'when'), UI.html(x, 'text'))));
      box.append(h('div', { class: 'add-row' }, h('button', { type: 'button', class: 'small', onclick: () => { (e.epilogue = e.epilogue || []).push({ when: [], text: '' }); changed({}); draw(); } }, '＋ přidat odstavec doslovu')));
    };
    draw();
    return box;
  }

  function endingsCard() {
    const E = ED.data.endings = ED.data.endings || {};
    const box = h('div');
    const kinds = [['good', '🌅 dobrý'], ['twist', '🔁 zvrat'], ['bad', '💀 špatný'], ['neutral', '⚖️ neutrální']];
    const usedIn = id => {
      const out = [];
      const scan = (list, where) => (list || []).forEach(a => { if (a.do === 'ending' && a.ending === id) out.push(where); });
      Object.entries(ED.data.rooms).forEach(([rid, r]) => {
        (r.exits || []).forEach(e => scan(e.actions, '#' + rid + ' cesta „' + e.label + '“'));
        (r.objects || []).forEach(o => (o.onClick || []).forEach(u => scan(u.actions, '#' + rid + ' objekt ' + o.id)));
        (r.onEnter || []).forEach(u => scan(u.actions, '#' + rid + ' při vstupu'));
      });
      Object.entries(ED.data.items).forEach(([iid, it]) => (it.uses || []).forEach(u => scan(u.actions, 'předmět ' + (it.name || iid))));
      return out;
    };
    const draw = () => {
      box.innerHTML = '';
      Object.entries(E).forEach(([id, e]) => {
        const where = usedIn(id);
        box.append(h('div', { class: 'ending-ed' },
          h('div', { class: 'ending-ed-head' }, h('b', null, (e.title || id)), h('code', null, id),
            h('button', { type: 'button', class: 'icon', title: 'Smazat konec', onclick: () => confirmDlg('Smazat konec „' + BZ.esc(e.title || id) + '“?', () => { delete E[id]; changed({}); draw(); }, 'Smazat') }, '✕')),
          UI.field('Název', UI.text(e, 'title')),
          UI.field('Druh', UI.select(e, 'kind', kinds, { keep: true })),
          UI.field('Text', UI.html(e, 'text')),
          UI.field('Obrázek', UI.imageField(e, 'image')),
          UI.field('Hudba', UI.soundField(e, 'music', { type: 'music' })),
          epilogueEd(e),
          h('div', { class: 'help' }, where.length ? '🔗 Spouští ho: ' + where.join(', ') : '⚠️ Zatím ho nic nespouští – přidej akci „🏁 Konec příběhu“ k cestě, objektu nebo předmětu.')));
      });
      box.append(h('div', { class: 'add-row' }, h('button', { type: 'button', class: 'small', onclick: () => {
        let n = 1; while (E['konec' + n]) n++;
        E['konec' + n] = { title: 'Nový konec', kind: 'good', text: '' }; changed({}); draw();
      } }, '＋ přidat konec')));
    };
    draw();
    return UI.card('🏁 Konce příběhu', 'Závěrečné obrazovky hry. Hráč je spustí akcí „🏁 Konec příběhu“ a hra si pamatuje, které konce už našel (ukazuje se v menu).', box);
  }

  /* ================= NASTAVENÍ ================= */
  function renderSettings() {
    const m = ED.data.meta, f = $('settingsForm'); f.innerHTML = '';
    f.append(h('h2', null, '⚙️ Nastavení hry'));
    f.append(UI.card('Hra', null,
      UI.field('Název', UI.text(m, 'title')),
      UI.field('Verze', UI.text(m, 'version'), 'Ukazuje se vlevo dole ve hře.'),
      UI.field('Začíná v místnosti', UI.select(m, 'startRoom', UI.roomOptions(), { keep: true })),
      UI.field('Místnost smrti', UI.select(m, 'deathRoom', UI.roomOptions(), { keep: true }), 'Sem hra přejde při akci „Smrt hráče“.'),
      UI.field('Zvuk smrti', UI.soundField(m, 'deathSound'), 'Krátká znělka, která zazní při smrti hrdiny (hudba se mezitím ztiší).'),
      UI.field('Hudba v menu', UI.soundField(m, 'startMusic', { type: 'music' })),
      UI.field('Hudba „O hře“', UI.soundField(m, 'aboutMusic', { type: 'music' })),
      UI.field('Efekt', UI.check(m, 'sparks', 'Jiskřičky v úvodu'), 'Oranžové jiskry vylétající ze spodní části okna v úvodním menu, jako ve staré verzi. Ve hře se nezobrazují (tam jsou efekty místností).'),
      UI.field('Předměty k sebrání', UI.h('label', { class: 'chk', style: { color: 'var(--fg)' } },
        UI.h('input', { type: 'checkbox', checked: m.itemSparkles !== false, onchange: e => { if (e.target.checked) delete m.itemSparkles; else m.itemSparkles = false; ED.changed && ED.changed(); } }),
        'Zvýraznit třpytem a září'), 'Předměty, které jde sebrat, jemně září a probleskují u nich hvězdičky, aby je hráč přehlédl jen těžko.'),
      UI.field('Obrázek deníku', UI.imageField(ED.data.diary = ED.data.diary || { pages: [] }, 'background'))));
    f.append(endingsCard());
    if (window.EDVoice) f.append(EDVoice.settingsCard());
    f.append(UI.card('Chat s AI (terminály)', 'Na webovém serveru s PHP hra posílá dotazy na tento skript. Bez serveru (z disku) se použijí offline odpovědi.',
      UI.field('Adresa skriptu', UI.text(m, 'chatEndpoint', { mono: true, placeholder: 'api/erebus.php' }))));
    f.append(UI.card('Počítadlo návštěv', 'Na webu s PHP se vlevo dole ukazuje počet návštěv (každá návštěva se započítá jednou). Z disku se nezobrazuje. Prázdné = vypnuto.',
      UI.field('Adresa skriptu', UI.text(m, 'counterEndpoint', { mono: true, placeholder: 'api/counter.php' }))));
    f.append(UI.card('☕ Buy Me a Coffee', 'Tlačítko pro podporu vpravo dole ve hře (při testování z editoru se nezobrazuje). Prázdné ID = vypnuto.',
      UI.field('Účet (ID)', UI.text(m, 'buyMeACoffee', { mono: true, placeholder: 'kopeckyk' })),
      UI.field('Text v okně', UI.text(m, 'buyMeACoffeeText'))));
    f.append(UI.card('Soubory', null,
      h('div', { class: 'add-row' },
        h('button', { onclick: chooseFolder }, '📁 Vybrat složku projektu'),
        h('button', { onclick: download }, '⬇ Stáhnout game.js'),
        h('button', {
          onclick: async () => {
            try {
              const [fh] = await window.showOpenFilePicker({ types: [{ description: 'game.js', accept: { 'text/javascript': ['.js', '.json'] } }] });
              const txt = await (await fh.getFile()).text();
              const json = JSON.parse(txt.replace(/^\s*window\.GAME_DATA\s*=\s*/, '').replace(/;\s*$/, ''));
              if (!json.rooms) throw new Error('Soubor neobsahuje data hry');
              ED.data = json; changed(); afterDataSwap(); toast('Načteno ze souboru', 'ok');
            } catch (e) { if (e.name !== 'AbortError') toast('Načtení selhalo: ' + e.message, 'err'); }
          },
        }, '⬆ Načíst game.js (např. ze zálohy)')),
      h('p', { class: 'help' }, 'Při každém uložení se předchozí verze zálohuje do data/zalohy/ (posledních 40).')));
    f.append(UI.card('Klávesové zkratky', null, h('div', { html:
      '<kbd>Ctrl</kbd>+<kbd>S</kbd> uložit · <kbd>Ctrl</kbd>+<kbd>Z</kbd> zpět · <kbd>Ctrl</kbd>+<kbd>Y</kbd> znovu · <kbd>Ctrl</kbd>+<kbd>Enter</kbd> vyzkoušet místnost<br>' +
      'Ve scéně: <kbd>←↑→↓</kbd> posun o 1 px, se <kbd>Shift</kbd> o 10 px · <kbd>Del</kbd> smazat · <kbd>Ctrl</kbd>+<kbd>D</kbd> duplikovat · <kbd>Esc</kbd> zrušit výběr · tažení se <kbd>Shift</kbd> jen vodorovně/svisle' })));
  }

  /* ================= spuštění hry z editoru ================= */
  function play(roomId) {
    const url = 'index.html?preview=1' + (roomId ? '&room=' + encodeURIComponent(roomId) : '');
    window.open(url, 'beznadej-test');
  }
  window.addEventListener('message', e => {
    if (e.data && e.data.type === 'bz-preview-ready') e.source.postMessage({ type: 'bz-preview-data', data: ED.data }, '*');
  });
  $('playBtn').onclick = () => play(null);
  $('testRoomBtn').onclick = () => play(ED.room);

  /* ================= klávesy a tlačítka ================= */
  $('saveBtn').onclick = save;
  $('folderBtn').onclick = chooseFolder;
  $('undoBtn').onclick = undo;
  $('redoBtn').onclick = redo;
  document.addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    const typing = e.target.matches('input, textarea, select, [contenteditable="true"]');
    if ((e.ctrlKey || e.metaKey) && k === 's') { e.preventDefault(); save(); return; }
    if ((e.ctrlKey || e.metaKey) && k === 'enter') { e.preventDefault(); play(ED.tab === 'rooms' ? ED.room : null); return; }
    if (typing) return;
    if ((e.ctrlKey || e.metaKey) && k === 'z' && !e.shiftKey) { e.preventDefault(); undo(); return; }
    if ((e.ctrlKey || e.metaKey) && (k === 'y' || (k === 'z' && e.shiftKey))) { e.preventDefault(); redo(); return; }
    if (ED.tab !== 'rooms') return;
    const o = sel();
    if (e.key === 'Escape') { selectObj(null); return; }
    if (!o) return;
    if ((e.ctrlKey || e.metaKey) && k === 'd') { e.preventDefault(); duplicateObj(o); return; }
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); deleteObj(o); return; }
    const step = e.shiftKey ? 10 : 1;
    const mv = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (mv) { e.preventDefault(); o.x += mv[0]; o.y += mv[1]; changed(); updateInspectorNums(); }
  });
  window.addEventListener('beforeunload', e => { if (ED.dirty) { e.preventDefault(); e.returnValue = ''; } });

  /* ================= start ================= */
  (async function init() {
    // obnovení neuloženého konceptu
    try {
      const d = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null');
      if (d && d.json !== fileSnapshot) {
        const b = $('banner'); b.hidden = false;
        b.append('💾 Máš neuložené změny z ' + new Date(d.time).toLocaleString('cs-CZ') + '. ',
          h('button', { class: 'primary small', onclick: () => { ED.data = JSON.parse(d.json); b.hidden = true; afterDataSwap(); toast('Koncept obnoven – nezapomeň uložit', 'ok'); } }, 'Obnovit'),
          h('button', { class: 'small', onclick: () => { clearDraft(); b.hidden = true; } }, 'Zahodit'));
      }
    } catch (e) { }
    if (!window.showDirectoryPicker) {
      const b = $('banner'); b.hidden = false;
      b.append('⚠️ Tento prohlížeč neumí ukládat přímo do složky. Pro pohodlné ukládání otevři editor v Chrome nebo Edge.');
    }
    try {
      const dir = await idb.get('dir');
      if (dir) { ED.dir = dir; if (await hasPerm(dir, false)) await scanAssets(); }
    } catch (e) { }
    updateStatus(); updateUndoBtns();
    renderTab();
  })();
})();
