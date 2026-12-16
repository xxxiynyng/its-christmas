# 🎄 It's Christmas — a Christmas theme for Claude Code

**English** · [한국어](README.ko.md)

A snowy winter scene behind your Claude Code conversation. In the desktop app, pixel-art snowy peaks, a lake, a log cabin and a Christmas tree make the backdrop; in the terminal, snow falls behind the screen.

![A snowy night: Santa climbs a ladder to set the star on the tree](docs/scene-night-santa.png)

> A modified version of [ITlearning/claude-code-let-it-snow](https://github.com/ITlearning/claude-code-let-it-snow) (MIT).

## What's different from the original

- **Santa's visit**: about every 2 minutes Santa walks out of the log cabin, climbs a ladder and sets the star back on top of the tree, leaving presents behind. His footprints stay in the snow. Once the tree lights up he walks home and goes back in through the cabin door, and the ladder, the presents and the footprints fade away, leaving only the lit tree.
- **Sleigh**: about every 3 minutes Santa's sleigh and reindeer fly past the moon. 2 seconds later a reindeer pulls a sleigh in along the snow on the left, rests for 7 seconds, then takes off after a short run and flies out into the sky to the right.
- **Scenery**: snowy peaks, a deep forest, a small lake with a decorated dock, and on the right a log cabin and a big tree. The cabin's windows are lit, lights twinkle along its roof, and smoke curls up from the chimney. The snowfield behind the conversation is left empty so the text stays easy to read.
- **Snow**: falls more slowly than in the original. There are three levels: off, light and normal.
- **Night and day**: a snowy night by default, whatever the window. A command can switch to an overcast winter day, or follow the window (night in a dark one, day in a light one).
- **Skating, by day only**: in daylight the lake freezes into pale blue ice, edged with a rim of snow, and a little girl in a red hooded coat skates on it. She pushes off, glides a long way on one skate, rests and looks around, twirls once and nearly falls once, over and over (about 60 s).
- **Glass behind the conversation**: almost clear and unblurred, so the pixel art stays crisp. If the text is hard to read, `/snow blur` blurs the scene and lays a soft veil over it.

| The sleigh at night | An overcast winter day, skating on the frozen lake |
| --- | --- |
| ![Santa's sleigh passing the moon](docs/scene-night-sleigh.png) | ![The day scene](docs/scene-day.png) |

*These pictures show the backdrop on its own. In the app, the conversation sits on top of it.*

## How the mood was made

No picture files are pasted in: the whole scene is drawn by code, pixel by pixel as SVG rectangles. It was built in conversation with Claude Code, watching moving previews and keeping only what looked right.

### The rules we followed

- **The text comes first.** The middle, where the conversation sits, is left as open snow; the things to look at are on the left (lake) and right (cabin and tree).
- **Keep the pixels crisp.** The glass behind the conversation is almost clear, with no blur.
- **A few warm points in a cold night.** Against the navy sky and blue snow, only the windows, the dock lantern and the tree lights glow yellow.
- **Visits, not constant motion.** Santa and the sleigh come and go; the rest of the time there is only snow and twinkling.
- **Gentle sparkle.** The star breathes slowly and the snow falls slowly. There is no blizzard level.
- **Light on the computer.** It stays open all day, so everything moves on one shared beat. See [Keeping it light](#keeping-it-light).

### Keeping it light

The app shows the backdrop as one picture, so if even a single small light moves 60 times a second, the whole picture is drawn again 60 times a second.

- **One beat.** Snow, smoke, the sleigh and the skater move 20 times a second, and the small lights change brightness 5 times a second on the same beat. Outside short moments such as the star's flare, the picture is redrawn about 20 times a second instead of 60.
- **Nothing moves unseen.** Motion stops once the sleigh has gone or the star is set, and a scene pinned to night leaves out the skater.

| Scene | GPU process CPU before | After |
| --- | --- | --- |
| Night, snow only | about 60% | 24–33% |
| Day, snow only | 53–70% | 33–35% |

*Measured in Chrome on one Intel Mac (December 16, 2026), showing the scene as a picture the way the app does, without blur. Your numbers will differ.*

### Colors

| Used for | Color |
| --- | --- |
| Night sky (top → bottom) | `#121E48` → `#3E5696` |
| Moon | `#FAE6A8` |
| Warmth of windows and lantern | `#FFBC68` |
| Star and sparkles | `#FFCE68` |
| Santa's red | `#BA2C2C` |
| App accent (your message's border) | holly red `#B3263A` |
| Success | pine green `#2E8B57` |

### Sound

A low wind through the pines and now and then a far-off sleigh bell, kept quiet enough to play for hours. It plays only after you press the speaker button.

### Layout of the code

| File | What it does |
| --- | --- |
| `hooks/scene.ts` | Draws and animates the scene |
| `hooks/look.ts` | App colors, the glass, message style and sounds |
| `hooks/register.tsx` | When Santa and the sleigh come, the `/snow` command, saved settings |

## The tree

A big fir in front of the log cabin, on the right of the scene. Snow rests on the tips of its four tiers of branches, and the trunk shows below the lowest ones.

- **Decorations**: 13 red baubles and 5 gold ones, with a red bow just below the star.
- **Lights**: five strings wound from the top down, each bulb twinkling warm gold on its own.
- **Star**: Santa climbs the ladder and sets it on top. After that it glows softly, a faint halo and short rays that slowly breathe.

### Santa sets the star (about 28 s)

It starts when the session starts, then about every 2 minutes, and right away when you type `/snow tree`. Your first message also plays it again from the start.

![Santa walks home along his footprints and steps in through the cabin door](docs/scene-night-door.png)

| When | What happens |
| --- | --- |
| 0–4.4 s | The cabin door swings open on the warm room and Santa steps out, hat first. He shuts the door behind him, looks out at you for a moment, then walks to the ladder by the tree, leaving footprints. Four presents drop in under the tree one by one. |
| 4.4–10 s | At the ladder he turns to it and takes the rails, puts a boot on the first rung, and climbs rung by rung with the star. |
| 10–12 s | At the top he turns round, lifts the star to the tip and sets it; it flares once, then keeps a soft glow. |
| 12–16 s | The lights come on from the top down, and warm light spreads over the snow under the tree. |
| 18–23 s | He turns back to the ladder and climbs down. |
| 23–28 s | Santa follows his footprints home. The door opens, he steps inside past the door frame, and the door shuts. The ladder, the presents and the footprints fade away, leaving only the lit tree. |

### Snow on the branches (every 80 s)

After the story, snow builds up on the branches in four steps. Once it's full, the tree gives a little shake, the snow slides off in a puff of powder, and it starts building up again.

The tree and its lights show in both night and day. When the scene is redrawn, the story and the twinkling pick up where they left off.

## The sleigh (about 35 s)

It comes when the session starts, then about every 3 minutes, and right away when you type `/snow sleigh`. Your first message always plays it again, so a window that opened late doesn't miss it.

![A reindeer and sleigh resting on the snow](docs/scene-night-sleigh-rest.png)

| When | What happens |
| --- | --- |
| 0–15 s | Santa's sleigh and three reindeer cross the sky by the moon, from left to right. |
| 17–20 s | A reindeer pulls a sleigh loaded with presents in from off the left edge and stops on the snow. |
| 20–27 s | It rests on the snow in front of the lake. |
| 27–35 s | The reindeer starts running again, faster and faster, and after one second lifts off at about 14 degrees, passes in front of the tree and flies out past the right edge. Once it's in the air, a sparkle trail follows the sleigh. |

## Skating on the frozen lake (by day, about 60 s)

Only in the day scene. At night the lake stays open water with the moon on it.

![A girl in a red hooded coat skating on the frozen lake](docs/scene-day-skate.png)

The ice is a deeper blue than the snowfield, with the far bank's shadow along its top and a lip of snow around its near edge, so the lake's shape stays clear. The skater is a little smaller than Santa, and keeps to the left of the dock.

| When | What happens |
| --- | --- |
| 0–11 s | She pushes off twice, glides across the ice on one skate, then glides back and stops to rest. |
| 11–20 s | Another long glide to the left of the lake and a short rest, then a twirl on the spot: front, back, front, back. |
| 20–34 s | A long glide over to the dock and a rest. On the way back she nearly falls as she stops, then catches her balance. |
| 34–60 s | Five more glides back and forth across the lake with one rest, ending where she started. Then it all begins again. |

Her skates point the way she's going. With reduced motion on, she stands still on the ice.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install let-it-snow --marketplace xxxiynyng/its-christmas
```

Answer `y` to add the marketplace, then pick a scope (user, the first one, is the usual choice).

From a shell:

```
claude plugin install let-it-snow --marketplace xxxiynyng/its-christmas
```

In the desktop app, where `/plugin` doesn't run: click **+** next to the prompt box, then **Plugins**, **Add marketplace** with `xxxiynyng/its-christmas`, then **Add plugin**.

**After installing, quit the Claude app completely (⌘Q on a Mac) and open it again**, then start a new session in the Code tab. Until then you may see only the red border, without the scene. If the scene still doesn't show on a Mac, turn off **Reduce transparency** and **Increase contrast** in System Settings → Accessibility → Display, then restart the app.

If the original let-it-snow is already installed, remove it first. Both plugins have the same name.

## Commands

| Command | What it does |
| --- | --- |
| `/snow` | Snow on or off (it remembers your last level) |
| `/snow light` | Light snow |
| `/snow normal` | Normal snow (default) |
| `/snow more` / `/snow less` | One level up or down |
| `/snow off` | Stop the snow |
| `/snow tree` | Santa comes and sets the star right now (about 28 s) |
| `/snow sleigh` | The sleigh flies past the moon right now, then runs in on the left, rests, and leaves into the sky to the right (about 35 s) |
| `/snow night` | A snowy night, whatever the window's setting (default) |
| `/snow day` | An overcast winter day, whatever the window's setting |
| `/snow auto` | Night in a dark window, day in a light one |
| `/snow blur` (`on` / `off`) | Blur the scene behind the conversation and lay a soft veil over it, so the text is easier to read (off by default) |
| `/snow help` | List the commands |

Your snow level, night or day setting and blur setting carry over to the next session.

## Terminal

In Claude Code's fullscreen layout, snow falls behind the whole window. It never covers text.

![Snow across the fullscreen terminal](docs/terminal-fullscreen.gif)

On the classic main screen, it falls only in a few rows just above the prompt.

![Snow above the prompt on the main screen](docs/terminal-main-screen.png)

To switch to the fullscreen layout, type `/tui fullscreen`; `/tui default` switches back. This theme never changes the setting for you.

## Sound

Press the speaker button in the session's title bar to turn the sound on: a soft wind, now and then distant sleigh bells, and a small chime when you send a message or Claude finishes replying.

If you've turned on reduced motion in your system settings, the scene stays still and the terminal snow stays off.

## License

MIT. Original by [ITlearning](https://github.com/ITlearning/claude-code-let-it-snow)
