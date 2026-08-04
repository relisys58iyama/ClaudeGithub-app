# Design System

Reference: `design.html` — full visual specimen. Style: editorial brutalist, social-first.

## Colors
| Token | Hex | Use |
|---|---|---|
| `--ink` | #0D0D0D | Primary background |
| `--paper` | #FFFFFF | Text on dark, alt bg |
| `--acid` | #CCFF00 | Primary accent — headlines, highlights, CTAs |
| `--hot` | #FF1F6E | Secondary accent — live states, inline emphasis |
| `--smoke` | #F2F2F2 | Surface — service card bg |
| `--ash` | #999999 | Muted — metadata, secondary text |

Acid is the accent to reach for first. Hot is reserved for live/urgent states only — don't mix them in the same emphasis moment.

## Typography
- **Display** — Barlow Condensed, weight 900 (800/700/600 for smaller headline tiers). Uppercase. Letter-spacing -0.02em to -0.03em. Line-height 0.88–0.95. Used for all headlines.
- **Mono** — Space Mono. Used for labels (lowercase), bracket metadata (uppercase), buttons (uppercase), notation.
- **Body** — DM Sans, weight 400. Sentence case. Line-height 1.5–1.6. Used for body copy only.

Type scale (fluid, clamp-based):
- `--t-hero`: 64–120px
- `--t-xl`: 44–72px
- `--t-lg`: 28–48px
- `--t-md`: 18–24px
- `--t-sm`: 13–16px (body default)
- `--t-xs`: 10–12px

## Notation system
- `//` — category label prefix. Always lowercase. e.g. `//creative agency`
- `[ ]` — metadata bracket. Always uppercase. Paired with a `//` label on the same line. e.g. `[OUR SERVICES]`
- `_` — underscore suffix on brand name, display scale only. e.g. `NOVA STUDIO_`
- `→` — internal CTA arrow
- `↗` — external URL arrow
- `✦` — decorative sparkle, used sparingly, hero/announcement pieces only
- `+` — bullet list marker, acid-colored, replaces dots/dashes

## Spacing
`--s-1` 4px · `--s-2` 8px · `--s-3` 16px · `--s-4` 24px · `--s-5` 40px · `--s-6` 64px · `--s-7` 96px

## Components
- **Cards** — square (1:1 aspect ratio), sharp corners (0 radius), 40px padding. Four background variants: ink, acid, paper, smoke. Staggered fade-up entrance animation.
- **Buttons** — Space Mono, uppercase, letter-spaced, sharp corners, border-only by default, fills acid on hover.
- **Highlight block** (`.hl`) — acid background, ink text, inline. Hot variant (`.hl--hot`) for live/urgent emphasis only.
- **Ticker strip** — horizontal scrolling announcement bar, acid bg or ink bg with acid border.
- **Live dot** — 6px hot circle, pulse animation, signals a real-time/live state.

## Rules
- Sharp corners everywhere. No border-radius except circular avatars, dots, and round buttons.
- Headlines and CTAs: uppercase. `//` labels: lowercase. `[bracket]` metadata: uppercase.
- Borders: 1px, near-black (#1f1f1f) on dark backgrounds.
- Don't overload a single card with both acid and hot as competing accents.
