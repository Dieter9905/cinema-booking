---
name: FOYER
description: A cinema's own lobby lightbox wall, rebuilt as a booking app — backlit poster frames, gold foil plaques, hairline precision.
colors:
  wall: "#15171c"
  wall-raised: "#1b1e24"
  frame: "#1d2027"
  frame-edge: "#2a2d35"
  hairline: "#33363e"
  text: "#ece9e1"
  text-dim: "#b9b8b2"
  text-muted: "#83858c"
  gold: "#f2c879"
  gold-strong: "#e3b451"
  gold-ink: "#1a1203"
  red: "#c23b3b"
  green: "#3fae63"
  blue: "#4f8dd6"
typography:
  display:
    fontFamily: "Oswald, Arial Narrow, sans-serif"
    fontWeight: 600
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Public Sans, system-ui, sans-serif"
    fontSize: "15px"
    lineHeight: 1.5
rounded:
  sm: "3px"
  md: "5px"
  lg: "8px"
components:
  button-primary:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.gold-ink}"
    rounded: "{rounded.sm}"
    padding: "10px 18px"
  button-primary-hover:
    backgroundColor: "{colors.gold-strong}"
  button-danger:
    backgroundColor: "transparent"
    textColor: "#ef7373"
    rounded: "{rounded.sm}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.text}"
    rounded: "{rounded.sm}"
---

# Design System: FOYER

## Overview

**Creative North Star: "The Lobby Lightbox Wall"**

FOYER treats its home screen as a real multiplex lobby: a charcoal wall of backlit poster frames, each lit from behind at the inner edge, each carrying a small gold foil plaque in the corner. The system was chosen over three alternatives (a metro-tile grid, a midnight transit diagram, and a boarding-pass-and-gate-board system) specifically because it is the only one of the four that reads as a *cinema's own* object rather than a borrowed interface language. It refuses the category default of "dark theme + one accent color + bootstrap card grid" — the backlight and the foil plaque are what a generic streaming-app grid never bothers to add.

Outside the poster wall, the system drops the photography and keeps only its four lent qualities — type, palette, density, one signature move — so that staff counter screens, check-in queues, and admin CRUD tables read as dense operational tools, not marketing surfaces. A single scoped exception: the seat-selection screen borrows a second, secondary motif (a raked-auditorium screen-glow wash behind the seat grid) because the product's actual task — picking a seat — deserved its own physical memory, not just a smaller poster frame.

**Key Characteristics:**
- Near-black charcoal ground throughout; nothing is pure black or pure white.
- Exactly one accent hue (warm gold) carries selection, confirmation-adjacent emphasis, and the signature backlight — it is never used for two unrelated meanings on the same screen.
- Display type (Oswald, condensed) is reserved for titles and headings only; every data value, label, and control is set in Public Sans with tabular figures.
- Every rule, divider, and frame edge is a deliberate 1px hairline, never a browser default border or a soft ambient shadow standing in for a line.

## Colors

The palette is a single warm accent against a cool, near-black neutral scale — restrained, not full-palette: gold does real jobs (selection, confirmation, the signature glow) and appears on roughly one element per screen, never as general decoration.

