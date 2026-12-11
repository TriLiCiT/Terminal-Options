/*
 * Command Galaxy: effects
 * ----------------------------------------------------------------------
 *   - weather behind the whole app: rain that leans with the wind (it follows your pointer),
 *     fireflies, a few stars through the canopy and the odd soft flash of distant lightning
 *   - every click on anything clickable fires ripples, a lightning strike and a few leaves
 *     in the colour of what you clicked
 *   - FX.weather(on) turns the rain and fireflies on or off
 *   - FX.burst(x, y, color, power) lets the app fire one on purpose (right answers, learned!)
 *
 * Calm when the system asks for reduced motion: one soft ring, no bolts, still rain.
 */
window.FX = (() => {
   'use strict';

   const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
   const PALETTE = ['#FF7A1A', '#FACC15', '#2FD27A', '#19E3D0'];
   const ROLE = { prog: '#FF7A1A', sub: '#FACC15', flag: '#2FD27A', val: '#19E3D0', arg: '#A78BFA', op: '#FF4D8D', cmt: '#8AA5A0' };
   const CLICKABLE = 'button, a[href], summary, [role="button"], [role="tab"], .tok, .star, .planet, .core, .const-label, .galaxy-title, input[type="checkbox"], select';

   /* ---------------- weather: rain, fireflies and the odd flash of lightning ---------------- */
   let weatherOn = true, weatherDraw = null;
   function sky(canvas) {
      const ctx = canvas.getContext('2d');
      let w = 0, h = 0, dpr = 1, drops = [], splashes = [], flies = [], stars = [], raf = 0, last = 0;
      let wind = -1.1, targetWind = -1.1, flash = null, nextFlash = 0;
      const drop = (anywhere) => {
         const z = 0.25 + Math.random() * 0.75;                  // depth: near drops are long, fast and bright
         return { x: Math.random() * (w + 240) - 120, y: anywhere ? Math.random() * h : -40 - Math.random() * h * 0.3, z,
            len: 9 + z * 20, speed: 8 + z * 14, land: z > 0.8 ? h * (0.4 + Math.random() * 0.6) : h + 60 };
      };
      const fly = () => ({ x: Math.random() * w, y: h * (0.25 + Math.random() * 0.75), vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.25,
         p: Math.random() * Math.PI * 2, s: 0.6 + Math.random() * 0.9, c: Math.random() < 0.8 ? '217,243,107' : '25,227,208' });
      const size = () => {
         dpr = Math.min(2, window.devicePixelRatio || 1);
         w = window.innerWidth; h = window.innerHeight;
         canvas.width = w * dpr; canvas.height = h * dpr;
         ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
         drops = Array.from({ length: Math.min(300, Math.round((w * h) / 6200)) }, () => drop(true));
         flies = Array.from({ length: Math.max(8, Math.min(22, Math.round(w / 70))) }, fly);
         // the galaxy, glimpsed through gaps in the canopy
         stars = Array.from({ length: Math.round(w / 9) }, () => ({ x: Math.random() * w, y: Math.random() * h * 0.42, r: 0.4 + Math.random() * 1.1, p: Math.random() * 7 }));
         draw(0, true);
      };
      function draw(t, still) {
         ctx.clearRect(0, 0, w, h);
         for (const s of stars) {
            ctx.fillStyle = `rgba(232,244,236,${(0.12 + 0.25 * (s.y < h * 0.2 ? 1 : 0.5)) * (still ? 0.8 : 0.6 + 0.4 * Math.sin(t / 1100 + s.p))})`;
            ctx.fillRect(s.x, s.y, s.r, s.r);
         }
         if (!weatherOn) return;
         // rain, leaning with the wind
         ctx.lineCap = 'round';
         for (const d of drops) {
            ctx.strokeStyle = `rgba(191,227,242,${0.05 + d.z * 0.16})`;
            ctx.lineWidth = 0.5 + d.z * 0.9;
            ctx.beginPath();
            ctx.moveTo(d.x, d.y);
            ctx.lineTo(d.x + wind * d.len * 0.12, d.y + d.len);
            ctx.stroke();
         }
         for (const sp of splashes) {
            const k = (t - sp.t0) / 380;
            ctx.strokeStyle = `rgba(191,227,242,${0.35 * (1 - k)})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.ellipse(sp.x, sp.y, 2 + k * 9, 0.8 + k * 2.4, 0, 0, Math.PI * 2);
            ctx.stroke();
         }
         // fireflies
         ctx.globalCompositeOperation = 'lighter';
         for (const f of flies) {
            const blink = still ? 0.7 : Math.max(0, Math.sin(t / 700 * f.s + f.p));
            if (blink < 0.05) continue;
            const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, 9);
            g.addColorStop(0, `rgba(${f.c},${0.9 * blink})`);
            g.addColorStop(0.35, `rgba(${f.c},${0.28 * blink})`);
            g.addColorStop(1, `rgba(${f.c},0)`);
            ctx.fillStyle = g;
            ctx.fillRect(f.x - 9, f.y - 9, 18, 18);
         }
         ctx.globalCompositeOperation = 'source-over';
         // a soft flash of distant lightning, twice, like a real one
         if (flash) {
            const k = (t - flash) / 900;
            if (k > 1) flash = null;
            else {
               const a = (k < 0.1 ? 1 - k * 10 : k < 0.2 ? 0 : k < 0.3 ? (k - 0.2) * 10 : 1 - (k - 0.3) / 0.7) * 0.16;
               ctx.fillStyle = `rgba(214,236,255,${Math.max(0, a)})`;
               ctx.fillRect(0, 0, w, h);
            }
         }
      }
      function step(dt, t) {
         wind += (targetWind - wind) * 0.02;
         for (const d of drops) {
            d.y += d.speed * dt;
            d.x += wind * d.z * dt;
            if (d.y > d.land) {
               if (d.land < h && splashes.length < 60) splashes.push({ x: d.x, y: d.land, t0: t });
               Object.assign(d, drop(false));
            }
         }
         splashes = splashes.filter((sp) => t - sp.t0 < 380);
         for (const f of flies) {
            f.vx += (Math.random() - 0.5) * 0.04; f.vy += (Math.random() - 0.5) * 0.04;
            f.vx = Math.max(-0.5, Math.min(0.5, f.vx)); f.vy = Math.max(-0.4, Math.min(0.4, f.vy));
            f.x += f.vx * dt; f.y += f.vy * dt;
            if (f.x < -10) f.x = w + 10; if (f.x > w + 10) f.x = -10;
            if (f.y < h * 0.2) f.vy += 0.03; if (f.y > h + 10) f.y = h * 0.4;
         }
         if (!nextFlash) nextFlash = t + 9000 + Math.random() * 20000;
         if (t > nextFlash) { flash = t; nextFlash = t + 22000 + Math.random() * 30000; }
      }
      function loop(t) {
         raf = requestAnimationFrame(loop);
         if (t - last < 33) return;                               // ~30fps is plenty for weather
         const dt = Math.min(3, (t - last) / 16.7);
         last = t;
         if (weatherOn) step(dt, t);
         draw(t, false);
      }
      const start = () => { cancelAnimationFrame(raf); if (reduce()) draw(0, true); else { last = performance.now(); raf = requestAnimationFrame(loop); } };
      window.addEventListener('resize', size);
      window.addEventListener('pointermove', (e) => { targetWind = ((e.clientX / Math.max(1, w)) - 0.5) * -3.2; }, { passive: true });
      document.addEventListener('visibilitychange', () => { if (document.hidden) cancelAnimationFrame(raf); else start(); });
      weatherDraw = () => { if (reduce()) draw(0, true); };
      size();
      start();
   }
   // FX.weather() says whether it's raining; FX.weather(false) stops the rain and fireflies
   function weather(on) {
      if (on === undefined) return weatherOn;
      weatherOn = !!on;
      if (weatherDraw) weatherDraw();
      return weatherOn;
   }

   /* ---------------- pulsars and lightning ---------------- */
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

   function bolt(x, y, angle, length, color) {
      const pts = [[x, y]];
      const steps = 7 + ((Math.random() * 5) | 0);
      let cx = x, cy = y;
      for (let i = 1; i <= steps; i++) {
         const seg = length / steps;
         const a = angle + (Math.random() - 0.5) * 1.1;
         cx += Math.cos(a) * seg;
         cy += Math.sin(a) * seg;
         pts.push([cx, cy]);
      }
      const fork = [];
      if (Math.random() < 0.7) {
         const at = pts[2 + ((Math.random() * (pts.length - 3)) | 0)];
         let fx2 = at[0], fy2 = at[1];
         fork.push([fx2, fy2]);
         const fa = angle + (Math.random() < 0.5 ? -0.8 : 0.8);
         for (let i = 0; i < 4; i++) {
            fx2 += Math.cos(fa + (Math.random() - 0.5)) * length / 9;
            fy2 += Math.sin(fa + (Math.random() - 0.5)) * length / 9;
            fork.push([fx2, fy2]);
         }
      }
      return { kind: 'bolt', pts, fork, color, t0: performance.now(), life: 360 };
   }

   function burst(x, y, color, power = 1) {
      const c = color || PALETTE[(Math.random() * PALETTE.length) | 0];
      ensureCanvas();
      const now = performance.now();
      if (reduce()) {
         parts.push({ kind: 'ring', x, y, color: c, t0: now, life: 420, r0: 4, r1: 26, w: 2, flat: 1 });
      } else {
         parts.push({ kind: 'flash', x, y, color: c, t0: now, life: 220, r: 46 * power });
         // ripples, like a drop landing on a pond
         for (let i = 0; i < 3; i++) parts.push({ kind: 'ring', x, y, color: i === 1 ? '#E8FFF4' : c, t0: now + i * 110, life: 760, r0: 3, r1: (58 + i * 24) * power, w: 3 - i * 0.7, flat: 0.62 });
         const n = 1 + ((Math.random() * 2) | 0) + (power > 1 ? 2 : 0);
         const off = Math.random() * Math.PI * 2;
         for (let i = 0; i < n; i++) parts.push(bolt(x, y, off + (i / n) * Math.PI * 2 + (Math.random() - 0.5) * 0.6, (70 + Math.random() * 60) * power, c));
         // leaves shaken loose
         for (let i = 0; i < 6 * power; i++) {
            const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.6, v = 0.06 + Math.random() * 0.16;
            parts.push({ kind: 'leaf', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, rot: Math.random() * 6.3, spin: (Math.random() - 0.5) * 0.012, s: 4 + Math.random() * 4,
               color: Math.random() < 0.5 ? c : ['#2FD27A', '#3DDC97', '#B5E853'][(Math.random() * 3) | 0], t0: now, life: 900 + Math.random() * 500, sway: Math.random() * 6 });
         }
         for (let i = 0; i < 6 * power; i++) {
            const a = Math.random() * Math.PI * 2, v = 0.08 + Math.random() * 0.2;
            parts.push({ kind: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, color: Math.random() < 0.4 ? '#D9F36B' : c, t0: now, life: 520 + Math.random() * 300 });
         }
      }
      if (!running) { running = true; requestAnimationFrame(tick); }
   }

   function tick(now) {
      const ctx = fctx;
      ctx.setTransform(fdpr, 0, 0, fdpr, 0, 0);
      ctx.clearRect(0, 0, fx.width, fx.height);
      ctx.globalCompositeOperation = 'lighter';
      parts = parts.filter((p) => now - p.t0 < p.life);
      for (const p of parts) {
         const k = (now - p.t0) / p.life;
         if (k < 0) continue;
         if (p.kind === 'ring') {
            const e = 1 - Math.pow(1 - k, 3);
            ctx.strokeStyle = p.color;
            ctx.globalAlpha = (1 - k) * 0.9;
            ctx.lineWidth = p.w * (1 - k) + 0.4;
            const rr = p.r0 + (p.r1 - p.r0) * e;
            ctx.beginPath();
            ctx.ellipse(p.x, p.y, rr, rr * (p.flat || 1), 0, 0, Math.PI * 2);
            ctx.stroke();
         } else if (p.kind === 'flash') {
            const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
            g.addColorStop(0, '#FFFFFF');
            g.addColorStop(0.25, p.color);
            g.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.globalAlpha = (1 - k) * 0.55;
            ctx.fillStyle = g;
            ctx.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
         } else if (p.kind === 'bolt') {
            const flicker = k < 0.5 ? (Math.random() < 0.85 ? 1 : 0.3) : 1 - (k - 0.5) * 2;
            const draw = (pts, width, color, alpha) => {
               if (pts.length < 2) return;
               ctx.strokeStyle = color;
               ctx.globalAlpha = alpha * flicker;
               ctx.lineWidth = width;
               ctx.lineJoin = 'round';
               ctx.beginPath();
               ctx.moveTo(pts[0][0], pts[0][1]);
               for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
               ctx.stroke();
            };
            draw(p.pts, 6, p.color, 0.35);
            draw(p.pts, 1.6, '#FFFFFF', 0.95);
            draw(p.fork, 3.5, p.color, 0.3);
            draw(p.fork, 1, '#FFFFFF', 0.8);
         } else if (p.kind === 'leaf') {
            const t = now - p.t0;
            const lx = p.x + p.vx * t + Math.sin(t / 160 + p.sway) * 6, ly = p.y + p.vy * t + 0.00016 * t * t;
            ctx.save();
            ctx.translate(lx, ly);
            ctx.rotate(p.rot + p.spin * t);
            ctx.globalAlpha = (1 - k) * 0.9;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.moveTo(-p.s, 0);
            ctx.quadraticCurveTo(0, -p.s * 0.75, p.s, 0);
            ctx.quadraticCurveTo(0, p.s * 0.75, -p.s, 0);
            ctx.fill();
            ctx.restore();
         } else if (p.kind === 'spark') {
            const t = now - p.t0;
            ctx.globalAlpha = 1 - k;
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x + p.vx * t - 1, p.y + p.vy * t + 0.00012 * t * t - 1, 2, 2);
         }
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      if (parts.length) requestAnimationFrame(tick);
      else { running = false; ctx.clearRect(0, 0, fx.width, fx.height); }
   }

   // the colour of what was clicked: its role, its --c, or a palette colour
   function colorOf(el) {
      const tok = el.closest('[data-role]');
      if (tok && ROLE[tok.dataset.role]) return ROLE[tok.dataset.role];
      const m = (el.className && el.className.baseVal !== undefined ? el.className.baseVal : el.className || '').match(/\br-(prog|sub|flag|val|arg|op)\b/);
      if (m) return ROLE[m[1]];
      const c = getComputedStyle(el).getPropertyValue('--c').trim();
      return c || null;
   }

   function init() {
      const canvas = document.getElementById('sky');
      if (canvas) sky(canvas);
      document.addEventListener('click', (e) => {
         const el = e.target.closest && e.target.closest(CLICKABLE);
         if (!el || el.disabled) return;
         let x = e.clientX, y = e.clientY;
         if (!x && !y) { const r = el.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height / 2; } // keyboard
         burst(x, y, colorOf(el), el.classList.contains('fx-big') ? 1.5 : 1);
      }, true);
   }

   return { init, burst, weather, ROLE };
})();
