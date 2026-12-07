import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
const { W, H, P, lerp, wt, cl, el, txt } = F;
const st = document.createElement('style'); st.textContent = "@font-face{font-family:M;src:url(/fonts/JetBrainsMono-ExtraBold.ttf);font-weight:800}@font-face{font-family:M;src:url(/fonts/JetBrainsMono-Bold.ttf);font-weight:700}.m{font-family:M}"; document.head.appendChild(st);
F.setPill('COMPUTER SCIENCE · ALGORITHMS');
F.ctaWord = 119; F.ctaText = 'SEARCH';
const BL = '#4da3ff', CY = '#00e5ff', LI = '#a6ff4d', RD = '#ff5470', WH = '#eaf4ff';
Object.assign(F.KEY, { million: CY, guesses: LI, twenty: LI, higher: LI, lower: RD, middle: CY, half: RD, gone: RD, halves: RD, binary: LI, search: LI, sorted: CY, log: LI, n: LI, linear: RD, checks: RD, five: CY, hundred: CY, thousand: CY, two: LI, fifty: CY, remain: LI, only: CY });
F.setBg('radial-gradient(900px 1300px at 50% 42%,#0b1a3d 0%,#050b1e 60%,#01030a 100%)');
const fmt = n => Math.round(n).toLocaleString('en-GB');
// the search: 20 guesses for 314,159
const TARGET = 314159; const G = []; { let lo = 1, hi = 1e6; while (lo <= hi) { const m = Math.floor((lo + hi) / 2); G.push({ m, r: m < TARGET ? 'HIGHER' : m > TARGET ? 'LOWER' : 'FOUND', lo, hi }); if (m === TARGET) break; if (m < TARGET) lo = m + 1; else hi = m - 1 } }
// guess times: 1st and 2nd follow the voice, the rest run fast
const GT = G.map((_, i) => i === 0 ? wt(43) : i === 1 ? wt(52) : wt(56) + 0.1 + (i - 2) * 0.29);
const APPLY = G.map((_, i) => i === 0 ? wt(47) : i === 1 ? wt(56) - .3 : GT[i] + 0.2);
// ---------- three: 1,000 blocks, each holds 1,000 numbers ----------
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.setClearColor(0, 0);
const scene = new THREE.Scene(); const cam = new THREE.PerspectiveCamera(36, W / H, 0.1, 200);
scene.add(new THREE.AmbientLight(0xffffff, .5)); const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(3, 4, 8); scene.add(key);
const NC = 25, NR = 40, N = NC * NR, S = 0.36;
const blocks = new THREE.InstancedMesh(new THREE.BoxGeometry(S * .82, S * .82, S * .82), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .35, metalness: .2, emissive: 0xffffff, emissiveIntensity: .0 }), N); scene.add(blocks);
const pos = j => new THREE.Vector3(((j % NC) - (NC - 1) / 2) * S, ((NR - 1) / 2 - Math.floor(j / NC)) * S, 0);
const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, cam)); composer.addPass(new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), .8, .5, .25)); composer.addPass(new OutputPass());
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), SC = new THREE.Vector3(), C = new THREE.Color();
const cBlue = new THREE.Color(BL), cCy = new THREE.Color(CY), cLi = new THREE.Color(LI), cRd = new THREE.Color(RD), cDim = new THREE.Color(0x1a2a4a);
// when does block j drop out? the first applied guess whose range excludes it
const out = [...Array(N)].map((_, j) => { const a = j * 1000 + 1, b = (j + 1) * 1000; for (let i = 0; i < G.length; i++) { const lo = G[i].r === 'HIGHER' ? G[i].m + 1 : G[i].lo, hi = G[i].r === 'LOWER' ? G[i].m - 1 : G[i].hi; if (G[i].r === 'FOUND') break; if (b < lo || a > hi) return APPLY[i] } return Infinity });
const TB = Math.floor((TARGET - 1) / 1000);
function draw3d(t) {
  const lin = t >= wt(16) - .1 && t < wt(24) - .1; const scan = lin ? Math.floor((t - wt(16) + .1) * 9) : -1;
  const last = G.findIndex(g => g.r === 'FOUND'), zoom = P(t, GT[9], GT[19] + .4, 'io3');
  for (let j = 0; j < N; j++) {
    const p = pos(j), ta = out[j]; let drop = 0, fade = 1;
    if (t >= ta) { const d = t - ta; drop = 4 * d * d + d * 1.5; fade = Math.max(0, 1 - d * 1.4) }
    const app = P(t, .1 + (j % NC) * .012 + Math.floor(j / NC) * .012, .5 + (j % NC) * .012 + Math.floor(j / NC) * .012, 'back');
    V.set(p.x, p.y - drop, p.z - drop * .6); SC.setScalar(Math.max(.001, app * fade)); M.compose(V, Q, SC); blocks.setMatrixAt(j, M);
    C.copy(cBlue);
    if (lin) { C.copy(j < scan ? cRd : j === scan ? new THREE.Color(0xffffff) : cDim) }
    if (t >= ta) C.copy(cRd);
    for (let i = 0; i < G.length; i++) if (t >= GT[i] && t < APPLY[i] + .15 && Math.floor((G[i].m - 1) / 1000) === j) C.set(0xffffff).multiplyScalar(1.15);
    if (j === TB && t >= GT[19] - .1) C.copy(cLi).multiplyScalar(1.3);
    blocks.setColorAt(j, C);
  }
  blocks.instanceMatrix.needsUpdate = true; blocks.instanceColor.needsUpdate = true;
  // frame the blocks still in play: rows of the current range, eased between guesses
  const fr = (lo, hi) => { const r0 = Math.floor((lo - 1) / 1000 / NC), r1 = Math.floor((hi - 1) / 1000 / NC); const y0 = pos(r0 * NC).y, y1 = pos(r1 * NC).y; const h = Math.abs(y0 - y1) + S; const cols = r0 === r1 ? (Math.floor((hi - 1) / 1000) - Math.floor((lo - 1) / 1000) + 1) : NC; const xc = r0 === r1 ? (pos(Math.floor((lo - 1) / 1000)).x + pos(Math.floor((hi - 1) / 1000)).x) / 2 : 0;
    return { x: xc, y: (y0 + y1) / 2, R: Math.max(5.5, Math.max(h / (2 * .325) / .42, cols * S / (2 * .183) / .7)) } };
  let st0 = fr(1, 1e6); for (let i = 0; i < G.length; i++) { if (G[i].r === 'FOUND' || t < APPLY[i]) break; const lo = G[i].r === 'HIGHER' ? G[i].m + 1 : G[i].lo, hi = G[i].r === 'LOWER' ? G[i].m - 1 : G[i].hi; const nx = fr(lo, hi), q = P(t, APPLY[i] + .1, APPLY[i] + .7, 'io'); st0 = { x: lerp(st0.x, nx.x, q), y: lerp(st0.y, nx.y, q), R: lerp(st0.R, nx.R, q) } }
  const a = Math.sin(t * .2) * .2; cam.position.set(st0.x + Math.sin(a) * st0.R * .25, st0.y + st0.R * .045, st0.R); cam.lookAt(st0.x, st0.y + st0.R * .045, 0); cam.updateMatrixWorld();
  composer.render();
}
function render(t) {
  F.frameStart(); const T = F.title; const show3d = t < wt(79) - .2; document.getElementById('c').style.opacity = show3d ? 1 : .12; draw3d(t);
  const mono = (s, size, col) => `<div class="m" style="font-weight:800;font-size:${size}px;color:${col};letter-spacing:-.02em">${s}</div>`;
  if (t < wt(10) - .1) T.innerHTML = mono('1 – 1,000,000', 110 * P(t, wt(5), wt(9) + .3, 'back'), CY) + `<div style="font-size:44px;opacity:${P(t, .3, .8)}">1,000 blocks · 1,000 numbers each</div>`;
  else if (t < wt(16) - .1) T.innerHTML = `<div style="font-size:${90 * P(t, wt(10) - .1, wt(10) + .3, 'back')}px;color:${WH}">HOW MANY GUESSES?</div>`;
  else if (t < wt(24) - .1) { const k = Math.max(0, Math.floor((t - wt(16) + .1) * 9)); T.innerHTML = `<div style="font-size:70px;color:${RD}">ONE BY ONE</div>` + mono(`${fmt(Math.min(k * 1000, 1e6))} checked`, 62, WH) }
  else if (t < wt(40) - .1) T.innerHTML = `<div style="font-size:64px">"<span style="color:${LI}">higher</span>" or "<span style="color:${RD}">lower</span>"?</div><div style="font-size:${130 * P(t, wt(33) - .1, wt(37) + .3, 'back')}px;color:${LI};line-height:1.1">≤ 20 GUESSES</div>`;
  else if (t < wt(79) - .2) {
    let i = -1; for (let k = 0; k < G.length; k++) if (t >= GT[k]) i = k;
    if (i < 0) T.innerHTML = `<div style="font-size:${80 * P(t, wt(40) - .1, wt(40) + .3, 'back')}px">GUESS THE <span style="color:${CY}">MIDDLE</span></div>`;
    else { const g = G[i], applied = t >= APPLY[i], lo = applied ? (g.r === 'HIGHER' ? g.m + 1 : g.lo) : g.lo, hi = applied ? (g.r === 'LOWER' ? g.m - 1 : g.hi) : g.hi; const left = g.r === 'FOUND' ? 1 : hi - lo + 1;
      const rc = g.r === 'HIGHER' ? LI : g.r === 'LOWER' ? RD : LI; const showR = t >= (i < 2 ? (i === 0 ? wt(46) - .1 : GT[1] + .5) : GT[i] + .1);
      T.style.top = '250px';
      T.innerHTML = `<div style="font-size:48px;color:#9fb8e8">GUESS ${i + 1}</div>` + mono(fmt(g.m), 120, WH) + `<div style="font-size:72px;color:${rc};opacity:${showR ? 1 : 0}">${g.r === 'FOUND' ? '✓ FOUND' : g.r + '!'}</div>`
        + `<div style="font-size:42px;color:#9fb8e8;margin-top:4px">numbers left: <span class="m" style="font-weight:800;color:${left === 1 ? LI : CY}">${fmt(left)}</span></div>` }
  }
  else if (t < wt(91) - .1) { const a = P(t, wt(79) - .2, wt(80) + .3, 'back'), b = P(t, wt(85), wt(90) + .3, 'back'); T.style.top = '520px';
    T.innerHTML = mono(`2<sup style="font-size:.5em">20</sup> = 1,048,576`, 96 * a, LI) + `<div style="font-size:${80 * b}px;margin-top:30px">&gt; <span class="m" style="color:${CY}">1,000,000</span></div><div style="font-size:44px;margin-top:30px;opacity:${b};color:#9fb8e8">so 20 halvings always leave one number</div>` }
  else if (t < wt(109) - .1) { T.style.top = '420px'; const a = P(t, wt(91) - .1, wt(93) + .3, 'back'), b = P(t, wt(94) - .1, wt(99) + .3, 'back'), c = P(t, wt(100), wt(108) + .3, 'back');
    T.innerHTML = `<div style="font-size:${110 * a}px;color:${LI}">BINARY SEARCH</div><div style="font-size:${60 * b}px;margin-top:40px">needs <span style="color:${CY}">SORTED</span> data</div>` + `<div style="margin-top:40px;opacity:${c}">${mono('≈ log₂(n) steps', 84 * c, LI)}</div>` }
  else if (t < wt(119) - .1) { const a = P(t, wt(109) - .1, wt(115) + .3), b = P(t, wt(116) - .1, wt(118) + .3); T.style.top = '440px';
    T.innerHTML = `<div style="font-size:56px;color:${RD}">LINEAR SEARCH</div>` + mono(fmt(1e6 * a), 120, RD) + `<div style="font-size:40px;color:#9fb8e8;margin-bottom:60px">checks (worst case)</div><div style="font-size:56px;color:${LI};opacity:${b}">BINARY SEARCH</div>` + mono(Math.round(20 * b), 120 * Math.max(.01, b), LI) + `<div style="font-size:40px;color:#9fb8e8;opacity:${b}">checks (worst case)</div>` }
  F.cta(t, LI); F.captions(t);
}
window.render = render; window.ready = true;
