import { atom, read, update } from 'claude-code'
import type { Register, ThemeSetArgs } from 'claude-code'

import type { Sky, SnowLevel } from '../types'
import { GLASS_DARK, GLASS_LIGHT, LOOK, SCENE, SOUND, STYLE, problems } from './look'
import { SLEIGH_SECONDS, buildScene } from './scene'

const PLUGIN = 'let-it-snow'
const STORE_LEVEL = 'level'
const STORE_LAST = 'lastLevel'
const STORE_HINT = 'fullscreenHintShown'
const STORE_SKY = 'sky'
const STORE_BLUR = 'blur'
// How far the backdrop blurs behind the conversation when blur is on, in points.
const BLUR_PX = 10
// With blur on, a veil goes under it too: blur alone leaves the scene's edges and
// stars showing through the words. Night needs more veil than day.
const BLUR_VEIL = { light: 0.6, dark: 0.72 }

// How hard it snows in the terminal; the person's choice is kept in $.store.
const level = atom({ plugin: 'let-it-snow', key: 'level' } as const, 'normal' as SnowLevel)
// The level `/snow` with no word brings back after `off`.
const lastLevel = atom({ plugin: 'let-it-snow', key: 'lastLevel' } as const, 'normal' as SnowLevel)
// Night or day behind the conversation, as /snow day, night or auto last set it.
const sky = atom({ plugin: 'let-it-snow', key: 'sky' } as const, 'night' as Sky)
// Whether the backdrop blurs behind the conversation (/snow blur), night and day alike.
const blur = atom({ plugin: 'let-it-snow', key: 'blur' } as const, false)
// When /snow sleigh last sent the sleigh across the sky (ms since the epoch; 0: never).
const sleighAt = atom({ plugin: 'let-it-snow', key: 'sleighAt' } as const, 0)
// When /snow tree last started the tree story over (ms since the epoch; 0: at session start).
const storyAt = atom({ plugin: 'let-it-snow', key: 'storyAt' } as const, 0)

// How often each comes back by itself, give or take 15%: Santa sets the star
// again, the sleigh flies past. Each keeps its own time.
const AUTO_MS = { tree: 2 * 60_000, sleigh: 3 * 60_000 }
type Act = keyof typeof AUTO_MS
const ACTS: Act[] = ['tree', 'sleigh']
const roughly = (ms: number) => Math.round(ms * (0.85 + Math.random() * 0.3))

// What /snow help shows.
const HELP = [
  '❄ /snow commands',
  '  /snow sleigh    Santa and the reindeer fly past the moon, then run in at the left (about 35 s)',
  '  /snow tree      Santa leaves presents and sets the star again (about 28 s)',
  '  /snow           snow on or off, in the terminal and the desktop background',
  '  /snow light | normal | more | less   how hard and fast it snows',
  '  /snow night | day   a snowy night (the default), or a pale winter day, whatever the window',
  '  /snow auto      night in a dark window, day in a light one',
  '  /snow blur [on|off]   blur the scene behind the conversation, night and day (no word: toggle)',
  'By themselves, about every 2 min Santa sets the star again and about every',
  '3 min the sleigh flies past.',
].join('\n')

type Profile = { density: number; speed: number; wind: number; label: string }

export const PROFILES: Record<Exclude<SnowLevel, 'off'>, Profile> = {
  light: { density: 90, speed: 0.75, wind: 0.6, label: 'a few flakes' },
  normal: { density: 38, speed: 1, wind: 1, label: 'steady snow' },
}

const LEVELS: readonly SnowLevel[] = ['off', 'light', 'normal']
const SKIES: readonly Sky[] = ['auto', 'day', 'night']

function isSky(value: unknown): value is Sky {
  return typeof value === 'string' && SKIES.some(one => one === value)
}

// What theme.set is handed for a sky, newest shape first. A pinned sky also asks
// the window to be light or dark, so the words read over the veil; an engine that
// does not know that member refuses the set, and the next shape goes without it,
// as an older one goes without sound and style.
export function looksFor(to: Sky, isBlurred = false): ThemeSetArgs[] {
  const extras = { sound: SOUND, style: STYLE }
  const px = isBlurred ? BLUR_PX : 0
  const veil = (g: typeof GLASS_LIGHT, side: 'light' | 'dark') => (isBlurred ? { ...g, blur: px, opacity: BLUR_VEIL[side] } : { ...g, blur: px })
  if (to === 'auto') {
    const auto = { ...LOOK, backdrop: { ...LOOK.backdrop, glass: veil(GLASS_LIGHT, 'light') } } as ThemeSetArgs
    return [{ ...auto, ...extras }, auto]
  }
  const look = { ...LOOK, backdrop: { ...LOOK.backdrop, glass: to === 'day' ? veil(GLASS_LIGHT, 'light') : veil(GLASS_DARK, 'dark') } } as ThemeSetArgs
  const pinned = { ...look, ...extras, overrideColorScheme: to === 'day' ? 'light' : 'dark' } as ThemeSetArgs

  return [pinned, { ...look, ...extras }, look]
}

