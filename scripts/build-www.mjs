// Builds www/, the copy of Command Galaxy that goes inside the Android app.
// The website itself needs no build: this only copies the page, styles, scripts and fonts,
// and adds Capacitor's two browser scripts (from node_modules) so js/native.js can use the Back button.
// Run with: npm run build
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'www');

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

for (const item of ['index.html', 'css', 'js', 'fonts']) {
  const from = path.join(root, item);
  if (!fs.existsSync(from)) throw new Error(`missing ${item}: run this from the Terminal-Options repo`);
  fs.cpSync(from, path.join(out, item), { recursive: true });
}

const bundles = [
  ['@capacitor/core/dist/capacitor.js', 'js/capacitor.js'],
  ['@capacitor/app/dist/plugin.js', 'js/capacitor-app.js'],
];
for (const [from, to] of bundles) {
  const src = path.join(root, 'node_modules', from);
  if (!fs.existsSync(src)) throw new Error(`missing ${from}: run npm install first`);
  fs.copyFileSync(src, path.join(out, to));
}

const indexFile = path.join(out, 'index.html');
let html = fs.readFileSync(indexFile, 'utf8');

// Leave out website-only parts, such as the "Get the Android app" button.
const opens = (html.match(/<!-- web-only/g) || []).length;
const closes = (html.match(/<!-- \/web-only -->/g) || []).length;
if (opens !== closes) throw new Error('index.html: every <!-- web-only --> needs a matching <!-- /web-only -->');
html = html.replace(/[ \t]*<!-- web-only[\s\S]*?<!-- \/web-only -->[ \t]*\n?/g, '');
const hook = '<script src="js/native.js"></script>';
if (!html.includes(hook)) throw new Error('index.html must load js/native.js');
const tags = bundles.map(([, to]) => `<script src="${to}"></script>`).join('\n');
fs.writeFileSync(indexFile, html.replace(hook, `${tags}\n${hook}`));

const count = (dir) => fs.readdirSync(dir, { withFileTypes: true })
  .reduce((n, e) => n + (e.isDirectory() ? count(path.join(dir, e.name)) : 1), 0);
console.log(`www/ ready: ${count(out)} files`);
