import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const { W, H, P, lerp, wt, cl, el, txt, path } = F;
F.setPill('A-LEVEL PHYSICS · QUANTUM');
F.ctaWord = 130; F.ctaText = 'PHOTON';
Object.assign(F.KEY, { zinc: '#9fb4c8', red: '#ff4d4d', nothing: '#ff4d4d', ultraviolet: '#b77bff', instantly: '#40dcff', electrons: '#40dcff', electron: '#40dcff', einstein: '#ffd60a', photons: '#b77bff', photon: '#b77bff', "photon's": '#b77bff', h: '#ffd60a', f: '#ffd60a', work: '#ff9f1c', function: '#ff9f1c', threshold: '#ff9f1c', frequency: '#ff9f1c', kinetic: '#40dcff', phi: '#ff9f1c', minus: '#ffd60a', faster: '#ff4d4d', not: '#ff4d4d', straight: '#ffd60a', line: '#ffd60a', gradient: '#ffd60a', "planck's": '#ffd60a', constant: '#ffd60a', escapes: '#ff4d4d', brighter: '#ffd60a' });
F.setBg('radial-gradient(900px 1200px at 50% 42%,#16204a 0%,#080c1f 62%,#03040b 100%)');
// ---------- three ----------
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.setClearColor(0, 0); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene(); const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
const cam = new THREE.PerspectiveCamera(38, W / H, 0.1, 100);
scene.add(new THREE.AmbientLight(0xffffff, 0.25)); const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(4, 6, 6); scene.add(key);
// zinc plate
const plate = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.32, 3.2), new THREE.MeshStandardMaterial({ color: 0xa9b8c8, metalness: 0.95, roughness: 0.28 })); plate.position.y = -0.16; scene.add(plate);
const edge = new THREE.Mesh(new THREE.BoxGeometry(5.24, 0.05, 3.24), new THREE.MeshBasicMaterial({ color: 0x6f86ff })); edge.position.y = 0.005; scene.add(edge); edge.material.transparent = true; edge.material.opacity = .35;
// lamp
const lampG = new THREE.Group(); scene.add(lampG); lampG.position.set(-1.7, 5.4, 0.6);
const body = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.62, 1.1, 48, 1, true), new THREE.MeshStandardMaterial({ color: 0x20263f, metalness: .8, roughness: .35, side: THREE.DoubleSide })); lampG.add(body);
const lens = new THREE.Mesh(new THREE.CircleGeometry(0.6, 48), new THREE.MeshBasicMaterial({ color: 0xff3030 })); lens.rotation.x = Math.PI / 2; lens.position.y = -0.55; lampG.add(lens);
lampG.lookAt(0, -10, 0); lampG.rotateX(Math.PI / 2 * 0); // aim later per frame
const target = new THREE.Vector3(0.4, 0, 0);
// photons and electrons
const NPH = 700, NEL = 400;
const phMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffffff }), NPH); scene.add(phMesh);
const elMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshStandardMaterial({ color: 0x40dcff, emissive: 0x2fb8ff, emissiveIntensity: 1.6, metalness: .2, roughness: .3 }), NEL); scene.add(elMesh);
const flashMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .55 }), NPH); scene.add(flashMesh);
let s = 77; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
const RED = new THREE.Color(0xff3535), UV = new THREE.Color(0xb36bff);
// emission schedule: [t0, t1, rate per s, kind]
const SEG = [[0.6, 6.1, 11, 'red'], [6.35, 9.8, 2.6, 'uv'], [19.0, 19.05, 1, 'uv1'], [35.0, 36.0, 2.4, 'uv'], [36.0, 40.4, 10, 'uv']];
const ph = []; for (const [a, b, r, k] of SEG) for (let te = a; te < b && ph.length < NPH; te += 1 / r) { const hx = (rnd() - .5) * 4.2, hz = (rnd() - .5) * 2.4; const ang = rnd() * Math.PI * 2, up = 0.55 + rnd() * .4;
  ph.push({ te, k, hit: new THREE.Vector3(k === 'uv1' ? 0.2 : hx, 0, k === 'uv1' ? 0.3 : hz), ed: new THREE.Vector3(Math.cos(ang) * (1 - up), up, Math.sin(ang) * (1 - up)).normalize() }) }
