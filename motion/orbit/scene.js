import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
const { W, H, P, lerp, wt, cl, el, txt } = F;
F.setPill('A-LEVEL PHYSICS · GRAVITATIONAL FIELDS');
F.ctaWord = 117; F.ctaText = 'ORBIT';
const CY = '#5fd3ff', GO = '#ffd45c', RD = '#ff5b6e', GR = '#6ff0a8', WH = '#fff', MUT = '#aab6d8';
Object.assign(F.KEY, { falling: RD, twenty: GO, eight: GO, thousand: GO, kilometres: GO, hour: GO, never: CY, ground: CY, four: GO, hundred: GO, gravity: RD, ninety: RD, percent: RD, float: CY, cannonball: GO, sideways: GO, faster: GO, further: GO, fast: GO, enough: GO, curves: CY, falls: RD, orbit: GR, iss: CY, minutes: GO, centripetal: RD, force: RD, together: CY, free: GR, fall: GR, zero: RD });
F.setBg('radial-gradient(1200px 1600px at 50% 60%,#0b1330 0%,#050816 55%,#010205 100%)');
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.setClearColor(0, 0); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(36, W / H, .005, 400);
scene.add(new THREE.AmbientLight(0x334466, .35)); const sun = new THREE.DirectionalLight(0xfff4e0, 2.6); sun.position.set(5, 6, 6); scene.add(sun);
let sd = 99; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
// stars
{ const g = new THREE.BufferGeometry(), p = []; for (let i = 0; i < 1800; i++) { const u = rnd() * 2 - 1, a = rnd() * Math.PI * 2, r = 120; p.push(Math.sqrt(1 - u * u) * Math.cos(a) * r, u * r, Math.sqrt(1 - u * u) * Math.sin(a) * r) } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: .35, sizeAttenuation: true, transparent: true, opacity: .8 }))) }
// procedural Earth texture
function earthTex() { const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#0d3b7a'); g.addColorStop(.5, '#1565c0'); g.addColorStop(1, '#0d3b7a'); x.fillStyle = g; x.fillRect(0, 0, 1024, 512);
  x.filter = 'blur(5px)'; const blobs = [[180, 170, 120], [250, 330, 80], [520, 160, 140], [560, 300, 90], [760, 190, 130], [820, 360, 60], [430, 80, 60]];
  for (const [cx, cy, r] of blobs) for (let i = 0; i < 70; i++) { const a = rnd() * Math.PI * 2, d = Math.pow(rnd(), .7) * r; x.fillStyle = rnd() < .7 ? `rgba(${60 + rnd() * 40 | 0},${130 + rnd() * 40 | 0},${60 + rnd() * 30 | 0},.85)` : `rgba(${150 + rnd() * 40 | 0},${120 + rnd() * 30 | 0},${70},.85)`; x.beginPath(); x.ellipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d * .7, 14 + rnd() * 26, 10 + rnd() * 18, rnd() * 3, 0, Math.PI * 2); x.fill() }
  x.filter = 'none'; x.fillStyle = '#e8f1ff'; x.fillRect(0, 0, 1024, 22); x.fillRect(0, 490, 1024, 22); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t }
