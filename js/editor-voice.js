/* Beznaděj editor – namluvení popisů místností přes ElevenLabs.
 *
 * - API klíč je JEN v tomto prohlížeči (localStorage editoru). Do data/game.js se nikdy neukládá,
 *   hra ho nepotřebuje – přehrává hotové MP3 z assets/voices/.
 * - Nastavení hlasu (ID hlasu, model, stabilita…) je v meta.tts – to tajné není.
 * - Místnost: room.voice = { file, hash } pro hlavní popis, room.voiceAlt = [...] pro popisy měněné akcí
 *   „Změnit popis místnosti“. hash = otisk čistého textu (BZ.voiceHash) → editor pozná, že se text změnil.
 */
(function () {
  'use strict';
  const KEY_LS = 'beznadej.editor.elevenlabs.key';
  const API = 'https://api.elevenlabs.io/v1';
  const DEFAULT_MODEL = 'eleven_v4';
  const MODELS = [
    ['eleven_v4', 'Eleven v4 – nejnovější, nejvýraznější (doporučeno)'],
    ['eleven_v4_turbo', 'Eleven v4 Turbo – rychlejší varianta v4'],
    ['eleven_v3', 'Eleven v3'],
    ['eleven_multilingual_v2', 'Multilingual v2'],
    ['eleven_turbo_v2_5', 'Turbo v2.5 – rychlejší, levnější'],
    ['eleven_flash_v2_5', 'Flash v2.5 – nejrychlejší, nejlevnější'],
  ];
  const h = (...a) => UI.h(...a);
  const ED = () => window.ED;
  const D = () => window.ED.data;
  const tts = () => (D().meta.tts = D().meta.tts || { model: DEFAULT_MODEL, stability: 0.5, similarity: 0.75 });
  const curModel = () => tts().model || DEFAULT_MODEL;
  // nahrávka bez údaje o modelu vznikla starším Multilingual v2
  const recModel = rec => rec.model || 'eleven_multilingual_v2';

  const V = window.EDVoice = {};
  const KEY_FILE = 'eleven_new.key';   // soubor s klíčem ve složce projektu (na web se nesmí dostat – viz .htaccess)
  let fileKey = '';
  V.keySource = () => localStorage.getItem(KEY_LS) ? 'browser' : (fileKey ? 'file' : '');
  V.getKey = () => localStorage.getItem(KEY_LS) || fileKey || '';
  /** Načte klíč ze souboru eleven_new.key ve složce projektu (bez ptaní na povolení, pokud ještě není). */
  V.loadKeyFile = async function (ask) {
    const ed = window.ED;
    if (fileKey || !ed || !ed.dir) return !!fileKey;
    try {
      if (!(await ed.hasPerm(ed.dir, !!ask))) return false;
      const t = await (await (await ed.dir.getFileHandle(KEY_FILE)).getFile()).text();
      fileKey = t.trim();
    } catch (e) { }
    return !!fileKey;
  };
  V.setKey = k => { if (k) localStorage.setItem(KEY_LS, k.trim()); else localStorage.removeItem(KEY_LS); };

  /* ---------- texty, které se v místnosti můžou objevit ---------- */
  /** [{html, main}] – hlavní popis + všechny „Změnit popis místnosti“, které míří do této místnosti */
  V.variants = function (roomId) {
    const r = D().rooms[roomId]; if (!r) return [];
    const out = [{ html: r.description || '', main: true }];
    const seen = new Set([BZ.voiceHash(r.description)]);
    const walk = (x, ctx) => {
      if (!x || typeof x !== 'object') return;
      if (Array.isArray(x)) { x.forEach(y => walk(y, ctx)); return; }
      if (x.room != null && x.room !== '' && Array.isArray(x.actions)) ctx = String(x.room);
      if (x.do === 'setDescription') {
        const target = (x.room != null && x.room !== '') ? String(x.room) : ctx;
        if (target === String(roomId) && BZ.plainText(x.text)) {
          const hs = BZ.voiceHash(x.text);
          if (!seen.has(hs)) { seen.add(hs); out.push({ html: x.text, main: false }); }
        }
      }
      for (const k in x) if (k !== 'voice' && k !== 'voiceAlt') walk(x[k], ctx);
    };
    Object.entries(D().rooms).forEach(([id, room]) => walk(room, id));
    walk(D().items, null);
    return out;
  };
  /** stav nahrávky pro text: 'ok' | 'stale' (text se změnil) | 'none' | 'empty' */
  V.status = function (roomId, v) {
    const r = D().rooms[roomId];
    if (!BZ.plainText(v.html)) return { st: 'empty' };
    if (v.main) {
      if (!r.voice || !r.voice.file) return { st: 'none' };
      if (r.voice.hash !== BZ.voiceHash(v.html)) return { st: 'stale', rec: r.voice };
      return recModel(r.voice) === curModel() ? { st: 'ok', rec: r.voice } : { st: 'model', rec: r.voice };
    }
    const rec = (r.voiceAlt || []).find(a => a.hash === BZ.voiceHash(v.html));
    if (!rec) return { st: 'none' };
    return recModel(rec) === curModel() ? { st: 'ok', rec } : { st: 'model', rec };
  };

  /* ---------- ElevenLabs ---------- */
  async function api(path, opts) {
    if (!V.getKey()) await V.loadKeyFile(true);
    const key = V.getKey();
    if (!key) throw new Error('Chybí API klíč ElevenLabs (Nastavení → Hlas).');
    const res = await fetch(API + path, Object.assign({}, opts, { headers: Object.assign({ 'xi-api-key': key }, (opts && opts.headers) || {}) }));
    if (!res.ok) {
      let msg = res.status + ' ' + res.statusText;
      try { const j = await res.json(); msg = (j.detail && (j.detail.message || j.detail.status || JSON.stringify(j.detail))) || msg; } catch (e) { }
      if (res.status === 401) msg = 'Neplatný API klíč (' + msg + ')';
      throw new Error(msg);
    }
    return res;
  }
  V.listVoices = async function () {
    const j = await (await api('/voices')).json();
    return (j.voices || []).map(v => ({ id: v.voice_id, name: v.name, info: [v.labels && v.labels.gender, v.labels && v.labels.accent, v.category].filter(Boolean).join(', ') }));
  };
  async function synth(text) {
    const t = tts();
    if (!t.voiceId) throw new Error('Nejdřív vyber hlas (Nastavení → Hlas).');
    const body = {
      text, model_id: curModel(),
      voice_settings: { stability: num(t.stability, .5), similarity_boost: num(t.similarity, .75), style: num(t.style, 0), use_speaker_boost: true },
    };
    if (t.speed && t.speed !== 1) body.voice_settings.speed = num(t.speed, 1);
    if (/^eleven_(multilingual_v2|turbo_v2_5|flash_v2_5)$/.test(body.model_id)) body.language_code = 'cs';
    const res = await api('/text-to-speech/' + encodeURIComponent(t.voiceId) + '?output_format=mp3_44100_128', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'audio/mpeg' }, body: JSON.stringify(body),
    });
    return await res.blob();
  }
  const num = (v, d) => (v === '' || v == null || isNaN(+v)) ? d : +v;

  /* ---------- soubory ---------- */
  async function voicesDir(create) {
    const ed = ED();
    if (!ed.dir && !(await ed.chooseFolder())) throw new Error('Není vybraná složka projektu.');
    if (!(await ed.hasPerm(ed.dir, true))) throw new Error('Bez povolení zápisu do složky nelze uložit nahrávku.');
    const assets = await ed.dir.getDirectoryHandle('assets');
    return assets.getDirectoryHandle('voices', { create: !!create });
  }
  async function writeBlob(name, blob) {
    const dir = await voicesDir(true);
    const fh = await dir.getFileHandle(name, { create: true });
    const w = await fh.createWritable(); await w.write(blob); await w.close();
  }
  async function removeFile(name) { try { await (await voicesDir(false)).removeEntry(name); } catch (e) { } }

  /** Vygeneruje a uloží nahrávku pro text v místnosti. */
  V.generate = async function (roomId, v) {
    const text = BZ.plainText(v.html);
    if (!text) throw new Error('Popis je prázdný.');
    const blob = await synth(text);
    const r = D().rooms[roomId], hs = BZ.voiceHash(v.html);
    const safe = String(roomId).replace(/[^a-z0-9_-]/gi, '_');
    if (v.main) {
      const file = 'room_' + safe + '.mp3';
      await writeBlob(file, blob);
      r.voice = { file, hash: hs, chars: text.length, model: curModel() };
    } else {
      const file = 'room_' + safe + '_' + hs + '.mp3';
      await writeBlob(file, blob);
      r.voiceAlt = (r.voiceAlt || []).filter(a => a.hash !== hs);
      r.voiceAlt.push({ file, hash: hs, chars: text.length, model: curModel() });
    }
    V.cleanup(roomId);
    ED().changed();
    lastBlob[roomId + '|' + hs] = URL.createObjectURL(blob);
    return text.length;
  };
  /** Odstraní nahrávky variant, které už v datech neexistují. */
  V.cleanup = function (roomId) {
    const r = D().rooms[roomId]; if (!r || !r.voiceAlt) return;
    const live = new Set(V.variants(roomId).filter(v => !v.main).map(v => BZ.voiceHash(v.html)));
    const dead = r.voiceAlt.filter(a => !live.has(a.hash));
    if (!dead.length) return;
    dead.forEach(a => removeFile(a.file));
    r.voiceAlt = r.voiceAlt.filter(a => live.has(a.hash));
    if (!r.voiceAlt.length) delete r.voiceAlt;
  };
  V.removeMain = async function (roomId) {
    const r = D().rooms[roomId]; if (!r.voice) return;
    await removeFile(r.voice.file).catch(() => { });
    delete r.voice; ED().changed();
  };

  /* ---------- přehrávání v editoru ---------- */
  const lastBlob = {};
  let player = null, playingBtn = null;
  function stop() { if (player) { player.pause(); player = null; } if (playingBtn) { playingBtn.textContent = '▶ Přehrát'; playingBtn = null; } }
  V.play = async function (roomId, rec, btn) {
    if (player && playingBtn === btn) { stop(); return; }
    stop();
    let url = lastBlob[roomId + '|' + rec.hash];
    if (!url && ED().dir) {
      try { url = URL.createObjectURL(await (await (await voicesDir(false)).getFileHandle(rec.file)).getFile()); } catch (e) { }
    }
    if (!url) url = BZ.paths.voice(rec.file) + '?v=' + rec.hash;
    player = new Audio(url); playingBtn = btn;
    if (btn) btn.textContent = '⏹ Zastavit';
    player.addEventListener('ended', stop);
    player.play().catch(e => { stop(); ED().toast('Nahrávku nejde přehrát: ' + e.message, 'err'); });
  };

  /* ---------- panel u popisu místnosti ---------- */
  const ST = {
    ok: ['✓ namluveno', 'ok'], stale: ['⚠ text se změnil – přegeneruj', 'warn'], model: ['⚠ namluveno jiným modelem – přegeneruj', 'warn'],
    none: ['— zatím bez hlasu', 'muted'], empty: ['(prázdný popis)', 'muted'],
  };
  V.panel = function (roomId) {
    const box = h('div', { class: 'voice-panel' });
    const draw = () => {
      box.innerHTML = '';
      const vars = V.variants(roomId);
      vars.forEach(v => {
        const s = V.status(roomId, v);
        const lbl = ST[s.st];
        const gen = h('button', { class: 'small' + (s.st === 'stale' || s.st === 'none' || s.st === 'model' ? ' primary' : ''), disabled: s.st === 'empty' },
          s.st === 'none' ? '🗣 Vygenerovat' : '🗣 Přegenerovat');
        gen.onclick = async () => {
          if (!V.getKey()) await V.loadKeyFile(true);
          if (!V.getKey() || !tts().voiceId) { ED().toast('Nejdřív v Nastavení zadej klíč ElevenLabs a vyber hlas.', 'err'); ED().showTab('settings'); return; }
          gen.disabled = true; gen.textContent = '⏳ Generuji…';
          try { const n = await V.generate(roomId, v); ED().toast('🗣 Hlas vygenerován (' + n + ' znaků). Ulož hru (Ctrl+S).', 'ok'); }
          catch (e) { ED().toast('Generování selhalo: ' + e.message, 'err'); }
          draw();
        };
        const play = s.rec ? h('button', { class: 'small' }, '▶ Přehrát') : null;
        if (play) play.onclick = () => V.play(roomId, s.rec, play);
        box.append(h('div', { class: 'voice-row' },
          h('span', { class: 'voice-what' }, v.main ? 'Popis' : 'Změněný popis: „' + BZ.plainText(v.html).slice(0, 40) + '…“'),
          h('span', { class: 'voice-st ' + lbl[1] }, lbl[0]),
          gen, play));
      });
    };
    draw();
    box._redraw = draw;
    return box;
  };

  /* ---------- hromadné generování ---------- */
  V.todo = function () {
    const list = [];
    Object.keys(D().rooms).forEach(id => V.variants(id).forEach(v => {
      const s = V.status(id, v).st;
      if (s === 'none' || s === 'stale' || s === 'model') list.push({ id, v, chars: BZ.plainText(v.html).length, st: s });
    }));
    return list;
  };
  V.generateAll = async function (onProgress) {
    const list = V.todo();
    let done = 0, chars = 0;
    for (const t of list) {
      onProgress && onProgress(done, list.length, t);
      try { chars += await V.generate(t.id, t.v); }
      catch (e) { ED().toast('Místnost #' + t.id + ': ' + e.message, 'err'); if (/klíč|401|quota|credits/i.test(e.message)) break; }
      done++;
    }
    onProgress && onProgress(done, list.length, null);
    return { done, total: list.length, chars };
  };

  /* ---------- karta v Nastavení ---------- */
  V.settingsCard = function () {
    const t = tts();
    const keyIn = h('input', { type: 'password', value: localStorage.getItem(KEY_LS) || '', placeholder: 'sk_…  (nebo nech prázdné a použije se soubor ' + KEY_FILE + ')', autocomplete: 'off', style: { flex: 1 } });
    const keyInfo = h('div', { class: 'voice-st muted', style: { marginTop: '4px' } });
    const showSrc = () => { const src = V.keySource(); keyInfo.textContent = src === 'browser' ? '✓ Klíč je uložený v tomto prohlížeči.' : src === 'file' ? '✓ Klíč načten ze souboru ' + KEY_FILE + ' ve složce projektu.' : 'Klíč zatím není – vlož ho sem, nebo připoj složku projektu se souborem ' + KEY_FILE + '.'; keyInfo.className = 'voice-st ' + (src ? 'ok' : 'warn'); };
    showSrc(); V.loadKeyFile(false).then(showSrc);
    keyIn.onchange = () => { V.setKey(keyIn.value); showSrc(); ED().toast(keyIn.value ? 'Klíč uložen jen v tomto prohlížeči.' : 'Klíč z prohlížeče smazán.', 'ok'); };
    const showKey = h('button', { class: 'small', onclick: () => { keyIn.type = keyIn.type === 'password' ? 'text' : 'password'; } }, '👁');

    const voiceSel = h('select', { style: { flex: 1 } });
    const fillVoices = list => {
      voiceSel.innerHTML = '';
      voiceSel.append(h('option', { value: '' }, list ? '— vyber hlas —' : (t.voiceId ? (t.voiceName || t.voiceId) : '— nejdřív načti hlasy —')));
      if (!list && t.voiceId) voiceSel.firstChild.value = t.voiceId;
      (list || []).forEach(v => voiceSel.append(h('option', { value: v.id, selected: v.id === t.voiceId }, v.name + (v.info ? ' (' + v.info + ')' : ''))));
    };
    fillVoices(null);
    voiceSel.onchange = () => {
      t.voiceId = voiceSel.value || undefined;
      t.voiceName = voiceSel.value ? voiceSel.selectedOptions[0].textContent.replace(/ \(.*\)$/, '') : undefined;
      ED().changed();
    };
    const loadBtn = h('button', { class: 'small' }, '⟳ Načíst hlasy z účtu');
    loadBtn.onclick = async () => {
      loadBtn.disabled = true; loadBtn.textContent = '⏳ Načítám…';
      try { const l = await V.listVoices(); fillVoices(l); ED().toast('Načteno ' + l.length + ' hlasů.', 'ok'); }
      catch (e) { ED().toast('Hlasy nejde načíst: ' + e.message, 'err'); }
      loadBtn.disabled = false; loadBtn.textContent = '⟳ Načíst hlasy z účtu';
    };

    const modelSel = h('select', { onchange: e => { t.model = e.target.value; ED().changed(); } },
      ...MODELS.map(([v, l]) => h('option', { value: v, selected: curModel() === v }, l)));

    const slider = (key, min, max, step, def, left, right) => {
      const out = h('span', { class: 'voice-val' }, String(num(t[key], def)));
      return h('div', { class: 'voice-slider' }, h('small', null, left),
        h('input', { type: 'range', min, max, step, value: num(t[key], def), oninput: e => { t[key] = +e.target.value; out.textContent = e.target.value; ED().changed(); } }),
        h('small', null, right), out);
    };

    const testIn = h('input', { type: 'text', value: 'Stojíš před budovou knihovny, centra poznání.', style: { flex: 1 } });
    const testBtn = h('button', { class: 'small' }, '▶ Vyzkoušet');
    testBtn.onclick = async () => {
      testBtn.disabled = true; testBtn.textContent = '⏳';
      try { const b = await synth(testIn.value); stop(); player = new Audio(URL.createObjectURL(b)); player.play(); }
      catch (e) { ED().toast(e.message, 'err'); }
      testBtn.disabled = false; testBtn.textContent = '▶ Vyzkoušet';
    };

    const todo = V.todo();
    const todoChars = todo.reduce((a, x) => a + x.chars, 0);
    const prog = h('span', { class: 'voice-st muted' }, todo.length ? `Chybí nebo je zastaralých ${todo.length} nahrávek (asi ${todoChars.toLocaleString('cs-CZ')} znaků).` : '✓ Všechny popisy jsou namluvené.');
    const allBtn = h('button', { class: 'primary', disabled: !todo.length }, '🗣 Vygenerovat chybějící a zastaralé');
    allBtn.onclick = async () => {
      if (!V.getKey()) await V.loadKeyFile(true);
      if (!V.getKey() || !t.voiceId) { ED().toast('Nejdřív zadej klíč a vyber hlas.', 'err'); return; }
      const td = V.todo(); if (!td.length) return;
      if (!confirm(`Vygenerovat ${td.length} nahrávek? Spotřebuje to zhruba ${td.reduce((a, x) => a + x.chars, 0).toLocaleString('cs-CZ')} znaků z kreditu ElevenLabs.`)) return;
      allBtn.disabled = true;
      const r = await V.generateAll((d, n, x) => { prog.textContent = x ? `⏳ ${d + 1}/${n} – místnost #${x.id}…` : `Hotovo ${d}/${n}.`; });
      prog.textContent = `✓ Vygenerováno ${r.done}/${r.total} (${r.chars.toLocaleString('cs-CZ')} znaků). Ulož hru (Ctrl+S).`;
      allBtn.disabled = !V.todo().length;
    };

    return UI.card('🗣️ Hlas – předčítání popisů (ElevenLabs)',
      'Popisy místností se namluví a ve hře je u popisu tlačítko 🔊 (nebo klávesa V). Klíč zůstává jen v tomto prohlížeči, do hry ani na web se neukládá.',
      UI.field('API klíč', h('div', null, h('div', { class: 'add-row' }, keyIn, showKey), keyInfo), 'Najdeš ho na elevenlabs.io → Profile → API Keys. Stačí oprávnění Text to Speech a Voices (čtení).'),
      UI.field('Hlas', h('div', { class: 'add-row' }, voiceSel, loadBtn)),
      UI.field('Model', modelSel),
      UI.field('Stabilita', slider('stability', 0, 1, .05, .5, 'živější', 'stálejší')),
      UI.field('Podobnost', slider('similarity', 0, 1, .05, .75, 'volnější', 'věrnější')),
      UI.field('Styl', slider('style', 0, 1, .05, 0, 'neutrální', 'výrazný'), 'Vyšší styl = víc emocí, ale delší generování.'),
      UI.field('Rychlost', slider('speed', .7, 1.2, .05, 1, 'pomaleji', 'rychleji')),
      UI.field('Zkouška', h('div', { class: 'add-row' }, testIn, testBtn), 'Jen přehraje, nic neukládá (spotřebuje pár znaků).'),
      UI.field('Všechny místnosti', h('div', null, allBtn, h('div', { style: { marginTop: '6px' } }, prog))));
  };
})();
