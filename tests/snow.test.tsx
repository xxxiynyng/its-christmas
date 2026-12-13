import type { On } from 'claude-code'
import { expect, test } from 'claude-code/testing'

import { nextLevel } from '../hooks/register'

const command = (args: string) =>
  ({
    command: 'snow',
    args,
    origin: { kind: 'composer' },
    presentation: { isFullscreen: false, columns: 100 },
  }) as const

const BAND = {
  plugin: 'let-it-snow',
  surface: 'terminal',
  component: 'AbovePrompt',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 4,
    bodyColumns: 80,
    scroll: { offset: 0, bodyRows: 4 },
    view: {},
  },
} as const

function engine(on: On, sets: unknown[], canPin = true, now = () => 1_000_000) {
  // Nothing sits beneath the mod: each hook here stands for the engine.
  on('command.register', () => ({ value: { command: 'snow' } }))
  on('store.get', () => ({ value: undefined }))
  on('store.set', () => ({ value: undefined }))
  on('theme.set', (_, e) => {
    // An older engine refuses a member it does not know.
    if (!canPin && JSON.stringify(e).includes('overrideColorScheme')) throw new TypeError('does not know the attribute overrideColorScheme')
    sets.push(e)

    return { value: { isDrawn: true, requestId: 'backdrop' } }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('command.run', () => ({ text: '' }))
  // The scene reads the clock to keep its story and snow in step across redraws.
  on('clock.now', () => ({ value: now() }))
  on('clock.every', () => ({ value: undefined }))
}

test('/snow picks a level, steps it, and toggles back to the last one', () => {
  expect(nextLevel('', 'normal', 'normal')).toBe('off')
  expect(nextLevel('', 'off', 'light')).toBe('light')
  expect(nextLevel('normal', 'light', 'light')).toBe('normal')
  expect(nextLevel('more', 'light', 'light')).toBe('normal')
  expect(nextLevel('more', 'normal', 'normal')).toBe('normal')
  expect(nextLevel('heavy', 'normal', 'normal')).toBe(undefined)
  expect(nextLevel('blizzard', 'normal', 'normal')).toBe(undefined)
  expect(nextLevel('less', 'light', 'light')).toBe('off')
  expect(nextLevel('on', 'off', 'light')).toBe('light')
  expect(nextLevel('sideways', 'normal', 'normal')).toBe(undefined)
})

test('the session starts with the snowy look and its scene draws', async ($, on) => {
  const sets: unknown[] = []
  engine(on, sets)

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(sets.length).toBe(1)
  expect(JSON.stringify(sets[0])).toContain('snowy-night')

  for (const surface of ['desktop', 'mobile'] as const) {
    const ui = await $.ui.mount({
      plugin: 'let-it-snow',
      surface,
      component: 'Backdrop',
      requestId: 'backdrop',
      props: { scene: 'snowy-night', plugin: 'let-it-snow', glass: false },
    })
    expect(await ui.find({ type: 'Svg' })).toBeTruthy()
    await ui.unmount()
  }
})

test('the terminal gets falling snow, and /snow off stops it', async ($, on) => {
  engine(on, [])
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })

  const snow = await $.ui.mount({
    plugin: 'let-it-snow',
    surface: 'terminal',
    component: 'Underlay',
    props: { columns: 100, rows: 30, isWorking: false, view: {} },
  })
  expect(await snow.find({ type: 'Client', key: 'snow' })).toBeTruthy()
  await snow.unmount()

  let band = await $.ui.mount(BAND)
  expect(await band.find({ type: 'Client', key: 'band-snow' })).toBeTruthy()
  await band.unmount()

  await $.command.run(command('off'))
  band = await $.ui.mount(BAND)
  expect(await band.find({ type: 'Client', key: 'band-snow' })).toBeFalsy()
  await band.unmount()

  await $.command.run(command('normal'))
  band = await $.ui.mount(BAND)
  expect(await band.find({ type: 'Client', key: 'band-snow' })).toBeTruthy()
  await band.unmount()
})

test('more snow at each level up', async ($, on) => {
  engine(on, [])
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  const counts: number[] = []

  for (const level of ['light', 'normal']) {
    await $.command.run(command(level))
    const ui = await $.ui.mount({
      plugin: 'let-it-snow',
      surface: 'terminal',
      component: 'Underlay',
      props: { columns: 80, rows: 24, isWorking: false, view: {} },
    })
    await ui.resize({ columns: 80, rows: 24, in: 'snow' })
    await ui.advance(300)
    const rows = await ui.findAll({ type: 'Text', in: 'snow' })
    counts.push(rows.map(row => row.text.replace(/\s/g, '').length).reduce((a, b) => a + b, 0))
    await ui.unmount()
  }
  expect(counts[0]! < counts[1]!).toBe(true)
})

