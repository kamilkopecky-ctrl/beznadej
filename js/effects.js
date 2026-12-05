/* ===== Celoobrazovkové efekty (počasí, spad, jiskry...) =====
 * Použití:  const fx = new BZEffects(canvas);  fx.set([{type:'fallout', intensity:1}]);
 * Efekty se kreslí na <canvas> přes scénu. Intenzita 0.2 – 3 (1 = normální).
 */
(function () {
  const TYPES = {
    fallout:  { label: '☢️ Radioaktivní spad', desc: 'pomalu padající zelenožluté světélkující vločky' },
    snow:     { label: '❄️ Sněžení', desc: 'bílé vločky' },
    ash:      { label: '⚫ Popel', desc: 'šedé vločky popela' },
    redash:   { label: '🔴 Rudý popel', desc: 'tmavě rudé vločky, některé dohasínají – na červené scény' },
    rain:     { label: '🌧️ Déšť', desc: 'šikmé kapky' },
    acidrain: { label: '🧪 Kyselý déšť', desc: 'zelené kapky' },
    storm:    { label: '⛈️ Bouřka s blesky', desc: 'silný déšť a občasné záblesky' },
    embers:   { label: '🔥 Jiskry a žhavý popel', desc: 'stoupající oranžové jiskry' },
    dust:     { label: '🌪️ Písečná bouře', desc: 'vodorovně letící prach' },
    motes:    { label: '✨ Poletující prach (interiér)', desc: 'jemná smítka vznášející se ve vzduchu, nejhustší u země' },
    electric: { label: '⚡ Elektrické výboje', desc: 'občasné jemné výboje a jiskry na stěnách (levá a pravá třetina scény)' },
    fog:      { label: '🌫️ Mlha', desc: 'pomalu se valící mlha' },
    glitch:   { label: '📺 Porucha obrazu', desc: 'občasné digitální rušení' },
    drips:    { label: '💧 Kapky ze stropu', desc: 'voda občas skápne ze stropu a rozstříkne se o zem' },
    swarm:    { label: '🦗 Roj sarančat na obloze', desc: 'vlnící se mračno hmyzu, které pomalu přelétá oblohou (horní polovina scény)' },
    flicker:  { label: '💡 Poblikávající světla', desc: 'světla občas zakolísají, zablikají nebo na chvilku zhasnou (vadná elektřina)' },
  };

  const rnd = (a, b) => a + Math.random() * (b - a);

  class BZEffects {
    constructor(canvas) {
      this.c = canvas;
      this.ctx = canvas.getContext('2d');
      this.layers = [];
      this.running = false;
      this.flash = 0;
      this.reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      const ro = new ResizeObserver(() => this.resize());
      ro.observe(canvas);
      this.resize();
    }
    resize() {
      const r = this.c.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.w = Math.max(1, r.width); this.h = Math.max(1, r.height);
      this.c.width = this.w * dpr; this.c.height = this.h * dpr;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.layers.forEach(l => this.fill(l));
    }
    /** list: [{type, intensity}] */
    set(list) {
      list = (list || []).filter(e => e && TYPES[e.type]);
      const key = JSON.stringify(list);
      if (key === this.key) return;
      this.key = key;
      this.layers = list.map(e => ({ type: e.type, k: Math.max(0.1, Math.min(3, Number(e.intensity) || 1)), p: [] }));
      this.layers.forEach(l => this.fill(l));
      if (this.layers.length && !this.running) { this.running = true; this.last = performance.now(); requestAnimationFrame(t => this.tick(t)); }
      if (!this.layers.length) this.ctx.clearRect(0, 0, this.w, this.h);
    }
    count(l, per100k) {
      const n = Math.round(this.w * this.h / 100000 * per100k * l.k);
      return this.reduced ? Math.ceil(n / 3) : Math.min(n, 1500);
    }
    fill(l) {
      const W = this.w, H = this.h, s = W / 1000;   // s = měřítko podle šířky scény
      const P = [];
      const t = l.type;
      if (t === 'fallout' || t === 'snow' || t === 'ash' || t === 'redash') {
        const n = this.count(l, t === 'snow' ? 90 : 60);
        for (let i = 0; i < n; i++) P.push({
          x: rnd(0, W), y: rnd(0, H), r: rnd(0.8, t === 'snow' ? 3.2 : 2.6) * s,
          vy: rnd(0.25, t === 'snow' ? 1 : 0.6) * s * 60, ph: rnd(0, 6.28), sw: rnd(0.3, 1.2), a: rnd(0.4, 1),
        });
      } else if (t === 'rain' || t === 'acidrain' || t === 'storm') {
        const n = this.count(l, t === 'storm' ? 140 : 90);
        for (let i = 0; i < n; i++) P.push({ x: rnd(-W * .2, W), y: rnd(0, H), len: rnd(10, 26) * s, v: rnd(14, 22) * s * 60, a: rnd(.25, .6) });
      } else if (t === 'embers') {
        const n = this.count(l, 35);
        for (let i = 0; i < n; i++) P.push(this.ember(W, H, s, true));
      } else if (t === 'dust') {
        const n = this.count(l, 160);
        for (let i = 0; i < n; i++) P.push({ x: rnd(0, W), y: rnd(0, H), r: rnd(.5, 1.8) * s, v: rnd(4, 11) * s * 60, ph: rnd(0, 6.28), a: rnd(.2, .6) });
      } else if (t === 'motes') {
        const n = this.count(l, 55);
        for (let i = 0; i < n; i++) P.push(this.mote(W, H, s));
      } else if (t === 'fog') {
        const n = Math.max(4, Math.round(7 * l.k));
        for (let i = 0; i < n; i++) P.push({ x: rnd(-W * .3, W), y: rnd(H * .25, H), r: rnd(.25, .5) * W, v: rnd(4, 14) * s, a: rnd(.05, .12) });
      } else if (t === 'electric') {
        l.next = rnd(.3, 1.2); l.arcs = []; l.sp = [];
      } else if (t === 'glitch') {
        l.next = 1;
      } else if (t === 'drips') {
        // místa na stropě, odkud kape; každé má svůj rytmus a místo dopadu
        const n = Math.max(2, Math.round(6 * l.k));
        l.src = [];
        for (let i = 0; i < n; i++) l.src.push({ x: rnd(W * .05, W * .95), y: rnd(H * .04, H * .3), floor: rnd(H * .74, H * .97), next: rnd(.2, 4), every: rnd(1.8, 5) });
        l.drops = []; l.spl = [];
      } else if (t === 'flicker') {
        l.next = rnd(1, 3); l.seq = []; l.dark = 0;
      } else if (t === 'swarm') {
        // mračno se skládá z několika „laloků“, které se kolem sebe přelévají (jako hejno špačků)
        l.cx = rnd(W * .25, W * .75); l.cy = H * rnd(.2, .3); l.vx = -rnd(14, 22) * s;
        l.lobes = [0, 1, 2, 3].map(i => ({ a: rnd(0, 6.28), b: rnd(0, 6.28), fa: rnd(.12, .25), fb: rnd(.15, .3), rx: rnd(.06, .14), ry: rnd(.03, .07) }));
        const n = this.reduced ? 200 : Math.min(1600, Math.round(1000 * l.k * Math.max(.6, W / 1000)));
        const g = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;  // ~normální rozdělení
        for (let i = 0; i < n; i++) {
          const z = rnd(.45, 1.25);                    // hloubka: menší = dál, světlejší
          P.push({ lobe: i % 4, ox: g() * W * .06, oy: g() * H * .04, x: l.cx, y: l.cy, ph: rnd(0, 6.28), sp: rnd(.3, .9), z, ang: 0 });
        }
      }
      l.p = P;
    }
    ember(W, H, s, anyY) {
      return { x: rnd(0, W), y: anyY ? rnd(0, H) : H + 10, r: rnd(.8, 2.4) * s, vy: -rnd(.6, 2.2) * s * 60, vx: rnd(-.5, .5) * s * 60, ph: rnd(0, 6.28), life: rnd(.4, 1) };
    }
    /** smítko prachu: víc jich je u země (spodní třetina), občas se zatřpytí ve světle */
    mote(W, H, s) {
      const low = Math.random() < 0.7;
      return {
        x: rnd(0, W), y: low ? H * (1 - Math.pow(Math.random(), 1.6) * 0.38) : rnd(0, H),
        r: rnd(.6, 2) * s, a: rnd(.3, .8), ph: rnd(0, 6.28), tw: rnd(.4, 1.6),
        vx: rnd(-4, 4) * s, vy: rnd(-3, 1.5) * s, fx: rnd(.1, .35), fy: rnd(.15, .4),
      };
    }
    /** jeden výboj: klikatá čára mezi dvěma blízkými body na stěně + případná odbočka */
    arc(W, H, s) {
      const left = Math.random() < .5;
      const x0 = left ? rnd(W * .02, W * .33) : rnd(W * .67, W * .98), y0 = rnd(H * .15, H * .8);
      const len = rnd(.035, .09) * W, ang = rnd(0, 6.283);
      return { x0, y0, x1: x0 + Math.cos(ang) * len, y1: y0 + Math.sin(ang) * len * .8, life: rnd(.12, .35), t: 0, pts: null, jit: 0, w: rnd(.8, 1.6) * s };
    }
    bolt(x0, y0, x1, y1, n, amp) {
      const p = [[x0, y0]], dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
      for (let i = 1; i < n; i++) { const k = i / n, o = rnd(-1, 1) * amp * Math.sin(Math.PI * k); p.push([x0 + dx * k + nx * o, y0 + dy * k + ny * o]); }
      p.push([x1, y1]); return p;
    }
    tick(now) {
      if (!this.layers.length) { this.running = false; return; }
      const dt = Math.min(0.05, (now - this.last) / 1000); this.last = now;
      const ctx = this.ctx, W = this.w, H = this.h, s = W / 1000;
      ctx.clearRect(0, 0, W, H);
      // poblikávání světel kreslíme až nakonec – ztmaví i ostatní efekty
      for (const l of this.layers) if (l.type !== 'flicker') this.draw(l, ctx, W, H, s, dt, now / 1000);
      for (const l of this.layers) if (l.type === 'flicker') this.draw(l, ctx, W, H, s, dt, now / 1000);
      if (this.flash > 0) {
        ctx.fillStyle = `rgba(220,230,255,${this.flash})`;
        ctx.fillRect(0, 0, W, H);
        this.flash = Math.max(0, this.flash - dt * 2.2);
      }
      requestAnimationFrame(t => this.tick(t));
    }
    draw(l, ctx, W, H, s, dt, T) {
      const t = l.type;
      if (t === 'fallout' || t === 'snow' || t === 'ash' || t === 'redash') {
        for (const p of l.p) {
          p.y += p.vy * dt;
          p.x += Math.sin(T * p.sw + p.ph) * 12 * s * dt + (t === 'ash' || t === 'redash' ? 6 * s * dt : 0);
          if (p.y > H + 5) { p.y = -5; p.x = rnd(0, W); }
          if (p.x > W + 5) p.x = -5;
          ctx.beginPath();
          if (t === 'fallout') {
            const g = 0.6 + 0.4 * Math.sin(T * 3 + p.ph);
            ctx.fillStyle = `rgba(190,255,90,${p.a * g})`;
            ctx.shadowColor = 'rgba(160,255,60,.9)'; ctx.shadowBlur = 6 * s;
          } else if (t === 'redash') {
            // část vloček ještě žhne (pomalu pulzuje), ostatní jsou tmavě rudý popel
            if (p.a > .75) {
              const g = 0.55 + 0.45 * Math.sin(T * 2.2 + p.ph);
              ctx.fillStyle = `rgba(255,${90 + Math.round(50 * g)},40,${.55 + .4 * g})`;
              ctx.shadowColor = 'rgba(255,60,0,.9)'; ctx.shadowBlur = 5 * s;
            } else {
              ctx.fillStyle = `rgba(150,35,25,${p.a * .9})`; ctx.shadowBlur = 0;
            }
          } else if (t === 'snow') {
            ctx.fillStyle = `rgba(255,255,255,${p.a * .85})`; ctx.shadowBlur = 0;
          } else {
            ctx.fillStyle = `rgba(120,115,110,${p.a * .8})`; ctx.shadowBlur = 0;
          }
          ctx.arc(p.x, p.y, p.r, 0, 6.283);
          ctx.fill();
        }
        ctx.shadowBlur = 0;
      } else if (t === 'rain' || t === 'acidrain' || t === 'storm') {
        ctx.strokeStyle = t === 'acidrain' ? 'rgba(150,255,80,.5)' : 'rgba(180,200,230,.45)';
        ctx.lineWidth = Math.max(1, 1.2 * s);
        ctx.beginPath();
        const slant = 0.25;
        for (const p of l.p) {
          p.y += p.v * dt; p.x += p.v * slant * dt;
          if (p.y > H) { p.y = rnd(-40, 0); p.x = rnd(-W * .2, W); }
          ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.len * slant, p.y - p.len);
        }
        ctx.stroke();
        if (t === 'storm' && Math.random() < dt * 0.12 * l.k) this.flash = rnd(.35, .7);
      } else if (t === 'embers') {
        for (let i = 0; i < l.p.length; i++) {
          const p = l.p[i];
          p.y += p.vy * dt; p.x += (p.vx + Math.sin(T * 2 + p.ph) * 20 * s) * dt;
          p.life -= dt * 0.25;
          if (p.y < -10 || p.life <= 0) l.p[i] = this.ember(W, H, s, false);
          const a = Math.max(0, Math.min(1, p.life));
          ctx.beginPath();
          ctx.fillStyle = `rgba(255,${120 + Math.round(80 * a)},40,${a})`;
          ctx.shadowColor = 'rgba(255,80,0,1)'; ctx.shadowBlur = 8 * s;
          ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
        }
        ctx.shadowBlur = 0;
      } else if (t === 'dust') {
        ctx.fillStyle = `rgba(200,170,120,${0.05 * l.k})`;
        ctx.fillRect(0, 0, W, H);
        for (const p of l.p) {
          p.x += p.v * dt; p.y += Math.sin(T + p.ph) * 10 * s * dt;
          if (p.x > W + 5) { p.x = -5; p.y = rnd(0, H); }
          ctx.fillStyle = `rgba(215,185,130,${p.a})`;
          ctx.fillRect(p.x, p.y, p.r * 4, p.r);
        }
      } else if (t === 'motes') {
        // jemný opar u podlahy
        const g = ctx.createLinearGradient(0, H * .62, 0, H);
        g.addColorStop(0, 'rgba(190,175,150,0)');
        g.addColorStop(1, `rgba(190,175,150,${Math.min(.16, .07 * l.k)})`);
        ctx.fillStyle = g; ctx.fillRect(0, H * .62, W, H * .38);
        ctx.shadowColor = 'rgba(255,240,210,.8)'; ctx.shadowBlur = 3 * s;
        for (let i = 0; i < l.p.length; i++) {
          const p = l.p[i];
          // pomalé neklidné vznášení (Brownův pohyb + vlnění)
          p.x += (p.vx + Math.sin(T * p.fx * 6.28 + p.ph) * 6 * s) * dt;
          p.y += (p.vy + Math.cos(T * p.fy * 6.28 + p.ph) * 5 * s) * dt;
          p.vx += rnd(-1, 1) * s * dt * 4; p.vy += rnd(-1, 1) * s * dt * 4;
          p.vx = Math.max(-6 * s, Math.min(6 * s, p.vx)); p.vy = Math.max(-5 * s, Math.min(3 * s, p.vy));
          if (p.x < -10 || p.x > W + 10 || p.y < -10 || p.y > H + 10) l.p[i] = this.mote(W, H, s);
          const tw = 0.55 + 0.45 * Math.sin(T * p.tw * 2 + p.ph);
          ctx.beginPath();
          ctx.fillStyle = `rgba(245,232,205,${p.a * tw})`;
          ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
        }
        ctx.shadowBlur = 0;
      } else if (t === 'fog') {
        for (const p of l.p) {
          p.x += p.v * dt;
          if (p.x - p.r > W) p.x = -p.r;
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
          g.addColorStop(0, `rgba(200,205,210,${p.a * l.k})`);
          g.addColorStop(1, 'rgba(200,205,210,0)');
          ctx.fillStyle = g;
          ctx.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
        }
      } else if (t === 'electric') {
        l.next -= dt;
        if (l.next <= 0) {
          l.arcs.push(this.arc(W, H, s));
          if (Math.random() < .3) l.arcs.push(this.arc(W, H, s));        // občas dva najednou
          l.next = rnd(.7, 3.2) / l.k;
        }
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        for (let i = l.arcs.length - 1; i >= 0; i--) {
          const a = l.arcs[i];
          a.t += dt; a.jit -= dt;
          if (a.t >= a.life) { l.arcs.splice(i, 1); continue; }
          if (a.jit <= 0 || !a.pts) {                                    // výboj „cuká“ – tvar se několikrát změní
            const L = Math.hypot(a.x1 - a.x0, a.y1 - a.y0);
            a.pts = this.bolt(a.x0, a.y0, a.x1, a.y1, 9, L * .22);
            a.br = Math.random() < .6 ? (() => { const q = a.pts[(2 + Math.random() * 5) | 0]; return this.bolt(q[0], q[1], q[0] + rnd(-.5, .5) * L, q[1] + rnd(-.5, .5) * L, 5, L * .15); })() : null;
            a.jit = rnd(.03, .07);
            for (let k = 0; k < 3; k++) { const q = a.pts[(Math.random() * a.pts.length) | 0]; l.sp.push({ x: q[0], y: q[1], vx: rnd(-60, 60) * s, vy: rnd(-70, 10) * s, life: rnd(.25, .6) }); }
          }
          const f = (1 - a.t / a.life) * (0.6 + 0.4 * Math.random());       // blikání
          // slabé světlo na stěně
          const g = ctx.createRadialGradient(a.x0, a.y0, 0, a.x0, a.y0, 60 * s);
          g.addColorStop(0, `rgba(150,230,255,${.13 * f})`); g.addColorStop(1, 'rgba(150,230,255,0)');
          ctx.fillStyle = g; ctx.fillRect(a.x0 - 60 * s, a.y0 - 60 * s, 120 * s, 120 * s);
          for (const pts of [a.pts, a.br]) {
            if (!pts) continue;
            ctx.beginPath(); pts.forEach(([x, y], j) => j ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
            ctx.shadowColor = 'rgba(120,220,255,1)'; ctx.shadowBlur = 8 * s;
            ctx.strokeStyle = `rgba(140,225,255,${.55 * f})`; ctx.lineWidth = a.w * 2.2; ctx.stroke();
            ctx.shadowBlur = 0;
            ctx.strokeStyle = `rgba(240,252,255,${.9 * f})`; ctx.lineWidth = a.w * .7; ctx.stroke();
          }
        }
        // odletující jiskřičky (padají)
        for (let i = l.sp.length - 1; i >= 0; i--) {
          const p = l.sp[i];
          p.life -= dt; if (p.life <= 0) { l.sp.splice(i, 1); continue; }
          p.vy += 260 * s * dt; p.x += p.vx * dt; p.y += p.vy * dt;
          ctx.fillStyle = `rgba(210,245,255,${Math.min(1, p.life * 2)})`;
          ctx.fillRect(p.x, p.y, 1.6 * s, 1.6 * s);
        }
      } else if (t === 'drips') {
        for (const q of l.src) {
          q.next -= dt;
          if (q.next <= 0) { l.drops.push({ x: q.x, y: q.y, vy: 0, floor: q.floor, grow: .35 }); q.next = q.every * rnd(.6, 1.4) / Math.sqrt(l.k); }
        }
        for (let i = l.drops.length - 1; i >= 0; i--) {
          const d = l.drops[i];
          if (d.grow > 0) {                                   // kapka nejdřív naroste na stropě
            d.grow -= dt;
            const r = (1 - d.grow / .35) * 1.8 * s;
            ctx.fillStyle = 'rgba(190,225,235,.55)';
            ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, 6.283); ctx.fill();
            continue;
          }
          d.vy += 1400 * s * dt; d.y += d.vy * dt;
          if (d.y >= d.floor) {                               // dopad: kroužek na zemi + pár kapiček
            l.drops.splice(i, 1);
            l.spl.push({ x: d.x, y: d.floor, t: 0, ring: true });
            for (let k = 0; k < 4; k++) l.spl.push({ x: d.x, y: d.floor, vx: rnd(-50, 50) * s, vy: -rnd(40, 110) * s, t: 0, life: rnd(.25, .45) });
            continue;
          }
          const len = Math.min(16 * s, 3 * s + d.vy * .012);
          const g = ctx.createLinearGradient(d.x, d.y - len, d.x, d.y);
          g.addColorStop(0, 'rgba(190,225,235,0)'); g.addColorStop(1, 'rgba(215,240,248,.75)');
          ctx.strokeStyle = g; ctx.lineWidth = 1.7 * s; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(d.x, d.y - len); ctx.lineTo(d.x, d.y); ctx.stroke();
        }
        for (let i = l.spl.length - 1; i >= 0; i--) {
          const p = l.spl[i]; p.t += dt;
          if (p.ring) {
            if (p.t > .6) { l.spl.splice(i, 1); continue; }
            const k = p.t / .6;
            ctx.strokeStyle = `rgba(200,235,245,${.45 * (1 - k)})`; ctx.lineWidth = 1.1 * s;
            ctx.beginPath(); ctx.ellipse(p.x, p.y, (3 + 18 * k) * s, (1 + 5 * k) * s, 0, 0, 6.283); ctx.stroke();
          } else {
            if (p.t > p.life) { l.spl.splice(i, 1); continue; }
            p.vy += 600 * s * dt; p.x += p.vx * dt; p.y += p.vy * dt;
            ctx.fillStyle = `rgba(210,240,248,${.7 * (1 - p.t / p.life)})`;
            ctx.fillRect(p.x, p.y, 1.5 * s, 1.5 * s);
          }
        }
      } else if (t === 'flicker') {
        // sled krátkých „výpadků“: [trvání, ztmavení 0–1]
        l.next -= dt;
        if (l.next <= 0 && !l.seq.length) {
          const soft = this.reduced, r = Math.random(), seq = [];
          if (r < .55) {                                       // rychlé zablikání
            const n = 2 + (Math.random() * 4 | 0);
            for (let i = 0; i < n; i++) { seq.push([rnd(.03, .09), rnd(.35, .7)]); seq.push([rnd(.03, .12), rnd(0, .12)]); }
          } else if (r < .85) {                                // zakolísání napětí – pomalé ztmavnutí
            seq.push([rnd(.4, 1.1), rnd(.25, .45)]);
          } else {                                             // krátký výpadek
            seq.push([rnd(.05, .1), .5]); seq.push([rnd(.25, .7), .88]); seq.push([.06, .3]); seq.push([.05, .8]);
          }
          l.seq = soft ? seq.filter((_, i) => i % 2 === 0).map(([d, a]) => [d * 3, Math.min(.25, a)]) : seq;
          l.next = rnd(2.5, 8) / l.k;
        }
        let target = 0;
        if (l.seq.length) { target = l.seq[0][1]; l.seq[0][0] -= dt; if (l.seq[0][0] <= 0) l.seq.shift(); }
        // rychlé přechody při blikání, pomalé u kolísání
        l.dark += (target - l.dark) * Math.min(1, dt * (target > l.dark ? 30 : 14));
        if (l.dark > .01) { ctx.fillStyle = `rgba(0,0,0,${l.dark})`; ctx.fillRect(0, 0, W, H); }
      } else if (t === 'swarm') {
        l.cx += l.vx * dt;
        if (l.cx < -W * .45) { l.cx = W * 1.45; l.cy = H * rnd(.18, .32); }   // roj odletí a za chvíli přiletí znovu
        const L = l.lobes.map(o => [l.cx + Math.cos(T * o.fa + o.a) * W * o.rx, l.cy + Math.sin(T * o.fb + o.b) * H * o.ry]);
        const k = Math.min(1, dt * 1.6);
        for (const c of L) {                           // hnědavý opar – hustá jádra roje
          const R = W * .085, g = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], R);
          g.addColorStop(0, `rgba(70,52,28,${.16 * Math.min(1.5, l.k)})`); g.addColorStop(1, 'rgba(70,52,28,0)');
          ctx.fillStyle = g; ctx.save(); ctx.translate(c[0], c[1]); ctx.scale(1, .55); ctx.translate(-c[0], -c[1]);
          ctx.fillRect(c[0] - R, c[1] - R, R * 2, R * 2); ctx.restore();
        }
        ctx.lineCap = 'round';
        for (const p of l.p) {
          const c = L[p.lobe];
          const sw = T * p.sp + p.ph;                  // každé saranče krouží kolem svého místa v laloku
          const tx = c[0] + p.ox + Math.cos(sw) * 14 * s, ty = c[1] + p.oy + Math.sin(sw * 1.3) * 8 * s;
          const dx = (tx - p.x) * k + rnd(-.6, .6) * s, dy = (ty - p.y) * k + rnd(-.6, .6) * s;
          p.x += dx; p.y += dy;
          if (Math.abs(dx) + Math.abs(dy) > .05) p.ang = Math.atan2(dy, dx);
          const r = 1.5 * s * p.z, flap = Math.abs(Math.sin(T * 38 + p.ph));
          const ca = Math.cos(p.ang), sa = Math.sin(p.ang);
          const a = .45 + .45 * Math.min(1, p.z);
          ctx.strokeStyle = `rgba(${40 + (1.25 - p.z) * 60 | 0},${30 + (1.25 - p.z) * 45 | 0},18,${a})`;
          ctx.lineWidth = Math.max(.8, 1.1 * s * p.z);
          ctx.beginPath(); ctx.moveTo(p.x - ca * r, p.y - sa * r); ctx.lineTo(p.x + ca * r, p.y + sa * r); ctx.stroke();   // tělo
          ctx.lineWidth = Math.max(.5, .6 * s * p.z);
          ctx.strokeStyle = `rgba(120,105,80,${a * .55 * flap})`;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - sa * r * 1.3, p.y + ca * r * 1.3);
          ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + sa * r * 1.3, p.y - ca * r * 1.3); ctx.stroke();                       // kmitající křídla
        }
      } else if (t === 'glitch') {
        l.next -= dt;
        if (l.next <= 0) { l.on = rnd(.08, .3); l.next = rnd(1.5, 6) / l.k; }
        if (l.on > 0) {
          l.on -= dt;
          for (let i = 0; i < 6; i++) {
            const y = rnd(0, H), h = rnd(2, 18) * s;
            ctx.fillStyle = `rgba(${Math.random() < .5 ? '0,255,120' : '255,0,90'},${rnd(.08, .25)})`;
            ctx.fillRect(rnd(-20, 20) * s, y, W, h);
          }
        }
      }
    }
  }
  BZEffects.TYPES = TYPES;
  window.BZEffects = BZEffects;
})();
