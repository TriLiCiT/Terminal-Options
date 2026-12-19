/*
 * Terminal / GIT Journey: the spell cards
 * ----------------------------------------------------------------------
 * Every command is a collectible card. Its family gives it an element (fire, lightning,
 * frost, arcane, earth or wind), how often you'd use it gives it a rarity, and its art is
 * a sigil drawn from its name: the ring has one rune tick per option it takes.
 *
 *   Cards.html(st, helpers)   the whole card, front and back, as HTML
 *   Cards.art(st)             just the sigil (an inline SVG)
 *   Cards.element(st)         'fire' | 'lightning' | 'frost' | 'arcane' | 'earth' | 'wind'
 */
window.Cards = (() => {
   'use strict';

   // each family of commands casts one kind of magic
   const FAMILY_ELEMENT = {
      nav: 'wind', files: 'earth', view: 'arcane', search: 'lightning', text: 'frost', perms: 'fire', proc: 'fire',
      system: 'earth', net: 'lightning', remote: 'wind', pkg: 'earth', archive: 'frost', shell: 'arcane', ops: 'lightning', wsl: 'wind',
      porcelain: 'fire', 'anc-manip': 'earth', 'anc-interrog': 'arcane', others: 'wind', 'll-manip': 'frost', 'll-interrog': 'arcane',
      syncing: 'lightning', helpers: 'earth', interfaces: 'wind', formats: 'frost', external: 'fire',
   };
   const ELEMENTS = {
      fire: { label: 'Fire', glyph: 'M12 2.5c1.3 4.2 6 6.2 6 11.6a6 6 0 0 1-12 0c0-3 1.7-4.9 3-6.2.1 2 1.1 3.3 2.3 3.3 0-3.9-.9-6.1.7-8.7Z' },
      lightning: { label: 'Lightning', glyph: 'M13.5 2 4.5 13.6h6.2L9.8 22l9-11.8h-6.4Z' },
      frost: { label: 'Frost', glyph: 'M11 2h2v7.3l6.3-3.6 1 1.7L14 11l6.3 3.6-1 1.7L13 12.7V22h-2v-9.3l-6.3 3.6-1-1.7L10 11 3.7 7.4l1-1.7L11 9.3Z' },
      arcane: { label: 'Arcane', glyph: 'M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4Z' },
      earth: { label: 'Earth', glyph: 'M2.5 20.5 9 7.5l3.6 5.6 2.6-3.7 6.3 11.1Z' },
      wind: { label: 'Wind', glyph: 'M3 8.2h10.4a2.8 2.8 0 1 0-2.8-2.8h-1.8a4.6 4.6 0 1 1 4.6 4.6H3Zm0 3.8h15a3.2 3.2 0 1 1-3.2 3.2h1.8a1.4 1.4 0 1 0 1.4-1.4H3Zm0 3.9h7.6v1.8H3Z' },
   };
   const RARITY = {
      everyday: { key: 'common', label: 'Common' },
      handy: { key: 'rare', label: 'Rare' },
      deep: { key: 'legendary', label: 'Legendary' },
   };

   const element = (st) => FAMILY_ELEMENT[st.lineId] || 'arcane';
   const rarity = (st) => RARITY[st.level] || RARITY.handy;

   // a small seeded random, so each card's art is always the same
   function seeded(str) {
      let h = 2166136261;
      for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
      return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; };
   }
   const f1 = (n) => Math.round(n * 10) / 10;

   // the sigil: a rune ring (one tick per option), the element's glyph, embers and a lava horizon
   function art(st) {
      const rnd = seeded(st.id);
      const el = element(st), rar = rarity(st).key;
      const n = Math.max(4, Math.min(30, st.options.length || 4));
      const rot = f1(rnd() * 360);
      let ticks = '';
      for (let i = 0; i < n; i++) {
         const a = (i / n) * Math.PI * 2;
         const long = i % (n > 12 ? 3 : 2) === 0;
         const r0 = 36, r1 = long ? 43 : 40;
         ticks += `M${f1(Math.cos(a) * r0)} ${f1(Math.sin(a) * r0)}L${f1(Math.cos(a) * r1)} ${f1(Math.sin(a) * r1)}`;
      }
      let star = '';
      if (rar === 'legendary') {
         const pts = [];
         for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, r = i % 2 ? 31 : 49; pts.push(`${f1(Math.cos(a) * r)},${f1(Math.sin(a) * r)}`); }
         star = `<polygon class="sg-star" points="${pts.join(' ')}"/>`;
      }
      const dash = `${f1(2 + rnd() * 10)} ${f1(2 + rnd() * 6)}`;
      let embers = '';
      for (let i = 0; i < 7; i++) {
         embers += `<circle class="sg-ember" cx="${f1(10 + rnd() * 140)}" cy="${f1(30 + rnd() * 62)}" r="${f1(0.7 + rnd() * 1.6)}" style="--d:${f1(rnd() * -6)}s;--t:${f1(3 + rnd() * 4)}s"/>`;
      }
      const g1 = f1(78 + rnd() * 8), g2 = f1(74 + rnd() * 8), g3 = f1(80 + rnd() * 8);
      return `<svg class="sc-svg" viewBox="0 0 160 100" aria-hidden="true" focusable="false">
         <path class="sg-ground" d="M0 100V${g1}Q26 ${g2 - 6} 48 ${g2}T96 ${g3}T138 ${g2}T160 ${g1}V100Z"/>
         <path class="sg-crack" d="M8 ${f1(g1 + 9)}l14 3 9-4 16 5 12-3 18 4 10-5 17 3 13-4 18 4 17-3"/>
         <g transform="translate(80 48)">
            ${star}
            <circle class="sg-r1" r="43" stroke-dasharray="${dash}" style="--rot:${rot}deg"/>
            <circle class="sg-r2" r="31"/>
            <path class="sg-ticks" d="${ticks}"/>
            <g class="sg-glyph" transform="scale(1.75) translate(-12 -12)"><path d="${ELEMENTS[el].glyph}"/></g>
         </g>
         ${embers}
      </svg>`;
   }

   const firstSentence = (s) => { const m = String(s || '').match(/^.+?[.!?](?=\s|$)/); return m ? m[0] : String(s || ''); };
   const SEAL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9h9l2 3-2 3H5l-1.5-3Z"/><path d="M12 15v6M4 21h12"/></svg>';
   const FLIP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 0 1 14-5.3M20 4v4h-4M20 12a8 8 0 0 1-14 5.3M4 20v-4h4"/></svg>';

   /*
    * helpers: { esc, nameHTML, flagHTML, learned, index, total, hero }
    * flagHTML(o) gives an option's first spelling coloured by its role
    */
   function html(st, h) {
      const { esc } = h;
      const el = element(st), rar = rarity(st);
      const L = st.line;
      const no = st.options.length;
      const lit = h.learned ? ' is-learned' : '';
      const typed = st.typed || st.name;
      const label = `${typed}, ${rar.label.toLowerCase()} ${ELEMENTS[el].label.toLowerCase()} spell from ${L.short || L.name}: ${st.desc}. Flip it to see its options.`;
      const shown = st.options.slice(0, 5);
      const back = no
         ? `<ul class="sb-opts">${shown.map((o, i) => `<li><button type="button" class="sb-opt" data-open="${st.id}" data-opt="${i}" style="--c:var(--${o.role || 'flag'})">${h.flagHTML(o)}<span>${esc(o.name)}</span></button></li>`).join('')}</ul>
            ${no > 3 ? `<p class="sb-more">All ${no} are explained on its page</p>` : ''}`
         : `<p class="sb-story"><b>Real-life use</b>${esc(st.story || st.desc)}</p>`;
      return `<article class="scard rar-${rar.key} el-${el}${lit}${h.hero ? ' is-hero' : ''}" data-card="${st.id}" style="--c:${L.nebula};--len:${typed.length};--i:${h.deal || 0}">
         <div class="scard-inner">
            <div class="scard-face scard-front">
               <div class="sc-name"><h3 class="sc-title">${h.nameHTML(st)}</h3><span class="sc-cost" title="${no} option${no === 1 ? '' : 's'}">${no}</span></div>
               <div class="sc-art">${art(st)}</div>
               <div class="sc-type"><span>${ELEMENTS[el].label} spell — ${esc(L.short || L.name)}</span><i class="sc-gem" title="${rar.label}"></i></div>
               <div class="sc-text"><p class="sc-desc">${esc(st.desc)}</p><p class="sc-flavor">${esc(firstSentence(st.story))}</p></div>
               <div class="sc-foot"><span>${esc(L.code)} ${h.index + 1}/${h.total}</span><span class="sc-rar">${rar.label}</span></div>
               <span class="sc-seal" title="Forged">${SEAL}</span>
               <span class="sc-foil" aria-hidden="true"></span><span class="sc-glare" aria-hidden="true"></span>
               <button type="button" class="scard-hit" data-flip aria-label="${esc(label)}"></button>
            </div>
            <div class="scard-face scard-back" inert>
               <div class="sb-head"><h3 class="sb-name">${h.nameHTML(st)}</h3><button type="button" class="icon-btn sb-flip" data-flip aria-label="Flip ${esc(typed)} back over">${FLIP}</button></div>
               <p class="sb-sub">${no ? `${no} option${no === 1 ? '' : 's'}: tap one to read it in full` : 'No options: it works on what you give it'}</p>
               ${back}
               <div class="sb-actions">
                  <button type="button" class="btn primary fx-big" data-open="${st.id}">Read the full spell</button>
                  <button type="button" class="btn ghost${lit ? ' is-on' : ''}" data-learn="${st.id}" aria-pressed="${!!h.learned}">${SEAL}<span>${h.learned ? 'Forged' : 'Forge it'}</span></button>
               </div>
            </div>
         </div>
      </article>`;
   }

   return { html, art, element, rarity, ELEMENTS, RARITY };
})();
