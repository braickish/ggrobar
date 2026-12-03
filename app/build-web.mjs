// Copy the game into app/www for the iOS app: the same files the website serves, with
//  - the Google Fonts links swapped for the bundled fonts (app/fonts), so the app works offline and makes no network requests;
//  - the app's own wording (APP_WORDS): the user's call, 2026-12-02, for the App Store (Guideline 5.2): in the app the title card and
//    the sleigh's hit words don't spell out the song title; the website keeps its wording.
// Usage (from app/): node build-web.mjs   (npm run sync also runs this, then copies www into the Xcode project)
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const WWW = new URL('www/', import.meta.url).pathname;

// [file, website text, app text]: each must be found exactly once, or the build stops (the game changed: look again).
const APP_WORDS = [
  ['index.html',
    "Only you can change Grandma's fate and keep her from getting run over by a reindeer walking home from your house on Christmas Eve.",
    "Only you can get Grandma safely home from your house on Christmas Eve, past cars, sleds, thin ice and one very fast sleigh."],
  ['index.html', 'Arrow keys or WASD · Swipe or tap on a phone', 'Swipe or tap to move Grandma'],
  ['index.html', 'probably because part of an older version was still saved in your browser.', 'Closing the app and opening it again should fix it.'],
  ['game.js', "'Run over by a reindeer!'", "'Swooped by the sleigh!'"],
];

rmSync(WWW, { recursive: true, force: true });
mkdirSync(WWW);
const files = readdirSync(ROOT).filter((f) => /\.(js|css)$/.test(f));
const text = Object.fromEntries([...files, 'index.html'].map((f) => [f, readFileSync(join(ROOT, f), 'utf8')]));

for (const [f, from, to] of APP_WORDS) {
  const n = text[f].split(from).length - 1;
  if (n !== 1) throw new Error(`${f}: expected the website's "${from.slice(0, 50)}..." once, found it ${n} times`);
  text[f] = text[f].replace(from, to);
}

let html = text['index.html'];
const before = html;
html = html.replace(/<link[^>]+fonts\.(googleapis|gstatic)\.com[^>]*>\n?/g, '');
html = html.replace(/(\s*)<link rel="stylesheet" href="style\.css[^"]*">/, '$1<link rel="stylesheet" href="fonts/fonts.css">$&');
html = html.replace(/\?v=\d+/g, '');
if (html === before || /https?:\/\/(?!www\.w3\.org)/.test(html)) throw new Error('index.html changed shape: check the font links');
text['index.html'] = html;
for (const f of files) text[f] = text[f].replace(/\?v=\d+/g, ''); // (game.js imports its modules with the version too)

for (const [f, t] of Object.entries(text)) writeFileSync(join(WWW, f), t);
cpSync(new URL('fonts/', import.meta.url).pathname, join(WWW, 'fonts'), { recursive: true });

// Nothing in the copied game may reach the network, and the song title stays out of the app.
for (const f of Object.keys(text)) {
  const t = readFileSync(join(WWW, f), 'utf8');
  const hits = t.match(/https?:\/\/(?!www\.w3\.org)[^\s"'`)]+/g);
  if (hits) throw new Error(`${f} links out: ${hits.join(', ')}`);
  if (/run(s|ning)? over by a reindeer/i.test(t)) throw new Error(`${f} still has the song title`);
}
console.log(`www: index.html + ${files.length} files + fonts`);
