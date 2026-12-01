// Capture du site réel pour la vidéo de présentation.
// Usage : node scripts/capture.mjs [base_url] [session_cookie]
// - Séquences 3D image par image en « temps virtuel » (rotation parfaitement fluide)
// - Captures pleine page (sections révélées, rendus 3D chargés)
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const BASE = process.argv[2] || 'http://127.0.0.1:8765';
const COOKIE = process.argv[3] || '';
const OUT = new URL('../public/captures/', import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function browser(width, height, { scale = 1, mobile = false } = {}) {
  const port = 9400 + Math.floor(Math.random() * 500);
  const profile = join(tmpdir(), `bs-cap-${port}`);
  const proc = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
    '--headless=new', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--hide-scrollbars',
    `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, `--window-size=${width},${height}`, 'about:blank',
  ], { stdio: 'ignore' });
  let target;
  for (let i = 0; i < 60 && !target; i++) {
    await sleep(250);
    try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page'); } catch {}
  }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener('open', r));
  let id = 0; const pending = new Map(); const listeners = [];
  ws.addEventListener('message', e => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result ?? m.error); pending.delete(m.id); }
    if (m.method) listeners.forEach(l => l(m));
  });
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const once = method => new Promise(r => { const l = m => { if (m.method === method) { listeners.splice(listeners.indexOf(l), 1); r(m); } }; listeners.push(l); });
  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
  if (COOKIE) await send('Network.setCookie', { name: 'sessionid', value: COOKIE, domain: '127.0.0.1', path: '/' });
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile });
  const evalJs = expression => send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  const close = () => { ws.close(); proc.kill(); setTimeout(() => { try { rmSync(profile, { recursive: true, force: true }); } catch {} }, 1500); };
  return { send, once, evalJs, close };
}

async function shot(b, file, opts = {}) {
  const r = await b.send('Page.captureScreenshot', { format: 'jpeg', quality: 92, ...opts });
  writeFileSync(join(OUT, file), Buffer.from(r.data, 'base64'));
}

const REVEAL = `document.querySelectorAll('.reveal').forEach(e => e.classList.add('in'));
  (async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise(r => setTimeout(r, 300)); } scrollTo(0, 0); })()`;

// Page entière, sections révélées et vignettes 3D chargées
async function fullPage(path, file, { width = 1440, height = 900, scale = 1, mobile = false, wait = 12000, maxH = 12000 } = {}) {
  const b = await browser(width, height, { scale, mobile });
  await b.send('Page.navigate', { url: BASE + path });
  await sleep(wait);
  await b.evalJs(REVEAL);
  await sleep(9000);
  await b.evalJs(`document.querySelectorAll('.toasts').forEach(t => t.remove())`);
  const m = await b.send('Page.getLayoutMetrics');
  const h = Math.min(Math.ceil(m.cssContentSize.height), maxH);
  await shot(b, file, { captureBeyondViewport: true, clip: { x: 0, y: 0, width, height: h, scale: 1 } });
  console.log('✓', file, `${width}×${h}`);
  b.close();
}

// Séquence animée (3D) image par image en temps virtuel
async function sequence(path, prefix, frames, { width = 1440, height = 900, wait = 14000, before = '' } = {}) {
  const b = await browser(width, height);
  await b.send('Page.navigate', { url: BASE + path });
  await sleep(wait);
  if (before) { await b.evalJs(before); await sleep(1500); }
  await b.send('Emulation.setVirtualTimePolicy', { policy: 'pause' });
  for (let i = 0; i < frames; i++) {
    const done = b.once('Emulation.virtualTimeBudgetExpired');
    await b.send('Emulation.setVirtualTimePolicy', { policy: 'advance', budget: 1000 / 30 });
    await done;
    await shot(b, `${prefix}-${String(i).padStart(3, '0')}.jpg`);
  }
  console.log('✓', prefix, frames, 'images');
  b.close();
}

// Positions des sections (pour caler les défilements dans la vidéo)
async function measure(path, width = 1440, height = 900, mobile = false) {
  const b = await browser(width, height, { mobile });
  await b.send('Page.navigate', { url: BASE + path });
  await sleep(5000);
  const r = await b.evalJs(`JSON.stringify([...document.querySelectorAll('main > section, main > div, .wrap.product, .gallery, .buy, .wa, footer')].map(e => [
    (e.className || e.tagName).toString().slice(0, 40), Math.round(e.getBoundingClientRect().top + scrollY), Math.round(e.getBoundingClientRect().left), Math.round(e.offsetHeight)]))`);
  console.log(path, width, r.result.value);
  b.close();
}

if (process.env.MEASURE) {
  for (const p of process.env.MEASURE.split(',')) await (p.startsWith('m:') ? measure(p.slice(2), 390, 844, true) : measure(p));
  process.exit(0);
}

const only = process.env.ONLY;
const jobs = {
  hero: () => sequence('/', 'hero', 150),
  viewer: () => sequence('/bijou/solitaire-eternite/', 'viewer', 120, { width: 1440, height: 900 }),
  home: () => fullPage('/', 'home-full.jpg'),
  product: () => fullPage('/bijou/bague-trilogie-eclat/', 'product-full.jpg', { maxH: 2200 }),
  saran: () => fullPage('/saran/', 'saran-full.jpg'),
  maison: () => fullPage('/la-maison/', 'maison-full.jpg', { maxH: 2400 }),
  guide: () => fullPage('/guide-de-l-or/', 'guide-full.jpg'),
  boutiques: () => fullPage('/boutiques/', 'boutiques-full.jpg', { maxH: 2000 }),
  mobile: () => fullPage('/', 'mobile-full.jpg', { width: 390, height: 844, scale: 2, mobile: true, maxH: 6000 }),
  dash: () => fullPage('/gestion/', 'dash-overview.jpg', { maxH: 1300, wait: 4000 }),
  dashProducts: () => fullPage('/gestion/bijoux/', 'dash-products.jpg', { maxH: 1500, wait: 4000 }),
  dashOrders: () => fullPage('/gestion/commandes/', 'dash-orders.jpg', { maxH: 1300, wait: 4000 }),
};
for (const [name, job] of Object.entries(jobs)) {
  if (only && !only.split(',').includes(name)) continue;
  if (name.startsWith('dash') && !COOKIE) { console.log('– skip', name, '(pas de cookie)'); continue; }
  try { await job(); } catch (e) { console.log('✗', name, e.message); }
}
process.exit(0);
