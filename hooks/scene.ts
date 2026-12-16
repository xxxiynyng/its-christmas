// The desktop and mobile backdrop, drawn as pixel art after snow.py: a blue
// winter night with a crescent moon over steep snowy peaks fading into mist,
// a dark lake with village lights along its far shore and a dock dressed with a garland and a lantern by the bank,
// and on the right a big fir. When the session starts, Santa walks out of the
// cabin to the stepladder, leaving footprints, carries a star up it and sets it on top; it flares, then glows softly, and the
// lights come on from the top down, warming the snow, and he climbs down,
// while presents drop in under the tree. Then he walks home and goes back in
// through the door; the ladder and the presents fade away, and his footprints
// with them, leaving the lit tree. On /snow sleigh a sleigh
// crosses the sky; a little later a reindeer pulls a sleigh in along the snow from the left, rests,
// then speeds off and climbs gently out to the right. Santa and the sleigh also come back by themselves
// (register.tsx). Snow falls in three layers.
//
// Every pixel is G units on a PW×PH grid. The scene is rebuilt when what it
// shows changes; `elapsed` (seconds since the session started) keeps the
// snow, the story and the twinkles where they were, so a rebuild never jumps.

const G = 8
const PW = 200
const PH = 125
const W = PW * G
// The picture runs on past the scene's sides by this many cells, mountains,
// forest, shore and snow, so a wide window shows more at the sides instead of
// cutting off the sky. A narrow window still shows the scene's middle.
const SIDE = 24
const X0 = -SIDE
const X1 = PW + SIDE
const SPAN = X1 - X0
const H = PH * G
// How much of the picture shows: the bottom of the snowfield is cut off, so the
// ground in front stays low and a wide window keeps the moon.
const VH = 115 * G
// Santa's walk, each way, takes WALK_SLOW seconds longer than the first cut's
// 1.6 s; T() maps the first cut's times onto the slower story: the walks
// stretch and everything after each one comes that much later.
const WALK_SLOW = 2.4
const WALK_STRETCH = 1 + WALK_SLOW / 1.6
const T = (t: number) =>
  t <= 0.4 ? t
  : t <= 2 ? 0.4 + (t - 0.4) * WALK_STRETCH
  : t <= 21 ? t + WALK_SLOW
  : t <= 22.6 ? 21 + WALK_SLOW + (t - 21) * WALK_STRETCH
  : t + 2 * WALK_SLOW
const STORY = T(23) // seconds
// The ladder fades in over the story's first moments, and out with the
// presents and footprints by its end. Santa never fades: he comes out of the
// cabin door and goes back in through it, inside the same story times.
const CAST_IN = 0.6
const CAST_OUT = T(22.2)
// Going out: the door opens (half, then wide) on the warm room, he comes
// forward out of it hat first, boots last, and steps onto the snow. Coming
// home: he arrives, the door opens, he steps in behind the frame and the room
// takes him boots first, hat last; the door shuts.
// On the doorstep he turns back to pull the door shut, turns to face us for
// a moment, and only then sets off.
const OUT_DOOR = [0.15, 0.3, 1.05, 1.25] as const // half open, wide open, half shut, shut
const OUT_LIT = [0.4, 0.55, 0.7] as const // hat, coat, boots come out of the dark
const STEP_OUT = 0.85 // his first boot on the snow
const TURN_BACK: [number, number] = [0.95, 1.35] // his back to us, shutting the door
const SET_OFF = 1.65 // done looking out; he walks
// At the ladder's foot he turns to it, hands on the rails, then puts a boot
// on the first rung, then climbs.
const FOOT_BACK = T(2) + 0.2
const STEP_UP = T(2) + 0.5
// At the top he stands a moment facing the ladder, then turns round with the
// star at his chest before he lifts it; he turns back to the ladder to go down.
const TOP_AT = T(8) - 0.45
const TOP_TURN = TOP_AT + 0.2
const TOP_LEAVE = T(16) + 0.2
// When his boots are on rung i (1 is the lowest), going up and coming down:
// eight even moves between the first rung and the top each way.
const UP = (i: number) => STEP_UP + ((i - 1) * (TOP_AT - STEP_UP)) / 8
const DOWN = (i: number) => TOP_LEAVE + ((9 - i) * (T(21) - 0.75 - TOP_LEAVE)) / 8
const HAND_DOWN = T(9.3) + 0.2 // the star is set and flared; his hand comes down
const AT_DOOR = T(22.6) - 1 // home at his doorstep
const HOME_DOOR = [AT_DOOR - 0.25, AT_DOOR - 0.05, T(23) - 0.4, T(23) - 0.2] as const
const STEP_IN = AT_DOOR + 0.25
const IN_DARK = [STEP_IN + 0.25, STEP_IN + 0.4, STEP_IN + 0.55] as const // boots, coat, hat

type RGB = [number, number, number]
const rgb = ([r, g, b]: RGB) => `rgb(${r},${g},${b})`
const n = (v: number) => Math.round(v * 100) / 100
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v)
const mix = (a: RGB, b: RGB, t: number): RGB => [0, 1, 2].map(i => Math.round(a[i]! + (b[i]! - a[i]!) * t)) as RGB

// ---------------------------------------------------------------- palette (snow.py)

const SKY_TOP: RGB = [18, 30, 72]
const SKY_LOW: RGB = [62, 86, 150]
const MOON: RGB = [250, 230, 168]
const STAR: RGB = [220, 226, 255]
const GROUND_TOP: RGB = [214, 222, 240]
const GROUND_LOW: RGB = [168, 182, 214]
const TREE: RGB = [22, 56, 42]
const TREE_DARK: RGB = [14, 40, 32]
const TREE_LIGHT: RGB = [34, 78, 56]
const TREE_SNOW: RGB = [214, 224, 242]
const TRUNK: RGB = [66, 44, 30]
const LADDER: RGB = [150, 104, 62]
const LADDER_DARK: RGB = [110, 74, 44]
const LADDER_FOOT: RGB = [46, 36, 34]
const GOLD: RGB = [255, 206, 104]
const WARM: RGB = [255, 188, 104]
const BULBS: RGB[] = [[255, 204, 110], [255, 204, 110], [255, 176, 92], [255, 232, 176]]
const SILHOUETTE: RGB = [7, 10, 26]
const MOON_RIM: RGB = [40, 52, 96]
const SANTA: RGB = [186, 44, 44]
const FLAKE: RGB = [236, 242, 255]

// Santa: red hat and suit, white trim and beard, black belt, gloves and boots.
const PERSON: Record<string, RGB> = { r: [200, 40, 48], w: [244, 244, 248], s: [240, 196, 160], k: [34, 28, 32] }
const P_STAND = ['.rrw', '.ww.', '.sw.', 'rwwr', 'rwwr', 'rrrk', 'kkk.', '.rr.', '.kk.']
// Climbing, seen from behind, five cells wide so his gloves hold both rails:
// one hand and the opposite knee up, then the other pair.
const P_CLIMB_A = ['.rrw.', '.www.', 'kwww.', 'rrrrk', '.rrr.', '.rrr.', '.kkk.', '.r.k.', '.k...']
const P_CLIMB_B = ['.rrw.', '.www.', '.wwwk', 'krrrr', '.rrr.', '.rrr.', '.kkk.', '.k.r.', '...k.']
// Onto or off the ladder, from behind: one boot on the snow, the other on
// the first rung (two rows taller than standing).
const P_STEP = ['.rrw.', '.www.', '.www.', 'krrrk', '.rrr.', '.rrr.', '.kkk.', '.r.k.', '.r...', '.r...', '.k...']
// From behind, standing: shutting the cabin door, or holding the ladder.
const P_BACK = ['.rrw.', '.www.', '.www.', 'krrrk', '.rrr.', '.rrr.', '.kkk.', '.r.r.', '.k.k.']
const P_REACH = ['...k', '.rrr', '.wwr', '.sw.', 'rwwr', 'rwwr', 'kkk.', '.rr.', '.kk.']
const PERSON_H = P_STAND.length // rows, hat to boots
const STAR_SPRITE = ['..#..', '..c..', '##c##', '.###.', '.#.#.']
const STAR_HEART: RGB = [255, 246, 214]
const DEER_A = ['........#.#', '.........#.', '........###', '.......##..', '.#######...', '########...', '.######....', '#......#...', '#.......#..']
const DEER_B = ['........#.#', '.........#.', '........###', '.......##..', '.#######...', '########...', '.######....', '.#....#....', '..#...#....']
// Presents under the tree: a box, its shaded side, the ribbon and its bow.
// Snow lying on the presents' lids, and its shaded edge.
const GIFT_SNOW: RGB = [232, 238, 252]
const GIFT_SNOW_SHADE: RGB = [176, 190, 226]
const GIFTS: { rows: string[]; colors: Record<string, RGB>; x: number; at: number }[] = [
  { rows: ['.y.y..', '..y...', 'wwywws', 'bwybbd', 'yyyyyd', 'bbybbd', 'bbybbd'], colors: { b: [196, 38, 52], d: [128, 20, 34], y: [255, 206, 104], w: GIFT_SNOW, s: GIFT_SNOW_SHADE }, x: 3, at: T(0.5) },
  { rows: ['.r.r.', '..r..', 'wwrws', 'gwrgd', 'rrrrd', 'ggrgd'], colors: { g: [40, 132, 86], d: [24, 86, 58], r: [230, 60, 70], w: GIFT_SNOW, s: GIFT_SNOW_SHADE }, x: 10, at: T(1.0) },
  { rows: ['.yy.', 'wyws', 'cycd', 'yyyd', 'cycd'], colors: { c: [96, 140, 220], d: [60, 92, 160], y: [255, 206, 104], w: GIFT_SNOW, s: GIFT_SNOW_SHADE }, x: -7, at: T(1.5) },
  { rows: ['.rr.', 'wrws', 'orwd', 'rrrd', 'orod', 'orod'], colors: { o: [232, 176, 72], d: [176, 120, 44], r: [204, 44, 58], w: GIFT_SNOW, s: GIFT_SNOW_SHADE }, x: -20, at: T(2.0) },
]
const SLEIGH = ['...rr.....', '..rrrr.gg.', '#.rrrr.gg.', '#########.', '.########.', '..#....#..', '##########']

// ---------------------------------------------------------------- helpers

function seeded(seed: number): () => number {
  let a = seed >>> 0

  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)

    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// A fixed 0–1 value per grid cell, for dithering.
function h01(x: number, y: number, k = 0): number {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(k, 2246822519)
  h = Math.imul(h ^ (h >>> 13), 1274126177)

  return ((h ^ (h >>> 16)) & 0xffff) / 65535
}

// Pixels collected per colour (or per CSS class), merged into runs, one path each.
class Pixels {
  private rows = new Map<string, Map<number, number[]>>()

  put(x: number, y: number, color: RGB | string): void {
    const key = typeof color === 'string' ? `.${color}` : rgb(color)
    let byRow = this.rows.get(key)
    if (!byRow) {
      byRow = new Map()
      this.rows.set(key, byRow)
    }
    const row = byRow.get(y | 0) ?? []
    row.push(x | 0)
    byRow.set(y | 0, row)
  }

  rect(x: number, y: number, w: number, h: number, color: RGB | string): void {
    for (let j = 0; j < h; j += 1) for (let i = 0; i < w; i += 1) this.put(x + i, y + j, color)
  }

  svg(attrs = ''): string {
    let out = ''

    for (const [key, byRow] of this.rows) {
      // A plain color draws each run as a line one cell thick along the row's
      // middle, the next run on the row a step on from the last; a class keeps
      // filled cells, as its CSS paints fill.
      const isLine = !key.startsWith('.')
      let d = ''
      for (const [y, xs] of byRow) {
        const sorted = [...new Set(xs)].sort((a, b) => a - b)
        let start = sorted[0]!
        let prev = start
        let end = -1
        for (const x of [...sorted.slice(1), Number.NaN]) {
          if (x === prev + 1) {
            prev = x
            continue
          }
          const w = prev - start + 1
          if (!isLine) d += `M${start} ${y}h${w}v1h${-w}z`
          else d += end < 0 ? `M${start} ${y + 0.5}h${w}` : `m${start - end} 0h${w}`
          end = prev + 1
          start = x
          prev = x
        }
      }
      const paint = isLine ? `stroke="${key}"` : `class="${key.slice(1)}"`
      out += `<path ${paint}${attrs} d="${d}"/>`
    }

    // Drawn in cells, scaled up once: the paths stay short.
    return out && `<g transform="scale(${G})" fill="none" stroke-width="1">${out}</g>`
  }
}

function sprite(rows: string[], colors: Record<string, RGB>, x = 0, y = 0): string {
  const px = new Pixels()
  rows.forEach((row, j) => [...row].forEach((ch, i) => ch !== '.' && px.put(x + i, y + j, colors[ch]!)))

  return px.svg()
}

// A dark shape with moonlight along its top edges.
function silhouette(rows: string[], extra: Record<string, RGB> = {}, x = 0, y = 0): string {
  const px = new Pixels()
  rows.forEach((row, j) =>
    [...row].forEach((ch, i) => {
      if (ch === '.') return
      const above = j > 0 ? rows[j - 1]![i] ?? '.' : '.'
      px.put(x + i, y + j, extra[ch] ?? (above === '.' ? MOON_RIM : SILHOUETTE))
    }),
  )

  return px.svg()
}

// A group drawn in cells, as Pixels draws them.
const CELLS = `transform="scale(${G})" fill="none" stroke-width="1"`

// Keyframes on the story's clock, from [seconds, css] pairs.
const pct = (t: number) => `${n((clamp(t, 0, STORY) / STORY) * 100)}%`
// Keyframes that share their css share one rule: `0%,40%{opacity:0}`.
const frames = (name: string, list: [number, string][]) => {
  const by = new Map<string, string[]>()
  for (const [t, css] of list) by.set(css, [...(by.get(css) ?? []), pct(t)])
  return `@keyframes ${name}{${[...by].map(([css, at]) => `${at.join(',')}{${css}}`).join('')}}`
}

// Shown only over the given spans of the story; instant switches.
function spans(name: string, on: [number, number][], rest: 0 | 1): string {
  const list: [number, string][] = [[0, `opacity:${on.some(([a]) => a <= 0) ? 1 : 0}`]]
  for (const [a, b] of on) {
    if (a > 0) list.push([a - 0.01, 'opacity:0'], [a, 'opacity:1'])
    list.push([b - 0.01, 'opacity:1'], [b, 'opacity:0'])
  }
  list.push([STORY, `opacity:${rest}`])

  return frames(name, list)
}

// Where an infinite animation stands `elapsed` seconds in.
const phase = (offset: number, period: number, elapsed: number) => n(-(((offset + elapsed) % period) + period) % period)

