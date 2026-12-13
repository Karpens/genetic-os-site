import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const { W, H, P, lerp, wt, cl, el, txt } = F;
F.setPill('GCSE BIOLOGY · INFECTION & RESPONSE');
F.ctaWord = 103; F.ctaText = 'GERM';
const GR = '#5ef08a', RD = '#ff4d5e', BL = '#4fc3ff', GO = '#ffd45c', WH = '#fff', MUT = '#b3bdd9';
Object.assign(F.KEY, { resistant: RD, bacterium: RD, survives: RD, twelve: GO, hours: GO, billions: GO, antibiotic: BL, resistance: RD, identical: GO, random: GO, mutations: GO, few: RD, killed: GR, survive: RD, reproduce: RD, divide: GO, twenty: GO, minutes: GO, strain: RD, spreads: RD, fast: RD, natural: GO, selection: GO, mrsa: RD, several: RD, antibiotics: BL, viral: GO, infections: GO, exactly: GR, prescribed: GR });
F.setBg('radial-gradient(1100px 1400px at 50% 48%,#10263a 0%,#08121f 55%,#03060b 100%)');
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.setClearColor(0, 0); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene(); const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
const cam = new THREE.PerspectiveCamera(36, W / H, .1, 200);
scene.add(new THREE.AmbientLight(0x9fc8ff, .5)); const key = new THREE.DirectionalLight(0xffffff, 1.8); key.position.set(3, 8, 5); scene.add(key);
// petri dish
const RD_ = 2.6;
const dish = new THREE.Group(); scene.add(dish);
const glass = new THREE.MeshStandardMaterial({ color: 0xdff4ff, roughness: .3, metalness: 0, transparent: true, opacity: .14, side: THREE.DoubleSide });
dish.add(new THREE.Mesh(new THREE.CylinderGeometry(RD_ + .08, RD_ + .08, .35, 96, 1, true), glass));
const base = new THREE.Mesh(new THREE.CylinderGeometry(RD_ + .08, RD_ + .08, .03, 96), glass); base.position.y = -.17; dish.add(base);
const agar = new THREE.Mesh(new THREE.CylinderGeometry(RD_, RD_, .12, 96), new THREE.MeshStandardMaterial({ color: 0x3a2a14, roughness: .75, transparent: true, opacity: .9 })); agar.position.y = -.1; dish.add(agar);
const rim = new THREE.Mesh(new THREE.TorusGeometry(RD_ + .08, .02, 8, 128), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x88ccff, emissiveIntensity: .4 })); rim.rotation.x = Math.PI / 2; rim.position.y = .17; dish.add(rim);
// antibiotic wave (a flat ring of blue spreading over the agar)
const wave = new THREE.Mesh(new THREE.CircleGeometry(1, 96), new THREE.MeshBasicMaterial({ color: 0x3aa8ff, transparent: true, opacity: 0, depthWrite: false })); wave.rotation.x = -Math.PI / 2; wave.position.y = -.03; dish.add(wave);
const drop = new THREE.Mesh(new THREE.SphereGeometry(.16, 24, 16), new THREE.MeshPhysicalMaterial({ color: 0x4fc3ff, roughness: .05, transmission: .4, emissive: 0x1a6fff, emissiveIntensity: .8 })); dish.add(drop);

