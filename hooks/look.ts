import type { ThemeSetArgs, ThemeSound, ThemeStyle } from 'claude-code'

import { makeColors } from './make-colors.js'

// Snowy blue-grays for the surfaces; holly red, pine green and gold for the roles.
export const { theme, problems } = makeColors({
  label: 'Let it snow',
  roles: { accent: '#b3263a', danger: '#e0592a', success: '#2e8b57', warning: '#d4a017', pro: '#5b8fd9' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#e6edf3',
        'surface-1': '#eef3f8',
        'surface-2': '#f7fafc',
        'text-primary': '#14202b',
        'text-secondary': '#384958',
        'text-muted': '#526373',
      },
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0d1620',
        'surface-1': '#132030',
        'surface-2': '#192a3b',
        'surface-3': '#1e3244',
        'text-primary': '#eef4fa',
        'text-secondary': '#c3d1de',
        'text-muted': '#97aabb',
      },
    },
  },
})

// Wind in the pines and, now and then, a far-off sleigh bell. Quiet: it plays for hours.
export const SOUND: ThemeSound = {
  ambience: {
    layers: [
      { wave: 'pink', drone: true, gain: 0.12, filter: { type: 'lowpass', hz: 500, to: 900 }, tremolo: { hz: 0.08, depth: 0.5 } },
      { wave: 'bell', notes: ['E6', 'G6', 'B6', 'D7'], scatter: 0.08, gain: 0.06, release: 1.8, pan: 0.3 },
    ],
    reverb: 0.5,
  },
  cues: {
    send: { layers: [{ wave: 'bell', notes: ['B5'], gain: 0.18, release: 0.5 }], reverb: 0.3 },
    tool: { layers: [{ wave: 'triangle', notes: ['G6'], gain: 0.05, release: 0.08 }] },
    done: { layers: [{ wave: 'bell', notes: ['E6', 'E6', 'E6'], step: 0.14, gain: 0.22, release: 0.7 }], reverb: 0.4 },
    ask: { layers: [{ wave: 'bell', notes: ['C6', 'G5'], step: 0.12, gain: 0.2, release: 0.6 }], reverb: 0.3 },
    compact: { layers: [{ wave: 'bell', notes: ['G5', 'C6', 'E6', 'G6'], step: 0.08, gain: 0.16, release: 0.6 }], reverb: 0.4 },
    error: { layers: [{ wave: 'triangle', notes: ['E4', 'C4'], step: 0.15, gain: 0.18, release: 0.3 }] },
    click: { layers: [{ wave: 'bell', notes: ['C6', 'D6', 'E6', 'G6', 'A6', 'C7'], gain: 0.14, release: 0.9 }], reverb: 0.5 },
  },
}

// The person's bubble gets a holly-red edge; tool rows sit on a solid card over the snow.
export const STYLE: ThemeStyle = {
  UserMessage: {
    backgroundColor: 'surface-2',
    borderColor: '#b3263a',
    borderWidth: 1,
    radius: 16,
    padding: 12,
  },
  ToolUse: { backgroundColor: 'surface-1', radius: 8, paddingX: 8 },
}

export const SCENE = 'snowy-night'

// The veil for each window: pale over a light one, deep blue over a dark one.
export const GLASS_LIGHT = { blur: 0, tint: 'rgb(251,252,255)', opacity: 0.01 }
export const GLASS_DARK = { blur: 0, tint: 'rgb(13,22,32)', opacity: 0.01 }

export const LOOK: ThemeSetArgs = {
  colors: theme,
  // A flat pale veil (no blur, so the pixel art stays crisp) behind the
  // conversation, so the words stay readable over the scene.
  backdrop: { scene: SCENE, glass: GLASS_LIGHT },
}
