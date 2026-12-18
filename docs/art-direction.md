# Hedgehog's Hatchet: art direction (approved)

Art is supplied by the author; this repo only assembles it. Reference files (not in repo yet):
master character ref `Hedgehog and Dog's Biscuit Trouble.png`, approved cover `Watercolor woodland friends with garden tools.png`,
three book photographs (continuity cues + Easter eggs only).

## Style
- Hand-painted watercolour, fine irregular pen line, pencil/fur detail. No flat digital fills.
- Sparse isolated vignettes, generous negative space, enough props to place the scene. No wallpaper, borders, sepia paper, clutter.
- Round white eyes, off-centre pupils; understated comedy. Hedgehog's side-eye is essential.
- The joke is entirely implied. Never depict attack, injury, body or graphic imagery.

## Characters
- **Hedgehog**: russet spikes, cream-tan pointed muzzle, black button nose, moss-green two-button waistcoat, navy knee-length trousers, brown lace-up boots.
- **Dog**: lanky sandy-ochre terrier, floppy brown ears, red collar with round brass tag, red-and-cream striped jumper, blue trousers, mustard-yellow lace-up shoes.
- **Badger, Cat (female), Frog**: original designs, fixed on first appearance.
  - Spread 4: Badger. Spread 7: Cat. Spread 8: Frog (yellow shirt, orange shorts); Cat has yellow summer garment and sunhat; Badger has teal shirt, bright trousers, beach umbrella.
- Recurring props: blue Danish butter biscuit tin (spreads 1 and 7, identical design); Dog's red collar + brass tag (spreads 1, 3, 4).

## Asset delivery rules (what the code can rely on)
- Every final asset is a **transparent PNG with a genuine alpha channel**. No baked white/cream rectangles. Page itself is white.
- Cover: the mauve oval is part of the artwork; only the surrounding area is transparent.
- **No text in any artwork.** All text is typeset in HTML/CSS.
- Pages are square; spreads are 2:1 (left page + right page).
- Per flap spread, four deliverables:
  1. `base`: static fixed vignette with the reveal fully visible in place. Nothing touching or obscuring the flap.
  2. `front`: closed/covering flap; must fully conceal the reveal.
  3. `reverse`: underside of the same flap, identical dimensions, outline and hinge side (mirroring is done in animation).
  4. Placement notes: hinge edge, position, overlap, clearance for the opened flap.
- Nothing else changes when a flap opens (characters, expressions, scenery, perspective). Simple hinge per flap.
- Verify alpha and both assembled states before approving.

## Typography
| Use | Font | Notes |
|---|---|---|
| Interior text | EB Garamond | Medium 500 or SemiBold 600 |
| Cover title | IM Fell English | colour `#80516F` (dark plum) |
| Subtitle / series heading (optional) | EB Garamond Medium | |
| Credits | IM Fell English SC | |

Fonts load from Google Fonts via `<link>` in `index.html` (nothing stored locally). Text must be positioned manually, so leave alignment as CSS variables per spread.
