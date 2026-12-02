# Creativity House — Design system (event pages)

Direction: professional and trustworthy, built from the Creativity House logo's two plums.
Not based on UXKIN references (not connected); based on the brand logo.

## Color
| Token | Value | Role |
|---|---|---|
| --plum | #603153 | Primary: buttons, links, logo colour |
| --plum-hover | #4C2642 | Primary hover/pressed |
| --plum-deep | #32172A | Dark sections (hero, countdown), logo shadow tone |
| --ink | #1F1420 | Body text and headings on light |
| --muted | #5E5360 | Secondary text (7.4:1 on white) |
| --line | #E7DDE5 | Borders, dividers |
| --surface | #F7F2F6 | Alternate section background |
| --bg | #FFFFFF | Page background |
| --on-dark | #FFFFFF / #D9C9D5 | Text / secondary text on --plum-deep |
| --accent | #E3C27A | Small labels and numerals on dark only |

Light only (no dark mode); dark is used as a section colour.

## Typography
- Headings: Outfit 600/700 (geometric, echoes the logo wordmark)
- Body: Inter 400/500/600
- Scale (px / line-height): 14/20 · 16/26 · 18/28 · 22/30 · 28/36 · 40/46 · 56/60 (hero, clamps down on mobile)
- Labels: 13px, 600, 0.12em tracking, uppercase

## Spacing
8-based: 4, 8, 12, 16, 24, 32, 48, 64, 96. Sections 96px (64px mobile). Content max 1120px; text max 64ch.

## Shape and depth
Radius 8 (inputs, small), 14 (cards, video), 999 (pills). One shadow: 0 12px 32px rgba(50,23,42,.12) for the video frame.

## Components
- Primary button: --plum bg, white text, 48px tall, radius 8; hover --plum-hover; focus 3px outline --accent (dark) / --plum (light) offset 2px.
- Secondary button: transparent, 1.5px border currentColor.
- Countdown tile: rgba(255,255,255,.06) bg, 1px rgba(255,255,255,.14) border, numeral Outfit 600 in white, label in --on-dark secondary.
- Cards: white, 1px --line, radius 14, 24–32px padding.

## Imagery and icons
Logo: lockup (mark + wordmark side by side) in header; light variant on dark. Inline SVG line icons, 1.75px stroke. No stock photos.
