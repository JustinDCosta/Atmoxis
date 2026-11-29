# Atmoxis design direction

This file is the source of truth for how Atmoxis looks, reads and moves.
If a component disagrees with it, the component is wrong or this file needs
an update. Every major decision below carries a one-line reason.

## Design read

Atmoxis is a weather dashboard for people deciding what the next few hours
and days hold before they go out. It reads like a printed weather almanac
crossed with a forecaster's chart: warm paper, black ink, one signal colour,
and contour lines borrowed from a pressure map.

**Dial: ENERGY 2 / RHYTHM 3 / MOTION 3**

- ENERGY 2: confident type and a big focal number, but no shouting. People
  open a weather app several times a day, so it should feel calm on the
  tenth visit.
- RHYTHM 3: each section has its own composition (a hero with an
  illustration, an instrument strip, a timeline, a range table, a gauge,
  written notes). Nothing is a grid of identical cards.
- MOTION 3: weather is movement, so the page moves with the sky. Every
  animation either shows data arriving, shows a value changing, or shows the
  current condition. All of it can be paused.

## Identity

- **Wordmark:** "Atmoxis" set in the display serif, italic. No logo mark has
  been designed, so none is drawn.
- **Motif: isobars.** Thin contour lines, like the pressure lines on a
  synoptic chart, sit behind the hero and draw themselves in on load. They
  are the one decorative element, and they are tied to the subject.
- **Margin labels.** Section titles sit in a left gutter on wide screens,
  the way an almanac labels its tables. On small screens they sit above the
  content.

## Colour

Two core colours and one accent. Neutrals are paper and ink.

| Token | Light (paper) | Dark (night chart) | Use |
|---|---|---|---|
| `paper` | `#F2EEE5` | `#0F1215` | page background |
| `sheet` | `#FAF8F3` | `#161A1E` | raised surfaces (search popover, hero sheet) |
| `ink` | `#191C1F` | `#ECE7DC` | primary text |
| `ink-soft` | `#55595E` | `#A6A29A` | secondary text, labels |
| `rule` | `#D8D1C3` | `#2B3036` | hairlines, dividers |
| `cold` | `#2C5874` | `#86B0CD` | precipitation, low temperatures, isobars |
| `signal` | `#B83E0B` | `#F07B45` | accent: current hour, focus, warm end of ranges |

- Why paper and ink: a printed almanac feels trustworthy and is easy on the
  eyes outdoors, where blue-glass dashboards wash out.
- Why `cold` blue: rain and cold have a strong learned association with blue
  on every weather map, so it carries meaning, not decoration.
- Why `signal` orange-red: it is the colour forecasters use for warm fronts
  and warnings. It marks "now" and "attention" only, never filler.
- Temperature ranges blend `cold` into `signal`. This is the only gradient,
  and it encodes temperature.
- Dark mode is a real night chart, not an inverted page. The theme follows
  the system setting on first visit and the toggle is remembered.

All text pairs meet WCAG AA (4.5:1 body, 3:1 large). Measured on `paper`:

| Pair | Light | Dark |
|---|---|---|
| `ink` | 14.8:1 | 15.2:1 |
| `ink-soft` | 6.1:1 | 7.4:1 |
| `cold` | 6.6:1 | 8.2:1 |
| `signal` | 4.9:1 | 6.8:1 |

## Typography

- **Display: Fraunces** (variable, optical size axis). Used for the
  wordmark, place names, the big temperature and section titles. Reason: a
  soft, old-style serif gives the almanac voice and its large optical sizes
  make the hero number look drawn rather than typed.
- **Text: IBM Plex Sans.** Used for everything else. Reason: it was drawn
  for instruments and engineering documents, and its tabular figures keep
  columns of readings aligned.
- Numbers in tables and readings use `font-variant-numeric: tabular-nums`.
- Labels are sentence case at a small size with normal tracking. No
  uppercase wide-tracked labels.

Scale (rem): 0.75, 0.8125, 0.875, 1, 1.125, 1.5, 2, 3, then the hero
temperature which is fluid from 6 to 10.

## Shape and depth

- Radius: 6px for controls, 14px for the hero sheet and popovers. Round only
  where it means something (toggle thumbs, status dots, the sun).
  Reason: mostly square corners match the printed-chart feel; the larger
  radius marks the two surfaces that sit above the page.
- Depth comes from hairline rules and spacing. One shadow exists, on the
  search popover, because it floats over content. Nothing else floats.
- No glass blur. No glow.

## Layout

- Max content width 1180px. A 12-column grid on wide screens: 3 columns of
  margin label, 9 columns of content.
- Order of the page follows the questions people ask: what is it like now,
  what is coming in the next hours, what about this week, is the air OK, and
  anything worth knowing.
- The hero is asymmetric: place, time, temperature and a sentence on the
  left; the animated sky and the sun arc on the right.
- Readings (humidity, wind, pressure, visibility, UV) are an instrument strip
  divided by rules, not cards.
- Sections below the hero can be rearranged. Arrange mode shows move up and
  move down buttons so it works from the keyboard as well as by pointer.
- Mobile is designed, not shrunk: the hero stacks, the hourly timeline
  scrolls sideways with snap points, every control is at least 44px tall.

## Iconography

Atmoxis draws its own small icon set (square line caps, 1.5px stroke) and
its own animated weather illustrations. Reason: the weather glyphs are the
product's main picture, so they should be specific to it rather than pulled
from a generic library.

## Motion

Easing: `cubic-bezier(0.22, 1, 0.36, 1)` for entrances, springs for values.

| Moment | What moves | Why |
|---|---|---|
| First load | Hero lines rise out of a mask in sequence, isobars draw in | Sets the reading order: place, number, sentence |
| Location or unit change | Temperature and readings tween to the new value | Shows what changed instead of swapping silently |
| Sky illustration | Sun rotates slowly, clouds drift, rain and snow fall, lightning flashes, fog bands slide | The picture is the condition |
| Sun arc | Sun travels along the arc to the current time of day | Daylight left at a glance |
| Wind | Compass needle swings to the bearing | Direction is easier to see than to read |
| Hourly timeline | Temperature line draws left to right, rain bars rise | Shows the shape of the day |
| Week ranges | Range bars grow from their midpoint when scrolled into view | Highs and lows read as spread |
| Air quality | Gauge needle sweeps to the value | Places the value on the scale |
| Arrange mode | Sections slide to their new slot | Keeps track of what moved |

- A "Motion" switch in the header pauses every looping animation and turns
  tweens into instant changes. It is remembered.
- `prefers-reduced-motion: reduce` starts with motion off.
- Nothing bounces, nothing floats for its own sake.

## Copy

- Plain, specific, short. Describe the weather the way a person would.
- No marketing words. The page title says what it is: "Atmoxis, local
  weather and forecast".
- No em dashes. Use commas, colons or full stops.
- Error and empty states say what happened and what to try next.

## States

Every data view has loading, empty and error states:

- Loading: a skeleton that matches the real layout.
- Error: a message in place of the dashboard with a retry button.
- Air quality unavailable: the section stays and says so; the rest loads.
- No saved places: the saved section explains how to save one.