// The snow and the stars cover the whole picture, so each time one of them moves
// the browser has to draw the whole picture again. Moving every display frame
// (60 or 120 a second) is more than a big backdrop can keep up with: frames get
// late and the motion stalls. So they move in steps on one shared clock, FPS
// times a second, every step landing on the same tick: a steady rate the
// machine can hold. A divisor of 60 and 120 (20, 30, 60) keeps the beat even.
const FPS = 20
const ticks = (seconds: number) => Math.max(1, Math.round(seconds * FPS))
// Where a long timeline's keyframe falls, in percent. Two decimals of a minute is
// 6 ms, enough for a step to miss its tick and show a frame late.
const fine = (percent: number) => Number(percent.toFixed(4))
const onBeat = (seconds: number) => Math.round(seconds * FPS) / FPS
const onTick = (seconds: number) => n(ticks(seconds) / FPS)
// `phase`, rounded to a tick so the delay keeps every group on the same beat.
const tickPhase = (offset: number, period: number, elapsed: number) => n(-Math.round((((offset + elapsed) % period) + period) % period * FPS) / FPS)

// The same goes for the small lights: one lamp fading at the display's own rate
// has the whole picture drawn 60 times a second, however slow the snow. Fades are
// slow and faint, so they step GLOW_FPS times a second, on beats the snow's ticks
// share, and cost no drawing of their own. A divisor of FPS keeps them on the beat.
const GLOW_FPS = 5
const beats = (seconds: number) => Math.max(1, Math.round(seconds * GLOW_FPS))
// Duration and timing of a to-and-fro fade of about `seconds` each way.
const glow = (seconds: number) => `${n(beats(seconds) / GLOW_FPS)}s steps(${beats(seconds)}) infinite alternate`
const glowPhase = (offset: number, seconds: number, elapsed: number) => {
  const period = (2 * beats(seconds)) / GLOW_FPS
  return n(-Math.round(((((offset + elapsed) % period) + period) % period) * GLOW_FPS) / GLOW_FPS)
}

// ---------------------------------------------------------------- layout

const GROUND = Math.round(PH * 0.84) // 105
const TREE_H = 36 // smaller than the original 52, to share the right with the cabin
const CX = 185 // right of the veil's edge (was 170)
const TIP = GROUND - TREE_H
const HW_MAX = TREE_H * 0.42
const LADDER_CX = CX - 4.5
const LADDER_TOP = TIP + 10
const RUNG = 3
const LEAN = 7 // how far the ladder's top sits right of its foot
// The middle of the ladder at row y: its foot out from the tree, its top resting on it.
const ladderX = (y: number) => LADDER_CX - 5.5 + (LEAN * (GROUND - y)) / (GROUND - LADDER_TOP)
const PERSON_X = LADDER_CX - 2 // a climber's left edge, before the lean
const OFF_X = LADDER_CX - 12
const MOON_AT: [number, number, number] = [34, 24, 6]
// How tall the mountains stand, against their first design.
const MOUNTAIN_SCALE = 0.9
// What a window always shows from side to side: the parked sleigh and the moon
// at the left, the whole tree at the right. The view is a square that keeps its
// foot, so a window shape only changes how much sky shows above.
const VIEW_X = 6
const VIEW_W = 200
const VIEW_TOP = VH - VIEW_W * G
// How many cells the moon comes down from each window shape up: the wider the
// window, the more of the sky's top is cut off.
const MOON_DOWN: [string, number][] = [['2/1', 8], ['11/5', 16], ['12/5', 22], ['13/5', 27]]

// Four tiers, each [top, bottom, width] as fractions of the tree.
const TIERS: [number, number, number][] = [[0, 0.3, 0.44], [0.16, 0.5, 0.66], [0.36, 0.72, 0.86], [0.56, 0.9, 1]]

function hwAt(y: number): number {
  const rel = (y - TIP) / TREE_H
  let best = -1
  for (const [a, b, m] of TIERS) if (rel >= a && rel <= b) best = Math.max(best, 0.6 + HW_MAX * m * ((rel - a) / (b - a)))

  return best
}

// Whether a tier's needles reach the pixel at (x, y). Below its widest row the
// lowest tier's hem breaks into clumps a row deep, so the tree doesn't end in a
// ruled line; the hem stays level from side to side.
function inTier(x: number, y: number, [a, b, m]: [number, number, number], k: number): boolean {
  const rel = (y - TIP) / TREE_H
  if (rel < a) return false
  const hwB = 0.6 + HW_MAX * m
  const dx = Math.abs(x + 0.5 - (CX + 0.5))
  if (rel <= b) return dx <= 0.6 + HW_MAX * m * ((rel - a) / (b - a)) + 0.5
  if (k !== TIERS.length - 1 || dx > hwB - 0.5) return false
  const clump = Math.floor((x + 1) / 3) % 2 === 0 && h01(x, k, 21) < 0.75 ? 1 : 0
  return y - Math.floor(TIP + b * TREE_H) <= clump
}

function inTree(x: number, y: number): boolean {
  return TIERS.some((tier, k) => inTier(x, y, tier, k))
}

// The half-width that colours the needles at row y, counting the hanging hems.
function shadeHw(y: number): number {
  const rel = (y - TIP) / TREE_H
  let best = hwAt(y)
  for (const [a, b, m] of TIERS) if (rel > b && rel <= b + 4 / TREE_H && rel >= a) best = Math.max(best, 0.6 + HW_MAX * m)

  return best
}

// ---------------------------------------------------------------- the still scene

// Mountains after the references: steep, jagged peaks deep in snow, gullies
// running down their faces, the shade falling along each ridge rather than
// splitting a peak down the middle; their feet lost in mist behind the pines.
const ROCK_FAR: RGB = [78, 98, 152]
const ROCK_FAR_SHADE: RGB = [62, 80, 134]
const SNOW_FAR: RGB = [184, 198, 234]
const SNOW_FAR_SHADE: RGB = [132, 150, 204]
const ROCK: RGB = [40, 54, 98]
const ROCK_SHADE: RGB = [26, 36, 72]
const SNOW_LIT: RGB = [222, 230, 248]
const SNOW_SHADE: RGB = [150, 168, 214]
// At night the peaks' snow sits back in the dark rather than glowing white:
// each snow colour on the mountains has a dimmer night twin, drawn by class so
// the daylight look can bring the white back.
const PEAK_SNOW: [RGB, string, RGB][] = [
  [SNOW_FAR, 'pk0', [118, 134, 182]],
  [SNOW_FAR_SHADE, 'pk1', [92, 108, 160]],
  [SNOW_LIT, 'pk2', [140, 154, 196]],
  [SNOW_SHADE, 'pk3', [96, 112, 162]],
]
const PEAK_NIGHT = new Map(PEAK_SNOW.map(([day, cls, night]) => [rgb(day), { cls, night }]))
const PEAK_CSS = (look: 'day' | 'night') => PEAK_SNOW.map(([day, cls, night]) => `.${cls}{fill:${rgb(look === 'day' ? day : night)}}`).join('')
const MIST: RGB = [108, 130, 188]
const MIST_TOP = 62
const SHORE = 88 // the far shore: the pines' feet, where the water begins
// How thick the mist hangs at row y, thickening down to the pines.
const mistAt = (y: number) => 0.78 * clamp((y - MIST_TOP) / (SHORE - MIST_TOP), 0, 1) ** 1.4
const PINE_BACK: RGB = [38, 58, 96]
const PINE: RGB = [18, 28, 54]

// Open water at night: it mirrors the far shore and the mountains, darkening
// toward us, broken by ripples.
const WATER_DEEP: RGB = [10, 18, 44]
const WATER_GLINT: RGB = [150, 174, 224]
const STONE: RGB = [52, 58, 86]
const STONE_DARK: RGB = [30, 34, 56]
const STONE_LIT: RGB = [92, 102, 138]
const WOOD: RGB = [146, 98, 62]
const WOOD_LIT: RGB = [178, 126, 82]
const WOOD_DARK: RGB = [96, 62, 44]
const WOOD_DEEP: RGB = [58, 40, 36]
const IRON: RGB = [44, 40, 52]
const GARLAND: RGB = [34, 92, 60]
const GARLAND_DARK: RGB = [20, 60, 44]
const BOW: RGB = [204, 44, 58]
const BOW_DARK: RGB = [140, 26, 40]
// The dock, out from the near bank, and the lantern on its far post.
// The whole lake sits this many cells left of its first place.
const LAKE_SHIFT = -6
// Right of the moon's path on the water, so the two don't overlap.
const DOCK = { x0: 48 + LAKE_SHIFT, x1: 68 + LAKE_SHIFT, y: 98 }
const LANTERN: [number, number] = [DOCK.x0, DOCK.y - 12]

const FIELD: RGB = [186, 198, 232]
const FIELD_FAR: RGB = [160, 176, 216]
// The near bank, where the snow we stand on meets the water.
const bankTop = (x: number) => GROUND - 2 + Math.round(1.2 * Math.sin(x * 0.07 + 1) + 0.8 * Math.sin(x * 0.19 + 2))
// The lake: an oval cut off by the far shore, widest at the back and closing
// in toward us, its edges a little uneven. Well short of the fir, leaving open
// snow behind the chat.
const LAKE_CX = 43 + LAKE_SHIFT
const LAKE_A = 37
const LAKE_CY = SHORE - 2
const LAKE_B = GROUND - LAKE_CY + 1
const lakeHalf = (y: number) => LAKE_A * Math.sqrt(Math.max(0, 1 - ((y - LAKE_CY) / LAKE_B) ** 2))
// The first column of snow on the right at row y.
const pointX = (y: number) => Math.round(LAKE_CX + lakeHalf(y) + 1.2 * Math.sin(y * 1.1))
// The last column of snow on the left at row y.
const leftX = (y: number) => Math.round(LAKE_CX - lakeHalf(y) + 1.2 * Math.sin(y * 0.9 + 1))
const isWater = (x: number, y: number) => y > SHORE && y < bankTop(x) && x < pointX(y) && x > leftX(y)
const WATER_MID = (SHORE + GROUND) / 2
// The sky's colour at row y, as the backdrop gradient paints it.
const skyAt = (y: number): RGB => mix(SKY_TOP, SKY_LOW, clamp(y / GROUND / (GROUND / PH), 0, 1) ** 1.6)

// A range of peaks placed by hand: each a steep wedge, `l` and `r` the rows it
// drops per column on either side, so neighbours meet in a sharp notch.
type Peak = { c: number; y: number; l: number; r: number }
function range(peaks: Peak[], seed: number): (x: number) => { top: number; p: Peak } {
  return (x: number) => {
    // Each summit rounded off over a few columns, and neighbours blended so
    // they meet in a soft saddle rather than a sharp notch.
    let best = Infinity
    let p = peaks[0]!
    let sum = 0
    for (const k of peaks) {
      const d = Math.abs(x - k.c)
      const t = k.y + (x < k.c ? k.l : k.r) * (Math.sqrt(d * d + 16) - 4)
      sum += Math.exp(-t / 2)
      if (t < best) [best, p] = [t, k]
    }
    const top = -2 * Math.log(sum)
    // Broken rock along the ridge, a cell or two either way.
    const jag = 0.7 * Math.sin(x * 0.83 + seed) + 0.4 * Math.sin(x * 2.3 + seed * 2) + (h01(x, seed, 5) - 0.5) * 0.9
    return { top: Math.round(top + jag), p }
  }
}

// Paint one range as faceted rock and snow, lit from the upper left. From each
// summit a main ridge runs down toward us, leaning right: the face left of it
// takes the moonlight, the face right of it is in shade. Spurs branch off the
// ridge down the lit face, each with a sliver of shadow on its far side. Snow
// lies thick above a wavy line and, below it, only along the ridges and spurs,
// so it reaches down the mountain in fingers with rock between.
type Palette = { snow: RGB; snowShade: RGB; rock: RGB; rockShade: RGB }
function paintRange(
  paint: (x: number, y: number, c: RGB) => void,
  at: (x: number) => { top: number; p: Peak },
  seed: number,
  snowDepth: number,
  pal: Palette,
): void {
  for (let x = X0; x < X1; x += 1) {
    const { top, p } = at(x)
    const tall = SHORE - p.y
    const lean = 0.25 + h01(Math.round(p.c), 0, seed) * 0.3
    const line = p.y + tall * snowDepth + 2.5 * Math.sin(x * 0.23 + seed) + 1.5 * Math.sin(x * 0.61 + seed)
    for (let y = top; y < SHORE; y += 1) {
      const d = y - p.y
      const ridgeX = p.c + d * lean + 0.8 * Math.sin(y * 0.5 + seed)
      const lit = x < ridgeX
      // The spurs: two or three lines falling away down-left from the ridge
      // across the lit face, at uneven heights, each with a wedge of shadow on
      // its far side. The shaded face stays plain.
      let spur = Infinity // how far this pixel is from the nearest spur line
      let behindSpur = false
      if (lit) {
        for (let k = 0; k < 3; k += 1) {
          const sy = p.y + 5 + k * 9 + Math.round(h01(k, Math.round(p.c), seed) * 5)
          const len = 8 + Math.round(h01(k, 2, Math.round(p.c)) * 8)
          if (y < sy || y > sy + len) continue
          const lx = p.c + (sy - p.y) * lean - (y - sy) * (1.2 + h01(k, 1, seed) * 0.5)
          spur = Math.min(spur, Math.abs(x - lx))
          if (x > lx + 0.6 && x < lx + 1.2 + (y - sy) * 0.3) behindSpur = true
        }
      }
      // Below the snowline, snow keeps to the ridge and the spurs, thinning down.
      const reach = 1.6 - Math.max(0, y - line) * 0.16
      const snowy = y < line || (y < line + 10 && (Math.abs(x - ridgeX) < reach || spur < reach - 0.4))
      const shaded = lit ? behindSpur : true
      paint(x, y, snowy ? (shaded ? pal.snowShade : pal.snow) : shaded ? pal.rockShade : pal.rock)
    }
  }
}

