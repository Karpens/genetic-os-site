import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const { W, H, P, lerp, wt, cl, el, txt, path } = F;
F.setPill('A-LEVEL ECONOMICS · MACRO');
F.ctaWord = 123; F.ctaText = 'MULTIPLIER';
const GOLD = '#ffc94d', EM = '#2ee6a6', RED = '#ff6b6b', SKY = '#7cc7ff';
Object.assign(F.KEY, { government: SKY, hundred: GOLD, million: GOLD, pounds: GOLD, hospital: SKY, grow: EM, more: EM, builders: EM, shops: EM, owners: EM, going: EM, leaks: RED, out: RED, saving: RED, taxes: RED, imports: RED, forty: RED, percent: GOLD, sixty: EM, spent: EM, thirty: GOLD, six: GOLD, twenty: GOLD, one: GOLD, point: GOLD, total: GOLD, fifty: GOLD, multiplier: GOLD, marginal: RED, propensity: RED, withdraw: RED, nought: RED, four: RED, five: GOLD, two: GOLD, bigger: RED, leakages: RED, smaller: RED });
F.setBg('radial-gradient(900px 1300px at 50% 40%,#0b3b33 0%,#06201c 58%,#020a08 100%)');
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.setClearColor(0, 0); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
const scene = new THREE.Scene(); const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
const cam = new THREE.PerspectiveCamera(36, W / H, 0.1, 200);
scene.add(new THREE.AmbientLight(0xffffff, .25)); const key = new THREE.DirectionalLight(0xfff4dd, 1.6); key.position.set(4, 8, 6); scene.add(key);
const floor = new THREE.Mesh(new THREE.CircleGeometry(14, 64), new THREE.MeshStandardMaterial({ color: 0x0b2a25, metalness: .6, roughness: .35 })); floor.rotation.x = -Math.PI / 2; scene.add(floor);
const grid = new THREE.GridHelper(28, 28, 0x2ee6a6, 0x1a5a4c); grid.material.transparent = true; grid.material.opacity = .25; grid.position.y = .002; scene.add(grid);
// hospital
const hosp = new THREE.Group(); scene.add(hosp);
const glass = new THREE.MeshPhysicalMaterial({ color: 0xbfeee0, metalness: .1, roughness: .08, transmission: .6, thickness: .5, clearcoat: 1 });
const main = new THREE.Mesh(new THREE.BoxGeometry(2.4, 3.2, 1.6), glass); main.position.y = 1.6; hosp.add(main);
const wing = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.6, 1.4), glass); wing.position.set(0, .8, .9); hosp.add(wing);
const crossM = new THREE.MeshStandardMaterial({ color: 0xff4d5e, emissive: 0xff2240, emissiveIntensity: 1.4 });
const c1 = new THREE.Mesh(new THREE.BoxGeometry(.9, .28, .1), crossM), c2 = new THREE.Mesh(new THREE.BoxGeometry(.28, .9, .1), crossM); c1.position.set(0, 2.5, .82); c2.position.copy(c1.position); hosp.add(c1, c2);
// bars for each round of spending
const ROUNDS = [...Array(22)].map((_, i) => 100 * Math.pow(0.6, i)); const U = 0.028; // world units per £m
const barMat = new THREE.MeshPhysicalMaterial({ color: 0xffc94d, metalness: .55, roughness: .22, clearcoat: 1, emissive: 0x8a5a00, emissiveIntensity: .25 });
const bars = ROUNDS.map((v, i) => { const mt = barMat.clone(); mt.color = new THREE.Color(i % 2 ? 0xffe08a : 0xf5a623); const m = new THREE.Mesh(new THREE.BoxGeometry(.7, 1, .7), mt); scene.add(m); return m });
const total = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1, 1.3), new THREE.MeshPhysicalMaterial({ color: 0x2ee6a6, metalness: .4, roughness: .2, clearcoat: 1, emissive: 0x0d6b4c, emissiveIntensity: .5 })); scene.add(total);
const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, cam)); composer.addPass(new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), .55, .5, .7)); composer.addPass(new OutputPass());
const proj = v => { const p = v.clone().project(cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H] };
const barX = i => -5.2 + i * 0.95;
function draw3d(t) {
  const hA = P(t, 0.2, 1.6, 'back') * (1 - P(t, 6.8, 7.3)); hosp.visible = hA > 0.01; hosp.scale.set(1, Math.max(.001, hA), 1);
  const barsOn = t >= wt(70) - 0.4; const stackP = P(t, wt(82) - .2, wt(88), 'io3');
  let cum = 0;
  bars.forEach((m, i) => { const v = ROUNDS[i], ta = i < 4 ? wt([70, 72, 74, 77][i]) - .1 : wt(77) + .5 + (i - 4) * .18; const g = P(t, ta, ta + .6, 'back');
    m.visible = barsOn && g > 0.001; const h = Math.max(.001, v * U * g);
    const x = lerp(barX(i), 3.6, stackP), y = lerp(h / 2, cum * U + h / 2, stackP); m.scale.set(lerp(1, 1.7, stackP), h, lerp(1, 1.7, stackP)); m.position.set(x, y, 0); cum += v * g });
  const tot = P(t, wt(88), wt(89) + .5); total.visible = false;
  // multiplier shrink at the end: bigger leakages
  // camera
  let cp = new THREE.Vector3(0, 4.2, 17), look = new THREE.Vector3(0, 1.9, 0);
  if (barsOn) { const q = P(t, wt(70) - .4, wt(70) + .6, 'io'); cp.lerp(new THREE.Vector3(-2.4, 3.0, 13), q); look.lerp(new THREE.Vector3(-3.5, 1.3, 0), q);
    const sq = P(t, wt(82) - .2, wt(88), 'io'); cp.lerp(new THREE.Vector3(6.2, 4.2, 17.5), sq); look.lerp(new THREE.Vector3(3.4, 3.5, 0), sq) }
  const a = Math.sin(t * .15) * .4; cp.applyAxisAngle(new THREE.Vector3(0, 1, 0), a * .3);
  cam.position.copy(cp); cam.lookAt(look); cam.updateMatrixWorld();
  composer.render();
  return { cum, top: proj(new THREE.Vector3(3.6, cum * U + .3, 0)), barTops: bars.map((m, i) => proj(new THREE.Vector3(m.position.x, m.position.y + m.scale.y / 2 + .25, 0))) };
}
// money flow chain (2D)
const NODES = [['GOVERNMENT', 1], ['BUILDERS', 22], ['SHOPS', 32], ['SHOP OWNERS', 34], ['…', 41]];
const NX = 540, NY0 = 470, ND = 190;
const TANKS = [['SAVING', 53, 230], ['TAXES', 54, 540], ['IMPORTS', 56, 850]];
function flow(t) {
  const a = P(t, wt(21) - .3, wt(21) + .2) * (1 - P(t, wt(57) - .3, wt(57))); if (a <= 0) return;
  NODES.forEach(([n, wi], i) => { const on = P(t, wt(wi) - .15, wt(wi) + .25, 'back'), y = NY0 + i * ND;
    if (on <= 0) return; el('rect', { x: NX - 230, y: y - 50, width: 460, height: 100, rx: 26, fill: 'rgba(16,60,52,.85)', stroke: i ? EM : SKY, 'stroke-width': 3, opacity: a * cl(on), filter: `drop-shadow(0 0 18px ${i ? '#2ee6a688' : '#7cc7ff88'})` });
    txt(NX, y + 16, n, 46 * Math.min(1, on), i ? EM : SKY, a, 'middle', 900);
    if (i > 0) { el('line', { x1: NX, y1: y - ND + 52, x2: NX, y2: y - 54, stroke: GOLD, 'stroke-width': 5, opacity: a * .6 });
      const money = [100, 60, 36, 21.6][i - 1]; if (money) txt(NX + 40, y - ND / 2 + 12, `£${money}m`, 38, GOLD, a * cl(on), 'start', 800);
      for (let k = 0; k < 3; k++) { const ph = ((t * .9 + k / 3) % 1); el('circle', { cx: NX, cy: y - ND + 52 + ph * (ND - 106), r: 9, fill: GOLD, opacity: a * cl(on) }) } } });
  // leakages to the tanks
  const la = P(t, wt(48) - .2, wt(51) + .3); if (la > 0) TANKS.forEach(([n, wi, x], k) => { const on = P(t, wt(wi) - .1, wt(wi) + .3, 'back'); const ty = 1390;
    el('rect', { x: x - 120, y: ty - 70, width: 240, height: 110, rx: 22, fill: 'rgba(80,20,24,.75)', stroke: RED, 'stroke-width': 3, opacity: a * cl(on) });
    const lvl = P(t, wt(wi), wt(64), 'lin'); el('rect', { x: x - 112, y: ty + 32 - 70 * lvl, width: 224, height: 70 * lvl + 0.1, rx: 16, fill: RED, opacity: a * .45 * cl(on) });
    txt(x, ty + 2, n, 38 * Math.min(1, on), '#ffd0d0', a, 'middle', 900);
    for (let i = 1; i < 4; i++) { const ph = ((t * .8 + k * .3 + i * .17) % 1), sx = NX + (k - 1) * 120, sy = NY0 + i * ND; el('circle', { cx: lerp(sx, x, ph), cy: lerp(sy, ty - 70, ph), r: 7, fill: RED, opacity: a * cl(on) * .9 }) } });
}
function render(t) {
  F.frameStart(); const T = F.title; const show3d = t < 7.0 || t >= wt(70) - 0.5;
  document.getElementById('c').style.opacity = show3d ? 1 : 0.18; const r = draw3d(t);
  if (t < wt(10) - .1) T.innerHTML = `<div style="font-size:${170 * P(t, wt(3) - .1, wt(5) + .3, 'back')}px;color:${GOLD};line-height:1">£100m</div><div style="font-size:64px;opacity:${P(t, wt(7), wt(9) + .3)}">FOR A NEW <span style="color:${SKY}">HOSPITAL</span></div>`;
  else if (t < wt(21) - .1) T.innerHTML = `<div style="font-size:${70 * P(t, wt(10) - .1, wt(10) + .3, 'back')}px">HOW MUCH DOES THE<br>ECONOMY GROW?</div><div style="font-size:${100 * P(t, wt(16) - .1, wt(16) + .3, 'back')}px;color:${EM}">MORE THAN £100m</div>`;
  else if (t < wt(57) - .1) { T.style.top = '230px'; T.innerHTML = t < wt(44) - .1 ? `<div style="font-size:60px">MONEY IS <span style="color:${EM}">SPENT AGAIN</span></div>` : `<div style="font-size:${60 * P(t, wt(44) - .1, wt(44) + .3, 'back')}px">EVERY ROUND: <span style="color:${RED}">LEAKAGES</span></div>` }
  else if (t < wt(70) - .5) { const a = P(t, wt(57) - .1, wt(58) + .3, 'back'), b = P(t, wt(64) - .1, wt(65) + .3);
    T.innerHTML = `<div style="font-size:64px;margin-bottom:30px">EACH ROUND</div>`;
    el('rect', { x: 120, y: 720, width: 840 * .4 * cl(a), height: 150, rx: 24, fill: RED }); txt(120 + 168, 818, '40% LEAKS', 50, '#2a0505', cl(a));
    el('rect', { x: 120 + 840 * .4 + 10, y: 720, width: (840 * .6 - 10) * cl(b), height: 150, rx: 24, fill: EM }); txt(120 + 336 + 250, 818, '60% SPENT', 50, '#03261c', cl(b)) }
  else {
    // round labels on bars
    const stackP = P(t, wt(82) - .2, wt(88), 'io3');
    if (stackP < 0.05) [100, 60, 36, 21.6].forEach((v, i) => { const ta = wt([70, 72, 74, 77][i]); const a = P(t, ta, ta + .3); if (a > 0) txt(r.barTops[i][0], r.barTops[i][1], `${v}`, 46, GOLD, a) });
    if (t >= wt(82) - .2 && t < wt(95) - .1) { const tot = Math.round(r.cum); txt(r.top[0], r.top[1] - 30, `£${tot}m`, 84, EM, P(t, wt(86), wt(87))); }
    if (t < wt(95) - .1) T.innerHTML = t < wt(82) - .2 ? `<div style="font-size:60px">ROUND BY ROUND <span style="color:${GOLD}">(£m)</span></div>` : `<div style="font-size:${84 * P(t, wt(82) - .1, wt(83) + .3, 'back')}px;position:relative;top:1020px">ADD THEM UP</div>`;
    else { const a = P(t, wt(95) - .1, wt(97) + .3, 'back'), b = P(t, wt(98) - .1, wt(105) + .3, 'back'), c = P(t, wt(106) - .1, wt(114) + .3, 'back'), d = P(t, wt(115) - .1, wt(122) + .3, 'back');
      T.style.top = '230px';
      T.innerHTML = `<div style="font-size:${90 * a}px;color:${GOLD}">THE MULTIPLIER</div>
        <div style="font-size:${70 * b}px;margin-top:10px">k = <span style="display:inline-block;vertical-align:middle;text-align:center;font-size:60px"><span style="display:block;border-bottom:4px solid #fff;padding:0 14px">1</span><span style="display:block;color:${RED}">MPW</span></span></div>
        <div style="font-size:${66 * c}px;margin-top:14px">= 1 ÷ <span style="color:${RED}">0.4</span> = <span style="color:${GOLD}">2.5</span></div>
        <div style="font-size:${50 * c}px;margin-top:10px;color:#bdeee0">£100m × 2.5 = <span style="color:${EM}">£250m</span></div>
        <div style="font-size:${52 * d}px;margin-top:18px;color:${RED}">bigger leakages → smaller k</div>`;
      document.getElementById('c').style.opacity = 0.15 }
  }
  flow(t);
  F.cta(t, GOLD); F.captions(t);
}
window.render = render; window.ready = true;
