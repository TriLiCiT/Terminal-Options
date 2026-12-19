/*
 * Terminal / GIT Journey: effects
 * ----------------------------------------------------------------------
 *   - the forge behind the whole app: embers rise from the lava (they lean toward your
 *     pointer), and now and then a gust throws up a whole flurry of them
 *   - every click on anything clickable is a hammer strike: a white-hot flash, pulsar rings,
 *     a crackle of lightning and sparks that arc and fall
 *   - FX.strike(x, y, color, power)  a heavier blow, for the anvil and for forging a card
 *   - FX.cast(x, y, element, color, power)  a card's spell: fire, lightning, frost, arcane, earth or wind
 *   - FX.burst(x, y, color, power)  the click effect, fired on purpose (right answers, turning a page)
 *   - FX.weather(on) turns the embers on or off
 *
 * Calm when the system asks for reduced motion: one soft ring, no bolts, still embers.
 */
window.FX = (() => {
   'use strict';

   const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
   const ROLE = { prog: '#FF7A1A', sub: '#FACC15', flag: '#2FD27A', val: '#19E3D0', arg: '#A78BFA', op: '#FF4D8D', cmt: '#9C8A80' };
   const HOT = ['#FFF4DC', '#FFD36B', '#FFA43A', '#FF7A1A', '#FF4A1C'];
   const CLICKABLE = 'button, a[href], summary, [role="button"], [role="tab"], .tok, input[type="checkbox"], select';
   const rand = (a, b) => a + Math.random() * (b - a);

   /* ---------------- the forge: embers rising off the lava ---------------- */
   let weatherOn = true, weatherDraw = null;
   const EMBER = ['255,214,120', '255,164,58', '255,122,26', '255,84,36', '255,240,214'];
   function sky(canvas) {
      const ctx = canvas.getContext('2d');
      let w = 0, h = 0, dpr = 1, embers = [], raf = 0, last = 0, drift = 0, targetDrift = 0, nextGust = 0;
      const ember = (anywhere, gustX) => {
         const z = 0.25 + Math.random() * 0.75;                      // depth: near embers are bigger, faster, brighter
         return { x: gustX != null ? gustX + rand(-60, 60) : Math.random() * w, y: anywhere ? Math.random() * h : h + rand(4, 40), z, r: 0.5 + z * 1.6,
            vy: -(0.25 + z * 0.9) * (gustX != null ? 1.8 : 1), p: Math.random() * 7, life: 1, fade: rand(0.0007, 0.0022), c: EMBER[(Math.random() * EMBER.length) | 0] };
      };
      const size = () => {
         dpr = Math.min(2, window.devicePixelRatio || 1);
         w = window.innerWidth; h = window.innerHeight;
         canvas.width = w * dpr; canvas.height = h * dpr;
         ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
         embers = Array.from({ length: Math.min(120, Math.round((w * h) / 12000)) }, () => ember(true));
         draw(0, true);
      };
      function draw(t, still) {
         ctx.clearRect(0, 0, w, h);
         if (!weatherOn) return;
         ctx.globalCompositeOperation = 'lighter';
         for (const e of embers) {
            const flick = still ? 0.8 : 0.6 + 0.4 * Math.sin(t / 140 * (0.5 + e.z) + e.p);
            const a = Math.max(0, e.life) * (0.25 + e.z * 0.6) * flick;
            const g = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.r * 5);
            g.addColorStop(0, `rgba(${e.c},${a})`);
            g.addColorStop(0.25, `rgba(${e.c},${a * 0.4})`);
            g.addColorStop(1, `rgba(${e.c},0)`);
            ctx.fillStyle = g;
            ctx.fillRect(e.x - e.r * 5, e.y - e.r * 5, e.r * 10, e.r * 10);
            if (!still && e.z > 0.6) {                               // the nearest ones leave a short streak
               ctx.strokeStyle = `rgba(${e.c},${a * 0.5})`;
               ctx.lineWidth = e.r * 0.8;
               ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(e.x - drift * e.z * 6, e.y - e.vy * 7); ctx.stroke();
            }
         }
         ctx.globalCompositeOperation = 'source-over';
      }
      function step(dt, t) {
         drift += (targetDrift - drift) * 0.03;
         for (const e of embers) {
            e.y += e.vy * dt;
            e.x += (Math.sin(t / 700 + e.p) * 0.35 + drift * e.z * 1.4) * dt;
            e.life -= e.fade * dt;
            if (e.y < -20 || e.x < -40 || e.x > w + 40 || e.life <= 0) Object.assign(e, ember(false));
         }
         // now and then a gust from the lava throws up a flurry
         if (!nextGust) nextGust = t + rand(9000, 18000);
         if (t > nextGust) {
            const gx = rand(w * 0.1, w * 0.9);
            for (let i = 0; i < 14 && embers.length < 170; i++) embers.push(Object.assign(ember(false, gx), { fade: rand(0.003, 0.006) }));
            nextGust = t + rand(12000, 26000);
         }
         if (embers.length > 130) embers = embers.filter((e, i) => i < 120 || e.life > 0.05);
      }
      function loop(t) {
         raf = requestAnimationFrame(loop);
         if (t - last < 33) return;                                 // ~30fps is plenty
         const dt = Math.min(3, (t - last) / 16.7);
         last = t;
         if (weatherOn) step(dt, t);
         draw(t, false);
      }
      const start = () => { cancelAnimationFrame(raf); if (reduce()) draw(0, true); else { last = performance.now(); raf = requestAnimationFrame(loop); } };
      window.addEventListener('resize', size);
      window.addEventListener('pointermove', (e) => { targetDrift = ((e.clientX / Math.max(1, w)) - 0.5) * 0.7; }, { passive: true });
      document.addEventListener('visibilitychange', () => { if (document.hidden) cancelAnimationFrame(raf); else start(); });
      weatherDraw = () => { if (reduce()) draw(0, true); };
      size();
      start();
   }
   // FX.weather() says whether the embers are on; FX.weather(false) stills them
   function weather(on) {
      if (on === undefined) return weatherOn;
      weatherOn = !!on;
      if (weatherDraw) weatherDraw();
      return weatherOn;
   }

   /* ---------------- strikes and spells: one particle system ---------------- */
   let fx = null, fctx = null, parts = [], running = false, fdpr = 1;
   function ensureCanvas() {
      if (!fx) {
         fx = document.createElement('canvas');
         fx.className = 'fx-canvas';
         fx.setAttribute('aria-hidden', 'true');
         fctx = fx.getContext('2d');
         const fit = () => {
            fdpr = Math.min(2, window.devicePixelRatio || 1);
            fx.width = window.innerWidth * fdpr;
            fx.height = window.innerHeight * fdpr;
         };
         window.addEventListener('resize', fit);
         fit();
      }
      // a modal dialog sits in the top layer: the effects must live inside it to be seen
      const isModal = (d) => { try { return d.matches(':modal'); } catch (e) { return d.id === 'play'; } };
      const host = [...document.querySelectorAll('dialog[open]')].filter(isModal).pop() || document.body;
      if (fx.parentNode !== host) host.appendChild(fx);
      return fctx;
   }
   const go = () => { if (!running) { running = true; requestAnimationFrame(tick); } };

   function boltPts(x, y, angle, length, jag = 1.1) {
      const pts = [[x, y]];
      const steps = 7 + ((Math.random() * 5) | 0);
      let cx = x, cy = y;
      for (let i = 1; i <= steps; i++) {
         const a = angle + (Math.random() - 0.5) * jag;
         cx += Math.cos(a) * length / steps;
         cy += Math.sin(a) * length / steps;
         pts.push([cx, cy]);
      }
      const fork = [];
      if (Math.random() < 0.7) {
         const at = pts[2 + ((Math.random() * (pts.length - 3)) | 0)];
         let x2 = at[0], y2 = at[1];
         fork.push([x2, y2]);
         const fa = angle + (Math.random() < 0.5 ? -0.8 : 0.8);
         for (let i = 0; i < 4; i++) { x2 += Math.cos(fa + (Math.random() - 0.5)) * length / 9; y2 += Math.sin(fa + (Math.random() - 0.5)) * length / 9; fork.push([x2, y2]); }
      }
      return { pts, fork };
   }
   const add = (p) => parts.push(Object.assign({ t0: performance.now() }, p));
   const sparks = (x, y, n, { spread = Math.PI * 2, dir = -Math.PI / 2, speed = [0.12, 0.42], grav = 0.0007, life = [500, 900], color } = {}) => {
      for (let i = 0; i < n; i++) {
         const a = dir + (Math.random() - 0.5) * spread, v = rand(speed[0], speed[1]);
         add({ kind: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, grav, life: rand(life[0], life[1]), color: color && Math.random() < 0.4 ? color : HOT[(Math.random() * 4) | 0] });
      }
   };
   const ring = (x, y, color, r1, { life = 680, w = 3, delay = 0, flat = 1, r0 = 3 } = {}) => add({ kind: 'ring', x, y, color, r0, r1, w, life, flat, t0: performance.now() + delay });
   const flash = (x, y, color, r, life = 240) => add({ kind: 'flash', x, y, color, r, life });

   // every click: a small hammer strike
   function burst(x, y, color, power = 1) {
      const c = color || HOT[3];
      ensureCanvas();
      if (reduce()) { ring(x, y, c, 26, { life: 420, w: 2 }); go(); return; }
      flash(x, y, c, 44 * power);
      ring(x, y, c, 64 * power);
      ring(x, y, '#FFF4DC', 88 * power, { delay: 90, w: 2.2 });
      ring(x, y, c, 112 * power, { delay: 180, w: 1.4 });
      const n = 1 + ((Math.random() * 2) | 0) + (power > 1 ? 1 : 0), off = Math.random() * Math.PI * 2;
      for (let i = 0; i < n; i++) add(Object.assign({ kind: 'bolt', color: c, life: 340 }, boltPts(x, y, off + (i / n) * Math.PI * 2 + rand(-0.3, 0.3), rand(60, 110) * power)));
      sparks(x, y, Math.round(12 * power), { color: c });
      go();
   }

   // a heavy blow on the anvil: a flat shockwave and a fan of sparks
   function strike(x, y, color, power = 1) {
      const c = color || HOT[3];
      ensureCanvas();
      if (reduce()) { ring(x, y, c, 36, { life: 460, w: 2 }); go(); return; }
      flash(x, y, '#FFF4DC', 70 * power, 300);
      ring(x, y, c, 150 * power, { flat: 0.32, w: 4, life: 760 });
      ring(x, y, '#FFD36B', 210 * power, { flat: 0.3, w: 2, life: 900, delay: 80 });
      sparks(x, y, Math.round(34 * power), { spread: 2.6, speed: [0.25, 0.7], grav: 0.0011, life: [600, 1100], color: c });
      for (let i = 0; i < 2; i++) add(Object.assign({ kind: 'bolt', color: c, life: 300 }, boltPts(x, y, Math.PI + i * Math.PI + rand(-0.4, 0.4), rand(90, 150) * power, 0.8)));
      go();
   }

   // a card's spell, by element
   function cast(x, y, element, color, power = 1) {
      const c = color || HOT[3];
      ensureCanvas();
      if (reduce()) { ring(x, y, c, 40, { life: 480, w: 2 }); go(); return; }
      const P = power;
      flash(x, y, c, 60 * P, 320);
      if (element === 'fire') {
         for (let i = 0; i < 34 * P; i++) add({ kind: 'flame', x: x + rand(-24, 24) * P, y: y + rand(-6, 14), vx: rand(-0.04, 0.04), vy: -rand(0.08, 0.22), s: rand(5, 13) * P, p: Math.random() * 7, life: rand(600, 1100), t0: performance.now() + rand(0, 220) });
         ring(x, y, '#FF4A1C', 120 * P, { w: 3 });
         sparks(x, y, 16 * P, { speed: [0.1, 0.3], grav: -0.0002 });
      } else if (element === 'lightning') {
         for (let i = 0; i < 6; i++) add(Object.assign({ kind: 'bolt', color: i % 2 ? '#FFF4DC' : c, life: 420, t0: performance.now() + i * 40 }, boltPts(x, y, (i / 6) * Math.PI * 2 + rand(-0.3, 0.3), rand(120, 190) * P)));
         ring(x, y, c, 150 * P, { w: 2.5 });
         ring(x, y, '#FFF4DC', 90 * P, { w: 2, delay: 60 });
      } else if (element === 'frost') {
         for (let i = 0; i < 18 * P; i++) { const a = (i / (18 * P)) * Math.PI * 2 + rand(-0.12, 0.12), v = rand(0.14, 0.34); add({ kind: 'shard', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a, s: rand(6, 14) * P, life: rand(600, 900), color: i % 3 ? '#BFF6F0' : c }); }
         add({ kind: 'hex', x, y, color: '#BFF6F0', r1: 110 * P, life: 760 });
      } else if (element === 'arcane') {
         add({ kind: 'circle', x, y, color: c, r: 74 * P, life: 1100 });
         add({ kind: 'circle', x, y, color: '#E9DCFF', r: 52 * P, life: 1000, rev: true });
         for (let i = 0; i < 10; i++) add({ kind: 'orbit', x, y, a: (i / 10) * Math.PI * 2, r0: 18 * P, r1: 120 * P, life: rand(800, 1100), color: i % 2 ? '#C9B6FF' : c });
      } else if (element === 'earth') {
         for (let i = 0; i < 16 * P; i++) { const a = -Math.PI / 2 + rand(-1.2, 1.2), v = rand(0.18, 0.42); add({ kind: 'rock', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, rot: Math.random() * 6, spin: rand(-0.01, 0.01), s: rand(4, 10) * P, life: rand(800, 1200), color: Math.random() < 0.5 ? c : '#8A5A3C' }); }
         ring(x, y + 10, '#C08A5A', 140 * P, { flat: 0.3, w: 3, life: 820 });
         sparks(x, y, 10 * P, { speed: [0.1, 0.3] });
      } else {   // wind
         for (let i = 0; i < 3; i++) add({ kind: 'swirl', x, y, a0: (i / 3) * Math.PI * 2, r1: (100 + i * 22) * P, life: 900 + i * 120, color: i === 1 ? '#E6FFF9' : c });
         for (let i = 0; i < 14 * P; i++) add({ kind: 'orbit', x, y, a: Math.random() * Math.PI * 2, r0: 10, r1: rand(80, 150) * P, life: rand(700, 1000), color: '#E6FFF9', spin: 2.4 });
      }
      go();
   }

   function tick(now) {
      const ctx = fctx;
      ctx.setTransform(fdpr, 0, 0, fdpr, 0, 0);
      ctx.clearRect(0, 0, fx.width, fx.height);
      ctx.globalCompositeOperation = 'lighter';
      parts = parts.filter((p) => now - p.t0 < p.life);
      for (const p of parts) {
         const t = now - p.t0, k = t / p.life;
         if (k < 0) continue;
         ctx.globalAlpha = 1;
         if (p.kind === 'ring') {
            const e = 1 - Math.pow(1 - k, 3), rr = p.r0 + (p.r1 - p.r0) * e;
            ctx.strokeStyle = p.color; ctx.globalAlpha = (1 - k) * 0.9; ctx.lineWidth = p.w * (1 - k) + 0.4;
            ctx.beginPath(); ctx.ellipse(p.x, p.y, rr, rr * p.flat, 0, 0, Math.PI * 2); ctx.stroke();
         } else if (p.kind === 'flash') {
            const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
            g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.25, p.color); g.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.globalAlpha = (1 - k) * 0.6; ctx.fillStyle = g; ctx.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
         } else if (p.kind === 'bolt') {
            const flicker = k < 0.5 ? (Math.random() < 0.85 ? 1 : 0.3) : 1 - (k - 0.5) * 2;
            const line = (pts, width, color, alpha) => {
               if (pts.length < 2) return;
               ctx.strokeStyle = color; ctx.globalAlpha = alpha * flicker; ctx.lineWidth = width; ctx.lineJoin = 'round';
               ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke();
            };
            line(p.pts, 6, p.color, 0.35); line(p.pts, 1.6, '#FFFFFF', 0.95); line(p.fork, 3.5, p.color, 0.3); line(p.fork, 1, '#FFFFFF', 0.8);
         } else if (p.kind === 'spark') {
            // a streak along its path, cooling from white to orange as it falls
            const x = p.x + p.vx * t, y = p.y + p.vy * t + p.grav * t * t;
            const vx = p.vx, vy = p.vy + 2 * p.grav * t;
            ctx.strokeStyle = k < 0.3 ? '#FFF4DC' : p.color; ctx.globalAlpha = 1 - k; ctx.lineWidth = 1.6 * (1 - k) + 0.5; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - vx * 26, y - vy * 26); ctx.stroke();
         } else if (p.kind === 'flame') {
            const x = p.x + p.vx * t + Math.sin(t / 90 + p.p) * 4, y = p.y + p.vy * t, s = p.s * (1 - k * 0.7);
            const g = ctx.createRadialGradient(x, y, 0, x, y, s);
            const col = k < 0.25 ? '255,236,170' : k < 0.55 ? '255,150,40' : '255,70,28';
            g.addColorStop(0, `rgba(${col},${(1 - k) * 0.9})`); g.addColorStop(1, `rgba(${col},0)`);
            ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, s * 0.7, s, 0, 0, Math.PI * 2); ctx.fill();
         } else if (p.kind === 'shard') {
            const x = p.x + p.vx * t, y = p.y + p.vy * t;
            ctx.save(); ctx.translate(x, y); ctx.rotate(p.a); ctx.globalAlpha = 1 - k; ctx.fillStyle = p.color;
            ctx.beginPath(); ctx.moveTo(p.s, 0); ctx.lineTo(0, p.s * 0.22); ctx.lineTo(-p.s * 0.5, 0); ctx.lineTo(0, -p.s * 0.22); ctx.closePath(); ctx.fill(); ctx.restore();
         } else if (p.kind === 'hex') {
            const rr = p.r1 * (1 - Math.pow(1 - k, 3));
            ctx.strokeStyle = p.color; ctx.globalAlpha = (1 - k) * 0.85; ctx.lineWidth = 2;
            ctx.beginPath(); for (let i = 0; i <= 6; i++) { const a = i * Math.PI / 3 + k; ctx[i ? 'lineTo' : 'moveTo'](p.x + Math.cos(a) * rr, p.y + Math.sin(a) * rr); } ctx.stroke();
         } else if (p.kind === 'circle') {
            // a magic circle: a ring of rune ticks that turns as it fades
            const rr = p.r * (0.6 + 0.4 * (1 - Math.pow(1 - Math.min(1, k * 2), 3))), turn = (p.rev ? -1 : 1) * k * 2.2;
            ctx.strokeStyle = p.color; ctx.globalAlpha = k < 0.7 ? 0.9 : (1 - k) / 0.3 * 0.9; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.arc(p.x, p.y, rr, 0, Math.PI * 2); ctx.stroke();
            ctx.beginPath(); ctx.arc(p.x, p.y, rr * 0.86, 0, Math.PI * 2); ctx.stroke();
            ctx.beginPath();
            for (let i = 0; i < 24; i++) { const a = turn + (i / 24) * Math.PI * 2, r2 = i % 3 ? rr * 0.92 : rr * 0.8; ctx.moveTo(p.x + Math.cos(a) * rr * 0.86, p.y + Math.sin(a) * rr * 0.86); ctx.lineTo(p.x + Math.cos(a) * r2, p.y + Math.sin(a) * r2); }
            ctx.stroke();
         } else if (p.kind === 'orbit') {
            const e = 1 - Math.pow(1 - k, 2), r = p.r0 + (p.r1 - p.r0) * e, a = p.a + e * (p.spin || 3.2);
            const x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r;
            ctx.fillStyle = p.color; ctx.globalAlpha = 1 - k; ctx.beginPath(); ctx.arc(x, y, 2.2 * (1 - k) + 0.6, 0, Math.PI * 2); ctx.fill();
         } else if (p.kind === 'rock') {
            const x = p.x + p.vx * t, y = p.y + p.vy * t + 0.0009 * t * t;
            ctx.save(); ctx.translate(x, y); ctx.rotate(p.rot + p.spin * t); ctx.globalAlpha = 1 - k * k; ctx.fillStyle = p.color;
            ctx.beginPath(); ctx.moveTo(-p.s, -p.s * 0.3); ctx.lineTo(-p.s * 0.2, -p.s); ctx.lineTo(p.s, -p.s * 0.4); ctx.lineTo(p.s * 0.6, p.s * 0.8); ctx.lineTo(-p.s * 0.6, p.s * 0.7); ctx.closePath(); ctx.fill(); ctx.restore();
         } else if (p.kind === 'swirl') {
            const e = 1 - Math.pow(1 - k, 2);
            ctx.strokeStyle = p.color; ctx.globalAlpha = (1 - k) * 0.85; ctx.lineWidth = 2.4 * (1 - k) + 0.6; ctx.lineCap = 'round';
            ctx.beginPath();
            for (let i = 0; i <= 28; i++) { const f = i / 28, a = p.a0 + e * 4 + f * 3.4, r = p.r1 * e * f; ctx[i ? 'lineTo' : 'moveTo'](p.x + Math.cos(a) * r, p.y + Math.sin(a) * r); }
            ctx.stroke();
         }
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      if (parts.length) requestAnimationFrame(tick);
      else { running = false; ctx.clearRect(0, 0, fx.width, fx.height); }
   }

   // the colour of what was clicked: its role, its --c, or forge orange
   function colorOf(el) {
      const tok = el.closest('[data-role]');
      if (tok && ROLE[tok.dataset.role]) return ROLE[tok.dataset.role];
      const m = (el.className && el.className.baseVal !== undefined ? el.className.baseVal : el.className || '').match(/\br-(prog|sub|flag|val|arg|op)\b/);
      if (m) return ROLE[m[1]];
      const c = getComputedStyle(el).getPropertyValue('--c').trim();
      return c && !c.startsWith('var(') ? c : null;
   }

   function init() {
      const canvas = document.getElementById('sky');
      if (canvas) sky(canvas);
      document.addEventListener('click', (e) => {
         const el = e.target.closest && e.target.closest(CLICKABLE);
         if (!el || el.disabled) return;
         let x = e.clientX, y = e.clientY;
         if (!x && !y) { const r = el.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height / 2; } // keyboard
         burst(x, y, colorOf(el), el.classList.contains('fx-big') ? 1.4 : 1);
      }, true);
   }

   return { init, burst, strike, cast, weather, ROLE };
})();
