import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const { W, H, P, lerp, wt, cl, el, txt } = F;
F.setPill('A-LEVEL BUSINESS · BREAK-EVEN');
F.ctaWord = 124; F.ctaText = 'PROFIT';
const BLU = '#5b9cff', ORG = '#ffa94d', GRN = '#4ee08a', RED = '#ff5b6e', GO = '#ffd45c', WH = '#fff', MUT = '#aab3cc', CAF = '#c8936a';
Object.assign(F.KEY, { hundred: GO, cups: GO, loses: RED, money: RED, fixed: BLU, costs: BLU, three: GO, pounds: GO, rent: BLU, machine: BLU, variable: ORG, cost: ORG, one: GO, pound: GO, beans: ORG, milk: ORG, sells: GRN, coffee: CAF, contributes: GO, two: GO, contribution: GO, unit: GO, divided: GO, fifty: GO, break: GRN, even: GRN, point: GRN, loss: RED, margin: GRN, safety: GRN, profit: GRN });
F.setBg('radial-gradient(1100px 1500px at 50% 45%,#1d1a2e 0%,#0e0c18 55%,#050409 100%)');
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.setClearColor(0, 0); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
const scene = new THREE.Scene(); const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
const cam = new THREE.PerspectiveCamera(36, W / H, .1, 200);
scene.add(new THREE.AmbientLight(0xffffff, .35)); const key = new THREE.DirectionalLight(0xffffff, 2); key.position.set(3, 5, 8); scene.add(key);
// ---------- hook: 100 coffee cups
const cupGeo = new THREE.LatheGeometry([new THREE.Vector2(0, 0), new THREE.Vector2(.09, 0), new THREE.Vector2(.115, .26), new THREE.Vector2(.12, .27), new THREE.Vector2(0, .27)], 24);
const lidGeo = new THREE.CylinderGeometry(.125, .12, .04, 24);
const cups = new THREE.Group(); scene.add(cups); const cupList = [];
for (let i = 0; i < 100; i++) { const g = new THREE.Group(); const c = new THREE.Mesh(cupGeo, new THREE.MeshStandardMaterial({ color: 0xf3ece2, roughness: .5 })); const sl = new THREE.Mesh(new THREE.CylinderGeometry(.118, .108, .08, 24, 1, true), new THREE.MeshStandardMaterial({ color: 0x8b5a3c, roughness: .8 })); sl.position.y = .14; const lid = new THREE.Mesh(lidGeo, new THREE.MeshStandardMaterial({ color: 0x2a2a2e, roughness: .4 })); lid.position.y = .29; g.add(c, sl, lid);
  g.position.set(((i % 10) - 4.5) * .36, 0, (Math.floor(i / 10) - 4.5) * .36); cups.add(g); cupList.push(g) }
