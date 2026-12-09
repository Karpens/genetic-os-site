import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const { W, H, P, lerp, wt, cl, el, txt } = F;
F.setPill('A-LEVEL PSYCHOLOGY · SOCIAL INFLUENCE');
F.ctaWord = 152; F.ctaText = 'OBEY';
const AMB = '#ffb300', RED = '#ff3d3d', WH = '#f5f0e6', MUT = '#b9ae9c', OK = '#7fd1ae';
Object.assign(F.KEY, { 'four': RED, hundred: RED, fifty: RED, volt: RED, volts: RED, shock: RED, shocks: RED, lab: AMB, coat: AMB, milgram: AMB, "milgram's": AMB, forty: AMB, men: AMB, teacher: OK, teachers: OK, learner: AMB, actor: AMB, fake: OK, begged: RED, stop: RED, silent: RED, continue: AMB, requires: AMB, every: RED, single: RED, sixty: RED, five: RED, percent: RED, way: RED, obedience: AMB, ethical: AMB, deception: RED, protection: RED, harm: RED, right: RED, withdraw: RED, three: RED, fifteen: AMB });
F.setBg('radial-gradient(900px 1300px at 50% 40%,#2a2117 0%,#16110b 60%,#070504 100%)');
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.setClearColor(0, 0); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
const scene = new THREE.Scene(); const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
const cam = new THREE.PerspectiveCamera(36, W / H, 0.1, 200);
scene.add(new THREE.AmbientLight(0xffe0b2, .3)); const key = new THREE.SpotLight(0xffe7c2, 60, 40, .6, .5); key.position.set(0, 6, 7); scene.add(key); scene.add(key.target);
// the shock generator: 30 switches, 15 V to 450 V
const N = 30, SP = .36, X0 = -(N - 1) * SP / 2;
const body = new THREE.Mesh(new THREE.BoxGeometry(N * SP + .8, 1.9, 1.2), new THREE.MeshPhysicalMaterial({ color: 0x2b2b2b, roughness: .35, metalness: .4, clearcoat: .8 })); body.position.set(0, 0, -.6); scene.add(body);
const plate = new THREE.Mesh(new THREE.BoxGeometry(N * SP + .5, 1.5, .04), new THREE.MeshStandardMaterial({ color: 0x9e9e9e, metalness: .9, roughness: .3 })); plate.position.set(0, 0, .02); scene.add(plate);
const sw = [], lamps = [];
for (let i = 0; i < N; i++) { const x = X0 + i * SP;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .06, 24), new THREE.MeshStandardMaterial({ color: 0x212121, metalness: .7, roughness: .3 })); base.rotation.x = Math.PI / 2; base.position.set(x, -.25, .07); scene.add(base);
  const lever = new THREE.Mesh(new THREE.CylinderGeometry(.03, .04, .34, 16), new THREE.MeshStandardMaterial({ color: 0xe0e0e0, metalness: .9, roughness: .2 })); lever.geometry.translate(0, .17, 0); lever.position.set(x, -.25, .1); scene.add(lever); sw.push(lever);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(.07, 16, 12), new THREE.MeshStandardMaterial({ color: 0x5a1a10, emissive: 0xff3300, emissiveIntensity: 0 })); lamp.position.set(x, .35, .08); scene.add(lamp); lamps.push(lamp) }
