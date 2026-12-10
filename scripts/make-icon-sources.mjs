// Draws the Android app icon and splash sources in assets/ from Command Galaxy's logo
// (the orbit mark in the page header): orange core, dashed yellow orbit, green and teal planets.
// Run with: node scripts/make-icon-sources.mjs, then npm run android:icons
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'assets');
fs.mkdirSync(out, { recursive: true });

const SPACE = '#03080A', PROG = '#FF7A1A', SUB = '#FACC15', FLAG = '#2FD27A', VAL = '#19E3D0', ARG = '#A78BFA';

// The header logo is drawn in a 40-unit box: core r6, orbit r13, planets at (31.3,13.5) r3 and (9.5,27.5) r2.2.
function logo(cx, cy, s) {
  const p = (x, y) => [cx + (x - 20) * s, cy + (y - 20) * s];
  const [p1x, p1y] = p(31.3, 13.5), [p2x, p2y] = p(9.5, 27.5);
  return `
  <defs>
    <radialGradient id="core" cx="45%" cy="42%" r="60%">
      <stop offset="0" stop-color="#FFE7A3"/><stop offset=".35" stop-color="${SUB}"/><stop offset="1" stop-color="${PROG}"/>
    </radialGradient>
    <radialGradient id="halo"><stop offset="0" stop-color="${PROG}" stop-opacity=".55"/><stop offset=".55" stop-color="${PROG}" stop-opacity=".12"/><stop offset="1" stop-color="${PROG}" stop-opacity="0"/></radialGradient>
    <radialGradient id="g1"><stop offset="0" stop-color="${FLAG}" stop-opacity=".6"/><stop offset="1" stop-color="${FLAG}" stop-opacity="0"/></radialGradient>
    <radialGradient id="g2"><stop offset="0" stop-color="${VAL}" stop-opacity=".6"/><stop offset="1" stop-color="${VAL}" stop-opacity="0"/></radialGradient>
  </defs>
  <circle cx="${cx}" cy="${cy}" r="${12 * s}" fill="url(#halo)"/>
  <circle cx="${cx}" cy="${cy}" r="${13 * s}" fill="none" stroke="${SUB}" stroke-width="${1.6 * s}" stroke-linecap="round" stroke-dasharray="${2.2 * s} ${3.8 * s}" transform="rotate(-8 ${cx} ${cy})"/>
  <circle cx="${p1x}" cy="${p1y}" r="${6 * s}" fill="url(#g1)"/>
  <circle cx="${p2x}" cy="${p2y}" r="${4.6 * s}" fill="url(#g2)"/>
  <circle cx="${cx}" cy="${cy}" r="${6 * s}" fill="url(#core)"/>
  <circle cx="${p1x}" cy="${p1y}" r="${3 * s}" fill="${FLAG}"/>
  <circle cx="${p2x}" cy="${p2y}" r="${2.2 * s}" fill="${VAL}"/>`;
}

// A fixed sprinkle of stars (same every run), tinted with the colour key.
function stars(size, n, seed) {
  let x = seed;
  const rnd = () => ((x = (x * 1103515245 + 12345) % 2147483648) / 2147483648);
  const tints = ['#FFFFFF', '#FFFFFF', '#FFFFFF', SUB, VAL, ARG];
  let s = '';
  for (let i = 0; i < n; i++) {
    const r = (0.6 + rnd() * 1.8) * size / 1024;
    s += `<circle cx="${(rnd() * size).toFixed(1)}" cy="${(rnd() * size).toFixed(1)}" r="${r.toFixed(2)}" fill="${tints[i % tints.length]}" opacity="${(0.25 + rnd() * 0.6).toFixed(2)}"/>`;
  }
  return s;
}

function background(size) {
  return `
  <defs>
    <radialGradient id="neb" cx="50%" cy="50%" r="70%">
      <stop offset="0" stop-color="#0E2A26"/><stop offset=".55" stop-color="#071513"/><stop offset="1" stop-color="${SPACE}"/>
    </radialGradient>
  </defs>
  <rect width="${size}" height="${size}" fill="url(#neb)"/>
  ${stars(size, 70, 7)}`;
}

const svg = (size, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${body}</svg>`;
const write = (name, size, body) => sharp(Buffer.from(svg(size, body))).png().toFile(path.join(out, name));

// Adaptive icon: capacitor-assets maps this canvas onto the visible 72dp area, so the logo can fill about 80% of it.
await write('icon-foreground.png', 1024, logo(512, 512, 25));
await write('icon-background.png', 1024, background(1024));
// Older Android versions: one square icon with everything in it.
await write('icon-only.png', 1024, background(1024) + logo(512, 512, 24));
// Splash (Android 8 to 11; newer phones show the icon on the dark background instead).
await write('splash.png', 2732, background(2732) + logo(1366, 1366, 30));
await write('splash-dark.png', 2732, background(2732) + logo(1366, 1366, 30));
console.log('assets/ written: icon-foreground, icon-background, icon-only, splash, splash-dark');
