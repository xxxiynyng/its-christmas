# ❄ Let it snow — a snowy Christmas theme for Claude Code

Snow falls behind your Claude Code session.

> A customized version of [ITlearning/claude-code-let-it-snow](https://github.com/ITlearning/claude-code-let-it-snow) (MIT): Santa and sleigh visits, a slower snowfall, and `/snow day` · `/snow night` · `/snow auto`.

![Snow falling in the Claude Code terminal](docs/terminal-fullscreen.gif)

- **Terminal**: snow drifts down behind the whole window in the fullscreen layout, and across a few rows above the prompt on the classic main screen. It never covers text.
- **Desktop app** (Claude Code in the Claude app's Code tab): holiday colors, a snowy night scene with Christmas lights and pine trees (a winter day in light mode), and a quiet ambience of wind and far-off sleigh bells.
- **`/snow`**: turn it off, on, or between light and normal; `/snow night` or `/snow day` to pick the scene.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install let-it-snow --marketplace xxxiynyng/claude-code-let-it-snow
```

Answer `y` to add the marketplace, then pick a scope (user is the first).

From a shell:

```
claude plugin install let-it-snow --marketplace xxxiynyng/claude-code-let-it-snow
```

In the desktop app, where `/plugin` does not run: click **+** next to the prompt box, then **Plugins**, **Add marketplace** with `xxxiynyng/claude-code-let-it-snow`, then **Add plugin**.

## Control the snow

| Command | What it does |
| --- | --- |
| `/snow` | Toggle between off and your last level |
| `/snow light` | A few flakes |
| `/snow normal` | Steady snow (default) |
| `/snow more` / `/snow less` | One level up or down |
| `/snow off` | Stop the snow |
| `/snow night` | A snowy night, and a dark window, whatever the app's setting |
| `/snow day` | A pale winter day, and a light window, whatever the app's setting |
| `/snow auto` | Night in a dark window, day in a light one (default) |

Your level is remembered across sessions.

## Terminal: fullscreen vs. main screen

Snow across the whole window needs Claude Code's fullscreen layout. On the classic main screen, where past output lives in your terminal's scrollback, the snow falls in a few rows just above the prompt instead:

![Snow above the prompt on the main screen](docs/terminal-main-screen.png)

To switch to the fullscreen layout, run `/tui fullscreen` (`/tui default` switches back). Let it snow never changes this setting for you.

## Desktop app

In the Claude app's Code tab, a snowy night falls behind the conversation, with Christmas lights, pine trees and a holly-red edge on your messages:

![Claude Code in the desktop app with the snowy night backdrop](docs/desktop-dark.gif)

Light mode turns it into a winter day:

![Claude Code in the desktop app with the winter day backdrop](docs/desktop-light.gif)

| Dark | Light |
| --- | --- |
| ![Snowy night, dark mode](docs/desktop-dark.png) | ![Winter day, light mode](docs/desktop-light.png) |

The sound plays once you press the speaker button in the session's title bar: soft wind, an occasional distant bell, and small chimes when you send a message or Claude finishes a turn.

People who asked their system for reduced motion get the scene still, and the terminal snow stays off for them.

## License

MIT