// slots: well-spaced random points in the dish
let sd = 7331; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
const SLOTS = []; { let tries = 0; while (SLOTS.length < 400 && tries < 60000) { tries++; const r = Math.sqrt(rnd()) * (RD_ - .2), a = rnd() * Math.PI * 2; const p = [Math.cos(a) * r, Math.sin(a) * r]; if (SLOTS.every(q => (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 > .2 * .2)) SLOTS.push(p) } }
const near = (p, free) => { let b = -1, bd = 1e9; for (const i of free) { const d = (SLOTS[i][0] - p[0]) ** 2 + (SLOTS[i][1] - p[1]) ** 2; if (d < bd) { bd = d; b = i } } return b };
// growth tree: starting cells double each generation into the nearest free slots
function grow(start, t0, gen, nGen) { const cells = start.map(s => ({ s, born: -1, par: s })); const free = new Set(SLOTS.keys()); start.forEach(s => free.delete(s));
  for (let g = 0; g < nGen; g++) { const tb = t0 + g * gen; const cur = cells.slice(); for (const c of cur) { if (!free.size) break; const n = near(SLOTS[c.s], free); free.delete(n); cells.push({ s: n, born: tb + rnd() * gen * .6, par: c.s }) } } return cells }
// hook colony: 1 resistant cell -> 256
let c0 = 0; { let bd = 1e9; SLOTS.forEach((p, i) => { const d = p[0] ** 2 + p[1] ** 2; if (d < bd) { bd = d; c0 = i } }) }
const HOOK = grow([c0], .5, .42, 8);
// main population: 300 cells, 3 resistant
const POP = []; const order = [...SLOTS.keys()].sort(() => rnd() - .5).slice(0, 300); const RES = [order[17], order[123], order[260]];
order.forEach(s => POP.push({ s, res: RES.includes(s), kill: 0 }));
const T_AB = wt(38) - .2, T_WAVE = T_AB + .7;
POP.forEach(c => { const r = Math.hypot(...SLOTS[c.s]); c.kill = T_WAVE + r / RD_ * 2.0 + rnd() * .5 });
const T_G0 = wt(51), GEN = (wt(68) - wt(51)) / 7;
const REG = grow(RES, T_G0, GEN, 7);
const rot = SLOTS.map(() => rnd() * Math.PI);
// instanced bacteria
const MAXI = 420; const bac = new THREE.InstancedMesh(new THREE.CapsuleGeometry(.06, .15, 6, 12), new THREE.MeshStandardMaterial({ roughness: .4, metalness: .05, emissive: 0x000000, emissiveIntensity: 0 }), MAXI); bac.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAXI * 3), 3); scene.add(bac);
const halo = new THREE.InstancedMesh(new THREE.RingGeometry(.2, .26, 32), new THREE.MeshBasicMaterial({ color: 0xff4d5e, transparent: true, opacity: .9, side: THREE.DoubleSide, depthWrite: false }), 3); scene.add(halo);
const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, cam)); composer.addPass(new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), .3, .4, .85)); composer.addPass(new OutputPass());
const proj = (x, y, z) => { const p = new THREE.Vector3(x, y, z).project(cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H] };
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), POS = new THREE.Vector3(), SC = new THREE.Vector3(), HID = new THREE.Matrix4().makeScale(0, 0, 0);
const cG = new THREE.Color(0x3ee070), cR = new THREE.Color(0xff3347), cD = new THREE.Color(0x4a4f57);
const T_POP = wt(14) - .2;
function put(i, x, z, a, s, col) { E.set(Math.PI / 2, 0, a); Q.setFromEuler(E); POS.set(x, 0, z); SC.setScalar(s); M.compose(POS, Q, SC); bac.setMatrixAt(i, M); bac.setColorAt(i, col) }
function drawColony(cells, t, i0) { let n = 0; for (const c of cells) { if (t < c.born) continue; const k = c.born < 0 ? 1 : P(t, c.born, c.born + .35, 'back'); const a = SLOTS[c.par], b = SLOTS[c.s];
  const x = lerp(a[0], b[0], c.born < 0 ? 1 : P(t, c.born, c.born + .4, 'io')), z = lerp(a[1], b[1], c.born < 0 ? 1 : P(t, c.born, c.born + .4, 'io')); put(i0 + n, x, z, rot[c.s] + Math.sin(t * 2 + c.s) * .15, Math.max(.01, k), cR); n++ } return n }
