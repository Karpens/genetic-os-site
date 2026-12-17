import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const { W, H, P, lerp, wt, cl, el, txt } = F;
F.setPill('GCSE COMPUTER SCIENCE · DATA REPRESENTATION');
F.ctaWord = 129; F.ctaText = 'BINARY';
const CY = '#3fe0ff', GO = '#ffd45c', RD = '#ff5b6e', GR = '#6ff0a8', WH = '#fff', MUT = '#8f9ab8';
Object.assign(F.KEY, { thousand: GO, twenty: GO, three: GO, fingers: CY, bit: CY, down: MUT, zero: MUT, up: CY, one: CY, value: GO, doubling: GO, five: GO, four: GO, nineteen: GO, sixteen: GO, two: GO, power: GO, ten: GO, minus: GO, byte: GR, eight: GR, bits: GR, hundred: GR, fifty: GR, six: GR, overflows: RD });
F.setBg('radial-gradient(1100px 1400px at 50% 50%,#0d1a33 0%,#070c1a 55%,#020308 100%)');
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.setClearColor(0, 0); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene(); const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
const cam = new THREE.PerspectiveCamera(34, W / H, .1, 200);
scene.add(new THREE.AmbientLight(0x8899cc, .3)); const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(2, 6, 6); scene.add(key);
// 10 "fingers" = bits; index 0 = least significant (rightmost)
const N = 10, SP = .52; const xOf = i => (N - 1) / 2 * SP - i * SP;
const base = new THREE.Mesh(new THREE.BoxGeometry(N * SP + .4, .16, 1.1), new THREE.MeshPhysicalMaterial({ color: 0x0e1426, roughness: .2, metalness: .5, clearcoat: 1 })); base.position.y = -.08; scene.add(base);
const fingers = []; for (let i = 0; i < N; i++) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(.17, .8, 8, 24), new THREE.MeshStandardMaterial({ color: 0x2a3350, emissive: 0x3fe0ff, emissiveIntensity: 0, roughness: .35, metalness: .3 })); m.position.set(xOf(i), .25, 0); scene.add(m); fingers.push(m) }
const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, cam)); const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), .35, .4, .75); composer.addPass(bloom); composer.addPass(new OutputPass());
const proj = (x, y, z = 0) => { const p = new THREE.Vector3(x, y, z).project(cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H] };
// what number is shown at time t (and an optional per-bit override for the overflow)
const T_HOOKEND = wt(12) - .2, T_OVF = wt(123);
function numAt(t) {
  if (t < T_HOOKEND) return Math.round(1023 * Math.pow(P(t, .3, T_HOOKEND - .4, 'lin'), 1.6));
  if (t < wt(25) - .1) return 0; if (t < wt(35) - .1) return 1;
  if (t < wt(53) - .1) { let n = 0; const ts = [39, 42, 44, 45, 46, 47, 48, 49, 50, 51]; ts.forEach((w, i) => { if (t >= wt(w) - .1) n = (1 << (i + 1)) - 1 }); return n }
  if (t < wt(64) - .1) return 0; if (t < wt(69) - .1) return t < wt(66) - .1 ? 0 : t < wt(68) - .1 ? 4 : 5;
  if (t < wt(76) - .1) return t < wt(71) - .1 ? 0 : t < wt(73) - .1 ? 16 : t < wt(75) - .1 ? 18 : 19;
  if (t < wt(95) - .1) return 1023;
  if (t < T_OVF) return 255;
  return 0;
}
const isByte = t => t >= wt(97) - .1;
function draw3d(t) {
  const n = numAt(t); const byte = isByte(t);
  fingers.forEach((m, i) => { const on = (n >> i) & 1; const k = m.userData.k ?? 0; const target = on ? 1 : 0; const kk = k + (target - k) * .35; m.userData.k = kk;
    let up = on; if (t >= T_OVF && t < T_OVF + 1.6 && i <= 8) { const ripple = P(t, T_OVF + i * .09, T_OVF + i * .09 + .15); up = i < 8 ? 1 - ripple : ripple * (1 - P(t, T_OVF + 1.0, T_OVF + 1.3)) }
    const fade = byte && i >= 8 && !(t >= T_OVF && i === 8) ? .25 : 1;
    m.position.y = lerp(-.05, .42, up); m.material.emissiveIntensity = up * .8 * fade; m.material.emissive.set(i === 8 && t >= T_OVF ? 0xff5b6e : 0x3fe0ff); m.material.color.set(up ? 0xbff4ff : 0x2a3350); m.material.opacity = fade; m.material.transparent = fade < 1 });
  const ang = Math.sin(t * .35) * .18; cam.position.set(Math.sin(ang) * 15.5, 4.6, Math.cos(ang) * 15.5); cam.lookAt(0, .1, 0); cam.updateMatrixWorld();
  composer.render(); return n;
}
const VAL = i => 1 << i;
function render(t) {
  F.frameStart(); const T = F.title; T.style.textShadow = '0 4px 18px rgba(0,0,0,.8)'; const n = draw3d(t); const byte = isByte(t); T.style.top = '250px';
  // place values under the fingers
  const tsv = [39, 42, 44, 45, 46, 47, 48, 49, 50, 51];
  for (let i = 0; i < N; i++) { const a = t >= T_HOOKEND ? P(t, wt(tsv[i]) - .1, wt(tsv[i]) + .25, 'back') : 0; const [x, y] = proj(xOf(i), -.2, .6); const on = (n >> i) & 1; const dim = byte && i >= 8 && t < T_OVF ? .3 : 1;
    if (a > 0) txt(x, y + 46, VAL(i), 34 * a, on ? GO : MUT, dim, 'middle', 900);
    const [bx, by] = proj(xOf(i), 1.25, 0); txt(bx, by - 10, on ? '1' : '0', 44, on ? CY : MUT, dim * (t > .2 ? 1 : 0), 'middle', 900) }
  // decimal readout
  const dec = (s, col = WH) => el('text', { x: 540, y: 1360, 'font-family': 'I', 'font-weight': 900, 'font-size': 120, fill: col, 'text-anchor': 'middle' }, s);
  if (t < T_HOOKEND) dec(n.toLocaleString('en-GB'), GO);
  else if (t >= wt(53) - .1 && t < wt(95) - .1) { const sum = []; for (let i = N - 1; i >= 0; i--) if ((n >> i) & 1) sum.push(VAL(i)); if (sum.length && sum.length < 5) txt(540, 1215, sum.join(' + '), 60, CY, 1, 'middle', 900); dec(n.toLocaleString('en-GB'), GO) }
  else if (t >= wt(95) - .1 && t < T_OVF) { txt(540, 1215, '11111111', 60, GR, 1, 'middle', 900); dec(t >= wt(111) - .1 ? '255' : '0 – 255', GR) }
  else if (t >= T_OVF && t < F.wt(129) - .1) { txt(540, 1215, '255 + 1 =', 56, MUT, 1, 'middle', 800); dec(t > T_OVF + 1.1 ? '0 ?!' : '256', t > T_OVF + 1.1 ? RD : WH) }
  // titles
  if (t < T_HOOKEND) T.innerHTML = `<div style="font-size:${92 * P(t, .05, .45, 'back')}px;line-height:1">COUNT TO <span style="color:${GO}">1,023</span></div><div style="font-size:${60 * P(t, wt(9) - .1, wt(11) + .3, 'back')}px;color:${CY}">on 10 fingers</div>`;
  else if (t < wt(17) - .1) T.innerHTML = `<div style="font-size:${70 * P(t, T_HOOKEND, T_HOOKEND + .35, 'back')}px">how computers count</div>`;
  else if (t < wt(28) - .1) T.innerHTML = `<div style="font-size:${66 * P(t, wt(17) - .1, wt(17) + .3, 'back')}px">each finger = <span style="color:${CY}">1 bit</span></div><div style="font-size:${56 * P(t, wt(22) - .1, wt(24) + .3, 'back')}px;color:${MUT}">down = 0</div><div style="font-size:${56 * P(t, wt(25) - .1, wt(27) + .3, 'back')}px;color:${CY}">up = 1</div>`;
  else if (t < wt(53) - .1) T.innerHTML = `<div style="font-size:${60 * P(t, wt(28) - .1, wt(34) + .3, 'back')}px">each has a <span style="color:${GO}">value</span></div><div style="font-size:${64 * P(t, wt(50) - .1, wt(52) + .3, 'back')}px;color:${GO}">×2 each time</div>`;
  else if (t < wt(64) - .1) T.innerHTML = `<div style="font-size:${62 * P(t, wt(53) - .1, wt(57) + .3, 'back')}px">add the fingers<br>that are <span style="color:${CY}">up</span></div>`;
  else if (t < wt(76) - .1) T.innerHTML = `<div style="font-size:${80 * P(t, wt(64) - .1, wt(64) + .3, 'back')}px;color:${GO}">${t < wt(69) - .1 ? '5 = 4 + 1' : '19 = 16 + 2 + 1'}</div>`;
  else if (t < wt(95) - .1) T.innerHTML = `<div style="font-size:${66 * P(t, wt(76) - .1, wt(80) + .3, 'back')}px">all 10 up</div><div style="font-size:${74 * P(t, wt(88) - .1, wt(94) + .3, 'back')}px;color:${GO}">2¹⁰ − 1 = 1,023</div>`;
  else if (t < wt(116) - .1) T.innerHTML = `<div style="font-size:${74 * P(t, wt(97) - .1, wt(98) + .3, 'back')}px;color:${GR}">1 BYTE = 8 BITS</div><div style="font-size:${58 * P(t, wt(101) - .1, wt(107) + .3, 'back')}px">2⁸ = <span style="color:${GR}">256 values</span></div>`;
  else if (t < F.wt(129) - .1) T.innerHTML = `<div style="font-size:${62 * P(t, wt(116) - .1, wt(122) + .3, 'back')}px">full byte + 1…</div><div style="font-size:${88 * P(t, wt(125) - .1, wt(125) + .35, 'back')}px;color:${RD}">OVERFLOW</div>`;
  F.cta(t, CY); F.captions(t);
}
window.render = render; window.ready = true;
