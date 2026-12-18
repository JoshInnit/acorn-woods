// Bookshelf: lists every book in books/index.js (regenerate with tools/build_index.py), each as a cover tile linking to the reader.
// Old links such as /#s3 or /#back opened Hedgehog's Hatchet directly; send them to the reader.
if (/^#(open|back|s\d)/.test(location.hash)) location.replace('read.html?book=hedgehogs-hatchet' + location.hash);

loadScripts((window.BOOK_SLUGS || []).map((s) => `books/${s}/book.js`), () => {
  const list = document.getElementById('books');
  Object.values(BOOKS).sort((a, b) => (a.order || 0) - (b.order || 0)).forEach((b) => {
    const li = document.createElement('li');
    li.innerHTML = `<a class="tile" href="read.html?book=${b.slug}" aria-label="Read ${b.cover.title}">
      <span class="cover-face"><span class="cover-inner">${coverHTML(b, `books/${b.slug}/`)}</span></span>
      <span class="tile-title">${b.cover.title}</span>${b.status ? `<span class="tile-status">${b.status}</span>` : ''}</a>`;
    list.appendChild(li);
  });
});
