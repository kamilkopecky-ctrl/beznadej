/* Sdílené pomůcky pro hru i editor.
 *
 * POZICOVÁNÍ OBJEKTŮ
 * Všechny obrázky scén mají rozměr 1456 x 816 px (meta.baseWidth / baseHeight).
 * Objekt má souřadnice x, y (levý horní roh) a šířku w (volitelně výšku h)
 * v pixelech tohoto originálu. Na obrazovce se převádí na procenta, takže
 * scéna se může libovolně zvětšovat/zmenšovat a objekty sedí na místě.
 *   left  = x / 1456 * 100 %
 *   top   = y / 816  * 100 %
 *   width = w / 1456 * 100 %
 */
(function () {
  const B = {};

  B.paths = {
    image: f => 'assets/images/' + f,
    sound: f => 'assets/sounds/' + f,
    music: f => 'assets/music/' + f,
    voice: f => 'assets/voices/' + f,
  };

  /** Čistý text z popisu (bez HTML) – to se posílá do hlasu a podle toho se pozná, jestli nahrávka sedí. */
  B.plainText = function (html) {
    return String(html || '')
      .replace(/<br\s*\/?>/gi, ' ').replace(/<\/(p|div)>/gi, ' ').replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
      .replace(/\s+/g, ' ').trim();
  };
  B.voiceHash = function (html) {
    const t = B.plainText(html); let x = 0;
    for (let i = 0; i < t.length; i++) x = (x * 31 + t.charCodeAt(i)) | 0;
    return (x >>> 0).toString(36);
  };
  /** Nahrávka místnosti pro daný text (popis se může během hry změnit akcí – pak hledáme ve variantách). */
  B.roomVoice = function (room, html) {
    if (!room) return null;
    const h = B.voiceHash(html);
    const list = [room.voice].concat(room.voiceAlt || []).filter(Boolean);
    return list.find(v => v.file && v.hash === h) || null;
  };

  B.base = function (data) {
    const m = (data && data.meta) || {};
    return { w: m.baseWidth || 1456, h: m.baseHeight || 816 };
  };

  /** Nastaví pozici/velikost elementu v procentech podle souřadnic originálu. */
  B.place = function (el, o, base, dx, dy) {
    dx = dx || 0; dy = dy || 0;
    el.style.left = ((o.x + dx) / base.w * 100) + '%';
    el.style.top = ((o.y + dy) / base.h * 100) + '%';
    el.style.width = (o.w / base.w * 100) + '%';
    el.style.setProperty('--tw', (o.w / base.w * 100) + 'cqw');
    if (o.fs) el.style.setProperty('--gk', o.fs); else el.style.removeProperty('--gk');
    if (o.h) el.style.height = (o.h / base.h * 100) + '%';
    else el.style.height = '';
    const tr = [];
    if (o.flip) tr.push('scaleX(-1)');
    if (o.rotate) tr.push('rotate(' + o.rotate + 'deg)');
    el.style.setProperty('--tr', tr.join(' ') || 'none');
    el.style.opacity = (o.opacity != null && o.opacity !== '') ? o.opacity : '';
    el.style.zIndex = o.z != null && o.z !== '' ? (10 + Number(o.z)) : '';
  };

  /** Pohyb příšer: náhodná fáze animací (aby se stejné příšery nehýbaly naráz)
   *  a „hlava“ – druhá vrstva obrázku s měkkou maskou, která se kolem krku natáčí.
   *  o.head = { x, y, rx, ry } v % obrázku (střed hlavy a poloosy). */
  B.MOTIONS = [
    ['breathe', 'Dýchání', 'jemně se nadechuje'],
    ['m-twitch', 'Škubání', 'občas sebou škubne'],
    ['m-sway', 'Houpání', 'houpe se (visí ze stropu)'],
    ['m-crawl', 'Plazení', 'pomalu popolézá sem a tam'],
    ['m-skitter', 'Cupitání', 'rychlé krátké přeběhy (mravenci)'],
    ['m-fly', 'Let', 'vznáší se a třepotá (vosy, můry)'],
    ['m-squish', 'Pulzování', 'slizce se smršťuje a natahuje (larvy)'],
    ['m-lunge', 'Výpad', 'při najetí myší se vymrští dopředu'],
  ];
  /* přehrávání fází: klid na snímku 0, pak 1→2→…→poslední, chvíli drží a vrací se zpět */
  const frEls = new Set(); let frTimer = null;
  B.frameTick = function (el) {
    frEls.add(el);
    if (el._frNext == null) { el._frNext = performance.now() + 800 + Math.random() * 3000; el._frSeq = null; }
    if (frTimer) return;
    frTimer = setInterval(() => {
      const now = performance.now();
      frEls.forEach(e => {
        if (!e.isConnected) { frEls.delete(e); return; }
        if (now < e._frNext) return;
        const n = e.querySelectorAll(':scope > .pw.fr').length;
        if (!e._frSeq) { const up = []; for (let i = 1; i <= n; i++) up.push(i); const dn = up.slice(0, -1).reverse(); e._frSeq = up.concat(dn, [0]); e._frI = 0; }
        const k = e._frSeq[e._frI++];
        e.querySelectorAll(':scope > .pw.fr').forEach((w, i) => w.classList.toggle('on', i + 1 === k));
        e.classList.toggle('fr-on', k > 0);
        if (e._frI >= e._frSeq.length) { e._frSeq = null; e._frNext = now + 1800 + Math.random() * 4500; }
        else e._frNext = now + (k === n ? (e._frHold || .6) * 1000 : 110);
      });
      if (!frEls.size) { clearInterval(frTimer); frTimer = null; }
    }, 40);
  };
  B.decorate = function (el, o) {
    const cls = String(o.className || '');
    // Energetický portál (className 'portal'): vrstvy víru, záře a jisker – čistě CSS, bez obrázku
    let pf = el.querySelector(':scope > .portal-fx');
    if (!/(^|\s)portal(\s|$)/.test(cls)) { if (pf) pf.remove(); }
    else if (!pf) {
      pf = document.createElement('div'); pf.className = 'portal-fx';
      pf.innerHTML = '<div class="pf-glow"></div><div class="pf-swirl"></div><div class="pf-swirl b"></div><div class="pf-core"></div><div class="pf-sparks"></div>';
      const sp = pf.querySelector('.pf-sparks'), R = Math.random;
      for (let i = 0; i < 22; i++) { const k = document.createElement('i');
        k.style.setProperty('--a', (R() * 360).toFixed(0) + 'deg'); k.style.setProperty('--d', (1.4 + R() * 1.6).toFixed(2) + 's');
        k.style.animationDelay = (-R() * 3).toFixed(2) + 's'; sp.appendChild(k); }
      el.querySelectorAll(':scope > img:not(.part)').forEach(im => { if (!o.image) im.remove(); });
      el.appendChild(pf);
    }
    const moving = /\b(breathe|m-[a-z]+)\b/.test(cls) || o.head;
    const imgs = () => el.querySelectorAll(':scope > img:not(.part)');
    let head = el.querySelector(':scope > img.head');
    if (o.head && o.image) {
      if (!head) { head = document.createElement('img'); head.className = 'head'; head.alt = ''; head.draggable = false; el.appendChild(head); }
      const h = o.head, x = +h.x || 50, y = +h.y || 30, rx = +h.rx || 15, ry = +h.ry || 20;
      el.style.setProperty('--hx', x + '%'); el.style.setProperty('--hy', y + '%');
      el.style.setProperty('--hrx', rx + '%'); el.style.setProperty('--hry', ry + '%');
      el.style.setProperty('--hpy', Math.min(100, y + ry * .8) + '%');
      el.classList.add('has-head');
    } else if (head) { head.remove(); el.classList.remove('has-head'); }
    // Pohyblivé díly: samostatné vrstvy (křídla, hlava, noha) nad tělem, každá s vlastním pohybem.
    // o.parts = [{ image, anim: 'flap'|'flapx'|'flapxf'|'nod'|'kick'|'wiggle'|'dangle'|'pinch'|'pinchr'|'scrab', px, py, under }]  (under = díl leží ZA tělem, např. křídla)  (px/py = bod otáčení v % obrázku)
    const parts = (o.parts || []).filter(p => p && p.image);
    const wraps = el.querySelectorAll(':scope > .pw:not(.eyes-w):not(.fr)');
    wraps.forEach((w, i) => { if (i >= parts.length) w.remove(); });
    const pinchDelay = (-Math.random() * 3).toFixed(2) + 's';
    parts.forEach((p, i) => {
      let w = el.querySelectorAll(':scope > .pw:not(.eyes-w):not(.fr)')[i];
      if (!w) { w = document.createElement('div'); w.className = 'pw'; const im = document.createElement('img'); im.alt = ''; im.draggable = false; w.appendChild(im); el.appendChild(w); }
      const im = w.firstChild;
      im.className = 'part p-' + (p.anim || 'wiggle');
      w.classList.toggle('under', !!p.under);
      const u = B.paths.image(p.image); if (im.getAttribute('src') !== u) im.src = u;
      im.style.setProperty('--px', (p.px != null ? p.px : 50) + '%');
      im.style.setProperty('--py', (p.py != null ? p.py : 50) + '%');
      // kusadla (pinch/pinchr) cvakají spolu – sdílené zpoždění pro celý objekt
      im.style.animationDelay = /^pinch/.test(p.anim || '') ? pinchDelay : (-Math.random() * 4).toFixed(2) + 's';
    });
    el.classList.toggle('has-parts', parts.length > 0);
    el.classList.toggle('has-under', parts.some(p => p.under));
    // Fáze (snímky): o.frames = ['b.png','c.png'] – další snímky k hlavnímu obrázku (tlama zavřená → pootevřená → otevřená,
    // hlava dole → výš → nejvýš). Hra je občas přehraje tam a zpátky; o.frameHold = jak dlouho drží poslední fázi (s).
    const frames = (o.frames || []).filter(Boolean);
    el.querySelectorAll(':scope > .pw.fr').forEach((w, i) => { if (i >= frames.length) w.remove(); });
    frames.forEach((f, i) => {
      let w = el.querySelectorAll(':scope > .pw.fr')[i];
      if (!w) { w = document.createElement('div'); w.className = 'pw fr'; const im = document.createElement('img'); im.alt = ''; im.draggable = false; w.appendChild(im); el.appendChild(w); }
      const u = B.paths.image(f); if (w.firstChild.getAttribute('src') !== u) w.firstChild.src = u;
    });
    if (frames.length) { el._frHold = +o.frameHold || 0.6; B.frameTick(el); } else { el._frOn = false; el.classList.remove('fr-on'); }
    // Svítící oči (hlavně pro černobílé příšery): o.eyes = [{ x, y, s, c }] – střed a průměr v % šířky obrázku, barva
    const eyes = (o.eyes || []).filter(e => e && e.x != null);
    let ew = el.querySelector(':scope > .eyes-w');
    const blink = (-Math.random() * 7).toFixed(2) + 's', bl = (5.5 + Math.random() * 4).toFixed(1) + 's';
    if (!eyes.length) { if (ew) ew.remove(); }
    else {
      if (!ew) { ew = document.createElement('div'); ew.className = 'pw eyes-w'; el.appendChild(ew); }
      ew.innerHTML = '';
      eyes.forEach(e => { const s = document.createElement('span'); s.className = 'eye';
        s.style.left = e.x + '%'; s.style.top = e.y + '%'; s.style.width = (e.s || 4) + '%';
        s.style.setProperty('--ec', e.c || '#ff2a1a'); s.style.animationDelay = (-Math.random() * 3).toFixed(2) + 's, ' + blink; s.style.setProperty('--bl', bl); ew.appendChild(s); });
    }
    // Nepřátelé: místo obrysu rudé jiskry stoupající zespodu nahoru
    const enemy = /(^|\s)enemy(\s|$)/.test(o.className || '');
    let sp = el.querySelector(':scope > .sparks');
    if (!enemy) { if (sp) sp.remove(); }
    else if (!sp) {
      sp = document.createElement('div'); sp.className = 'sparks';
      for (let i = 0; i < 14; i++) { const k = document.createElement('i'), R = Math.random;
        k.style.left = (8 + R() * 84).toFixed(1) + '%'; k.style.setProperty('--b0', (R() * 30).toFixed(1) + '%');
        k.style.setProperty('--sz', (0.55 + R() * 0.55).toFixed(2) + 'cqw'); k.style.setProperty('--d', (2.2 + R() * 2.4).toFixed(2) + 's');
        k.style.setProperty('--dx', ((R() - .5) * 2.5).toFixed(2) + 'cqw'); k.style.setProperty('--b1', (65 + R() * 40).toFixed(1) + '%');
        k.style.animationDelay = (-R() * 4.6).toFixed(2) + 's'; sp.appendChild(k); }
      el.appendChild(sp);
    }
    // Kapky (sliz, krev…): o.drips = [{ x, y }] v % obrázku – odsud se tvoří kapky a padají dolů; o.dripColor
    const drips = (o.drips || []).filter(d => d && d.x != null);
    let dw = el.querySelector(':scope > .drips');
    if (!drips.length) { if (dw) dw.remove(); }
    else {
      if (!dw) { dw = document.createElement('div'); dw.className = 'drips'; el.appendChild(dw); }
      dw.innerHTML = ''; dw.style.setProperty('--dc', o.dripColor || '#c8e03a');
      drips.forEach(d => { const k = document.createElement('i'), R = Math.random;
        k.style.left = d.x + '%'; k.style.top = d.y + '%';
        k.style.setProperty('--d', (2.4 + R() * 2.6).toFixed(2) + 's'); k.style.setProperty('--fall', (8 + R() * 10).toFixed(1) + 'cqw');
        k.style.animationDelay = (-R() * 5).toFixed(2) + 's'; dw.appendChild(k); });
    }
    // Chrápání: o.snore = 'CHRRR…' – nad hlavou stoupají komiksové nápisy (střídají se se „Zzz…“);
    // o.snoreX / o.snoreY = odkud (v % obrázku). U převráceného obrázku se text otočí zpět, ať se dá číst.
    let sw = el.querySelector(':scope > .snore');
    if (!o.snore) { if (sw) sw.remove(); }
    else {
      if (!sw) { sw = document.createElement('div'); sw.className = 'snore'; el.appendChild(sw); }
      sw.innerHTML = '';
      sw.style.left = (o.snoreX != null ? o.snoreX : 75) + '%'; sw.style.top = (o.snoreY != null ? o.snoreY : 20) + '%';
      sw.classList.toggle('flip', !!o.flip);
      const words = [o.snore, 'Zzz…', o.snore];
      const ph = Math.random() * 4.5;
      words.forEach((t, i) => { const k = document.createElement('i'); k.textContent = t;
        k.style.animationDelay = (-ph + i * 1.5).toFixed(2) + 's'; k.style.setProperty('--dx', (i % 2 ? -1 : 1) * (1 + Math.random() * 2) + 'cqw'); sw.appendChild(k); });
    }
    if (moving && !el._phase) {
      el._phase = (-Math.random() * 12).toFixed(2) + 's';
      el.style.animationDelay = el._phase;
    }
    if (el._phase) el.querySelectorAll(':scope > .pw').forEach(w => { w.style.animationDelay = el._phase; });
    if (el._phase) imgs().forEach(im => { im.style.animationDelay = el._phase + ', ' + (-Math.random() * 6).toFixed(2) + 's'; });
  };

  B.KINDS = {
    item: 'Předmět k sebrání',
    decor: 'Obrázek / postava / animace',
    hotspot: 'Neviditelná oblast s popiskem',
    text: 'Textový panel',
    terminal: 'Terminál (chat s AI)',
    light: 'Světlo (kužel lampy, záře)',
  };

  /** Světlo jako efekt: kužel od stínítka dolů + záře u žárovky + světelná skvrna dole.
   *  o.light = { color, top: [levý, pravý okraj stínítka v % šířky], intensity 0–1, flicker } */
  B.buildLight = function (el, o) {
    const L = o.light || {};
    const top = L.top || [30, 70];
    el.classList.toggle('flicker', L.flicker !== false);
    el.style.setProperty('--lc', L.color || '#ffb347');
    el.style.setProperty('--li', L.intensity != null ? L.intensity : 0.55);
    el.style.setProperty('--tl', top[0] + '%');
    el.style.setProperty('--tr', top[1] + '%');
    if (!el.querySelector('.l-cone')) el.innerHTML = '<div class="l-cone"></div><div class="l-pool"></div><div class="l-bulb"></div>';
    el.querySelector('.l-cone').style.clipPath = 'polygon(' + top[0] + '% 0%, ' + top[1] + '% 0%, 100% 100%, 0% 100%)';
  };

  B.esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /** Vyhodnocení podmínek. ctx: {flags, visited, found, inventory} */
  B.check = function (conds, ctx) {
    if (!conds || !conds.length) return true;
    return conds.every(c => B.check1(c, ctx));
  };
  B.check1 = function (c, ctx) {
    if (c.any) return c.any.some(x => B.check1(x, ctx));
    if (c.flag != null) return !!ctx.flags[c.flag];
    if (c.notFlag != null) return !ctx.flags[c.notFlag];
    if (c.visited != null) return ctx.visited.includes(String(c.visited));
    if (c.notVisited != null) return !ctx.visited.includes(String(c.notVisited));
    if (c.has != null) return ctx.inventory.includes(c.has);
    if (c.notHas != null) return !ctx.inventory.includes(c.notHas);
    if (c.found != null) return ctx.found.includes(c.found);
    return true;
  };

  /* ---------- DENÍK ----------
   * Rozvržení dvoustrany deníku v souřadnicích obrázku diary_transparent.png (1456 x 816).
   */
  B.DIARY_LAYOUT = {
    a: { x: 329, y: 114, w: 345, h: 545 },
    b: { x: 758, y: 114, w: 345, h: 545 },
    next: { x: 1035, y: 675, w: 100 },
    prev: { x: 289, y: 675, w: 100 },
    no: { x: 468, y: 690, w: 90 },
  };

  /** Postaví DOM dvoustrany deníku do elementu sheet. Vrací odkazy na části. */
  B.buildDiarySheet = function (sheet, background) {
    sheet.classList.add('diary-sheet');
    sheet.innerHTML =
      '<img class="bg" src="' + B.paths.image(background || 'diary_transparent.png') + '" alt="">' +
      '<div class="page pageA"></div><div class="page pageB"></div>' +
      '<div class="nav prev" title="Předchozí stránka (←)"><img src="assets/images/beforepage.png" alt="◀"></div>' +
      '<div class="nav next" title="Další stránka (→)"><img src="assets/images/nextpage.png" alt="▶"></div>' +
      '<div class="pageno"></div>';
    const q = c => sheet.querySelector('.' + c);
    const L = B.DIARY_LAYOUT, b = { w: 1456, h: 816 };
    B.place(q('pageA'), L.a, b); B.place(q('pageB'), L.b, b);
    B.place(q('prev'), L.prev, b); B.place(q('next'), L.next, b);
    B.place(q('pageno'), L.no, b);
    return { a: q('pageA'), b: q('pageB'), prev: q('prev'), next: q('next'), no: q('pageno') };
  };

  /** Je stránka odemčená? */
  B.pageUnlocked = (p, ctx) => B.check(p.when, ctx);

  /** HTML levé a pravé strany. ctx = stav hry, nebo null = ukázat vše (editor). */
  B.diaryPageHtml = function (p, ctx) {
    const ok = l => !ctx || B.check(l.when, ctx);
    if (ctx && !B.pageUnlocked(p, ctx)) {
      return { left: '<h1>???</h1>', right: '<span class="locked">Zde ještě nic není...</span>', locked: true };
    }
    const left = '<h1>' + (p.title || '') + (p.subtitle ? '<small>' + p.subtitle + '</small>' : '') + '</h1>' +
      (p.left || []).filter(ok).map(l => l.text).join('');
    const rightText = (p.right || []).filter(ok).map(l => l.text).join('');
    const img = p.image ? '<img' + (rightText ? ' class="banner"' : '') + ' src="' + B.paths.image(p.image) + '" alt="">' : '';
    // obrázek + text vpravo: obrázek nahoře jako ilustrace, text pod ním
    const right = rightText ? img + rightText : img;
    return { left, right, locked: false };
  };

  /** Otisk viditelného obsahu stránky – pro hlášku „nový zápis v deníku“. */
  B.diaryPageKey = function (p, ctx) {
    if (!B.pageUnlocked(p, ctx)) return '';
    const h = B.diaryPageHtml(p, ctx);
    let x = 0; const s = h.left + h.right;
    for (let i = 0; i < s.length; i++) x = (x * 31 + s.charCodeAt(i)) | 0;
    return String(x);
  };

  window.BZ = B;
})();

