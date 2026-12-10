import type { ClientModule, RenderElement } from 'claude-code'

// Falling snow: under the terminal's fullscreen interface (only in the blank
// cells it leaves), or in a few rows above the prompt on the main screen.

type Flake = { x: number; y: number; speed: number; phase: number; layer: 0 | 1 | 2; glyph: string }
type Sim = {
  flakes: Flake[]
  tick: number
  columns: number
  rows: number
  density: number
  speed: number
  wind: number
  isFocused: boolean
  owner?: object
}
type State = { sim: Sim; frame: number }

// This copy of the module: the flock's `owner` once its timer drives it.
const OWNER = {}
// `density`: cells per flake, lower is denser. `speed` and `wind` scale the fall and the drift.
type Props = { density: number; speed: number; wind: number }

// Width-1 glyphs only: far, mid and near flakes.
const GLYPHS = [['·', '.'], ['•', '*'], ['❅', '❆', '✻', '*']] as const
const SPEED = [0.085, 0.155, 0.27] as const
const MID_COLOR = '#9cc3e8'

function pick<T>(list: readonly T[]): T {
  return list[Math.floor(Math.random() * list.length)] as T
}

function spawn(columns: number, rows: number, anywhere: boolean): Flake {
  const roll = Math.random()
  const layer: 0 | 1 | 2 = roll < 0.55 ? 0 : roll < 0.85 ? 1 : 2

  return {
    x: Math.random() * columns,
    y: anywhere ? Math.random() * rows : -Math.random() * 3,
    speed: SPEED[layer] * (0.8 + Math.random() * 0.4),
    phase: Math.random() * Math.PI * 2,
    layer,
    glyph: pick(GLYPHS[layer]),
  }
}

// Size the flock to the region and the density, keeping the flakes already falling.
function fit(sim: Sim, columns: number, rows: number, density: number): void {
  if (sim.columns === columns && sim.rows === rows && sim.density === density) {
    return
  }
  sim.columns = columns
  sim.rows = rows
  sim.density = density
  const want = Math.min(400, Math.max(1, Math.round((columns * rows) / density)))
  sim.flakes = sim.flakes.filter(f => f.x < columns && f.y < rows).slice(0, want)

  while (sim.flakes.length < want) {
    sim.flakes.push(spawn(columns, rows, true))
  }
}

function step(sim: Sim): void {
  sim.tick += 1
  const gust = (Math.sin(sim.tick / 90) * 0.06 + 0.02) * sim.wind

  sim.flakes = sim.flakes.map(f => {
    const y = f.y + f.speed * sim.speed
    const sway = Math.sin(sim.tick / 14 + f.phase) * 0.08 * (f.layer + 1)
    const x = f.x + gust * (f.layer + 1) + sway

    if (y >= sim.rows) {
      return spawn(sim.columns, sim.rows, false)
    }

    return { ...f, y, x: (x + sim.columns) % sim.columns }
  })
}

const Snow: ClientModule<Props, State> = (props, surface) => {
  const { Box, Text } = surface.elements
  const columns = surface.columns
  const rows = surface.rows

  if (surface.state === undefined) {
    const sim: Sim = {
      flakes: [],
      tick: 0,
      columns: 0,
      rows: 0,
      density: props.density,
      speed: props.speed,
      wind: props.wind,
      isFocused: true,
    }
    surface.setState({ sim, frame: 0 })

    return <Box />
  }

  const { sim } = surface.state

  // A reload keeps the instance's state but may stop the old copy's timer: the
  // copy that does not own the flock yet takes it over and drives it. Marking
  // the flock itself means an old timer still running can't start another.
  if (sim.owner !== OWNER) {
    sim.owner = OWNER
    sim.density = sim.density ?? props.density
    surface.every(110, () => {
      // Rest while nobody is looking.
      if (!sim.isFocused || sim.columns === 0 || sim.owner !== OWNER) {
        return
      }
      step(sim)
      surface.setState({ sim, frame: sim.tick })
    })
  }
  sim.isFocused = surface.isWindowFocused
  sim.speed = props.speed
  sim.wind = props.wind

  // Still for anyone who asked for less motion.
  if (columns === 0 || rows === 0 || surface.isMotionReduced) {
    return <Box />
  }
  fit(sim, columns, rows, props.density)

  // Lay the flakes on a grid, nearest layer winning a shared cell.
  const grid: (Flake | undefined)[][] = Array.from({ length: rows }, () => [])

  for (const f of sim.flakes) {
    const r = Math.floor(f.y)
    const c = Math.floor(f.x)

    if (r < 0 || r >= rows || c < 0 || c >= columns) {
      continue
    }
    const line = grid[r]

    if (line === undefined) {
      continue
    }
    const held = line[c]

    if (held === undefined || held.layer < f.layer) {
      line[c] = f
    }
  }

  const lines: RenderElement[] = grid.map(row => {
    const parts: (RenderElement | string)[] = []
    let gap = ''

    for (let c = 0; c < columns; c += 1) {
      const f = row[c]

      if (f === undefined) {
        gap += ' '
        continue
      }
      if (gap !== '') {
        parts.push(gap)
        gap = ''
      }
      parts.push(
        f.layer === 0 ? (
          <Text dimColor>{f.glyph}</Text>
        ) : f.layer === 1 ? (
          <Text color={MID_COLOR}>{f.glyph}</Text>
        ) : (
          <Text bold>{f.glyph}</Text>
        ),
      )
    }

    return <Text wrap="clip">{parts.length === 0 ? ' ' : parts}</Text>
  })

  return (
    <Box flexDirection="column" width={columns} height={rows}>
      {lines}
    </Box>
  )
}

export default Snow
