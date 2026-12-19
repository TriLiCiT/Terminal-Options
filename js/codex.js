/*
 * Terminal / GIT Journey: the big guide (Commands, Options and Arguments)
 * ----------------------------------------------------------------------
 * One large window with three tabs.
 *   - Commands: every command, by family. Each page has what it does, a real-life use, a decoded
 *     example, every option (each opens on the Options tab), a pro tip and the rest of its family.
 *   - Options: every option spelling. A page shows what it does in the command you clicked it in,
 *     then every other command that uses the same spelling (-r is "reverse" in one, "recursive" in another).
 *   - Arguments: what kind of thing goes there (a path, a branch, a wildcard…), in depth.
 * Clicking an option, value or argument in any command line opens it here. Inside the guide,
 * clicking a command opens its page here too; outside it, commands open their cards.
 *
 *   Codex.init(deps)                    once, from app.js
 *   Codex.open(entry, ctx, fromEl)      entry is 'cmd:sh-ls', 'opt:-r', 'arg:path', or null for a start page (ctx.tab picks which)
 *   Codex.openToken(wrap, i, el)        a clicked token in a rendered command line
 */
window.Codex = (() => {
   'use strict';

   let D = null;                        // what app.js lends us (see init in app.js)
   const OPTS = new Map();             // '-r' -> [{ st, o, i }]
   let SPELL = [];
   const KINDS = new Map();
   let FAMS = [];                       // [{ key, line, galaxy, stops }]
   let built = false;
   let tab = 'opts', deck = 'all', query = '', cur = null, hist = [];
   const $ = (s, r = document) => r.querySelector(s);
   const $$ = (s, r = document) => [...r.querySelectorAll(s)];
   const dlg = () => document.getElementById('codex');
   const TITLE = { cmds: 'Commands', opts: 'Options & arguments', args: 'Options & arguments' };
   const FIND = { cmds: 'Find a command, like tar or rebase', opts: 'Find an option, like -r or --force', args: 'Find a kind, like path or branch' };
   const DECK = { sh: 'Terminal', git: 'Git' };

   const bare = (f) => f.replace(/^-+/, '');
   const letterOf = (f) => { const c = bare(f).charAt(0).toUpperCase(); return /[A-Z]/.test(c) ? c : '#'; };
   const tabOf = (entry) => entry.startsWith('cmd:') ? 'cmds' : entry.startsWith('arg:') ? 'args' : 'opts';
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
      const fam = new Map();
      D.STOPS.forEach((st) => {
         st.options.forEach((o, i) => {
            o.flag.split(', ').forEach((f) => {
               if (!/^-/.test(f) || f === '-' || f === '--') return;
               if (!OPTS.has(f)) OPTS.set(f, []);
               OPTS.get(f).push({ st, o, i });
            });
         });
         const key = st.galaxy + ':' + st.lineId;
         if (!fam.has(key)) { const f = { key, line: st.line, galaxy: st.galaxy, stops: [] }; fam.set(key, f); FAMS.push(f); }
         fam.get(key).stops.push(st);
      });
      SPELL = [...OPTS.keys()].sort(cmpFlag);
      (window.ARG_GUIDE || []).forEach((k) => KINDS.set(k.id, k));
      $('#cxCountC').textContent = D.STOPS.length;
      $('#cxCountO').textContent = SPELL.length;
      $('#cxCountA').textContent = KINDS.size;
   }
   const famOf = (st) => FAMS.find((f) => f.stops.includes(st));
   // the spelling an option is filed under in the Options tab
   const spellingOf = (o) => o.flag.split(', ').find((f) => OPTS.has(f)) || null;

   /* ---------------- the index ---------------- */
   const uniq = (a) => [...new Set(a)];
   const isOn = (entry) => cur && cur.entry === entry ? ' aria-current="true"' : '';
   function optRow(f) {
      const uses = OPTS.get(f);
      const names = uniq(uses.map((u) => u.o.name));
      return `<button type="button" class="cx-row" data-entry="opt:${D.esc(f)}" style="--c:var(--flag)"${isOn('opt:' + f)}>
         <code>${D.esc(f)}</code><span>${D.esc(names.slice(0, 3).join(', '))}${names.length > 3 ? '…' : ''}</span><em>${uses.length}</em></button>`;
   }
   function argRow(k) {
      return `<button type="button" class="cx-row cx-arg" data-entry="arg:${k.id}" style="--c:var(--arg)"${isOn('arg:' + k.id)}>
         <svg viewBox="0 0 24 24" aria-hidden="true"><path d="${k.icon}"/></svg><b>${D.esc(k.title)}</b><span>${D.esc(k.short)}</span></button>`;
   }
   function cmdRow(st) {
      return `<button type="button" class="cx-row cx-cmd" data-entry="cmd:${st.id}" style="--c:${st.line.nebula}"${isOn('cmd:' + st.id)}>
         <i class="gem gem-${st.level}" aria-hidden="true"></i><code>${D.nameHTML(st)}</code><span>${D.esc(st.desc)}</span><em>${st.options.length}</em></button>`;
   }
   const groupsHTML = (groups) => groups.map((g) => `<div class="cx-grp">${g.head || ''}${g.rows.join('')}</div>`).join('');
   function renderList() {
      const q = query.trim().toLowerCase();
      $$('[data-cx-tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.cxTab === tab)));
      $('#cxTitle').textContent = TITLE[tab];
      $('#cxFind').placeholder = FIND[tab];
      $('#cxFind').setAttribute('aria-label', FIND[tab].replace(/, like.*/, ''));
      dlg().dataset.tab = tab;
      let html = '';
      if (tab === 'cmds') {
         const pool = D.STOPS.filter((st) => deck === 'all' || st.galaxy === deck);
         const count = (g) => D.STOPS.filter((st) => g === 'all' || st.galaxy === g).length;
         html = `<div class="cx-decks" role="group" aria-label="Which deck">${['all', 'sh', 'git'].map((g) => `<button type="button" class="cx-deck" data-cx-deck="${g}" aria-pressed="${deck === g}">${g === 'all' ? 'Both decks' : DECK[g]} <em>${count(g)}</em></button>`).join('')}</div>`;
         if (q) {
            const score = (st) => {
               const t = st.typed.toLowerCase(), n = st.name.toLowerCase();
               if (t === q || n === q) return 0;
               if (n.startsWith(q) || t.startsWith(q)) return 1;
               if (t.includes(q)) return 2;
               if (st.desc.toLowerCase().includes(q)) return 3;
               if (`${st.about || ''} ${st.story || ''}`.toLowerCase().includes(q)) return 4;
               if (st.options.some((o) => `${o.flag} ${o.name}`.toLowerCase().includes(q))) return 5;
               return 9;
            };
            const hits = pool.filter((st) => score(st) < 9).sort((a, b) => score(a) - score(b));
            html += hits.length ? groupsHTML([{ rows: hits.map(cmdRow) }]) : `<p class="cx-none">No command matches “${D.esc(query.trim())}”. Try another word, or the other deck.</p>`;
         } else {
            html += groupsHTML(FAMS.filter((f) => deck === 'all' || f.galaxy === deck).map((f) => ({
               head: `<h3 class="cx-letter cx-fam" data-fam="${f.key}" style="--c:${f.line.nebula}"><i aria-hidden="true"></i>${D.esc(f.line.name)}<small>${DECK[f.galaxy]}</small></h3>`,
               rows: f.stops.map(cmdRow),
            })));
         }
      } else if (tab === 'opts') {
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
            if (!groups.length || groups[groups.length - 1].L !== L) groups.push({ L, head: L ? `<h3 class="cx-letter">${L}</h3>` : '', rows: [] });
            groups[groups.length - 1].rows.push(optRow(f));
         });
         html = hits.length ? groupsHTML(groups) : `<p class="cx-none">No option matches “${D.esc(query.trim())}”. Try the Commands or Arguments tab, or a shorter word.</p>`;
      } else {
         const hits = [...KINDS.values()].filter((k) => !q || `${k.title} ${k.short} ${k.what}`.toLowerCase().includes(q));
         const groups = [];
         hits.forEach((k) => {
            if (!groups.length || groups[groups.length - 1].g !== k.group) groups.push({ g: k.group, head: `<h3 class="cx-letter cx-group">${D.esc(k.group)}</h3>`, rows: [] });
            groups[groups.length - 1].rows.push(argRow(k));
         });
         html = hits.length ? groupsHTML(groups) : `<p class="cx-none">No kind of argument matches “${D.esc(query.trim())}”.</p>`;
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
   const LIST_WORD = { prog: 'commands', flag: 'options', arg: 'arguments' };
   const crumbs = (kind, role) => `<div class="cx-crumbs">${hist.length ? '<button type="button" class="btn ghost cx-back" data-cx-back><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><span>Back</span></button>' : ''}
      <button type="button" class="btn ghost cx-tolist" data-cx-list><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h10"/></svg><span>All ${LIST_WORD[role]}</span></button>
      <span class="cx-kind r-${role}">${kind}</span></div>`;
   const CARD_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="11" height="15" rx="2"/><path d="M9 21h8a2 2 0 0 0 2-2V7"/></svg>';
   const BOOK_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2Z"/><path d="M4 19V5M8 7h7"/></svg>';
   const openCard = (st, i) => `<button type="button" class="btn ghost cx-card" data-cx-open="${st.id}"${i != null ? ` data-opt="${i}"` : ''}>${CARD_ICON}<span>Open the ${D.esc(st.typed)} card</span></button>`;
   const cmdLink = (st) => `<button type="button" class="btn ghost cx-cmdbtn" data-entry="cmd:${st.id}" style="--pc:var(--prog)">${BOOK_ICON}<span>All about ${D.esc(st.typed)}</span></button>`;
   const chip = (entry, label, role) => `<button type="button" class="cx-chip r-${role}" data-entry="${D.esc(entry)}">${label}</button>`;
   const cmdChip = (st) => `<button type="button" class="cx-chip cx-cmdchip" data-entry="cmd:${st.id}" style="--rc:${st.line.nebula}"><i class="gem gem-${st.level}" aria-hidden="true"></i><code>${D.nameHTML(st)}</code></button>`;

   // one command's use of an option, in full
   function usePanel(u, f) {
      const { st, o, i } = u;
      const other = o.flag.split(', ').filter((s) => s !== f && /^-/.test(s));
      return `<div class="cx-use-body">
         <p class="cx-sum">${D.esc(o.d)}</p>
         ${o.deep ? `<p class="cx-deep">${D.esc(o.deep)}</p>` : ''}
         ${o.val ? `<p class="cx-takes"><b>Takes a value:</b> ${D.esc(o.val)}. Write it after the option${f.startsWith('--') ? ', with a space or an = sign' : ', with a space (or right after it, for most short options)'}.</p>` : ''}
         ${other.length ? `<p class="cx-also"><b>Also written</b> ${other.map((s) => OPTS.has(s) ? chip('opt:' + s, `<code>${D.esc(s)}</code>`, 'flag') : `<code>${D.esc(s)}</code>`).join(' ')}</p>` : ''}
         <div class="cx-ex" data-ex="${st.id}|${i}"></div>
         ${o.use ? `<p class="cx-use-real"><b>Real use</b> ${D.esc(o.use)}</p>` : ''}
         <p class="cx-actions">${cmdLink(st)}${openCard(st, i)}</p>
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
      if (hereU) html += `<section class="cx-sec cx-here" style="--c:${st.line.nebula}"><h3>In ${D.esc(st.typed)}: ${D.esc(hereU.o.name)}</h3>${usePanel(hereU, f)}</section>`;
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
      if (ctx.meaning) html += `<div class="cx-value cx-here-arg"><p><b>Here</b>${ctx.st ? ` in <b class="r-${ctx.st.role}">${D.esc(ctx.st.typed)}</b>` : ''}</p><p>${D.esc(ctx.meaning)}</p>${ctx.st ? `<p class="cx-actions">${cmdLink(ctx.st)}${openCard(ctx.st)}</p>` : ''}</div>`;
      html += `<section class="cx-sec"><h3>What it is</h3><p>${D.esc(k.what)}</p></section>`;
      if (k.rules && k.rules.length) html += `<section class="cx-sec"><h3>How to write it</h3><ul class="cx-list-rules">${k.rules.map((r) => `<li>${D.esc(r)}</li>`).join('')}</ul></section>`;
      if (k.examples && k.examples.length) html += `<section class="cx-sec"><h3>Examples</h3><div class="cx-exs">${k.examples.map((e, n) => `<figure class="cx-exfig"><div class="cx-ex" data-line="${n}"></div><figcaption>${D.esc(e[1])}</figcaption></figure>`).join('')}</div></section>`;
      if (k.watch && k.watch.length) html += `<section class="cx-sec cx-watch"><h3>Watch out</h3><ul class="cx-list-rules">${k.watch.map((r) => `<li>${D.esc(r)}</li>`).join('')}</ul></section>`;
      if (k.related && k.related.length) html += `<section class="cx-sec"><h3>Related</h3><p class="cx-chips">${k.related.filter((id) => KINDS.has(id)).map((id) => chip('arg:' + id, D.esc(KINDS.get(id).title), 'arg')).join(' ')}</p></section>`;
      return html;
   }
   // one option in a command's page: opens on the Options tab (or on the card, for operators)
   function optItem(st, o, i) {
      const sp = spellingOf(o);
      const more = sp ? OPTS.get(sp).length - 1 : 0;
      const inner = `<span class="cx-oflags">${o.flag.split(', ').map((f) => `<code class="r-${o.role}">${D.esc(f)}</code>`).join('')}</span>
         <b>${D.esc(o.name)}</b><span class="cx-od">${D.esc(o.d)}</span>
         <small>${o.val ? `<i class="r-val">Takes ${D.esc(o.val)}</i>` : ''}${more ? `<i>Also in ${more} more command${more === 1 ? '' : 's'}</i>` : ''}${sp ? '' : '<i>Opens on its card</i>'}</small>`;
      const color = (D.FX.ROLE && D.FX.ROLE[o.role]) || 'var(--flag)';
      return sp
         ? `<button type="button" class="cx-orow" data-entry="opt:${D.esc(sp)}" data-st="${st.id}" style="--c:${color}">${inner}</button>`
         : `<button type="button" class="cx-orow" data-cx-open="${st.id}" data-opt="${i}" style="--c:${color}">${inner}</button>`;
   }
   function cmdPage(st) {
      const fam = famOf(st);
      const n = fam.stops.length, at = fam.stops.indexOf(st);
      const prev = fam.stops[(at - 1 + n) % n], next = fam.stops[(at + 1) % n];
      const on = D.learned.has(st.id);
      const el = D.C.ELEMENTS[D.C.element(st)];
      const about = st.about || `${st.desc}. It lives in the ${st.line.name} family.`;
      let html = crumbs('Command', 'prog');
      html += `<header class="cx-cmdhead" style="--c:${st.line.nebula}">
         <p class="cx-badges"><span class="const-chip" style="--c:${st.line.nebula}">${D.esc(st.line.code)} ${D.esc(st.line.short || st.line.name)}</span><span class="lvl lv-${st.level}"><i class="gem gem-${st.level}"></i>${D.LEVEL[st.level]}</span><span class="cx-el">${el ? D.esc(el.label) + ' spell in the ' : 'In the '}${DECK[st.galaxy]} deck</span></p>
         <h2 class="cx-title cx-title-cmd" id="cxPageTitle" tabindex="-1"><code>${D.nameHTML(st)}</code></h2>
         <p class="cx-lede">${D.esc(st.desc)}</p>
         <p class="cx-actions">${openCard(st)}<button type="button" class="btn ghost${on ? ' is-on' : ''}" data-learn="${st.id}" aria-pressed="${on}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9h9l2 3-2 3H5l-1.5-3Z"/><path d="M12 15v6M4 21h12"/></svg><span>${on ? 'Forged' : 'Mark as forged'}</span></button>
            ${n > 1 ? `<span class="cx-nav"><button type="button" class="icon-btn" data-entry="cmd:${prev.id}" aria-label="Previous in ${D.esc(fam.line.name)}: ${D.esc(prev.typed)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><button type="button" class="icon-btn" data-entry="cmd:${next.id}" aria-label="Next in ${D.esc(fam.line.name)}: ${D.esc(next.typed)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></span>` : ''}</p>
      </header>`;
      html += `<section class="cx-sec"><h3>What it does</h3><p>${D.esc(about)}</p>
         ${st.args ? `<p class="cx-args"><b class="r-arg">Arguments</b> ${D.esc(st.args)}</p>` : ''}
         ${st.actions ? `<div class="cx-actlist"><h4>Its own actions</h4><ul>${Object.entries(st.actions).map(([a, d]) => `<li><code class="r-sub">${D.esc(a)}</code> ${D.esc(d)}</li>`).join('')}</ul></div>` : ''}</section>`;
      if (st.story) html += `<section class="cx-sec cx-story"><h3>Real-life use</h3><p>${D.esc(st.story)}</p></section>`;
      if (st.example && st.example.length) html += `<section class="cx-sec"><h3>Decoded example</h3><p class="cx-note">Point at a part to see what it does. Click an option or an argument for its own page, or a command to read about it.</p><div class="cx-term" data-term="${st.id}"></div></section>`;
      if (st.options.length) {
         html += `<section class="cx-sec cx-opts"><div class="cx-opthead"><h3>Its options <em>${st.options.length}</em></h3>${st.options.length > 8 ? '<input type="search" class="cx-optfind" placeholder="Filter its options" aria-label="Filter this command\'s options" spellcheck="false" autocomplete="off">' : ''}</div>
            <p class="cx-note">Each one opens on the Options tab: what it does here, and in every other command that uses the same letters.</p>
            <div class="cx-olist">${st.options.map((o, i) => optItem(st, o, i)).join('')}</div><p class="cx-none" hidden>No option matches.</p></section>`;
      }
      if (st.tip) html += `<section class="cx-sec cx-tipbox"><h3>Pro tip</h3><p>${D.esc(st.tip)}</p></section>`;
      if (n > 1) html += `<section class="cx-sec"><h3>More in ${D.esc(fam.line.name)}</h3><p class="cx-chips">${fam.stops.filter((s) => s !== st).map(cmdChip).join(' ')}</p></section>`;
      if (st.docs) html += `<p class="cx-docs"><a href="${D.esc(st.docs[0])}" target="_blank" rel="noopener">${D.esc(st.docs[1])}</a></p>`;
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
   function cmdStart() {
      const first = (g, n) => D.STOPS.filter((s) => s.galaxy === g && s.level === 'everyday').slice(0, n);
      return `<h2 class="cx-title cx-title-start" id="cxPageTitle" tabindex="-1">Commands</h2>
         <p class="cx-lede">All ${D.STOPS.length} commands: what each one does, a real-life use, a decoded example, every option and a pro tip. Pick one from the list, or start here.</p>
         <section class="cx-sec"><h3>Learn these first</h3><p class="cx-note">The common (copper) cards: the ones you'll type most days.</p>
            <h4 class="cx-sub">Terminal</h4><p class="cx-chips">${first('sh', 16).map(cmdChip).join(' ')}</p>
            <h4 class="cx-sub">Git</h4><p class="cx-chips">${first('git', 12).map(cmdChip).join(' ')}</p></section>
         <section class="cx-sec"><h3>Families</h3><p class="cx-note">Each family is a pack of cards. Pick one to jump to it in the list.</p>
            <div class="cx-fams">${FAMS.map((f) => `<button type="button" class="cx-pick cx-fampick" data-cx-fam="${f.key}" style="--c:${f.line.nebula}"><span class="cx-famcode">${D.esc(f.line.code)}</span><b>${D.esc(f.line.name)}</b><span>${DECK[f.galaxy]}, ${f.stops.length} card${f.stops.length === 1 ? '' : 's'}</span></button>`).join('')}</div></section>
         <p class="cx-actions cx-surprise"><button type="button" class="btn" data-cx-random>${CARD_ICON}<span>Surprise me</span></button></p>`;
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
         const k = KINDS.get(entry.slice(4)) || KINDS.get('name');
         $$('.cx-ex[data-line]', page).forEach((box) => box.appendChild(D.anat(k.examples[+box.dataset.line][0], { key: false, prompt: true })));
      }
      $$('.cx-term[data-term]', page).forEach((box) => {
         const st = D.byRef(box.dataset.term);
         if (st) box.appendChild(D.exampleBlock(st.example, { key: true }));
      });
   }

   function show(entry, ctx = {}, { push = true, tab: wantTab = null } = {}) {
      if (push && cur && !(entry && cur.entry === entry && !Object.keys(ctx).length)) hist.push(cur);   // reopening the same page adds no Back step
      const want = entry ? tabOf(entry) : (wantTab || tab);
      cur = { entry, ctx, tab: want };
      if (want !== tab) { tab = want; query = ''; $('#cxFind').value = ''; renderList(); }
      const page = $('#cxPage');
      if (!entry) page.innerHTML = tab === 'cmds' ? cmdStart() : startPage();
      else if (entry.startsWith('cmd:')) page.innerHTML = cmdPage(D.byRef(entry.slice(4)) || D.STOPS[0]);
      else if (entry.startsWith('opt:')) page.innerHTML = optPage(entry.slice(4), ctx);
      else page.innerHTML = argPage(KINDS.get(entry.slice(4)) || KINDS.get('name'), ctx);
      if (entry) fillExamples(page, entry);
      page.scrollTop = 0;
      page.classList.remove('is-in'); void page.offsetWidth; page.classList.add('is-in');
      dlg().classList.toggle('is-detail', !!entry);
      markList();
   }
   // move inside an open guide, putting focus on the new page
   function go(entry, ctx = {}) {
      show(entry, ctx);
      requestAnimationFrame(() => { const t = $('#cxPageTitle'); if (t) t.focus({ preventScroll: true }); });
   }

   function open(entry = null, ctx = {}, from = null) {
      build();
      const d = dlg();
      hist = [];
      cur = null;
      query = '';
      $('#cxFind').value = '';
      tab = entry ? tabOf(entry) : (ctx.tab || 'opts');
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
         const color = tab === 'cmds' ? '#FF7A1A' : tab === 'args' ? '#A78BFA' : '#2FD27A';
         D.FX.cast(r.left + r.width / 2, r.top + r.height / 2, tab === 'cmds' ? 'fire' : 'arcane', color, 0.9);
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
      const to = (entry, ctx) => (inside ? go(entry, ctx) : open(entry, ctx, el));
      if (t.role === 'flag') {
         to('opt:' + spellOf(t), { st, stack: t.letters && t.letters.length > 1 ? t.letters : null });
         return true;
      }
      if (t.role === 'val') {
         let flag = null;
         for (let j = i - 1; j >= 0; j--) { if (toks[j].role === 'sp') continue; if (toks[j].role === 'flag') flag = toks[j]; break; }
         const kind = D.A.argKind(t.text.replace(/^=/, ''), null, st && st.galaxy === 'git');
         if (flag) to('opt:' + spellOf(flag, true), { st, value: { text: t.text, meaning: t.meaning, kind } });
         else to('arg:' + kind, { tok: t.text, meaning: t.meaning, st });
         return true;
      }
      if (t.role === 'arg') {
         to('arg:' + (t.kind && KINDS.has(t.kind) ? t.kind : 'name'), { tok: t.text, meaning: t.meaning, st });
         return true;
      }
      // commands and operators: inside the guide they open their page here; outside, app.js opens their card
      if (inside) {
         const hit = D.tokenTarget(wrap, i);
         if (hit && hit.st) { go('cmd:' + hit.st.id); return true; }
      }
      return false;
   }

   function init(deps) {
      D = deps;
      const d = dlg();
      d.addEventListener('click', (e) => {
         if (e.target === d) { d.close(); return; }                          // a click on the backdrop
         // a colour key's "Open the … page" stays inside the guide
         const ko = e.target.closest('.key-open');
         if (ko) {
            const st = D.byRef(ko.dataset.open);
            if (!st) return;
            const o = ko.dataset.opt != null ? st.options[+ko.dataset.opt] : null;
            const sp = o && spellingOf(o);
            go(sp ? 'opt:' + sp : 'cmd:' + st.id, sp ? { st } : {});
            return;
         }
         const learn = e.target.closest('[data-learn]');
         if (learn) { D.toggleLearned(learn.dataset.learn, learn); return; }
         const row = e.target.closest('[data-entry]');
         if (row) {
            const entry = row.dataset.entry;
            let ctx = {};
            if (row.dataset.st) ctx = { st: D.byRef(row.dataset.st) };                                   // an option on a command's page
            else if (row.dataset.stack && cur) ctx = { st: cur.ctx.st, stack: cur.ctx.stack };            // a stacked letter keeps the command and the stack
            else if (cur && cur.ctx.st && entry.startsWith('opt:') && OPTS.has(entry.slice(4)) && OPTS.get(entry.slice(4)).some((u) => u.st === cur.ctx.st)) ctx = { st: cur.ctx.st };
            show(entry, ctx);
            if (row.closest('#cxList') && window.innerWidth > 700) row.focus({ preventScroll: true });
            else requestAnimationFrame(() => { const t = $('#cxPageTitle'); if (t) t.focus({ preventScroll: true }); });
            return;
         }
         if (e.target.closest('[data-cx-back]')) { const prev = hist.pop(); if (prev) show(prev.entry, prev.ctx, { push: false, tab: prev.tab }); return; }
         if (e.target.closest('[data-cx-list]')) {
            d.classList.remove('is-detail');
            // the list was hidden while the page showed, so bring the current row into view now
            const r = $('#cxList [aria-current="true"]');
            if (r) { r.scrollIntoView({ block: 'center' }); r.focus({ preventScroll: true }); }
            return;
         }
         const card = e.target.closest('[data-cx-open]');
         if (card) { d.close(); D.openStop(card.dataset.cxOpen, { opt: card.dataset.opt != null ? +card.dataset.opt : null }); return; }
         const dk = e.target.closest('[data-cx-deck]');
         if (dk) { deck = dk.dataset.cxDeck; renderList(); markList(); const b = $(`#cxList [data-cx-deck="${deck}"]`); if (b) b.focus({ preventScroll: true }); return; }
         const fam = e.target.closest('[data-cx-fam]');
         if (fam) {
            if (deck !== 'all' && !fam.dataset.cxFam.startsWith(deck + ':')) { deck = 'all'; renderList(); }
            const h = $(`#cxList [data-fam="${fam.dataset.cxFam}"]`);
            if (h) {
               const list = $('#cxList');
               list.scrollTo({ top: h.parentElement.offsetTop - list.offsetTop, behavior: D.reduce() ? 'auto' : 'smooth' });
               h.classList.remove('is-flash'); void h.offsetWidth; h.classList.add('is-flash');
               const r0 = h.parentElement.querySelector('.cx-row'); if (r0) setTimeout(() => r0.focus({ preventScroll: true }), D.reduce() ? 0 : 450);
            }
            return;
         }
         if (e.target.closest('[data-cx-random]')) { go('cmd:' + D.STOPS[Math.floor(Math.random() * D.STOPS.length)].id); return; }
         const tb = e.target.closest('[data-cx-tab]');
         if (tb && tb.dataset.cxTab !== tab) {
            // a tab shows its own list and its start page (Back returns to where you were)
            query = ''; $('#cxFind').value = '';
            tab = tb.dataset.cxTab;
            renderList();
            show(null, {}, { tab });
            d.classList.remove('is-detail');
            return;
         }
         if (e.target.closest('#cxClose')) d.close();
      });
      // filter a command's options in place
      $('#cxPage').addEventListener('input', (e) => {
         if (!e.target.matches('.cx-optfind')) return;
         const q = e.target.value.trim().toLowerCase();
         const sec = e.target.closest('.cx-opts');
         let shown = 0;
         $$('.cx-orow', sec).forEach((r) => { const hit = !q || r.textContent.toLowerCase().includes(q); r.hidden = !hit; if (hit) shown++; });
         $('.cx-none', sec).hidden = shown > 0;
      });
      let t = 0;
      $('#cxFind').addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { query = $('#cxFind').value; renderList(); markList(); d.classList.remove('is-detail'); }, 120); });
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

   return { init, open, openToken, show: go };
})();