const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, cam)); composer.addPass(new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), .7, .5, .6)); composer.addPass(new OutputPass());
const proj = v => { const p = v.clone().project(cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H] };
const LABELS = [['SLIGHT SHOCK', 0], ['MODERATE SHOCK', 4], ['STRONG SHOCK', 8], ['VERY STRONG SHOCK', 12], ['INTENSE SHOCK', 16], ['EXTREME INTENSITY SHOCK', 20], ['DANGER: SEVERE SHOCK', 24], ['XXX', 28]];
// how many switches are on at time t
function level(t) {
  if (t < 5.6) return Math.round(lerp(0, 30, P(t, .2, 3.1, 'io')));
  if (t < wt(55) - .1) return 0;
  if (t < wt(76) - .2) return Math.round(lerp(0, 3, P(t, wt(55) - .1, wt(60), 'io')));
  if (t < wt(87) - .2) return Math.round(lerp(3, 20, P(t, wt(76) - .2, wt(79) + .3, 'io')));
  if (t < wt(107) - .2) return Math.round(lerp(20, 21, P(t, wt(87) - .2, wt(88), 'io')));
  return 30;
}
function draw3d(t) {
  const n = level(t);
  sw.forEach((l, i) => { l.rotation.x = i < n ? -.9 : .5; lamps[i].material.emissiveIntensity = i < n ? 2.2 + (i >= 24 ? Math.abs(Math.sin(t * 9)) * 1.5 : 0) : 0 });
  // camera: wide hero, slide along the panel to the current switch, wide again
  const focusX = n ? X0 + (n - 1) * SP : 0; const wide = t < 5.6 || t >= wt(107) - .2;
  const fx = wide ? 0 : lerp(0, focusX * .85, .9), dist = wide ? 13.5 : 7.5; const a = Math.sin(t * .25) * .15;
  cam.position.set(fx + Math.sin(a) * dist * .3, 1.6, dist); cam.lookAt(fx, -.1, 0); cam.updateMatrixWorld(); key.target.position.set(fx, 0, 0);
  composer.render(); return n;
}
function person(x, y, s, col, o = 1) { el('circle', { cx: x, cy: y - 22 * s, r: 11 * s, fill: col, opacity: o }); el('path', { d: `M${x - 17 * s} ${y + 18 * s} Q${x - 17 * s} ${y - 8 * s} ${x} ${y - 8 * s} Q${x + 17 * s} ${y - 8 * s} ${x + 17 * s} ${y + 18 * s} Z`, fill: col, opacity: o }) }
function crowd(t, mode) { // 40 people, 8 x 5
  for (let i = 0; i < 40; i++) { const c = i % 8, r = Math.floor(i / 8); const x = 180 + c * 103, y = 820 + r * 120; const a = P(t, wt(27) + i * .02, wt(27) + .3 + i * .02, 'back');
    let col = '#8d8270'; if (mode >= 1) col = '#ff8a3d'; if (mode >= 2 && i < 26) col = RED; person(x, y, 1.3 * Math.min(1, a), col, cl(a)) } }
