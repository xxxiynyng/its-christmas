export type SnowLevel = 'off' | 'light' | 'normal'
// Night or day behind the conversation: as the window is (auto), or always one.
export type Sky = 'auto' | 'day' | 'night'

declare module 'claude-code' {
  interface PluginState {
    'let-it-snow': { level: SnowLevel; lastLevel: SnowLevel; sleighAt: number; storyAt: number; sky: Sky; blur: boolean }
  }
}
