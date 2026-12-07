// Shared runtime for Full Marks motion videos: timing helpers, SVG helpers, captions, CTA.
(function () {
  const W = 1080, H = 1920, NS = 'http://www.w3.org/2000/svg';
  const words = window.WORDS;
  const EZ = { o3: gsap.parseEase('power3.out'), io: gsap.parseEase('power2.inOut'), io3: gsap.parseEase('power3.inOut'), back: gsap.parseEase('back.out(1.8)'), i2: gsap.parseEase('power2.in'), lin: x => x, el: gsap.parseEase('elastic.out(1,0.55)') };
  const cl = x => Math.max(0, Math.min(1, x));
  const F = {
    W, H, NS, words, EZ, cl,
    P: (t, a, b, e = 'o3') => EZ[e](cl((t - a) / (b - a))),
    lerp: (a, b, p) => a + (b - a) * p,
    wt: i => words[i][0],
    we: i => words[i][0] + words[i][1],
    ov: null, title: null,
    el(tag, a, txt, parent) { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; (parent || F.ov).appendChild(e); return e },
    txt(x, y, s, size, fill, o = 1, anchor = 'middle', w = 900, parent) { return F.el('text', { x, y, 'font-family': 'I', 'font-weight': w, 'font-size': size, fill, opacity: o, 'text-anchor': anchor }, s, parent) },
    // a clean line path from points
    path(pts) { return pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ') },
    KEY: {}, ctaWord: null, ctaText: '', ctaSub: '',
    chunks: [],
    setPill(s) { document.querySelector('#pill div').textContent = s },
    setBg(css) { document.getElementById('bg').style.background = css },
    zoom(z, fx, fy) { document.getElementById('zoom').style.transform = `translate(${fx - fx * z}px,${fy - fy * z}px) scale(${z})` },
    frameStart() { F.ov = document.getElementById('ov'); F.ov.innerHTML = ''; F.title = document.getElementById('title'); F.title.innerHTML = ''; F.title.style.top = '300px' },
    captions(t, hideIdx = []) {
      let ch = null; for (const c of F.chunks) if (F.wt(c[0]) - 0.08 <= t) ch = c;
      const cap = document.getElementById('cap'); cap.innerHTML = '';
      if (!ch || t >= words[ch[ch.length - 1]][0] + words[ch[ch.length - 1]][1] + 0.45) return;
      if (F.ctaWord != null && t >= F.wt(F.ctaWord) - 0.1) return;
      if (ch.some(j => hideIdx.includes(j))) return;
      for (const j of ch) { const sp = document.createElement('span'); const w = words[j][2]; if (words[j][0] > t + 0.03) sp.style.visibility = 'hidden';
        const age = t - words[j][0]; sp.style.transform = `translateY(${age < 0.15 ? -(1 - age / 0.15) * 16 : 0}px)`;
        sp.style.color = F.KEY[w.toLowerCase().replace(/[^a-z0-9'-]/g, '')] || '#fff'; sp.textContent = w; cap.appendChild(sp) }
    },
    cta(t, color = '#40dcff') {
      if (F.ctaWord == null || t < F.wt(F.ctaWord) - 0.1) return false;
      const a = F.P(t, F.wt(F.ctaWord) - 0.1, F.wt(F.ctaWord) + 0.35, 'back'); F.title.style.top = '440px';
      F.title.innerHTML = `<div style="font-size:74px;opacity:${cl(a)}">COMMENT</div><div style="display:inline-block;margin-top:20px;background:${color};color:#000;font-size:${Math.round(120 * a)}px;padding:10px 50px;border-radius:40px">${F.ctaText}</div><div style="margin-top:34px;font-size:56px;color:#ffd60a;opacity:${F.P(t, F.wt(F.ctaWord) + 0.9, F.wt(F.ctaWord) + 1.2)}">${F.ctaSub || 'FOR PART 2'}</div>`;
      return true
    },
    buildChunks(maxLen = 3) { const out = []; let cur = []; words.forEach((w, i) => { cur.push(i); const nx = words[i + 1]; const gap = nx ? nx[0] - (w[0] + w[1]) : 1; if (cur.length === maxLen || gap > 0.22 || w[2].length > 13) { out.push(cur); cur = [] } }); if (cur.length) out.push(cur); F.chunks = out },
    DUR: words[words.length - 1][0] + words[words.length - 1][1] + 1.6,
  };
  F.buildChunks();
  window.F = F;
})();