/* Článkovaná stonožka: hlava + řada článků + ocas, plazí se po vlnité dráze přes scénu.
 * Objekt: { kind:'decor', className:'centipede …', chain:{ y, band, size, speed, segments } } (y/band v px originálu,
 * size = výška těla v px originálu). Hlava vede, články jedou v její stopě a natáčejí se podle zatáček. */
(function () {
  const B = window.BZ;
  const PARTS = {
    head: { image: 'stonozka_c_hlava.png', w: 685, h: 443, f: [663.2, 201.6] },
    seg: { image: 'stonozka_c_clanek.png', w: 570, h: 496, f: [82.7, 158.0], b: [441.2, 132.4] },
    tail: { image: 'stonozka_c_ocas.png', w: 668, h: 265, f: [10.5, 148.5] },
  };
  const UNIT = 150;   // výška těla v px obrázků dílů
  B.centipede = function (el, o, base) {
    if (el._cp) { el._cp.stop(); el._cp = null; }
    const c = Object.assign({ y: 640, band: 45, size: 36, speed: 60, segments: 11, gap: 0.82 }, o.chain || {});
    const k = c.size / UNIT;
    el.querySelectorAll(':scope > img, :scope > .cp').forEach(x => x.remove());
    const box = document.createElement('div'); box.className = 'cp'; el.appendChild(box);
    const mk = p => { const im = document.createElement('img'); im.src = B.paths.image(p.image); im.alt = ''; im.draggable = false;
      im.style.width = (p.w * k / base.w * 100) + '%'; im.style.transformOrigin = (p.f[0] / p.w * 100) + '% ' + (p.f[1] / p.h * 100) + '%';
      box.appendChild(im); return im; };
    // pořadí vrstev: ocas vespod, hlava navrchu
    const tail = mk(PARTS.tail), segs = [];
    for (let i = 0; i < c.segments; i++) segs.unshift(mk(PARTS.seg));
    const head = mk(PARTS.head);
    const segLen = Math.hypot(PARTS.seg.b[0] - PARTS.seg.f[0], PARTS.seg.b[1] - PARTS.seg.f[1]) * k;
    const segAx = Math.atan2(PARTS.seg.b[1] - PARTS.seg.f[1], PARTS.seg.b[0] - PARTS.seg.f[0]);
    const step = segLen * c.gap, total = step * (c.segments + 1) + 40;
    // stopa hlavy (krk), nejnovější bod na konci
    let trail = [], x, y, th, t = 0;
    const reset = (startX) => { x = startX; y = c.y; th = Math.PI; trail = [];
      for (let d = total; d >= 0; d -= 4) trail.push([x + d, y]); };
    reset(base.w * (0.55 + Math.random() * 0.3));
    const at = d => {   // bod ve vzdálenosti d za krkem (po stopě)
      let acc = 0;
      for (let i = trail.length - 1; i > 0; i--) {
        const p = trail[i], q = trail[i - 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
        if (acc + l >= d) { const u = (d - acc) / (l || 1); return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]; }
        acc += l;
      }
      return trail[0];
    };
    const put = (im, p, P, ang, bob) => {
      im.style.left = ((P[0] - p.f[0] * k) / base.w * 100) + '%';
      im.style.top = ((P[1] - p.f[1] * k) / base.h * 100) + '%';
      im.style.transform = 'rotate(' + ang + 'rad) translateY(' + bob + '%)';
    };
    let last = performance.now(), raf = 0, paused = false;
    const tick = now => {
      if (!el.isConnected) return;
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (paused || document.hidden) return;
      t += dt;
      // hlava se vlní: směr doleva s pomalým kličkováním, drží se v pruhu kolem c.y
      const want = Math.PI + 0.28 * Math.sin(t * 0.8) + 0.18 * Math.sin(t * 2.1) + (y - c.y) / c.band * 0.35;
      th += (want - th) * Math.min(1, dt * 2.5);
      const sp = c.speed * (1 + 0.15 * Math.sin(t * 3.3));
      x += Math.cos(th) * sp * dt; y += Math.sin(th) * sp * dt;
      trail.push([x, y]); if (trail.length > 4000) trail.splice(0, trail.length - 3000);
      // zbytečně stará stopa pryč
      let acc = 0, cut = 0;
      for (let i = trail.length - 1; i > 0; i--) { acc += Math.hypot(trail[i][0] - trail[i - 1][0], trail[i][1] - trail[i - 1][1]); if (acc > total + 60) { cut = i - 1; break; } }
      if (cut > 0) trail.splice(0, cut);
      if (x < -total - 80) reset(base.w + 120);   // celá odlezla vlevo – za chvíli vyleze zprava
      // hlava
      const n0 = at(0), n1 = at(12);
      put(head, PARTS.head, n0, Math.atan2(n1[1] - n0[1], n1[0] - n0[0]), 0);
      // články: přední plocha v d, zadní v d + délka; natočení podle stopy, nožky „šlapou“ (pohupování)
      segs.forEach((im, i) => {
        const d = step * i + step * 0.15, P = at(d), Q = at(d + segLen);
        const ang = Math.atan2(Q[1] - P[1], Q[0] - P[0]) - segAx;
        put(im, PARTS.seg, P, ang, Math.sin(t * 11 + i * 1.1) * 2.2);
      });
      const tp = at(step * c.segments + step * 0.15), tq = at(step * c.segments + step * 0.15 + 20);
      put(tail, PARTS.tail, tp, Math.atan2(tq[1] - tp[1], tq[0] - tp[0]), 0);
    };
    raf = requestAnimationFrame(tick);
    el._cp = { stop: () => cancelAnimationFrame(raf), pause: v => { paused = v; } };
  };
})();