function cloudTex() { const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d'); x.filter = 'blur(4px)'; for (let i = 0; i < 700; i++) { x.fillStyle = `rgba(255,255,255,${.05 + rnd() * .12})`; x.beginPath(); x.ellipse(rnd() * 1024, 40 + rnd() * 432, 6 + rnd() * 26, 3 + rnd() * 7, (rnd() - .5) * .6, 0, Math.PI * 2); x.fill() } return new THREE.CanvasTexture(c) }
const RE = 2;
const earth = new THREE.Mesh(new THREE.SphereGeometry(RE, 128, 64), new THREE.MeshStandardMaterial({ map: earthTex(), roughness: .75, metalness: 0 })); const earthG = new THREE.Group(); earthG.rotation.x = .9; scene.add(earthG); earthG.add(earth);
const clouds = new THREE.Mesh(new THREE.SphereGeometry(RE * 1.006, 96, 48), new THREE.MeshStandardMaterial({ map: cloudTex(), transparent: true, depthWrite: false })); earthG.add(clouds);
const atmo = new THREE.Mesh(new THREE.SphereGeometry(RE * 1.08, 64, 32), new THREE.ShaderMaterial({ transparent: true, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: 'varying vec3 n; void main(){ n = normalize(normalMatrix*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: 'varying vec3 n; void main(){ float i = pow(0.75 - dot(n, vec3(0,0,1.)), 3.0); gl_FragColor = vec4(0.3,0.65,1.0,1.0)*i*1.6; }' })); scene.add(atmo);
// ISS model (tiny, to-scale orbit radius)
const iss = new THREE.Group(); scene.add(iss);
{ const m = c => new THREE.MeshStandardMaterial({ color: c, metalness: .6, roughness: .35 });
  const truss = new THREE.Mesh(new THREE.BoxGeometry(.11, .006, .006), m(0xcfd6e0)); iss.add(truss);
  for (const s of [-1, 1]) for (const k of [0, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.034, .001, .012), new THREE.MeshStandardMaterial({ color: 0x8a6a2a, metalness: .8, roughness: .3, emissive: 0x332200, emissiveIntensity: .4 })); p.position.set(s * (.035 + k * .022), 0, .01); iss.add(p); const p2 = p.clone(); p2.position.z = -.01; iss.add(p2) }
  const mod = new THREE.Mesh(new THREE.CylinderGeometry(.005, .005, .06, 12), m(0xffffff)); mod.rotation.x = Math.PI / 2; iss.add(mod); }
const R_ISS = RE * (6371 + 400) / 6371;
const orbitLine = new THREE.Mesh(new THREE.TorusGeometry(R_ISS, .004, 6, 256), new THREE.MeshBasicMaterial({ color: 0x5fd3ff, transparent: true, opacity: 0 })); scene.add(orbitLine);
// Newton's cannon (not to scale): mountain on top, cannonball trajectories in the x-y plane
const MT = .55, R0 = RE + MT, GM = 10; const vc = Math.sqrt(GM / R0);
const mountain = new THREE.Mesh(new THREE.ConeGeometry(.32, MT + .1, 32), new THREE.MeshStandardMaterial({ color: 0x8d7b68, roughness: .9 })); mountain.position.y = RE + MT / 2 - .03; scene.add(mountain);
const snow = new THREE.Mesh(new THREE.ConeGeometry(.1, .16, 32), new THREE.MeshStandardMaterial({ color: 0xffffff })); snow.position.y = RE + MT - .02; scene.add(snow);
function traj(v) { const pts = []; let x = 0, y = R0, vx = v, vy = 0; const dt = .002; const NMAX = v >= vc - 1e-6 ? Math.ceil(2 * Math.PI * R0 / vc / dt) + 5 : 20000; for (let i = 0; i < NMAX; i++) { const r = Math.hypot(x, y); if (r < RE) break; if (i % 5 === 0) pts.push(new THREE.Vector3(x, y, .02)); const a = -GM / (r * r * r); vx += a * x * dt; vy += a * y * dt; x += vx * dt; y += vy * dt } return pts }
const shots = [[.55 * vc, wt(47) - .2, wt(53)], [.8 * vc, wt(54) - .1, wt(59)], [vc, wt(60) - .1, wt(78)]].map(([v, t0, t1], i) => { const pts = traj(v); const geo = new THREE.BufferGeometry().setFromPoints(pts);
  const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: [0xff8a5b, 0xffd45c, 0x6ff0a8][i], transparent: true })); scene.add(line); const ball = new THREE.Mesh(new THREE.SphereGeometry(.05, 16, 12), new THREE.MeshStandardMaterial({ color: 0x222222, emissive: [0xff8a5b, 0xffd45c, 0x6ff0a8][i], emissiveIntensity: .8 })); scene.add(ball); return { pts, line, ball, t0, t1 } });