type Painter = { theme: { set(args: ThemeSetArgs): Promise<unknown> }; ui: { log(line: string): void } }

async function paint($: Painter, to: Sky, isBlurred = false): Promise<void> {
  let last: unknown
  for (const args of looksFor(to, isBlurred)) {
    try {
      await $.theme.set(args)

      return
    } catch (error) {
      last = error
    }
  }
  $.ui.log(`let-it-snow: ${String(last)}`)
}

// When this session started, so the scene's story and snow keep their place
// across redraws. A reload starts the story over.
let sessionStartMs = 0
// When each act next comes on by itself.
const dueMs: Record<Act, number> = { tree: 0, sleigh: 0 }

// What `/snow <word>` asks for: a level, `on`, or nothing (toggle).
export function nextLevel(word: string, now: SnowLevel, last: SnowLevel): SnowLevel | undefined {
  const asked = word.trim().toLowerCase()

  if (asked === '') {
    return now === 'off' ? last : 'off'
  }
  if (asked === 'on') {
    return now === 'off' ? last : now
  }
  if (asked === 'more' || asked === 'less') {
    const at = LEVELS.indexOf(now)
    const to = asked === 'more' ? Math.min(LEVELS.length - 1, at + 1) : Math.max(0, at - 1)

    return LEVELS[to]
  }

  return LEVELS.find(one => one === asked)
}

function isLevel(value: unknown): value is SnowLevel {
  return typeof value === 'string' && LEVELS.some(one => one === value)
}

