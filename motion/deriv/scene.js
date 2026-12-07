const { W, H, P, lerp, wt, cl, el, txt, path } = F;
F.setPill('A-LEVEL MATHS · DIFFERENTIATION');
F.ctaWord = 126; F.ctaText = 'LIMIT';
const AMB = '#ffb547', CY = '#3ee6c8', MG = '#ff5fa2';
Object.assign(F.KEY, { steep: AMB, curve: AMB, single: CY, point: CY, gradient: CY, everywhere: MG, trick: MG, squared: AMB, x: AMB, y: AMB, second: CY, h: MG, chord: CY, easy: CY, change: CY, two: AMB, plus: MG, closer: MG, smaller: MG, tangent: MG, zero: MG, derivative: AMB, three: CY, six: CY, differentiation: AMB, principles: AMB, d: AMB });
F.setBg('radial-gradient(900px 1300px at 50% 45%,#0d2a36 0%,#06131a 58%,#020608 100%)');
const f = x => x * x;
// camera over world space
function cam(t) {
  let cx = 1.9, cy = 4.4, sx = 165, sy = 82;
  const zin = P(t, wt(85) - 0.2, wt(89) + 0.6, 'io3') * (1 - P(t, wt(96) - 0.3, wt(96) + 0.6, 'io3'));
  const z = lerp(1, 9, zin); cx = lerp(cx, 1.5, zin); cy = lerp(cy, 2.25, zin);
  const toThree = P(t, wt(107) - 0.2, wt(110) + 0.4, 'io3'); cx = lerp(cx, 2.3, toThree); cy = lerp(cy, 6.0, toThree); sy = lerp(sy, 60, toThree);
  return { X: x => 540 + (x - cx) * sx * z, Y: y => 960 - (y - cy) * sy * z, z, sx, sy };
}
function grid(C, a) {
  for (let gx = -2; gx <= 6; gx++) el('line', { x1: C.X(gx), y1: 380, x2: C.X(gx), y2: 1420, stroke: gx === 0 ? 'rgba(200,240,255,.55)' : 'rgba(120,200,220,.10)', 'stroke-width': gx === 0 ? 3 : 2, opacity: a });
  for (let gy = -2; gy <= 20; gy += 1) { const y = C.Y(gy); if (y < 380 || y > 1420) continue; el('line', { x1: 40, y1: y, x2: 1040, y2: y, stroke: gy === 0 ? 'rgba(200,240,255,.55)' : 'rgba(120,200,220,.08)', 'stroke-width': gy === 0 ? 3 : 2, opacity: a }) }
}
function curve(C, p, col = AMB, w = 9) { const pts = []; for (let x = -1.6; x <= -1.6 + 7.2 * p; x += 0.01) { const X = C.X(x), Y = C.Y(f(x)); if (Y > -200 && Y < 2200 && X > -200 && X < 1300) pts.push([X, Y]) } if (pts.length > 1) el('path', { d: path(pts), fill: 'none', stroke: col, 'stroke-width': w, 'stroke-linecap': 'round', filter: `drop-shadow(0 0 14px ${col})` }) }
function line(C, x0, y0, m, col, w = 6, span = 3, o = 1, dash) { el('line', { x1: C.X(x0 - span), y1: C.Y(y0 - m * span), x2: C.X(x0 + span), y2: C.Y(y0 + m * span), stroke: col, 'stroke-width': w, 'stroke-linecap': 'round', opacity: o, filter: `drop-shadow(0 0 10px ${col})`, ...(dash ? { 'stroke-dasharray': dash } : {}) }) }
function dot(C, x, y, col, r = 16, o = 1) { el('circle', { cx: C.X(x), cy: C.Y(y), r: r + 10, fill: col, opacity: 0.18 * o }); el('circle', { cx: C.X(x), cy: C.Y(y), r, fill: col, stroke: '#fff', 'stroke-width': 4, opacity: o }) }
function render(t) {
  F.frameStart(); const T = F.title; const C = cam(t);
  { const defs = el('defs', {}); const cp = el('clipPath', { id: 'gc' }, null, defs); el('rect', { x: 0, y: 470, width: 1080, height: 960 }, null, cp); F.ov = el('g', { 'clip-path': 'url(#gc)' }) }
  const gA = P(t, 0, 0.6) * (1 - 0.6 * P(t, wt(120) - 0.2, wt(120) + 0.4));
  grid(C, gA);
  // hook: the curve draws itself, a question mark rides the point
  const draw = P(t, 0.1, 2.2, 'io');
  if (t < wt(9) - 0.1) { curve(C, draw); const x = 1.3; dot(C, x, f(x), CY, 16, P(t, 1.2, 1.6)); txt(C.X(x) + 40, C.Y(f(x)) - 40, '?', 120, CY, P(t, 1.4, 1.8, 'back'));
    T.innerHTML = `<div style="font-size:${84 * P(t, 0.1, 0.5, 'back')}px;line-height:1.05">HOW STEEP IS IT<br><span style="color:${CY}">RIGHT HERE?</span></div>` }
  // straight line: one gradient everywhere
  else if (t < wt(15) - 0.1) { const a = P(t, wt(9) - 0.1, wt(9) + 0.4); line(C, 1.5, 3, 2, CY, 8, 3.2, a);
    [0.5, 1.6, 2.7].forEach((x0, i) => { const b = P(t, wt(12) + i * 0.25, wt(12) + i * 0.25 + 0.3); const y0 = 3 + 2 * (x0 - 1.5);
      el('path', { d: `M${C.X(x0)} ${C.Y(y0)} L${C.X(x0 + 0.6)} ${C.Y(y0)} L${C.X(x0 + 0.6)} ${C.Y(y0 + 1.2)}`, fill: 'none', stroke: AMB, 'stroke-width': 5, opacity: b }); txt(C.X(x0 + 0.62) + 14, C.Y(y0 + 0.6), 'm = 2', 40, AMB, b, 'start') });
    T.innerHTML = `<div style="font-size:${80 * P(t, wt(9) - 0.1, wt(9) + 0.3, 'back')}px">A LINE: <span style="color:${CY}">ONE GRADIENT</span></div>` }
  // a curve: the tangent's gradient changes everywhere
  else if (t < wt(22) - 0.1) { curve(C, 1); const x = lerp(-0.6, 2.8, P(t, wt(15), wt(21) + 0.6, 'io')); line(C, x, f(x), 2 * x, MG, 6, 1.4); dot(C, x, f(x), MG);
    T.innerHTML = `<div style="font-size:80px">A CURVE: <span style="color:${MG}">IT CHANGES</span></div><div style="font-size:64px;margin-top:16px;color:${MG}">gradient ${(2 * x).toFixed(1)}</div>` }
  else {
    curve(C, 1);
    const x = 1.5; // the point P
    // h: 1 until the slide, then shrinks to ~0
    const hs = P(t, wt(68) - 0.2, wt(84), 'io'); const h = t < wt(67) ? 1 : Math.max(0.0001, Math.pow(10, lerp(0, -4, hs)));
    const tangentP = P(t, wt(81) - 0.2, wt(84) + 0.3);
    if (t < wt(107) - 0.3) {
      const pa = P(t, wt(25) - 0.1, wt(25) + 0.4, 'back'); dot(C, x, f(x), AMB, 16 * pa + 0.01);
      if (pa > 0) txt(C.X(x) - 30, C.Y(f(x)) + 10, '(x, x²)', 40 / Math.sqrt(C.z), AMB, pa, 'end', 800);
      const qa = P(t, wt(33) - 0.1, wt(33) + 0.4, 'back');
      if (qa > 0 && h > 0.002) { dot(C, x + h, f(x + h), CY, 16 * qa, 1 - tangentP); if (t < wt(67)) txt(C.X(x + h) + 30, C.Y(f(x + h)) + 10, '(x + h, (x + h)²)', 40, CY, qa, 'start', 800) }
      const ha = P(t, wt(37) - 0.1, wt(37) + 0.4) * (1 - P(t, wt(82), wt(83))); if (ha > 0 && C.z < 2) { el('path', { d: `M${C.X(x)} ${C.Y(0) + 40} L${C.X(x + h)} ${C.Y(0) + 40}`, stroke: MG, 'stroke-width': 6, opacity: ha }); txt((C.X(x) + C.X(x + h)) / 2, C.Y(0) + 95, 'h', 56, MG, ha) }
      // chord -> tangent
      const ca = P(t, wt(40) - 0.1, wt(46) + 0.3); const m = 2 * x + h;
      if (ca > 0) { line(C, x, f(x), m, tangentP > 0.5 ? MG : CY, 7, lerp(1.5, 2.2, cl(h)), ca); if (t < wt(51)) txt(C.X(x + 1.4), C.Y(f(x) + m * 1.4) - 30, 'chord', 48, CY, P(t, wt(46) - 0.1, wt(46) + 0.3), 'start') }
      // rise / run triangle
      const tr = P(t, wt(52) - 0.1, wt(52) + 0.4) * (1 - P(t, wt(67), wt(67) + 0.4));
      if (tr > 0) { el('path', { d: `M${C.X(x)} ${C.Y(f(x))} L${C.X(x + h)} ${C.Y(f(x))} L${C.X(x + h)} ${C.Y(f(x + h))}`, fill: 'none', stroke: '#fff', 'stroke-width': 4, 'stroke-dasharray': '10 8', opacity: tr });
        txt((C.X(x) + C.X(x + h)) / 2, C.Y(f(x)) + 50, 'Δx = h', 40, '#fff', tr); txt(C.X(x + h) + 20, (C.Y(f(x)) + C.Y(f(x + h))) / 2, 'Δy', 40, '#fff', tr, 'start') }
      // algebra in the title zone
      if (t >= wt(52) - 0.1 && t < wt(67)) { const s1 = P(t, wt(52) - 0.1, wt(52) + 0.4), s2 = P(t, wt(59), wt(59) + 0.4), s3 = P(t, wt(62), wt(63) + 0.3, 'back');
        T.style.top = '250px'; T.innerHTML = `<div style="font-size:52px;opacity:${s1}">gradient = (<span style="color:${CY}">(x + h)² − x²</span>) / <span style="color:${MG}">h</span></div>
          <div style="font-size:52px;margin-top:10px;opacity:${s2}">= (<span style="color:${CY}">2xh + h²</span>) / <span style="color:${MG}">h</span></div>
          <div style="font-size:${92 * s3}px;margin-top:10px;color:${AMB}">= 2x + <span style="color:${MG}">h</span></div>` }
      if (t >= wt(67) - 0.1 && t < wt(85) - 0.2) { T.style.top = '260px'; T.innerHTML = `<div style="font-size:66px;color:${MG}">h = ${h >= 0.01 ? h.toFixed(2) : h.toFixed(4)}</div><div style="font-size:66px;margin-top:8px">gradient = <span style="color:${AMB}">${(2 * x + h).toFixed(h >= 0.01 ? 2 : 4)}</span></div>${tangentP > 0 ? `<div style="font-size:${70 * P(t, wt(84) - 0.1, wt(84) + 0.3, 'back')}px;color:${MG};margin-top:8px">TANGENT</div>` : ''}` }
      if (t >= wt(85) - 0.2 && t < wt(96) - 0.1) { T.style.top = '260px'; T.innerHTML = `<div style="font-size:${100 * P(t, wt(85) - 0.2, wt(85) + 0.2, 'back')}px">h → <span style="color:${MG}">0</span></div><div style="font-size:${92 * P(t, wt(90) - 0.1, wt(91) + 0.3, 'back')}px;color:${AMB}">gradient → 2x</div>`;
        txt(540, 1420, 'zoomed in ×9: the curve looks straight', 38, '#9fd8e0', P(t, wt(87), wt(88)), 'middle', 700) }
      if (t >= wt(96) - 0.1) { const a = P(t, wt(96) - 0.1, wt(98) + 0.3, 'back'); T.style.top = '250px';
        T.innerHTML = `<div style="font-size:${70 * a}px;color:#cfe">THE DERIVATIVE</div><div style="font-size:${150 * P(t, wt(99) - 0.1, wt(103) + 0.3, 'back')}px;line-height:1.1"><span style="color:${AMB}">dy</span>/<span style="color:${AMB}">dx</span> = <span style="color:${AMB}">2x</span></div>` }
    } else {
      // at x = 3 the gradient is 6
      const x3 = 3, a = P(t, wt(107) - 0.2, wt(110) + 0.4); dot(C, x3, 9, CY); line(C, x3, 9, 6, MG, 7, 1.2, a);
      const tr = P(t, wt(114) - 0.1, wt(117) + 0.3); el('path', { d: `M${C.X(x3)} ${C.Y(9)} L${C.X(x3 + 0.6)} ${C.Y(9)} L${C.X(x3 + 0.6)} ${C.Y(9 + 3.6)}`, fill: 'none', stroke: '#fff', 'stroke-width': 4, 'stroke-dasharray': '10 8', opacity: tr });
      txt(C.X(x3 + 0.3), C.Y(9) + 50, '1', 44, '#fff', tr); txt(C.X(x3 + 0.6) + 18, C.Y(10.8), '6', 44, '#fff', tr, 'start');
      T.style.top = '250px'; T.innerHTML = `<div style="font-size:70px">at <span style="color:${CY}">x = 3</span></div><div style="font-size:${110 * P(t, wt(117) - 0.1, wt(119) + 0.3, 'back')}px;color:${AMB}">2 × 3 = 6</div>`;
      if (t >= wt(120) - 0.1) { const b = P(t, wt(120) - 0.1, wt(121) + 0.3, 'back'); T.style.top = '420px';
        T.innerHTML = `<div style="font-size:${66 * b}px;color:${AMB}">FROM FIRST PRINCIPLES</div><div style="display:inline-block;margin-top:40px;padding:40px 50px;border-radius:32px;background:rgba(10,40,50,.75);border:2px solid rgba(62,230,200,.35);font-size:${64 * b}px;line-height:1.4">f′(x) = <span style="font-size:44px">lim</span><sub style="font-size:34px;color:${MG}">h→0</sub> <span style="display:inline-block;vertical-align:middle;text-align:center"><span style="display:block;border-bottom:4px solid #fff;padding:0 10px;color:${CY}">f(x + h) − f(x)</span><span style="display:block;color:${MG}">h</span></span></div>` } }
  }
  if (t >= 39.25 && t < wt(126) - 0.1) {}
  if (F.cta(t, AMB)) { F.ov.setAttribute('opacity', 0.25) } else F.ov.setAttribute('opacity', 1);
  F.captions(t);
}
window.render = render; window.ready = true;
