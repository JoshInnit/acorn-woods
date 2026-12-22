// Shared by the bookshelf and the reader: the book registry, cover markup and script loading.
window.BOOKS = {};
function registerBook(slug, book) { book.slug = slug; BOOKS[slug] = book; }
const acorn = `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 14c0-4 4-6 9-6s9 2 9 6z"/><path d="M16 8V5M9 14c1 7 5 11 7 12 2-1 6-5 7-12M13 17c1 3 2 5 3 6"/><path d="M5 22c3 0 5-2 6-4M27 22c-3 0-5-2-6-4"/></svg>`;

// Cover face (title scroll, art, title, credits). Used for the real cover in the reader and the tiles on the shelf.
function coverHTML(book, base) {
  const c = book.cover, arc = 'scrollArc-' + book.slug;
  return `
  <span class="scroll"><img src="images/scroll.png" alt="">
    <svg class="scroll-svg" viewBox="0 0 2172 724" role="img" aria-label="${c.series}">
      <path id="${arc}" d="M400 356 Q1086 236 1772 356" fill="none"/>
      <text><textPath href="#${arc}" startOffset="50%" text-anchor="middle">${c.series}</textPath></text>
    </svg></span>
  <img class="cover-art" src="${base}pages/front-cover/cover.png" alt="${c.alt || ''}">
  <span class="cover-title"${c.title.length > 16 ? ' style="font-size:4.2cqw"' : ''}>${c.title}</span>
  <span class="credits"><span>${c.credits[0]}</span>${acorn}<span>${c.credits[1]}</span></span>`;
}

// Load scripts in order; calls done() when every one has loaded (or failed, so a missing book can't hang the page).
function loadScripts(urls, done) {
  const next = () => {
    if (!urls.length) return done();
    const s = document.createElement('script'); s.src = urls.shift();
    s.onload = s.onerror = next; document.head.appendChild(s);
  };
  next();
}
