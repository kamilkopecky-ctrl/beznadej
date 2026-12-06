/* ===== Beznaděj – herní engine =====
 * Hra je řízena daty z data/game.js (window.GAME_DATA). Logika místností,
 * předmětů a jejich použití je popsaná "akcemi" (viz README.md).
 *
 * Parametry URL (pro testování z editoru):
 *   ?room=32           začne rovnou v místnosti 32 (bez ukládání postupu)
 *   &items=klic,klice  dá hráči předměty do inventáře
 *   &flags=a,b         nastaví příznaky
 *   &debug=1           zobrazí obrysy objektů a neviditelných oblastí
 *   ?preview=1         převezme neuložená data z otevřeného editoru
 */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const P = new URLSearchParams(location.search);
  const SAVE_KEY = 'beznadej.save.v1';
  const SETTINGS_KEY = 'beznadej.settings.v1';

  let D = window.GAME_DATA;
  let base, S;
  const testMode = P.has('room') || P.has('preview');
  const stage = $('stage');
  const fx = window.BZEffects ? new BZEffects($('fx')) : null;
  const music = $('music');

  let started = false;          // hráč už klikl (prohlížeč povolí zvuk)
  let currentMusic = null;
  let settings = { volume: 0.4, music: true, hints: true };
  try { Object.assign(settings, JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}')); } catch (e) { }
  let duckAudio = null, hoverAudio = null;
  let diaryIndex = 0;
  let busy = false;

  /* ---------------- stav hry ---------------- */
  function newState() {
    return { room: String(D.meta.startRoom), inventory: [], found: [], visited: [], flags: {}, ov: {}, chat: {} };
  }
  const R = id => D.rooms[id];
  const ovRoom = id => S.ov[id] || (S.ov[id] = { o: {}, e: {} });
  const ovObj = (r, o) => { const x = ovRoom(r); return x.o[o] || (x.o[o] = {}); };
  const ovExit = (r, e) => { const x = ovRoom(r); return x.e[e] || (x.e[e] = {}); };
  function objProp(r, obj, key) {
    const o = S.ov[r] && S.ov[r].o[obj.id];
    return (o && o[key] !== undefined) ? o[key] : obj[key];
  }
  function roomImage(id) { const o = S.ov[id]; return (o && o.image) || R(id).image; }
  function roomEffects(id) { const o = S.ov[id]; return (o && o.effects) || R(id).effects || []; }
  function roomDesc(id) { const o = S.ov[id]; return (o && o.description != null) ? o.description : R(id).description; }
  function exitVisible(r, ex) {
    const o = S.ov[r] && S.ov[r].e[ex.id];
    const hidden = (o && o.hidden !== undefined) ? o.hidden : !!ex.hidden;
    return !hidden && BZ.check(ex.when, S);
  }
  /* ---- ukládání: 2 sloty ----
   * 1) poslední pozice  – po každém kroku (smrt se neukládá, takže je to stav těsně před ní)
   * 2) pozice před 5 min – ze zásobníku průběžných snímků (každou minutu herního času, drží se 15 posledních)
   * Herní čas (S.playTime) běží jen když hráč hraje (okno je vidět), takže „před 5 min“ sedí i po pauze. */
  const HIST_KEY = SAVE_KEY + '.hist', HIST_EVERY = 60, OLD_AGE = 300, HIST_MAX = 15;
  const isDeathRoom = id => String(id) === String(D.meta.deathRoom || '100');
  function save() {
    if (testMode || !S || isDeathRoom(S.room)) return; // po smrti se pokračuje z poslední živé pozice
    S.savedAt = Date.now();
    const json = JSON.stringify(S);
    try { localStorage.setItem(SAVE_KEY, json); } catch (e) { }
    // průběžný snímek do historie
    const hist = loadHist(), last = hist[hist.length - 1], pt = S.playTime || 0;
    if (!last || pt - last.playTime >= HIST_EVERY) {
      hist.push({ playTime: pt, savedAt: S.savedAt, room: S.room, data: json });
      while (hist.length > HIST_MAX) hist.shift();
      storeHist(hist);
    }
  }
  function loadHist() { try { return JSON.parse(localStorage.getItem(HIST_KEY)) || []; } catch (e) { return []; } }
  function storeHist(h) {
    for (;;) {   // když dojde místo v prohlížeči, zahodíme nejstarší snímky
      try { localStorage.setItem(HIST_KEY, JSON.stringify(h)); return; } catch (e) { if (h.length <= 1) return; h.shift(); }
    }
  }
  function savedGame() {
    try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); return (s && R(s.room)) ? s : null; } catch (e) { return null; }
  }
  /** Slot „před 5 minutami“: nejnovější snímek, který je aspoň 5 minut herního času starší než poslední pozice. */
  function olderGame() {
    const last = started && S && !isDeathRoom(S.room) ? S : savedGame();
    if (!last) return null;
    const limit = (last.playTime || 0) - OLD_AGE;
    const hit = loadHist().filter(x => x.playTime <= limit).pop();
    if (!hit) return null;
    try { const s = JSON.parse(hit.data); return (s && R(s.room)) ? s : null; } catch (e) { return null; }
  }
  /** Ruční uložená pozice (Menu → Uložit pozici). Nová hra ji nemaže – hráč se k ní může kdykoli vrátit. */
  const SLOT_KEY = SAVE_KEY + '.slot';
  function slotGame() {
    try { const s = JSON.parse(localStorage.getItem(SLOT_KEY)); return (s && R(s.room)) ? s : null; } catch (e) { return null; }
  }
  function saveSlot() {
    if (!started || !S || isDeathRoom(S.room)) return false;
    S.savedAt = Date.now();
    try { localStorage.setItem(SLOT_KEY, JSON.stringify(S)); return true; } catch (e) { return false; }
  }
  function clearSaves() { localStorage.removeItem(SAVE_KEY); localStorage.removeItem(HIST_KEY); }
  /** Načte uloženou pozici (poslední nebo starší) a pokračuje v ní. */
  function loadGame(s) {
    if (!s) return;
    ensureStarted();
    S = Object.assign(newState(), JSON.parse(JSON.stringify(s)));
    // snímky „z budoucnosti“ (po načtené pozici) už neplatí
    storeHist(loadHist().filter(x => x.playTime <= (S.playTime || 0)));
    hideAll(); stopDuck();
    beginGame();
    save();
    toast('↺ Pokračuješ z uložené pozice: ' + (R(S.room).name || '#' + S.room));
  }
  const slotInfo = s => {
    const t = s.savedAt ? new Date(s.savedAt).toLocaleString('cs-CZ', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
    const name = R(s.room) && R(s.room).name;
    return [name, t].filter(Boolean).join(' · ');
  };
  // herní čas – počítá se jen při hraní
  setInterval(() => { if (started && S && !testMode && !document.hidden && !isDeathRoom(S.room)) S.playTime = (S.playTime || 0) + 1; }, 1000);
  function saveSettings() { try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch (e) { } }

  /* ---------------- zvuk ---------------- */
  function applyVolume() { music.volume = duckAudio ? 0 : settings.volume; }
  function setMusic(file, force) {
    if (!file || (file === currentMusic && !force)) return;
    currentMusic = file;
    music.src = BZ.paths.music(file);
    applyVolume();
    if (started && settings.music) music.play().catch(() => { });
  }
  // zvuky (efekty, tvorové, hlášky, namluvené texty) jdou vypnout zvlášť od hudby – settings.sound
  const soundOn = () => settings.sound !== false;
  function playSfx(file, duck) {
    if (!file || !started || !soundOn()) return;
    const a = new Audio(BZ.paths.sound(file));
    a.volume = 0.9;
    if (duck) {
      stopDuck();
      duckAudio = a; applyVolume();
      a.addEventListener('ended', stopDuck);
    }
    a.play().catch(() => { });
    return a;
  }
  function stopDuck() {
    if (duckAudio) { duckAudio.pause(); duckAudio = null; }
    applyVolume();
  }
  /* předčítání popisu místnosti (nahrávky z editoru, assets/voices) */
  let voiceAudio = null;
  function stopVoice() {
    if (voiceAudio) { voiceAudio.pause(); if (duckAudio === voiceAudio) stopDuck(); voiceAudio = null; }
    const b = $('voiceBtn'); if (b) b.classList.remove('playing');
  }
  function addVoiceButton(room, html) {
    const v = BZ.roomVoice(room, html);
    if (!v) return;
    const b = document.createElement('button');
    b.id = 'voiceBtn'; b.className = 'voice-btn'; b.type = 'button';
    b.title = 'Přečíst popis (V)'; b.setAttribute('aria-label', 'Přečíst popis místnosti');
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path class="w1" d="M16 8.5a5 5 0 0 1 0 7"/><path class="w2" d="M18.5 6a8.5 8.5 0 0 1 0 12"/></svg>';
    b.addEventListener('click', e => { e.stopPropagation(); toggleVoice(v); });
    $('desc').appendChild(b);
  }
  function toggleVoice(v) {
    ensureStarted();
    if (voiceAudio) { stopVoice(); return; }
    if (!soundOn()) { toast('🔇 Zvuky jsou vypnuté (tlačítko Zvuky nahoře nebo klávesa Z)'); return; }
    if (!v) { const r = R(S.room); v = BZ.roomVoice(r, roomDesc(S.room)); if (!v) return; }
    const a = new Audio(BZ.paths.voice(v.file) + '?v=' + v.hash);
    a.volume = 1;
    stopDuck(); duckAudio = a; applyVolume();   // hudba se během čtení ztiší
    voiceAudio = a;
    a.addEventListener('ended', stopVoice);
    a.addEventListener('error', stopVoice);
    a.play().catch(stopVoice);
    const b = $('voiceBtn'); if (b) b.classList.add('playing');
  }
  function playHover(file) {
    if (!started || !soundOn()) return;
    if (hoverAudio) hoverAudio.pause();
    hoverAudio = new Audio(BZ.paths.sound(file));
    hoverAudio.volume = 0.8;
    hoverAudio.play().catch(() => { });
  }
  function ensureStarted() {
    if (started) return;
    started = true;
    applyVolume();
    if (settings.music && music.src) music.play().catch(() => { });
  }

  /* ---------------- vykreslení místnosti ---------------- */
  function objEl(id) { return stage.querySelector('.obj[data-id="' + CSS.escape(id) + '"]'); }

  function renderRoom() {
    const id = S.room, r = R(id);
    hideTip();
    stage.querySelectorAll('.obj').forEach(e => e.remove());
    if (!r) {
      if (fx) fx.set([]);
      $('bg').removeAttribute('src');
      $('desc').innerHTML = '<span style="color:#f55">Místnost „' + BZ.esc(id) + '“ neexistuje.</span>';
      $('exits').innerHTML = '';
      return;
    }
    $('bg').src = BZ.paths.image(roomImage(id));
    (r.objects || []).forEach(o => stage.appendChild(buildObj(o)));
    refreshRoom();
    setMusic(r.music);
  }

  function buildObj(o) {
    const el = document.createElement('div');
    const kind = o.kind || 'decor';
    el.className = 'obj kind-' + kind + (kind === 'hotspot' ? ' hotspot' : '');
    if (o.className) o.className.split(/\s+/).filter(Boolean).forEach(c => el.classList.add(c));
    el.dataset.id = o.id;
    if (kind === 'terminal') buildTerminal(el, o);
    else if (kind === 'light') BZ.buildLight(el, o);
    else if (kind !== 'hotspot' && kind !== 'text' && kind !== 'light') { const im = document.createElement('img'); im.alt = ''; im.draggable = false; el.appendChild(im); }
    if (o.pickup && D.meta.itemSparkles !== false) addSparkles(el);
    else if (isInteractive(o)) addSparkles(el, 2, 'hint-sparkle');
    if (kind === 'decor' || kind === 'item') BZ.decorate(el, o);
    if (/(^|\s)centipede(\s|$)/.test(o.className || '')) BZ.centipede(el, o, BZ.base(D));
    el.addEventListener('mouseenter', () => onHover(o, el));
    el.addEventListener('mouseleave', hideTip);
    el.addEventListener('click', e => onObjClick(o, el, e));
    el.addEventListener('dblclick', () => { const at = attackOf(o); if (at && at.dbl && !busy) { ensureStarted(); creatureAttack(o, el, at); } });
    return el;
  }

  /** Dá se s objektem něco dělat (kromě sebrání)? Nepřátelé mají vlastní rudé jiskry, ti hvězdičky nedostanou. */
  function isInteractive(o) {
    if (o.kind === 'terminal' || o.kind === 'puzzle') return true;
    if (/(^|\s)enemy(\s|$)/.test(o.className || '')) return false;
    return !!(o.onClick && o.onClick.length);
  }

  /** Třpytivé hvězdičky u předmětu k sebrání (a u míst, kde se dá něco udělat – cls 'hint-sparkle');
   *  po každém bliknutí skočí na jiné místo. */
  function addSparkles(el, count, cls) {
    el.classList.add(cls ? 'interactive' : 'pickable');
    const move = sp => { sp.style.left = (10 + Math.random() * 80) + '%'; sp.style.top = (10 + Math.random() * 80) + '%'; };
    const n = count || 3;
    for (let i = 0; i < n; i++) {
      const sp = document.createElement('span');
      sp.className = 'sparkle' + (cls ? ' ' + cls : '');
      sp.style.animationDelay = (i * (cls ? 1.7 : 0.8) + Math.random() * 0.6).toFixed(2) + 's';
      move(sp);
      sp.addEventListener('animationiteration', () => move(sp));
      el.appendChild(sp);
    }
  }

  function refreshRoom() {
    const id = S.room, r = R(id);
    if (!r) return;
    const bgSrc = BZ.paths.image(roomImage(id));
    if ($('bg').getAttribute('src') !== bgSrc) $('bg').src = bgSrc;
    (r.objects || []).forEach(o => {
      const el = objEl(o.id); if (!el) return;
      const ov = (S.ov[id] && S.ov[id].o[o.id]) || {};
      BZ.place(el, o, base, ov.dx, ov.dy);
      const hidden = ov.hidden !== undefined ? ov.hidden : !!o.hidden;
      el.style.display = hidden ? 'none' : '';
      const src = objProp(id, o, 'image');
      if (src) { const u = BZ.paths.image(src); el.querySelectorAll(':scope > img:not(.part)').forEach(im => { if (im.getAttribute('src') !== u) im.src = u; }); }
      if (o.kind === 'text') { const t = objProp(id, o, 'text') || ''; if (el._t !== t) { el.innerHTML = t; el._t = t; } }
      el.classList.toggle('has-hint', !!objProp(id, o, 'hint'));
      el.classList.toggle('clickable', !!(o.pickup || (o.onClick && o.onClick.length)));
    });
    if (fx) fx.set(roomEffects(id));
    $('desc').innerHTML = roomDesc(id) || '';
    addVoiceButton(r, roomDesc(id));
    renderExits();
    renderInventory();
    fitStage();
  }

  /** Scéna se zmenší tak, aby se popis, východy i inventář vešly na obrazovku a nic se nepřekrývalo. */
  function fitStage() {
    const st = $('stage'), d = $('desc'), ex = $('exits'), inv = $('inventory'), app = $('app');
    if (!st || !d) return;
    const ratio = base.w / base.h, maxW = Math.min(window.innerWidth * 0.94, 1900);
    d.classList.remove('compact');
    for (let pass = 0; pass < 2; pass++) {
      const top = st.getBoundingClientRect().top + app.scrollTop;
      const invTop = inv && inv.offsetHeight ? inv.getBoundingClientRect().top : window.innerHeight;
      const below = d.offsetHeight + 16 + ex.offsetHeight + 10;
      const w = Math.min(maxW, (invTop - top - below) * ratio);
      // když by scéna byla moc malá, zkusíme menší písmo popisu
      if (pass === 0 && w < Math.min(maxW, 640)) { d.classList.add('compact'); continue; }
      st.style.width = Math.max(Math.min(maxW, 300), Math.floor(w)) + 'px';
      break;
    }
  }
  window.addEventListener('resize', () => { clearTimeout(fitStage.t); fitStage.t = setTimeout(fitStage, 80); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => fitStage());

  function renderExits() {
    const id = S.room, r = R(id), box = $('exits');
    box.innerHTML = '';
    if (isDeathRoom(id) && !testMode) {
      // po smrti nabídneme návrat na uloženou pozici
      const add = (label, info, fn) => {
        const b = document.createElement('button');
        b.className = 'exit load';
        b.innerHTML = label + (info ? '<small>' + BZ.esc(info) + '</small>' : '');
        b.addEventListener('click', fn);
        box.appendChild(b);
      };
      const last = savedGame(), older = olderGame();
      if (last) add('↺ ZKUSIT TO ZNOVU', 'poslední pozice: ' + slotInfo(last), () => loadGame(savedGame()));
      if (older) add('⏪ VRÁTIT SE O KUS ZPĚT', 'pozice před 5 minutami: ' + slotInfo(older), () => loadGame(olderGame()));
    }
    (r.exits || []).filter(ex => exitVisible(id, ex)).forEach(ex => {
      const b = document.createElement('button');
      b.className = 'exit';
      b.textContent = ex.label;
      b.addEventListener('click', () => takeExit(ex));
      box.appendChild(b);
    });
  }

  function takeExit(ex) {
    if (busy) return;
    ensureStarted();
    if (ex.actions && ex.actions.length) runActions(ex.actions, ex.to);
    else if (ex.to) goRoom(ex.to);
  }

  function goRoom(id, opts) {
    id = String(id);
    opts = opts || {};
    hideTip(); stopVoice(); stopDuck();
    busy = true;
    const scene = $('scene');
    scene.classList.add('fade');
    setTimeout(() => {
      S.room = id;
      if (!S.visited.includes(id)) S.visited.push(id);
      renderRoom();
      const r = R(id);
      if (r && r.onEnter) runRules(r.onEnter);
      save();
      updateDiaryBadge(true);
      $('app').scrollTop = 0;
      scene.classList.remove('fade');
      busy = false;
      if (id === String(D.meta.deathRoom || '100') && D.meta.deathSound) playSfx(D.meta.deathSound, true);   // znělka smrti, hudba se mezitím ztiší
      if (opts.deathText) {
        $('deathBox').innerHTML = opts.deathText + '<span class="close-hint">klikni pro pokračování</span>';
        show('death');
      }
    }, opts.instant ? 0 : 350);
  }

  /* ---------------- interakce s objekty ---------------- */
  function onHover(o, el) {
    if (o.kind === 'terminal') return;
    const id = S.room;
    // interaktivní tvor (má útok / reakci) při najetí mlčí – zvuk až po kliknutí spolu s animací
    const snd = objProp(id, o, 'hoverSound'); if (snd && !attackOf(o)) playHover(snd);
    if (o.onHover && o.onHover.length) runRules(o.onHover, true);
    const hint = objProp(id, o, 'hint');
    if (hint) showTip(hint, el, o.kind === 'hotspot');
  }

  function onObjClick(o, el) {
    if (o.kind === 'terminal' || busy) return;
    ensureStarted();
    if (o.clickSound) playSfx(o.clickSound);
    const rules = () => { if (o.onClick && o.onClick.length) runRules(o.onClick); };
    const at = attackOf(o);
    // útok tvora: hlášky z onClick počkají, až útok skončí (jinak by ho zakryly)
    if (at && at.dbl) { rules(); return; }   // útok jen na dvojklik
    if (at) { if (!creatureAttack(o, el, at, rules)) rules(); return; }
    if (o.pickup) { pickup(o, el); return; }
    rules();
  }

  /* ---------------- útok tvora po kliknutí (o.attack) ----------------
     o.attack = { mode, sound, say, color }
       mode: 'splat' – skočí na obrazovku a nechá slizké skvrny (žabí bažiňák)
             'miss'  – výpad, těsně mine a stáhne se (brouk, vosa)
             'crawl' – esovitě se odplazí do zadní části místnosti a vrátí se (stonožka)
             'slap'  – připlácne se na obrazovku, podrží a odletí (kobylka; at.flyImage = s roztaženými křídly)
             'shoo'  – přiběhne k tobě, odeženeš ho rukama a uteče zpět (mravenec, stonožka)
             'mud'   – hodí po tobě bláto, rozplácne se na „skle“ a steče (bažiňák)
       sound = zvuk útoku, say = hláška hrdiny na konci (mp3), color = barva skvrn */
  const ATTACK_DEF = {
    splat: { sound: 'zaba_plesk.mp3', color: '#9fcf2a' },
    miss: { sound: '' },
    slap: { sound: '' },
    crawl: { sound: '' },
    shoo: { sound: '' },
    stick: { sound: '' },
    reveal: { sound: '' },
    mud: { sound: 'blato_plesk.mp3', color: '#80592f' },
  };
  function attackOf(o) {
    if (o.attack && o.attack.mode) return o.attack;
    if (o.jump) return { mode: 'splat', sound: typeof o.jump === 'string' ? o.jump : '', color: o.jumpColor };
    if (o.jumpMiss) return { mode: 'miss', sound: typeof o.jumpMiss === 'string' ? o.jumpMiss : '' };
    return null;
  }
  let attacking = false;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const HAND_SVG = '<svg viewBox="0 0 200 320" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="hg" x1="0" x2="1"><stop offset="0" stop-color="#2a1d15"/><stop offset=".55" stop-color="#4a3326"/><stop offset="1" stop-color="#1c130d"/></linearGradient></defs>' +
    '<path d="M62 320 L74 206 C58 192 40 172 26 146 C19 132 33 121 45 131 L68 155 L63 70 C62 56 81 55 82 69 L87 124 L89 38 C89 24 107 24 107 38 L109 120 L116 46 C117 32 135 33 134 47 L132 126 L142 76 C145 62 161 66 158 80 L148 156 C145 180 139 198 136 212 L150 320 Z" fill="url(#hg)" stroke="#000" stroke-width="5" stroke-linejoin="round"/>' +
    '<path d="M92 120 C95 150 96 170 94 190 M112 122 C113 150 112 172 110 192" stroke="#000" stroke-width="2.5" fill="none" opacity=".55"/></svg>';

  function attackSplats(ov, color, n, cls) {
    for (let i = 0; i < n; i++) {
      const s = document.createElement('div'); s.className = 'leap-splat' + (cls ? ' ' + cls : '');
      const sz = i < 3 ? rnd(11, 20) : rnd(4, 9);   // velikost skvrny ve vmin
      s.style.cssText = '--c:' + color + ';left:' + rnd(8, 92).toFixed(1) + '%;top:' + rnd(6, 72).toFixed(1) + '%;width:' + sz.toFixed(1) + 'vmin;height:' + sz.toFixed(1) + 'vmin;' +
        'animation-delay:' + rnd(0, .2).toFixed(2) + 's;--hold:' + rnd(2.6, 3.6).toFixed(1) + 's';
      // jádro + nepravidelné laloky a odstříknuté kapičky
      const blobs = [[50, 50, 62]];
      for (let k = 0; k < 7; k++) { const an = rnd(0, 6.28), d = rnd(14, 30); blobs.push([50 + Math.cos(an) * d, 50 + Math.sin(an) * d, rnd(22, 40)]); }
      for (let k = 0; k < 6; k++) { const an = rnd(0, 6.28), d = rnd(42, 75); blobs.push([50 + Math.cos(an) * d, 50 + Math.sin(an) * d, rnd(5, 12)]); }
      // pár lesklých odlesků, ať to vypadá mokře
      for (let k = 0; k < 3; k++) { const g = document.createElement('i'); g.className = 'gl'; const w = rnd(5, 12); g.style.cssText = 'left:' + rnd(30, 60).toFixed(1) + '%;top:' + rnd(28, 55).toFixed(1) + '%;width:' + w.toFixed(1) + '%;height:' + (w * .55).toFixed(1) + '%;z-index:1'; s.appendChild(g); }
      blobs.forEach(([x, y, w]) => { const b = document.createElement('i'); b.style.cssText = 'left:' + x.toFixed(1) + '%;top:' + y.toFixed(1) + '%;width:' + w.toFixed(1) + '%;height:' + (w * rnd(.8, 1.2)).toFixed(1) + '%'; s.appendChild(b); });
      // stékající pramínky
      const runs = 1 + Math.floor(Math.random() * 3);
      for (let k = 0; k < runs; k++) { const r = document.createElement('b'); r.style.cssText = 'left:' + rnd(28, 70).toFixed(1) + '%;width:' + rnd(6, 12).toFixed(1) + '%;--len:' + rnd(60, 190).toFixed(0) + '%;animation-delay:' + rnd(.3, 1.2).toFixed(2) + 's'; s.appendChild(r); }
      ov.appendChild(s);
    }
  }

  // ruce na odhánění: at.hands = 'cb' (černobílé zóny) | 'komiks' | 'foto'; když sada chybí, vezme se jiná
  const HAND_SETS = { cb: 'ruka_cb', komiks: 'ruka_komiks', foto: 'ruka' };
  function handImage(style, side) {
    const have = D.meta.handSets || ['foto'];   // které sady rukou ve hře jsou (meta.handSets)
    for (const k of [style, 'foto', 'komiks']) if (HAND_SETS[k] && have.includes(k)) return HAND_SETS[k] + (side === 'l' ? '_l' : '_p') + '.png';
    return '';
  }
  // Otevření: tvor/kokon sebou škubne a na chvíli ukáže jiný obrázek (at.image), pak se vrátí
  function revealOpen(o, el, at, done) {
    const im = el.querySelector(':scope > img'); if (!im || !at.image) { attacking = false; return false; }
    const snd = at.sound || o.hoverSound; if (snd) playSfx(snd);
    const orig = im.getAttribute('src'), T = Number(at.duration) || 3600;
    const shake = at.shake !== false;   // shake:false = bez škubnutí, jen prolnutí
    const extra = [...el.children].filter(c => c !== im);   // hlava, oči, jiskry… patří k původnímu obrázku
    const swap = src => { if (!shake) im.animate([{ opacity: 1 }, { opacity: .25 }, { opacity: 1 }], { duration: 360 }); setTimeout(() => { im.src = src; }, shake ? 0 : 180); };
    const hadHead = el.classList.contains('has-head');
    extra.forEach(c => { c.style.visibility = 'hidden'; });
    setTimeout(() => el.classList.remove('has-head'), shake ? 380 : 180);
    if (shake) el.classList.add('reveal-shake');
    setTimeout(() => swap(BZ.paths.image(at.image)), shake ? 380 : 0);
    setTimeout(() => { el.classList.remove('reveal-shake'); }, 700);
    setTimeout(() => {
      if (shake) el.classList.add('reveal-shake'); swap(orig);
      setTimeout(() => {
        extra.forEach(c => { c.style.visibility = ''; });
        if (hadHead) el.classList.add('has-head');
        el.classList.remove('reveal-shake'); attacking = false;
        if (at.say) playSfx(at.say);
        if (done) setTimeout(done, at.say ? 250 : 0);
      }, 350);
    }, T);
    return true;
  }
  // Odplazení: tvor se esovitě odplazí do zadní části místnosti (zmenšuje se) a pak se vrátí na místo.
  function crawlAway(o, el, at, done) {
    const snd = at.sound || o.hoverSound; if (snd) playSfx(snd);
    const st = $('stage').getBoundingClientRect(), r = el.getBoundingClientRect();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { attacking = false; return false; }
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const tx = st.left + st.width * (.42 + Math.random() * .16) - cx, ty = st.top + st.height * .5 - cy;
    const far = Math.max(.22, Math.min(.45, st.width * .09 / r.width));   // velikost vzadu
    const amp = st.width * .07, flip = o.flip ? -1 : 1, N = 7, kf = [];
    for (let i = 0; i <= N; i++) {
      const p = i / N, e = p * p * (3 - 2 * p), side = Math.sin(p * Math.PI * 2.5) * amp * (1 - p * .6);
      kf.push({ translate: (tx * e + side) + 'px ' + (ty * e) + 'px', scale: (flip * (1 + (far - 1) * e)) + ' ' + (1 + (far - 1) * e), rotate: (Math.cos(p * Math.PI * 2.5) * 14) + 'deg', offset: p * .42 });
    }
    const back = kf.slice().reverse().map((k, i) => Object.assign({}, k, { offset: .58 + (i / N) * .42 }));
    const keys = kf.concat([Object.assign({}, kf[N], { offset: .5, rotate: '-6deg' })], back);
    keys.sort((a, b) => a.offset - b.offset);
    const prevTr = el.style.transform; el.style.transform = 'none';
    el.animate(keys, { duration: 7000, easing: 'linear' }).onfinish = () => {
      el.style.transform = prevTr; attacking = false;
      if (at.say) playSfx(at.say);
      if (done) done();
    };
    return true;
  }

  /** Ruce, které tvora odhánějí: vyjedou zespodu, zamávají a zajedou. a–b = část animace (0–1), kdy jsou vidět. */
  function addHands(ov, at, T, a, b) {
    if (at.hands === false || at.hands === 'none') return;
    const m = x => a + (x - .3) / (.85 - .3) * (b - a);
    ['l', 'r'].forEach((side, i) => {
      const h = document.createElement('div'); h.className = 'leap-hand ' + side;
      const hi = handImage(at.hands, side);
      if (hi) { const im = document.createElement('img'); im.src = BZ.paths.image(hi); im.alt = ''; h.appendChild(im); } else h.innerHTML = HAND_SVG;
      ov.appendChild(h);
      const sgn = side === 'l' ? 1 : -1;
      h.animate([
        { translate: '0 110%', rotate: sgn * -25 + 'deg', offset: 0 },
        { translate: '0 110%', rotate: sgn * -25 + 'deg', offset: m(.3) },
        { translate: '0 6%', rotate: sgn * 18 + 'deg', offset: m(.38 + i * .03) },
        { translate: '0 14%', rotate: sgn * -14 + 'deg', offset: m(.47 + i * .03) },
        { translate: '0 4%', rotate: sgn * 22 + 'deg', offset: m(.56 + i * .03) },
        { translate: '0 20%', rotate: sgn * -6 + 'deg', offset: m(.68) },
        { translate: '0 115%', rotate: sgn * -20 + 'deg', offset: m(.85) },
        { translate: '0 115%', rotate: sgn * -20 + 'deg', offset: 1 }
      ], { duration: T, easing: 'ease-in-out', fill: 'forwards' });
    });
  }

  function creatureAttack(o, el, at, done) {
    if (attacking) return false;
    const def = ATTACK_DEF[at.mode]; if (!def) return false;
    attacking = true; hideTip();
    if (hoverAudio) { hoverAudio.pause(); hoverAudio = null; }   // zvuk z najetí myší utichne, útok má vlastní
    if (at.mode === 'crawl') return crawlAway(o, el, at, done);
    if (at.mode === 'reveal') return revealOpen(o, el, at, done);
    // zvuk útoku zazní až ve chvíli, kdy tvor doletí / dopadne na obrazovku (ne hned po kliknutí)
    const HIT_MS = { splat: 380, mud: 700, slap: 370, stick: at.fly ? 540 : 470, miss: 300, shoo: 850 };
    const snd = at.sound || def.sound || o.hoverSound;
    if (snd) setTimeout(() => playSfx(snd), at.soundDelay != null ? Number(at.soundDelay) : (HIT_MS[at.mode] || 0));
    const color = at.color || def.color || '#9fcf2a';
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ov = document.createElement('div'); ov.className = 'leap'; document.body.appendChild(ov);
    let ended = false;
    const finish = (delay) => setTimeout(() => {
      if (ended) return; ended = true;
      el.style.visibility = ''; attacking = false;
      if (at.say) playSfx(at.say);
      if (done) setTimeout(done, at.say ? 250 : 0);
    }, delay || 0);
    const cleanup = ms => setTimeout(() => ov.remove(), ms);
    // létající kopie tvora i se všemi díly (křídla, nohy…)
    const r = el.getBoundingClientRect();
    const flipT = o.flip ? ' scaleX(-1)' : '';
    const makeFly = () => {
      const f = el.cloneNode(true);
      f.querySelectorAll(':scope > .sparks, :scope > .drips').forEach(x => x.remove());
      f.removeAttribute('data-id'); f.classList.remove('ground', 'hover');
      f.classList.add('leap-fly');
      f.style.cssText = 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px;transform:' + (flipT || 'none') + ';visibility:visible';
      ov.appendChild(f); return f;
    };
    const vw = innerWidth, vh = innerHeight;
    const k = Math.max(vw * 1.25 / r.width, vh * 1.25 / r.height);
    const dx = vw / 2 - (r.left + r.width / 2), dy = vh / 2 - (r.top + r.height / 2);
    const sc = s => 'scale(' + s + ')' + flipT;

    if (at.mode === 'splat') {
      if (reduce) { attackSplats(ov, color, 7); cleanup(5200); finish(600); return true; }
      const f = makeFly(); el.style.visibility = 'hidden';
      f.animate([
        { translate: '0 0', transform: sc(1) },
        { translate: dx * .5 + 'px ' + (dy * .5 - vh * .12) + 'px', transform: sc(k * .35), offset: .45 },
        { translate: dx + 'px ' + dy + 'px', transform: sc(k) }
      ], { duration: 380, easing: 'cubic-bezier(.4,0,.9,.6)', fill: 'forwards' }).onfinish = () => {
        ov.classList.add('hit'); attackSplats(ov, color, 6 + Math.floor(rnd(0, 4)));
        f.animate([{ opacity: 1, filter: 'blur(0)' }, { opacity: 1, offset: .3 }, { opacity: 0, filter: 'blur(6px)', transform: sc(k * 1.03) }],
          { duration: 650, fill: 'forwards' }).onfinish = () => { f.remove(); el.style.visibility = ''; };
        finish(900);
      };
      cleanup(5600);
      return true;
    }

    if (at.mode === 'mud') {
      // tvor se napřáhne a hodí; hrouda bláta letí k tobě a rozplácne se
      el.animate([{ translate: '0 0' }, { translate: '0 -3%', offset: .4 }, { translate: '0 1%', offset: .7 }, { translate: '0 0' }], { duration: 420 });
      const lump = document.createElement('i'); lump.className = 'leap-lump'; lump.style.setProperty('--c', color);
      const sx = r.left + r.width * .5, sy = r.top + r.height * .35, s0 = Math.max(10, r.width * .12);
      Object.assign(lump.style, { left: sx - s0 / 2 + 'px', top: sy - s0 / 2 + 'px', width: s0 + 'px', height: s0 + 'px' });
      ov.appendChild(lump);
      const tx = rnd(.3, .7) * vw - sx, ty = rnd(.25, .55) * vh - sy, big = Math.max(vw, vh) * .32 / s0;
      lump.animate([
        { translate: '0 0', transform: 'scale(1) rotate(0deg)' },
        { translate: tx * .5 + 'px ' + (ty * .5 - vh * .18) + 'px', transform: 'scale(' + big * .3 + ') rotate(200deg)', offset: .5 },
        { translate: tx + 'px ' + ty + 'px', transform: 'scale(' + big + ') rotate(380deg)' }
      ], { duration: reduce ? 1 : 520, delay: reduce ? 0 : 180, easing: 'cubic-bezier(.45,0,.9,.7)', fill: 'forwards' }).onfinish = () => {
        lump.remove(); ov.classList.add('hit'); attackSplats(ov, color, 8 + Math.floor(rnd(0, 4)), 'mud');
        finish(1100);
      };
      cleanup(5800);
      return true;
    }

    if (reduce) { ov.remove(); attacking = false; return false; }
    const f = makeFly(); el.style.visibility = 'hidden';

    if (at.mode === 'slap') {
      // skočí a připlácne se na „sklo“, chvíli drží (třese se), pak odletí pryč a vrátí se na místo.
      // at.flyImage = obrázek s roztaženými křídly pro odlet (nepovinné)
      const km = k * .85, T = 2300;
      f.animate([
        { translate: '0 0', transform: sc(1) + ' rotate(0deg)', easing: 'cubic-bezier(.4,0,.9,.6)' },
        { translate: dx * .5 + 'px ' + (dy * .5 - vh * .15) + 'px', transform: sc(km * .4) + ' rotate(-8deg)', offset: .08 },
        { translate: dx + 'px ' + dy + 'px', transform: sc(km) + ' rotate(-3deg)', offset: .16 },
        { translate: dx + 'px ' + (dy + vh * .01) + 'px', transform: sc(km * .99) + ' rotate(-2deg)', offset: .3 },
        { translate: dx + 'px ' + (dy - vh * .01) + 'px', transform: sc(km) + ' rotate(-4deg)', offset: .44, easing: 'cubic-bezier(.5,0,.7,.4)' },
        { translate: (dx + vw * .15) + 'px ' + (dy - vh * .2) + 'px', transform: sc(km * 1.1) + ' rotate(8deg)', offset: .58 },
        { translate: (vw * .7) + 'px ' + (-vh * .9) + 'px', transform: sc(k * .2) + ' rotate(25deg)', offset: .8, opacity: 1 },
        { translate: (vw * .7) + 'px ' + (-vh * .9) + 'px', transform: sc(k * .2) + ' rotate(25deg)', opacity: 0 }
      ], { duration: T, fill: 'forwards' }).onfinish = () => {
        ov.remove();
        el.style.visibility = ''; el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600 });
        finish();
      };
      setTimeout(() => ov.classList.add('hit'), T * .16);
      addHands(ov, at, T, .12, .62);
      if (at.flyImage) setTimeout(() => {
        const im = f.querySelector(':scope > img:not(.part)'); if (im) im.src = BZ.paths.image(at.flyImage);
        f.querySelectorAll(':scope > .pw').forEach(w => w.style.display = 'none');
      }, T * .44);
      return true;
    }
    if (at.mode === 'stick') {
      // skočí na tebe břichem napřed (at.flyImage + at.flyParts = spodek s hrabajícíma nohama),
      // přilepí se na „sklo“, hrabe nohama a pomalu sjíždí; ruce ho shodí a spadne dolů
      const T = 3600;
      let g = f;
      if (at.flyImage) {
        g = document.createElement('div'); g.className = 'obj leap-fly stick-fly';
        const im = document.createElement('img'); im.alt = ''; im.src = BZ.paths.image(at.flyImage); g.appendChild(im);
        BZ.decorate(g, { parts: at.flyParts || [] });
        if (!(at.flyParts || []).length) g.classList.add('shake');   // bez dílů aspoň cuká celým tělem
        const w = r.width, h = w * (at.flyRatio || .64);
        g.style.cssText = 'left:' + r.left + 'px;top:' + (r.top + r.height - h) + 'px;width:' + w + 'px;height:' + h + 'px;transform:none';
        ov.appendChild(g); f.remove();
      }
      const gr = g.getBoundingClientRect();
      const kk = Math.min(vw * .95 / gr.width, vh * 1.05 / gr.height);
      const gx = vw / 2 - (gr.left + gr.width / 2), gy = vh * .48 - (gr.top + gr.height / 2);
      // at.fly = létavec: přiletí, visí ve vzduchu a mává křídly, ruce ho odeženou nahoru
      const flyFrames = [
        { translate: '0 0', transform: 'scale(1) rotate(0deg)', opacity: 1, easing: 'cubic-bezier(.3,0,.7,1)' },
        { translate: gx * .55 + 'px ' + (gy * .4 - vh * .12) + 'px', transform: 'scale(' + kk * .4 + ') rotate(8deg)', offset: .07 },
        { translate: gx + 'px ' + gy + 'px', transform: 'scale(' + kk + ') rotate(-2deg)', offset: .15 },
        { translate: gx - vw * .02 + 'px ' + (gy - vh * .02) + 'px', transform: 'scale(' + kk * 1.02 + ') rotate(2deg)', offset: .28 },
        { translate: gx + vw * .02 + 'px ' + (gy + vh * .02) + 'px', transform: 'scale(' + kk * .99 + ') rotate(-2deg)', offset: .42 },
        { translate: gx - vw * .015 + 'px ' + (gy - vh * .01) + 'px', transform: 'scale(' + kk * 1.01 + ') rotate(1deg)', offset: .56, easing: 'cubic-bezier(.5,0,.9,.6)' },
        { translate: gx + vw * .25 + 'px ' + (gy - vh * 1.2) + 'px', transform: 'scale(' + kk * .5 + ') rotate(-25deg)', offset: .82, opacity: 1 },
        { translate: gx + vw * .25 + 'px ' + (gy - vh * 1.2) + 'px', transform: 'scale(' + kk * .5 + ') rotate(-25deg)', opacity: 0 }
      ];
      g.animate(at.fly ? flyFrames : [
        { translate: '0 0', transform: 'scale(1) rotate(0deg)', opacity: 1, easing: 'cubic-bezier(.4,0,.9,.6)' },
        { translate: gx * .5 + 'px ' + (gy * .5 - vh * .2) + 'px', transform: 'scale(' + kk * .45 + ') rotate(-12deg)', offset: .07 },
        { translate: gx + 'px ' + gy + 'px', transform: 'scale(' + kk + ') rotate(-3deg)', offset: .13 },
        { translate: gx + 'px ' + (gy + vh * .015) + 'px', transform: 'scale(' + kk * .98 + ') rotate(-1deg)', offset: .17 },
        { translate: gx + 'px ' + (gy + vh * .06) + 'px', transform: 'scale(' + kk * .98 + ') rotate(2deg)', offset: .45 },
        { translate: gx + 'px ' + (gy + vh * .1) + 'px', transform: 'scale(' + kk * .97 + ') rotate(-2deg)', offset: .66, easing: 'cubic-bezier(.5,0,.9,.5)' },
        { translate: gx + vw * .05 + 'px ' + (gy + vh * 1.3) + 'px', transform: 'scale(' + kk * .9 + ') rotate(28deg)', offset: .86, opacity: 1 },
        { translate: gx + vw * .05 + 'px ' + (gy + vh * 1.3) + 'px', transform: 'scale(' + kk * .9 + ') rotate(28deg)', opacity: 0 }
      ], { duration: T, fill: 'forwards' }).onfinish = () => {
        ov.remove();
        el.style.visibility = ''; el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700 });
        finish();
      };
      if (!at.fly) setTimeout(() => ov.classList.add('hit'), T * .13);
      addHands(ov, at, T, at.fly ? .18 : .22, at.fly ? .7 : .8);
      return true;
    }
    if (at.mode === 'miss') {
      // vyrazí k tobě, chvíli se drží u obličeje (ruce ho odhánějí) a ucukne zpátky
      const km = k * .78, T = 1700;
      f.animate([
        { translate: '0 0', transform: sc(1), easing: 'cubic-bezier(.4,0,.8,.6)' },
        { translate: dx * .9 + 'px ' + dy * .9 + 'px', transform: sc(km), offset: .18, easing: 'linear' },
        { translate: dx * .93 + 'px ' + dy * .9 + 'px', transform: sc(km * 1.03) + ' rotate(3deg)', offset: .3 },
        { translate: dx * .88 + 'px ' + dy * .93 + 'px', transform: sc(km * .98) + ' rotate(-4deg)', offset: .42 },
        { translate: dx * .92 + 'px ' + dy * .9 + 'px', transform: sc(km * 1.02) + ' rotate(2deg)', offset: .52, easing: 'cubic-bezier(.3,0,.2,1)' },
        { translate: '0 0', transform: sc(1) }
      ], { duration: T, fill: 'forwards' }).onfinish = () => { ov.remove(); finish(); };
      addHands(ov, at, T, .1, .78);
      setTimeout(() => ov.classList.add('hit'), T * .18);
      return true;
    }

    if (at.mode === 'shoo') {
      // přiběhne (s cupitáním), ruce ho odháněj, couvne a uteče zpět
      const km = k * .62, T = 1900;
      const run = [];
      for (let i = 0; i <= 6; i++) {
        const p = i / 6, e = p * p * (3 - 2 * p);
        run.push({ translate: dx * .85 * e + 'px ' + (dy * .85 * e + (i % 2 ? -1 : 1) * r.height * .04 * (1 - p)) + 'px', transform: sc(1 + (km - 1) * e) + ' rotate(' + (i % 2 ? 2 : -2) + 'deg)', offset: p * .3 });
      }
      run.push({ translate: dx * .85 + 'px ' + dy * .85 + 'px', transform: sc(km) + ' rotate(-4deg)', offset: .42 });
      run.push({ translate: dx * .9 + 'px ' + (dy * .85 - vh * .02) + 'px', transform: sc(km * .93) + ' rotate(6deg)', offset: .55 });
      run.push({ translate: dx * .6 + 'px ' + dy * .6 + 'px', transform: sc(km * .55) + ' rotate(-3deg)', offset: .7 });
      run.push({ translate: '0 0', transform: sc(1) + ' rotate(0deg)', offset: 1 });
      f.animate(run, { duration: T, easing: 'ease-in-out', fill: 'forwards' }).onfinish = () => { ov.remove(); finish(); };
      addHands(ov, at, T, .3, .85);
      setTimeout(() => ov.classList.add('hit'), T * .45);
      return true;
    }
    ov.remove(); el.style.visibility = ''; attacking = false; return false;
  }

  function pickup(o, el) {
    hideTip();
    ovObj(S.room, o.id).hidden = true;
    const from = el.getBoundingClientRect();
    const img = el.querySelector('img');
    giveItem(o.pickup, true);
    refreshRoom();
    if (img) flyToInventory(img.src, from, o.pickup);
    save();
    updateDiaryBadge(true);
  }

  function flyToInventory(src, from, itemId) {
    const slot = document.querySelector('.slot[data-item="' + CSS.escape(itemId) + '"]');
    if (!slot || !from.width) return;
    const to = slot.getBoundingClientRect();
    const f = document.createElement('img');
    f.src = src;
    Object.assign(f.style, { position: 'fixed', left: from.left + 'px', top: from.top + 'px', width: from.width + 'px', zIndex: 500, pointerEvents: 'none' });
    document.body.appendChild(f);
    const dx = to.left + to.width / 2 - (from.left + from.width / 2);
    const dy = to.top + to.height / 2 - (from.top + from.height / 2);
    const sc = to.width / from.width;
    f.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx}px,${dy}px) scale(${sc})`, opacity: .3 }], { duration: 650, easing: 'cubic-bezier(.5,-0.2,.6,1)' })
      .onfinish = () => f.remove();
  }

  /* ---------------- inventář ---------------- */
  let lastNewItem = null;
  function giveItem(item, announce) {
    if (!D.items[item]) { console.warn('Neznámý předmět', item); }
    if (!S.inventory.includes(item)) S.inventory.push(item);
    if (!S.found.includes(item)) S.found.push(item);
    lastNewItem = item;
    renderInventory();
    if (announce) toast('Sebráno: ' + ((D.items[item] && D.items[item].name) || item));
  }
  function removeItem(item) { S.inventory = S.inventory.filter(i => i !== item); }

  function renderInventory() {
    const box = $('inventory');
    box.innerHTML = '';
    const n = Math.max(6, S.inventory.length);
    for (let i = 0; i < n; i++) {
      const slot = document.createElement('div');
      slot.className = 'slot';
      const id = S.inventory[i];
      if (id) {
        const it = D.items[id] || { name: id };
        slot.classList.add('filled');
        slot.dataset.item = id;
        if (id === lastNewItem) slot.classList.add('new');
        const im = document.createElement('img');
        im.src = BZ.paths.image(it.icon || 'circle.png');
        im.alt = it.name;
        im.addEventListener('mouseenter', () => showTip('<b>' + BZ.esc(it.name) + '</b><br>' + (it.hint || ''), slot, false));
        im.addEventListener('mouseleave', hideTip);
        im.addEventListener('click', () => useItem(id));
        slot.appendChild(im);
      }
      box.appendChild(slot);
    }
    lastNewItem = null;
  }

  function useItem(id) {
    if (busy) return;
    ensureStarted();
    hideTip();
    const it = D.items[id];
    if (!it) return;
    if (!runRules(it.uses || [])) showMessage('Tady to použít nejde.', it.icon, 20);
  }

  /* ---------------- pravidla a akce ---------------- */
  /** Spustí první pravidlo, které platí (místnost + podmínky). */
  function runRules(rules, quiet) {
    for (const r of rules || []) {
      if (r.room != null && r.room !== '' && String(r.room) !== S.room) continue;
      if (!BZ.check(r.when, S)) continue;
      runActions(r.actions || [], null, quiet);
      return true;
    }
    return false;
  }

  function runActions(list, thenGoto, quiet) {
    const nav = { to: thenGoto || null, death: null, restart: false };
    for (const a of list) {
      const f = ACT[a.do];
      if (f) f(a, nav); else console.warn('Neznámá akce', a);
    }
    if (nav.restart) { restart(); return; }
    if (nav.ending) { save(); showEnding(nav.ending); return; }
    if (nav.puzzle) { refreshRoom(); save(); openPuzzle(nav.puzzle); return; }
    if (nav.death != null) { goRoom(D.meta.deathRoom || '100', { deathText: nav.death }); return; }
    if (nav.to) { goRoom(nav.to); return; }
    if (!quiet) refreshRoom(); else { renderInventory(); }
    save();
    updateDiaryBadge(true);
  }

  const rid = a => String(a.room != null && a.room !== '' ? a.room : S.room);

  const ACT = {
    message: a => showMessage(a.text, a.image, a.imageWidth),
    sound: a => playSfx(a.file, a.duck),
    music: a => setMusic(a.file, true),
    setFlag: a => { S.flags[a.flag] = a.value === undefined ? true : a.value; },
    giveItem: a => giveItem(a.item, true),
    removeItem: a => removeItem(a.item),
    showObject: a => { ovObj(rid(a), a.object).hidden = false; },
    hideObject: a => { ovObj(rid(a), a.object).hidden = true; },
    showExit: a => { ovExit(rid(a), a.exit).hidden = false; },
    hideExit: a => { ovExit(rid(a), a.exit).hidden = true; },
    setRoomImage: a => { ovRoom(rid(a)).image = a.image; },
    setEffect: a => { ovRoom(rid(a)).effects = a.effect ? [{ type: a.effect, intensity: a.intensity || 1 }] : []; },
    flash: a => { if (fx) fx.flash = Math.min(1, Number(a.strength) || 0.8); },
    setDescription: a => { ovRoom(rid(a)).description = a.text; },
    setObjectImage: a => { ovObj(rid(a), a.object).image = a.image; },
    setObjectText: a => { ovObj(rid(a), a.object).text = a.text; },
    setHint: a => { ovObj(rid(a), a.object).hint = a.text; },
    setHoverSound: a => { ovObj(rid(a), a.object).hoverSound = a.file; },
    goto: (a, nav) => { nav.to = String(a.room); },
    death: (a, nav) => { nav.death = a.text || ''; },
    restart: (a, nav) => { nav.restart = true; },
    ending: (a, nav) => { nav.ending = String(a.ending || ''); },
    puzzle: (a, nav) => { nav.puzzle = a; },
    jolt: a => {
      const el = rid(a) === S.room && objEl(a.object);
      if (!el) return;
      el.classList.remove('jolt'); void el.offsetWidth; el.classList.add('jolt');
      setTimeout(() => el.classList.remove('jolt'), 700);
    },
    animate: a => {
      const r = rid(a), ov = ovObj(r, a.object);
      const d = Number(a.duration) || 1000;
      ov.dx = (ov.dx || 0) + (Number(a.dx) || 0);
      ov.dy = (ov.dy || 0) + (Number(a.dy) || 0);
      const el = r === S.room && objEl(a.object);
      if (el) {
        el.style.transition = `left ${d}ms ease-in-out, top ${d}ms ease-in, opacity .8s`;
        setTimeout(() => {
          el.style.transition = '';
          if (a.hideAfter) { el.classList.add('gone'); }
        }, d);
      }
      if (a.hideAfter) ov.hidden = el ? undefined : true;
      if (a.hideAfter && el) setTimeout(() => { ov.hidden = true; save(); }, d + 800);
    },
    effect: a => {
      if (a.room && String(a.room) !== S.room) return;
      const el = document.createElement('div');
      el.className = 'obj kind-decor';
      el.style.pointerEvents = 'none';
      el.innerHTML = '<img alt="" src="' + BZ.paths.image(a.image) + '">';
      BZ.place(el, { x: +a.x || 0, y: +a.y || 0, w: +a.w || base.w }, base);
      stage.appendChild(el);
      setTimeout(() => { el.style.transition = 'opacity 1.5s'; el.style.opacity = 0; }, Number(a.duration) || 3000);
      setTimeout(() => el.remove(), (Number(a.duration) || 3000) + 1600);
    },
  };

  function restart() {
    if (!testMode) clearSaves();
    S = newState();
    hideAll();
    goRoom(S.room);
  }

  /* ---------------- okna ---------------- */
  function show(id) { $(id).classList.add('show'); }
  function hide(id) { $(id).classList.remove('show'); }
  function hideAll() { ['message', 'death', 'about', 'diary', 'start', 'levels', 'ending', 'puzzle'].forEach(hide); }

  /* ---------------- hádanky (minihry) ---------------- */
  const WIRE_COLORS = {
    'červená': '#d8342c', 'modrá': '#2f7fe0', 'žlutá': '#f2c230', 'zelená': '#3dbb55', 'bílá': '#ececec',
    'oranžová': '#f0802a', 'fialová': '#9a5ae0', 'černá': '#2a2a2a', 'hnědá': '#8a5a2b', 'šedá': '#8c8c8c', 'růžová': '#f07ab8',
  };
  /** „červená:⚡, modrá:⇄“ → [{color, name, sym}] */
  function parseWires(str) {
    return String(str || '').split(/[,;\n]+/).map(s => s.trim()).filter(Boolean).map(s => {
      const [c, sym] = s.split(':').map(x => (x || '').trim());
      const key = c.toLowerCase();
      return { name: c, color: WIRE_COLORS[key] || (/^#|^rgb/.test(c) ? c : '#bbb'), sym: sym || '?' };
    });
  }
  let puzzleCur = null;
  function openPuzzle(a) {
    puzzleCur = a;
    const box = $('puzzleBox');
    box.innerHTML = '';
    const head = document.createElement('div'); head.className = 'pz-title'; head.textContent = a.title || 'Hádanka';
    const txt = document.createElement('div'); txt.className = 'pz-text'; txt.innerHTML = a.text || '';
    const area = document.createElement('div'); area.className = 'pz-area';
    const foot = document.createElement('div'); foot.className = 'pz-foot';
    const status = document.createElement('span'); status.className = 'pz-status';
    const close = document.createElement('button'); close.type = 'button'; close.className = 'pz-close'; close.textContent = 'NECHAT TO BÝT';
    close.onclick = () => { hide('puzzle'); puzzleCur = null; };
    foot.append(status, close);
    box.append(head, txt, area, foot);
    show('puzzle');
    buildWires(a, area, status, () => solvePuzzle(a));
  }
  function solvePuzzle(a) {
    if (puzzleCur !== a) return;
    puzzleCur = null;
    setTimeout(() => { hide('puzzle'); runActions(a.onSolve || []); }, 900);
  }

  /** Minihra „spoj dráty“: vlevo konce kabelů, vpravo zdířky se značkami v jiném pořadí. */
  function buildWires(a, area, status, done) {
    const wires = parseWires(a.wires);
    if (!wires.length) { status.textContent = '(hádanka nemá zadané dráty)'; return; }
    const order = wires.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    if (order.length > 1 && order.every((v, i) => v === i)) order.push(order.shift());
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'pz-lines');
    const left = document.createElement('div'); left.className = 'pz-col pz-left';
    const right = document.createElement('div'); right.className = 'pz-col pz-right';
    area.append(svg, left, right);
    const ends = wires.map((w, i) => {
      const el = document.createElement('div'); el.className = 'pz-end'; el.style.setProperty('--c', w.color); el.title = w.name;
      el.dataset.i = i; left.appendChild(el); return el;
    });
    const sockets = order.map(i => {
      const el = document.createElement('div'); el.className = 'pz-socket'; el.dataset.i = i;
      el.innerHTML = '<span>' + BZ.esc(wires[i].sym) + '</span>'; right.appendChild(el); return el;
    });
    const linked = new Set();
    let mistakes = 0;
    const upd = () => { status.textContent = 'Zapojeno ' + linked.size + ' / ' + wires.length + (mistakes ? ' · jiskřilo ' + mistakes + '×' : ''); };
    upd();
    const pt = (el, side) => {
      const ar = area.getBoundingClientRect(), r = el.getBoundingClientRect();
      return [(side === 'l' ? r.right - 4 : r.left + 4) - ar.left, r.top + r.height / 2 - ar.top];
    };
    const path = (p1, p2) => {
      const mx = (p1[0] + p2[0]) / 2, sag = 18 + Math.abs(p2[1] - p1[1]) * .15;
      return `M${p1[0]},${p1[1]} C${mx},${p1[1] + sag} ${mx},${p2[1] + sag} ${p2[0]},${p2[1]}`;
    };
    const mkLine = (c, cls) => { const l = document.createElementNS(NS, 'path'); l.setAttribute('stroke', c); l.setAttribute('class', cls || ''); svg.appendChild(l); return l; };
    const fixed = [];
    const redraw = () => {
      const ar = area.getBoundingClientRect(); svg.setAttribute('viewBox', `0 0 ${ar.width} ${ar.height}`);
      fixed.forEach(f => f.l.setAttribute('d', path(pt(ends[f.i], 'l'), pt(sockets[order.indexOf(f.i)], 'r'))));
    };
    let drag = null;
    const begin = (i, e) => {
      if (linked.has(i) || puzzleCur !== a) return;
      e.preventDefault();
      if (drag) { drag.l.remove(); drag.el.classList.remove('active'); }
      drag = { i, el: ends[i], l: mkLine(wires[i].color, 'live') };
      drag.el.classList.add('active');
      move(e);
    };
    const move = e => {
      if (!drag) return;
      const ar = area.getBoundingClientRect();
      drag.l.setAttribute('d', path(pt(drag.el, 'l'), [e.clientX - ar.left, e.clientY - ar.top]));
    };
    const finish = (sockEl) => {
      if (!drag) return;
      const d = drag; drag = null; d.el.classList.remove('active');
      if (!sockEl) { d.l.remove(); return; }
      const si = +sockEl.dataset.i;
      if (si === d.i && !linked.has(si)) {
        linked.add(si); d.l.setAttribute('class', 'fixed'); fixed.push({ i: si, l: d.l });
        d.el.classList.add('ok'); sockEl.classList.add('ok'); sockEl.style.setProperty('--c', wires[si].color);
        playSfx('zapnout.mp3'); redraw(); upd();
        if (linked.size === wires.length) { status.textContent = a.solvedText || 'Hotovo!'; area.classList.add('solved'); done(); }
      } else {
        mistakes++; d.l.remove(); sockEl.classList.add('bad'); area.classList.add('shock');
        setTimeout(() => { sockEl.classList.remove('bad'); area.classList.remove('shock'); }, 450);
        playSfx('vypnout.mp3'); upd();
      }
    };
    ends.forEach((el, i) => el.addEventListener('pointerdown', e => begin(i, e)));
    sockets.forEach(el => el.addEventListener('click', () => { if (drag) finish(el); }));
    area.addEventListener('pointermove', move);
    area.addEventListener('pointerup', e => {
      if (!drag) return;
      const t = document.elementFromPoint(e.clientX, e.clientY);
      const s = t && t.closest('.pz-socket');
      if (s) finish(s);
      else if (t && t.closest('.pz-end')) { /* klik na konec drátu – čeká se na klik na zdířku */ }
      else finish(null);
    });
    addEventListener('resize', redraw);
    requestAnimationFrame(redraw);
  }

  /* ---------------- konce příběhu ---------------- */
  const ENDINGS_KEY = 'beznadej.endings.v1';
  const ENDING_KINDS = { good: '🌅 Dobrý konec', twist: '🔁 Zvrat', bad: '💀 Špatný konec', neutral: '⚖️ Konec' };
  const endingList = () => Object.entries(D.endings || {});
  function foundEndings() { try { return JSON.parse(localStorage.getItem(ENDINGS_KEY)) || []; } catch (e) { return []; } }
  function endingsSummary(highlight) {
    const found = foundEndings(), all = endingList();
    if (!all.length) return '';
    return 'NALEZENÉ KONCE ' + all.filter(([id]) => found.includes(id)).length + ' / ' + all.length + '<br>' +
      all.map(([id, e]) => found.includes(id) ? '<span class="' + (id === highlight ? 'now' : '') + '">' + BZ.esc(e.title || id) + '</span>' : '<span class="unk">???</span>').join(' · ');
  }
  function showEnding(id, preview) {
    const e = (D.endings || {})[id];
    if (!e) { console.warn('Neznámý konec', id); return; }
    if (!testMode && !preview) {
      const f = foundEndings();
      if (!f.includes(id)) { f.push(id); try { localStorage.setItem(ENDINGS_KEY, JSON.stringify(f)); } catch (x) { /* plno */ } }
    }
    hideTip(); stopVoice();
    $('ending').className = 'overlay kind-' + (e.kind || 'neutral');
    $('endingKind').textContent = ENDING_KINDS[e.kind] || ENDING_KINDS.neutral;
    $('endingTitle').textContent = e.title || '';
    $('endingFound').innerHTML = endingsSummary(id);
    // Titulky: odstavce textu (oddělené prázdným řádkem <br><br>), pak epilog podle toho, co hráč udělal
    // Obrázky: e.image = úvodní; e.images = { '2': 'soubor.jpg', … } = od kterého odstavce se mění (číslováno od 1);
    // epilog může mít vlastní image. Bez obrázku zůstává předchozí.
    let cur = e.image || '';
    const imgs = e.images || {};
    const paras = String(e.text || '').split(/(?:<br\s*\/?>\s*){2,}/i).map(t => t.trim()).filter(Boolean)
      .map((t, i) => { cur = imgs[i + 1] || cur; return { t, img: cur }; });
    (e.epilogue || []).filter(x => x.text && BZ.check(x.when, S)).forEach(x => { cur = x.image || cur; paras.push({ t: x.text, epi: true, img: cur }); });
    endVoices = e.voices || {};
    endSlides = [{ intro: true, img: e.image || '' }].concat(paras, [{ final: true, img: cur }]);
    $('endingBg').innerHTML = ''; endImgCur = null;
    if (e.music) setMusic(e.music, true);
    hideAll(); show('ending');
    endGo(0);
  }
  /* Konec jako film: obrázek se pomalu přibližuje a posouvá (Ken Burns), titulky po odstavcích. */
  let endSlides = [], endI = 0, endT = null;
  function endGo(i) {
    clearTimeout(endT);
    endI = Math.max(0, Math.min(i, endSlides.length - 1));
    const sl = endSlides[endI], ov = $('ending'), cap = $('endingCap');
    ov.classList.toggle('at-final', !!sl.final);
    ov.classList.toggle('at-intro', !!sl.intro);
    endShowImg(sl.img, endI);
    const html = sl.intro ? '<div class="end-line intro"><span class="k">' + BZ.esc($('endingKind').textContent) + '</span>' + BZ.esc($('endingTitle').textContent) + '</div>'
      : sl.final ? '' : '<div class="end-line' + (sl.epi ? ' epi' : '') + '">' + sl.t + '</div>';
    // titulky: předchozí pomalu zmizí (fade out), nový se objeví (fade in)
    const old = cap.firstElementChild, tok = endTok = (endTok || 0) + 1;
    if (old && !old.classList.contains('out')) { old.classList.add('out'); setTimeout(() => { if (endTok === tok) cap.innerHTML = html; }, 900); }
    else cap.innerHTML = html;
    $('endingDots').innerHTML = endSlides.map((_, k) => '<i class="' + (k === endI ? 'on' : k < endI ? 'done' : '') + '"></i>').join('');
    stopEndVoice();
    if (sl.final) return;
    const len = BZ.plainText(sl.t || '').length;
    const next = () => endGo(endI + 1);
    const vf = sl.t && endVoices[BZ.voiceHash(sl.t)];
    if (vf && started && soundOn()) {
      // namluvený odstavec: hudba se ztiší, další titulek až po dočtení
      const a = new Audio(BZ.paths.voice(vf)); endAudio = a;
      music.volume = settings.volume * 0.35;
      const my = endI;
      a.addEventListener('ended', () => { if (endAudio === a && endI === my) { endT = setTimeout(next, 1400); applyVolume(); } });
      a.addEventListener('error', () => { if (endAudio === a) endT = setTimeout(next, Math.max(5200, 2200 + len * 62)); });
      setTimeout(() => { if (endAudio === a && endI === my) a.play().catch(() => { endT = setTimeout(next, Math.max(5200, 2200 + len * 62)); }); }, 700);
      return;
    }
    endT = setTimeout(next, sl.intro ? 4200 : Math.max(5200, 2200 + len * 62));
  }
  let endAudio = null, endVoices = {}, endTok = 0, endImgCur = null;
  /** Obrázek konce: stejný obrázek jen změní pohyb kamery, jiný se plynule prolne přes předchozí. */
  function endShowImg(file, k) {
    const bg = $('endingBg');
    let img = bg.lastElementChild;
    if (!file) { bg.innerHTML = ''; endImgCur = null; return; }
    if (file !== endImgCur || !img) {
      endImgCur = file;
      img = document.createElement('img'); img.alt = ''; img.src = BZ.paths.image(file);
      if (bg.children.length) img.classList.add('xfade');
      bg.appendChild(img);
      const olds = [...bg.children].filter(x => x !== img);
      setTimeout(() => olds.forEach(x => x.remove()), 2000);
    }
    img.classList.remove('kb0', 'kb1', 'kb2', 'kb3'); void img.offsetWidth;
    img.classList.add('kb' + (k % 4));   // každý snímek jiný pohyb kamery
    if (img.classList.contains('xfade')) requestAnimationFrame(() => requestAnimationFrame(() => img.classList.remove('xfade')));
  }
  function stopEndVoice() { if (endAudio) { endAudio.pause(); endAudio = null; applyVolume(); } }
  function endNext() { if (!endSlides[endI] || endSlides[endI].final) return; endGo(endI + 1); }
  $('ending').addEventListener('click', ev => { if (ev.target.closest('button')) return; endNext(); });
  $('endingSkip').onclick = () => endGo(endSlides.length - 1);
  $('endingReplay').onclick = () => endGo(0);
  $('endingBack').onclick = () => { clearTimeout(endT); stopEndVoice(); hide('ending'); setMusic(R(S.room) && R(S.room).music, true); };
  $('endingNew').onclick = () => { clearTimeout(endT); stopEndVoice(); hide('ending'); restart(); };
  function isOpen(id) { return $(id).classList.contains('show'); }

  function showMessage(text, image, width) {
    $('messageBox').innerHTML = (text || '') +
      (image ? '<br><img src="' + BZ.paths.image(image) + '" style="width:' + (width || 40) + '%">' : '') +
      '<span class="close-hint">klikni pro zavření</span>';
    show('message');
  }
  $('message').addEventListener('click', () => { hide('message'); stopDuck(); });
  $('death').addEventListener('click', () => hide('death'));
  $('about').addEventListener('click', () => { hide('about'); if (started) setMusic(R(S.room) && R(S.room).music, true); });

  let toastT;
  function toast(t) {
    const el = $('toast'); el.textContent = t; el.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 1800);
  }

  /* ---------------- popiska ---------------- */
  const tip = $('tooltip');
  function showTip(html, el, isHotspot) {
    $('ttText').innerHTML = html;
    tip.classList.add('show');
    const r = el.getBoundingClientRect();
    const th = tip.offsetHeight, tw = tip.offsetWidth;
    let top = r.top - th + (isHotspot ? r.height / 3 : -4);
    let left = r.left + r.width / 2;
    left = Math.max(6, Math.min(left, innerWidth - tw - 6));
    top = Math.max(6, top);
    tip.style.left = left + 'px';
    tip.style.top = top + 'px';
  }
  function hideTip() { tip.classList.remove('show'); }

  /* ---------------- deník ---------------- */
  let DP = null;                // části dvoustrany
  const pages = () => (D.diary && D.diary.pages) || [];
  function buildDiary() {
    const sh = $('diarySheet');
    sh.style.width = 'min(96vw, calc((100vh - 110px) * 1456 / 816))'; // místo dole pro řadu čísel stránek
    DP = BZ.buildDiarySheet(sh, D.diary && D.diary.background);
    const x = document.createElement('button');
    x.className = 'diary-close'; x.title = 'Zavřít (Esc)'; x.textContent = '✕';
    x.onclick = closeDiary; sh.appendChild(x);
    const toc = document.createElement('div');
    toc.className = 'diary-toc'; toc.id = 'diaryToc'; sh.appendChild(toc);
    DP.prev.onclick = e => { e.stopPropagation(); diaryTurn(-1); };
    DP.next.onclick = e => { e.stopPropagation(); diaryTurn(1); };
    $('diary').addEventListener('click', e => { if (e.target.id === 'diary') closeDiary(); });
    sh.addEventListener('wheel', e => {
      const pg = e.target.closest('.page');
      if (pg && pg.scrollHeight > pg.clientHeight + 2) return;   // posouvá se text stránky
      e.preventDefault(); diaryTurn(e.deltaY > 0 ? 1 : -1);
    }, { passive: false });
  }
  function isUnread(i) {
    const k = BZ.diaryPageKey(pages()[i], S);
    return k !== '' && (S.diarySeen || {})[i] !== k;
  }
  function markSeen(i) {
    S.diarySeen = S.diarySeen || {};
    S.diarySeen[i] = BZ.diaryPageKey(pages()[i], S);
    save(); updateDiaryBadge();
  }
  let lastUnread = 0;
  function updateDiaryBadge(announce) {
    const n = pages().filter((p, i) => isUnread(i)).length;
    $('diaryBtn').classList.toggle('unread', n > 0);
    if (announce && n > lastUnread) toast('📖 Nový zápis v deníku');
    lastUnread = n;
  }
  function renderDiary() {
    const P = pages();
    if (!P.length) return;
    diaryIndex = Math.max(0, Math.min(diaryIndex, P.length - 1));
    const h = BZ.diaryPageHtml(P[diaryIndex], S);
    DP.a.innerHTML = h.left; DP.b.innerHTML = h.right;
    DP.a.scrollTop = 0; DP.b.scrollTop = 0;
    DP.no.textContent = (diaryIndex + 1) + '/' + P.length;
    DP.prev.style.visibility = diaryIndex > 0 ? '' : 'hidden';
    DP.next.style.visibility = diaryIndex < P.length - 1 ? '' : 'hidden';
    $('diaryToc').innerHTML = P.map((p, i) => {
      const un = BZ.pageUnlocked(p, S);
      return '<button class="' + (i === diaryIndex ? 'cur' : '') + (isUnread(i) ? ' unread' : '') + '" data-i="' + i + '" title="' +
        BZ.esc(un ? (p.title || '') + (p.subtitle ? ' ' + p.subtitle : '') : '???') + '">' + (i + 1) + '</button>';
    }).join('');
    $('diaryToc').querySelectorAll('button').forEach(b => b.onclick = e => {
      e.stopPropagation(); const i = +b.dataset.i; if (i !== diaryIndex) turnTo(i);
    });
    if (!h.locked) markSeen(diaryIndex);
  }
  function openDiary() {
    ensureStarted(); hideTip(); playSfx('diary.mp3');
    const first = pages().findIndex((p, i) => isUnread(i));
    diaryIndex = first >= 0 ? first : 0;
    renderDiary(); show('diary');
  }
  function closeDiary() { hide('diary'); }
  function turnTo(ni) {
    const dir = ni > diaryIndex ? 'turn-next' : 'turn-prev';
    playSfx('stranka.mp3');
    DP.a.classList.add(dir); DP.b.classList.add(dir);
    setTimeout(() => {
      diaryIndex = ni; renderDiary();
      DP.a.classList.remove(dir); DP.b.classList.remove(dir);
    }, 200);
  }
  function diaryTurn(d) {
    const ni = Math.max(0, Math.min(pages().length - 1, diaryIndex + d));
    if (ni !== diaryIndex) turnTo(ni);
  }

  /* ---------------- terminál / chat s AI (Erebus) ---------------- */
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const matches = (text, keywords) => (keywords || []).some(k => k && norm(text).includes(norm(k)));

  function buildTerminal(el, o) {
    const t = o.terminal || {};
    const key = S.room + ':' + o.id;
    const hist = S.chat[key] || (S.chat[key] = []);
    el.innerHTML = '<div class="term-log"></div><form class="term-form" autocomplete="off">' +
      '<input maxlength="300" placeholder="' + BZ.esc(t.placeholder || 'Napiš zprávu...') + '"><button type="submit">Odeslat</button></form>';
    const log = el.querySelector('.term-log'), form = el.querySelector('form'), input = el.querySelector('input');
    const add = (cls, text) => { const d = document.createElement('div'); d.className = cls; d.textContent = text; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; };
    const userCount = () => hist.filter(m => m.role === 'user').length;
    const limitReached = () => t.maxExchanges && userCount() >= t.maxExchanges;
    const rest = () => {
      add('ai', t.greeting || '');
      hist.forEach(m => add(m.role === 'user' ? 'me' : 'ai', m.content));
      if (limitReached()) { add('sys', (t.name || 'AI') + ' ukončil spojení.'); input.disabled = true; }
    };
    if (t.banner || (t.boot && t.boot.length)) {
      // připojení k terminálu: bootovací řádky + ASCII grafika, pak teprve uvítání (kliknutí/klávesa přeskočí)
      input.disabled = true;
      bootTerminal(el, log, t).then(() => { rest(); if (!limitReached()) { input.disabled = false; if (!('ontouchstart' in window)) input.focus(); } });
    } else rest();

    el.addEventListener('mousedown', e => e.stopPropagation());
    form.addEventListener('submit', async e => {
      e.preventDefault();
      ensureStarted();
      const q = input.value.trim();
      if (!q || input.disabled) return;
      input.value = ''; input.disabled = true;
      add('me', q);
      hist.push({ role: 'user', content: q });
      fireTriggers(t, 'player', q);
      const wait = add('ai cursor', '');
      const reply = await askAI(o, t, hist, q);
      wait.classList.remove('cursor');
      await typeInto(wait, reply, log);
      hist.push({ role: 'assistant', content: reply });
      fireTriggers(t, 'reply', reply);
      save();
      if (limitReached()) add('sys', (t.name || 'AI') + ' ukončil spojení.');
      else { input.disabled = false; input.focus(); }
    });
  }

  /** Úvodní animace terminálu. Řádky „boot“ se vypíšou jako systémové hlášky, „banner“ je ASCII grafika (@ = svítící oko). */
  function bootTerminal(el, log, t) {
    return new Promise(done => {
      let skip = false, finished = false;
      const onSkip = () => { skip = true; };
      el.addEventListener('mousedown', onSkip);
      document.addEventListener('keydown', onSkip, { once: true });
      if (t.bootSound) playSfx(t.bootSound);
      const sleep = ms => skip ? Promise.resolve() : new Promise(r => setTimeout(r, ms));
      const line = (cls, txt) => { const d = document.createElement('div'); d.className = cls; d.textContent = txt; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; };
      (async () => {
        for (const b of (t.boot || [])) {
          const d = line('sys boot', '');
          for (let i = 1; i <= b.length; i += 3) { d.textContent = b.slice(0, i); await sleep(12); }
          d.textContent = b; await sleep(110);
        }
        if (t.banner) {
          const pre = document.createElement('pre'); pre.className = 'term-art'; log.appendChild(pre);
          const rows = String(t.banner).replace(/\s+$/, '').split('\n');
          for (const r of rows) {
            pre.innerHTML += BZ.esc(r).replace(/@/g, '<span class="eye">@</span>') + '\n';
            log.scrollTop = log.scrollHeight;
            await sleep(45);
          }
          await sleep(250);
        }
        el.removeEventListener('mousedown', onSkip);
        document.removeEventListener('keydown', onSkip);
        if (!finished) { finished = true; done(); }
      })();
    });
  }

  function typeInto(el, text, log) {
    return new Promise(res => {
      let i = 0;
      const step = () => {
        i += 2;
        el.textContent = text.slice(0, i);
        log.scrollTop = log.scrollHeight;
        if (i < text.length) setTimeout(step, 22); else res();
      };
      step();
    });
  }

  async function askAI(o, t, hist, q) {
    const ep = D.meta.chatEndpoint;
    if (ep && /^https?:/.test(location.protocol)) {
      try {
        const body = {
          room: S.room, object: o.id,
          messages: hist.slice(-12),
          state: t.useGameState ? {
            visited: S.visited.map(id => (R(id) && R(id).name) || id),
            items: S.inventory.map(i => (D.items[i] && D.items[i].name) || i),
          } : null,
        };
        const res = await fetch(ep, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
        if (res.ok) { const j = await res.json(); if (j.reply) return j.reply; }
      } catch (e) { console.warn('Chat nedostupný, použiju offline odpovědi', e); }
    }
    await new Promise(r => setTimeout(r, 700));
    const hit = (t.offline || []).find(x => matches(q, x.keywords));
    if (hit) return hit.reply;
    const def = t.offlineDefault || ['...'];
    return def[Math.floor(Math.random() * def.length)];
  }

  function fireTriggers(t, on, text) {
    (t.triggers || []).forEach((tr, i) => {
      if ((tr.on || 'player') !== on) return;
      const flag = '_trig_' + S.room + '_' + i;
      if (tr.once !== false && S.flags[flag]) return;
      if (!matches(text, tr.keywords)) return;
      if (!BZ.check(tr.when, S)) return;
      S.flags[flag] = true;
      setTimeout(() => runActions(tr.actions || []), on === 'reply' ? 400 : 0);
    });
  }

  /* ---------------- ovládání ---------------- */
  function updateMusicBtn() { $('musicBtn').style.textDecoration = settings.music ? '' : 'line-through'; }
  $('musicBtn').onclick = () => {
    settings.music = !settings.music; saveSettings(); updateMusicBtn();
    if (settings.music) { started = true; music.play().catch(() => { }); } else music.pause();
  };
  function updateSoundBtn() {
    $('soundBtn').style.textDecoration = soundOn() ? '' : 'line-through';
    document.body.classList.toggle('no-sound', !soundOn());
  }
  $('soundBtn').onclick = () => {
    settings.sound = !soundOn(); saveSettings(); updateSoundBtn();
    if (!soundOn()) {
      stopVoice();
      if (hoverAudio) { hoverAudio.pause(); hoverAudio = null; }
      if (duckAudio) { duckAudio.pause(); stopDuck(); }
      // vyprávění konce: utichne a titulky pojedou dál podle délky textu
      if (endAudio) { const a = endAudio; a.pause(); a.dispatchEvent(new Event('error')); applyVolume(); }
    }
    toast(soundOn() ? '🔊 Zvuky zapnuty' : '🔇 Zvuky a mluvené slovo vypnuty');
  };
  updateSoundBtn();
  $('volume').value = settings.volume;
  $('volume').oninput = e => { settings.volume = +e.target.value; applyVolume(); saveSettings(); };
  $('diaryBtn').onclick = openDiary;
  $('menuBtn').onclick = openMenu;
  $('aboutLink').onclick = openAbout;

  /* ---------------- Buy Me a Coffee (podpora autora) ---------------- */
  function loadSupportWidget() {
    const id = D.meta.buyMeACoffee;
    if (!id || testMode || document.querySelector('script[data-name="BMC-Widget"]')) return;
    const sc = document.createElement('script');
    const attrs = {
      'data-name': 'BMC-Widget', 'data-cfasync': 'false', 'data-id': id,
      'data-description': D.meta.buyMeACoffeeText || 'Podpořit tuto hru.',
      'data-message': '', 'data-color': '#555555', 'data-position': 'Right', 'data-x_margin': '18', 'data-y_margin': '18',
    };
    Object.entries(attrs).forEach(([k, v]) => sc.setAttribute(k, v));
    sc.src = 'https://cdnjs.buymeacoffee.com/1.0.0/widget.prod.min.js';
    // widget se vykresluje při DOMContentLoaded, který už proběhl – vyvoláme ho znovu
    sc.onload = () => window.dispatchEvent(new Event('DOMContentLoaded'));
    document.body.appendChild(sc);
  }

  /* ---------------- počítadlo návštěv (jen na webu s PHP) ---------------- */
  function countVisit() {
    const ep = D.meta.counterEndpoint;
    if (!ep || !/^https?:/.test(location.protocol) || testMode) return;
    const counted = sessionStorage.getItem('beznadej.counted');
    fetch(ep, { method: counted ? 'GET' : 'POST' })
      .then(r => r.ok ? r.json() : null)
      .then(j => {
        if (!j || j.count == null) return;
        sessionStorage.setItem('beznadej.counted', '1');
        $('visits').textContent = ' · Návštěv: ' + Number(j.count).toLocaleString('cs-CZ');
      })
      .catch(() => { });
  }

  function openAbout() {
    ensureStarted();
    if (D.meta.aboutMusic) setMusic(D.meta.aboutMusic, true);
    show('about');
  }
  function openMenu() {
    const sv = started && !isDeathRoom(S.room) ? S : savedGame();
    $('btnContinue').style.display = sv ? '' : 'none';
    $('btnContinue').innerHTML = sv ? 'POKRAČOVAT' + '<small>' + BZ.esc(slotInfo(sv)) + '</small>' : '';
    const old = olderGame();
    $('btnOlder').style.display = old ? '' : 'none';
    $('btnOlder').innerHTML = old ? 'POZICE PŘED 5 MINUTAMI<small>' + BZ.esc(slotInfo(old)) + '</small>' : '';
    const canSave = started && S && !isDeathRoom(S.room) && !testMode;
    $('btnSaveSlot').style.display = canSave ? '' : 'none';
    const slot = slotGame();
    $('btnSaveSlot').innerHTML = 'ULOŽIT POZICI' + (slot ? '<small>přepíše: ' + BZ.esc(slotInfo(slot)) + '</small>' : '');
    $('btnLoadSlot').style.display = slot ? '' : 'none';
    $('btnLoadSlot').innerHTML = slot ? 'NAČÍST ULOŽENOU POZICI<small>' + BZ.esc(slotInfo(slot)) + '</small>' : '';
    $('endingsInfo').innerHTML = endingsSummary();
    show('start');
  }
  $('btnContinue').onclick = () => {
    hide('start');
    if (started && isDeathRoom(S.room)) { loadGame(savedGame()); return; }
    if (!started) {
      ensureStarted();
      const s = savedGame(); if (s) S = Object.assign(newState(), s);
      beginGame();
    }
  };
  $('btnSaveSlot').onclick = () => {
    if (slotGame() && !confirm('Přepsat dříve uloženou pozici?')) return;
    if (saveSlot()) { hide('start'); toast('💾 Pozice uložena: ' + slotInfo(S)); }
    else toast('Pozici se nepodařilo uložit.');
  };
  $('btnLoadSlot').onclick = () => {
    const s = slotGame(); if (!s) return;
    if (started && !isDeathRoom(S.room) && !confirm('Načíst uloženou pozici? Postup od té doby se ztratí.')) return;
    hide('start'); loadGame(s);
  };
  $('btnOlder').onclick = () => {
    const o = olderGame(); if (!o) return;
    if (started && !confirm('Vrátit se na pozici před 5 minutami? Postup od té doby se ztratí.')) return;
    hide('start'); loadGame(o);
  };
  $('btnNew').onclick = () => {
    if ((started || savedGame()) && !confirm('Opravdu začít novou hru? Dosavadní postup (obě uložené pozice) se smaže.')) return;
    ensureStarted();
    hide('start');
    if (!testMode) clearSaves();
    S = newState();
    beginGame();
  };
  // nápověda: hvězdičky u míst, kde se dá něco udělat (lze vypnout v menu)
  const showHintsState = () => {
    document.body.classList.toggle('no-hints', settings.hints === false);
    $('btnHints').innerHTML = 'HVĚZDIČKY U AKTIVNÍCH MÍST<small>' + (settings.hints === false ? 'vypnuto – klikni pro zapnutí' : 'zapnuto – klikni pro vypnutí') + '</small>';
  };
  $('btnHints').onclick = () => { settings.hints = settings.hints === false; saveSettings(); showHintsState(); };
  showHintsState();
  // rudé jiskry kolem nepřátel (lze vypnout v menu)
  const showSparksState = () => {
    document.body.classList.toggle('no-sparks', settings.sparks === false);
    $('btnSparks').innerHTML = 'RUDÉ JISKRY KOLEM NEPŘÁTEL<small>' + (settings.sparks === false ? 'vypnuto – klikni pro zapnutí' : 'zapnuto – klikni pro vypnutí') + '</small>';
  };
  $('btnSparks').onclick = () => { settings.sparks = settings.sparks === false; saveSettings(); showSparksState(); };
  showSparksState();
  $('btnAbout').onclick = openAbout;

  function beginGame() {
    document.body.classList.remove('not-started');
    $('diaryBtn').style.display = '';
    updateDiaryBadge(false);
    goRoom(S.room, { instant: true });
  }

  /* ---------------- GOD MÓD (pro autora / testování) ----------------
   * napiš g-o-d → god mód zapnut (platí do zavření karty)
   *   P       → všechny předměty do inventáře
   *   l-e-v   → okno pro skok do libovolného levelu (místnosti) */
  let godMode = sessionStorage.getItem('beznadej.god') === '1', keySeq = '', keySeqT;
  function setGod(on) {
    godMode = on;
    sessionStorage.setItem('beznadej.god', on ? '1' : '0');
    document.body.classList.toggle('god', on);
    toast(on ? '⚡ GOD MÓD zapnut – P = všechny předměty, L E V = skok do levelu, konce a příšery, G O D = vypnout' : 'GOD MÓD vypnut');
  }
  function giveAllItems() {
    Object.keys(D.items).forEach(i => giveItem(i, false));
    save(); toast('⚡ Máš všechny předměty (' + Object.keys(D.items).length + ')');
  }
  function openLevels() {
    const list = $('levelList'), q = $('levelSearch');
    const draw = () => {
      const f = q.value.trim().toLowerCase();
      list.innerHTML = '';
      // god mód: přehrání konců (nepočítají se do nalezených)
      endingList().filter(([id, e]) => !f || ('konec ' + id + ' ' + (e.title || '')).toLowerCase().includes(f)).forEach(([id, e]) => {
        const b = document.createElement('button');
        b.className = 'level end';
        b.innerHTML = '<img loading="lazy" src="' + BZ.paths.image(e.image || '') + '" alt=""><span><b>🎬 KONEC</b> ' + BZ.esc(e.title || id) + ' <i>' + BZ.esc(ENDING_KINDS[e.kind] || '') + '</i></span>';
        b.addEventListener('click', () => { hide('levels'); showEnding(id, true); });
        list.appendChild(b);
      });
      // god mód: přehled příšer – klik skočí do místnosti a přehraje jejich útok
      const MODES = { splat: 'skok na sklo', miss: 'skok vedle', slap: 'facka', crawl: 'odplazení', shoo: 'odhánění', stick: 'přilepení', mud: 'bláto', reveal: 'otevření' };
      Object.entries(D.rooms).forEach(([id, r]) => (r.objects || []).forEach(o => {
        const at = attackOf(o); if (!at || !ATTACK_DEF[at.mode]) return;
        const label = '#' + id + ' ' + (r.name || '') + ' ' + o.id;
        if (f && !('příšera ' + label + ' ' + at.mode + ' ' + (MODES[at.mode] || '')).toLowerCase().includes(f)) return;
        const b = document.createElement('button');
        b.className = 'level mon';
        b.innerHTML = '<img loading="lazy" src="' + BZ.paths.image(o.image || at.flyImage || roomImage(id)) + '" alt=""><span><b>👾 ' + BZ.esc(o.id) + '</b> #' + BZ.esc(id) + ' <i>' + BZ.esc(MODES[at.mode] || at.mode) + '</i></span>';
        b.addEventListener('click', () => {
          hide('levels'); hideAll(); goRoom(id, { instant: true });
          setTimeout(() => {
            const el = objEl(o.id); if (!el) return toast('Příšera v místnosti není vidět');
            el.style.display = ''; el.classList.remove('gone');
            creatureAttack(o, el, at);
          }, 900);
        });
        list.appendChild(b);
      }));
      Object.entries(D.rooms).filter(([id, r]) => !f || ('#' + id + ' ' + (r.name || '')).toLowerCase().includes(f)).forEach(([id, r]) => {
        const b = document.createElement('button');
        b.className = 'level' + (id === S.room ? ' cur' : '');
        b.innerHTML = '<img loading="lazy" src="' + BZ.paths.image(roomImage(id)) + '" alt=""><span><b>#' + BZ.esc(id) + '</b> ' + BZ.esc(r.name || '') + (S.visited.includes(id) ? '' : ' <i>nenavštíveno</i>') + '</span>';
        b.addEventListener('click', () => { hide('levels'); hideAll(); goRoom(id, { instant: true }); toast('⚡ Skok do #' + id + ' ' + (r.name || '')); });
        list.appendChild(b);
      });
    };
    q.value = ''; q.oninput = draw;
    q.onkeydown = e => { if (e.key === 'Enter') { const b = list.querySelector('.level'); if (b) b.click(); } else if (e.key === 'Escape') hide('levels'); };
    draw(); show('levels');
    setTimeout(() => q.focus(), 50);
  }
  $('levels').addEventListener('click', e => { if (e.target.id === 'levels') hide('levels'); });
  if (godMode) document.body.classList.add('god');

  document.addEventListener('keydown', e => {
    if (e.target.matches('input, textarea')) return;
    // tajné sekvence mají přednost před D (deník) a V (předčítání)
    if (e.key.length === 1 && !e.ctrlKey && !e.altKey && !e.metaKey) {
      keySeq = (keySeq + e.key.toLowerCase()).slice(-3);
      clearTimeout(keySeqT); keySeqT = setTimeout(() => { keySeq = ''; }, 1500);
      if (keySeq === 'god' && started) { keySeq = ''; setGod(!godMode); return; }
      if (godMode && started && keySeq === 'lev') { keySeq = ''; openLevels(); return; }
      if (godMode && started && e.key.toLowerCase() === 'p' && !document.querySelector('.overlay.show')) { giveAllItems(); return; }
    }
    if (isOpen('ending')) {
      if (e.key.toLowerCase() === 'm') $('musicBtn').click();
      else if (e.key.toLowerCase() === 'z') $('soundBtn').click();
      else if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') { e.preventDefault(); endNext(); }
      else if (e.key === 'ArrowLeft') endGo(endI - 1);
      else if (e.key === 'Escape') endGo(endSlides.length - 1);
      return;
    }
    if (isOpen('puzzle')) { if (e.key === 'Escape') { hide('puzzle'); puzzleCur = null; } return; }   // na závěrečné obrazovce jen tlačítka
    if (e.key === 'Escape') {
      if (isOpen('levels')) { hide('levels'); return; }
      if (isOpen('message')) { hide('message'); stopDuck(); }
      else if (isOpen('diary')) closeDiary();
      else if (isOpen('death')) hide('death');
      else if (isOpen('about')) hide('about');
      else if (isOpen('start')) { if (started) hide('start'); }
      else openMenu();
    } else if ((e.key === 'Enter' || e.key === ' ') && isOpen('message')) { e.preventDefault(); hide('message'); stopDuck(); }
    else if (isOpen('diary') && e.key === 'ArrowRight') diaryTurn(1);
    else if (isOpen('diary') && e.key === 'ArrowLeft') diaryTurn(-1);
    else if (e.key.toLowerCase() === 'd' && started) { isOpen('diary') ? closeDiary() : openDiary(); }
    else if (e.key.toLowerCase() === 'm') $('musicBtn').click();
    else if (e.key.toLowerCase() === 'z') $('soundBtn').click();
    else if (e.key.toLowerCase() === 'v' && started && !document.querySelector('.overlay.show')) toggleVoice();
    else if (/^[1-9]$/.test(e.key) && started && !document.querySelector('.overlay.show')) {
      const it = S.inventory[+e.key - 1]; if (it) useItem(it);
    }
  });
  document.addEventListener('pointerdown', () => { if (testMode) ensureStarted(); }, { once: true });

  /* ---------------- start ---------------- */
  function init() {
    base = BZ.base(D);
    $('ver').textContent = D.meta.version || '';
    countVisit();
    loadSupportWidget();
    document.title = '+ ' + (D.meta.title || 'BEZNADĚJ').toUpperCase() + ' +';
    if (P.has('debug')) stage.classList.add('debug');
    buildDiary();
    updateMusicBtn();
    S = newState();
    if (testMode) {
      document.body.classList.remove('not-started');
      if (P.get('room')) S.room = String(P.get('room'));
      (P.get('items') || '').split(',').filter(Boolean).forEach(i => giveItem(i, false));
      (P.get('flags') || '').split(',').filter(Boolean).forEach(f => S.flags[f] = true);
      $('diaryBtn').style.display = '';
      updateDiaryBadge(false);
      goRoom(S.room, { instant: true });
      setTimeout(() => toast('Testovací režim – postup se neukládá'), 400);
    } else {
      const sr = R(String(D.meta.startRoom));
      if (sr && sr.image) $('start').style.setProperty('--start-bg', 'url("' + BZ.paths.image(sr.image) + '")');
      setMusic(D.meta.startMusic);
      openMenu();
    }
  }

  if (P.has('preview') && window.opener) {
    let done = false;
    window.addEventListener('message', e => {
      if (e.data && e.data.type === 'bz-preview-data' && !done) { done = true; D = e.data.data; init(); }
    });
    window.opener.postMessage({ type: 'bz-preview-ready' }, '*');
    setTimeout(() => { if (!done) { done = true; init(); } }, 1500);
  } else init();
})();