test('/snow sleigh and tree each bring their part onto the backdrop', async ($, on) => {
  engine(on, [])
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const scene = async () => {
    const ui = await $.ui.mount({
      plugin: 'let-it-snow',
      surface: 'desktop',
      component: 'Backdrop',
      requestId: 'backdrop',
      props: { scene: 'snowy-night', plugin: 'let-it-snow', glass: false },
    })
    const svg = await ui.find({ type: 'Svg' })
    await ui.unmount()

    return String(svg?.props.source)
  }

  // The sleigh is already in the air when the session starts.
  const first = await scene()
  expect(first.includes('class="fly"')).toBe(true)

  expect((await $.command.run(command('help'))).text).not.toContain('ghosts')
  await $.command.run(command('sleigh'))
  const busy = await scene()
  expect(busy.includes('class="fly"')).toBe(true)

  expect((await $.command.run(command('tree'))).text).toContain('Santa')

  // The backdrop's snow follows /snow: falling when on, none when off.
  await $.command.run(command('light'))
  expect(await scene()).toContain('class="fall"')
  await $.command.run(command('off'))
  expect((await scene()).includes('class="fall"')).toBe(false)
})

test('/snow night, day and auto pin the scene and the window, or follow the window', async ($, on) => {
  const sets: unknown[] = []
  engine(on, sets)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const scene = async () => {
    const ui = await $.ui.mount({
      plugin: 'let-it-snow',
      surface: 'desktop',
      component: 'Backdrop',
      requestId: 'backdrop',
      props: { scene: 'snowy-night', plugin: 'let-it-snow', glass: false },
    })
    const svg = await ui.find({ type: 'Svg' })
    await ui.unmount()

    return String(svg?.props.source)
  }
  const lastSet = () => JSON.stringify(sets[sets.length - 1])

  // By default it is a snowy night, whatever the window.
  expect(await scene()).toContain('@media not all{')
  expect(lastSet()).toContain('"overrideColorScheme":"dark"')

  expect((await $.command.run(command('day'))).text).toContain('day')
  expect(await scene()).toContain('@media all{')
  expect(lastSet()).toContain('"overrideColorScheme":"light"')
  expect(lastSet()).toContain('rgb(251,252,255)')

  await $.command.run(command('night'))
  expect(await scene()).toContain('@media not all{')
  expect(lastSet()).toContain('"overrideColorScheme":"dark"')
  expect(lastSet()).toContain('rgb(13,22,32)')

  await $.command.run(command('auto'))
  expect(await scene()).toContain('@media (prefers-color-scheme: light){')
  expect(lastSet()).not.toContain('overrideColorScheme')

  // The words are not snow levels.
  expect((await $.command.run(command('help'))).text).toContain('/snow night | day')
})

test('an engine that cannot pin the window still gets the look', async ($, on) => {
  const sets: unknown[] = []
  engine(on, sets, false)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.command.run(command('night'))
  expect(JSON.stringify(sets[sets.length - 1])).toContain('rgb(13,22,32)')
  expect(JSON.stringify(sets[sets.length - 1])).not.toContain('overrideColorScheme')
})

test('the first message plays the opening again when it was missed', async ($, on) => {
  let now = 1_000_000
  engine(on, [], true, () => now)
  on('prompt.submit', (_, e) => ({ text: e.text }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const hasSleigh = async () => {
    const ui = await $.ui.mount({
      plugin: 'let-it-snow',
      surface: 'desktop',
      component: 'Backdrop',
      requestId: 'backdrop',
      props: { scene: 'snowy-night', plugin: 'let-it-snow', glass: false },
    })
    const svg = await ui.find({ type: 'Svg' })
    await ui.unmount()

    return String(svg?.props.source).includes('class="fly"')
  }

  now += 90_000
  expect(await hasSleigh()).toBe(false)
  await $.prompt.submit({ text: 'hi', wait: false, origin: { kind: 'composer' } })
  expect(await hasSleigh()).toBe(true)
  now += 90_000
  await $.prompt.submit({ text: 'again', wait: false, origin: { kind: 'composer' } })
  expect(await hasSleigh()).toBe(false)
})
