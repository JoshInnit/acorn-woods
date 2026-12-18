# Tales from Acorn Blood

A static bookshelf of lift-the-flap picture books for the browser. No build step, no dependencies: serve the folder (or open `index.html`).

```
index.html            bookshelf: a cover tile per book
read.html             the reader, opened as read.html?book=<slug>
css/book.css          book frame, page-turn leaves, cover, text, rotate-your-phone prompt
css/flaps.css         illustration area, flap mechanics, highlighted outline
css/shelf.css         bookshelf page
js/common.js          book registry, shared cover markup, script loader
js/shelf.js           builds the shelf from books/index.js
js/book.js            reader behaviour: leaves, page turns, flaps, keyboard/swipe
images/               shared art: title scroll, acorn logo
books/index.js        slugs shown on the shelf (generated: tools/build_index.py)
books/<slug>/book.js  the book's content: verses, alt text, flap geometry, cover, back cover
books/<slug>/pages/   page-N/ (left.png, right-base.png, flap-front.png, flap-reverse.png, placement.json, outline.path), front-cover/, back-cover/
tools/trace_flap.py   traces a flap PNG's outline for the dashed highlight (stdlib only)
tools/import_spread.py  imports a spread drop into a book and prints its flap entry
tools/build_index.py  regenerates books/index.js from the folders that exist
```

**Adding a book:** create `books/<slug>/` with a `book.js` that calls `registerBook('<slug>', { order, spreads, cover, backCover })` (copy an existing one), add `pages/front-cover/cover.png`, import each spread, then run `python3 tools/build_index.py`. The shelf is whatever is listed in `books/index.js`, so a book that isn't on `main` isn't on the live shelf.

**Adding a spread:** `python3 tools/import_spread.py <spread-dir> <slug> <N> [--right-base replacement.png]`, then paste the printed `flap` object into a new entry in `books/<slug>/book.js`. Re-run it when the art is refreshed.

Test shortcuts (on `read.html?book=<slug>`): `#open`, `#s3` (jump to a spread), `#s3flap` (jump and open its flap), `#back` (back cover).
Fonts (EB Garamond, IM Fell English / SC) load from Google Fonts.
