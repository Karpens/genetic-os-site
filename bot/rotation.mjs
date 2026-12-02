// Which subject, level and exam board the next post or reel is about.
//
// Every (subject, level, board) the website offers is a candidate. The one picked is
// the least recently used subject, then the level used longest ago across all
// subjects, then the board used longest ago across all subjects, then the exact
// combination posted fewest times. This is deterministic (no coin flips), so posts
// spread evenly over Maths, Physics, Chemistry, Economics…, GCSE / AS / A-level and
// AQA / OCR A / OCR B / Edexcel / Cambridge instead of drifting back to one of them.
//
// The specifications come from the website itself (index.html's SPECS), so the bot
// only names a board where the site really has that subject and level for it.
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
export const LEVELS = ['GCSE', 'AS', 'A2']

// OCR B is added to the site in JavaScript, not in the SPECS JSON; these are the
// combinations it has (matches the app catalog). Its notes are OCR A's (contentBoard).
// The site's OCR B pages reuse OCR A's notes. For the sciences and geography the
// OCR B specifications (Twenty First Century, Advancing Biology/Physics, Salters,
// Geography B) teach different content, so a post labelled "OCR B" from OCR A notes
// would be wrong: only Maths (MEI), whose A-level content is common to every board,
// is posted as OCR B. Add a subject back here once it has its own OCR B notes.
const OCRB = { maths: ['AS', 'A2'] }
const OCRB_NAME = {
  biology: { GCSE: 'OCR Twenty First Century Biology B (J257)', AS: 'OCR A-level Biology B (Advancing Biology)', A2: 'OCR A-level Biology B (Advancing Biology)' },
  chemistry: { GCSE: 'OCR Twenty First Century Chemistry B (J258)', AS: 'OCR A-level Chemistry B (Salters)', A2: 'OCR A-level Chemistry B (Salters)' },
  physics: { GCSE: 'OCR Twenty First Century Physics B (J259)', AS: 'OCR A-level Physics B (Advancing Physics)', A2: 'OCR A-level Physics B (Advancing Physics)' },
  maths: { AS: 'OCR A-level Mathematics B (MEI) (H640)', A2: 'OCR A-level Mathematics B (MEI) (H640)' },
  geography: { GCSE: 'OCR GCSE Geography B (J384)' },
}

export function loadSpecs(site = join(here, '..', 'index.html')) {
  let specs = {}
  try {
    const line = readFileSync(site, 'utf8').split('\n').find((l) => l.startsWith('const SPECS='))
    specs = JSON.parse(line.slice('const SPECS='.length).replace(/;\s*$/, ''))
  } catch { /* no site next to the bot: boards are left out */ }
  for (const [s, lv] of Object.entries(OCRB)) {
    if (!specs[s]) continue
    specs[s].ocrb = Object.fromEntries(LEVELS.map((l) => [l, lv.includes(l) ? [OCRB_NAME[s][l], []] : null]))
  }
  return specs
}

export const BOARD_NAME = { aqa: 'AQA', ocr: 'OCR', ocrb: 'OCR B', edexcel: 'Edexcel', cie: 'Cambridge' }
/** OCR is "OCR A" where OCR B also exists for the subject, as on the website. */
export const boardName = (specs, s, b) => (b === 'ocr' && Object.values(specs[s]?.ocrb ?? {}).some(Boolean) ? 'OCR A' : BOARD_NAME[b] ?? b.toUpperCase())
/** The specification's name without the "· Year 12" suffix, e.g. "AQA A-level Biology (7402)". */
export const specName = (specs, s, b, l) => String(specs[s]?.[b]?.[l]?.[0] ?? '').replace(/\s*·\s*Year\s*\d+\s*$/, '')
/** Notes on the site are shared between OCR A and OCR B. */
export const contentBoard = (b) => (b === 'ocrb' ? 'ocr' : b)
/** A subtopic belongs to a board when it has no board list, or the list names it. */
export const onBoard = (x, b) => !Array.isArray(x?.b) || x.b.includes(contentBoard(b))

/**
 * @param posts   history (fm-historia.json posts), oldest first
 * @param subjects candidate subject keys
 * @param specs   from loadSpecs()
 * @param ok      (subject, level, board) => true when there is something left to post
 * @param fixed   { subject?, level?, board? } from the command line
 */
export function pickCombo(posts, subjects, specs, ok, fixed = {}) {
  const last = (f) => { const m = new Map(); posts.forEach((p, i) => { const k = f(p); if (k != null) m.set(k, i) }); return (k) => m.get(k) ?? -1 }
  const lastS = last((p) => p.subject), lastL = last((p) => p.level), lastB = last((p) => p.board)
  const count = new Map(); for (const p of posts) { const k = `${p.subject}|${p.level}|${p.board}`; count.set(k, (count.get(k) ?? 0) + 1) }
  const hasSpecs = Object.keys(specs).length > 0
  const out = []
  for (const s of subjects) {
    if (fixed.subject && s !== fixed.subject) continue
    for (const l of LEVELS) {
      if (fixed.level && l !== fixed.level) continue
      const boards = hasSpecs ? Object.keys(specs[s] ?? {}).filter((b) => specs[s][b]?.[l]) : [null]
      for (const b of boards) {
        if (fixed.board && b !== fixed.board) continue
        if (ok(s, l, b)) out.push({ subject: s, level: l, board: b })
      }
    }
  }
  // Stable tie-break: the same day always gives the same answer, different days rotate.
  const day = Number(new Date().toISOString().slice(0, 10).replace(/-/g, ''))
  const h = (c) => [...`${c.subject}${c.level}${c.board}${day}`].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7)
  out.sort((a, b) => lastS(a.subject) - lastS(b.subject) || lastL(a.level) - lastL(b.level) || lastB(a.board) - lastB(b.board)
    || (count.get(`${a.subject}|${a.level}|${a.board}`) ?? 0) - (count.get(`${b.subject}|${b.level}|${b.board}`) ?? 0) || h(a) - h(b))
  return out[0] ?? null
}