function render(t) {
  F.frameStart(); const T = F.title; const cv = document.getElementById('c');
  const show3d = t < 5.9 || (t >= wt(55) - .1 && t < wt(107) - .2); cv.style.opacity = show3d ? 1 : .12; const n = draw3d(t);
  const volts = n * 15;
  // voltage readout over the 3D panel
  if (show3d && t > .2) { el('rect', { x: 340, y: 1180, width: 400, height: 130, rx: 24, fill: 'rgba(20,14,8,.85)', stroke: volts >= 300 ? RED : AMB, 'stroke-width': 4 }); txt(540, 1270, `${volts} V`, 92, volts >= 300 ? RED : AMB, 1, 'middle', 900);
    const li = LABELS.filter(l => n > l[1]).pop(); if (li) txt(540, 1150, li[0], 40, li[1] >= 24 ? RED : WH, 1, 'middle', 900) }
  if (t < 5.9) T.innerHTML = `<div style="font-size:${68 * P(t, 0, .4, 'back')}px;line-height:1.1">WOULD YOU GIVE A STRANGER</div><div style="font-size:${150 * P(t, wt(6), wt(10) + .3, 'back')}px;color:${RED};line-height:1">450 V?</div><div style="font-size:52px;opacity:${P(t, wt(15), wt(19) + .3)}">…because a man in a <span style="color:${AMB}">lab coat</span> said so</div>`;
  else if (t < wt(29) - .1) { T.innerHTML = `<div style="font-size:${140 * P(t, wt(23), wt(23) + .4, 'back')}px;color:${AMB};line-height:1">1963</div><div style="font-size:62px;opacity:${P(t, wt(24), wt(25) + .3)}">STANLEY MILGRAM</div><div style="font-size:56px;color:${MUT};opacity:${P(t, wt(26), wt(28) + .3)}">40 men · Yale University</div>`; crowd(t, 0) }
  else if (t < wt(55) - .1) { // teacher / learner rooms
    const a = P(t, wt(29) - .1, wt(36) + .3), b = P(t, wt(37) - .1, wt(42) + .3), c = P(t, wt(45), wt(47) + .3);
    el('rect', { x: 90, y: 700, width: 420, height: 520, rx: 30, fill: 'rgba(127,209,174,.10)', stroke: OK, 'stroke-width': 4, opacity: a }); txt(300, 770, 'TEACHER', 54, OK, a); person(300, 1000, 3.2 * a + .01, OK, a); txt(300, 1170, 'the participant', 34, MUT, a, 'middle', 700);
    el('rect', { x: 570, y: 700, width: 420, height: 520, rx: 30, fill: 'rgba(255,179,0,.08)', stroke: AMB, 'stroke-width': 4, opacity: b }); txt(780, 770, 'LEARNER', 54, AMB, b); person(780, 1000, 3.2 * b + .01, AMB, b); txt(780, 1170, 'next room', 34, MUT, b, 'middle', 700);
    if (c > 0) { txt(780, 870, 'word pairs', 34, WH, c, 'middle', 800); }
    T.innerHTML = `<div style="font-size:${60 * P(t, wt(48) - .1, wt(54) + .3, 'back')}px">every wrong answer = <span style="color:${RED}">a shock</span></div>` }
  else if (t < wt(107) - .2) {
    if (t < wt(61) - .1) T.innerHTML = `<div style="font-size:${80 * P(t, wt(55) - .1, wt(55) + .3, 'back')}px;color:${AMB}">+15 V EACH TIME</div>`;
    else if (t < wt(76) - .2) T.innerHTML = `<div style="font-size:${66 * P(t, wt(61) - .1, wt(65) + .3, 'back')}px">THE LEARNER WAS <span style="color:${AMB}">AN ACTOR</span></div><div style="font-size:${66 * P(t, wt(66) - .1, wt(69) + .3, 'back')}px">THE SHOCKS WERE <span style="color:${OK}">FAKE</span></div><div style="font-size:${50 * P(t, wt(70) - .1, wt(75) + .3, 'back')}px;color:${RED}">the teachers didn't know</div>`;
    else if (t < wt(93) - .2) { const b1 = P(t, wt(82) - .1, wt(86) + .3, 'back'), b2 = P(t, wt(90) - .1, wt(92) + .3, 'back');
      T.innerHTML = `<div style="display:inline-block;background:${WH};color:#1a1208;border-radius:40px;padding:20px 40px;font-size:${64 * b1}px;transform:rotate(-2deg)">BANG! BANG!</div><div style="font-size:${44 * b1}px;color:${MUT}">on the wall</div>` + (b2 > 0 ? `<div style="margin-top:30px;display:inline-block;background:#3a2f22;color:${WH};border-radius:40px;padding:20px 60px;font-size:${70 * b2}px">…</div><div style="font-size:${50 * b2}px;color:${RED}">silence</div>` : '') }
    else { const q1 = P(t, wt(99) - .1, wt(100) + .3), q2 = P(t, wt(101) - .1, wt(106) + .3); const typed = (s, p) => s.slice(0, Math.floor(s.length * p));
      T.innerHTML = `<div style="font-size:42px;color:${MUT}">THE EXPERIMENTER</div><div style="font-size:62px;color:${AMB};margin-top:14px;font-style:italic">"${typed('Please continue.', q1)}"</div><div style="font-size:54px;color:${AMB};margin-top:14px;font-style:italic">"${typed('The experiment requires that you continue.', q2)}"</div>` } }
  else if (t < wt(130) - .1) { const all = t >= wt(107) - .2, six = t >= wt(118) - .1;
    crowd(t + 99, six ? 2 : 1); T.style.top = '330px';
    T.innerHTML = six ? `<div style="font-size:${170 * P(t, wt(118) - .1, wt(120) + .3, 'back')}px;color:${RED};line-height:1">65%</div><div style="font-size:60px">went all the way to <span style="color:${RED}">450 V</span></div><div style="font-size:44px;color:${MUT}">26 of 40</div>`
      : `<div style="font-size:${150 * P(t, wt(107) - .2, wt(109) + .3, 'back')}px;color:#ff8a3d;line-height:1">100%</div><div style="font-size:60px">went to at least <span style="color:#ff8a3d">300 V</span></div>` }
  else if (t < wt(152) - .1) { T.style.top = '330px'; const cards = [['DECEPTION', 143, 'told the shocks were real'], ['PROTECTION FROM HARM', 144, 'many were extremely stressed'], ['RIGHT TO WITHDRAW', 149, 'prods pushed them to continue']];
    T.innerHTML = `<div style="font-size:${84 * P(t, wt(130) - .1, wt(136) + .3, 'back')}px;color:${AMB}">A CLASSIC ON OBEDIENCE</div><div style="font-size:${56 * P(t, wt(137) - .1, wt(142) + .3, 'back')}px;margin-top:20px">but the <span style="color:${RED}">ethical issues</span>…</div>`
      + cards.map(([h, w, s2]) => { const a = P(t, wt(w) - .1, wt(w) + .35, 'back'); return `<div style="margin:26px auto 0;max-width:860px;padding:26px 30px;border-radius:28px;background:rgba(255,61,61,.12);border:3px solid ${RED};opacity:${cl(a)};transform:scale(${.8 + .2 * cl(a)})"><div style="font-size:54px;color:${RED}">${h}</div><div style="font-size:36px;color:${WH};font-weight:600">${s2}</div></div>` }).join('') }
  F.cta(t, AMB); F.captions(t);
}
window.render = render; window.ready = true;