export const register: Register = on => {
  // Whether this load has already weighed the fullscreen hint.
  let isHintChecked = false
  // Whether this load has had its first message.
  let isFirstSent = false

  on('session.start', async ($, e, next) => {
    sessionStartMs = await $.clock.now()
    for (const act of ACTS) dueMs[act] = sessionStartMs + roughly(AUTO_MS[act])
    // Everything at once from the start: the sleigh flies while Santa does the tree.
    await update($, sleighAt, () => sessionStartMs)

    // Once a second: bring back the acts that come by themselves, each on its own time.
    $.clock.every(1000, async () => {
      const now = await $.clock.now()

      for (const act of ACTS) {
        if (dueMs[act] === 0 || now < dueMs[act]) continue
        dueMs[act] = now + roughly(AUTO_MS[act])
        if (act === 'tree') await update($, storyAt, () => now)
        if (act === 'sleigh') await update($, sleighAt, () => now)
      }
    })
    const stored = await $.store.get(STORE_LEVEL)
    const storedLast = await $.store.get(STORE_LAST)

    if (isLevel(stored)) {
      await update($, level, () => stored)
    } else if (stored !== undefined) {
      // A level that no longer exists (heavy, blizzard): back to normal.
      await $.store.set(STORE_LEVEL, 'normal')
    }
    if (isLevel(storedLast) && storedLast !== 'off') {
      await update($, lastLevel, () => storedLast)
    }
    const storedSky = await $.store.get(STORE_SKY)
    const startSky: Sky = isSky(storedSky) ? storedSky : 'night'
    await update($, sky, () => startSky)
    const startBlur = (await $.store.get(STORE_BLUR)) === true
    await update($, blur, () => startBlur)

    await $.command.register({
      name: 'snow',
      description: 'Snow and the winter scene: sleigh, tree, night or day, how hard it snows (terminal and desktop), or help',
      argumentHint: '[sleigh|tree|night|day|auto|blur|help|off|light|normal|more|less]',
    })

    // While building: the line that would stop Desktop painting the look.
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.log(unpainted)
    }

    // Sound and style are newer than colors and scenes: an older build refuses
    // the whole set, so paint falls back to the look without them.
    await paint($, startSky, startBlur)

    return next(e)
  })

  // A new window can show the scene late, after the opening has gone by (however
  // soon the first message came): at the first message, always play it again.
  on('prompt.submit', async ($, e, next) => {
    if (!isFirstSent) {
      isFirstSent = true
      const now = await $.clock.now()
      await update($, storyAt, () => now)
      await update($, sleighAt, () => now)
      for (const act of ACTS) dueMs[act] = now + roughly(AUTO_MS[act])
    }

    return next(e)
  })
    // Snow never holds up a message: on a failure, send it on.
    .catch(($, e, next) => next(e))

  on('command.run', { command: 'snow' }, async ($, e) => {
    const word = e.args.trim().toLowerCase()

    if (word === 'help') {
      return { text: HELP }
    }
    if (word === 'sleigh') {
      const now = await $.clock.now()
      await update($, sleighAt, () => now)
      dueMs.sleigh = now + roughly(AUTO_MS.sleigh)

      return { text: '🛷 Here comes the sleigh. In the desktop app, watch the sky by the moon.' }
    }
    if (word === 'tree') {
      const now = await $.clock.now()
      await update($, storyAt, () => now)
      dueMs.tree = now + roughly(AUTO_MS.tree)

      return { text: '🎄 Santa is heading for the ladder to set the star again.' }
    }
    if (word === 'blur' || word === 'blur on' || word === 'blur off') {
      const was = await read($, blur)
      const isOn = word === 'blur on' ? true : word === 'blur off' ? false : !was
      await update($, blur, () => isOn)
      await $.store.set(STORE_BLUR, isOn)
      await paint($, await read($, sky), isOn)

      return { text: isOn ? '🌫 Blur on: the scene softens behind the conversation, night and day.' : '✨ Blur off: the pixel art stays crisp.' }
    }
    if (isSky(word)) {
      await update($, sky, () => word)
      await $.store.set(STORE_SKY, word)
      await paint($, word, await read($, blur))

      return {
        text:
          word === 'night' ? '🌙 A snowy night, whatever the window. /snow auto follows the window again.'
          : word === 'day' ? '☀ A pale winter day, whatever the window. /snow auto follows the window again.'
          : '🌗 Night in a dark window, day in a light one.',
      }
    }
    const now = await read($, level)
    const last = await read($, lastLevel)
    const to = nextLevel(e.args, now, last)

    if (to === undefined) {
      return { text: `Unknown level "${e.args.trim()}". Try /snow help for the list.` }
    }
    await update($, level, () => to)
    await $.store.set(STORE_LEVEL, to)

    if (to !== 'off') {
      await update($, lastLevel, () => to)
      await $.store.set(STORE_LAST, to)
    }

    return {
      text: to === 'off' ? 'Snow stopped. Type /snow to bring it back.' : `❄ Snow: ${to} (${PROFILES[to].label}).`,
    }
  })

  // Desktop and mobile: the snowy night behind the conversation.
  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== SCENE) {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)
    const now = await $.clock.now()
    const sleigh = await read($, sleighAt)
    const sleighAge = (now - sleigh) / 1000
    const storyFrom = await read($, storyAt)
    const snow = await read($, level)
    const elapsed = Math.max(0, (now - (sessionStartMs || now)) / 1000)
    const source = buildScene({
      elapsed,
      storyElapsed: storyFrom > 0 ? Math.max(0, (now - storyFrom) / 1000) : elapsed,
      sleighAge: sleigh > 0 && sleighAge < SLEIGH_SECONDS ? sleighAge : undefined,
      snow,
      sky: await read($, sky),
    })

    return <Svg source={source} alt="A snowy night: a big tree on the right where Santa sets the star and the lights come on" />
  })

  // Terminal fullscreen: snow drifting down behind the interface.
  on('ui.render', { component: 'Underlay' }, async ($, e, next) => {
    const now = await read($, level)

    if (e.surface !== 'terminal' || e.plugin !== PLUGIN || now === 'off') {
      return next(e)
    }
    const { Box, Client } = $.ui.resolve(e)
    const { density, speed, wind } = PROFILES[now]

    return (
      <Box width={e.props.columns} height={e.props.rows}>
        <Client key="snow" module="./snow.tsx" props={{ density, speed, wind }} width="100%" height="100%" />
      </Box>
    )
  })

  // The main screen has no snow underneath: a few rows of it fall above the prompt.
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const now = await read($, level)

    if (e.surface !== 'terminal' || e.props.hasSurvey || now === 'off') {
      return next(e)
    }
    const isFullscreen = e.viewport?.isFullscreen === true
    const snowRows = Math.max(0, Math.min(3, e.props.maxRows))

    // On the main screen, say once (ever) how to get snow across the whole window.
    if (e.viewport?.isFullscreen === false && !isHintChecked) {
      isHintChecked = true

      if ((await $.store.get(STORE_HINT)) !== true) {
        await $.store.set(STORE_HINT, true)
        $.ui.toast('❄ For snow across the whole window, run /tui fullscreen (/tui default switches back).')
      }
    }
    if (isFullscreen || snowRows === 0) {
      return next(e)
    }
    const { Client } = $.ui.resolve(e)
    const { density, speed, wind } = PROFILES[now]

    return (
      <Client
        key="band-snow"
        module="./snow.tsx"
        props={{ density: Math.max(4, density / 3), speed, wind }}
        width={e.props.bodyColumns}
        height={snowRows}
      />
    )
  })
}
