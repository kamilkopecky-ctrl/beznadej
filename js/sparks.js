/* Beznaděj – jiskřičky vylétající ze spodní části okna (převzato ze staré verze, old/js/sparks.js).
   Stará verze používala GSAP a 70 elementů <div>; tady je to jeden canvas přes celé okno, stejné dráhy i časování.
   Jen na úvodní obrazovce (menu). Ve hře mají místnosti vlastní efekty (sníh, spad…), proto jiskry po startu zmizí.
   Zapíná se v editoru → Nastavení → „Jiskřičky v úvodu“ (meta.sparks). */
(function () {
  'use strict';
  const DENSITY = 70, SPEED = 1;
  const COLOR = '#DE4A00', GLOW = '#AB000B', SIZE = 4;

  const rnd = (a, b) => a + (b - a) * Math.random();
  const S = 1.70158;
  const ease = {
    linear: t => t,
    p1out: t => 1 - (1 - t) * (1 - t),
    p1in: t => t * t,
    backIn: t => t * t * ((S + 1) * t - S),
    backInOut: t => {
      const s = S * 1.525;
      return (t *= 2) < 1 ? 0.5 * (t * t * ((s + 1) * t - s)) : 0.5 * ((t -= 2) * t * ((s + 1) * t + s) + 2);
    },
  };
  const clamp01 = t => t < 0 ? 0 : t > 1 ? 1 : t;
  // hodnota ve dvou fázích: a → b (0..split), b → c (split..1)
  function twoPhase(t, split, a, b, c, e1, e2) {
    if (t <= split) return a + (b - a) * e1(clamp01(t / split));
    return b + (c - b) * e2(clamp01((t - split) / (1 - split)));
  }

  function spawn(p, W, H, now, first) {
    const whole = (10 / SPEED) * (0.7 + Math.random() * 0.4);
    const delay = whole * Math.random();
    p.t0 = now + delay * 1000;
    p.dur = whole * 1000;
    p.split = Math.min(0.95, ((whole + 1) * (0.2 + Math.random() * 0.3)) / whole);
    p.splitFx = 0.5 + Math.random() * 0.3;
    // start: spodní okraj, kousek vpravo od středu (jako v originále)
    p.x0 = W / 2 + rnd(10, 40); p.y0 = rnd(H - 50, H);
    p.x1 = rnd(W * 0.1, W * 0.9); p.y1 = rnd(H * 0.4, H * 0.9);
    p.x2 = rnd(-100, W + 180); p.y2 = -180;
    p.s0 = rnd(0.1, 2.0); p.s1 = rnd(0.2, 3.8); p.s2 = rnd(0.1, 1);
    p.o0 = rnd(0.1, 0.4); p.o1 = rnd(0.5, 1); p.o2 = rnd(0.4, 0.7);
    p.eY = Math.random() < 0.5 ? ease.linear : ease.backInOut;
  }

  function start() {
    const D = window.GAME_DATA;
    if (!D || !D.meta || !D.meta.sparks) return;
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cv = document.createElement('canvas');
    cv.id = 'sparks';
    cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv);
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1;
    function resize() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    }
    resize();
    window.addEventListener('resize', resize);

    const now0 = performance.now();
    const parts = [];
    const n = reduce ? Math.round(DENSITY / 4) : DENSITY;
    for (let i = 0; i < n; i++) { const p = {}; spawn(p, W, H, now0, true); parts.push(p); }

    const menu = document.getElementById('start');
    let shown = true, hiddenSince = 0;
    function frame(now) {
      // viditelné jen při otevřeném úvodním menu; po zavření plynule zmizí (CSS přechod) a pak se nekreslí
      const want = !!(menu && menu.classList.contains('show'));
      if (want !== shown) { shown = want; cv.classList.toggle('off', !want); hiddenSince = now; }
      if (!shown && now - hiddenSince > 1500) { requestAnimationFrame(frame); return; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      if (!document.hidden) {
        ctx.fillStyle = COLOR;
        ctx.shadowColor = GLOW;
        ctx.shadowBlur = 5;
        for (const p of parts) {
          const t = (now - p.t0) / p.dur;
          if (t < 0) continue;                       // ještě čeká (v originále visibility: hidden)
          if (t >= 1) { spawn(p, W, H, now); continue; }
          const x = twoPhase(t, p.split, p.x0, p.x1, p.x2, ease.p1out, ease.p1in);
          const y = twoPhase(t, p.split, p.y0, p.y1, p.y2, p.eY, ease.backIn);
          const s = twoPhase(t, p.splitFx, p.s0, p.s1, p.s2, ease.linear, ease.linear);
          const o = twoPhase(t, p.splitFx, p.o0, p.o1, p.o2, ease.linear, ease.linear);
          const r = (SIZE * s) / 2;
          if (r <= 0.05) continue;
          ctx.globalAlpha = Math.max(0, Math.min(1, o));
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
