# Viewer requirements

## Layout
- Book is shown as an open two-page spread (square left page + square right page, 2:1).
- Covers must look like a real book (board edges, cover colour, page block), not a flat grey backdrop. Reference photo of the original book to be supplied by the author; match how it looks fully open.

## Interaction affordance
- The tappable area (flap) gets a dashed outline overlay and an opacity change to signal it can be interacted with. Prototype styling lives in `tmp/` (author's version).
- Respect `prefers-reduced-motion`; flap is a real `<button>` with `aria-expanded` and focus ring.

## Mobile
- Portrait phones show a "turn your phone around" prompt (rotate glyph + text) and hide the book. Landscape reveals the book.
- Implement with `@media (orientation: portrait) and (max-width: ...)`, no JS required.

## Flap geometry (from spread 1 proof, `tmp/placement.json`)
- Base canvas 1536x1024 (3:2 art area). Flap zone sits at left 33.0%, top 63.9%, width 32.0%, height 17.6% of the art.
- Front/reverse PNGs are oversized with transparent margins; each is scaled independently so its visible bounds fill the flap zone. Rotate about the hinge edge; base stays fixed.

## Real-book reference (Postman Bear board book; photos in tmp/, not tracked)
- Board book: thick pale butter-cream cover boards with a lip beyond the pages; outer corners rounded, spine corners square.
- Open spread: two off-white page boards with a hinge groove between them; light shading toward the spine.
- Page layout is landscape in the original; ours is two squares. Verse is dark serif, centred, set above the art on one page and below on the other; art floats on white (soft ground wash, no border).
- Cover: gold-foil ribbon banner with series title, teal subtitle line ("A lift-the-flap book"), large title in a decorative serif, credits in small caps with a small acorn ornament between author names, optional round "Number One" sticker.
- Our cover: use `pages/front-cover/cover.png` on the butter-cream board, plum `#80516F` IM Fell English title, EB Garamond subtitle, IM Fell English SC credits. The foil banner and acorn ornament are decorative elements still to be sourced or drawn (CSS/SVG, no raster text).

## Flap affordance outline
`tools/trace_flap.py <flap-front.png> <img left% top% width% height%>` traces the opaque outer edge of a flap PNG (stdlib only) and prints a smooth SVG path in flap-zone coordinates. Paste it into the spread's `outline` field. Spread 1's is saved at `pages/page-1/outline.path`.
