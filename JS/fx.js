/*
 * Command Galaxy: effects
 * ----------------------------------------------------------------------
 *   - a living starfield behind the whole app (twinkles, drifts, the odd shooting star)
 *   - every click on anything clickable fires a pulsar (shock rings) and a lightning strike
 *     in the colour of what you clicked
 *   - FX.burst(x, y, color, power) lets the app fire one on purpose (right answers, learned!)
 *
 * Calm when the system asks for reduced motion: one soft ring, no bolts, a still sky.
 */
window.FX = (() => {
   'use strict';

   const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
   const PALETTE = ['#FF7A1A', '#FACC15', '#2FD27A', '#19E3D0'];
   const ROLE = { prog: '#FF7A1A', sub: '#FACC15', flag: '#2FD27A', val: '#19E3D0', arg: '#A78BFA', op: '#FF4D8D', cmt: '#8AA5A0' };
   const CLICKABLE = 'button, a[href], summary, [role="button"], [role="tab"], .tok, .star, .planet, .core, .const-label, .galaxy-title, input[type="checkbox"], select';

   /* ---------------- starfield ---------------- */
   function starfield(canvas) {
      const ctx = canvas.getContext('2d');
      let w = 0, h = 0, dpr = 1, stars = [], shooting = null, raf = 0, last = 0;
      const size = () => {
         dpr = Math.min(2, window.devicePixelRatio || 1);
         w = window.innerWidth; h = window.innerHeight;
         canvas.width = w * dpr; canvas.height = h * dpr;
         ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
         const n = Math.round((w * h) / 2600);
         stars = Array.from({ length: n }, () => ({
            x: Math.random() * w, y: Math.random() * h,
            z: Math.random() ** 2,                               // depth: far stars are small and slow
            p: Math.random() * Math.PI * 2,
            c: Math.random() < 0.86 ? '255,255,255' : ['255,122,26', '250,204,21', '47,210,122', '25,227,208'][(Math.random() * 4) | 0],
         }));
         draw(0);
      };
      function draw(t) {
         ctx.clearRect(0, 0, w, h);
         const sy = window.scrollY;
         for (const s of stars) {
            const tw = reduce() ? 0.75 : 0.55 + 0.45 * Math.sin(t / 900 + s.p * 7);
            const y = ((s.y - sy * (0.04 + s.z * 0.12)) % h + h) % h;
            ctx.fillStyle = `rgba(${s.c},${(0.18 + s.z * 0.7) * tw})`;
            const r = 0.4 + s.z * 1.3;
            ctx.fillRect(s.x - r / 2, y - r / 2, r, r);
         }
         if (shooting) {
            const k = (t - shooting.t0) / 900;
            if (k > 1) shooting = null;
            else {
               const x = shooting.x + shooting.dx * k, y = shooting.y + shooting.dy * k;
               const g = ctx.createLinearGradient(x, y, x - shooting.dx * 0.18, y - shooting.dy * 0.18);
               g.addColorStop(0, `rgba(255,236,180,${1 - k})`);
               g.addColorStop(1, 'rgba(255,122,26,0)');
               ctx.strokeStyle = g;
               ctx.lineWidth = 1.6;
               ctx.beginPath();
               ctx.moveTo(x, y);
               ctx.lineTo(x - shooting.dx * 0.18, y - shooting.dy * 0.18);
               ctx.stroke();
            }
         }
      }
      function loop(t) {
         raf = requestAnimationFrame(loop);
         if (t - last < 50) return;                           // ~20fps is plenty for twinkling
         last = t;
         if (!shooting && Math.random() < 0.004) {
            shooting = { x: Math.random() * w, y: Math.random() * h * 0.5, dx: 380 + Math.random() * 300, dy: 140 + Math.random() * 120, t0: t };
         }
         draw(t);
      }
      const start = () => { cancelAnimationFrame(raf); if (reduce()) draw(0); else raf = requestAnimationFrame(loop); };
      window.addEventListener('resize', size);
      window.addEventListener('scroll', () => { if (reduce()) draw(0); }, { passive: true });
      document.addEventListener('visibilitychange', () => { if (document.hidden) cancelAnimationFrame(raf); else start(); });
      size();
      start();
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
         parts.push({ kind: 'ring', x, y, color: c, t0: now, life: 420, r0: 4, r1: 26, w: 2 });
      } else {
         parts.push({ kind: 'flash', x, y, color: c, t0: now, life: 220, r: 46 * power });
         for (let i = 0; i < 3; i++) parts.push({ kind: 'ring', x, y, color: i === 1 ? '#FFFFFF' : c, t0: now + i * 90, life: 640, r0: 3, r1: (60 + i * 26) * power, w: 3 - i * 0.7 });
         const n = 2 + ((Math.random() * 2) | 0) + (power > 1 ? 2 : 0);
         const off = Math.random() * Math.PI * 2;
         for (let i = 0; i < n; i++) parts.push(bolt(x, y, off + (i / n) * Math.PI * 2 + (Math.random() - 0.5) * 0.6, (70 + Math.random() * 60) * power, c));
         for (let i = 0; i < 10 * power; i++) {
            const a = Math.random() * Math.PI * 2, v = 0.08 + Math.random() * 0.22;
            parts.push({ kind: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, color: Math.random() < 0.3 ? '#FFFFFF' : c, t0: now, life: 520 + Math.random() * 300 });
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
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r0 + (p.r1 - p.r0) * e, 0, Math.PI * 2);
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
      const sky = document.getElementById('sky');
      if (sky) starfield(sky);
      document.addEventListener('click', (e) => {
         const el = e.target.closest && e.target.closest(CLICKABLE);
         if (!el || el.disabled) return;
         let x = e.clientX, y = e.clientY;
         if (!x && !y) { const r = el.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height / 2; } // keyboard
         burst(x, y, colorOf(el), el.classList.contains('fx-big') ? 1.5 : 1);
      }, true);
   }

   return { init, burst, ROLE };
})();
