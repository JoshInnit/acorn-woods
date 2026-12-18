# Back cover
- The reverse of the last leaf (`js/book.js` builds it from `backCover` in `js/spreads.js`): series title in plum IM Fell English, acorn sprig, blurb, "More titles" shelf of ten mini covers, group shot, barcode.
- Turning the last page shuts the book on this cover (book slides to centre it, like the front cover in reverse).
- Assets: `acorn-logo.png`, `group-shot.png`, `minis/*.png` (swap a title by changing the filename in `backCover.minis`), `barcode.png`.
- Blurb: `backCover.blurb` (array of lines). Publishing small print: `backCover.publisher` (`left` lines bottom-left, `price` above and `warning` below the barcode).