const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, cam)); const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), .55, .6, .72); composer.addPass(bloom); composer.addPass(new OutputPass());
const proj = v => { const p = v.clone().project(cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H] };
const T_NEWTON = wt(44) - .4, T_ISS2 = wt(79) - .4;
const issAng = t => t < T_ISS2 ? .6 - t * .09 : 1.25 - (t - T_ISS2) * .05; // ISS orbits in the x-y plane, clockwise from the top
const issPos = t => new THREE.Vector3(Math.sin(issAng(t)) * R_ISS, Math.cos(issAng(t)) * R_ISS, 0);
function draw3d(t) {
  earth.rotation.y = t * .03; clouds.rotation.y = t * .036;
  const newton = t >= T_NEWTON - .3 && t < T_ISS2; const nA = P(t, T_NEWTON - .3, T_NEWTON + .5) * (1 - P(t, T_ISS2 - .4, T_ISS2));
  mountain.visible = snow.visible = nA > .01; mountain.scale.setScalar(Math.max(.01, nA)); snow.scale.setScalar(Math.max(.01, nA));
  shots.forEach(s => { const u = P(t, s.t0, s.t1, 'lin'); const n = Math.max(2, Math.floor(s.pts.length * u)); s.line.geometry.setDrawRange(0, n); s.line.visible = false; s.line.material.opacity = nA; s.ball.visible = newton && t >= s.t0 && t < s.t1 + .6; s.ball.position.copy(s.pts[Math.min(s.pts.length - 1, n - 1)]) });
  // ISS
  const p = issPos(t); iss.position.copy(p); iss.rotation.z = -issAng(t); iss.visible = !newton;
  orbitLine.material.opacity = (t > wt(22) && t < T_NEWTON ? .5 * P(t, wt(22), wt(24)) : 0) + (t >= T_ISS2 ? .6 * P(t, T_ISS2, T_ISS2 + 1) : 0);
  // camera
  let cp, look;
  if (t < wt(22) - .3) { // chase shot just behind and above the ISS
    const a = issAng(t); const tang = new THREE.Vector3(-Math.cos(a), Math.sin(a), 0); const up = p.clone().normalize();
    const zoom = P(t, 0, 7, 'io'); cp = p.clone().addScaledVector(tang, -lerp(.22, .45, zoom)).addScaledVector(up, lerp(.1, .22, zoom)).add(new THREE.Vector3(0, 0, lerp(.16, .32, zoom))); look = p.clone().addScaledVector(up, -.06) }
  else if (t < T_NEWTON) { const q = P(t, wt(22) - .3, wt(26), 'io3'); const a = issAng(t); const tang = new THREE.Vector3(-Math.cos(a), Math.sin(a), 0); const up = p.clone().normalize();
    const c1 = p.clone().addScaledVector(tang, -.45).addScaledVector(up, .22).add(new THREE.Vector3(0, 0, .32)); cp = c1.clone().lerp(new THREE.Vector3(0, .3, 15), q); look = p.clone().addScaledVector(up, -.06).lerp(new THREE.Vector3(0, .3, 0), q) }
  else if (t < T_ISS2) { const q = P(t, T_NEWTON, T_NEWTON + 1.2, 'io'); cp = new THREE.Vector3(0, lerp(.3, 1.0, q), lerp(15, 15.5, q)); look = new THREE.Vector3(0, lerp(.3, .7, q), 0) }
  else { const q = P(t, T_ISS2 - .4, T_ISS2 + .8, 'io'); cp = new THREE.Vector3(0, lerp(1.0, .3, q), lerp(15.5, 15, q)); look = new THREE.Vector3(0, lerp(.7, .3, q), 0) }
  cam.position.copy(cp); cam.up.set(0, 1, 0); cam.lookAt(look); cam.updateMatrixWorld();
  const far = cam.position.length() > 3.2; atmo.visible = far; bloom.strength = far ? .55 : .12; bloom.threshold = far ? .72 : .9;
  composer.render();
}
function arrow(x1, y1, x2, y2, col, w = 9, a = 1) { const ang = Math.atan2(y2 - y1, x2 - x1), h = 28; el('line', { x1, y1, x2: x2 - Math.cos(ang) * h * .6, y2: y2 - Math.sin(ang) * h * .6, stroke: col, 'stroke-width': w, 'stroke-linecap': 'round', opacity: a });
  el('path', { d: `M${x2} ${y2} L${x2 - Math.cos(ang - .45) * h} ${y2 - Math.sin(ang - .45) * h} L${x2 - Math.cos(ang + .45) * h} ${y2 - Math.sin(ang + .45) * h} Z`, fill: col, opacity: a }) }