function stillScene(): {
  moon: string; mountains: string; back: string; lights: string; reflect: string; shimmer: string[]; ripples: string[]; water: string; ice: string; iceEdge: string; iceLip: string; tree: string; ladder: string
} {
  const random = seeded(5)
  const hills = new Pixels()
  const moonPx = new Pixels()
  const px = new Pixels()
  // What stands beyond the water, kept by cell so the water can mirror it.
  const far = new Map<number, RGB>()
  const keep = (x: number, y: number, c: RGB) => x >= X0 && x < X1 && far.set(y * 1000 + x - X0, c)
  // The water mirrors the night snow: the day wash covers the reflection anyway.
  const mount = (x: number, y: number, c: RGB) => {
    const peak = PEAK_NIGHT.get(rgb(c))
    if (peak) (hills.put(x, y, peak.cls), keep(x, y, peak.night))
    else (hills.put(x, y, c), keep(x, y, c))
  }
  const paint = (x: number, y: number, c: RGB) => (px.put(x, y, c), keep(x, y, c))

  // Moon: a crescent, cut by a second disc up and to the right.
  const [mx, my, mr] = MOON_AT
  for (let y = my - mr; y <= my + mr; y += 1)
    for (let x = mx - mr; x <= mx + mr; x += 1)
      if (Math.hypot(x - mx, y - my) <= mr + 0.3 && Math.hypot(x - (mx + mr * 0.5), y - (my - mr * 0.3)) > mr * 0.9) moonPx.put(x, y, MOON)

  // One tall massif just right of the moon (moved a little left, off the
  // middle of the chat), lesser peaks around it, and a
  // lower, nearer range in front.
  // Every peak stands at nine tenths of its first height above the far shore,
  // its slopes eased to match so the ranges keep their width.
  const lower = (peaks: Peak[]) => peaks.map(k => ({ c: k.c, y: Math.round(SHORE - (SHORE - k.y) * MOUNTAIN_SCALE), l: k.l * MOUNTAIN_SCALE, r: k.r * MOUNTAIN_SCALE }))
  const back = range(lower([{ c: 18, y: 52, l: 0.8, r: 0.85 }, { c: 62, y: 27, l: 0.95, r: 0.85 }, { c: 142, y: 41, l: 0.85, r: 0.8 }, { c: 198, y: 48, l: 0.8, r: 0.8 }, { c: -22, y: 44, l: 0.85, r: 0.8 }, { c: 236, y: 40, l: 0.8, r: 0.85 }]), 1.3)
  const front = range(lower([{ c: 24, y: 60, l: 0.9, r: 0.95 }, { c: 52, y: 58, l: 0.95, r: 0.9 }, { c: 110, y: 55, l: 0.9, r: 0.95 }, { c: 164, y: 55, l: 0.9, r: 0.9 }, { c: -12, y: 62, l: 0.9, r: 0.9 }, { c: 212, y: 58, l: 0.95, r: 0.9 }, { c: 242, y: 62, l: 0.9, r: 0.9 }]), 4.2)
  paintRange(mount, back, 1.3, 0.55, { snow: SNOW_FAR, snowShade: SNOW_FAR_SHADE, rock: ROCK_FAR, rockShade: ROCK_FAR_SHADE })
  paintRange(mount, front, 4.2, 0.32, { snow: SNOW_LIT, snowShade: SNOW_SHADE, rock: ROCK, rockShade: ROCK_SHADE })

  // The far shore: one forest with depth. Firs stand at every distance from
  // the mist back to the water's edge, the far ones paler and taller, so the
  // rows run into one another. The forest swells into tall groves and dips
  // into low stretches and clearings, so the line never repeats. Each fir is
  // a plain cone.
  const FOREST_TONES = 4
  const tone = (d: number) => mix(PINE_BACK, PINE, Math.round(d * (FOREST_TONES - 1)) / (FOREST_TONES - 1))
  for (let y = SHORE - 3; y <= SHORE; y += 1) for (let x = X0; x < X1; x += 1) paint(x, y, tone((y - SHORE + 3) / 3))
  // How tall the forest stands here: groves and dips, from about .55 to 1.3.
  const grove = (x: number) => 0.92 + 0.26 * Math.sin(x * 0.071 + 0.6) + 0.14 * Math.sin(x * 0.19 + 2.1)
  const firs: { x: number; d: number; h: number }[] = []
  for (let k = 0; k < Math.round((190 * SPAN) / PW); k += 1) {
    const x = Math.floor(h01(k, 2, 91) * (SPAN + 4)) - 2 + X0
    const d = h01(k, 1, 90)
    // Thinner where the forest dips, so it opens into clearings there.
    if (h01(k, 4, 93) > 0.35 + grove(x) * 0.5) continue
    const r = h01(k, 3, 92)
    const tall = d < 0.5 ? 4 + r * 4.5 : 2 + r * 3.5
    const standout = h01(k, 5, 94) < 0.06 ? 2 : 0
    firs.push({ x, d, h: Math.max(2, Math.round(tall * grove(x)) + standout) })
  }
  firs.sort((a, b) => a.d - b.d)
  for (const f of firs) {
    const base = SHORE - 3 + Math.round(f.d * 3)
    const c = tone(f.d)
    const wide = f.h > 6 ? 0.42 : 0.5
    for (let j = 0; j < f.h; j += 1) {
      const half = Math.floor((j + 1) * wide)
      for (let i = -half; i <= half; i += 1) paint(f.x + i, base - f.h + j, c)
    }
  }

  const lights = new Pixels()
  const reflect = new Pixels()
  for (const cx of [14, 47, 70, 96, 121, 140, 188, -14, 214]) {
    const count = 3 + Math.floor(random() * 5)
    for (let i = 0; i < count; i += 1) {
      const x = cx + Math.floor((random() - 0.5) * 12)
      const y = SHORE - 1 - Math.floor(random() * 3)
      const k = Math.floor(random() * 4)
      lights.put(x, y, `vl v${k}`)
      // Its reflection: a broken streak running down the water below it.
      const len = 3 + Math.floor(random() * 5)
      for (let j = 1; j <= len; j += 1) if (isWater(x, SHORE + j) && h01(x, j, 33) > 0.3) reflect.put(x, SHORE + j, `rl v${k}`)
    }
  }

  // The water, the snowy point on the right and the near bank.
  // The water's outline, one run per row, for the moonlight to clip to.
  let water = ''
  for (let y = SHORE + 1; y < GROUND; y += 1) {
    let run = -1
    for (let x = X0; x <= X1; x += 1) {
      const wet = x < X1 && isWater(x, y)
      if (wet && run < 0) run = x
      if (!wet && run >= 0) {
        water += `M${run * G} ${y * G}h${(x - run) * G}v${G}h${-(x - run) * G}z`
        run = -1
      }
    }
  }
  // Water colors snap to steps of this much, so neighbours share a color.
  const STEP = 5
  for (let y = SHORE + 1; y < GROUND; y += 1) {
    for (let x = X0; x < X1; x += 1) {
      if (isWater(x, y)) {
        // Mirror what stands beyond, stretched a little and nudged sideways row
        // by row as the ripples move it, darkening toward us.
        const u = clamp((y - SHORE) / (GROUND - SHORE), 0, 1)
        const sx = clamp(x + Math.round(Math.sin(y * 2.3 + 0.7) * 1.4), X0, X1 - 1)
        const sy = SHORE - Math.round((y - SHORE - 1) * 1.7)
        const seen = mix(far.get(sy * 1000 + sx - X0) ?? skyAt(sy), MIST, sy > SHORE - 5 ? 0 : mistAt(sy))
        let c = mix(seen, WATER_DEEP, 0.28 + 0.34 * u)
        if (h01(x, y, 40) < 0.12) c = mix(c, WATER_DEEP, 0.45)
        // The banks cast a thin shadow on the water beside them.
        if (!isWater(x, y + 1) || !isWater(x + 1, y)) c = mix(c, WATER_DEEP, 0.55)
        px.put(x, y, c.map(v => Math.round(v / STEP) * STEP) as RGB)
      } else if (y < bankTop(x)) {
        // The point: brighter toward us, the edge at the waterline shaded.
        const t = (y - SHORE) / (GROUND - SHORE)
        const edge = isWater(x - 1, y) || isWater(x - 2, y) || isWater(x + 1, y) || isWater(x + 2, y)
        px.put(x, y, edge ? FIELD_FAR : h01(x, y, 14) < 0.06 ? FIELD_FAR : mix(FIELD_FAR, FIELD, t))
      } else px.put(x, y, 'g0')
    }
  }

  // Dark stones along the point's waterline, sitting under the snow's edge,
  // and a few where the near bank dips in.
  for (let y = SHORE + 1; y < GROUND; y += 1) {
    const x0 = pointX(y)
    if (!isWater(x0 - 1, y) || y >= bankTop(x0)) continue
    const k = h01(y, 0, 61)
    if (k < 0.8) px.put(x0, y, k < 0.35 ? STONE_DARK : STONE)
    if (h01(y, 2, 63) < 0.45 && !isWater(x0 + 1, y)) px.put(x0 + 1, y, k < 0.5 ? STONE : STONE_LIT)
  }
  for (let y = SHORE + 1; y < GROUND; y += 1) {
    const x0 = leftX(y)
    if (!isWater(x0 + 1, y) || y >= bankTop(x0)) continue
    const k = h01(y, 5, 65)
    if (k < 0.8) px.put(x0, y, k < 0.35 ? STONE_DARK : STONE)
    if (h01(y, 6, 66) < 0.45 && !isWater(x0 - 1, y)) px.put(x0 - 1, y, k < 0.5 ? STONE : STONE_LIT)
  }
  for (const sx of [9, 23, 41, 118]) {
    const by = bankTop(sx) - 1
    if (!isWater(sx, by)) continue
    ;[[0, 0, STONE], [1, 0, STONE_DARK], [0, -1, STONE_LIT], [-1, 0, STONE_DARK]].forEach(([dx, dy, c]) => isWater(sx + (dx as number), by + (dy as number)) && px.put(sx + (dx as number), by + (dy as number), c as RGB))
  }

  // The dock, dressed for Christmas: snowy boards, capped posts, a garland of
  // lights between them, and a lantern with a red bow on the far end. Its cells
  // go in a map first, so a later cell replaces an earlier one.
  const dock = new Map<string, [number, number, RGB]>()
  const cell = (x: number, y: number, c: RGB) => dock.set(`${x},${y}`, [x, y, c])
  const POSTS = [DOCK.x0, DOCK.x0 + 7, DOCK.x0 + 14, DOCK.x1]
  for (let x = DOCK.x0 - 1; x <= DOCK.x1; x += 1) {
    cell(x, DOCK.y, (x - DOCK.x0) % 3 === 2 ? WOOD : WOOD_LIT)
    cell(x, DOCK.y + 1, WOOD_DARK)
    cell(x, DOCK.y - 1, h01(x, 0, 70) < 0.88 ? SNOW_LIT : SNOW_SHADE)
    if (h01(x, 1, 71) < 0.3) cell(x, DOCK.y - 2, SNOW_LIT)
  }
  for (let x = DOCK.x0 + 2; x < DOCK.x1; x += 4) for (let y = DOCK.y + 2; y < bankTop(x); y += 1) cell(x, y, WOOD_DEEP)
  for (const x of POSTS) {
    const top = x === DOCK.x0 ? LANTERN[1] + 3 : DOCK.y - 7
    for (let y = top; y < DOCK.y; y += 1) cell(x, y, y === DOCK.y - 1 ? WOOD_DARK : WOOD)
    if (x !== DOCK.x0) cell(x, top - 1, SNOW_LIT)
    for (let y = DOCK.y + 2; y < bankTop(x); y += 1) cell(x, y, (y - DOCK.y) % 2 ? WOOD_DARK : WOOD_DEEP)
  }
  // The walk back to the bank.
  for (let y = DOCK.y; y < bankTop(DOCK.x1); y += 1) {
    cell(DOCK.x1 - 1, y, y === DOCK.y ? WOOD_LIT : WOOD)
    cell(DOCK.x1, y, y === DOCK.y ? WOOD_LIT : WOOD_DARK)
  }
  // The lantern: a roof with snow on it, a frame and a warm pane, a bow beneath.
  const [lx, ly] = LANTERN
  cell(lx, ly - 2, SNOW_LIT)
  ;[-1, 0, 1].forEach(i => { cell(lx + i, ly - 1, IRON); cell(lx + i, ly + 2, IRON) })
  ;[0, 1].forEach(j => { cell(lx - 1, ly + j, IRON); cell(lx + 1, ly + j, IRON) })
  cell(lx - 1, ly + 4, BOW); cell(lx + 1, ly + 4, BOW); cell(lx, ly + 4, BOW_DARK)
  cell(lx - 1, ly + 5, BOW_DARK); cell(lx + 1, ly + 5, BOW_DARK)
  // A garland swagged between the post tops, with a bulb at every other cell.
  let bulb = 0
  for (let k = 0; k + 1 < POSTS.length; k += 1) {
    const a = POSTS[k]!; const b = POSTS[k + 1]!; const y0 = DOCK.y - 6
    for (let x = a + 1; x < b; x += 1) {
      const t = (x - a) / (b - a)
      const y = y0 + Math.round(2.4 * Math.sin(Math.PI * t))
      cell(x, y, (x + k) % 2 ? GARLAND : GARLAND_DARK)
      if ((x - a) % 2 === 0) {
        const c = bulb++ % 4
        lights.put(x, y + 1, `dk dk${c}`)
        for (let j = 2; j <= 4; j += 1) if (isWater(x, DOCK.y + 2 + j) && h01(x, j, 72) > 0.5) reflect.put(x, DOCK.y + 2 + j, `dkr dk${c}`)
      }
    }
    cell(b, y0, BOW)
  }
  for (const [x, y, c] of dock.values()) px.put(x, y, c)
  // The ice by day, as row runs of the cells where a test holds.
  const runs = (on: (x: number, y: number) => boolean) => {
    let d = ''
    for (let y = SHORE + 1; y <= GROUND; y += 1) {
      let run = -1
      for (let x = X0; x <= X1; x += 1) {
        const yes = x < X1 && on(x, y)
        if (yes && run < 0) run = x
        if (!yes && run >= 0) (d += `M${run * G} ${y * G}h${(x - run) * G}v${G}h${-(x - run) * G}z`, (run = -1))
      }
    }
    return d
  }
  // The water, leaving out the cells the dock stands in; the far bank's shadow
  // along its top row; and a lip of snow just outside its near edge, so the
  // ice reads apart from the snowfield.
  const ice = runs((x, y) => isWater(x, y) && !dock.has(`${x},${y}`))
  const iceEdge = runs((x, y) => isWater(x, y) && !isWater(x, y - 1) && !dock.has(`${x},${y}`))
  const iceLip = runs((x, y) => !isWater(x, y) && isWater(x, y - 1) && !dock.has(`${x},${y}`))
  lights.put(lx, ly, 'ln'); lights.put(lx, ly + 1, 'ln')
  for (let j = 0; j <= 6; j += 1) if (isWater(lx, DOCK.y + 2 + j) && h01(lx, j, 73) > 0.2) reflect.put(lx + (j % 3 === 2 ? 1 : 0), DOCK.y + 2 + j, 'lnr')

  // Ripples: short glints on the water, two frames that trade places slowly.
  const ripples = ['', '']
  const wave = seeded(41)
  for (const f of [0, 1]) {
    for (let i = 0; i < 26; i += 1) {
      const y = SHORE + 2 + Math.floor(wave() * (GROUND - SHORE - 4))
      const x = Math.floor(wave() * 150)
      const len = 2 + Math.floor(wave() * 4)
      if (![0, len - 1].every(k => isWater(x + k, y - 1) && isWater(x + k, y + 1))) continue
      if (y >= DOCK.y - 2 && y <= DOCK.y + 3 && x + len >= DOCK.x0 - 1 && x <= DOCK.x1 + 1) continue
      ripples[f] += `M${x * G} ${y * G}h${len * G}v${G}h${-len * G}z`
    }
  }

  // The moon on the water: dashes that shimmer, two frames, wider toward us.
  const shimmer = ['', '']
  for (let y = SHORE + 2; y < GROUND; y += 1) {
    for (const f of [0, 1]) {
      if ((y + f) % 2) continue
      const w = 1 + Math.floor((y - SHORE) * 0.4) - Math.floor(h01(y, f, 8) * 2)
      const x0 = MOON_AT[0] - Math.floor(w / 2) + Math.round((h01(y, f, 9) - 0.5) * 3)
      if (w < 1 || !isWater(x0, y + 1) || !isWater(x0 + w - 1, y + 1)) continue
      shimmer[f] += `M${x0 * G} ${y * G}h${w * G}v${G}h${-w * G}z`
    }
  }

  // Snow on the ground, a little dithered.
  for (let y = GROUND; y < PH; y += 1) {
    const t = (y - GROUND) / (PH - GROUND)
    for (let x = X0; x < X1; x += 1) px.put(x, y, h01(x, y, 3) > 0.08 ? `g${Math.round(t * 3)}` : `g${Math.min(3, Math.round(t * 3) + 1)}`)
  }

  // The fir, snow along its tier edges.
  const tree = new Pixels()
  for (const [x, y] of TREE_PIXELS) {
    const hw = shadeHw(y)
    const dxn = (x - CX) / Math.max(hw, 1)
    const k = h01(x, y)
    const c =
      Math.abs(Math.abs(dxn) - 1) < 0.2 && dxn < 0.4 && k < 0.55 ? TREE_SNOW
      : k < 0.035 ? TREE_SNOW
      : dxn > 0.25 && k < 0.7 ? TREE_DARK
      : dxn < -0.35 && k < 0.5 ? TREE_LIGHT
      : TREE
    tree.put(x, y, c)
  }
  const tw = Math.max(1, Math.floor(HW_MAX * 0.12))
  // Drawn with the fir, in front of the daylight wash, and only below its boughs.
  const boughs = new Set(TREE_PIXELS.map(([x, y]) => y * 1000 + x))
  for (let y = Math.floor(TIP + TREE_H * 0.88); y <= GROUND; y += 1)
    for (let x = CX - tw; x <= CX + tw; x += 1) if (!boughs.has(y * 1000 + x)) tree.put(x, y, TRUNK)

  // A ladder leaning on the tree: two parallel rails at a steady slant, a rung
  // every few rows, rubber feet in the snow.
  const ladder = new Pixels()
  for (let y = LADDER_TOP; y <= GROUND; y += 1) {
    const c = ladderX(y)
    const l = Math.round(c - 2)
    const r = Math.round(c + 2)
    ladder.put(l, y, LADDER)
    ladder.put(r, y, LADDER_DARK)
    if ((GROUND - y) % RUNG === 0 && y < GROUND - 1 && y > LADDER_TOP) for (let x = l + 1; x < r; x += 1) ladder.put(x, y, LADDER)
  }
  ladder.put(Math.round(ladderX(GROUND) - 2), GROUND, LADDER_FOOT)
  ladder.put(Math.round(ladderX(GROUND) + 2), GROUND, LADDER_FOOT)

  return { moon: moonPx.svg(), mountains: hills.svg(), back: px.svg(), lights: lights.svg(), reflect: reflect.svg(), shimmer, ripples, water, ice, iceEdge, iceLip, tree: tree.svg(), ladder: ladder.svg() }
}