const SPEED = 7.5, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), SC = new THREE.Vector3();
const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, cam)); const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 1.0, 0.55, 0.2); composer.addPass(bloom); composer.addPass(new OutputPass());
const lampPos = () => lampG.position.clone().add(new THREE.Vector3(0.25, -0.5, 0));
function draw3d(t) {
  // camera: slow orbit, push in for the single-photon moment
  const a = -0.35 + 0.012 * t, close = P(t, 18.7, 19.4, 'io') * (1 - P(t, 21.0, 21.6, 'io'));
  const R = lerp(17.5, 10.5, close); cam.position.set(Math.sin(a) * R, lerp(5.2, 3.0, close), Math.cos(a) * R); cam.lookAt(lerp(-0.3, -0.2, close), lerp(1.7, 1.9, close), 0); cam.updateMatrixWorld();
  const uvOn = t >= 6.2 && t < 12 || t >= 18.8 && t < 21.5 || t >= 34.9; lens.material.color.copy(uvOn ? UV : RED).multiplyScalar(t >= 35.9 ? 1.6 : 1);
  lampG.lookAt(target); lampG.rotateX(-Math.PI / 2);
  const L = lampPos(); let n = 0, ne = 0, nf = 0, count = 0;
  for (const p of ph) {
    const dist = L.distanceTo(p.hit), th = p.te + dist / (p.k === 'uv1' ? 4.2 : SPEED);
    if (t >= p.te && t < th) { const u = (t - p.te) / (th - p.te); V.lerpVectors(L, p.hit, u); const dir = p.hit.clone().sub(L).normalize(); Q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      const r = p.k === 'uv1' ? 0.11 : 0.06; SC.set(r, r * 3.2, r); M.compose(V, Q, SC); phMesh.setMatrixAt(n, M); phMesh.setColorAt(n, (p.k === 'red' ? RED : UV).clone().multiplyScalar(2.2)); n++ }
    if (t >= th && t < th + 0.25) { const q = (t - th) / 0.25; SC.setScalar(0.05 + q * 0.32); M.compose(p.hit, new THREE.Quaternion(), SC); flashMesh.setMatrixAt(nf, M); flashMesh.setColorAt(nf, (p.k === 'red' ? RED : UV).clone().multiplyScalar(2 * (1 - q))); nf++ }
    if (p.k !== 'red' && t >= th) { count++; const age = t - th; if (age < 3.2 && ne < NEL) { V.copy(p.hit).addScaledVector(p.ed, age * (p.k === 'uv1' ? 1.4 : 2.1)); SC.setScalar(p.k === 'uv1' ? 0.1 : 0.075); M.compose(V, Q.identity(), SC); elMesh.setMatrixAt(ne++, M) } }
  }
  phMesh.count = n; elMesh.count = ne; flashMesh.count = nf; for (const m of [phMesh, elMesh, flashMesh]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true }
  composer.render(); return count;
}
// ---------- 2D overlays ----------
const EV = 90, ySurf = 600, PHI = 4.3; // energy diagram scale
function energyDiagram(t, hf, t0, color, label) {
  const a = P(t, t0, t0 + 0.5); const x0 = 180, x1 = 900, yb = ySurf + PHI * EV;
  el('rect', { x: x0, y: ySurf, width: x1 - x0, height: 520, rx: 26, fill: 'rgba(159,180,200,.10)', stroke: 'rgba(159,180,200,.35)', 'stroke-width': 3, opacity: a });
  txt(x0 + 24, ySurf + 50, 'INSIDE THE METAL', 30, '#9fb4c8', a, 'start', 800);
  el('line', { x1: 120, y1: ySurf, x2: 960, y2: ySurf, stroke: '#fff', 'stroke-width': 4, opacity: a }); txt(960, ySurf - 18, 'free (E = 0)', 30, '#cfd6ff', a, 'end', 700);
  el('line', { x1: x0 + 40, y1: yb, x2: x1 - 40, y2: yb, stroke: '#40dcff', 'stroke-width': 5, opacity: a });
  // work function bracket
  const wa = P(t, t0 + 0.4, t0 + 0.9); el('path', { d: `M300 ${yb} L280 ${yb} L280 ${ySurf} L300 ${ySurf}`, fill: 'none', stroke: '#ff9f1c', 'stroke-width': 5, opacity: wa });
  txt(262, (yb + ySurf) / 2 - 10, 'φ', 64, '#ff9f1c', wa, 'end'); txt(262, (yb + ySurf) / 2 + 34, '4.3 eV', 28, '#ff9f1c', wa, 'end', 700);
  // photon arrow and electron
  const pa = P(t, t0 + 1.0, t0 + 1.8, 'io'), top = yb - hf * EV * pa, ex = 640;
  if (pa > 0) { el('line', { x1: ex - 110, y1: yb, x2: ex - 110, y2: top, stroke: color, 'stroke-width': 10, 'stroke-linecap': 'round' }); txt(ex - 135, (yb + top) / 2, label, 46, color, 1, 'end') }
  let ey = yb; if (hf < PHI) { const up = P(t, t0 + 1.1, t0 + 1.9, 'o3'), dn = P(t, t0 + 2.2, t0 + 3.0, 'i2'); ey = yb - hf * EV * up * (1 - dn) }
  else { const up = P(t, t0 + 1.1, t0 + 2.2, 'io'); ey = lerp(yb, top - 40, up) }
  el('circle', { cx: ex, cy: ey, r: 22, fill: '#40dcff', filter: 'drop-shadow(0 0 14px #40dcff)' }); txt(ex, ey + 9, '−', 30, '#05233a', 1);
  return { yb, top };
}
function graph(t, t0) {
  const X = f => 160 + f * 380, Y = e => 980 - e * 72; const a = P(t, t0, t0 + 0.5);
  el('line', { x1: X(0), y1: Y(-4.8), x2: X(0), y2: Y(4.2), stroke: '#cfd6ff', 'stroke-width': 4, opacity: a }); el('line', { x1: X(0), y1: Y(0), x2: X(2.15), y2: Y(0), stroke: '#cfd6ff', 'stroke-width': 4, opacity: a });
  txt(X(2.1), Y(0) + 50, 'frequency f', 32, '#cfd6ff', a, 'end', 700); txt(X(0) + 16, Y(4.2) + 8, 'max kinetic energy', 32, '#cfd6ff', a, 'start', 700);
  const k = 4.136, f0 = PHI / k, pts = [1.25, 1.45, 1.65, 1.85];
  pts.forEach((f, i) => { const pa = P(t, t0 + 0.6 + i * 0.35, t0 + 0.9 + i * 0.35, 'back'); if (pa > 0) el('circle', { cx: X(f), cy: Y(k * f - PHI), r: 14 * pa, fill: '#ffd60a', filter: 'drop-shadow(0 0 10px #ffd60a)' }) });
  const lp = P(t, wt(114) - 0.1, wt(115) + 0.5, 'io'); if (lp > 0) { const fa = lerp(f0, 2.05, lp); el('line', { x1: X(f0), y1: Y(0), x2: X(fa), y2: Y(k * fa - PHI), stroke: '#ffd60a', 'stroke-width': 8, 'stroke-linecap': 'round', filter: 'drop-shadow(0 0 12px #ffd60a)' }) }
  const ga = P(t, wt(117) - 0.1, wt(117) + 0.4); if (ga > 0) { el('path', { d: `M${X(1.4)} ${Y(k * 1.4 - PHI)} L${X(1.8)} ${Y(k * 1.4 - PHI)} L${X(1.8)} ${Y(k * 1.8 - PHI)}`, fill: 'none', stroke: '#40dcff', 'stroke-width': 5, 'stroke-dasharray': '10 8', opacity: ga }); txt(X(1.75), Y(k * 1.4 - PHI) + 60, 'gradient = h', 46, '#40dcff', ga, 'middle') }
  const fa2 = P(t, wt(123) - 0.1, wt(123) + 0.4); if (fa2 > 0) { el('circle', { cx: X(f0), cy: Y(0), r: lerp(0, 30, fa2), fill: 'none', stroke: '#ff9f1c', 'stroke-width': 6 }); txt(X(f0), Y(0) + 70, 'f₀ threshold', 42, '#ff9f1c', fa2) ;
    el('line', { x1: X(0), y1: Y(-PHI), x2: X(f0), y2: Y(0), stroke: '#ffd60a', 'stroke-width': 4, 'stroke-dasharray': '12 10', opacity: fa2 * .7 }); txt(X(0) + 24, Y(-PHI) + 12, '−φ', 42, '#ff9f1c', fa2, 'start') }
}
function render(t) {
  F.frameStart();
  const dim3d = t >= 9.7 && t < 18.7 ? 0.12 : t >= 21.2 && t < 34.9 ? 0.12 : t >= 40.3 ? 0.08 : 1;
  const cv = document.getElementById('c'); cv.style.opacity = dim3d;
  const count = draw3d(t);
  const T = F.title;
  // A/B: hook typography + electron counter
  if (t < 9.7) {
    if (t > wt(12) - 0.1 && t < 6.0) { T.innerHTML = `<div style="font-size:${150 * P(t, wt(12) - 0.1, wt(12) + 0.3, 'back')}px;color:#ff4d4d">NOTHING.</div>` }
    if (t < 6.0) txt(540, 520, 'RED LIGHT · VERY BRIGHT', 40, '#ff6b6b', P(t, 0.5, 1.0), 'middle', 800);
    if (t >= 6.2) txt(540, 520, 'ULTRAVIOLET · DIM', 40, '#c9a0ff', P(t, 6.2, 6.6), 'middle', 800);
    if (t > wt(14) - 0.1) { txt(540, 1440, `ELECTRONS EMITTED: ${count}`, 46, count ? '#40dcff' : '#ff4d4d', P(t, wt(14) - 0.1, wt(14) + 0.3), 'middle', 900) }
    if (t > wt(27) - 0.1) { T.style.top = '360px'; T.innerHTML = `<div style="font-size:${120 * P(t, wt(27) - 0.1, wt(27) + 0.3, 'back')}px;color:#40dcff">INSTANTLY</div>` }
  }
  // C: classical physics fails
  if (t >= wt(28) - 0.1 && t < wt(33) - 0.1) { const a = P(t, wt(28) - 0.1, wt(28) + 0.3, 'back'); T.style.top = '620px';
    T.innerHTML = `<div style="font-size:${92 * a}px;line-height:1.05">CLASSICAL<br>PHYSICS</div><div style="font-size:${300 * P(t, wt(30), wt(30) + 0.35, 'back')}px;color:#ff4d4d;line-height:1">✕</div>` }
  // D: 1905, Einstein, photon wave packet, E = hf
  if (t >= wt(33) - 0.1 && t < 18.8) { const a = P(t, wt(33) - 0.1, wt(33) + 0.5); T.style.top = '420px';
    const yr = Math.round(lerp(1800, 1905, P(t, wt(33), wt(33) + 1.0, 'o3')));
    if (t < wt(36) - 0.1) T.innerHTML = `<div style="font-size:220px;color:#ffd60a;opacity:${a}">${yr}</div><div style="font-size:90px;opacity:${P(t, wt(34) - 0.1, wt(34) + 0.3)}">EINSTEIN</div>`;
    else { // photon packet
      const pp = P(t, wt(36) - 0.1, wt(36) + 0.5), cx = lerp(-200, 540, P(t, wt(36), wt(41) + 0.3, 'o3')); const pts = [];
      for (let x = -330; x <= 330; x += 4) pts.push([cx + x, 860 + Math.sin(x / 22) * 110 * Math.exp(-Math.pow(x / 170, 2))]);
      el('path', { d: path(pts), fill: 'none', stroke: '#b77bff', 'stroke-width': 9, 'stroke-linecap': 'round', filter: 'drop-shadow(0 0 16px #b77bff)', opacity: pp });
      txt(cx, 1060, 'ONE PHOTON', 52, '#d6b8ff', P(t, wt(40), wt(41) + 0.3), 'middle', 900);
      const eq = P(t, wt(44) - 0.1, wt(45) + 0.3, 'back'); if (eq > 0) { T.style.top = '420px'; T.innerHTML = `<div style="font-size:${170 * eq}px;line-height:1">E = <span style="color:#ffd60a">hf</span></div><div style="font-size:40px;margin-top:22px;color:#cfd6ff;opacity:${P(t, wt(48), wt(48) + 0.4)}">h = Planck's constant · f = frequency</div>` } } }
  // E: one photon, one electron
  if (t >= 18.8 && t < 21.3) { T.style.top = '330px'; T.innerHTML = `<div style="font-size:${84 * P(t, wt(49) - 0.1, wt(49) + 0.3, 'back')}px;line-height:1.1"><span style="color:#b77bff">1 PHOTON</span> → <span style="color:#40dcff">1 ELECTRON</span></div>` }
  // F/G: energy diagram
  if (t >= 21.3 && t < 35.0) {
    if (t < wt(72) - 0.1) { energyDiagram(t, 1.8, 21.3, '#ff4d4d', 'hf'); T.style.top = '330px'; T.innerHTML = `<div style="font-size:66px;opacity:${P(t, wt(60), wt(60) + 0.3)}"><span style="color:#ff4d4d">hf</span> &lt; <span style="color:#ff9f1c">φ</span></div><div style="font-size:52px;color:#ff4d4d;opacity:${P(t, wt(66), wt(66) + 0.3)}">NO ESCAPE</div>`;
      if (t > wt(68)) { const k = Math.floor((t - wt(68)) * 9); for (let i = 0; i < Math.min(k, 14); i++) txt(760 + (i % 5) * 40, 1060 - Math.floor(i / 5) * 40, '↑', 40, '#ff4d4d', 0.8) } }
    else { const d = energyDiagram(t, 6.2, wt(72) - 0.1, '#b77bff', 'hf');
      const ka = P(t, wt(80) - 0.1, wt(80) + 0.4); if (ka > 0) { el('path', { d: `M820 ${ySurf} L840 ${ySurf} L840 ${d.top} L820 ${d.top}`, fill: 'none', stroke: '#40dcff', 'stroke-width': 5, opacity: ka }); txt(860, (ySurf + d.top) / 2 + 14, 'Eₖ', 52, '#40dcff', ka, 'start') }
      T.style.top = '330px'; T.innerHTML = `<div style="font-size:66px;opacity:${P(t, wt(72) - 0.1, wt(72) + 0.3)}"><span style="color:#b77bff">hf</span> &gt; <span style="color:#ff9f1c">φ</span></div>`;
      const eq = P(t, wt(82) - 0.1, wt(82) + 0.4, 'back'); if (eq > 0) { const hi = j => t >= wt(j) - 0.05 ? 1 : 0.25;
        txt(540, 1300, '', 10, '#fff'); const g = el('text', { x: 540, y: 1300, 'font-family': 'I', 'font-weight': 900, 'font-size': 96 * eq, 'text-anchor': 'middle', fill: '#fff' });
        const parts = [['Eₖ(max)', '#40dcff', 82], [' = ', '#fff', 85], ['hf', '#ffd60a', 86], [' − ', '#fff', 88], ['φ', '#ff9f1c', 89]];
        for (const [s2, c, j] of parts) { const sp = document.createElementNS(F.NS, 'tspan'); sp.setAttribute('fill', c); sp.setAttribute('opacity', hi(j)); sp.textContent = s2; g.appendChild(sp) } } }
  }
  // H: brightness
  if (t >= 35.0 && t < 40.3) { T.style.top = '330px';
    const r1 = P(t, wt(93), wt(93) + 0.3), r2 = P(t, wt(96), wt(96) + 0.3), r3 = P(t, wt(101), wt(101) + 0.3, 'back');
    T.innerHTML = `<div style="font-size:${80 * P(t, wt(90) - 0.1, wt(90) + 0.3, 'back')}px;color:#ffd60a">BRIGHTER LIGHT</div>
      <div style="font-size:50px;margin-top:26px;text-align:left;display:inline-block">
      <div style="opacity:${r1}">photons per second <span style="color:#40dcff">↑</span></div>
      <div style="opacity:${r2}">electrons per second <span style="color:#40dcff">↑</span></div>
      <div style="opacity:${r3}">max kinetic energy <span style="color:#ff4d4d">= same</span></div></div>` }
  // I: graph
  if (t >= 40.3 && t < wt(130) - 0.1) { graph(t, 40.3); T.style.top = '300px'; T.innerHTML = `<div style="font-size:56px;opacity:${P(t, 40.3, 40.8)}">Eₖ(max) <span style="color:#cfd6ff">vs</span> f</div>` }
  F.cta(t, '#b77bff');
  F.captions(t);
}
window.render = render; window.ready = true;