function draw3d(t) {
  let n = 0; const popIn = P(t, T_POP, T_POP + .8, 'back'), hookOut = 1 - P(t, T_POP - .5, T_POP);
  if (t < T_POP) n = drawColony(HOOK, t, 0);
  else { for (const c of POP) { const [x, z] = SLOTS[c.s]; let s = popIn * P(t, T_POP + Math.hypot(x, z) * .25, T_POP + Math.hypot(x, z) * .25 + .4, 'back'); let col = c.res ? cR : cG;
      if (!c.res && t > c.kill) { const d = P(t, c.kill, c.kill + .6); col = cG.clone().lerp(cD, d); s *= 1 - P(t, c.kill + .3, c.kill + 1.1) }
      if (c.res && t < wt(26)) col = cG; // before the mutation reveal they look the same
      if (s > .01) put(n++, x, z, rot[c.s] + Math.sin(t * 2 + c.s) * .15, s, col) }
    if (t >= T_G0) { const born = REG.filter(c => c.born >= 0); for (const c of born) { if (t < c.born) continue; const k = P(t, c.born, c.born + .35, 'back'); const a = SLOTS[c.par], b = SLOTS[c.s]; const u = P(t, c.born, c.born + .4, 'io'); put(n++, lerp(a[0], b[0], u), lerp(a[1], b[1], u), rot[c.s], Math.max(.01, k), cR) } } }
  for (let i = n; i < MAXI; i++) bac.setMatrixAt(i, HID);
  bac.count = MAXI; bac.instanceMatrix.needsUpdate = true; bac.instanceColor.needsUpdate = true;
  // halos on the 3 mutants
  const ha = t >= wt(26) && t < wt(51) ? P(t, wt(29), wt(29) + .4) : 0; RES.forEach((s, i) => { const [x, z] = SLOTS[s]; E.set(-Math.PI / 2, 0, 0); Q.setFromEuler(E); POS.set(x, .02, z); SC.setScalar(ha > 0 ? (1 + .15 * Math.sin(t * 6)) * ha : 0); M.compose(POS, Q, SC); halo.setMatrixAt(i, M) }); halo.instanceMatrix.needsUpdate = true;
  // antibiotic
  drop.visible = t > T_AB - .1 && t < T_WAVE + .1; drop.position.set(0, lerp(2.5, 0, P(t, T_AB - .1, T_WAVE, 'i2')), 0);
  const wr = P(t, T_WAVE, T_WAVE + 2.4, 'o3'); wave.scale.setScalar(Math.max(.01, wr * RD_)); wave.material.opacity = t > T_WAVE ? .32 * (1 - P(t, wt(47), wt(52))) : 0;
  // camera: close on the single cell in the hook, then the whole dish
  const q = P(t, T_POP - .6, T_POP + .8, 'io'), hz = P(t, 0, 4.5, 'io');
  const ang = .2 + t * .03; const d = lerp(lerp(2.4, 4.4, hz), 10.4, q), hgt = lerp(lerp(2.6, 5.2, hz), 12.2, q);
  cam.position.set(Math.sin(ang) * d, hgt, Math.cos(ang) * d); cam.lookAt(0, .75 * q, 0); cam.updateMatrixWorld();
  composer.render(); return n;
}
const card = (y, ok, a, head, sub) => `<div style="margin:${y}px auto 0;max-width:900px;padding:24px 30px;border-radius:28px;background:${ok ? 'rgba(94,240,138,.12)' : 'rgba(255,77,94,.12)'};border:3px solid ${ok ? GR : RD};opacity:${cl(a)};transform:scale(${.8 + .2 * cl(a)})"><div style="font-size:50px;color:${ok ? GR : RD}">${ok ? '✓' : '✗'} ${head}</div><div style="font-size:34px;color:${WH};font-weight:600">${sub}</div></div>`;
function render(t) {
  F.frameStart(); const T = F.title; T.style.textShadow = '0 4px 18px rgba(0,0,0,.75)'; const n = draw3d(t);
  T.style.top = '250px';
  if (t < T_POP - .2) { const g = Math.min(8, Math.max(0, Math.floor((t - .5) / .42) + 1)); const cnt = 2 ** g;
    T.innerHTML = `<div style="font-size:${90 * P(t, .05, .45, 'back')}px;color:${RD};line-height:1.05">1 SURVIVOR</div><div style="font-size:${48 * P(t, wt(4) - .1, wt(6) + .3, 'back')}px;color:${MUT}">in ideal conditions: ×2 every 20 min</div>`;
    if (t > .5 && t < wt(7) - .1) { txt(540, 1390, cnt.toLocaleString('en-GB'), 110, RD, 1); txt(540, 1440, 'bacteria', 36, MUT, 1, 'middle', 800) }
    if (t >= wt(7) - .1) { const a = P(t, wt(7) - .1, wt(7) + .3, 'back'); txt(540, 1330, '12 h = 36 divisions', 52 * a, GO, 1); txt(540, 1420, '2³⁶ ≈ 69 BILLION', 84 * P(t, wt(13) - .1, wt(13) + .3, 'back'), RD, 1) } }
  else if (t < wt(19) - .1) T.innerHTML = `<div style="font-size:${90 * P(t, wt(16) - .1, wt(17) + .3, 'back')}px;line-height:1.02"><span style="color:${BL}">ANTIBIOTIC</span><br><span style="color:${RD}">RESISTANCE</span></div>`;
  else if (t < wt(25) - .1) T.innerHTML = `<div style="font-size:${64 * P(t, wt(20) - .1, wt(22) + .3, 'back')}px">a population of bacteria…</div><div style="font-size:${70 * P(t, wt(23) - .1, wt(24) + .3, 'back')}px;color:${GO}">isn't identical</div>`;
  else if (t < T_AB - .1) T.innerHTML = `<div style="font-size:${64 * P(t, wt(25) - .1, wt(26) + .3, 'back')}px;color:${GO}">random mutations</div><div style="font-size:${64 * P(t, wt(29) - .1, wt(32) + .3, 'back')}px">→ a few are <span style="color:${RD}">resistant</span></div>`;
  else if (t < wt(47) - .1) T.innerHTML = `<div style="font-size:${74 * P(t, T_AB, T_AB + .4, 'back')}px;color:${BL}">+ ANTIBIOTIC</div><div style="font-size:${62 * P(t, wt(41) - .1, wt(46) + .3, 'back')}px">non-resistant bacteria <span style="color:${GR}">killed</span></div>`;
  else if (t < wt(54) - .1) T.innerHTML = `<div style="font-size:${66 * P(t, wt(48) - .1, wt(51) + .3, 'back')}px"><span style="color:${RD}">resistant</span> ones survive</div><div style="font-size:${66 * P(t, wt(52) - .1, wt(53) + .3, 'back')}px;color:${RD}">…and reproduce</div>`;
  else if (t < wt(69) - .1) { T.innerHTML = `<div style="font-size:${62 * P(t, wt(54) - .1, wt(56) + .3, 'back')}px">divide every <span style="color:${GO}">20 min</span></div><div style="font-size:${62 * P(t, wt(63) - .1, wt(67) + .3, 'back')}px;color:${RD}">resistant strain spreads</div>`;
    const a = P(t, wt(54), wt(55)); const red = n - POP.filter(c => !c.res && t <= c.kill + 1.1).length; T.innerHTML += `<div style="font-size:56px;color:${WH};opacity:${a}">${Math.max(3, red)} resistant</div>` }
  else if (t < wt(76) - .1) T.innerHTML = `<div style="font-size:${92 * P(t, wt(70) - .1, wt(71) + .3, 'back')}px;color:${GO};line-height:1.02">NATURAL<br>SELECTION</div><div style="font-size:${56 * P(t, wt(72) - .1, wt(75) + .3, 'back')}px">in real time</div>`;
  else if (t < wt(84) - .1) T.innerHTML = `<div style="font-size:${110 * P(t, wt(78) - .1, wt(78) + .3, 'back')}px;color:${RD}">MRSA</div><div style="font-size:${56 * P(t, wt(79) - .1, wt(83) + .3, 'back')}px">resistant to <span style="color:${RD}">several antibiotics</span></div>`;
  else if (t < wt(103) - .1) { T.style.top = '240px'; T.innerHTML = `<div style="font-size:${64 * P(t, wt(84) - .1, wt(87) + .3, 'back')}px">TO SLOW IT DOWN</div>` + card(26, false, P(t, wt(88) - .1, wt(88) + .35, 'back'), 'no antibiotics for viruses', 'e.g. colds and flu: antibiotics don\'t work on them') + card(22, true, P(t, wt(96) - .1, wt(96) + .35, 'back'), 'take exactly as prescribed', 'follow the doctor\'s instructions') }
  F.cta(t, RD); F.captions(t);
}
window.render = render; window.ready = true;