// Every pixel of the fir's crown.
const TREE_PIXELS: [number, number][] = []
const TREE_SET = new Set<string>()
for (let y = TIP; y < GROUND - 1; y += 1) {
  for (let x = Math.floor(CX - HW_MAX - 2); x <= Math.ceil(CX + HW_MAX + 2); x += 1) {
    if (!inTree(x, y)) continue
    TREE_PIXELS.push([x, y])
    TREE_SET.add(`${x},${y}`)
  }
}

// ---------------------------------------------------------------- ornaments

const RED: RGB = [196, 38, 52]
const RED_LIGHT: RGB = [255, 128, 128]
const RED_DARK: RGB = [128, 20, 34]
const GOLD_DARK: RGB = [196, 140, 52]

function ornaments(): string {
  const random = seeded(23)
  const px = new Pixels()
  const taken = new Set<string>()
  const place = (red: boolean) => {
    for (let tries = 0; tries < 60; tries += 1) {
      const y = Math.floor(TIP + 6 + random() * (TREE_H * 0.82 - 6))
      const hw = hwAt(y)
      if (hw < 3) continue
      const x = Math.floor(CX - hw + 1.5 + random() * (hw * 2 - 4))
      if ([0, 1, 2].some(d => taken.has(`${x + d},${y}`) || taken.has(`${x + d},${y + 1}`))) continue
      if (!TREE_SET.has(`${x + 1},${y + 1}`) || !TREE_SET.has(`${x},${y + 1}`)) continue
      for (const d of [-1, 0, 1, 2]) for (const e of [-1, 0, 1, 2]) taken.add(`${x + d},${y + e}`)
      // A 2×2 bauble: highlight top left, shade bottom right.
      px.put(x, y, red ? RED_LIGHT : GOLD)
      px.put(x + 1, y, red ? RED : GOLD)
      px.put(x, y + 1, red ? RED : GOLD)
      px.put(x + 1, y + 1, red ? RED_DARK : GOLD_DARK)
      return
    }
  }
  for (let i = 0; i < 13; i += 1) place(true)
  for (let i = 0; i < 5; i += 1) place(false)

  // A red bow just under the star.
  const bow = ['r.r', '.r.', 'r.r']
  bow.forEach((row, j) => [...row].forEach((ch, i) => ch === 'r' && px.put(CX - 1 + i, TIP + 3 + j, j === 1 ? RED_DARK : RED)))

  return px.svg()
}

// ---------------------------------------------------------------- snow on the tree
// After the story, snow settles on the branches in four stages; then the tree
// gives a shake, the snow slides off in a puff, and it starts again.

const SETTLE = 80 // seconds per cycle
const SETTLE_AT = [12, 26, 40, 54]
const SHAKE_AT = 66

function treeSnow(elapsed: number): { svg: string; css: string } {
  const random = seeded(31)
  // Exposed tops: crown pixels with open sky above them.
  const tops = TREE_PIXELS.filter(([x, y]) => !TREE_SET.has(`${x},${y - 1}`))
  const stages = [new Pixels(), new Pixels(), new Pixels(), new Pixels()]
  for (const [x, y] of tops) {
    const r = random()
    stages[r < 0.4 ? 0 : r < 0.8 ? 1 : 2]!.put(x, y, TREE_SNOW)
    if (random() < 0.85) stages[random() < 0.45 ? 2 : 3]!.put(x, y - 1, TREE_SNOW)
    if (random() < 0.45) stages[3]!.put(x, y - 2, TREE_SNOW)
  }
  // A few more on the inner branches, last stage.
  for (const [x, y] of TREE_PIXELS) if (h01(x, y, 9) < 0.06) stages[3]!.put(x, y, TREE_SNOW)

  const pct = (t: number) => `${n((t / SETTLE) * 100)}%`
  const delay = elapsed < STORY ? n(STORY - elapsed) : phase(0, SETTLE, elapsed - STORY)
  const fall = `${pct(SHAKE_AT + 0.4)}{opacity:1;transform:translate(0,0)}${pct(SHAKE_AT + 1.8)}{opacity:0;transform:translate(0,${10 * G}px)}`
  const css =
    stages.map((_, i) => `@keyframes settle${i}{0%,${pct(SETTLE_AT[i]! - 0.01)}{opacity:0;transform:translate(0,0)}${pct(SETTLE_AT[i]! + 1.5)}{opacity:1}${fall}100%{opacity:0;transform:translate(0,${10 * G}px)}}`).join('') +
    `@keyframes shake{0%,${pct(SHAKE_AT)},${pct(SHAKE_AT + 1.4)},100%{transform:translate(0,0)}` +
    [0.15, 0.35, 0.55, 0.75, 0.95, 1.15].map((t, i) => `${pct(SHAKE_AT + t)}{transform:translate(${i % 2 ? -G : G}px,0)}`).join('') +
    `}` +
    `@keyframes poof{0%,${pct(SHAKE_AT + 0.2)}{opacity:0;transform:translate(0,0)}${pct(SHAKE_AT + 0.5)}{opacity:.9}${pct(SHAKE_AT + 2.4)}{opacity:0;transform:translate(0,${6 * G}px)}100%{opacity:0;transform:translate(0,${6 * G}px)}}` +
    stages.map((_, i) => `.settle${i}{opacity:0;animation:settle${i} ${SETTLE}s linear ${delay}s infinite backwards}`).join('') +
    `.shake{animation:shake ${SETTLE}s linear ${delay}s infinite backwards}` +
    `.poof{opacity:0;animation:poof ${SETTLE}s ease-out ${delay}s infinite backwards}`

  // A puff of loose snow around the crown when it shakes.
  let poof = ''
  for (let i = 0; i < 28; i += 1) {
    const y = TIP + 4 + random() * TREE_H * 0.8
    const side = random() < 0.5 ? -1 : 1
    const x = CX + side * (hwAt(Math.floor(y)) + 1 + random() * 3)
    poof += `M${Math.floor(x) * G} ${Math.floor(y) * G}h${G}v${G}h-${G}z`
  }

  return {
    svg: stages.map((p, i) => `<g class="settle${i}">${p.svg()}</g>`).join('') + `<path class="poof" fill="${rgb(FLAKE)}" d="${poof}"/>`,
    css,
  }
}

function starField(): string {
  const random = seeded(11)
  const groups: string[] = ['', '', '', '']
  const [mx, my, mr] = MOON_AT

  for (let i = 0; i < Math.round((96 * SPAN) / PW); i += 1) {
    const x = X0 + Math.floor(random() * SPAN)
    const y = Math.floor(random() * PH * 0.55)
    if (Math.hypot(x - mx, y - my) < mr * 3) continue
    const a = n(0.35 + random() * 0.5)
    groups[i % 4] += `<rect x="${x * G}" y="${y * G}" width="${G}" height="${G}" opacity="${a}"/>`
  }

  return groups.map((g, i) => `<g class="star s${i}">${g}</g>`).join('')
}

// The fir's lights, in five garlands from the top down.
type Bulb = { x: number; y: number; rel: number; jit: number; c: RGB; tw: number }

function bulbs(): Bulb[] {
  const random = seeded(17)
  const out: Bulb[] = []

  for (const rel0 of [0.14, 0.3, 0.46, 0.62, 0.78]) {
    const y0 = TIP + TREE_H * rel0
    const y1 = y0 + TREE_H * 0.1
    const x0 = CX - Math.max(hwAt(y0), 1) + 1
    const x1 = CX + Math.max(hwAt(y1), 1) - 1
    const count = Math.max(2, Math.floor(Math.hypot(x1 - x0, y1 - y0) / 2.6))
    for (let i = 0; i <= count; i += 1) {
      const t = i / count
      const x = x0 + (x1 - x0) * t
      const y = y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * TREE_H * 0.035
      const hw = hwAt(y)
      if (hw < 1 || Math.abs(x - CX) > hw - 0.5) continue
      out.push({ x: Math.floor(x), y: Math.floor(y), rel: (y - TIP) / TREE_H, jit: random() * 0.25, c: BULBS[Math.floor(random() * BULBS.length)]!, tw: 2 + random() * 1.6 })
    }
  }

  return out
}

// Three layers of falling snow, each split into groups that drift on their own.
type SnowLayer = { name: string; count: number; fall: number; alpha: number; drift: number }
const SNOW: SnowLayer[] = [
  { name: 'far', count: Math.floor((PW * PH) / 150), fall: 28, alpha: 0.4, drift: 1 },
  { name: 'mid', count: Math.floor((PW * PH) / 190), fall: 15.4, alpha: 0.7, drift: 2 },
  { name: 'near', count: Math.floor((PW * PH) / 380), fall: 9.4, alpha: 1, drift: 3 },
]

// How the backdrop snow falls at each /snow level: how many flakes (against
// normal), how fast they fall, and how far the wind carries them sideways while
// they cross the screen (a fraction of its height). Off: none at all.
export type SnowLevelName = 'off' | 'light' | 'normal'
type Weather = { count: number; speed: number; slant: number }
const WEATHER: Record<Exclude<SnowLevelName, 'off'>, Weather> = {
  light: { count: 0.45, speed: 0.7, slant: 0 },
  normal: { count: 1, speed: 1, slant: 0 },
}

function snowLayer(layer: SnowLayer, elapsed: number, seed: number, weather: Weather): string {
  const random = seeded(seed)
  // The wind carries each flake this many cells right as it falls a screen, so
  // flakes start as far left of the scene to keep its left edge snowing.
  const shift = Math.round(weather.slant * PH * (layer.drift / 2))
  const per = Math.ceil((layer.count * weather.count * (SPAN + shift)) / PW / 3)
  let out = ''

  for (let g = 0; g < 3; g += 1) {
    let d = ''
    for (let i = 0; i < per; i += 1) {
      // In cells: the path is scaled up once below. A fill closes each square by
      // itself, so none spells out its last side.
      const x = X0 + Math.floor(random() * (SPAN + shift)) - shift
      const y = Math.floor(random() * PH)
      d += `M${x} ${y}h1v1h-1M${x - shift} ${y - PH}h1v1h-1`
    }
    const fall = onTick((layer.fall / weather.speed) * (0.85 + random() * 0.3))
    const sway = onTick(5 + random() * 4)
    // Both move in steps of one tick (the sway goes to and fro in a straight line,
    // a hair a step: too small to see), each with its own delay to stay out of step.
    out +=
      `<g class="fall" style="animation:fall${shift} ${fall}s steps(${ticks(fall)}) ${tickPhase(random() * fall, fall, elapsed)}s infinite">` +
      `<g style="animation:sw${layer.drift} ${sway}s steps(${ticks(sway)}) ${tickPhase(random() * sway, sway, elapsed)}s infinite alternate">` +
      `<path transform="scale(${G})" d="${d}"/></g></g>`
  }

  // fill-opacity, not opacity: a group's opacity makes the browser draw the group
  // on its own full-size sheet and blend it back, every frame, for each layer.
  return `<g class="snow" fill-opacity="${layer.alpha}">${out}</g>`
}

// ---------------------------------------------------------------- the tree story

