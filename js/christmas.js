// Christmas look for fullmarkss.com: snow falling on the home hero with a drift at the bottom, a string of
// fairy lights, hanging baubles, a Santa hat on the logo, festive colours and a banner. It is on from
// 30 November to 6 January and switches itself off afterwards.
//   ?theme=christmas  previews it on any day
//   ?theme=normal     turns it off for this visit
//   the ✕ on the banner hides it for the rest of the season (remembered on this device)
(() => {
  const d = new Date()
  const season = (d.getMonth() === 10 && d.getDate() >= 30) || d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6)
  const seasonId = String(d.getMonth() === 0 ? d.getFullYear() - 1 : d.getFullYear())
  const asked = new URLSearchParams(location.search).get('theme')
  let hidden = false
  try { hidden = localStorage.getItem('fmXmasOff') === seasonId } catch {}
  if (asked === 'normal' || (asked !== 'christmas' && (!season || hidden))) return
  // not inside the app's 3D view or the owner's dashboard app frame
  if (new URLSearchParams(location.search).get('app') || window.top !== window) return

  const lang = typeof I18N !== 'undefined' && I18N.on ? I18N.lang : 'en'
  const TEXT = {
    en: ['Christmas revision', 'Mocks in January? A little every day over the holidays.', 'Start revising free →', 'Hide the Christmas theme'],
    sk: ['Vianočné učenie', 'Skúšky v januári? Trochu každý deň cez sviatky.', 'Začni sa učiť zadarmo →', 'Skryť vianočný vzhľad'],
    es: ['Repaso navideño', '¿Exámenes en enero? Un poco cada día en las fiestas.', 'Empieza gratis →', 'Ocultar el tema navideño'],
    ru: ['Новогодняя подготовка', 'Экзамены в январе? Понемногу каждый день в праздники.', 'Начни бесплатно →', 'Скрыть новогоднюю тему'],
  }[lang] || []
  const [title, line, cta, hideLabel] = TEXT.length ? TEXT : ['Christmas revision', 'Mocks in January? A little every day over the holidays.', 'Start revising free →', 'Hide the Christmas theme']

  const COLORS = ['#EF4444', '#FBBF24', '#22C55E', '#60A5FA', '#F472B6']
  const bauble = (cls, c1, c2) => `<div class="xmas-bauble ${cls}" aria-hidden="true"><i></i><svg viewBox="0 0 60 72">
<defs><radialGradient id="g-${cls}" cx="36%" cy="40%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".18" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient></defs>
<rect x="23" y="2" width="14" height="9" rx="2" fill="#D4A017"/><rect x="23" y="7" width="14" height="2" fill="#A16207"/>
<circle cx="30" cy="40" r="27" fill="url(#g-${cls})"/><path d="M6 36q24 10 48 0" fill="none" stroke="#FFF7D6" stroke-width="2.2" opacity=".7"/>
<path d="M8 47q22 9 44 0" fill="none" stroke="#FFF7D6" stroke-width="1.4" opacity=".45"/></svg></div>`
  const hat = '<svg class="xmas-hat" viewBox="0 0 48 40" aria-hidden="true"><path d="M8 30C12 16 22 6 36 8c-4 4-6 10-6 22z" fill="#DC2626"/><path d="M8 30C12 16 22 6 36 8" fill="none" stroke="#991B1B" stroke-width="1.5" opacity=".5"/><rect x="3" y="27" width="32" height="9" rx="4.5" fill="#fff"/><circle cx="39" cy="9" r="5.5" fill="#fff"/></svg>'

  const css = `
html.xmas .xmas-bar{position:relative;z-index:60;display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;padding:9px 44px 9px 16px;background:linear-gradient(90deg,#14532D,#166534 45%,#991B1B);color:#FEF3C7;font-size:14px;line-height:1.35;text-align:center}
html.xmas .xmas-bar b{color:#FDE68A}
html.xmas .xmas-bar a{color:#fff;font-weight:700;text-decoration:underline;text-underline-offset:3px}
html.xmas .xmas-bar button{position:absolute;right:10px;top:50%;transform:translateY(-50%);width:28px;height:28px;border:0;border-radius:50%;background:rgba(255,255,255,.14);color:#fff;font-size:14px;cursor:pointer}
html.xmas .brand{position:relative}
html.xmas .xmas-hat{position:absolute;left:-9px;top:-15px;width:30px;height:25px;pointer-events:none;transform:rotate(-16deg);filter:drop-shadow(0 2px 3px rgba(0,0,0,.18))}
html.xmas #stage .mesh i:nth-child(1){background:#DC2626;opacity:.32}
html.xmas #stage .mesh i:nth-child(2){background:#16A34A;opacity:.3}
html.xmas #stage .mesh i:nth-child(3){background:#F59E0B;opacity:.22}
html.xmas #stage .grad{background:linear-gradient(100deg,#DC2626 0%,#F59E0B 40%,#16A34A 75%,#DC2626 100%);background-size:220% 100%;-webkit-background-clip:text;background-clip:text;color:transparent}
html.xmas #heroStart{background:linear-gradient(135deg,#DC2626,#B91C1C);box-shadow:0 12px 28px -10px rgba(220,38,38,.75)}
html.xmas #stage .pill b{background:#DC2626;color:#fff}
.xmas-layer{position:absolute;inset:0;z-index:-1;pointer-events:none;overflow:hidden}
html.xmas .stage canvas.xmas-snow{display:block;position:absolute;inset:0;width:100%;height:100%;z-index:0}
.xmas-top{position:absolute;left:0;right:0;top:var(--xmas-top,0px);height:0}
.xmas-lights{position:absolute;left:0;right:0;top:0;height:46px}
.xmas-lights svg{position:absolute;inset:0;width:100%;height:100%}
.xmas-bulb{position:absolute;width:9px;height:14px;margin-left:-4.5px;border-radius:50% 50% 45% 45%;transform-origin:50% -4px;animation:xmasTwinkle 2.4s ease-in-out infinite alternate}
.xmas-bulb:before{content:'';position:absolute;left:2px;top:-4px;width:5px;height:5px;border-radius:1px;background:#334155}
@keyframes xmasTwinkle{0%{opacity:.45;filter:saturate(.7)}100%{opacity:1;filter:saturate(1.3) brightness(1.15)}}
.xmas-bauble{position:absolute;top:0;width:54px;transform-origin:50% 0;animation:xmasSwing 4.6s ease-in-out infinite alternate}
.xmas-bauble i{position:absolute;left:26.5px;top:0;width:1.2px;height:var(--len,120px);background:rgba(148,120,40,.55)}
.xmas-bauble svg{position:absolute;left:0;top:var(--len,120px);width:54px;height:65px;filter:drop-shadow(0 8px 14px rgba(0,0,0,.18))}
.xmas-bauble.o1{right:8%;--len:96px}.xmas-bauble.o2{right:15%;--len:150px;animation-duration:5.4s;animation-delay:-2s;width:44px}.xmas-bauble.o2 svg{width:44px;height:53px}.xmas-bauble.o2 i{left:21.5px}
.xmas-bauble.o3{right:3%;--len:190px;animation-duration:6.1s;animation-delay:-3.5s;width:38px}.xmas-bauble.o3 svg{width:38px;height:46px}.xmas-bauble.o3 i{left:18.5px}
@keyframes xmasSwing{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}
.xmas-drift{position:absolute;left:0;right:0;bottom:calc(var(--xmas-bottom,0px) - 2px);height:46px}
.xmas-drift svg{width:100%;height:100%;display:block}
@media (max-width:560px){html.xmas .xmas-bar{font-size:13px;gap:8px}html.xmas .xmas-bar .xmas-line{display:none}}
@media (max-width:760px){.xmas-bauble{display:none}.xmas-drift{height:30px}}
@media (prefers-reduced-motion:reduce){.xmas-bulb,.xmas-bauble{animation:none!important}}
`

  // Snow on a canvas: a few dozen flakes, drawn only while the hero is on screen and the tab is visible.
  function snow(layer) {
    const cv = document.createElement('canvas')
    cv.className = 'xmas-snow'
    layer.appendChild(cv)
    const g = cv.getContext('2d')
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let W = 0, H = 0, dpr = 1, flakes = [], seen = true, last = 0, raf = 0
    const make = (y) => ({ x: Math.random() * W, y: y ?? Math.random() * H, r: 1.1 + Math.random() * 2.9, v: 18 + Math.random() * 38, a: Math.random() * 6.28, s: 0.4 + Math.random() * 1.1 })
    const size = () => {
      dpr = Math.min(2, devicePixelRatio || 1); W = layer.clientWidth; H = layer.clientHeight
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr)
      const n = Math.round(Math.min(110, Math.max(36, W * H / 14000)))
      flakes = Array.from({ length: n }, () => make())
      draw(0)
    }
    function draw(dt) {
      const dark = document.documentElement.dataset.theme === 'dark'
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H)
      for (const f of flakes) {
        if (dt) { f.y += f.v * dt; f.a += f.s * dt; f.x += Math.sin(f.a) * 12 * dt; if (f.y > H + 6) Object.assign(f, make(-6)) }
        g.beginPath(); g.arc(f.x, f.y, f.r, 0, 6.283)
        g.fillStyle = dark ? `rgba(255,255,255,${0.5 + f.r / 8})` : `rgba(110,130,185,${0.42 + f.r / 10})`
        g.fill()
      }
    }
    const tick = (t) => {
      raf = 0
      if (!seen || document.hidden) return
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0
      last = t; draw(dt); raf = requestAnimationFrame(tick)
    }
    const run = () => { if (!still && !raf && seen && !document.hidden) { last = 0; raf = requestAnimationFrame(tick) } }
    size()
    // the hero may still be hidden when this runs (the page script shows it): size again whenever it changes
    if ('ResizeObserver' in window) new ResizeObserver(() => { if (layer.clientWidth !== W || layer.clientHeight !== H) size() }).observe(layer)
    else addEventListener('resize', size)
    if ('IntersectionObserver' in window) new IntersectionObserver((e) => { seen = e[0].isIntersecting; run() }).observe(layer)
    document.addEventListener('visibilitychange', run)
    run()
  }

  // A string of fairy lights along the top of the hero, in three swags.
  function lights() {
    const box = document.createElement('div')
    box.className = 'xmas-lights'
    const swags = innerWidth < 760 ? 2 : 3, per = innerWidth < 760 ? 7 : 10
    const y = (u) => 6 + 26 * Math.sin(Math.PI * ((u * swags) % 1))
    let path = 'M0 6', bulbs = ''
    for (let k = 1; k <= 200; k++) path += ` L${(k / 2).toFixed(1)} ${y(k / 200).toFixed(1)}`
    for (let i = 0; i < swags * per; i++) {
      const u = (i + 0.5) / (swags * per)
      bulbs += `<span class="xmas-bulb" style="left:${(u * 100).toFixed(2)}%;top:${(y(u) + 3).toFixed(1)}px;background:${COLORS[i % COLORS.length]};box-shadow:0 0 10px 2px ${COLORS[i % COLORS.length]}99;animation-delay:${(-(i * 0.37) % 2.4).toFixed(2)}s"></span>`
    }
    box.innerHTML = `<svg viewBox="0 0 100 46" preserveAspectRatio="none"><path d="${path}" fill="none" stroke="#475569" stroke-width="1.4" vector-effect="non-scaling-stroke" opacity=".7"/></svg>${bulbs}`
    return box
  }

  const drift = `<div class="xmas-drift"><svg viewBox="0 0 1200 46" preserveAspectRatio="none"><defs><linearGradient id="xmas-dg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#E6ECFA"/></linearGradient></defs>
<path d="M0 30C80 12 150 22 230 16S380 4 460 18 600 30 690 14 860 6 950 20 1110 26 1200 12V46H0Z" fill="url(#xmas-dg)" opacity=".96"/>
<path d="M0 30C80 12 150 22 230 16S380 4 460 18 600 30 690 14 860 6 950 20 1110 26 1200 12" fill="none" stroke="#C7D2FE" stroke-width="1.5" opacity=".8"/></svg></div>`

  const apply = () => {
    document.documentElement.classList.add('xmas')
    const style = document.createElement('style')
    style.id = 'xmas-style'
    style.textContent = css
    document.head.appendChild(style)
    const bar = document.createElement('div')
    bar.className = 'xmas-bar'
    bar.innerHTML = `<span>🎄 <b>${title}</b><span class="xmas-line"> · ${line}</span></span><a href="#study">${cta}</a><button type="button" aria-label="${hideLabel}">✕</button>`
    document.body.insertBefore(bar, document.body.firstChild)
    bar.querySelector('button').addEventListener('click', () => {
      try { localStorage.setItem('fmXmasOff', seasonId) } catch {}
      document.documentElement.classList.remove('xmas')
      for (const el of document.querySelectorAll('.xmas-bar,.xmas-layer,.xmas-hat,#xmas-style')) el.remove()
    })
    // the logo in the sidebar and the one in the phone's top bar
    for (const brand of document.querySelectorAll('.side .brand, header .brand')) brand.insertAdjacentHTML('afterbegin', hat)
    const stage = document.getElementById('stage')
    if (stage) {
      const layer = document.createElement('div')
      layer.className = 'xmas-layer'
      layer.setAttribute('aria-hidden', 'true')
      layer.innerHTML = `<div class="xmas-top">${bauble('o1', '#F87171', '#991B1B')}${bauble('o2', '#FCD34D', '#B45309')}${bauble('o3', '#4ADE80', '#166534')}</div>${drift}`
      layer.firstChild.insertBefore(lights(), layer.firstChild.firstChild)
      stage.insertBefore(layer, stage.firstChild)
      snow(layer)
      // The snow drift sits just above the stats band at the bottom of the hero.
      const band = stage.querySelector('.statsband')
      // the lights and baubles hang just under the header, which overlaps the top of the hero
      const head = document.querySelector('header')
      const place = () => { layer.style.setProperty('--xmas-bottom', `${band ? band.offsetHeight : 0}px`)
        const over = head ? head.getBoundingClientRect().bottom - stage.getBoundingClientRect().top : 0
        layer.style.setProperty('--xmas-top', `${Math.max(0, Math.round(over))}px`) }
      place(); setTimeout(place, 1500)
      addEventListener('resize', place)
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply)
  else apply()
})()
