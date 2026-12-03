// Render the App Store images with headless Chrome (serves the repo itself; no server needed):
//   node tools/store/capture.mjs icons                 every icon option to store/icon-options/ (icon.html ?v=1..5)
//   node tools/store/capture.mjs icon [v]              the chosen icon to store/icon-1024.png and the Xcode icon set
//   node tools/store/capture.mjs shots                 iPhone 6.9" (1320 x 2868) and 6.3" (1206 x 2622) screenshots
//   node tools/store/capture.mjs ipad                  iPad 13" screenshots (2064 x 2752)
//   node tools/store/capture.mjs header                the product page header to store/header-3840.png (3840 x 1646, 21:9)
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtempSync, writeFileSync, mkdirSync, readFileSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, extname, normalize } from 'node:path';

const [what = 'icons', arg] = process.argv.slice(2);
const ROOT = new URL('../../', import.meta.url).pathname;
const OUT = join(ROOT, 'store');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
mkdirSync(join(OUT, 'screenshots'), { recursive: true }); mkdirSync(join(OUT, 'icon-options'), { recursive: true });

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2' };
const server = createServer((req, res) => {
  const p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
  try { const body = readFileSync(join(ROOT, p.endsWith('/') ? p + 'index.html' : p)); res.writeHead(200, { 'content-type': TYPES[extname(p)] || 'application/octet-stream' }); res.end(body); }
  catch { res.writeHead(404); res.end(); }
}).listen(0, '127.0.0.1');
await new Promise((r) => server.on('listening', r));
const BASE = `http://127.0.0.1:${server.address().port}`;

const port = 9300 + Math.floor(Math.random() * 500);
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--user-data-dir=${mkdtempSync(join(tmpdir(), 'gg-store-'))}`,
  `--remote-debugging-port=${port}`, '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
let targets;
for (let i = 0; i < 50; i++) { try { targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (targets.length) break; } catch {} await sleep(200); }
const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));
let id = 0; const pending = new Map();
ws.addEventListener('message', (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  if (m.method === 'Runtime.exceptionThrown') console.log('[exception]', m.params.exceptionDetails.exception?.description); });
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
await send('Runtime.enable'); await send('Page.enable');
const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.result?.value;
const shot = async (file) => { const r = await send('Page.captureScreenshot', { format: 'png' }); writeFileSync(file, Buffer.from(r.result.data, 'base64')); console.log('wrote', file.replace(ROOT, '')); };
const open = async (url) => { await send('Page.navigate', { url: BASE + url }); for (let i = 0; i < 120 && (await evaluate('document.title')) !== 'ready'; i++) await sleep(250); await sleep(300); };

const ICONS = 5;
if (what === 'icons') {
  await send('Emulation.setDeviceMetricsOverride', { width: 1024, height: 1024, deviceScaleFactor: 1, mobile: false });
  for (let v = 1; v <= ICONS; v++) { await open(`/tools/store/icon.html?v=${v}`); await shot(join(OUT, 'icon-options', `${v}.png`)); }
}
if (what === 'icon') {
  await send('Emulation.setDeviceMetricsOverride', { width: 1024, height: 1024, deviceScaleFactor: 1, mobile: false });
  await open(`/tools/store/icon.html?v=${arg || 1}`);
  await shot(join(OUT, 'icon-1024.png'));
  copyFileSync(join(OUT, 'icon-1024.png'), join(ROOT, 'app/ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png'));
}
if (what === 'shots') {
  await send('Emulation.setDeviceMetricsOverride', { width: 440, height: 956, deviceScaleFactor: 3, mobile: true });
  for (let n = 1; n <= 6; n++) { await open(`/tools/store/frame.html?n=${n}`); await shot(join(OUT, 'screenshots', `iphone-6.9-${n}.png`)); }
  await send('Emulation.setDeviceMetricsOverride', { width: 402, height: 874, deviceScaleFactor: 3, mobile: true });
  for (let n = 1; n <= 6; n++) { await open(`/tools/store/frame.html?n=${n}`); await shot(join(OUT, 'screenshots', `iphone-6.3-${n}.png`)); }
}
if (what === 'ipad') {
  await send('Emulation.setDeviceMetricsOverride', { width: 1032, height: 1376, deviceScaleFactor: 2, mobile: true });
  for (let n = 1; n <= 6; n++) { await open(`/tools/store/frame.html?n=${n}&ipad=1`); await shot(join(OUT, 'screenshots', `ipad-13-${n}.png`)); }
}
if (what === 'header') {
  await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 823, deviceScaleFactor: 2, mobile: false });
  await open('/tools/store/header.html');
  await shot(join(OUT, 'header-3840.png'));
}
chrome.kill(); server.close();
process.exit(0);