function story(elapsed: number): { spill: string; deco: string; person: string; prints: string; door: string; css: string } {
  const live = elapsed < STORY
  const delay = `animation-delay:${n(-elapsed)}s`
  const steps = Math.floor((GROUND - LADDER_TOP) / RUNG)
  const at = (x: number, feet: number) => `transform:translate(${n(x * G)}px,${n((feet - PERSON_H) * G)}px)`
  // On the ladder, the climber's left edge follows its slant.
  const on = (feet: number) => at(Math.round(ladderX(feet) - 2), feet)

  // Where Santa stands, second by second: out of the door and along the walk,
  // up the ladder and down, and back home.
  // The walk's points, in whole cells. He moves a cell at a time, his legs
  // stepping as he goes, and at one pace: each leg takes time for its length.
  const spot = (k: number) => walkPoint(k / LEGS).map(Math.round) as [number, number]
  const cells = (k: number, j: number) => Math.max(Math.abs(spot(k)[0] - spot(j)[0]), Math.abs(spot(k)[1] - spot(j)[1]))
  const walk = (k: number, next = k) => {
    const [x, y] = spot(k)
    const n = next < 0 || next > LEGS ? 0 : cells(k, next)
    return `${at(x - 2, y + 1)};animation-timing-function:${n ? `steps(${n})` : 'step-end'}`
  }
  const far = (k: number) => Array.from({ length: k }, (_, j) => cells(j, j + 1)).reduce((a, b) => a + b, 0)
  const legAt = ([a, b]: [number, number], k: number) => a + ((b - a) * far(k)) / far(LEGS)
  // In the doorway his boots are on the sill, a row in from the doorstep.
  const inside = `${at(Math.round(DOOR_X - 2), HUT_Y + 1)};animation-timing-function:step-end`
  const path: [number, string][] = [[0, inside], [STEP_OUT - 0.01, inside], [STEP_OUT, walk(0)]]
  for (let k = 0; k <= LEGS; k += 1) path.push([legAt(WALK_OUT, k), walk(k, k + 1)])
  // On the ladder he faces it: his gloves on the rails, his boots on a rung.
  // He moves a row at a time (the walk's default timing is steps(3), a rung's
  // height), up and down the same rungs.
  const back = (feet: number, tf = '') => `${at(Math.round(ladderX(feet - 3) - 2), feet)}${tf && `;animation-timing-function:${tf}`}`
  const rung = (i: number) => GROUND - i * RUNG
  const step = back(GROUND - 2, 'step-end') // P_STEP, two rows taller: its near boot on the snow
  path.push([T(2) + 0.03, back(GROUND, 'step-end')], [FOOT_BACK, step])
  for (let i = 1; i <= steps; i += 1) path.push([UP(i), back(rung(i), i === steps ? 'steps(2)' : '')])
  path.push([TOP_AT, on(LADDER_TOP)], [TOP_LEAVE, `${on(LADDER_TOP)};animation-timing-function:steps(2)`])
  for (let i = steps; i >= 1; i -= 1) path.push([DOWN(i), back(rung(i), i === 1 ? 'step-end' : '')])
  path.push([DOWN(1) + 0.15, step], [T(21) - 0.3, back(GROUND, 'step-end')])
  for (let k = LEGS; k >= 0; k -= 1) path.push([WALK_HOME[1] - legAt(WALK_HOME, k) + WALK_HOME[0], walk(k, k - 1)])
  path.push([STEP_IN - 0.01, walk(0)], [STEP_IN, inside], [STORY, inside])

  // His footprints, leg by leg, each leg showing as he finishes it; they all
  // go with him at the end.
  const legs = Array.from({ length: LEGS }, () => new Pixels())
  for (let t = 0; t <= 1; t += 0.01) {
    const [x, y] = walkPoint(t)
    const leg = legs[Math.min(LEGS - 1, Math.floor(t * LEGS))]!
    for (let dx = -1; dx <= 1; dx += 1) if (h01(Math.round(x + dx), Math.round(y), 43) < 0.7) leg.put(Math.round(x + dx), Math.round(y), 'tp0')
  }
  for (let s = 0; s <= 24; s += 1) {
    const t = s / 24
    const [x, y] = walkPoint(t)
    legs[Math.min(LEGS - 1, Math.floor(t * LEGS))]!.put(Math.round(x + (s % 2 ? -0.7 : 0.7)), Math.round(y), 'tp1')
  }
  // His first step: a print by the doorstep as his first boot touches the snow.
  const first = new Pixels()
  for (const s of [0, 1]) first.put(Math.round(DOOR_X + (s ? -0.7 : 0.7)), HUT_Y + 1 + s, 'tp1')
  const bare = (svg: string) => svg.replace(/^<g[^>]*>|<\/g>$/g, '')
  const prints = `<g ${CELLS}><g class="tr${LEGS}">${bare(first.svg())}</g>` + legs.map((leg, k) => `<g class="tr${k}">${bare(leg.svg())}</g>`).join('') + '</g>'
  const shows = (k: number) => (k === LEGS ? STEP_OUT : legAt(WALK_OUT, k + 1))
  const trod = [...legs, first].map((_, k) => frames(`tr${k}`, [[0, 'opacity:0'], [shows(k) - 0.01, 'opacity:0'], [shows(k), 'opacity:1'], [CAST_OUT, 'opacity:1'], [STORY, 'opacity:0']])).join('')

  // Which pose shows: alternate hands and feet from rung to rung.
  const climbA: [number, number][] = []
  const climbB: [number, number][] = []
  for (let i = 1; i <= steps; i += 1) {
    // The same pose between the same two rungs, up or down.
    ;(i % 2 ? climbA : climbB).push([UP(i), i < steps ? UP(i + 1) : TOP_AT])
    ;(i % 2 ? climbA : climbB).push([i < steps ? DOWN(i + 1) : TOP_LEAVE, i > 1 ? DOWN(i) : DOWN(1) + 0.15])
  }

  // The star: carried at his chest up the ladder, lifted in his raised hand
  // beside the tip, pressed onto it, and set right there: it shows full size
  // and flares where his hand held it, and only then does his hand come down.

  // Which door shows, and which Santa: the one in the doorway, behind the
  // frame, or the one out on the snow, in front of everything.
  const [o1, o2, o3, o4] = OUT_DOOR
  const [h1, h2, h3, h4] = HOME_DOOR
  const doorCss =
    spans('santa', [[STEP_OUT, STEP_IN]], 0) +
    spans('sin', [[0, STEP_OUT], [STEP_IN, STORY]], 0) +
    spans('dshut', [[0, o1], [o4, h1], [h4, STORY]], 1) +
    spans('dhalf', [[o1, o2], [o3, o4], [h1, h2], [h3, h4]], 0) +
    spans('dint', [[o1, o4], [h1, h4]], 0) +
    spans('dh', [[0, OUT_LIT[0]!], [IN_DARK[2]!, STORY]], 0) +
    spans('dc', [[0, OUT_LIT[1]!], [IN_DARK[1]!, STORY]], 0) +
    spans('dl', [[0, OUT_LIT[2]!], [IN_DARK[0]!, STORY]], 0)

  const linear = ['santa', 'sin', 'dshut', 'dhalf', 'dint', 'dh', 'dc', 'dl', 'p-stand', 'lw', 'l0', 'p-step', 'hold', 'star-in', 'p-back', 'p-a', 'p-b', 'p-reach', 'carry', 'spill', 'cast', ...[...legs, first].map((_, k) => `tr${k}`)]
  const css =
    doorCss +
    frames('who', path) +
    spans('p-stand', [[0, TURN_BACK[0]], [TURN_BACK[1], T(2)], [TOP_TURN, T(8)], [HAND_DOWN, T(16)], [T(21), STORY]], 1) +
    spans('p-step', [[FOOT_BACK, STEP_UP], [DOWN(1) + 0.15, T(21) - 0.3]], 0) +
    spans('lw', [[SET_OFF, T(2)], WALK_HOME], 0) +
    spans('l0', [[0, SET_OFF], [T(2), T(21)], [AT_DOOR, STORY]], 1) +
    spans('p-back', [TURN_BACK, [T(2), FOOT_BACK], [TOP_AT, TOP_TURN], [T(16), TOP_LEAVE], [T(21) - 0.3, T(21)]], 0) +
    spans('p-a', climbA, 0) +
    spans('p-b', climbB, 0) +
    spans('p-reach', [[T(8), HAND_DOWN]], 0) +
    spans('carry', [[0, T(8)]], 0) +
    frames('hold', [[0, 'opacity:0'], [T(8) - 0.01, 'opacity:0'], [T(8), 'opacity:1;transform:translate(0,0)'], [T(8.6) - 0.01, 'opacity:1;transform:translate(0,0)'], [T(8.6), `opacity:1;transform:translate(0,${-G}px)`], [T(9.3) - 0.01, `opacity:1;transform:translate(0,${-G}px)`], [T(9.3), `opacity:0;transform:translate(0,${-G}px)`], [STORY, `opacity:0;transform:translate(0,${-G}px)`]]) +
    // The presents are drawn in cells, so they drop in cells.
    GIFTS.map((g, i) => frames(`gift${i}`, [[0, 'opacity:0;transform:translate(0,-3px)'], [g.at, 'opacity:0;transform:translate(0,-3px)'], [g.at + 0.3, 'opacity:1;transform:none'], [g.at + 0.42, 'opacity:1;transform:translate(0,-.5px)'], [g.at + 0.55, 'opacity:1;transform:none'], [CAST_OUT, 'opacity:1;transform:none'], [STORY, 'opacity:0;transform:none']])).join('') +
    spans('star-in', [[T(9.3), STORY]], 1) +
    frames('flare', [[0, 'opacity:0;transform:scale(1)'], [T(9.3), 'opacity:0;transform:scale(1)'], [T(9.35), 'opacity:1;transform:scale(2.6)'], [T(10.5), 'opacity:1;transform:scale(1)'], [STORY, 'opacity:1;transform:scale(1)']]) +
    frames('glow', [[0, 'opacity:0'], [T(9.3), 'opacity:0'], [T(10.6), 'opacity:1'], [STORY, 'opacity:1']]) +
    frames('spill', [[0, 'opacity:0'], [T(9.8), 'opacity:0;animation-timing-function:steps(45)'], [T(14.3), 'opacity:1'], [STORY, 'opacity:1']]) +
    frames('cast', [[0, 'opacity:0'], [CAST_IN, 'opacity:1'], [CAST_OUT, 'opacity:1'], [STORY, 'opacity:0']]) +
    trod +
    (live
      ? `.who{animation:who ${STORY}s steps(3) both;${delay}}` +
        // The linear ones share one rule and each names its keyframes.
        `${linear.map(k => `.${k}`).join(',')}{animation:${STORY}s linear both;${delay}}${linear.map(k => `.${k}{animation-name:${k}}`).join('')}` +
        `.flare{animation:flare ${STORY}s ease-out both;${delay}}` +
        `.glow{animation:glow ${STORY}s ease-out both;${delay}}` +
        GIFTS.map((_, i) => `.gift${i}{animation:gift${i} ${STORY}s ease-in both;${delay}}`).join('') +
        `.bulb{animation:bulb-on .35s steps(7) both}`
      : '') +
    `.bulb circle{opacity:.5}.l1,.l2{animation:wk .4s step-end infinite}.l2{animation-delay:-.2s}@keyframes wk{50%{opacity:0}}` +
    `.breathe{animation:breathe ${glow(4.2)}}@keyframes breathe{from{opacity:.55}to{opacity:.9}}` +
    `.who{transform:translate(${n(OFF_X * G)}px,${n((GROUND - PERSON_H) * G)}px)}.lw,.p-step,.hold,.p-back,.p-a,.p-b,.p-reach,.carry{opacity:0}` +
    // Between stories nobody is there: no Santa, ladder, presents or footprints.
    `.cast,.santa,.sin,.dint,.dhalf,.dh,.dc,.dl,${GIFTS.map((_, i) => `.gift${i}`).join(',')},${[...legs, first].map((_, k) => `.tr${k}`).join(',')}{opacity:0}`

  const lights = bulbs()
    .map(b => {
      const on = onBeat(T(9.8) + b.rel * 4.5 + b.jit)
      return (
        `<g class="bulb" style="animation-delay:${n(on - elapsed)}s">` +
        `<g style="animation:tk ${glow(b.tw)} ${glowPhase(b.jit * 9, b.tw, elapsed)}s">` +
        `<circle cx="${n((b.x + 0.5) * G)}" cy="${n((b.y + 0.5) * G)}" r="${n(2.2 * G)}" fill="url(#bulb)"/>` +
        `<rect x="${b.x * G}" y="${b.y * G}" width="${G}" height="${G}" fill="${rgb(b.c)}"/></g></g>`
      )
    })
    .join('')

  const tipX = (CX + 0.5) * G
  const tipY = (TIP + 0.5) * G
  const spill =
    `<g class="spill"><ellipse cx="${CX * G}" cy="${GROUND * G}" rx="${n(HW_MAX * 1.6 * G)}" ry="${18 * G}" fill="url(#warm)"/></g>`
  // As Santa comes, the presents drop in under the tree one by one.
  const gifts = `<g ${CELLS}>${GIFTS.map((g, i) => `<g class="gift${i}">${bare(sprite(g.rows, g.colors, CX + g.x, GROUND - g.rows.length + 1))}</g>`).join('')}</g>`
  const deco =
    gifts +
    lights +
    `<g class="star-in"><g class="flare" style="transform-origin:${tipX}px ${tipY}px"><circle cx="${tipX}" cy="${tipY}" r="${3 * G}" fill="url(#gold)"/></g>` +
    // Once set, the star shines a little brighter: a soft halo and four short, faint rays that slowly breathe.
    `<g class="glow"><g class="breathe">` +
    `<circle cx="${tipX}" cy="${tipY}" r="${4.5 * G}" fill="url(#starglow)" shape-rendering="auto"/>` +
    `<rect x="${tipX - 5 * G}" y="${tipY - G / 4}" width="${10 * G}" height="${G / 2}" fill="url(#rayh)" shape-rendering="auto"/>` +
    `<rect x="${tipX - G / 4}" y="${tipY - 5 * G}" width="${G / 2}" height="${10 * G}" fill="url(#rayv)" shape-rendering="auto"/>` +
    `</g></g>` +
    sprite(STAR_SPRITE, { '#': GOLD, c: STAR_HEART }, CX - 2, TIP - 2) +
    `</g>`
  const door = doorway()
  // All his poses share one scaled group, so they are drawn in cells.
  const pose = (rows: string[], y = 0) => sprite(rows, PERSON, 0, y).replace(/^<g[^>]*>|<\/g>$/g, '')
  const person =
    `<g class="who"><g ${CELLS}>` +
    // Standing, his legs are their own piece: while he walks they give way to
    // two stepping frames that take turns.
    `<g class="p-stand"><g id="ps">${pose(P_STAND.slice(0, 7))}<g class="l0">${pose(P_STAND.slice(7), 7)}</g></g>` +
    `<g class="lw"><g class="l1">${pose(['.rk.', '.k..'], 7)}</g><g class="l2">${pose(['.kr.', '..k.'], 7)}</g></g></g>` +
    `<g class="p-back">${pose(P_BACK)}</g><g class="p-step">${pose(P_STEP)}</g><g class="p-a">${pose(P_CLIMB_A)}</g>` +
    `<g class="p-b">${pose(P_CLIMB_B)}</g><g class="p-reach">${pose(P_REACH)}</g>` +
    // The star in his raised hand: just right of the glove, then a row up, against the tip.
    `<g class="hold"><use href="#cy" y="-4"/></g>` +
    `<g class="carry"><g id="cy"><circle cx="4.5" cy="4.5" r="2" fill="url(#gold)"/><rect x="4" y="4" width="1" height="1" fill="${rgb(GOLD)}"/></g></g>` +
    `</g></g>`

  return { spill, deco, person, prints, door, css }
}

