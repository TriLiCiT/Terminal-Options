/*
 * Command Galaxy: the star map
 * ----------------------------------------------------------------------
 * Two galaxies on one zoomable map: Terminal and Git.
 *   - every command is a star, sized by how often you'll use it
 *   - stars are coloured by their anatomy role: commands orange, Git subcommands yellow,
 *     shell operators pink (the same colours as the colour-coded anatomy)
 *   - each family is a constellation, joined by its own constellation lines
 *   - zoom in and every star grows tiny green moons: its options
 *   - select a star and its options orbit as labelled planets
 *
 *   Galaxy.build(svg, stops, galaxies)  draw everything, returns lookups
 *   Galaxy.zoomable(svg, options)       pan, pinch and zoom by moving the viewBox
 */
window.Galaxy = (() => {
   'use strict';

   const NS = 'http://www.w3.org/2000/svg';
   const GOLDEN = Math.PI * (3 - Math.sqrt(5));
   const R_STAR = { everyday: 11, handy: 7.5, deep: 5 };
   const STEP = 62;                    // spacing between stars in a constellation
   const ROLE_COLOR = { prog: '#FF7A1A', sub: '#FACC15', op: '#FF4D8D', flag: '#2FD27A', val: '#19E3D0', arg: '#A78BFA' };

   const el = (tag, attrs, parent) => {
      const n = document.createElementNS(NS, tag);
      if (attrs) for (const k in attrs) n.setAttribute(k, attrs[k]);
      if (parent) parent.appendChild(n);
      return n;
   };
   const f = (n) => Math.round(n * 10) / 10;

   function gradient(defs, id, stops) {
      const g = el('radialGradient', { id }, defs);
      stops.forEach(([o, c, a]) => el('stop', { offset: o, 'stop-color': c, 'stop-opacity': a === undefined ? 1 : a }, g));
   }

   // galaxy dust: thousands of faint stars along spiral arms, painted once on a canvas
   function dust(radius, palette, seed) {
      const size = 1600;
      const c = document.createElement('canvas');
      c.width = c.height = size;
      const ctx = c.getContext('2d');
      let s = seed;
      const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
      const cx = size / 2;
      const glow = ctx.createRadialGradient(cx, cx, 0, cx, cx, cx);
      glow.addColorStop(0, palette[0] + '55');
      glow.addColorStop(0.22, palette[1] + '22');
      glow.addColorStop(0.6, palette[2] + '0d');
      glow.addColorStop(1, '#00000000');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, size, size);
      for (let i = 0; i < 9000; i++) {
         const arm = i % 3;
         const t = Math.pow(rnd(), 0.75);
         const ang = arm * (Math.PI * 2 / 3) + t * 5.2 + (rnd() - 0.5) * 0.9 * (1 - t * 0.5);
         const r = t * cx * 0.96 + (rnd() - 0.5) * 30;
         const x = cx + Math.cos(ang) * r, y = cx + Math.sin(ang) * r;
         const a = (0.12 + rnd() * 0.55) * (1 - t * 0.55);
         ctx.fillStyle = rnd() < 0.82 ? `rgba(255,255,255,${a})` : palette[(rnd() * palette.length) | 0] + Math.round(a * 255).toString(16).padStart(2, '0');
         const d = rnd() < 0.96 ? 0.8 + rnd() * 1.1 : 1.8 + rnd() * 2;
         ctx.beginPath();
         ctx.arc(x, y, d, 0, Math.PI * 2);
         ctx.fill();
      }
      return c.toDataURL('image/png');
   }

   // minimum spanning tree: natural-looking constellation lines
   function mst(points) {
      const n = points.length;
      if (n < 2) return [];
      const inTree = new Array(n).fill(false);
      const dist = new Array(n).fill(Infinity);
      const from = new Array(n).fill(-1);
      dist[0] = 0;
      const edges = [];
      for (let k = 0; k < n; k++) {
         let u = -1;
         for (let i = 0; i < n; i++) if (!inTree[i] && (u < 0 || dist[i] < dist[u])) u = i;
         inTree[u] = true;
         if (from[u] >= 0) edges.push([from[u], u]);
         for (let v = 0; v < n; v++) {
            if (inTree[v]) continue;
            const d = Math.hypot(points[u].x - points[v].x, points[u].y - points[v].y);
            if (d < dist[v]) { dist[v] = d; from[v] = u; }
         }
      }
      return edges;
   }

   function build(svg, stops, galaxies) {
      svg.textContent = '';
      const defs = el('defs', null, svg);
      const LIGHT = { prog: '#FFD3AE', sub: '#FFF3B8', op: '#FFC7DA', arg: '#DCD0FF' };
      Object.keys(LIGHT).forEach((r) => {
         gradient(defs, 'gl-' + r, [['0%', LIGHT[r], 0.9], ['30%', ROLE_COLOR[r], 0.35], ['100%', ROLE_COLOR[r], 0]]);
         gradient(defs, 'co-' + r, [['0%', '#FFFFFF'], ['45%', LIGHT[r]], ['100%', ROLE_COLOR[r]]]);
      });
      const nebulaIds = new Map();
      const nebula = (color) => {
         if (!nebulaIds.has(color)) {
            const id = 'neb' + nebulaIds.size;
            gradient(defs, id, [['0%', color, 0.2], ['55%', color, 0.07], ['100%', color, 0]]);
            nebulaIds.set(color, id);
         }
         return nebulaIds.get(color);
      };

      const L = {};
      ['dust', 'bridge', 'nebula', 'lines', 'cores', 'stars', 'labels', 'system'].forEach((k) => { L[k] = el('g', { class: 'g-' + k }, svg); });

      /* ---- layout each galaxy around its core ---- */
      const layouts = galaxies.map((gal) => {
         const groups = gal.lines.map((line) => {
            const own = stops.filter((s) => s.galaxy === gal.key && s.lineId === line.id)
               .sort((a, b) => ['everyday', 'handy', 'deep'].indexOf(a.level) - ['everyday', 'handy', 'deep'].indexOf(b.level));
            return { line, own, cr: STEP * Math.sqrt(own.length) + 54 };
         }).filter((g) => g.own.length);
         const gap = 70;
         const span = groups.reduce((n, g) => n + g.cr * 2 + gap, 0);
         const R = Math.max(620, span / (Math.PI * 2));
         const maxCr = Math.max(...groups.map((g) => g.cr));
         return { gal, groups, R, radius: R + maxCr + 110, span, gap };
      });
      const sep = 300;
      const totalW = layouts.reduce((n, l) => n + l.radius * 2, 0) + sep * (layouts.length - 1);
      let x0 = -totalW / 2;
      layouts.forEach((l) => { l.cx = x0 + l.radius; l.cy = 0; x0 += l.radius * 2 + sep; });

      const nodes = new Map();
      const clusters = new Map();
      const galaxyInfo = {};

      layouts.forEach((lay, gi) => {
         const { gal, groups, R } = lay;
         galaxyInfo[gal.key] = { x: lay.cx, y: lay.cy, r: lay.radius, title: gal.title };

         // spiral dust and the core
         const img = el('image', {
            href: dust(lay.radius, gal.palette, 7 + gi * 101),
            x: f(lay.cx - lay.radius), y: f(lay.cy - lay.radius),
            width: f(lay.radius * 2), height: f(lay.radius * 2),
            class: 'dust', preserveAspectRatio: 'none',
         }, L.dust);
         img.style.setProperty('--spin', gi ? '-1' : '1');

         const core = el('g', { class: 'core', 'data-galaxy': gal.key, tabindex: -1 }, L.cores);
         core.style.setProperty('--c', gal.coreColor);
         el('circle', { class: 'core-glow', cx: f(lay.cx), cy: f(lay.cy), r: 210, fill: `url(#${gal.coreGlow})` }, core);
         el('circle', { class: 'core-ring', cx: f(lay.cx), cy: f(lay.cy), r: 92 }, core);
         el('circle', { class: 'core-star', cx: f(lay.cx), cy: f(lay.cy), r: 34, fill: `url(#${gal.coreFill})` }, core);
         const ct = el('text', { class: 'core-label', x: f(lay.cx), y: f(lay.cy + 70) }, core);
         ct.textContent = gal.coreLabel;
         const title = el('text', { class: 'galaxy-title', x: f(lay.cx), y: f(lay.cy - lay.radius - 30), 'data-galaxy': gal.key }, L.labels);
         title.textContent = gal.title;

         let angle = -Math.PI / 2;
         groups.forEach((grp, k) => {
            const share = ((grp.cr * 2 + lay.gap) / lay.span) * Math.PI * 2;
            const a = angle + share / 2;
            angle += share;
            const ccx = lay.cx + Math.cos(a) * R;
            const ccy = lay.cy + Math.sin(a) * R;
            const key = `${gal.key}:${grp.line.code}`;

            el('circle', { class: 'nebula', cx: f(ccx), cy: f(ccy), r: f(grp.cr * 1.35), fill: `url(#${nebula(grp.line.nebula || gal.coreColor)})` }, L.nebula);
            // faint arm from the core to each constellation
            el('path', { class: 'arm', d: `M${f(lay.cx)} ${f(lay.cy)}Q${f(lay.cx + Math.cos(a - 0.35) * R * 0.55)} ${f(lay.cy + Math.sin(a - 0.35) * R * 0.55)} ${f(ccx)} ${f(ccy)}` }, L.nebula);

            const pts = grp.own.map((s, i) => {
               const r = i === 0 ? 0 : STEP * Math.sqrt(i + 0.35);
               const t = i * GOLDEN + a;
               return { s, x: ccx + Math.cos(t) * r, y: ccy + Math.sin(t) * r };
            });
            mst(pts).forEach(([i, j]) => {
               const ln = el('line', { class: 'c-line', x1: f(pts[i].x), y1: f(pts[i].y), x2: f(pts[j].x), y2: f(pts[j].y), 'data-key': key }, L.lines);
               ln.style.setProperty('--c', ROLE_COLOR[pts[i].s.role]);
            });

            pts.forEach(({ s, x, y }) => {
               const R0 = R_STAR[s.level];
               const role = s.role;
               const g = el('g', { class: `star lv-${s.level} r-${role}`, 'data-id': s.id, 'data-key': key, style: `--fd:${(Math.random() * 4.5).toFixed(2)}` }, L.stars);
               g.style.setProperty('--c', ROLE_COLOR[role]);
               g.style.setProperty('--tw', `${((x * 7 + y * 3) % 50) / 10}s`);
               el('circle', { class: 'glow', cx: f(x), cy: f(y), r: f(R0 * 3.4), fill: `url(#gl-${role})` }, g);
               if (s.level === 'everyday') {
                  el('path', { class: 'spike', d: `M${f(x - R0 * 3.2)} ${f(y)}H${f(x + R0 * 3.2)}M${f(x)} ${f(y - R0 * 3.2)}V${f(y + R0 * 3.2)}` }, g);
               }
               el('circle', { class: 'body', cx: f(x), cy: f(y), r: R0, fill: `url(#co-${role})` }, g);
               if (s.options.length) {
                  const mg = el('g', { class: 'moons' }, g);
                  const mr = R0 + 11;
                  el('circle', { class: 'moon-orbit', cx: f(x), cy: f(y), r: mr }, mg);
                  s.options.slice(0, 12).forEach((o, i, arr) => {
                     const t = -Math.PI / 2 + (i / arr.length) * Math.PI * 2;
                     const m = el('circle', { class: 'moon', cx: f(x + Math.cos(t) * mr), cy: f(y + Math.sin(t) * mr), r: 2.1 }, mg);
                     m.style.setProperty('--m', ROLE_COLOR[o.role] || ROLE_COLOR.flag);
                  });
               }
               el('circle', { class: 'learned-ring', cx: f(x), cy: f(y), r: f(R0 + 5) }, g);
               el('circle', { class: 'hit', cx: f(x), cy: f(y), r: f(Math.max(16, R0 * 2)) }, g);
               const lab = el('text', { class: 'star-label', x: f(x), y: f(y + R0 + 4) }, g);
               lab.textContent = s.label || s.name;
               nodes.set(s.id, { g, x, y, R: R0, stop: s, key });
            });

            // label sits outside the constellation, pointing away from the core, so neighbours fan out
            const ca = Math.cos(a), sa = Math.sin(a);
            const reach = Math.max(0, ...pts.map((p) => (p.x - ccx) * ca + (p.y - ccy) * sa));   // furthest star that way
            const lx = ccx + ca * (reach + 26), ly = ccy + sa * (reach + 26);
            const cl = el('text', {
               class: 'const-label', x: f(lx), y: f(ly), 'data-key': key,
               'data-h': ca > 0.1 ? 'start' : ca < -0.1 ? 'end' : 'middle',
               'data-v': sa > 0.35 ? 'below' : sa < -0.35 ? 'above' : 'mid',
            }, L.labels);
            cl.style.setProperty('--c', grp.line.nebula || gal.coreColor);
            cl.textContent = grp.line.short || grp.line.name;
            clusters.set(key, { key, galaxy: gal.key, line: grp.line, cx: ccx, cy: ccy, cr: grp.cr, ids: grp.own.map((s) => s.id) });
         });
      });

      // a wormhole between the two galaxies: Git lives inside the terminal
      if (layouts.length === 2) {
         const [a, b] = layouts;
         const mx = (a.cx + b.cx) / 2;
         const d = `M${f(a.cx + 60)} ${f(a.cy)}C${f(mx - 300)} ${f(a.cy - 520)} ${f(mx + 300)} ${f(b.cy - 520)} ${f(b.cx - 60)} ${f(b.cy)}`;
         el('path', { class: 'bridge-glow', d }, L.bridge);
         el('path', { id: 'bridgePath', class: 'bridge', d }, L.bridge);
         const t = el('text', { class: 'bridge-label', dy: -14 }, L.bridge);
         const tp = el('textPath', { href: '#bridgePath', startOffset: '50%' }, t);
         tp.textContent = 'git runs inside your terminal';
      }

      return { nodes, clusters, galaxies: galaxyInfo, layers: L, totalW, totalH: Math.max(...layouts.map((l) => l.radius * 2)) };
   }

   /* ---------- the selected star's options, as orbiting planets ---------- */
   function showSystem(map, id, { onPlanet, onHover } = {}) {
      const sys = map.layers.system;
      sys.textContent = '';
      const n = map.nodes.get(id);
      if (!n) return;
      const opts = n.stop.options;
      const RO = n.R + 70 + Math.max(0, opts.length - 6) * 5;
      el('circle', { class: 'sys-orbit', cx: f(n.x), cy: f(n.y), r: f(RO) }, sys);
      el('circle', { class: 'sys-pulse', cx: f(n.x), cy: f(n.y), r: f(n.R + 6) }, sys);
      opts.forEach((o, i) => {
         const t = -Math.PI / 2 + (i / opts.length) * Math.PI * 2;
         const px = n.x + Math.cos(t) * RO, py = n.y + Math.sin(t) * RO;
         const g = el('g', { class: 'planet', 'data-id': id, 'data-opt': i, tabindex: 0, role: 'button', 'aria-label': `${o.flag}: ${o.name}` }, sys);
         g.style.setProperty('--c', ROLE_COLOR[o.role] || ROLE_COLOR.flag);
         g.style.setProperty('--d', `${i * 45}ms`);
         el('line', { class: 'planet-tether', x1: f(n.x), y1: f(n.y), x2: f(px), y2: f(py) }, g);
         el('circle', { class: 'planet-glow', cx: f(px), cy: f(py), r: 15 }, g);
         el('circle', { class: 'planet-body', cx: f(px), cy: f(py), r: 6.5 }, g);
         const right = Math.cos(t) >= -0.2;
         const lab = el('text', { class: 'planet-label', x: f(px), y: f(py), 'data-side': Math.abs(Math.cos(t)) < 0.35 ? (Math.sin(t) < 0 ? 'top' : 'bottom') : (right ? 'right' : 'left') }, g);
         lab.textContent = o.flag.length > 18 ? o.flag.slice(0, 17) + '…' : o.flag;
         g.addEventListener('click', (e) => { e.stopPropagation(); if (onPlanet) onPlanet(id, i, e); });
         g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (onPlanet) onPlanet(id, i, e); } });
         g.addEventListener('pointerenter', () => onHover && onHover(g, o));
         g.addEventListener('pointerleave', () => onHover && onHover(null));
      });
      return RO;
   }
   const clearSystem = (map) => { map.layers.system.textContent = ''; };

   /* ---------- pan, pinch and zoom by moving the viewBox ---------- */
   function zoomable(svg, { minScale = 0.1, maxScale = 4, onChange, onWheelHint } = {}) {
      let vb = { x: -500, y: -500, w: 1000, h: 1000 };
      let anim = 0, moved = 0, pinch = null, lastScale = 0;
      const pointers = new Map();
      const box = () => svg.getBoundingClientRect();
      const scale = () => box().width / vb.w;
      const apply = () => {
         svg.setAttribute('viewBox', `${f(vb.x)} ${f(vb.y)} ${f(vb.w)} ${f(vb.h)}`);
         const s = scale();
         if (Math.abs(s - lastScale) > 1e-4) { lastScale = s; if (onChange) onChange(s); }
      };
      const clampScale = (s) => Math.min(maxScale, Math.max(minScale, s));
      function to(target, animate) {
         cancelAnimationFrame(anim);
         if (!animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { vb = target; apply(); return; }
         const from = Object.assign({}, vb);
         const t0 = performance.now();
         const dur = 700;
         const step = (t) => {
            const p = Math.min(1, (t - t0) / dur);
            const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
            vb = { x: from.x + (target.x - from.x) * e, y: from.y + (target.y - from.y) * e, w: from.w + (target.w - from.w) * e, h: from.h + (target.h - from.h) * e };
            apply();
            if (p < 1) anim = requestAnimationFrame(step);
         };
         anim = requestAnimationFrame(step);
      }
      // fit a box, leaving room for panels that cover the map: pad = { left, right, bottom } in screen pixels
      // (a plain number means right)
      function fitBox(x0, y0, x1, y1, animate, pad = 0) {
         const { width: W, height: H } = box();
         if (!W || !H) return;
         const p = typeof pad === 'number' ? { right: pad } : (pad || {});
         const L = p.left || 0, R = p.right || 0, B = p.bottom || 0;
         const s = clampScale(Math.min(Math.max(200, W - L - R) / (x1 - x0), Math.max(160, H - B) / (y1 - y0)));
         const w = W / s, h = H / s;
         const cx = (x0 + x1) / 2 + ((R - L) / 2) / s;
         const cy = (y0 + y1) / 2 + (B / 2) / s;
         to({ x: cx - w / 2, y: cy - h / 2, w, h }, animate);
      }
      const fitCircle = (cx, cy, r, animate, pad) => fitBox(cx - r, cy - r, cx + r, cy + r, animate, pad);
      function zoomAt(clientX, clientY, factor, animate) {
         const b = box();
         const s = scale();
         const ns = clampScale(s * factor);
         const k = s / ns;
         const ux = vb.x + ((clientX - b.left) / b.width) * vb.w;
         const uy = vb.y + ((clientY - b.top) / b.height) * vb.h;
         to({ w: vb.w * k, h: vb.h * k, x: ux - (ux - vb.x) * k, y: uy - (uy - vb.y) * k }, animate);
      }
      const zoomBy = (factor) => { const b = box(); zoomAt(b.left + b.width / 2, b.top + b.height / 2, factor, true); };

      let lastW = 0, lastH = 0;
      new ResizeObserver(() => {
         const { width: W, height: H } = box();
         if (!W || !H) return;
         if (lastW && lastH) {
            const s = lastW / vb.w;
            const cx = vb.x + vb.w / 2, cy = vb.y + vb.h / 2;
            vb = { w: W / s, h: H / s, x: cx - W / s / 2, y: cy - H / s / 2 };
            apply();
         }
         lastW = W; lastH = H;
      }).observe(svg);

      svg.addEventListener('wheel', (e) => {
         if (!(e.ctrlKey || e.metaKey)) { if (onWheelHint) onWheelHint(); return; }
         e.preventDefault();
         zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * 0.0022), false);
      }, { passive: false });
      svg.addEventListener('dblclick', (e) => { e.preventDefault(); zoomAt(e.clientX, e.clientY, 2, true); });
      svg.addEventListener('pointerdown', (e) => {
         pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
         moved = 0;
         cancelAnimationFrame(anim);
         if (pointers.size === 2) {
            const [a, b] = [...pointers.values()];
            pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 };
         }
      });
      svg.addEventListener('pointermove', (e) => {
         const p = pointers.get(e.pointerId);
         if (!p) return;
         const dx = e.clientX - p.x, dy = e.clientY - p.y;
         if (pointers.size === 1) {
            const touch = e.pointerType === 'touch';
            moved += Math.abs(dx) + (touch ? 0 : Math.abs(dy));
            if (moved > 6 && !svg.hasPointerCapture(e.pointerId)) svg.setPointerCapture(e.pointerId);
            const s = scale();
            vb.x -= dx / s;
            if (!touch) vb.y -= dy / s;
            apply();
         } else if (pointers.size === 2 && pinch) {
            p.x = e.clientX; p.y = e.clientY;
            const [a, b] = [...pointers.values()];
            const d = Math.hypot(a.x - b.x, a.y - b.y);
            const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
            const s = scale();
            vb.x -= (cx - pinch.cx) / s;
            vb.y -= (cy - pinch.cy) / s;
            apply();
            zoomAt(cx, cy, d / pinch.d, false);
            pinch = { d, cx, cy };
            moved = 99;
            return;
         }
         p.x = e.clientX; p.y = e.clientY;
      });
      const up = (e) => { pointers.delete(e.pointerId); if (pointers.size < 2) pinch = null; };
      svg.addEventListener('pointerup', up);
      svg.addEventListener('pointercancel', up);

      return { fitBox, fitCircle, zoomBy, zoomAt, scale, wasDrag: () => moved > 6, view: () => Object.assign({}, vb) };
   }

   return { build, showSystem, clearSystem, zoomable, ROLE_COLOR };
})();
