# Hedgehog's Hatchet

A static lift-the-flap picture book for the browser. No build step, no dependencies: open `index.html` (or serve the folder).

```
index.html        page shell
css/book.css      book frame, page-turn leaves, cover, text, rotate-your-phone prompt
css/flaps.css     illustration area, flap mechanics, highlighted outline
css/wrap.css      Christmas gift-wrap intro (CSS/SVG only)
js/spreads.js     the content: verses, alt text, flap geometry per spread
js/book.js        behaviour: leaves, page turns, flaps, keyboard/swipe
js/wrap.js        unwrap interaction (branch: christmas-wrapping)
pages/page-N/     one spread: left.png, right-base.png, flap-front.png, flap-reverse.png,
                  placement.json (from the artwork), outline.path (traced), spec.md (brief)
pages/front-cover, back-cover
tools/trace_flap.py   traces a flap PNG's outline for the dashed highlight (stdlib only)
docs/             art direction, script, viewer requirements
```

Adding a spread: drop its four PNGs and `placement.json` in `pages/page-N/`, run `tools/trace_flap.py` for the outline, add an entry to `js/spreads.js`.

Test shortcuts: `#open`, `#s3` (jump to a spread), `#s3flap` (jump and open its flap), `#wrapped` / `#unwrapped` (force or skip the gift-wrap intro), `#reset` (forget that the present was opened), `#back` (jump to the back cover). Once opened, the book remembers it (localStorage) and skips the wrapping on later visits.
Fonts (EB Garamond, IM Fell English / SC) load from Google Fonts.