function render(t) {
  F.frameStart(); const T = F.title; T.style.textShadow = '0 4px 18px rgba(0,0,0,.8)'; draw3d(t); T.style.top = '250px';
  const na = nAof(t); if (na > 0) shots.forEach((s, i) => { if (t < s.t0) return; const u = P(t, s.t0, s.t1, 'lin'); const n = Math.max(2, Math.floor(s.pts.length * u)); const pts = s.pts.slice(0, n).filter((_, k) => k % 3 === 0 || k === n - 1).map(v => proj(v));
    const col = [ '#ff8a5b', GO, GR ][i]; el('path', { d: F.path(pts), stroke: col, 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round', opacity: na, filter: `drop-shadow(0 0 8px ${col})` }); const e = pts[pts.length - 1]; el('circle', { cx: e[0], cy: e[1], r: 13, fill: col, opacity: na }) });
  if (t >= wt(26) && (t < T_NEWTON - .3 || t >= T_ISS2)) { const a = t < T_NEWTON ? P(t, wt(26), wt(26) + .4) : P(t, T_ISS2, T_ISS2 + .5); const [x, y] = proj(issPos(t)); el('circle', { cx: x, cy: y, r: 12, fill: CY, opacity: a, filter: 'drop-shadow(0 0 10px #5fd3ff)' }); txt(x + 22, y - 18, 'ISS', 34, CY, a, 'start', 900) }
  if (t < wt(16) - .1) T.innerHTML = `<div style="font-size:${92 * P(t, .05, .45, 'back')}px;color:${RD};line-height:1">IT'S FALLING</div><div style="font-size:${100 * P(t, wt(10) - .1, wt(13) + .3, 'back')}px;color:${GO}">28,000 km/h</div>`;
  else if (t < wt(22) - .1) T.innerHTML = `<div style="font-size:${80 * P(t, wt(16) - .1, wt(18) + .3, 'back')}px;color:${CY}">…and never<br>hits the ground</div>`;
  else if (t < wt(39) - .1) { T.innerHTML = `<div style="font-size:${64 * P(t, wt(22) - .1, wt(26) + .3, 'back')}px">altitude <span style="color:${GO}">≈ 400 km</span></div><div style="font-size:${58 * P(t, wt(27) - .1, wt(32) + .3, 'back')}px">gravity there: <span style="color:${RD}">≈ 90%</span> of surface</div><div style="font-size:${44 * P(t, wt(33), wt(38) + .3)}px;color:${MUT}">g ≈ 8.7 N/kg vs 9.8 N/kg</div>`;
    const a = P(t, wt(24), wt(25)); if (a > 0) { const [x1, y1] = proj(new THREE.Vector3(0, RE, 0)), [x2, y2] = proj(new THREE.Vector3(0, R_ISS, 0)); el('line', { x1: x1 + 40, y1, x2: x2 + 40, y2, stroke: GO, 'stroke-width': 4, opacity: a }); txt(x1 + 60, (y1 + y2) / 2 + 10, 'orbit to scale', 30, GO, a, 'start', 800) } }
  else if (t < T_NEWTON) T.innerHTML = `<div style="font-size:${74 * P(t, wt(39) - .1, wt(41) + .3, 'back')}px">so why do<br>astronauts <span style="color:${CY}">float?</span></div>`;
  else if (t < T_ISS2) { const s = t < wt(54) - .1 ? 0 : t < wt(60) - .1 ? 1 : 2;
    T.innerHTML = [`<div style="font-size:${64 * P(t, T_NEWTON, T_NEWTON + .4, 'back')}px">NEWTON'S CANNON</div><div style="font-size:52px;color:${GO};opacity:${P(t, wt(47), wt(48))}">fire sideways…</div>`,
      `<div style="font-size:64px">NEWTON'S CANNON</div><div style="font-size:${56 * P(t, wt(54) - .1, wt(54) + .3, 'back')}px;color:${GO}">faster → lands further</div>`,
      `<div style="font-size:64px">NEWTON'S CANNON</div><div style="font-size:${56 * P(t, wt(60) - .1, wt(63) + .3, 'back')}px;color:${GR}">fast enough → Earth curves away</div><div style="font-size:${84 * P(t, wt(77) - .1, wt(78) + .3, 'back')}px;color:${GR}">ORBIT ✓</div>`][s];
    txt(540, 1470, '(not to scale)', 30, MUT, nAof(t), 'middle', 700) }
  else if (t < wt(108) - .1) { const g = P(t, wt(93) - .1, wt(93) + .4), f = P(t, wt(99) - .1, wt(103) + .3);
    T.innerHTML = `<div style="font-size:${62 * P(t, wt(80) - .1, wt(84) + .3, 'back')}px">1 orbit ≈ <span style="color:${GO}">90 min</span></div>` + (g > 0 ? `<div style="font-size:${54 * g}px">gravity = <span style="color:${RD}">centripetal force</span></div>` : '') + (f > 0 ? `<div style="font-size:${54 * f}px;color:${CY}">ISS + astronauts fall together</div>` : '');
    if (g > 0) { const p = issPos(t); const [x, y] = proj(p), [cx, cy] = proj(new THREE.Vector3(0, 0, 0)); const d = Math.hypot(cx - x, cy - y); arrow(x, y, x + (cx - x) / d * 150, y + (cy - y) / d * 150, RD, 10, g); txt(x + (cx - x) / d * 170, y + (cy - y) / d * 170 + 10, 'gravity', 34, RD, g);
      const a = issAng(t); const [tx, ty] = proj(p.clone().add(new THREE.Vector3(-Math.cos(a), Math.sin(a), 0).multiplyScalar(.8))); arrow(x, y, tx, ty, GO, 8, g); txt(tx, ty - 20, 'velocity', 32, GO, g) } }
  else if (t < wt(117) - .1) T.innerHTML = `<div style="font-size:${92 * P(t, wt(112) - .1, wt(113) + .3, 'back')}px;color:${GR}">FREE FALL ✓</div><div style="font-size:${62 * P(t, wt(114) - .1, wt(116) + .3, 'back')}px;color:${RD};text-decoration:line-through">zero gravity</div>`;
  F.cta(t, GR); F.captions(t);
}
const nAof = t => P(t, T_NEWTON - .3, T_NEWTON + .5) * (1 - P(t, T_ISS2 - .4, T_ISS2));
window.render = render; window.ready = true;
