import { expect, mock, test } from 'claude-code/testing'

test('Santa and the sleigh come back by themselves, each on its own time', async ($, on) => {
  const clock = mock.clock(on, { now: 1_000_000 })
  mock.store(on)
  on('command.register', () => ({ value: { command: 'snow' } }))
  on('theme.set', () => ({ value: { isDrawn: true, requestId: 'backdrop' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  const seen: { key: string; at: number }[] = []
  on('state.set', (_, e: any, next: any) => {
    const key = String(e.key ?? e.ref?.key ?? '')
    if (key === 'storyAt' || key === 'sleighAt') seen.push({ key, at: clock.now() })
    return next(e)
  })
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  for (let s = 0; s < 40 * 60; s += 1) await clock.advance(1000)

  const start = 1_000_000
  const times = (k: string) => seen.filter(one => one.key === k).map(one => Math.round((one.at - start) / 1000))
  const tree = times('storyAt'), sleigh = times('sleighAt')
  expect(tree.length).toBeGreaterThanOrEqual(15)
  expect(sleigh.length).toBeGreaterThanOrEqual(10)
  // Each keeps its own time, give or take 15%.
  for (const [list, every] of [[tree, 120], [sleigh, 180]] as const) {
    for (let i = 1; i < list.length; i += 1) {
      expect(list[i]! - list[i - 1]!).toBeGreaterThanOrEqual(every * 0.85 - 1)
      expect(list[i]! - list[i - 1]!).toBeLessThanOrEqual(every * 1.15 + 1)
    }
  }
})
