// node rec.js <slug> test <t1,t2,...>      -> tf_<t>.jpg in the slug folder + sheet.jpg
// node rec.js <slug> render [shards=3]       -> silent.mp4 in the slug folder
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const { spawn, execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..'); const [slug, mode, arg] = process.argv.slice(2); const DIR = path.join(ROOT, slug);
const words = JSON.parse(fs.readFileSync(path.join(DIR, 'words.json'))).words;
const DUR = words[words.length - 1][0] + words[words.length - 1][1] + 1.6, FPS = 30, N = Math.round(DUR * FPS);
async function page() {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()) });
  const html = fs.readFileSync(path.join(__dirname, 'page.html'), 'utf8').replace('<script src="/gsap.min.js"></script>', `<script>window.WORDS=${JSON.stringify(words)}</script><script src="/gsap.min.js"></script>`);
  await p.route('http://app/**', r => { const u = new URL(r.request().url()).pathname; let f, ct = 'application/javascript';
    if (u === '/') return r.fulfill({ body: html, contentType: 'text/html' });
    if (u.startsWith('/fonts/')) { f = ['/usr/share/fonts/opentype/inter/', '/usr/share/fonts/truetype/jetbrains-mono/'].map(d => d + path.basename(u)).find(fs.existsSync); ct = u.endsWith('.ttf') ? 'font/ttf' : 'font/otf' }
    else if (u === '/gsap.min.js') f = path.join(__dirname, 'node_modules/gsap/dist/gsap.min.js');
    else if (u.startsWith('/three/')) f = path.join(__dirname, 'node_modules', u);
    else if (u.startsWith('/engine/')) f = path.join(__dirname, u.slice(8));
    else if (u.startsWith('/scene/')) f = path.join(DIR, u.slice(7));
    if (!f || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ body: fs.readFileSync(f), contentType: ct }) });
  await p.goto('http://app/'); await p.waitForFunction(() => window.ready === true, null, { timeout: 60000 }); await p.evaluate(() => document.fonts.ready);
  return { b, p, errs };
}
(async () => {
  if (mode === 'test') {
    const { b, p, errs } = await page(); const ts = arg.split(',');
    for (const t of ts) { await p.evaluate(t => render(+t), t); await p.screenshot({ path: path.join(DIR, `tf_${t}.jpg`), type: 'jpeg', quality: 70 }) }
    await b.close(); console.log('errors', errs.slice(0, 5));
    const py = `from PIL import Image\nts=${JSON.stringify(ts)}\nims=[Image.open('${DIR}/tf_'+t+'.jpg').resize((216,384)) for t in ts]\nc=min(10,len(ims));r=(len(ims)+c-1)//c\ns=Image.new('RGB',(216*c,384*r))\nfor i,im in enumerate(ims): s.paste(im,((i%c)*216,(i//c)*384))\ns.save('${DIR}/sheet.jpg')`;
    execFileSync('python3', ['-c', py]); return;
  }
  if (mode === 'part') { // internal: render frames [s0,s1) to file
    const [s0, s1, out] = process.argv.slice(5 - 0).length ? [+process.argv[5], +process.argv[6], process.argv[7]] : [];
    const { b, p, errs } = await page();
    const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', out]);
    for (let i = s0; i < s1; i++) { await p.evaluate(t => render(t), i / FPS); const buf = await p.screenshot({ type: 'jpeg', quality: 93 }); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)) }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close(); if (errs.length) console.log('errors', errs.slice(0, 5)); return;
  }
  if (mode === 'render') {
    const S = +(arg || 3), step = Math.ceil(N / S), parts = [];
    await Promise.all([...Array(S)].map((_, k) => new Promise((ok, no) => { const out = path.join(DIR, `p${k}.mp4`); parts.push(out);
      const c = spawn('node', [__filename, slug, 'part', '', k * step, Math.min(N, (k + 1) * step), out], { stdio: 'inherit' }); c.on('close', code => code ? no(new Error('part ' + k)) : ok()) })));
    fs.writeFileSync(path.join(DIR, 'l.txt'), parts.map(f => `file ${f}`).join('\n'));
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(DIR, 'l.txt'), '-c', 'copy', path.join(DIR, 'silent.mp4')]);
    console.log('rendered', N, 'frames', DUR.toFixed(2), 's');
  }
})();
