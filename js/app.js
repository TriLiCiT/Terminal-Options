/*
 * Terminal / GIT Journey (Command Galaxy): the app
 * ----------------------------------------------------------------------
 * Wires everything together: the featured card, the anvil (decoder) and its runes, the
 * collection binder of spell cards, each card's spellbook page (the drawer) and the games. No inline scripts or handlers anywhere, so it runs under a strict
 * Content-Security-Policy (script-src 'self'), like the one trilicit.live sends.
 */
(() => {
   'use strict';

   const A = window.Anatomy, C = window.Cards, FX = window.FX;
   const $ = (s, r = document) => r.querySelector(s);
   const $$ = (s, r = document) => [...r.querySelectorAll(s)];
   const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
   const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
   const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
   const pick = (arr) => arr[(Math.random() * arr.length) | 0];
   const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
   const ROLE_COLOR = FX.ROLE;
   const LEVEL = { everyday: 'Common', handy: 'Rare', deep: 'Legendary' };

   /* ---------------- storage (one viewer's browser only, may be missing) ---------------- */
   const store = {
      get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
      set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode: keep it in memory */ } },
   };
   const learned = new Set(store.get('cg-learned', []));

   /* ---------------- data: one list of stops for both galaxies ---------------- */
   const OPS = new Set(['pipe', 'redirect', 'chain', 'background', 'substitution', 'globs']);
   const BUILTINS = new Set(['cd', 'pwd', 'alias', 'export', 'history', 'jobs', 'source']);
   const STOPS = [], BY_ID = new Map(), BY_REF = new Map(), LINES = { sh: [], git: [] };

   function shellDocs(s, line) {
      if (line.id === 'ops') return ['https://www.gnu.org/software/bash/manual/bash.html', 'Bash reference manual'];
      if (line.id === 'wsl') return [s.name === 'wsl.exe' ? 'https://learn.microsoft.com/windows/wsl/basic-commands' : 'https://learn.microsoft.com/windows/wsl/filesystems', 'Microsoft WSL docs'];
      if (s.name === 'yay') return ['https://github.com/Jguer/yay', 'yay on GitHub'];
      if (BUILTINS.has(s.name)) return ['https://www.gnu.org/software/bash/manual/bash.html#Shell-Builtin-Commands', 'Bash builtins manual'];
      return [`https://man.archlinux.org/man/${encodeURIComponent(s.name)}`, `man ${s.name} on the Arch manual pages`];
   }
   const firstFlag = (f) => f.split(', ')[0];

   // a Git example line that uses this option, if the command's examples have one
   function gitExampleFor(stop, flags) {
      const spell = flags.split(', ');
      for (const raw of stop.example || []) {
         if (!raw.startsWith('$ ')) continue;
         const words = raw.slice(2).split(/\s+/);
         if (words.some((w) => spell.includes(w) || spell.some((f) => f.startsWith('--') && w.startsWith(f + '=')))) return raw.slice(2);
      }
      return null;
   }

   (window.SHELL_LINES || []).forEach((line) => {
      const L = { id: line.id, code: line.code, name: line.name, short: line.short, nebula: line.nebula, blurb: line.blurb, galaxy: 'sh', stops: [] };
      LINES.sh.push(L);
      line.stops.forEach((s) => {
         const st = {
            id: 'sh-' + slug(s.name), galaxy: 'sh', line: L, lineId: line.id,
            name: s.name, label: s.label, typed: s.label || s.name,
            desc: s.desc, level: s.level, about: (window.SHELL_ABOUT || {})[s.name] || s.about, story: s.story, args: s.args, example: s.example || [], tip: s.tip,
            role: line.id === 'ops' ? 'op' : 'prog', docs: shellDocs(s, line),
            options: s.options.map((o) => ({
               flag: o[0], name: o[1], d: o[2], val: o[3], ex: o[4] ? String(o[4]).replace(/^\$\s+/, '') : null, use: o[5],
               deep: ((window.SHELL_OPTIONS_DEEP || {})[s.name] || {})[o[0]] || null,   // the in-depth version for the guide
            })),
         };
         st.options.forEach((o) => { o.role = A.optionRole('sh', s.name, firstFlag(o.flag)); });
         L.stops.push(st); STOPS.push(st); BY_ID.set(st.id, st); BY_REF.set('sh-' + s.name, st);
      });
   });
   (window.GIT_LINES || []).forEach((line) => {
      const L = { id: line.id, code: line.code, name: line.name, short: line.short, nebula: line.color, blurb: line.blurb, galaxy: 'git', stops: [] };
      LINES.git.push(L);
      line.stops.forEach((s) => {
         const prefix = s.prefix !== undefined ? s.prefix : line.prefix;
         const role = prefix === '' ? 'prog' : prefix === 'git help' ? 'arg' : 'sub';
         const docs = s.docs || (prefix === 'git help' ? `https://git-scm.com/docs/${s.name}` : `https://git-scm.com/docs/git-${s.name}`);
         const st = {
            id: 'git-' + slug(s.name), galaxy: 'git', line: L, lineId: line.id,
            name: s.name, typed: prefix ? `${prefix} ${s.name}` : s.name, prefix,
            desc: s.desc, level: s.level, story: s.story, example: s.example || [], tip: s.tip,
            about: (window.GIT_ABOUT || {})[s.name] || null, role, docs: [docs, s.docs ? 'Project documentation' : 'Official Git documentation'],
            options: ((window.GIT_OPTIONS || {})[s.name] || []).map((o) => ({
               flag: o[0], name: o[1], d: o[2], val: o[3], use: o[4], ex: null,
               deep: ((window.GIT_OPTIONS_DEEP || {})[s.name] || {})[o[0]] || null,
            })),
            actions: (window.GIT_ACTIONS || {})[s.name] || null,
            args: (window.GIT_ARGS || {})[s.name] || null,
         };
         st.options.forEach((o) => { o.role = A.optionRole('git', s.name, firstFlag(o.flag)); o.ex = gitExampleFor(st, o.flag); });
         L.stops.push(st); STOPS.push(st); BY_ID.set(st.id, st); BY_REF.set('git-' + s.name, st);
      });
   });
   const byRef = (ref) => BY_REF.get(ref) || BY_ID.get(ref) || null;
   const optionTotal = STOPS.reduce((n, s) => n + s.options.length, 0);

   /* ---------------- learned progress ---------------- */
   function paintLearned() {
      const n = [...learned].filter((id) => BY_ID.has(id)).length;
      $('#lmCount').textContent = n;
      $('#lmFill').style.strokeDasharray = `${(n / STOPS.length) * 100} 100`;
      paintTabCounts();
   }
   // tab badges: learned/total normally, number of matches while searching
   function paintTabCounts(hits) {
      ['sh', 'git'].forEach((g) => {
         const all = STOPS.filter((s) => s.galaxy === g);
         $(g === 'sh' ? '#countSh' : '#countGit').textContent = hits
            ? `${all.filter((s) => hits.has(s.id)).length} found`
            : `${all.filter((s) => learned.has(s.id)).length}/${all.length}`;
      });
   }
   function toggleLearned(id, from) {
      const on = !learned.has(id);
      if (on) learned.add(id); else learned.delete(id);
      store.set('cg-learned', [...learned]);
      paintLearned();
      $$(`[data-card="${id}"]`).forEach((c) => c.classList.toggle('is-learned', on));
      $$(`[data-learn="${id}"]`).forEach((b) => {
         b.classList.toggle('is-on', on);
         b.setAttribute('aria-pressed', String(on));
         const t = b.querySelector('span');
         if (t) t.textContent = on ? 'Forged' : (b.closest('.scard') ? 'Forge it' : 'Mark as forged');
      });
      // forging a card: a hammer strike of white-hot sparks
      if (on && from) { const r = from.getBoundingClientRect(); FX.strike(r.left + r.width / 2, r.top + r.height / 2, '#FFC43D', 1.6); }
      return on;
   }

   /* ---------------- shared renderers ---------------- */
   // the name of a command, coloured by its parts (git = orange, commit = yellow)
   function nameHTML(st) {
      if (st.galaxy === 'git' && st.prefix) {
         const parts = st.prefix.split(' ');
         return parts.map((p, i) => `<span class="r-${i === 0 ? 'prog' : 'sub'}">${esc(p)}</span>`).join(' ') + ` <span class="r-${st.role}">${esc(st.name)}</span>`;
      }
      return `<span class="r-${st.role}">${esc(st.typed)}</span>`;
   }
   function flagsHTML(o) {
      return o.flag.split(', ').map((f) => `<code class="flag r-${o.role}">${esc(f)}</code>`).join('');
   }

   // a terminal block for example lines: commands are decoded, comments and output stay plain
   function exampleBlock(lines, { key = true } = {}) {
      const box = document.createElement('div');
      box.className = 'term';
      let cmds = 0;
      lines.forEach((raw) => {
         if (raw.startsWith('$ ')) {
            const el = anat(raw.slice(2), { key: key && cmds < 4, prompt: true });
            el.classList.add('term-cmd');
            box.appendChild(el);
            cmds++;
         } else {
            const p = document.createElement('div');
            p.className = raw.startsWith('# ') ? 'term-cmt' : 'term-out';
            p.textContent = raw;
            box.appendChild(p);
         }
      });
      return box;
   }

   // when a token is clicked, open the command (or the option) it belongs to
   function tokenTarget(wrap, i) {
      const toks = wrap._tokens;
      if (!toks) return null;
      const t = toks[i];
      if (t.ref && byRef(t.ref)) return { st: byRef(t.ref) };
      if (t.role === 'prog' && byRef('sh-' + t.text)) return { st: byRef('sh-' + t.text) };   // sudo and friends
      if (t.role === 'op') {
         // operators live on their own pages in the Pipes and redirects constellation
         for (const st of STOPS) {
            if (st.lineId !== 'ops') continue;
            const opt = st.options.findIndex((o) => o.flag.split(', ').includes(t.text));
            if (opt >= 0 || st.label === t.text) return { st, opt: opt >= 0 ? opt : null };
         }
         return null;
      }
      if (t.role === 'flag' || t.role === 'sub' || t.role === 'val') {
         for (let j = i - 1; j >= 0; j--) {
            const o = toks[j];
            if (o.ref && byRef(o.ref)) {
               const st = byRef(o.ref);
               const words = t.letters || [t.text.split('=')[0]];
               const opt = st.options.findIndex((op) => op.flag.split(', ').some((f) => words.includes(f)));
               return { st, opt: opt >= 0 ? opt : null };
            }
            if (o.role === 'op') break;
         }
      }
      return null;
   }
   // the full explanation behind a part of a command line, for the colour key's "Deep dive"
   function deepFor(wrap, i) {
      const t = wrap._tokens && wrap._tokens[i];
      if (!t || !['prog', 'sub', 'flag', 'op'].includes(t.role)) return null;
      const hit = tokenTarget(wrap, i);
      if (!hit) return null;
      const { st } = hit;
      const optText = (o) => o.deep || null;
      if (t.letters) {   // -czvf: one deep dive per letter
         const parts = t.letters.map((l) => {
            const o = st.options.find((op) => op.flag.split(', ').includes(l));
            return o && optText(o) ? { label: l, o } : null;
         }).filter(Boolean);
         return parts.length ? { st, parts } : null;
      }
      if (hit.opt != null) {
         const o = st.options[hit.opt];
         return o && optText(o) ? { st, opt: hit.opt, parts: [{ label: t.text.split('=')[0], o }] } : null;
      }
      // a command, a Git subcommand or an operator: its full "What it does"
      if ((t.role === 'prog' || t.role === 'op' || (t.role === 'sub' && t.ref)) && st.about) return { st, about: st.about };
      return null;
   }
   function enrichKey(wrap) {
      $$('.anat-key li', wrap).forEach((li) => {
         const d = deepFor(wrap, +li.dataset.i);
         if (!d) return;
         const body = d.parts
            ? d.parts.map((p) => `<p>${d.parts.length > 1 ? `<code class="r-${p.o.role}">${esc(p.label)}</code> ` : ''}${esc(p.o.deep)}</p>`).join('')
            : `<p>${esc(d.about)}</p>`;
         li.insertAdjacentHTML('beforeend', `<button type="button" class="key-more" aria-expanded="false"><span>Deep dive</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>
            <div class="key-deep" hidden>${body}<button type="button" class="link key-open" data-open="${d.st.id}"${d.opt != null ? ` data-opt="${d.opt}"` : ''}>Open the ${esc(d.st.typed)} page</button></div>`);
      });
      return wrap;
   }
   // render a command line with its colour key and deep dives
   const anat = (line, opts) => { const el = A.render(line, opts); if (opts.key !== false) enrichKey(el); return el; };
   document.addEventListener('click', (e) => {
      const more = e.target.closest('.key-more');
      if (more) {
         const box = more.nextElementSibling;
         const open = box.hidden;
         box.hidden = !open;
         more.setAttribute('aria-expanded', String(open));
         more.querySelector('span').textContent = open ? 'Close' : 'Deep dive';
         more.closest('li').classList.toggle('is-deep', open);
         return;
      }
      const ko = e.target.closest('.key-open');
      if (ko) {
         if (ko.closest('#codex')) return;   // the guide keeps these inside itself
         if (ko.closest('#play')) play.close();
         openStop(ko.dataset.open, { opt: ko.dataset.opt != null ? +ko.dataset.opt : null });
      }
   });
   document.addEventListener('click', (e) => {
      const tok = e.target.closest('.anat .tok');
      if (!tok || tok.closest('.play')) return;
      const wrap = tok.closest('.anat');
      const t = wrap._tokens && wrap._tokens[+tok.dataset.i];
      // options, their values and arguments open the guide; inside the guide, commands open their page there too
      if (t && window.Codex.openToken(wrap, +tok.dataset.i, tok)) { A.hideTip(); return; }
      // everywhere else, commands and operators open their cards
      const hit = tokenTarget(wrap, +tok.dataset.i);
      if (!hit) return;
      if ($('#codex').open) $('#codex').close();
      if (!(drawer.open && current === hit.st && hit.opt == null)) openStop(hit.st.id, { opt: hit.opt });
   });
   // the top bar's and the quick menu's "Commands" and "Options & args" open the guide on that tab
   document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-codex]');
      if (b) window.Codex.open(null, { tab: b.dataset.codex || 'opts' }, b);
   });
   document.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      const tok = e.target.closest && e.target.closest('.anat .tok');
      if (tok) tok.click();
   });

   /* ================= 1. decoder ================= */
   // [what it does, the command]: shown in the Examples menu
   const PRESETS = [
      ['Install the build tools on Arch', 'sudo pacman -S --needed git base-devel'],
      ['Commit every tracked change', 'git commit -am "Fix the login redirect"'],
      ['Back up a folder as a .tar.gz', 'tar -czvf site-backup.tar.gz ~/site'],
      ['Count the TODOs in a project', 'grep -rn "TODO" src | wc -l'],
      ['Delete logs older than a week', 'find . -name "*.log" -mtime +7 -delete'],
      ['Show recent history as a graph', 'git log --oneline --graph -10'],
      ['Log in to a server with a key', 'ssh -i ~/.ssh/linode -p 2222 root@203.0.113.7'],
      ['Start a service now and at boot', 'sudo systemctl enable --now nginx'],
      ['Mirror a website to a server', 'rsync -avz --delete site/ deploy@trilicit.live:/var/www/site/'],
      ['Push a new branch to GitHub', 'git push -u origin feature/login'],
      ['Folder sizes, smallest first', 'du -h --max-depth=1 | sort -h > sizes.txt'],
   ];
   const decoder = $('#decoder'), dIn = $('#decoderInput'), dOut = $('#decoderOut');
   function decode() {
      const line = dIn.value.trim();
      dOut.textContent = '';
      if (!line) {
         dOut.innerHTML = '<p class="decoder-empty">Type a command above, for example <code>ls -la ~</code>, and watch it split into colours.</p>';
         $('#decoderNote').textContent = 'Parts found: 0';
         return;
      }
      const el = anat(line, { key: true, prompt: false });
      dOut.appendChild(el);
      const n = el._tokens.filter((t) => t.role !== 'sp').length;
      $('#decoderNote').textContent = `Parts found: ${n}`;
      $$('#exMenu [data-line]').forEach((b) => b.setAttribute('aria-current', String(b.dataset.line === line)));
      if (!reduce()) $$('.tok', el).forEach((t, i) => { t.style.animationDelay = `${i * 45}ms`; t.classList.add('pop'); });
   }
   let decodeTimer = 0;
   dIn.addEventListener('input', () => { clearTimeout(decodeTimer); decodeTimer = setTimeout(decode, 140); });
   $('#decoderClear').addEventListener('click', () => { dIn.value = ''; decode(); dIn.focus(); });
   // Enter (or picking an example) brings the hammer down: sparks fly off the struck line
   function strikeAnvil() {
      const line = $('.anat-line', dOut);
      if (!line) return;
      const r = line.getBoundingClientRect();
      FX.strike(r.left + Math.min(r.width, 520) * 0.5, r.top + r.height * 0.55, '#FF7A1A', 1.3);
   }
   dIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') { clearTimeout(decodeTimer); decode(); strikeAnvil(); } });
   // each example is shown already split into colours
   const tint = (line) => A.analyze(line).map((t) => (t.role === 'sp' ? esc(t.text) : `<span class="r-${t.role}">${esc(t.text)}</span>`)).join('');
   $('#exMenu').innerHTML = PRESETS.map(([what, line], i) => `<button type="button" role="menuitem" class="drop-item ex-item" data-line="${esc(line)}" style="--i:${i}"><span class="ex-what">${esc(what)}</span><code class="ex-line">${tint(line)}</code></button>`).join('');
   $('#exMenu').addEventListener('click', (e) => {
      const b = e.target.closest('[data-line]');
      if (!b) return;
      dIn.value = b.dataset.line;
      decode();
      dropOpen($('#exPop'), false);
      dIn.focus({ preventScroll: true });
      strikeAnvil();
   });

   /* ---------- drop-down menus: Examples, Show and Families ---------- */
   const drops = $$('.drop');
   function dropOpen(drop, open) {
      const btn = $('.drop-btn', drop), menu = $('.drop-menu', drop);
      if (open === !menu.hidden) return;
      if (open) drops.forEach((d) => d !== drop && dropOpen(d, false));
      menu.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
      drop.classList.toggle('is-open', open);
      if (!open) return;
      // keep the menu on screen: open it leftwards when there's no room, then nudge it inside the edges
      // (measured from the button and the menu's layout size, because the opening animation scales the menu)
      const box = drop.getBoundingClientRect(), w = menu.offsetWidth, vw = document.documentElement.clientWidth;
      const end = box.left + w > vw - 10;
      drop.classList.toggle('to-end', end);
      const left = end ? box.right - w : box.left;
      const dx = left < 10 ? 10 - left : left + w > vw - 10 ? vw - 10 - (left + w) : 0;
      menu.style.setProperty('--dx', `${Math.round(dx)}px`);
      const bottom = box.bottom + 10 + menu.offsetHeight;
      if (bottom > innerHeight) scrollBy({ top: Math.max(0, Math.min(bottom - innerHeight + 16, box.top - 70)), behavior: reduce() ? 'auto' : 'smooth' });
      const first = $('.drop-item[aria-checked="true"], .drop-item[aria-current="true"]', menu) || $('.drop-item', menu);
      if (first) first.focus({ preventScroll: true });
   }
   document.addEventListener('click', (e) => {
      const btn = e.target.closest('.drop-btn');
      if (btn) { const d = btn.closest('.drop'); dropOpen(d, $('.drop-menu', d).hidden); return; }
      if (!e.target.closest('.drop-menu')) drops.forEach((d) => dropOpen(d, false));
   });
   drops.forEach((d) => {
      // arrow keys move through the items; tabbing out closes the menu
      $('.drop-menu', d).addEventListener('keydown', (e) => {
         const items = $$('.drop-item', d), i = items.indexOf(document.activeElement);
         const to = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: items.length - 1 }[e.key];
         if (to == null || !items.length) return;
         e.preventDefault();
         items[(to + items.length) % items.length].focus();
      });
      d.addEventListener('focusout', (e) => { if (e.relatedTarget && !d.contains(e.relatedTarget)) dropOpen(d, false); });
   });
   function closeDrops() {
      const d = drops.find((x) => x.classList.contains('is-open'));
      if (!d) return false;
      dropOpen(d, false);
      $('.drop-btn', d).focus({ preventScroll: true });
      return true;
   }

   // the colour key: hover or click a role to light up every part with that colour
   const ROLE_ORDER = ['prog', 'sub', 'flag', 'val', 'arg', 'op', 'cmt'];
   const SAMPLE = { prog: 'ls, git, sudo', sub: 'commit, start', flag: '-l, --all', val: '644, "msg"', arg: 'file.txt, origin', op: '| > &&', cmt: '# note' };
   // seven runes, carved into the anvil: one per job a part of a command can do
   const RUNE = {
      prog: 'M8 3v18M8 8.5l8-4.5M8 14l8-4.5', sub: 'M12 3v18M12 10 6 4M12 10l6-6', flag: 'M7 3v18M7 5l10 5.5L7 16',
      val: 'M12 3l7 9-7 9-7-9ZM12 8v8', arg: 'M5 21 12 3l7 18M8.2 14h7.6', op: 'M5 7h14M5 17h14M12 3v18', cmt: 'M6 5h12M6 12h8M6 19h12',
   };
   $('#roles').innerHTML = ROLE_ORDER.map((r, i) => `<li style="--i:${i}"><button type="button" class="role-chip rune r-${r}" data-role="${r}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${RUNE[r]}"/></svg><b>${A.ROLES[r].label}</b></button></li>`).join('');
   let stickyRole = null;
   // the read-out beside the runes says what the rune you're on means
   const kfRead = $('#kfRead');
   let kfShown;
   function readRole(r) {
      if (r === kfShown) return;
      kfShown = r;
      kfRead.className = 'rune-read' + (r ? ' r-' + r : '');
      kfRead.innerHTML = r ? `<b>${esc(A.ROLES[r].label)}</b><code>${esc(SAMPLE[r])}</code><span>${esc(A.ROLES[r].help)}</span>` : '<b>Touch a rune</b><span>Seven runes, seven jobs: each colour marks what a part of a command does.</span>';
      kfRead.classList.remove('is-swap'); void kfRead.offsetWidth; kfRead.classList.add('is-swap');
   }
   readRole(null);
   $('#roles').addEventListener('pointerover', (e) => { const b = e.target.closest('.role-chip'); if (b) readRole(b.dataset.role); });
   $('#roles').addEventListener('focusin', (e) => { const b = e.target.closest('.role-chip'); if (b) { readRole(b.dataset.role); lightRole(b.dataset.role); } });
   $('#roles').addEventListener('pointerleave', () => readRole(stickyRole));
   $('#roles').addEventListener('focusout', () => { readRole(stickyRole); lightRole(stickyRole); });
   const lightRole = (r) => { if (r) decoder.dataset.hl = r; else delete decoder.dataset.hl; };
   $('#roles').addEventListener('pointerover', (e) => { const b = e.target.closest('.role-chip'); if (b) lightRole(b.dataset.role); });
   $('#roles').addEventListener('pointerleave', () => lightRole(stickyRole));
   $('#roles').addEventListener('click', (e) => {
      const b = e.target.closest('.role-chip');
      if (!b) return;
      stickyRole = stickyRole === b.dataset.role ? null : b.dataset.role;
      $$('.role-chip').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.role === stickyRole)));
      lightRole(stickyRole);
      readRole(stickyRole || b.dataset.role);
   });
   decode();

   /* ================= 2. search: shared by the collection and the palette ================= */
   // best matches first: exact name, then name start, an option, the description, then anywhere on the page
   const matchStops = (q) => {
      q = q.trim().toLowerCase();
      if (!q) return [];
      const score = (s) => {
         const n = s.name.toLowerCase(), t = s.typed.toLowerCase();
         if (n === q || t === q || (s.label && s.label === q)) return 100;
         if (n.startsWith(q)) return 80;
         if (s.options.some((o) => o.flag.toLowerCase().split(', ').includes(q))) return 60;
         if (n.includes(q)) return 50;
         if (s.desc.toLowerCase().includes(q)) return 30;
         if (s.options.some((o) => (o.flag + ' ' + o.name).toLowerCase().includes(q))) return 20;
         if ((s.story || '').toLowerCase().includes(q) || (s.about || '').toLowerCase().includes(q)) return 10;
         return 0;
      };
      const words = q.split(/\s+/).filter(Boolean);
      if (words.length > 1) {
         // several words: every word has to show up somewhere on the command's page
         const hay = (s) => s._hay || (s._hay = [s.typed, s.desc, s.story, s.about, s.tip, ...s.options.map((o) => `${o.flag} ${o.name} ${o.deep || o.d} ${o.use || ''}`)].join(' ').toLowerCase());
         return STOPS.filter((s) => words.every((w) => hay(s).includes(w)))
            .map((s) => [s, (s.desc.toLowerCase().includes(q) ? 50 : 0) + words.filter((w) => s.desc.toLowerCase().includes(w) || s.name.toLowerCase().includes(w)).length * 10])
            .sort((a, b) => b[1] - a[1]).map((x) => x[0]);
      }
      return STOPS.map((s) => [s, score(s)]).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]).map((x) => x[0]);
   };
   /* ================= 3. the collection: a binder of spell cards ================= */
   let tab = store.get('cg-tab', 'sh'), level = 'all', query = '', page = 0;
   if (tab !== 'sh' && tab !== 'git') tab = 'sh';
   const PER_PAGE = 12;
   const guideList = $('#guideList'), packEl = $('#pack');
   let pages = [];
   const ok = (s) => level === 'all' || (level === 'todo' ? !learned.has(s.id) : s.level === level);
   // a card's own HTML: the collector number counts it within its whole family
   const cardHTML = (st, extra = {}) => C.html(st, Object.assign({ esc, nameHTML, flagHTML: (o) => `<code class="r-${o.role}">${esc(firstFlag(o.flag))}</code>`,
      learned: learned.has(st.id), index: st.line.stops.indexOf(st), total: st.line.stops.length }, extra));

   // the binder is a row of pages: up to 12 cards from one pack (family), or from the search results
   function buildPages() {
      const hits = query.trim() ? matchStops(query) : null;
      paintTabCounts(hits ? new Set(hits.map((s) => s.id)) : null);
      pages = [];
      const chunk = (list, base) => {
         const parts = Math.max(1, Math.ceil(list.length / PER_PAGE));
         for (let i = 0; i < parts; i++) pages.push(Object.assign({ list: list.slice(i * PER_PAGE, i * PER_PAGE + PER_PAGE), part: i, parts, count: list.length }, base));
      };
      if (hits) { const list = hits.filter((s) => s.galaxy === tab && ok(s)); if (list.length) chunk(list, { search: true }); }
      else LINES[tab].forEach((L) => { const list = L.stops.filter(ok); if (list.length) chunk(list, { L }); });
   }
   const packWord = (L) => C.ELEMENTS[C.element(L.stops[0])].label;
   function paintPack(pg) {
      const at = `<span class="pk-page">Page ${page + 1} of ${pages.length}</span>`;
      const nav = (d) => `<button type="button" class="icon-btn pk-nav" data-page="${d}" aria-label="${d < 0 ? 'Previous' : 'Next'} page"${(d < 0 ? page === 0 : page === pages.length - 1) ? ' disabled' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}"/></svg></button>`;
      if (!pg) { packEl.innerHTML = ''; return; }
      if (pg.search) {
         packEl.style.setProperty('--c', 'var(--val)');
         packEl.innerHTML = `${nav(-1)}<div class="pk-body"><span class="pk-code pk-find"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg></span>
            <div class="pk-text"><h3>${pg.count} card${pg.count === 1 ? '' : 's'} match “${esc(query.trim())}”</h3><p>Best matches first, in the ${tab === 'git' ? 'Git' : 'Terminal'} deck.</p></div>${at}</div>${nav(1)}`;
         return;
      }
      const L = pg.L, all = L.stops.filter(ok);
      const tally = ['everyday', 'handy', 'deep'].map((lv) => [lv, all.filter((s) => s.level === lv).length]).filter(([, n]) => n)
         .map(([lv, n]) => `<span class="pk-tally"><i class="gem gem-${lv}"></i>${n} ${C.RARITY[lv].label.toLowerCase()}</span>`).join('');
      packEl.style.setProperty('--c', L.nebula);
      packEl.innerHTML = `${nav(-1)}<div class="pk-body"><span class="pk-code">${esc(L.code)}</span>
         <div class="pk-text"><h3>${esc(L.name)}</h3><p>${esc(L.blurb || '')}</p><p class="pk-meta"><span class="pk-el">${packWord(L)} pack</span>${tally}${pg.parts > 1 ? `<span>part ${pg.part + 1} of ${pg.parts}</span>` : ''}</p></div>${at}</div>${nav(1)}`;
   }
   function renderGuide({ deal = true } = {}) {
      $$('[data-tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
      guideList.setAttribute('aria-labelledby', 'tab-' + tab);
      $$('#showMenu [data-level]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.level === level)));
      const lv = $(`#showMenu [data-level="${level}"]`);
      $('#showLabel').textContent = lv.dataset.short || lv.querySelector('b').textContent;
      $('#showPop').classList.toggle('is-set', level !== 'all');
      if (!pages.length) buildPages();
      page = Math.max(0, Math.min(page, pages.length - 1));
      const pg = pages[page];
      paintPack(pg);
      guideList.innerHTML = pg ? pg.list.map((st, i) => cardHTML(st, { deal: i })).join('') : '';
      guideList.classList.toggle('is-dealing', deal && !reduce());
      $('#guideEmpty').hidden = !!pg;
      $('#pager').hidden = pages.length < 2;
      $('#pgAt').textContent = pages.length ? `Page ${page + 1} of ${pages.length}` : '';
      $$('#pager [data-page]').forEach((b) => { b.disabled = +b.dataset.page < 0 ? page === 0 : page >= pages.length - 1; });
      // the Packs menu lists the packs that have cards to show, with how many
      const seen = new Map();
      pages.forEach((p, i) => { if (p.L && !seen.has(p.L)) seen.set(p.L, i); });
      $('#famMenu').innerHTML = [...seen].map(([L, i], n) =>
         `<a class="drop-item fam-item" href="#pack-${i}" data-to="${i}" style="--c:${L.nebula};--i:${n}"${pg && pg.L === L ? ' aria-current="true"' : ''}><span class="fam-code">${esc(L.code)}</span><b>${esc(L.short || L.name)}</b><em>${L.stops.filter(ok).length}</em></a>`).join('')
         || '<p class="fam-none">Nothing matches right now.</p>';
   }
   // rebuild after a change of deck, rarity or search; stay on the same pack when it's still there
   function rebuild(keepPack = true) {
      const was = pages[page] && pages[page].L;
      buildPages();
      page = 0;
      if (keepPack && was) { const i = pages.findIndex((p) => p.L === was); if (i >= 0) page = i; }
      renderGuide();
   }
   function turnPage(to, { scroll = false } = {}) {
      if (to < 0 || to >= pages.length || to === page) return;
      page = to;
      renderGuide();
      const r = packEl.getBoundingClientRect();
      FX.burst(r.left + Math.min(r.width / 2, 140), r.top + r.height / 2, getComputedStyle(packEl).getPropertyValue('--c').trim() || null, 1.2);
      if (scroll || r.top < 0 || r.top > innerHeight * 0.6) $('#binder').scrollIntoView({ behavior: reduce() ? 'auto' : 'smooth', block: 'start' });
   }
   $('#binder').addEventListener('click', (e) => {
      const b = e.target.closest('[data-page]');
      if (b && !b.disabled) turnPage(page + +b.dataset.page, { scroll: !!b.closest('#pager') });
   });
   $('.tabs[aria-label="Deck"]').addEventListener('click', (e) => {
      const b = e.target.closest('[data-tab]');
      if (!b || b.dataset.tab === tab) return;
      tab = b.dataset.tab;
      store.set('cg-tab', tab);
      rebuild(false);
   });
   $('.tabs[aria-label="Deck"]').addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      tab = tab === 'sh' ? 'git' : 'sh';
      store.set('cg-tab', tab);
      rebuild(false);
      $(`#tab-${tab}`).focus();
   });
   $('#showMenu').addEventListener('click', (e) => {
      const b = e.target.closest('[data-level]');
      if (!b) return;
      level = b.dataset.level;
      rebuild();
      dropOpen($('#showPop'), false);
      $('#showPop .drop-btn').focus({ preventScroll: true });
   });
   const guideFind = $('#guideFind');
   let findTimer = 0;
   guideFind.addEventListener('input', () => {
      clearTimeout(findTimer);
      findTimer = setTimeout(() => {
         query = guideFind.value;
         // switch to the deck that has the best match
         const best = query.trim() && matchStops(query)[0];
         if (best && best.galaxy !== tab) { tab = best.galaxy; store.set('cg-tab', tab); }
         rebuild(false);
      }, 140);
   });
   $('#famMenu').addEventListener('click', (e) => {
      const a = e.target.closest('[data-to]');
      if (!a) return;
      e.preventDefault();
      dropOpen($('#famPop'), false);
      turnPage(+a.dataset.to, { scroll: true });
      packEl.classList.remove('is-torn'); void packEl.offsetWidth; packEl.classList.add('is-torn');
   });
   $('#topSearch').addEventListener('click', () => openPalette());

   // find a card in the binder: right deck, right page, then it glows and casts its spell
   function findCard(id) {
      const st = BY_ID.get(id);
      if (!st) return;
      if (tab !== st.galaxy || !ok(st) || query) {
         tab = st.galaxy; store.set('cg-tab', tab);
         if (!ok(st)) level = 'all';
         query = ''; guideFind.value = '';
      }
      buildPages();
      page = Math.max(0, pages.findIndex((p) => p.list.includes(st)));
      renderGuide();
      const el = guideList.querySelector(`[data-card="${id}"]`);
      if (!el) return;
      el.scrollIntoView({ behavior: reduce() ? 'auto' : 'smooth', block: 'center' });
      el.classList.add('is-landed');
      setTimeout(() => { castFrom(el, st, 1.3); el.classList.remove('is-landed'); }, reduce() ? 0 : 520);
   }

   /* ---------- the cards themselves: tilt, foil, flip ---------- */
   const castFrom = (el, st, power = 1) => { const r = el.getBoundingClientRect(); FX.cast(r.left + r.width / 2, r.top + r.height * 0.36, C.element(st), st.line.nebula, power); };
   function flip(card, toBack) {
      const back = toBack == null ? !card.classList.contains('is-flipped') : toBack;
      card.classList.toggle('is-flipped', back);
      $('.scard-front', card).inert = back;
      $('.scard-back', card).inert = !back;
      if (back) castFrom(card, BY_ID.get(card.dataset.card), card.classList.contains('is-hero') ? 1.4 : 0.9);
      requestAnimationFrame(() => { const f = back ? $('.sb-actions [data-open]', card) : $('.scard-hit', card); if (f) f.focus({ preventScroll: true }); });
   }
   document.addEventListener('click', (e) => {
      const card = e.target.closest('.scard');
      if (!card) return;
      if (e.target.closest('[data-flip]')) { flip(card); return; }
      const open = e.target.closest('[data-open]');
      if (open) { openStop(open.dataset.open, { opt: open.dataset.opt != null ? +open.dataset.opt : null }); return; }
      const l = e.target.closest('[data-learn]');
      if (l) toggleLearned(l.dataset.learn, l);
   });
   // the card leans toward your pointer and its foil catches the light
   let tilted = null;
   document.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const card = e.target.closest && e.target.closest('.scard');
      if (tilted && tilted !== card) { tilted.style.removeProperty('--rx'); tilted.style.removeProperty('--ry'); tilted.classList.remove('is-tilt'); tilted = null; }
      if (!card || reduce()) return;
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      const k = card.classList.contains('is-hero') ? 16 : 11;
      card.style.setProperty('--rx', `${((0.5 - y) * k).toFixed(2)}deg`);
      card.style.setProperty('--ry', `${((x - 0.5) * k).toFixed(2)}deg`);
      card.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
      card.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
      card.classList.add('is-tilt');
      tilted = card;
   }, { passive: true });

   /* ---------- the forge's featured card: one fresh off the anvil ---------- */
   const heroPool = STOPS.filter((s) => s.options.length >= 3 && s.level !== 'everyday');
   let heroAt = null;
   function drawHero(cast = true) {
      let st = pick(heroPool);
      for (let i = 0; i < 8 && st === heroAt; i++) st = pick(heroPool);
      heroAt = st;
      const box = $('#heroCard');
      box.innerHTML = cardHTML(st, { hero: true });
      box.classList.remove('is-drawn'); void box.offsetWidth; box.classList.add('is-drawn');
      if (cast) setTimeout(() => castFrom(box.firstElementChild, st, 1.6), reduce() ? 0 : 260);
   }
   $('#drawBtn').addEventListener('click', () => drawHero());

   /* ================= 4. the command drawer ================= */
   const drawer = $('#drawer');
   let current = null;
   function order(st) { return STOPS.filter((s) => s.galaxy === st.galaxy); }

   // an option's example: a real line from the data, or the shape of the command, with the option itself lit up
   function optionExample(st, o, { key = false } = {}) {
      if (o.ex) {
         const r = anat(o.ex, { key, prompt: true });
         const spell = o.flag.split(', ');
         $$('.tok', r).forEach((t) => {
            const tk = r._tokens[t.dataset.i];
            const w = tk.text.split('=')[0];
            if (spell.includes(w) || (tk.letters && tk.letters.some((x) => spell.includes(x)))) {
               t.classList.add('is-focus');
               // the card already explains this option in full, so its own key line skips the deep dive
               $$(`.anat-key li[data-i="${t.dataset.i}"] :is(.key-more, .key-deep)`, r).forEach((n) => n.remove());
            }
         });
         return r;
      }
      // no example in the data: show the shape of it, coloured the same way
      const pre = st.galaxy === 'git' ? `${st.prefix ? '<span class="tok r-prog">git</span> ' : ''}<span class="tok r-${st.role}">${esc(st.name)}</span>` : `<span class="tok r-${st.role}">${esc(st.typed)}</span>`;
      const box = document.createElement('div');
      box.className = 'anat syntax';
      box.innerHTML = `<div class="anat-line"><span class="anat-prompt" aria-hidden="true">$</span>${pre} <span class="tok r-${o.role} is-focus">${esc(firstFlag(o.flag))}</span>${o.val ? ` <span class="tok r-val">‹${esc(o.val)}›</span>` : ''}</div><span class="syntax-note">Shape of the command</span>`;
      return box;
   }
   const roleLabel = (r) => (A.ROLES[r] ? A.ROLES[r].label : 'Option');

   // option cards fold open: the one-line summary always shows, the deep dive on demand
   let optsOpen = store.get('cg-opts-open', false) === true;
   function optionCard(st, o, i, open) {
      const el = document.createElement('article');
      el.className = 'opt' + (open ? ' is-open' : '');
      el.dataset.opt = i;
      el.style.setProperty('--c', ROLE_COLOR[o.role] || ROLE_COLOR.flag);
      const bodyId = `ob-${st.id}-${i}`;
      el.innerHTML = `
         <button type="button" class="opt-toggle" aria-expanded="${open}" aria-controls="${bodyId}">
            <span class="opt-head">${flagsHTML(o)}<span class="opt-name">${esc(o.name)}</span><span class="opt-role r-${o.role}">${roleLabel(o.role)}</span></span>
            <span class="opt-sum">${esc(o.d)}</span>
            <span class="opt-chev" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></span>
         </button>
         <div class="opt-body" id="${bodyId}"${open ? '' : ' hidden'}>
            ${o.deep && o.deep !== o.d ? `<p class="opt-deep">${esc(o.deep)}</p>` : ''}
            ${o.val ? `<p class="opt-val"><span class="r-val">Takes a value:</span> ${esc(o.val)}</p>` : ''}
            <div class="opt-ex"></div>
            ${o.use ? `<p class="opt-use"><b>Real use</b> ${esc(o.use)}</p>` : ''}
         </div>`;
      el.querySelector('.opt-ex').appendChild(optionExample(st, o, { key: true }));
      return el;
   }
   function setOptOpen(card, open) {
      card.classList.toggle('is-open', open);
      card.querySelector('.opt-toggle').setAttribute('aria-expanded', String(open));
      card.querySelector('.opt-body').hidden = !open;
   }
   function paintOptAll() {
      const b = drawer.querySelector('.opt-all');
      if (!b) return;
      b.setAttribute('aria-pressed', String(optsOpen));
      b.querySelector('span').textContent = optsOpen ? 'Collapse all' : 'Expand all';
   }

   function renderDrawer(st) {
      const list = order(st);
      const idx = list.indexOf(st);
      const prev = list[(idx - 1 + list.length) % list.length], next = list[(idx + 1) % list.length];
      const isL = learned.has(st.id);
      const about = st.about || (st.role === 'arg'
         ? `${st.desc}. This is a guide page rather than a command: open it in your terminal with git help ${st.name}, or read it online with the link at the bottom.`
         : `${st.desc}. It lives in the ${st.line.name} constellation: ${(st.line.blurb || '').replace(/^./, (c) => c.toLowerCase())}`);
      drawer.style.setProperty('--c', st.line.nebula);
      drawer.innerHTML = `
         <div class="d-head">
            <div class="d-crumbs"><span class="const-chip" style="--c:${st.line.nebula}">${esc(st.line.code)} ${esc(st.line.short || st.line.name)}</span><span class="lvl lv-${st.level}"><i class="gem gem-${st.level}"></i>${LEVEL[st.level]}</span><span class="d-gal">${C.ELEMENTS[C.element(st)].label} spell in the ${st.galaxy === 'git' ? 'Git' : 'Terminal'} deck</span></div>
            <button type="button" class="icon-btn d-close" aria-label="Close the guide panel"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
            <h2 id="dTitle" class="d-name" tabindex="-1">${nameHTML(st)}</h2>
            <p class="d-desc">${esc(st.desc)}</p>
            <div class="d-actions">
               <button type="button" class="btn ${isL ? 'is-on' : ''}" data-learn="${st.id}" aria-pressed="${isL}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9h9l2 3-2 3H5l-1.5-3Z"/><path d="M12 15v6M4 21h12"/></svg><span>${isL ? 'Forged' : 'Mark as forged'}</span></button>
               <button type="button" class="btn ghost" data-show="${st.id}">Find its card</button>
               <span class="d-nav"><button type="button" class="icon-btn" data-go="${prev.id}" aria-label="Previous: ${esc(prev.typed)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><button type="button" class="icon-btn" data-go="${next.id}" aria-label="Next: ${esc(next.typed)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></span>
            </div>
         </div>
         <nav class="d-jump" aria-label="On this page">
            <a href="#ds-about" data-jump="ds-about">Overview</a><a href="#ds-story" data-jump="ds-story">Real-life use</a><a href="#ds-ex" data-jump="ds-ex">Example</a>${st.options.length ? `<a href="#ds-opts" data-jump="ds-opts">Options <span class="count">${st.options.length}</span></a>` : ''}${st.tip ? '<a href="#ds-tip" data-jump="ds-tip">Pro tip</a>' : ''}
         </nav>
         <div class="d-body${st.options.length ? '' : ' no-opts'}" id="dBody">
            <div class="d-main">
            <section class="d-sec" id="ds-about"><h3>What it does</h3><p>${esc(about)}</p>
               ${st.args ? `<p class="d-args"><span class="r-arg">Arguments:</span> ${esc(st.args)}</p>` : ''}
               ${st.actions ? `<div class="d-actions-list"><h4>Its own actions</h4><p>${Object.keys(st.actions).map((a) => `<code class="r-sub" title="${esc(st.actions[a])}">${esc(a)}</code>`).join(' ')}</p></div>` : ''}
            </section>
            <section class="d-sec d-story" id="ds-story"><h3>Real-life use</h3><p>${esc(st.story)}</p></section>
            <section class="d-sec" id="ds-ex"><h3>Read the example</h3><p class="d-help">Hover or tap any coloured part. Its explanation lights up in the same colour. Click a command or option to jump to its page.</p><div class="d-ex"></div></section>
            ${st.tip ? `<section class="d-sec d-tip" id="ds-tip"><h3>Pro tip</h3><p>${esc(st.tip)}</p></section>` : ''}
            <p class="d-docs"><a href="${esc(st.docs[0])}" target="_blank" rel="noopener">${esc(st.docs[1])}</a></p>
            </div>
            ${st.options.length ? `<aside class="d-side" aria-label="Options"><section class="d-sec" id="ds-opts"><div class="opt-top"><h3>Options <span class="count">${st.options.length}</span></h3>
               <button type="button" class="btn ghost small opt-all" aria-pressed="${optsOpen}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 8l5 5 5-5M7 14l5 5 5-5"/></svg><span>${optsOpen ? 'Collapse all' : 'Expand all'}</span></button>
               ${st.options.length > 6 ? '<input type="search" class="opt-find" placeholder="Filter options" aria-label="Filter this command\'s options" spellcheck="false">' : ''}</div>
               <p class="d-help">Open any option for its deep dive: what it really does, when to use it, a decoded example and a real use.</p><div class="opts"></div></section></aside>` : ''}
         </div>`;
      if (st.actions) {
         const box = drawer.querySelector('.d-actions-list');
         box.insertAdjacentHTML('beforeend', `<ul>${Object.entries(st.actions).map(([a, d]) => `<li><code class="r-sub">${esc(a)}</code> ${esc(d)}</li>`).join('')}</ul>`);
         box.querySelector('p').remove();
      }
      drawer.querySelector('.d-ex').appendChild(exampleBlock(st.example));
      requestAnimationFrame(paintJump);
      const opts = drawer.querySelector('.opts');
      if (opts) st.options.forEach((o, i) => opts.appendChild(optionCard(st, o, i, optsOpen)));
      const of = drawer.querySelector('.opt-find');
      if (of) of.addEventListener('input', () => {
         const q = of.value.trim().toLowerCase();
         $$('.opt', opts).forEach((c, i) => {
            const o = st.options[i];
            const hit = !q || `${o.flag} ${o.name} ${o.d} ${o.deep || ''} ${o.use || ''}`.toLowerCase().includes(q);
            c.hidden = !hit;
            // while filtering, open the matches so the words you searched for are visible
            setOptOpen(c, q ? hit : optsOpen);
         });
      });
   }

   // desktops get the card's page as a big window over the page; smaller screens get it as a side page
   const wideDrawer = () => matchMedia('(min-width: 1100px)').matches;
   const isSheet = () => drawer.open && drawer.matches(':modal');
   function openStop(id, { opt = null, focus = true, cast = true } = {}) {
      const st = BY_ID.get(id);
      if (!st) return;
      current = st;
      remember(st.id);
      renderDrawer(st);
      if (!drawer.open) {
         if (wideDrawer()) drawer.showModal();
         else keepPlace(() => drawer.show());
         document.body.classList.add('has-drawer');
      }
      try { history.replaceState(null, '', '#' + st.id); } catch (e) { /* sandboxed */ }
      const body = $('#dBody');
      if (opt != null) {
         const c = drawer.querySelector(`.opt[data-opt="${opt}"]`);
         if (c) {
            setOptOpen(c, true);
            requestAnimationFrame(() => {
               c.scrollIntoView({ block: 'start', behavior: reduce() ? 'auto' : 'smooth' });
               c.classList.add('is-flash');
               setTimeout(() => c.classList.remove('is-flash'), 1600);
               setTimeout(() => { const r = c.getBoundingClientRect(); FX.burst(r.left + 40, r.top + 24, ROLE_COLOR[st.options[opt].role]); }, reduce() ? 0 : 380);
            });
         }
      } else body.scrollTop = 0;
      if (focus) $('#dTitle').focus({ preventScroll: true });
      // opening a card casts its spell from the page's title
      if (cast) setTimeout(() => { const r = $('#dTitle').getBoundingClientRect(); FX.cast(r.left + 60, r.top + r.height / 2, C.element(st), st.line.nebula, 1.1); }, reduce() ? 0 : 200);
   }
   // the page narrows when the drawer docks: keep whatever you were looking at in place
   function keepPlace(change) {
      const anchor = $$('.scard:focus-within, .scard:hover')[0] || [...document.querySelectorAll('#binder, .anvil, .hero, .sec-head')].find((x) => x.getBoundingClientRect().bottom > 80);
      const before = anchor ? anchor.getBoundingClientRect().top : 0;
      change();
      if (anchor) {
         const diff = anchor.getBoundingClientRect().top - before;
         if (Math.abs(diff) > 1) window.scrollTo({ top: window.scrollY + diff, behavior: 'instant' });
      }
   }
   function closeDrawer() {
      if (!drawer.open) return;
      keepPlace(() => { drawer.close(); document.body.classList.remove('has-drawer'); });
      A.hideTip();
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* sandboxed */ }
   }

   drawer.addEventListener('click', (e) => {
      if (e.target === drawer || e.target.closest('.d-close')) { closeDrawer(); return; }   // the close button, or the dimmed page around the big window
      const tog = e.target.closest('.opt-toggle');
      if (tog) { const card = tog.closest('.opt'); setOptOpen(card, !card.classList.contains('is-open')); return; }
      const all = e.target.closest('.opt-all');
      if (all) {
         optsOpen = !optsOpen;
         store.set('cg-opts-open', optsOpen);
         $$('.opt', drawer).forEach((c) => { if (!c.hidden) setOptOpen(c, optsOpen); });
         paintOptAll();
         return;
      }
      const go = e.target.closest('[data-go]');
      if (go) { openStop(go.dataset.go); return; }
      const l = e.target.closest('[data-learn]');
      if (l) {
         const on = toggleLearned(l.dataset.learn, l);
         return;
      }
      const jump = e.target.closest('[data-jump]');
      if (jump) {
         e.preventDefault();
         const sec = document.getElementById(jump.dataset.jump);
         if (!sec) return;
         const box = scrollerOf(sec);
         box.scrollTo({ top: sec.offsetTop - box.offsetTop - 8, behavior: reduce() ? 'auto' : 'smooth' });
         // the options column is always in view on desktops, so make it glow instead
         const side = sec.closest('.d-side');
         if (side && box === side) { side.classList.remove('is-flash'); void side.offsetWidth; side.classList.add('is-flash'); }
         return;
      }
      const show = e.target.closest('[data-show]');
      if (show) {
         closeDrawer();   // the page covers the binder
         findCard(show.dataset.show);
      }
   });
   drawer.addEventListener('cancel', (e) => { e.preventDefault(); closeDrawer(); });
   // on desktops the two columns scroll on their own; elsewhere the whole page body scrolls
   const twoCols = () => { const m = drawer.querySelector('.d-main'); return !!m && getComputedStyle(m).display !== 'contents'; };
   const scrollerOf = (sec) => (twoCols() && sec.closest('.d-main, .d-side')) || $('#dBody');
   function paintJump() {
      const body = twoCols() ? drawer.querySelector('.d-main') : $('#dBody');
      if (!body) return;
      const top = body.scrollTop + 40;
      let at = null;
      // sections are compared by where they sit on screen (on phones the options come before the tip, though not in the markup)
      const secs = $$('.d-sec[id]', body).sort((x, y) => x.offsetTop - y.offsetTop);
      secs.forEach((sec) => { if (sec.offsetTop - body.offsetTop <= top) at = sec.id; });
      if (body.scrollTop > 0 && body.scrollTop + body.clientHeight >= body.scrollHeight - 4 && secs.length) at = secs[secs.length - 1].id;
      $$('.d-jump a', drawer).forEach((a) => a.classList.toggle('is-on', a.dataset.jump === (at || 'ds-about')));
   }
   drawer.addEventListener('scroll', (e) => { if (e.target.id === 'dBody' || (e.target.classList && e.target.classList.contains('d-main'))) paintJump(); }, true);
   // crossing the desktop width while a card is open: reopen it in the right form
   let wasWide = wideDrawer();
   window.addEventListener('resize', () => {
      const w = wideDrawer();
      if (w === wasWide) return;
      wasWide = w;
      if (!drawer.open || !current || isSheet() === w) return;
      drawer.close();
      openStop(current.id, { focus: false, cast: false });
   });

   /* ================= 5. games ================= */
   const play = $('#play'), pBody = $('#playBody');
   const score = { n: 0, streak: 0, best: +store.get('cg-best', 0) || 0 };
   let game = 'decode';
   function paintScore() {
      $('#pScore').textContent = score.n;
      $('#pStreak').textContent = score.streak;
      $('#pBest').textContent = score.best;
   }
   function scored(ok, el) {
      if (ok) { score.n++; score.streak++; if (score.streak > score.best) { score.best = score.streak; store.set('cg-best', score.best); } }
      else score.streak = 0;
      paintScore();
      if (el) {
         const r = el.getBoundingClientRect();
         FX.burst(r.left + r.width / 2, r.top + r.height / 2, ok ? '#2FD27A' : '#FF4D8D', ok ? 1.7 : 0.8);
      }
   }
   const EXAMPLES = [];
   STOPS.forEach((st) => st.example.forEach((l) => { if (l.startsWith('$ ')) EXAMPLES.push({ st, line: l.slice(2) }); }));

   // Decode it: the colours are hidden; find the part that does X
   function decodeRound() {
      let q = null;
      for (let tries = 0; tries < 60 && !q; tries++) {
         const { st, line } = pick(EXAMPLES);
         const toks = A.analyze(line);
         const parts = toks.map((t, i) => ({ t, i })).filter((x) => x.t.role !== 'sp' && x.t.role !== 'cmt');
         if (parts.length < 3 || parts.length > 11) continue;
         const count = {};
         parts.forEach((x) => { count[x.t.role] = (count[x.t.role] || 0) + 1; });
         const asks = [];
         parts.forEach((x) => {
            const { t } = x;
            const name = (t.title || '').split(' · ')[1];
            if (t.role === 'flag' && name && !/options in one|^option$/.test(name)) asks.push({ ...x, text: `Find the option that means “${name}”.` });
            else if (t.role === 'val' && /^value for /.test(t.title || '')) asks.push({ ...x, text: `Find the ${t.title}.` });
            else if (t.role === 'op' && name && name !== t.text) asks.push({ ...x, text: `Find the operator that means “${name}”.` });
            else if (count[t.role] === 1 && t.role !== 'prog') asks.push({ ...x, text: `Find the ${A.ROLES[t.role].label.toLowerCase()}.`, hint: A.ROLES[t.role].help });
         });
         if (asks.length) q = { st, line, ask: pick(asks) };
      }
      if (!q) return;
      pBody.innerHTML = `<div class="game">
         <p class="game-q">${esc(q.ask.text)}</p>
         ${q.ask.hint ? `<p class="game-hint">${esc(q.ask.hint)}</p>` : '<p class="game-hint">Every part is grey until you answer. Click the one you think it is.</p>'}
         <div class="game-line"></div>
         <div class="game-after" hidden></div>
      </div>`;
      const r = A.render(q.line, { key: false, prompt: true, mono: true });
      r.classList.add('is-quiz');
      $('.game-line', pBody).appendChild(r);
      let done = false;
      r.addEventListener('click', (e) => {
         const tok = e.target.closest('.tok');
         if (!tok || done) return;
         done = true;
         A.hideTip();
         const ok = +tok.dataset.i === q.ask.i;
         scored(ok, tok);
         const target = r._tokens[q.ask.i];
         const after = $('.game-after', pBody);
         after.hidden = false;
         after.innerHTML = `<p class="game-res ${ok ? 'is-ok' : 'is-no'}">${ok ? 'Yes!' : 'Not quite.'} <code class="r-${target.role}">${esc(target.text)}</code> is the ${esc((A.ROLES[target.role] || {}).label || 'part').toLowerCase()}: ${esc(target.meaning || '')}</p>
            <p class="game-from">From the <button type="button" class="link" data-open="${q.st.id}">${esc(q.st.typed)}</button> page. Here's the whole line, decoded:</p>`;
         after.appendChild(anat(q.line, { key: true, prompt: true }));
         after.insertAdjacentHTML('beforeend', '<button type="button" class="btn primary fx-big game-next">Next line</button>');
         $('.game-next', after).focus({ preventScroll: true });
      });
      r.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.tok')) { e.preventDefault(); e.target.click(); } });
   }

   // Which command? A real-life story with the name hidden; pick the command
   function maskStory(st) {
      let s = st.story || st.desc;
      const words = [st.name, st.label, st.typed].filter(Boolean).sort((a, b) => b.length - a.length);
      const reEsc = (w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      words.forEach((w) => {
         const re = new RegExp('(?<![\\w.-])' + reEsc(w) + '(?:e?s)?(?![\\w-])', 'gi');
         s = s.replace(re, '▒▒▒');
      });
      return s;
   }
   function whichRound() {
      const pool = STOPS.filter((s) => s.story && s.level !== 'deep' && s.role !== 'arg');
      let st = pick(pool);
      // skip stories that would give the answer away even with the name hidden
      for (let i = 0; i < 20 && maskStory(st).toLowerCase().includes((st.label || st.name).toLowerCase()); i++) st = pick(pool);
      const others = shuffle(pool.filter((s) => s !== st && s.galaxy === st.galaxy)).slice(0, 3);
      const choices = shuffle([st, ...others]);
      pBody.innerHTML = `<div class="game">
         <p class="game-q">Which command saves the day?</p>
         <blockquote class="game-story">${esc(maskStory(st))}</blockquote>
         <div class="choices">${choices.map((c) => `<button type="button" class="choice" data-pick="${c.id}" style="--c:${ROLE_COLOR[c.role]}"><code>${nameHTML(c)}</code></button>`).join('')}</div>
         <div class="game-after" hidden></div>
      </div>`;
      let done = false;
      $('.choices', pBody).addEventListener('click', (e) => {
         const b = e.target.closest('[data-pick]');
         if (!b || done) return;
         done = true;
         const ok = b.dataset.pick === st.id;
         scored(ok, b);
         $$('.choice', pBody).forEach((c) => { c.disabled = true; c.classList.toggle('is-right', c.dataset.pick === st.id); });
         if (!ok) b.classList.add('is-wrong');
         const after = $('.game-after', pBody);
         after.hidden = false;
         after.innerHTML = `<p class="game-res ${ok ? 'is-ok' : 'is-no'}">${ok ? 'Nailed it.' : 'So close.'} It's <code>${nameHTML(st)}</code>: ${esc(st.desc)}.</p>`;
         const ex = st.example.filter((l) => l.startsWith('$ ')).slice(0, 1);
         if (ex.length) after.appendChild(exampleBlock(ex, { key: false }));
         after.insertAdjacentHTML('beforeend', `<p class="game-from"><button type="button" class="link" data-open="${st.id}">Open the ${esc(st.typed)} page</button></p><button type="button" class="btn primary fx-big game-next">Next story</button>`);
         $('.game-next', after).focus({ preventScroll: true });
      });
   }
   function newRound() { if (game === 'decode') decodeRound(); else whichRound(); }
   function openPlay(which) {
      game = which || game;
      $$('[data-game]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.game === game)));
      paintScore();
      newRound();
      if (!play.open) play.showModal();
   }
   document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-play]');
      if (b) openPlay(b.dataset.play);
   });
   $('.play-head .tabs').addEventListener('click', (e) => {
      const b = e.target.closest('[data-game]');
      if (!b) return;
      game = b.dataset.game;
      $$('[data-game]').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
      newRound();
   });
   pBody.addEventListener('click', (e) => {
      if (e.target.closest('.game-next')) { newRound(); return; }
      const o = e.target.closest('[data-open]');
      if (o) { play.close(); openStop(o.dataset.open); }
   });
   $('#playClose').addEventListener('click', () => play.close());
   play.addEventListener('click', (e) => { if (e.target === play) play.close(); });
   play.addEventListener('close', () => A.hideTip());

   /* ================= search everything: the command palette ================= */
   const palette = $('#palette'), palInput = $('#palInput'), palList = $('#palList');
   let palItems = [], palAt = 0;
   const recent = String(store.get('cg-recent', '') || '').split(',').filter((id) => BY_ID.has(id));
   function remember(id) {
      const i = recent.indexOf(id);
      if (i >= 0) recent.splice(i, 1);
      recent.unshift(id);
      recent.length = Math.min(recent.length, 6);
      store.set('cg-recent', recent.join(','));
   }
   // options: "-r", "--force", "recursive", or a command with an option: "tar -x"
   function matchOptions(q) {
      let ql = q.toLowerCase().trim(), only = null;
      const m = ql.match(/^(\S+)\s+(-\S*)$/);
      if (m) { only = m[1]; ql = m[2]; }
      const out = [];
      STOPS.forEach((st) => {
         if (only && st.name.toLowerCase() !== only && String(st.typed).toLowerCase() !== only && !String(st.typed).toLowerCase().endsWith(' ' + only)) return;
         st.options.forEach((o, i) => {
            const flags = String(o.flag).toLowerCase().split(/,\s*/);
            let sc = 0;
            if (flags.includes(ql)) sc = 100;
            else if (ql.startsWith('-') && flags.some((f) => f.startsWith(ql))) sc = 60;
            else if (ql.length > 2 && String(o.name || '').toLowerCase().includes(ql)) sc = 30;
            else if (ql.length > 3 && String(o.d || '').toLowerCase().includes(ql)) sc = 12;
            if (sc) out.push({ st, opt: i, sc: sc + (st.level === 'everyday' ? 4 : st.level === 'handy' ? 2 : 0) });
         });
      });
      return out.sort((a, b) => b.sc - a.sc);
   }
   function palRow({ st, opt }, i) {
      const o = opt != null ? st.options[opt] : null;
      const c = o ? (ROLE_COLOR[o.role] || ROLE_COLOR.flag) : ROLE_COLOR[st.role];
      return `<li role="option" id="pal-${i}" data-i="${i}" aria-selected="false" style="--c:${c}">
         <span class="pal-ico" aria-hidden="true">${o ? '-' : (st.galaxy === 'git' ? 'git' : '$')}</span>
         <span class="pal-name">${o ? `${esc(firstFlag(o.flag))} <span class="pal-in">${esc(st.typed)}</span>` : nameHTML(st)}</span>
         <span class="pal-kind">${o ? 'Option' : (st.galaxy === 'git' ? 'Git' : 'Terminal')}</span>
         <span class="pal-desc">${esc(o ? (o.name || o.d) : st.desc)}</span></li>`;
   }
   function palRender() {
      const q = palInput.value.trim();
      const groups = [];
      if (!q) {
         if (recent.length) groups.push(['Recently opened', recent.map((id) => ({ st: BY_ID.get(id) }))]);
         groups.push(['Everyday commands', STOPS.filter((st) => st.level === 'everyday' && !recent.includes(st.id)).slice(0, 8).map((st) => ({ st }))]);
      } else {
         const cmds = q.includes(' -') ? [] : matchStops(q).slice(0, 8).map((st) => ({ st }));
         const opts = matchOptions(q).slice(0, 8);
         if (cmds.length) groups.push(['Commands', cmds]);
         if (opts.length) groups.push(['Options', opts]);
      }
      palItems = groups.flatMap(([, list]) => list);
      palAt = 0;
      let n = 0;
      palList.innerHTML = groups.length
         ? groups.map(([h, list]) => `<li class="pal-head" role="presentation">${esc(h)}</li>${list.map((it) => palRow(it, n++)).join('')}`).join('')
         : `<li class="pal-none" role="presentation">Nothing matches "${esc(q)}". Try a shorter word, an option like -r, or the job you want to do, like "undo".</li>`;
      palMark();
   }
   function palMark(scroll = true) {
      $$('[role=option]', palList).forEach((li) => li.setAttribute('aria-selected', String(+li.dataset.i === palAt)));
      const cur = document.getElementById('pal-' + palAt);
      if (cur) { palInput.setAttribute('aria-activedescendant', cur.id); if (scroll) cur.scrollIntoView({ block: 'nearest' }); }
      else palInput.removeAttribute('aria-activedescendant');
   }
   function palGo(i) {
      const it = palItems[i];
      if (!it) return;
      palette.close();
      openStop(it.st.id, { opt: it.opt != null ? it.opt : null });
   }
   function openPalette() {
      seedMenu(false);
      if (play.open) return;
      if (palette.open) { palInput.select(); return; }
      palInput.value = '';
      palRender();
      palette.showModal();
      palInput.focus();
   }
   palInput.addEventListener('input', palRender);
   palInput.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
         e.preventDefault();
         if (!palItems.length) return;
         palAt = (palAt + (e.key === 'ArrowDown' ? 1 : -1) + palItems.length) % palItems.length;
         palMark();
      } else if (e.key === 'Enter') { e.preventDefault(); palGo(palAt); }
      else if (e.key === 'Escape') { e.preventDefault(); palette.close(); }   // a search box would only clear itself
   });
   palList.addEventListener('click', (e) => { const li = e.target.closest('[role=option]'); if (li) palGo(+li.dataset.i); });
   palList.addEventListener('pointermove', (e) => { const li = e.target.closest('[role=option]'); if (li && +li.dataset.i !== palAt) { palAt = +li.dataset.i; palMark(false); } });
   palette.addEventListener('click', (e) => { if (e.target === palette) palette.close(); });

   /* ================= the seed: a radial quick menu ================= */
   const seed = $('#seed'), seedBtn = $('#seedBtn');
   const shade = document.createElement('div');
   shade.className = 'seed-shade';
   document.body.insertBefore(shade, seed);
   function seedMenu(open) {
      if (open === seed.classList.contains('is-open')) return;
      seed.classList.toggle('is-open', open);
      shade.classList.toggle('is-on', open);
      seedBtn.setAttribute('aria-expanded', String(open));
      if (open) setTimeout(() => $('#seedMenu button').focus({ preventScroll: true }), reduce() ? 0 : 160);
   }
   seedBtn.addEventListener('click', () => seedMenu(!seed.classList.contains('is-open')));
   shade.addEventListener('click', () => seedMenu(false));
   $('#seedMenu').addEventListener('keydown', (e) => {
      if (!['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      const items = $$('#seedMenu button'), i = items.indexOf(document.activeElement);
      const step = e.key === 'ArrowUp' || e.key === 'ArrowRight' ? 1 : -1;
      items[(i + step + items.length) % items.length].focus();
   });
   $('#seedMenu').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && b.dataset.act !== 'weather') seedMenu(false); });
   function paintWeather() {
      const b = $('[data-act=weather]');
      const on = FX.weather();
      b.setAttribute('aria-pressed', String(on));
      b.querySelector('span').textContent = on ? 'Embers: on' : 'Embers: off';
   }
   // quick actions, used by the seed and by the "Surprise me" buttons
   document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-act]');
      if (!b) return;
      const act = b.dataset.act;
      if (act === 'random') openStop(pick(STOPS.filter((x) => x !== current)).id);
      else if (act === 'search') openPalette();
      else if (act === 'deck-sh' || act === 'deck-git') {
         // open that deck at its first pack
         tab = act.slice(5); store.set('cg-tab', tab);
         query = ''; guideFind.value = '';
         rebuild(false);
         $('#collection').scrollIntoView({ behavior: reduce() ? 'auto' : 'smooth' });
      } else if (act === 'weather') {
         FX.weather(!FX.weather());
         store.set('cg-rain', FX.weather() ? '1' : '0');
         paintWeather();
      }
   });

   /* ================= the top bar follows the section you're reading ================= */
   const navLinks = $$('.top-nav a[href^="#"]');
   const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
         if (!en.isIntersecting) return;
         navLinks.forEach((a) => a.classList.toggle('is-on', a.getAttribute('href') === '#' + en.target.id));
      });
   }, { rootMargin: '-45% 0px -50% 0px' });
   ['forge', 'anvil', 'collection'].forEach((id) => { const el = document.getElementById(id); if (el) spy.observe(el); });

   /* ================= keyboard and links ================= */
   document.addEventListener('keydown', (e) => {
      const typing = e.target.closest && e.target.closest('input, textarea, select, [contenteditable]');
      if (e.key === 'Escape' && $('#codex').open) return;
      if (e.key === 'Escape' && closeDrops()) return;
      if (e.key === 'Escape' && seed.classList.contains('is-open')) { seedMenu(false); seedBtn.focus(); return; }
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K') && !play.open) { e.preventDefault(); openPalette(); return; }
      if (e.key === 'Escape' && drawer.open && !play.open) { closeDrawer(); return; }
      if (e.key === 'Escape' && !play.open) { const f = $('.scard.is-flipped'); if (f) { flip(f, false); return; } }
      if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === '/') { e.preventDefault(); openPalette(); }
      else if (drawer.open && !play.open && (e.key === ']' || e.key === '[')) {
         const list = order(current);
         const i = list.indexOf(current);
         openStop(list[(i + (e.key === ']' ? 1 : -1) + list.length) % list.length].id);
      }
   });
   function route() {
      const h = decodeURIComponent(location.hash.slice(1));
      if (BY_ID.has(h)) { openStop(h, { focus: false, cast: false }); return; }
      if (h === 'play') openPlay('decode');
   }
   window.addEventListener('hashchange', route);

   window.Codex.init({ STOPS, byRef, esc, anat, optionExample, exampleBlock, nameHTML, tokenTarget, openStop, toggleLearned, learned, LEVEL, C, FX, A, reduce });
   paintLearned();
   buildPages();
   renderGuide({ deal: false });
   drawHero(false);
   route();
   FX.init();
   FX.weather(store.get('cg-rain', '1') !== '0');
   paintWeather();
   // small stat line for the hero
   const stat = document.createElement('p');
   stat.className = 'hero-stat';
   stat.textContent = `${STOPS.filter((s) => s.galaxy === 'sh').length} terminal cards and ${STOPS.filter((s) => s.galaxy === 'git').length} Git cards, with ${optionTotal.toLocaleString('en')} options explained.`;
   $('.hero-lede').after(stat);
})();