// ---------------------------------------------------------------- sleigh

const landPct = (t: number) => `${fine((clamp(t, 0, SLEIGH_SECONDS) / SLEIGH_SECONDS) * 100)}%`

function sleigh(age: number): string {
  const y = 37
  const trail = Array.from({ length: 6 }, (_, k) => {
    const x = -(k + 1) * 2.2
    return `<rect class="spark" style="animation-delay:${n(-k * 0.15)}s" x="${n(x * G)}" y="${n((4 + Math.sin(k) * 0.8) * G)}" width="${G}" height="${G}" opacity="${n(0.55 * (1 - (k + 1) / 7))}"/>`
  }).join('')
  const deer = [0, 1, 2]
    .map(i => {
      const dx = 13 + i * 12
      return (
        `<g transform="translate(${dx * G} ${-4 * G})"><g class="gallop" style="animation-delay:${n(-i * 0.2)}s">` +
        `<g class="flip-a fast">${silhouette(DEER_A)}</g><g class="flip-b fast">${silhouette(DEER_B)}</g></g></g>`
      )
    })
    .join('')
  const reins = `<rect x="${10 * G}" y="${2 * G}" width="${29 * G}" height="${G * 0.5}" fill="rgb(90,96,130)" opacity=".55"/>`

  return (
    `<g class="fly" style="animation-delay:${n(-age)}s"><g transform="translate(0 ${y * G})"><g class="drift">` +
    trail + reins + silhouette(SLEIGH, { r: SANTA, g: [60, 120, 80] }) + deer +
    `</g></g></g>`
  )
}

// ---------------------------------------------------------------- the whole

export type SceneState = {
  elapsed: number // seconds since the session started
  storyElapsed?: number // seconds since the tree story last began; absent, elapsed
  sleighAge?: number // seconds since /snow sleigh, while the sleigh is in the air
  snow?: SnowLevelName // how hard it snows, as /snow last set it; absent, normal
  sky?: 'auto' | 'day' | 'night' // as the window is (auto), or always day or night; absent, auto
}

// ---------------------------------------------------------------- the cabin
// A small log cabin just left of the fir, both clear of the chat in the
// middle, so the tree stands in a Lapland village rather than alone in a
// field: a steep gable roof under thick snow with a string of lights along its
// edges, lit windows, a door with a wreath, smoke from the chimney, and a
// trodden path from its door to the tree. Drawn in front of the daylight wash,
// like the tree.

const HUT_MID = 9 // half its width: the gable's peak and the door's middle
const HUT_W0 = HUT_MID + 2 // the first row of wall, under the eave
const HUT_X = CX - 33 // its left wall: back and to the left of the tree
const HUT_Y = GROUND - 10 // the row its walls stand on: well behind the tree, for depth
const HUT_TOP = HUT_Y - HUT_W0 - 6
const HUT_SNOW: RGB = [228, 234, 250]
const HUT_SNOW_SHADE: RGB = [176, 190, 226]
const HUT_STONE: RGB = [70, 64, 76]
const HUT_STONE_DARK: RGB = [44, 40, 52]
const HUT_FRAME: RGB = [52, 36, 34]
const HUT_WINDOW: RGB = [255, 206, 120]
const HUT_WINDOW_LIT: RGB = [255, 236, 184]
const HUT_DOOR: RGB = [112, 70, 46]
const HUT_DOOR_DARK: RGB = [78, 50, 38]
const WREATH: RGB = [40, 110, 64]
// Santa's walk: from the cabin door down to the ladder's foot, bending a
// little toward us on the way. A point is where his boots touch the snow.
const DOOR_X = Math.round(HUT_X) + HUT_MID + 0.5
const WALK_BEND: [number, number] = [CX - 20, GROUND + 2]
const walkPoint = (t: number): [number, number] => {
  const [x0, y0, x2, y2] = [DOOR_X, HUT_Y + 1, ladderX(GROUND), GROUND - 1]
  const [x1, y1] = WALK_BEND
  return [(1 - t) ** 2 * x0 + 2 * (1 - t) * t * x1 + t * t * x2, (1 - t) ** 2 * y0 + 2 * (1 - t) * t * y1 + t * t * y2]
}
// When he sets out and reaches the ladder; when he leaves it and is home.
const WALK_OUT: [number, number] = [SET_OFF, T(2)]
const WALK_HOME: [number, number] = [T(21), AT_DOOR]
// The walk in this many legs: his footprints show leg by leg behind him.
const LEGS = 8

function cabin(elapsed: number): string {
  const hx = Math.round(HUT_X)
  const m = HUT_MID
  const w0 = HUT_W0
  // Cells by [column, row] from the cabin's top left; later ones win.
  const grid = new Map<string, RGB>()
  const at = (c: number, r: number, color: RGB) => grid.set(`${c},${r}`, color)
  const box = (c0: number, r0: number, c1: number, r1: number, inner: RGB) => {
    for (let r = r0; r <= r1; r += 1) for (let c = c0; c <= c1; c += 1) at(c, r, r === r0 || r === r1 || c === c0 || c === c1 ? HUT_FRAME : inner)
  }
  const bulbs: [number, number][] = []

  // The chimney, standing behind the right slope, its cap in snow.
  at(m + 4, 1, HUT_SNOW); at(m + 5, 1, HUT_SNOW)
  for (let r = 2; r <= 5; r += 1) (at(m + 4, r, HUT_STONE), at(m + 5, r, HUT_STONE_DARK))

  // The gable: snow thick along both slopes, the lights just under it, planks
  // inside, and a small lit window up in it.
  for (let r = 0; r <= m + 1; r += 1) {
    const l = m - r
    const rr = m + r
    for (let c = l; c <= rr; c += 1) {
      const d = Math.min(c - l, rr - c)
      if (r < 2 || d === 0) at(c, r, HUT_SNOW)
      else if (d === 1) at(c, r, HUT_SNOW_SHADE)
      else if (d === 2) {
        at(c, r, WOOD_DEEP)
        if (r % 2 === 0) bulbs.push([c, r])
      } else at(c, r, r % 3 === 0 ? WOOD_DARK : WOOD)
    }
  }
  box(m - 1, m - 5, m + 1, m - 3, HUT_WINDOW)

  // Log walls under the eave: two rows of log, a dark seam, log ends at the
  // corners.
  for (let r = w0; r <= w0 + 6; r += 1) {
    const seam = (r - w0) % 3 === 2
    for (let c = 0; c <= 2 * m; c += 1) at(c, r, seam ? WOOD_DARK : WOOD)
    at(-1, r, seam ? WOOD_DARK : WOOD_LIT)
    at(2 * m + 1, r, seam ? WOOD_DARK : WOOD_LIT)
  }
  // A lit window either side of the door, snow on their sills.
  for (const c0 of [1, 2 * m - 4]) {
    box(c0, w0 + 1, c0 + 3, w0 + 4, HUT_WINDOW)
    at(c0 + 1, w0 + 2, HUT_WINDOW_LIT)
    for (let c = c0; c <= c0 + 3; c += 1) at(c, w0 + 5, HUT_SNOW)
  }
  // The door is drawn with Santa's story (door() below), so he can pass
  // through it behind its frame.
  // Snow drifted against the corners.
  const base = w0 + 6
  for (const [c, r] of [[-2, 0], [-1, 0], [0, 0], [1, 0], [-1, -1], [0, -1], [2 * m - 1, 0], [2 * m, 0], [2 * m + 1, 0], [2 * m + 2, 0], [2 * m, -1], [2 * m + 1, -1]] as [number, number][])
    at(c, base + r, HUT_SNOW)

  const px = new Pixels()

  for (const [key, color] of grid) {
    const [c, r] = key.split(',').map(Number) as [number, number]
    px.put(hx + c, HUT_TOP + r, color)
  }

  // A glow on the snow under the windows and the door.
  let svg = `<ellipse cx="${n(DOOR_X * G)}" cy="${n((HUT_Y + 1.5) * G)}" rx="${13 * G}" ry="${2.5 * G}" fill="url(#warm)" shape-rendering="auto"/>`
  svg += px.svg()

  // The string of lights along the gable's edges.
  const lights = new Pixels()
  bulbs.forEach(([c, r], i) => lights.put(hx + c, HUT_TOP + r, BULBS[i % BULBS.length]!))
  svg += `<g style="animation:tk ${glow(2.8)} ${glowPhase(0, 2.8, elapsed)}s">${lights.svg()}</g>`

  // Smoke from the chimney: a few puffs rising and drifting off.
  const sx = (hx + m + 4) * G
  const sy = (HUT_TOP - 1) * G
  for (let i = 0; i < 3; i += 1)
    svg += `<rect class="smoke" style="animation-delay:${tickPhase(i * 2.4, 7.2, elapsed)}s" x="${sx}" y="${sy}" width="${2 * G}" height="${2 * G}"/>`

  return `<g class="hut">${svg}</g>`
}

// ---------------------------------------------------------------- the cabin door
// A tall door so Santa fits through it: a pale timber frame (jambs and a
// lintel up into the gable), a dark leaf with a wreath, and behind it the
// warm room, dark along the hinge side and the floor. Back to front: the
// room with the open leaf seen edge on, Santa in the doorway, the room again
// over the parts of him still deep inside, the half-open or shut leaf, the frame.
// The frame always covers his right edge while he is in the doorway.
const DOOR_FRAME: RGB = [196, 150, 100]
const DOOR_LEAF: RGB = [96, 56, 40]
const DOOR_SEAM: RGB = [66, 38, 30]
const DOOR_TURNED: RGB = [62, 36, 28]
const ROOM_DARK: RGB = [44, 24, 24]
const ROOM: RGB = [196, 112, 58]
const ROOM_LIT: RGB = [255, 196, 112]

function doorway(): string {
  const x = Math.round(HUT_X) + HUT_MID - 2 // the left jamb
  const y = HUT_Y - 9 // the lintel
  const pal: Record<string, RGB> = {
    f: DOOR_FRAME, p: DOOR_LEAF, d: DOOR_SEAM, t: DOOR_TURNED, g: WREATH, b: RED, o: GOLD,
    D: ROOM_DARK, r: ROOM, L: ROOM_LIT,
  }
  // Bare paths, so the pieces share one scaled group.
  const at = (rows: string[], dx = 1, dy = 1) => sprite(rows, pal, x + dx, y + dy).replace(/^<g[^>]*>|<\/g>$/g, '')
  const cells = '<g transform="scale(8)" fill="none" stroke-width="1">'
  // The room, row by row: lit by the lamp up top, dark toward the floor, the
  // sill lit at the door. Laid over Santa in three bands (hat, coat, legs), it
  // hides whatever part of him is still deep inside.
  const room = ['tLL', 'tLr', 'tLr', 'trr', 'trr', 'tDr', 'tDD', 'tDD', 'tLL']
  const band = (r0: number, r1: number) => at(room.map((row, j) => (j < r0 || j > r1 ? '...' : row)))
  return (
    `<clipPath id="dop"><rect x="${(x + 1) * G}" y="${(y + 1) * G}" width="${3 * G}" height="${9 * G}"/></clipPath>` +
    `${cells}<g class="dint">${at(room)}</g></g>` +
    `<g clip-path="url(#dop)"><g class="sin"><g class="who"><g ${CELLS}><use href="#ps"/><g class="carry"><use href="#cy"/></g></g></g></g></g>` +
    `${cells}<g class="dh">${band(0, 2)}</g><g class="dc">${band(3, 6)}</g><g class="dl">${band(7, 8)}</g>` +
    `<g class="dhalf">${at(['tt', 'tp', 'tg', 'tg', 'tp', 'tp', 'tp', 'tp', 'tt'])}</g>` +
    `<g class="dshut">${at(['ppp', 'pdp', 'ggg', 'gbg', 'pdp', 'pdo', 'pdp', 'pdp', 'pdp'])}</g>` +
    at(['fffff', 'f...f', 'f...f', 'f...f', 'f...f', 'f...f', 'f...f', 'f...f', 'f...f', 'f...f'], 0, 0) +
    `</g>`
  )
}

// ---------------------------------------------------------------- the parked sleigh
// After the sleigh crosses the sky it lands at the left, clear of the chat in
// the middle: a reindeer harnessed to a red sleigh loaded with presents.

// Facing right, the way the sleigh crossed the sky: it runs in along the snow
// from the left edge, the sleigh at the back, the reindeer in front.
const PARK_X = 6
const PARK_FEET = 112
const flip = (rows: string[]) => rows.map(r => [...r].reverse().join(''))
const REINDEER = [
  '.........a...a',
  '........aa..aa',
  '.........a.aa.',
  '..........aa..',
  '..........hhh.',
  '..........hhhk',
  '.........wwh..',
  '.........ww...',
  '.hhhhhhhhwwe..',
  'whhhhhhhhhwo..',
  '.hhhhhhhhhh...',
  '.HHhhhhhhHH...',
  '.H.H....H.H...',
  '.H.H....H.H...',
  '.k.k....k.k...',
]
// Two galloping leg frames, for the run in.
const legs = (rows: string[]) => [...REINDEER.slice(0, 12), ...rows]
const REINDEER_RUN = [
  legs(['H..H.....H.H..', 'H...H...H...H.', 'k....k..k....k']),
  legs(['.HH......HH...', '..HH....HH....', '..kk....kk....']),
]
const PARKED_SLEIGH = [
  '..GGgcc......',
  '..GoGcc......',
  'R.GoGcc......',
  'RRRRRRRRRR.R.',
  'RRRRRRRRRRRR.',
  '.DDDDDDDDDD..',
  '..o.....o....',
  'ooooooooooooo',
]
const PARK_COLORS: Record<string, RGB> = {
  a: [214, 186, 140], h: [140, 104, 76], H: [96, 68, 50], w: [232, 228, 220], k: [44, 36, 34], e: [190, 40, 48],
  R: [186, 36, 48], D: [120, 22, 34], o: GOLD, G: [40, 132, 86], g: [24, 86, 58], c: [96, 140, 220],
}

