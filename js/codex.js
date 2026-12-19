/*
 * Terminal / GIT Journey: the Options & arguments guide
 * ----------------------------------------------------------------------
 * Click an option, a value or an argument in any command line and this guide opens on it.
 *   - An option shows what it does in the command you clicked it in, then every other command
 *     that uses the same spelling (so -r reads "recursive" in one place and "reverse" in another).
 *   - An argument shows what kind of thing goes there (a path, a branch, a wildcard…) in depth.
 *   - The index lists every option spelling and every kind of argument, with a search.
 *
 *   Codex.init(deps)            once, from app.js
 *   Codex.open(entry, ctx)      entry is 'opt:-r', 'arg:path' or null for the start page
 *   Codex.openToken(wrap, i, el)  a clicked token in a rendered command line
 */
window.Codex = (() => {
   'use strict';

   let D = null;                        // what app.js lends us: STOPS, byRef, esc, anat, optionExample, openStop, FX, reduce
   const OPTS = new Map();             // '-r' -> [{ st, o, i }]
   let SPELL = [];
   const KINDS = new Map();
   let built = false;
   let tab = 'opts', query = '', cur = null, hist = [];
   const $ = (s, r = document) => r.querySelector(s);
   const $$ = (s, r = document) => [...r.querySelectorAll(s)];
   const dlg = () => document.getElementById('codex');

   const bare = (f) => f.replace(/^-+/, '');
   const letterOf = (f) => { const c = bare(f).charAt(0).toUpperCase(); return /[A-Z]/.test(c) ? c : '#'; };
   function cmpFlag(a, b) {
      const x = bare(a).toLowerCase(), y = bare(b).toLowerCase();
      if (x !== y) return x < y ? -1 : 1;
      const la = a.startsWith('--'), lb = b.startsWith('--');
      if (la !== lb) return la ? 1 : -1;
      return a < b ? 1 : -1;            // -a before -A
   }
   function build() {
      if (built) return;
      built = true;
      D.STOPS.forEach((st) => st.options.forEach((o, i) => {
         o.flag.split(', ').forEach((f) => {
            if (!/^-/.test(f) || f === '-' || f === '--') return;
            if (!OPTS.has(f)) OPTS.set(f, []);
            OPTS.get(f).push({ st, o, i });
         });
      }));
      SPELL = [...OPTS.keys()].sort(cmpFlag);
      (window.ARG_GUIDE || []).forEach((k) => KINDS.set(k.id, k));
      $('#cxCountO').textContent = SPELL.length;
      $('#cxCountA').textContent = KINDS.size;
   }

   /* ---------------- the index ---------------- */
   const uniq = (a) => [...new Set(a)];
   function optRow(f) {
      const uses = OPTS.get(f);
      const names = uniq(uses.map((u) => u.o.name));
      const on = cur && cur.entry === 'opt:' + f;
      return `<button type="button" class="cx-row" data-entry="opt:${D.esc(f)}" style="--c:var(--flag)"${on ? ' aria-current="true"' : ''}>
         <code>${D.esc(f)}</code><span>${D.esc(names.slice(0, 3).join(', '))}${names.length > 3 ? '…' : ''}</span><em>${uses.length}</em></button>`;
   }
   function argRow(k) {
      const on = cur && cur.entry === 'arg:' + k.id;
      return `<button type="button" class="cx-row cx-arg" data-entry="arg:${k.id}" style="--c:var(--arg)"${on ? ' aria-current="true"' : ''}>
         <svg viewBox="0 0 24 24" aria-hidden="true"><path d="${k.icon}"/></svg><b>${D.esc(k.title)}</b><span>${D.esc(k.short)}</span></button>`;
   }
   function renderList() {
      const q = query.trim().toLowerCase();
      $$('[data-cx-tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.cxTab === tab)));
      let html = '';
      if (tab === 'opts') {
         const score = (f) => {
            const l = f.toLowerCase(), uses = OPTS.get(f);
            if (l === q || bare(l) === q) return 0;
            if (l.startsWith(q) || bare(l).startsWith(q)) return 1;
            if (uses.some((u) => u.o.name.toLowerCase().includes(q))) return 2;
            if (uses.some((u) => `${u.o.d} ${u.st.typed}`.toLowerCase().includes(q))) return 3;
            return l.includes(q) ? 4 : 9;
         };
         const hits = q ? SPELL.filter((f) => score(f) < 9).sort((a, b) => score(a) - score(b)) : SPELL;
         // letter groups, each with its own sticky heading (search results are one plain group)
         const groups = [];
         hits.forEach((f) => {
            const L = q ? '' : letterOf(f);
            if (!groups.length || groups[groups.length - 1].L !== L) groups.push({ L, rows: [] });
            groups[groups.length - 1].rows.push(optRow(f));
         });
         html = groups.map((g) => `<div class="cx-grp">${g.L ? `<h3 class="cx-letter">${g.L}</h3>` : ''}${g.rows.join('')}</div>`).join('');
         if (!hits.length) html = `<p class="cx-none">No option matches “${D.esc(query.trim())}”. Try the Arguments tab, or a shorter word.</p>`;
      } else {
         const hits = [...KINDS.values()].filter((k) => !q || `${k.title} ${k.short} ${k.what}`.toLowerCase().includes(q));
         const groups = [];
         hits.forEach((k) => {
            if (!groups.length || groups[groups.length - 1].g !== k.group) groups.push({ g: k.group, rows: [] });
            groups[groups.length - 1].rows.push(argRow(k));
         });
         html = groups.map((g) => `<div class="cx-grp"><h3 class="cx-letter cx-group">${D.esc(g.g)}</h3>${g.rows.join('')}</div>`).join('');
         if (!hits.length) html = `<p class="cx-none">No kind of argument matches “${D.esc(query.trim())}”.</p>`;
      }
      $('#cxList').innerHTML = html;
      $('#cxList').scrollTop = 0;
   }
   function markList() {
      $$('#cxList .cx-row').forEach((r) => {
         const on = cur && r.dataset.entry === cur.entry;
         if (on) r.setAttribute('aria-current', 'true'); else r.removeAttribute('aria-current');
         if (on) r.scrollIntoView({ block: 'nearest' });
      });
   }

   /* ---------------- pages ---------------- */
   const crumbs = (kind, role) => `<div class="cx-crumbs">${hist.length ? '<button type="button" class="btn ghost cx-back" data-cx-back><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><span>Back</span></button>' : ''}
      <button type="button" class="btn ghost cx-tolist" data-cx-list><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h10"/></svg><span>All ${role === 'flag' ? 'options' : 'arguments'}</span></button>
      <span class="cx-kind r-${role}">${kind}</span></div>`;
   const openCard = (st, i) => `<button type="button" class="btn ghost cx-card" data-cx-open="${st.id}"${i != null ? ` data-opt="${i}"` : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="11" height="15" rx="2"/><path d="M9 21h8a2 2 0 0 0 2-2V7"/></svg><span>Open the ${D.esc(st.typed)} card</span></button>`;
   const chip = (entry, label, role) => `<button type="button" class="cx-chip r-${role}" data-entry="${D.esc(entry)}">${label}</button>`;

   // one command's use of an option, in full
   function usePanel(u, f, { here = false } = {}) {
      const { st, o, i } = u;
      const other = o.flag.split(', ').filter((s) => s !== f && /^-/.test(s));
      return `<div class="cx-use-body">
         <p class="cx-sum">${D.esc(o.d)}</p>
         ${o.deep ? `<p class="cx-deep">${D.esc(o.deep)}</p>` : ''}
         ${o.val ? `<p class="cx-takes"><b>Takes a value:</b> ${D.esc(o.val)}. Write it after the option${f.startsWith('--') ? ', with a space or an = sign' : ', with a space (or right after it, for most short options)'}.</p>` : ''}
         ${other.length ? `<p class="cx-also"><b>Also written</b> ${other.map((s) => OPTS.has(s) ? chip('opt:' + s, `<code>${D.esc(s)}</code>`, 'flag') : `<code>${D.esc(s)}</code>`).join(' ')}</p>` : ''}
         <div class="cx-ex" data-ex="${st.id}|${i}"></div>
         ${o.use ? `<p class="cx-use-real"><b>Real use</b> ${D.esc(o.use)}</p>` : ''}
         <p class="cx-actions">${openCard(st, i)}</p>
      </div>`;
   }
   function optPage(f, ctx) {
      const uses = OPTS.get(f) || [];
      const st = ctx.st;
      const hereU = st ? uses.find((u) => u.st === st) : null;
      const others = uses.filter((u) => u !== hereU);
      const cmds = (n) => `${n} command${n === 1 ? '' : 's'}`;
      let lede = uses.length ? `Used by ${cmds(uses.length)} in this guide.` : 'This option isn\'t in the guide yet.';
      if (st) lede += hereU ? ` You clicked it in <b class="r-${st.role}">${D.esc(st.typed)}</b>.` : ` You clicked it in <b class="r-${st.role}">${D.esc(st.typed)}</b>, which doesn't list it.`;
      const differs = others.length && uniq(uses.map((u) => u.o.name.toLowerCase())).length > 1;
      let html = crumbs('Option', 'flag') + `<h2 class="cx-title" id="cxPageTitle" tabindex="-1"><code class="r-flag">${D.esc(f)}</code></h2><p class="cx-lede">${lede}</p>`;
      if (ctx.stack && ctx.stack.length > 1) {
         html += `<div class="cx-stack"><p><b>${D.esc(ctx.stack.join('').replace(/-/g, '').replace(/^/, '-'))}</b> is ${ctx.stack.length} short options stacked together. Each letter is its own option:</p>
            <p>${ctx.stack.map((l) => `<button type="button" class="cx-chip r-flag${l === f ? ' is-on' : ''}" data-entry="opt:${D.esc(l)}" data-stack="1"><code>${D.esc(l)}</code></button>`).join(' ')}</p></div>`;
      }
      if (ctx.value) {
         const k = KINDS.get(ctx.value.kind);
         html += `<div class="cx-value"><p><b>You clicked its value</b> <code class="r-val">${D.esc(ctx.value.text)}</code></p><p>${D.esc(ctx.value.meaning || '')}</p>${k ? `<p>${chip('arg:' + k.id, `What is ${D.esc(k.title.toLowerCase())}?`, 'arg')}</p>` : ''}</div>`;
      }
      if (hereU) html += `<section class="cx-sec cx-here" style="--c:${st.line.nebula}"><h3>In ${D.esc(st.typed)}: ${D.esc(hereU.o.name)}</h3>${usePanel(hereU, f, { here: true })}</section>`;
      if (!uses.length) {
         html += `<section class="cx-sec"><h3>What options are</h3><p>Options start with - (short, one letter) or -- (long, a whole word) and change how a command behaves. Short ones can be stacked: -la is -l and -a. Many take a value right after them. Run the command with --help, or man and the command's name, to see every option it has.</p></section>`;
      } else if (others.length) {
         const head = hereU ? `Same option in ${cmds(others.length)} more` : `In ${cmds(others.length)}`;
         html += `<section class="cx-sec"><h3>${head}</h3>${differs ? `<p class="cx-note">Careful: ${D.esc(f)} doesn't mean the same thing everywhere. Each command decides what its options do.</p>` : ''}
            <div class="cx-uses">${others.map((u, n) => `<details class="cx-use" style="--c:${u.st.line.nebula}"${!hereU && n === 0 ? ' open' : ''}>
               <summary><code class="r-${u.st.role}">${D.esc(u.st.typed)}</code><b>${D.esc(u.o.name)}</b><span>${D.esc(u.o.d)}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></summary>
               ${usePanel(u, f)}</details>`).join('')}</div></section>`;
      }
      return html;
   }
   function argPage(k, ctx) {
      let html = crumbs('Argument', 'arg');
      html += ctx.tok
         ? `<h2 class="cx-title" id="cxPageTitle" tabindex="-1"><code class="r-arg">${D.esc(ctx.tok)}</code></h2><p class="cx-lede">${D.esc(k.title)}</p>`
         : `<h2 class="cx-title cx-title-arg" id="cxPageTitle" tabindex="-1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${k.icon}"/></svg>${D.esc(k.title)}</h2><p class="cx-lede">${D.esc(k.short)}.</p>`;
      if (ctx.meaning) html += `<div class="cx-value cx-here-arg"><p><b>Here</b>${ctx.st ? ` in <b class="r-${ctx.st.role}">${D.esc(ctx.st.typed)}</b>` : ''}</p><p>${D.esc(ctx.meaning)}</p>${ctx.st ? `<p>${openCard(ctx.st)}</p>` : ''}</div>`;
      html += `<section class="cx-sec"><h3>What it is</h3><p>${D.esc(k.what)}</p></section>`;
      if (k.rules && k.rules.length) html += `<section class="cx-sec"><h3>How to write it</h3><ul class="cx-list-rules">${k.rules.map((r) => `<li>${D.esc(r)}</li>`).join('')}</ul></section>`;
      if (k.examples && k.examples.length) html += `<section class="cx-sec"><h3>Examples</h3><div class="cx-exs">${k.examples.map((e, n) => `<figure class="cx-exfig"><div class="cx-ex" data-line="${n}"></div><figcaption>${D.esc(e[1])}</figcaption></figure>`).join('')}</div></section>`;
      if (k.watch && k.watch.length) html += `<section class="cx-sec cx-watch"><h3>Watch out</h3><ul class="cx-list-rules">${k.watch.map((r) => `<li>${D.esc(r)}</li>`).join('')}</ul></section>`;
      if (k.related && k.related.length) html += `<section class="cx-sec"><h3>Related</h3><p class="cx-chips">${k.related.filter((id) => KINDS.has(id)).map((id) => chip('arg:' + id, D.esc(KINDS.get(id).title), 'arg')).join(' ')}</p></section>`;
      return html;
   }
   function startPage() {
      const shared = SPELL.filter((f) => OPTS.get(f).length > 1).sort((a, b) => OPTS.get(b).length - OPTS.get(a).length).slice(0, 14);
      const picks = ['path', 'glob', 'quoted', 'variable', 'branch', 'remote', 'revision', 'url'].filter((id) => KINDS.has(id));
      return `<h2 class="cx-title cx-title-start" id="cxPageTitle" tabindex="-1">Options and arguments</h2>
         <p class="cx-lede">Click any green option, teal value or violet argument in a command line and it opens here. Or pick one from the list.</p>
         <section class="cx-sec"><h3>Options many commands share</h3><p class="cx-note">The same letters turn up everywhere, but they don't always mean the same thing. Open one to compare.</p>
            <p class="cx-chips">${shared.map((f) => chip('opt:' + f, `<code>${D.esc(f)}</code><em>${OPTS.get(f).length}</em>`, 'flag')).join(' ')}</p></section>
         <section class="cx-sec"><h3>Kinds of argument</h3><p class="cx-note">Arguments are what a command works on: files, branches, addresses, text.</p>
            <div class="cx-picks">${picks.map((id) => { const k = KINDS.get(id); return `<button type="button" class="cx-pick" data-entry="arg:${id}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${k.icon}"/></svg><b>${D.esc(k.title)}</b><span>${D.esc(k.short)}</span></button>`; }).join('')}</div></section>`;
   }
   // decoded examples go in after the HTML, as live colour-coded lines
   function fillExamples(page, entry) {
      $$('.cx-ex[data-ex]', page).forEach((box) => {
         const [id, i] = box.dataset.ex.split('|');
         const st = D.byRef(id);
         const o = st && st.options[+i];
         if (o) box.appendChild(D.optionExample(st, o, { key: false }));
      });
      if (entry.startsWith('arg:')) {
         const k = KINDS.get(entry.slice(4));
         $$('.cx-ex[data-line]', page).forEach((box) => box.appendChild(D.anat(k.examples[+box.dataset.line][0], { key: false, prompt: true })));
      }
   }

   function show(entry, ctx = {}, { push = true } = {}) {
      if (push && cur) hist.push(cur);
      cur = { entry, ctx };
      const page = $('#cxPage');
      if (!entry) page.innerHTML = startPage();
      else if (entry.startsWith('opt:')) page.innerHTML = optPage(entry.slice(4), ctx);
      else page.innerHTML = argPage(KINDS.get(entry.slice(4)) || KINDS.get('name'), ctx);
      if (entry) fillExamples(page, entry);
      page.scrollTop = 0;
      page.classList.remove('is-in'); void page.offsetWidth; page.classList.add('is-in');
      dlg().classList.toggle('is-detail', !!entry);
      const want = entry && entry.startsWith('arg:') ? 'args' : entry ? 'opts' : tab;
      if (want !== tab) { tab = want; query = ''; $('#cxFind').value = ''; renderList(); }
      markList();
   }

   function open(entry = null, ctx = {}, from = null) {
      build();
      const d = dlg();
      hist = [];
      cur = null;
      query = '';
      $('#cxFind').value = '';
      tab = entry && entry.startsWith('arg:') ? 'args' : 'opts';
      if (!d.open) d.showModal();
      renderList();   // after showModal: a closed dialog can't be scrolled back to the top
      show(entry, ctx, { push: false });
      // on touch screens, don't pop the keyboard up just for opening the guide
      const touch = matchMedia('(pointer: coarse)').matches;
      requestAnimationFrame(() => {
         const t = entry ? $('#cxPageTitle') : touch ? $('#cxTitle') : $('#cxFind');
         if (t) t.focus({ preventScroll: true });
      });
      if (from) {
         const r = from.getBoundingClientRect();
         D.FX.cast(r.left + r.width / 2, r.top + r.height / 2, 'arcane', entry && entry.startsWith('arg:') ? '#A78BFA' : '#2FD27A', 0.9);
      }
   }

   // which command a token belongs to: the nearest command word before it
   function ownerOf(toks, i) {
      for (let j = i - 1; j >= 0; j--) {
         const t = toks[j];
         if (t.role === 'op') break;
         if (t.ref && D.byRef(t.ref)) return D.byRef(t.ref);   // for Git, the subcommand (push) comes before "git" when walking back
         if (t.role === 'prog' && D.byRef('sh-' + t.text)) return D.byRef('sh-' + t.text);
      }
      return null;
   }
   const spellOf = (t, last) => t.letters ? (last ? t.letters[t.letters.length - 1] : t.letters[0]) : t.text.split('=')[0];
   function openToken(wrap, i, el) {
      const toks = wrap && wrap._tokens;
      const t = toks && toks[i];
      if (!t) return false;
      const st = ownerOf(toks, i);
      const inside = dlg().open;
      const go = (entry, ctx) => (inside ? show(entry, ctx) : open(entry, ctx, el));
      if (t.role === 'flag') {
         go('opt:' + spellOf(t), { st, stack: t.letters && t.letters.length > 1 ? t.letters : null });
         return true;
      }
      if (t.role === 'val') {
         let flag = null;
         for (let j = i - 1; j >= 0; j--) { if (toks[j].role === 'sp') continue; if (toks[j].role === 'flag') flag = toks[j]; break; }
         const kind = D.A.argKind(t.text.replace(/^=/, ''), null, st && st.galaxy === 'git');
         if (flag) go('opt:' + spellOf(flag, true), { st, value: { text: t.text, meaning: t.meaning, kind } });
         else go('arg:' + kind, { tok: t.text, meaning: t.meaning, st });
         return true;
      }
      if (t.role === 'arg') {
         go('arg:' + (t.kind && KINDS.has(t.kind) ? t.kind : 'name'), { tok: t.text, meaning: t.meaning, st });
         return true;
      }
      return false;
   }

   function init(deps) {
      D = deps;
      const d = dlg();
      d.addEventListener('click', (e) => {
         if (e.target === d) { d.close(); return; }                          // a click on the backdrop
         const row = e.target.closest('[data-entry]');
         if (row) {
            const entry = row.dataset.entry;
            // a stacked letter keeps the same command and the same stack
            const ctx = row.dataset.stack && cur ? { st: cur.ctx.st, stack: cur.ctx.stack } : (cur && cur.ctx.st && entry.startsWith('opt:') && OPTS.has(entry.slice(4)) && OPTS.get(entry.slice(4)).some((u) => u.st === cur.ctx.st) ? { st: cur.ctx.st } : {});
            show(entry, ctx);
            if (row.closest('#cxList') && window.innerWidth > 700) row.focus({ preventScroll: true });
            else requestAnimationFrame(() => { const t = $('#cxPageTitle'); if (t) t.focus({ preventScroll: true }); });
            return;
         }
         if (e.target.closest('[data-cx-back]')) { const prev = hist.pop(); if (prev) show(prev.entry, prev.ctx, { push: false }); return; }
         if (e.target.closest('[data-cx-list]')) {
            d.classList.remove('is-detail');
            // the list was hidden while the page showed, so bring the current row into view now
            const r = $('#cxList [aria-current="true"]');
            if (r) { r.scrollIntoView({ block: 'center' }); r.focus({ preventScroll: true }); }
            return;
         }
         const card = e.target.closest('[data-cx-open]');
         if (card) { d.close(); D.openStop(card.dataset.cxOpen, { opt: card.dataset.opt != null ? +card.dataset.opt : null }); return; }
         const tb = e.target.closest('[data-cx-tab]');
         if (tb && tb.dataset.cxTab !== tab) { tab = tb.dataset.cxTab; query = ''; $('#cxFind').value = ''; renderList(); d.classList.remove('is-detail'); }
         if (e.target.closest('#cxClose')) d.close();
      });
      let t = 0;
      $('#cxFind').addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { query = $('#cxFind').value; renderList(); d.classList.remove('is-detail'); }, 120); });
      $('#cxFind').addEventListener('keydown', (e) => {
         if (e.key === 'Enter') { const r = $('#cxList .cx-row'); if (r) r.click(); }
         if (e.key === 'ArrowDown') { e.preventDefault(); const r = $('#cxList .cx-row'); if (r) r.focus(); }
      });
      // arrow keys move through the list
      $('#cxList').addEventListener('keydown', (e) => {
         if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
         const rows = $$('#cxList .cx-row'), at = rows.indexOf(document.activeElement);
         if (at < 0) return;
         e.preventDefault();
         const next = rows[Math.max(0, Math.min(rows.length - 1, at + (e.key === 'ArrowDown' ? 1 : -1)))];
         next.focus();
      });
      d.addEventListener('close', () => { D.A.hideTip(); hist = []; });
   }

   return { init, open, openToken, show };
})();