cups.rotation.x = .55; cups.position.y = -.2; cups.scale.setScalar(.66);
// ---------- break-even chart (q cups 0..250, £0..800)
const X = q => -2.4 + q * .019, Y = m => -1.65 + m * .0045;
const chart = new THREE.Group(); scene.add(chart);
const gridMat = new THREE.LineBasicMaterial({ color: 0x6670a0, transparent: true, opacity: .35 });
{ const pts = []; for (let m = 0; m <= 800; m += 100) pts.push(new THREE.Vector3(X(0), Y(m), -.02), new THREE.Vector3(X(250), Y(m), -.02)); for (let q = 0; q <= 250; q += 50) pts.push(new THREE.Vector3(X(q), Y(0), -.02), new THREE.Vector3(X(q), Y(800), -.02)); chart.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), gridMat)) }
const panel = new THREE.Mesh(new THREE.PlaneGeometry(X(250) - X(0) + .5, Y(800) - Y(0) + .5), new THREE.MeshStandardMaterial({ color: 0x15142a, roughness: .6, transparent: true, opacity: .75 })); panel.position.set((X(0) + X(250)) / 2, (Y(0) + Y(800)) / 2, -.06); chart.add(panel);
function tube(f, col, r = .035) { const pts = []; for (let q = 0; q <= 250; q += 5) pts.push(new THREE.Vector3(X(q), Y(f(q)), 0)); const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 100, r, 12); const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: .55, roughness: .3, metalness: .2 })); m.userData.n = geo.index.count; geo.setDrawRange(0, 0); chart.add(m); return m }
const FC = q => 300, TC = q => 300 + q, TR = q => 3 * q;
const tFC = tube(FC, 0x5b9cff), tTC = tube(TC, 0xffa94d), tTR = tube(TR, 0x4ee08a);
function region(a, b, col) { const s = new THREE.Shape(); s.moveTo(X(a), Y(TC(a))); for (let q = a; q <= b; q += 5) s.lineTo(X(q), Y(TC(q))); for (let q = b; q >= a; q -= 5) s.lineTo(X(q), Y(TR(q))); const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); m.position.z = -.01; chart.add(m); return m }
const loss = region(0, 150, 0xff5b6e), prof = region(150, 250, 0x4ee08a);
const be = new THREE.Mesh(new THREE.SphereGeometry(.09, 24, 16), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffd45c, emissiveIntensity: 1.5 })); be.position.set(X(150), Y(450), .03); chart.add(be);
const bar = (q, a, b, col) => { const m = new THREE.Mesh(new THREE.BoxGeometry(.11, 1, .11), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: .7, transparent: true })); m.userData = { q, a, b }; chart.add(m); return m };
const lossBar = bar(100, 300, 400, 0xff5b6e), profBar = bar(200, 500, 600, 0x4ee08a);
const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, cam)); composer.addPass(new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), .35, .5, .8)); composer.addPass(new OutputPass());
const proj = (x, y, z = 0) => { const p = new THREE.Vector3(x, y, z).applyMatrix4(chart.matrixWorld).project(cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H] };
const T_CH = wt(15) - .3;
function setBar(m, t, t0) { const u = P(t, t0, t0 + .6, 'back'); const { q, a, b } = m.userData; const h = (Y(b) - Y(a)) * Math.max(.01, u); m.scale.y = h; m.position.set(X(q), Y(a) + h / 2, .02); m.visible = t >= t0 }
function draw3d(t) {
  // hook cups
  const cOut = P(t, T_CH - .3, T_CH + .5, 'io'); cups.visible = cOut < .99;
  cupList.forEach((g, i) => { const a = P(t, .05 + i * .012, .3 + i * .012, 'back'); g.scale.setScalar(Math.max(.01, a * (1 - cOut))); g.children[1].material.color.set(t > wt(11) - .1 ? 0x8b5a3c : 0x8b5a3c) });
  cups.rotation.y = Math.sin(t * .5) * .15;
  // chart
  const cIn = P(t, T_CH, T_CH + .8, 'o3'); chart.visible = cIn > .01; chart.scale.setScalar(lerp(.6, 1, cIn));
  chart.rotation.set(-.08 + Math.sin(t * .25) * .03, -.18 + Math.sin(t * .2) * .08, 0);
  tFC.geometry.setDrawRange(0, Math.floor(tFC.userData.n * P(t, wt(19) - .2, wt(23) + .4, 'io') / 6) * 6);
  tTC.geometry.setDrawRange(0, Math.floor(tTC.userData.n * P(t, wt(42) - .2, wt(45) + .6, 'io') / 6) * 6);
  tTR.geometry.setDrawRange(0, Math.floor(tTR.userData.n * P(t, wt(53) - .1, wt(58) + .6, 'io') / 6) * 6);
  const rg = P(t, wt(93), wt(95)); loss.material.opacity = .28 * rg; prof.material.opacity = .28 * rg;
  be.visible = t > wt(86) - .1; be.scale.setScalar((P(t, wt(86) - .1, wt(86) + .4, 'back') || .01) * (1 + .15 * Math.sin(t * 6)));
  setBar(lossBar, t, wt(96)); setBar(profBar, t, wt(108));
  cam.position.set(0, lerp(2.4, .5, P(t, T_CH - .3, T_CH + .9, 'io')), lerp(8.2, 16.8, P(t, T_CH - .3, T_CH + .9, 'io'))); cam.lookAt(0, lerp(-.2, .05, P(t, T_CH - .3, T_CH + .9, 'io')), 0); cam.updateMatrixWorld(); chart.updateMatrixWorld();
  composer.render();
}
const coin = (x, y, s, col, a) => { el('circle', { cx: x, cy: y, r: 34 * s, fill: col, opacity: a }); txt(x, y + 13 * s, '£', 38 * s, '#2a1d05', a) };
function render(t) {
  F.frameStart(); const T = F.title; T.style.textShadow = '0 4px 18px rgba(0,0,0,.8)'; draw3d(t); T.style.top = '250px';
  // chart labels
  const la = P(t, T_CH + .4, T_CH + 1); if (la > 0) {
    for (let m = 0; m <= 800; m += 200) { const [x, y] = proj(X(0), Y(m)); txt(x - 14, y + 10, '£' + m, 26, MUT, la, 'end', 700) }
    for (let q = 0; q <= 250; q += 50) { const [x, y] = proj(X(q), Y(0)); txt(x, y + 38, q, 26, q === 150 && t > wt(86) ? GRN : MUT, la, 'middle', 800) }
    const [ax, ay] = proj(X(250), Y(0)); txt(ax, ay + 72, 'cups per week', 26, MUT, la, 'end', 700);
    const lab = (f, s, col, a) => { if (a <= 0) return; const [x, y] = proj(X(250), Y(f(250))); txt(x - 6, y - 18, s, 30, col, a, 'end', 900) };
    lab(FC, 'fixed costs', BLU, P(t, wt(23), wt(23) + .4)); lab(TC, 'total costs', ORG, P(t, wt(45), wt(45) + .4)); lab(TR, 'revenue', GRN, P(t, wt(58), wt(58) + .4));
    if (t >= wt(29) - .1 && t < wt(37)) { const u = P(t, wt(31), wt(36), 'io'); const [x, y] = proj(X(1 + 249 * u), Y(300)); el('circle', { cx: x, cy: y, r: 14, fill: WH }); txt(x, y - 26, u < .5 ? '1 cup → £300' : '1,000 cups → still £300', 30, BLU, 1, u > .5 ? 'end' : 'start', 900) }
    if (t > wt(86) - .1) { const a = P(t, wt(86), wt(87)); const [x, y] = proj(X(150), Y(450)), [, y0] = proj(X(150), Y(0)); el('line', { x1: x, y1: y + 14, x2: x, y2: y0, stroke: GRN, 'stroke-width': 4, 'stroke-dasharray': '10 8', opacity: a }); txt(x - 20, y - 26, 'BREAK-EVEN', 32, GRN, a * (t < wt(124) ? 1 : 0), 'end', 900) }
    if (t > wt(93)) { const a = P(t, wt(93), wt(95)) * (t < wt(96) ? 1 : .6); let [x, y] = proj(X(55), Y(230)); txt(x, y, 'LOSS', 34, RED, a); [x, y] = proj(X(222), Y(700)); txt(x, y, 'PROFIT', 34, GRN, a) }
    if (t > wt(96)) { const a = P(t, wt(97), wt(98)); const [x, y] = proj(X(100), Y(350)); txt(x - 24, y + 12, '−£100', 40, RED, a, 'end', 900) }
    if (t > wt(108)) { const a = P(t, wt(121), wt(122)); const [x, y] = proj(X(200), Y(550)); txt(x - 24, y + 12, '+£100', 40, GRN, a, 'end', 900);
      const m = P(t, wt(113), wt(115)); if (m > 0) { const [x1, yb] = proj(X(150), Y(-175)), [x2] = proj(X(200), Y(-175)); el('path', { d: `M${x1} ${yb - 14} L${x1} ${yb} L${x2} ${yb} L${x2} ${yb - 14}`, stroke: GO, 'stroke-width': 5, fill: 'none', opacity: m }); txt((x1 + x2) / 2, yb + 40, 'margin of safety: 50', 30, GO, m) } } }
  // titles
  if (t < wt(15) - .1) T.innerHTML = `<div style="font-size:${100 * P(t, .05, .45, 'back')}px;color:${GO};line-height:1">100 CUPS SOLD</div><div style="font-size:${84 * P(t, wt(9) - .1, wt(12) + .3, 'back')}px;color:${RED}">…STILL A LOSS</div>`;
  else if (t < wt(37) - .1) T.innerHTML = `<div style="font-size:${62 * P(t, wt(15) - .1, wt(15) + .3, 'back')}px;color:${BLU}">FIXED COSTS</div><div style="font-size:${92 * P(t, wt(21) - .1, wt(23) + .3, 'back')}px">£300 / week</div><div style="font-size:${46 * P(t, wt(25) - .1, wt(28) + .3, 'back')}px;color:${MUT}">rent + machine</div>`;
  else if (t < wt(52) - .1) T.innerHTML = `<div style="font-size:${62 * P(t, wt(37) - .1, wt(37) + .3, 'back')}px;color:${ORG}">VARIABLE COST</div><div style="font-size:${84 * P(t, wt(44) - .1, wt(45) + .3, 'back')}px">£1 per cup</div><div style="font-size:${46 * P(t, wt(47) - .1, wt(51) + .3, 'back')}px;color:${MUT}">beans, milk, cup</div>`;
  else if (t < wt(59) - .1) T.innerHTML = `<div style="font-size:${62 * P(t, wt(52) - .1, wt(52) + .3, 'back')}px;color:${GRN}">PRICE</div><div style="font-size:${84 * P(t, wt(57) - .1, wt(58) + .3, 'back')}px">£3 per cup</div>`;
  else if (t < wt(74) - .1) { const a = P(t, wt(62) - .1, wt(64) + .3, 'back'); T.innerHTML = `<div style="font-size:${74 * a}px">£3 − £1 = <span style="color:${GO}">£2</span></div><div style="font-size:${56 * P(t, wt(70) - .1, wt(73) + .3, 'back')}px;color:${GO}">contribution per unit</div>`;
    for (let k = 0; k < 3; k++) { const s = P(t, wt(59) + k * .15, wt(59) + k * .15 + .3, 'back'); coin(420 + k * 120, 560, s, k === 0 ? ORG : GO, 1 - .55 * (k === 0 ? P(t, wt(62), wt(63)) : 0)) } }
  else if (t < wt(91) - .1) T.innerHTML = `<div style="font-size:${60 * P(t, wt(74) - .1, wt(74) + .3, 'back')}px">£300 ÷ £2 =</div><div style="font-size:${100 * P(t, wt(86) - .1, wt(90) + .3, 'back')}px;color:${GRN};line-height:1">150 CUPS</div>`;
  else if (t < wt(96) - .1) T.innerHTML = `<div style="font-size:${88 * P(t, wt(91) - .1, wt(91) + .3, 'back')}px;color:${GRN};line-height:1.02">BREAK-EVEN<br>POINT</div>`;
  else if (t < wt(108) - .1) T.innerHTML = `<div style="font-size:${60 * P(t, wt(96) - .1, wt(96) + .3, 'back')}px">at 100 cups:</div><div style="font-size:${84 * P(t, wt(103) - .1, wt(107) + .3, 'back')}px;color:${RED}">−£100 loss</div>`;
  else if (t < wt(124) - .1) T.innerHTML = `<div style="font-size:${60 * P(t, wt(108) - .1, wt(108) + .3, 'back')}px">at 200 cups:</div><div style="font-size:${56 * P(t, wt(113) - .1, wt(118) + .3, 'back')}px;color:${GO}">margin of safety = 50 cups</div><div style="font-size:${80 * P(t, wt(121) - .1, wt(123) + .3, 'back')}px;color:${GRN}">+£100 profit</div>`;
  F.cta(t, GRN); F.captions(t);
}
window.render = render; window.ready = true;