### Primary
- **Marquee Gold** (`#f2c879`): the one accent. Selected seats, active tabs/date-chips, the ticket total amount, the foil plaque background, focus rings, and the signature "ignite" glow on anything becoming chosen. Never used for two different meanings in the same view.
- **Marquee Gold, Strong** (`#e3b451`): hover/pressed state of gold-filled controls only.
- **Gold Ink** (`#1a1203`): the only text color ever placed on a gold-filled surface (button labels, the foil plaque's own text).

### Neutral
- **Lobby Wall** (`#15171c`): the page ground. Nothing sits directly on pure black.
- **Wall, Raised** (`#1b1e24`): one step up — input backgrounds, the screen-glow auditorium shell, the countdown panel.
- **Frame** (`#1d2027`): card/panel/modal surfaces — the literal "lightbox frame" container color.
- **Frame Edge** (`#2a2d35`): the hairline border color used on every card, input, and divider. This is the system's only border color.
- **Hairline** (`#33363e`): a slightly brighter line reserved for hover/focus states on an otherwise frame-edge border.
- **Text** (`#ece9e1`), **Text, Dim** (`#b9b8b2`), **Text, Muted** (`#83858c`): a three-step reading scale — primary content, secondary metadata, placeholder/disabled.

### Named Rules
**The One Gold Rule.** The accent carries exactly one job per screen (selection *or* total *or* the signature glow) — it is never spent twice in the same view, and it is never used as a generic "pretty" highlight.

## Typography

**Display Font:** Oswald (condensed), with Arial Narrow / sans-serif fallback.
**Body/Functional Font:** Public Sans, with system-ui fallback.

**Character:** A confident, condensed poster-and-marquee face carries titles and section headers only; a plain, humanist grotesk carries everything a visitor reads to make a decision or enter data. The pairing exists specifically so the two never get confused — if a number or a label is ever set in Oswald, that is a bug, not a style choice.

### Hierarchy
- **Display** (Oswald, 600–700, h1 ~26px / brand ~20px / card title 15px): page titles, the brand mark, movie titles on poster frames. Titles and section headers only.
- **Body** (Public Sans, 400–500, 15px base, 1.5 line-height): paragraphs, descriptions, form labels.
- **Data/Functional** (Public Sans, 700, size varies by context, `font-variant-numeric: tabular-nums`): seat row letters, showtime times, ticket codes, countdown timers, totals, every admin-table cell. Bold weight (not the display face) is what gives these elements visual presence.

### Named Rules
**The Never-Display-Data Rule.** Oswald never sets a number, a code, a timestamp, or a table cell. Weight and tabular figures carry emphasis for data; the display face is reserved for titles a visitor reads once, not a value they compare against others.

## Layout

A single centered column (max-width ~1320px) with a sticky top header. Content density is moderate-to-dense (Operate mode): toolbars and filter rows sit directly above their data, tables run edge-to-edge inside a hairline-bordered wrap, and the poster grid uses `auto-fill, minmax(200px, 1fr)` so it reflows from a 4–5 column wall down to a single column on mobile without a named breakpoint grid. Below ~880px, the nav collapses behind a hamburger and the two-column seat-page layout (grid + sticky summary) stacks to one column.

## Elevation & Depth

Mostly flat. Depth is conveyed by two purpose-built tools rather than a generic shadow scale: a 1px hairline border on every card/panel (the "Hairline Rule" below), and — on the handful of elements that are the subject of the Lobby Lightbox world (posters, the hero ticket card, the detail poster) — an inset backlight glow that is dim at rest and brightens on hover/selection. A card never gets both an ambient drop shadow *and* the backlight; they are two different vocabularies for two different kinds of element (ordinary panel vs. lit subject).

### Shadow Vocabulary
- **Hairline-glow** (`box-shadow: 0 0 0 1px var(--frame-edge), inset 0 0 28px -4px rgba(242,200,121,.16)`): the resting state of a lit subject (poster card, hero poster, ticket card) — a crisp 1px edge plus a dim inner backlight.
- **Lift** (`box-shadow: 0 14px 30px -14px rgba(0,0,0,.55)`): a true elevation shadow (offset + blur) for anything that visually floats above the page — modals, the lifted hover state of a poster card.
- **Ignite** (`box-shadow: 0 0 14px -2px rgba(242,200,121,.7)`, zero-offset, paired with a border-color and background change): the one deliberate exception to "shadows need an offset" — reserved exclusively for a seat becoming selected. It is a glow, not a depth cue, and it is the system's single named signature interaction.

### Named Rules
**The Hairline Rule.** Every divider, card edge, and table rule is a 1px `frame-edge` border drawn on purpose — never a default browser border, never a soft box-shadow standing in for a line.

## Shapes

Small, consistent radii: 3px on controls and chips (`rounded.sm`), 5px on inputs/buttons/toolbars (`rounded.md`), 8px on cards, modals, and the poster frame (`rounded.lg`). Nothing is fully rounded except the account chip and small status dots. Pills are reserved for small controls (tabs, badges); cards never exceed `rounded.lg`.

## Components

### Buttons
- **Shape:** 3px radius (`rounded.sm`).
- **Primary:** solid gold fill, gold-ink text, 10px/18px padding; hover darkens to gold-strong.
- **Danger:** transparent fill, red border and text; a faint red tint on hover. Never a solid red fill (reserved for destructive-but-not-alarming actions like cancel).
- **Ghost:** no fill, no border, text-colored; used for secondary navigation actions ("back", "change customer").
- **Success:** solid green fill, used once — the "Thanh toán ngay" payment action.

### Cards / Containers (the lightbox frame)
- **Corner Style:** 8px (`rounded.lg`).
- **Background:** `frame` (#1d2027).
- **Shadow Strategy:** hairline-glow at rest, lift + brighter glow on hover, for poster cards specifically; plain hairline-only for ordinary panels (toolbars, admin section cards).
- **Border:** the hairline-glow's 1px `frame-edge` ring; never a separate `border` property doing the same job.

### Inputs / Fields
- **Style:** `wall-raised` background, 1px `frame-edge` border, 3px radius.
- **Focus:** border shifts to gold — no glow, no outline ring duplication.

### Navigation
- Plain wayfinding header (not costumed as a marquee): brand mark in Oswald, nav links in Public Sans with a 2px gold underline on the active route. Role-gated links (Vé của tôi / Quầy vé / Check-in vé / Quản trị) render only for the signed-in role. Collapses to a hamburger + authored SVG menu icon below ~880px.

### Featured Hero (signature component)
A single large marquee moment above the ordinary poster grid: one NOW_SHOWING film's own poster at full size beside a big Oswald title (clamp 2rem–3.25rem), its genre/age/duration tags, a two-line description clamp, and a primary CTA. Background carries a soft radial gold glow (top-left) plus a faint green counter-glow (bottom-right) over the `frame` surface — the one place in the system two accent hues share a surface, kept faint enough that gold still reads as the dominant signal. This is the "memory test" surface: a visitor who saw only this for one second should describe a specific film, not a generic dark dashboard.

### Poster Key Art (signature asset system)
Every movie's `posterUrl` is a self-contained, genre-coded SVG (2:3, authored, not photographic) generated from a shared palette/motif table — never a downloaded or real studio poster (these are fictional demo entries with invented metadata; a real poster would misrepresent them). Each carries the gold 2px inset frame line, a dark bottom scrim, and the title in Oswald. Genre is communicated only by the surrounding UI (badge, card meta, tags) — the artwork itself carries no baked-in label text, to avoid colliding with the status badge/foil plaque the app renders on top of it.

### Foil Plaque (signature component)
A small gold-gradient badge (`gold` → `gold-strong`), gold-ink bold text, 3px radius, pinned to a poster frame's top-right corner. Carries one live number (today's/upcoming showtime count) — it is omitted entirely when the count is zero rather than shown as "0 suất".

### Ticket Stub (signature component)
The booking/ticket card renders a real torn-perforation line (`.ticket-tear`): a horizontal dashed rule with two punched semicircle notches cut into the card's own left/right edges, placed where a real stub would tear away from the information above it.

## Do's and Don'ts

### Do:
- **Do** keep the gold backlight dim-but-visible at rest on every lit subject (posters, hero poster, ticket) — it brightens on hover/selection, it is never invisible until interaction.
- **Do** set every data value — times, codes, totals, seat letters, countdowns — in Public Sans with `tabular-nums`, bold for emphasis instead of switching faces.
- **Do** draw every divider as an explicit 1px `frame-edge` hairline.
- **Do** omit the foil plaque rather than show a zero or placeholder count.

### Don't:
- **Don't** set a number, code, or table cell in Oswald. Titles and headers only.
- **Don't** add a second accent color. Gold is the one accent; state colors (red/green/blue) exist only for semantic status (alert/success/info), never as decoration.
- **Don't** use a one-sided accent border (a bar down one side of a card) for status or type coding — use a tinted dot, icon, or full border instead (this was corrected once already — the toast component used to do this).
- **Don't** let the backlight/glow motif spread onto ordinary buttons, chips, or empty-state icons — it is reserved for lit subjects (posters, tickets) and the one seat-selection ignite interaction.