function parkedSleigh(age: number): string {
  const sx = PARK_X
  const sy = PARK_FEET - PARKED_SLEIGH.length + 1
  const rx = sx + PARKED_SLEIGH[0]!.length + 3
  const ry = PARK_FEET - REINDEER.length + 1
  // The traces from the sleigh's front up to the harness.
  const traces = new Pixels()
  for (let x = sx + PARKED_SLEIGH[0]!.length - 1; x <= rx + 10; x += 1) traces.put(x, ry + 9, [70, 44, 36])
  const d = `style="animation-delay:${n(-age)}s"`
  const sparks = Array.from({ length: 5 }, (_, k) => {
    const x0 = sx - 2 - k * 2.4
    return `<rect class="spark" style="animation-delay:${n(-k * 0.15)}s" x="${n(x0 * G)}" y="${n((PARK_FEET - 1 + k * 0.6) * G)}" width="${G}" height="${G}" opacity="${n(0.6 * (1 - k / 5))}"/>`
  }).join('')
  return (
    `<g class="lsh" ${d}><ellipse cx="${n((PARK_X + 16) * G)}" cy="${n((PARK_FEET + 0.8) * G)}" rx="${17 * G}" ry="${1.6 * G}" fill="rgb(60,72,124)" opacity=".18" shape-rendering="auto"/></g>` +
    `<g class="land" ${d}>` +
    `<g class="lsp" ${d}>${sparks}</g>` +
    traces.svg() +
    sprite(PARKED_SLEIGH, PARK_COLORS, sx, sy) +
    `<g class="lgs" ${d}>${sprite(REINDEER, PARK_COLORS, rx, ry)}</g>` +
    `<g class="lgr" ${d}><g class="gallop"><g class="flip-a fast">${sprite(REINDEER_RUN[0]!, PARK_COLORS, rx, ry)}</g><g class="flip-b fast">${sprite(REINDEER_RUN[1]!, PARK_COLORS, rx, ry)}</g></g></g>` +
    `</g>`
  )
}

// ---------------------------------------------------------------- skater
// By day the lake freezes (deeper blue than the snow, rimmed with a lip of it), and a little girl in a red hooded coat skates about
// on the ice at its left, clear of the dock and of the chat. She pushes off with
// a few strokes, then glides on one skate till she slows to a stop; she rests
// and looks around, twirls once and nearly falls once. Drawn facing us; from behind
// for the twirl. Her skates point the way she is going.
const KID = ['.RRR.', 'RwwwR', 'RKSKR', 'RCwCR', 'MRyRM']
const KID_BACK = ['.RRR.', 'RRRRR', 'RRDRR', 'RRDRR', 'MRRRM']
const KID_COLORS: Record<string, RGB> = {
  R: [206, 46, 60], D: [176, 36, 50], w: [252, 252, 254], S: [248, 212, 184], K: [44, 34, 44],
  C: [246, 150, 162], y: [255, 210, 110], M: [255, 210, 110], L: [70, 60, 110], I: [196, 206, 222],
}
const KID_LEGS = { apart: ['L...L', 'I...I'], together: ['.L.L.', 'II.II'], glide: ['.L.L.', 'II...'] }
const SKATE = { cx: 26, cy: 100 } // the middle of the ice she keeps to, in cells
const LOOP = 60 // seconds before the wandering repeats
const STROKE = 0.4 // seconds per push of a skate
const PUSH = 0.8 // seconds of pushing before she glides
// Where she is (cells from the middle) at each moment of the loop; between
// marks she pushes off and glides to a stop. Two marks in one place: a rest.
const MARKS: [number, number, number][] = [
  [0, -8, -2], [5, 6, -2], [9.5, -3, 2], [11.5, -3, 2], [16.5, -9, 1], [18.5, -9, 1], [20.1, -9, 1],
  [25.6, 9, -1], [27.6, 9, -1], [32.5, -2, 2], [33.3, -2, 2], [34.5, -2, 2], [39.5, -10, 0], [44, 4, 0],
  [48.5, -6, 2], [50.5, -6, 2], [55, 8, 0], [60, -8, -2],
]
const SPIN: [number, number] = [18.5, 20.1] // a twirl on the spot
const TWIRLS = 6 // quarter turns in it: face, back, face, back...
const WOBBLE: [number, number] = [32.5, 33.3] // nearly falling, as she stops

function skaters(elapsed: number): string {
  const x0 = SKATE.cx - Math.floor(KID[0]!.length / 2)
  const y0 = SKATE.cy - KID.length - 1
  const d = `animation-delay:${tickPhase(0, LOOP, elapsed)}s`
  // One body; only the legs change with what she is doing.
  const legs = (rows: string[]) => sprite(rows, KID_COLORS, x0, y0 + KID.length)
  const pose = (cls: string, inner: string) => `<g class="${cls}" style="${d}">${inner}</g>`
  const strokes = [KID_LEGS.apart, KID_LEGS.together].map((l, i) => `<g class="${i ? 'kb' : 'ka'}" style="animation-delay:${tickPhase(0, STROKE * 2, elapsed)}s">${legs(l)}</g>`).join('')
  return (
    `<g class="skate"><g class="glide" style="${d}"><g class="turn" style="${d};transform-origin:${(x0 + KID[0]!.length / 2) * G}px 0">` +
    sprite(KID, KID_COLORS, x0, y0) + pose('push', strokes) + pose('coast', legs(KID_LEGS.glide)) + pose('still', legs(KID_LEGS.together)) +
    `</g>${pose('back', sprite(KID_BACK, KID_COLORS, x0, y0))}</g></g>`
  )
}

// How far along a glide she is, `t` of the way through its time: fast off the
// push, slowing to a stop (the curve cubic-bezier(.35,.45,.45,1)).
function glideEase(t: number): number {
  const curve = (a: number, b: number, s: number) => 3 * a * s * (1 - s) ** 2 + 3 * b * s * s * (1 - s) + s ** 3
  let [lo, hi] = [0, 1]
  for (let i = 0; i < 30; i += 1) {
    const mid = (lo + hi) / 2
    if (curve(0.35, 0.45, mid) < t) lo = mid
    else hi = mid
  }
  return curve(0.45, 1, lo)
}

function skateCss(): string {
  const pc = (t: number) => fine((t / LOOP) * 100)
  // Whole pixels: the picture is near its size limit. (The shorter `translate`
  // property would take this off the compositor and cost far more.)
  const at = (x: number, y: number) => `transform:translate(${Math.round(x * G)}px,${Math.round(y * G)}px)`
  // Pushing off fast, then slowing as she glides.
  const glide: string[] = []
  // She moves on the snow's ticks, not at the display's rate: each glide is cut
  // into pieces a second long along its slowing curve, each in even tick steps.
  MARKS.forEach(([t, x, y], i) => {
    const [u, nx, ny] = MARKS[i + 1] ?? [t, x, y]
    for (let s = t; s < u - 0.001; s += 1) {
      const far = glideEase((s - t) / (u - t))
      const left = ticks(Math.min(1, u - s))
      const still = nx === x && ny === y
      glide.push(`${pc(s)}%{${at(x + (nx - x) * far, y + (ny - y) * far)}${left === FPS ? '' : `;animation-timing-function:steps(${left})`}}`)
      if (still) break
    }
    if (u === t) glide.push(`${pc(t)}%{${at(x, y)}}`)
    if (t === WOBBLE[0]) for (let k = 1; k < 6; k += 1) glide.push(`${pc(t + (k / 6) * (WOBBLE[1] - WOBBLE[0]))}%{${at(x + (k % 2 ? 0.5 : -0.5), y)}}`)
  })
  // Which pose shows when: pushing, then coasting on one skate; still at rest.
  const shows: [number, string][] = []
  const turns: string[] = []
  let last = 0
  for (let i = 0; i + 1 < MARKS.length; i += 1) {
    const [t, x, y] = MARKS[i]!
    const [u, nx, ny] = MARKS[i + 1]!
    if (t === WOBBLE[0]) shows.push([t, 'push'])
    else if (nx === x && ny === y) shows.push([t, 'still'])
    else {
      shows.push([t, 'push'])
      shows.push([Math.min(t + PUSH, u - 0.4), 'coast'])
    }
    const f = nx === x ? last : nx > x ? 1 : -1
    if (f !== last) turns.push(`${pc(t)}%{transform:scale(${f},1)}`)
    last = f
  }
  const keys = (cls: string) => {
    let was = -1
    const ks = shows.map(([t, c]) => {
      const o = c === cls ? 1 : 0
      if (o === was) return ''
      was = o
      return `${pc(t)}%{opacity:${o}}`
    })
    return `.${cls}{animation:${cls} ${LOOP}s step-end infinite}@keyframes ${cls}{${ks.join('')}}`
  }
  // The twirl: her back shows every other quarter.
  const q = (SPIN[1] - SPIN[0]) / TWIRLS
  const backs: string[] = []
  for (let k = 1; k < TWIRLS; k += 2) backs.push(`${pc(SPIN[0] + k * q)}%{opacity:1}${pc(SPIN[0] + (k + 1) * q)}%{opacity:0}`)
  return (
    keys('push') + keys('coast') + keys('still') +
    `.back{opacity:0;animation:back ${LOOP}s step-end infinite}@keyframes back{0%{opacity:0}${backs.join('')}}` +
    `.glide{animation:glide ${LOOP}s steps(${FPS}) infinite}@keyframes glide{${glide.join('')}}` +
    `.turn{animation:turn ${LOOP}s step-end infinite}@keyframes turn{${turns.join('')}}` +
    `.ka{animation:flip-a ${STROKE * 2}s step-end infinite}.kb{animation:flip-b ${STROKE * 2}s step-end infinite}`
  )
}
const SKATE_CSS = skateCss()

// The lake frozen over, by day: pale ice with a few bright streaks.
function iceStreaks(): string {
  const px = new Pixels()
  for (let y = SHORE + 1; y < GROUND; y += 1)
    for (let x = X0; x < X1; x += 1)
      if (isWater(x, y) && isWater(x + 3, y) && h01(Math.floor(x / 4), y, 91) < 0.08) for (let k = 0; k < 4; k += 1) if (isWater(x + k, y)) px.put(x + k, y, [244, 248, 255])
  return px.svg()
}

const STILL = stillScene()
const ORNAMENTS = ornaments()
const ICE_STREAKS = iceStreaks()
const STARS = starField()
// The sleigh's visit: it crosses the sky, then runs in along the snow from
// the left edge and stops at the left, clear of the chat in the middle.
const FLY_SECONDS = 15
// It is out of sight for 5 s: it leaves the view about 1.5 s before its flight
// ends, and its nose shows about 1 s into the run in.
const ARRIVE = FLY_SECONDS + 2
const STOP = ARRIVE + 3 // it has slowed to a halt
const RUN_IN = 60 // cells it runs in from, left of its spot
// It waits there, then sets off slowly to the right, picks up speed, and once
// well under way leaves the snow and climbs gently (about 10 degrees) out of the picture.
const TAKE_OFF = STOP + 7
const RUN_OUT = X1 + 4 - PARK_X // cells from its spot to past the right edge
const AMBLE = 2 // seconds at an easy pace first
const PACE = 8 // cells a second, that easy pace
const SPEED_UP = 6 // seconds from there to past the right edge
const AMBLED = PACE * (AMBLE - 0.5) // cells covered by then (half a second to get going)
const ACCEL = (2 * (RUN_OUT - AMBLED - PACE * SPEED_UP)) / SPEED_UP ** 2 // cells a second, every second
const LIFT = PACE / 2 // cells it runs on the snow before it rises
const CLIMB = Math.tan((14 * Math.PI) / 180)
const OUT_SECONDS = AMBLE + SPEED_UP
export const SLEIGH_SECONDS = TAKE_OFF + OUT_SECONDS

// How far right of its spot, and how high, the group is t seconds after it set off.
function away(t: number): [number, number] {
  const d =
    t < 1 ? (PACE * t * t) / 2 // getting going
    : t < AMBLE ? PACE * (t - 0.5)
    : AMBLED + PACE * (t - AMBLE) + (ACCEL * (t - AMBLE) ** 2) / 2
  const up = Math.max(0, d - LIFT)
  return [d, (CLIMB * up * up) / (up + 15)] // the climb steepens to its angle over the first cells
}

function landCss(): string {
  const at = (t: number) => landPct(t)
  const x = (c: number) => `translate(${n(c * G)}px)`
  // Each piece moves in steps of one tick, as the snow does. Most are 0.25 s
  // long, so that is the default; longer ones name their own count.
  const beat = (seconds: number) => (ticks(seconds) === ticks(0.25) ? '' : `;animation-timing-function:steps(${ticks(seconds)})`)
  const steps = [0, 0.25, 0.5, 0.75, 1]
    .map(u => `${at(ARRIVE + u * (STOP - ARRIVE))}{transform:${x(-RUN_IN * (1 - u) ** 2)}${u < 1 ? beat((STOP - ARRIVE) / 4) : ''}}`)
    .join('')
  const xy = (c: number, h: number) => (h ? `translate(${n(c * G)}px,${n(-h * G)}px)` : x(c))
  const times: number[] = []
  for (let t = 0; t < OUT_SECONDS; t += t < AMBLE ? 0.5 : 0.25) times.push(t)
  times.push(OUT_SECONDS - 0.01)
  // Opacity holds at 1 from its arrival; the last frame before 100% says so again.
  const leave = times.map((t, i) => {
    const [d, h] = away(t)
    return `${at(TAKE_OFF + t)}{${i === times.length - 1 ? 'opacity:1;' : ''}transform:${xy(d, h)}${beat(t < AMBLE ? 0.5 : 0.25)}}`
  })
  const away_ = `${leave.join('')}100%{opacity:0;transform:${xy(...away(OUT_SECONDS))}}`
  // The shadow keeps to the snow, and fades as the sleigh climbs.
  const shadow = times.map(t => {
    const [d, h] = away(t)
    return `${at(TAKE_OFF + t)}{transform:${x(d)};opacity:${n(clamp(1 - h / 12, 0, 1))}${beat(t < AMBLE ? 0.5 : 0.25)}}`
  })
  const sparks = times.map(t => `${at(TAKE_OFF + t)}{opacity:${away(t)[1] > 0.5 ? 1 : 0}}`)
  // Galloping legs while it runs, standing ones while it waits.
  const run = `${at(TAKE_OFF)},100%{opacity:1}`
  const stand = `${at(TAKE_OFF)},100%{opacity:0}`
  return (
    `.land,.lsh,.lsp,.lgs,.lgr{opacity:0;animation:${SLEIGH_SECONDS}s steps(${ticks(0.25)}) both}.land{animation-name:land}.lsh{animation-name:lsh}.lsp{animation-name:lsp}` +
    `.lgs{animation-name:lgs;animation-timing-function:step-end}.lgr{animation-name:lgr;animation-timing-function:step-end}` +
    `@keyframes land{0%,${at(ARRIVE - 0.01)}{opacity:0;transform:${x(-RUN_IN)}}${at(ARRIVE)}{opacity:1}${steps}${away_}}` +
    `@keyframes lsh{0%,${at(ARRIVE - 0.01)}{opacity:0;transform:${x(-RUN_IN)}}${at(ARRIVE)}{opacity:1}${steps}${shadow.join('')}100%{opacity:0}}` +
    `@keyframes lsp{0%{opacity:0}${sparks.join('')}100%{opacity:0}}` +
    `@keyframes lgr{0%{opacity:0}${at(ARRIVE)}{opacity:1}${at(STOP - 0.3)}{opacity:0}${run}}` +
    `@keyframes lgs{0%{opacity:0}${at(STOP - 0.3)}{opacity:1}${stand}}`
  )
}
const LAND_CSS = landCss()

export function buildScene({ elapsed, storyElapsed = elapsed, sleighAge, snow = 'normal', sky = 'auto' }: SceneState): string {
  // Both stories start on a tick, so their steps fall on the snow's.
  storyElapsed = onBeat(storyElapsed)
  if (sleighAge !== undefined) sleighAge = onBeat(sleighAge)
  const weather = snow === 'off' ? undefined : WEATHER[snow]
  const flakes = (layer: number, seed: number) => (weather === undefined ? '' : snowLayer(SNOW[layer]!, elapsed, seed, weather))
  // One fall per distance the wind carries a layer's flakes.
  const shifts = weather === undefined ? [] : [...new Set(SNOW.map(layer => Math.round(weather.slant * PH * (layer.drift / 2))))]
  const tale = story(storyElapsed)
  const settle = treeSnow(storyElapsed)
  const skyStops = [0, 0.25, 0.5, 0.75, 1]
    .map(t => `<stop offset="${n(t * (GROUND / PH))}" stop-color="${rgb(mix(SKY_TOP, SKY_LOW, t ** 1.6))}" class="sk${Math.round(t * 4)}"/>`)
    .join('')
  // The sleigh's own small motions stop once it is gone: left running they would
  // keep the picture redrawing, unseen, until the next rebuild.
  const runs = (until: number, each: number) => (sleighAge === undefined ? 0 : Math.ceil(Math.max(0, until - sleighAge) / each) + 1)
  const groundColors = [0, 1, 2, 3].map(i => `.g${i}{fill:${rgb(mix(GROUND_TOP, GROUND_LOW, i / 3))}}`).join('')

  const css =
    `${groundColors}${PEAK_CSS('night')}.vl{fill:rgb(255,210,130)}.rl{fill:rgb(255,190,110);opacity:.5}` +
    `.dk0{fill:rgb(255,110,110)}.dk1{fill:rgb(255,226,140)}.dk2{fill:rgb(150,255,170)}.dk3{fill:rgb(160,205,255)}.dkr{opacity:.4}@keyframes dkt{from{opacity:.55}to{opacity:1}}${[2.4, 3.2, 2.8, 3.6].map((s, i) => `.dk.dk${i}{animation:dkt ${glow(s)}}`).join('')}` +
    `.ln{fill:rgb(255,220,150);animation:flick 3s infinite alternate}.lnr{fill:rgb(255,200,120);opacity:.45}@keyframes flick{0%{opacity:1;animation-timing-function:steps(6)}40%{opacity:.8;animation-timing-function:steps(6)}80%{opacity:.95;animation-timing-function:steps(3)}100%{opacity:.85}}` +
    [3.2, 4.4, 5.8, 2.6].map((s, i) => `.v${i}{animation:tw ${glow(s)}}`).join('') +
    `.sh0{animation:flip-a 1.4s step-end infinite}.sh1{animation:flip-b 1.4s step-end infinite}` +
    `.rp0{animation:flip-a 3.2s step-end infinite}.rp1{animation:flip-b 3.2s step-end infinite}` +
    `.star{fill:${rgb(STAR)}}.snow{fill:${rgb(FLAKE)}}.spark{fill:${rgb(GOLD)}}` +
    // The cabin's path, a shade of the snow it crosses, and its chimney smoke.
    `.tp0{fill:rgb(70,84,136);opacity:.22}.tp1{fill:rgb(52,62,112);opacity:.55}` +
    `.smoke{fill:rgb(206,214,234);opacity:.35;animation:smoke 7.2s infinite}@keyframes smoke{0%{opacity:0;transform:translate(0,0);animation-timing-function:steps(${ticks(0.9)})}12.5%{opacity:.45;transform:translate(${0.375 * G}px,${-1.5 * G}px);animation-timing-function:steps(${ticks(6.3)})}100%{opacity:0;transform:translate(${3 * G}px,${-12 * G}px)}}` +
    // Night in a dark window; a pale winter day in a light one: the sky clears,
    // the moon and stars go, and daylight washes the far shore and the water.
    `.day,.ice,.skate{display:none}.ice{fill:rgb(140,174,224)}.ice-e{fill:rgb(104,132,190)}.ice-l{fill:rgb(252,253,255)}.ice-s{opacity:.55}` + (sky === 'night' ? '' : SKATE_CSS) +
    // /snow day and /snow night pin one look, whatever the window.
    `@media ${sky === 'day' ? 'all' : sky === 'night' ? 'not all' : '(prefers-color-scheme: light)'}{` +
    `.sk0{stop-color:#5b86bd}.sk1{stop-color:#7a9fcb}.sk2{stop-color:#9dbad9}.sk3{stop-color:#c0d3e6}.sk4{stop-color:#dde8f2}` +
    `.star,.moon,.mw,.sh0,.sh1,.rp0,.rp1{display:none}.ice,.skate{display:inline}.far{isolation:isolate}` +
    PEAK_CSS('day') +
    `.day{display:inline;fill:rgb(150,176,210);opacity:.42;mix-blend-mode:screen}}` +
    // The stars brighten and dim in six steps, each a whole number of ticks long
    // (fill-opacity again, so a star group needs no sheet of its own).
    `.star{animation:st steps(6) infinite alternate}@keyframes st{from{fill-opacity:.3}to{fill-opacity:1}}.s0{animation-duration:2.4s}.s1{animation-duration:3.6s}.s2{animation-duration:4.2s}.s3{animation-duration:5.4s}` +
    `.flip-a{animation:flip-a .8s step-end infinite}.flip-b{animation:flip-b .8s step-end infinite}.fast{animation-duration:.3s;animation-iteration-count:${runs(SLEIGH_SECONDS, 0.3)}}` +
    `.fly{animation:fly ${FLY_SECONDS}s steps(${ticks(FLY_SECONDS)}) both}` +
    (sleighAge !== undefined ? LAND_CSS : '') +
    `.drift{animation:drift 4s steps(20) ${runs(FLY_SECONDS, 4)} alternate}.gallop{animation:gallop .3s steps(6) ${runs(SLEIGH_SECONDS, 0.3)} alternate}` +
    `.spark{animation:tw .5s steps(10) ${runs(SLEIGH_SECONDS, 0.5)} alternate}` +
    `@keyframes tw{from{opacity:.3}to{opacity:1}}@keyframes tk{from{opacity:1}to{opacity:.55}}` +
    
    shifts.map(s => `@keyframes fall${s}{from{transform:translate(0,0)}to{transform:translate(${s * G}px,${H}px)}}`).join('') +
    `@keyframes sw1{from{transform:translate(-8px,0)}to{transform:translate(8px,0)}}@keyframes sw2{from{transform:translate(-16px,0)}to{transform:translate(16px,0)}}@keyframes sw3{from{transform:translate(-24px,0)}to{transform:translate(24px,0)}}` +
    `@keyframes bulb-on{from{opacity:0}to{opacity:1}}` +
    `@keyframes flip-a{0%{opacity:.9}50%{opacity:0}}@keyframes flip-b{0%{opacity:0}50%{opacity:.9}}` +
    `@keyframes fly{from{transform:translate(${(X0 - 62) * G}px,0)}to{transform:translate(${(X1 + 6) * G}px,0)}}` +
    `@keyframes drift{from{transform:translate(0,${-1.5 * G}px)}25%{transform:translate(0,${-1.06 * G}px);animation-timing-function:steps(40)}75%{transform:translate(0,${1.06 * G}px)}to{transform:translate(0,${1.5 * G}px)}}` +
    `@keyframes gallop{from{transform:translate(0,${-0.7 * G}px)}to{transform:translate(0,${0.7 * G}px)}}` +
    tale.css +
    settle.css +
    `@media (prefers-reduced-motion: reduce){*{animation:none!important}.flip-b,.fly,.land,.lsh,.push,.coast,.back{display:none}.still{opacity:1}}`

  const defs =
    `<defs><linearGradient id="sky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${GROUND * G}">${skyStops}</linearGradient>` +
    `<radialGradient id="moon"><stop offset="0" stop-color="${rgb(MOON)}" stop-opacity=".2"/><stop offset="1" stop-color="${rgb(MOON)}" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="warm"><stop offset="0" stop-color="${rgb(WARM)}" stop-opacity=".38"/><stop offset="1" stop-color="${rgb(WARM)}" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="gold"><stop offset="0" stop-color="${rgb(GOLD)}" stop-opacity=".6"/><stop offset="1" stop-color="${rgb(GOLD)}" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="starglow"><stop offset="0" stop-color="${rgb(STAR_HEART)}" stop-opacity=".45"/><stop offset=".3" stop-color="${rgb(GOLD)}" stop-opacity=".22"/><stop offset="1" stop-color="${rgb(GOLD)}" stop-opacity="0"/></radialGradient>` +
    ['h', 'v'].map(d => `<linearGradient id="ray${d}" ${d === 'h' ? 'x2="1" y2="0"' : 'x2="0" y2="1"'}><stop offset="0" stop-color="${rgb(STAR_HEART)}" stop-opacity="0"/><stop offset=".5" stop-color="${rgb(STAR_HEART)}" stop-opacity=".5"/><stop offset="1" stop-color="${rgb(STAR_HEART)}" stop-opacity="0"/></linearGradient>`).join('') +
    `<radialGradient id="bulb"><stop offset="0" stop-color="${rgb(WARM)}" stop-opacity=".7"/><stop offset="1" stop-color="${rgb(WARM)}" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="moonwater"><stop offset="0" stop-color="${rgb(MOON)}" stop-opacity=".32"/><stop offset=".6" stop-color="${rgb(WATER_GLINT)}" stop-opacity=".12"/><stop offset="1" stop-color="${rgb(WATER_GLINT)}" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="mist" x1="0" y1="0" x2="0" y2="1">${[0, 0.25, 0.5, 0.75, 1].map(t => `<stop offset="${t}" stop-color="${rgb(MIST)}" stop-opacity="${n(mistAt(MIST_TOP + t * (SHORE - MIST_TOP)))}"/>`).join('')}</linearGradient>` +
    `<clipPath id="water"><path d="${STILL.water}"/></clipPath>` +
    `</defs>`

  const [mx, my, mr] = MOON_AT
  // The picture keeps its foot and cuts its top in a wide window, so there the
  // moon comes down far enough to stay whole, behind the mountains.
  const moonDown = MOON_DOWN.map(([ratio, cells]) => `@media (min-aspect-ratio:${ratio}){.moon{transform:translate(0,${cells * G}px)}}`).join('')

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEW_X * G} ${VIEW_TOP} ${VIEW_W * G} ${VIEW_W * G}" preserveAspectRatio="xMidYMax slice" shape-rendering="crispEdges">` +
    `<style>${css}${moonDown}</style>` +
    defs +
    // By day this group blends with the wash on its own, so the snow and the
    // skater moving in front do not have the whole picture blended again.
    `<g class="far">` +
    `<rect x="${X0 * G}" y="${VIEW_TOP}" width="${SPAN * G}" height="${GROUND * G - VIEW_TOP}" fill="url(#sky)"/>` +
    `<g id="st">${STARS}</g><use href="#st" y="${-60 * G}"/>` +
    `<g class="moon"><circle cx="${(mx + 0.5) * G}" cy="${(my + 0.5) * G}" r="${mr * 4 * G}" fill="url(#moon)" shape-rendering="auto"/>${STILL.moon}</g>` +
    STILL.mountains +
    `<rect x="${X0 * G}" y="${MIST_TOP * G}" width="${SPAN * G}" height="${(SHORE - MIST_TOP) * G}" fill="url(#mist)"/>` +
    STILL.back +
    `<ellipse class="mw" clip-path="url(#water)" cx="${(MOON_AT[0] + 0.5) * G}" cy="${WATER_MID * G}" rx="${26 * G}" ry="${9 * G}" fill="url(#moonwater)" shape-rendering="auto"/>` +
    STILL.reflect +
    `<g class="rp0"><path fill="${rgb(WATER_GLINT)}" opacity=".35" d="${STILL.ripples[0]}"/></g><g class="rp1"><path fill="${rgb(WATER_GLINT)}" opacity=".35" d="${STILL.ripples[1]}"/></g>` +
    `<g class="sh0"><path fill="${rgb(MOON)}" opacity=".7" d="${STILL.shimmer[0]}"/></g><g class="sh1"><path fill="${rgb(MOON)}" opacity=".7" d="${STILL.shimmer[1]}"/></g>` +
    `<g class="ice"><path d="${STILL.ice}"/><path class="ice-e" d="${STILL.iceEdge}"/><path class="ice-l" d="${STILL.iceLip}"/><g class="ice-s">${ICE_STREAKS}</g></g>` +
    STILL.lights +
    `<circle cx="${(LANTERN[0] + 0.5) * G}" cy="${(LANTERN[1] + 1) * G}" r="${7 * G}" fill="url(#warm)" shape-rendering="auto"/>` +
    `<rect class="day" x="${X0 * G}" y="${VIEW_TOP}" width="${SPAN * G}" height="${H - VIEW_TOP}"/></g>` +
    // Pinned to night she never shows, and hidden animations still cost: leave her out.
    (sky === 'night' ? '' : skaters(elapsed)) +
    flakes(0, 101) +
    (sleighAge !== undefined && sleighAge < SLEIGH_SECONDS ? sleigh(sleighAge) : '') +
    cabin(elapsed) +
    tale.door +
    tale.prints +
    tale.spill +
    `<g class="shake">${STILL.tree}${ORNAMENTS}${settle.svg}${tale.deco}</g>` +
    `<g class="cast">${STILL.ladder}</g><g class="santa">${tale.person}</g>` +
    (sleighAge !== undefined && sleighAge < SLEIGH_SECONDS ? parkedSleigh(sleighAge) : '') +
    flakes(1, 202) +
    flakes(2, 303) +
    `</svg>`
  )
}
