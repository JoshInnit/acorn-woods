// Measure the real visible height (iOS Safari's vh/dvh can overshoot in landscape).
function setVh(){ const h=(window.visualViewport?window.visualViewport.height:window.innerHeight); document.documentElement.style.setProperty('--vh',(h/100)+'px'); }
setVh(); window.addEventListener('resize',setVh); window.addEventListener('orientationchange',()=>setTimeout(setVh,250));
if(window.visualViewport) window.visualViewport.addEventListener('resize',setVh);
// Reader behaviour: leaves, page turns, flaps. The book comes from books/<slug>/book.js (?book=<slug>); see js/common.js.
const slug = new URLSearchParams(location.search).get('book');
const BOOK = BOOKS[slug];
if (!BOOK) { document.querySelector('.stage').innerHTML = '<p class="nav">That book isn\'t on the shelf. <a href="index.html">Back to the bookshelf</a></p>'; throw new Error('Unknown book: ' + slug); }
const base = `books/${slug}/`;
const { spreads, cover, backCover } = BOOK;
document.title = cover.title;
const n = spreads.length;
const bookEl = document.getElementById('book');
const pagesEl = document.getElementById('pages');
const prevBtn = document.getElementById('prev'), nextBtn = document.getElementById('next');
const pct = (o) => Object.entries(o).map(([k, v]) => `${k}:${v}%`).join(';');

// Live text laid over the art (e.g. a sign), positioned in % of the art area: { text: [lines], x, y, w, h, rot }
const labelsHTML = (list) => (list || []).map((l) => `<span class="label ${l.cls || ''}" style="${l.size ? `font-size:${l.size}cqw;` : ''}left:${l.x}%;top:${l.y}%;width:${l.w}%;height:${l.h}%;transform:rotate(${l.rot || 0}deg)" aria-hidden="true">${l.text.map((t) => `<span>${t}</span>`).join('')}</span>`).join('');
const leftInner = (s) => `
  <p class="verse">${s.left.top}</p>
  <div class="art"><img src="${base}${s.dir}/left.png" alt="${s.alt.left}">${labelsHTML(s.labels && s.labels.left)}</div>
  <p class="verse">${s.left.bottom}</p>`;
const rightInner = (s) => { const f = s.flap; return `
  <p class="verse">${s.right.top}</p>
  <div class="art"${s.rightFit ? ` style="transform:scale(${s.rightFit.scale});transform-origin:${s.rightFit.origin}"` : ''}>
    <img src="${base}${s.dir}/right-base.png" alt="${s.alt.right}">${labelsHTML(s.labels && s.labels.right)}
    <div class="flap-zone zone-${f.hinge}" style="${pct({ left: f.left, top: f.top, width: f.width, height: f.height })}">
      <button class="flap hinge-${f.hinge}" type="button" aria-expanded="false" aria-label="${s.alt.flap}">
        <span class="face front"><img src="${base}${s.dir}/flap-front.png" alt="" style="${pct(f.front)}${f.mirror ? ';transform:scaleX(-1)' : ''}"><svg class="hint" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="edge" d="${f.outline}"/><path d="${f.outline}"/></svg></span>
        <span class="face reverse"><img src="${base}${s.dir}/flap-reverse.png" alt="" style="${pct(f.reverse)}${f.mirror ? ';transform:scaleX(-1)' : ''}"></span>
      </button>
    </div>
  </div>
  <p class="verse">${s.right.bottom}</p>`; };

// Build the leaves once. Faces are filled lazily (only pages near the reader) to keep image loading light.
const leaves = [];
for (let i = 0; i <= n; i++) {
  const el = document.createElement('div');
  el.className = 'leaf'; el.dataset.i = i;
  el.innerHTML = '<span class="side front"></span><span class="side back"></span>';
  pagesEl.insertBefore(el, prevBtn);
  leaves.push({ el, front: el.children[0], back: el.children[1], filled: false });
}
const cover0 = leaves[0];
cover0.front.classList.add('outside');
cover0.front.innerHTML = coverHTML(BOOK, base);

function ensure(i) {
  const L = leaves[i]; if (!L || L.filled) return; L.filled = true;
  if (i >= 1) {
    L.front.innerHTML = `<article class="page right">${rightInner(spreads[i - 1])}</article>`;
    const flap = L.front.querySelector('.flap');
    flap.addEventListener('click', () => { const open = flap.classList.toggle('open'); flap.setAttribute('aria-expanded', String(open)); });
  }
  if (i < n) { L.back.innerHTML = `<article class="page left">${leftInner(spreads[i])}</article>`; return; }
  L.back.classList.add('cover-back');                    // the last leaf's reverse is the back cover
  if (!backCover) {                                        // not written yet: a placeholder board
    L.back.innerHTML = `<span class="bc-head"><span class="bc-series">${cover.series}</span><img class="bc-acorn" src="images/acorn-logo.png" alt=""></span><span class="bc-tbc">To be continued&hellip;</span>`;
    return;
  }
  L.back.innerHTML = `
    <span class="bc-head"><span class="bc-series">${backCover.series}</span><img class="bc-acorn" src="images/acorn-logo.png" alt=""></span>
    <span class="bc-blurb">${backCover.blurb.map((l) => l ? `<span>${l}</span>` : '<span class="gap"></span>').join('')}</span>
    <span class="bc-more">${backCover.moreTitles}</span>
    <span class="bc-shelf">${backCover.minis.map((m) => `<img src="images/back-cover/minis/${m}.png" alt="${m.replace(/-/g, ' ')}">`).join('')}</span>
    <span class="bc-base">
      <span class="bc-pub">${backCover.publisher.left.map((l, i) => `<span class="${i ? '' : 'pub-name'}">${l}</span>`).join('')}</span>
      <img class="bc-group" src="images/back-cover/group-shot.png" alt="Frog, Cat, Fox, Mole, Rabbit, Bear, Hedgehog, Badger, Mouse, Pig, Squirrel and Hare gathered together in Acorn Wood.">
      <span class="bc-code"><span class="bc-price">${backCover.publisher.price}</span><img class="bc-barcode" src="images/back-cover/barcode.png" alt="Barcode"><span class="bc-warning">${backCover.publisher.warning}</span></span>
    </span>
  </span>`;
}
const zFor = (i) => (i <= current ? i + 1 : 100 - i);     // turned leaves stack up on the left, unturned down on the right

// current = -1: shut on the front cover; current = k: spread k+1 is open (leaves 0..k are turned)
let current = location.hash === '#back' ? n : location.hash === '#open' ? 0 : /^#s(\d+)/.test(location.hash) ? +location.hash.match(/^#s(\d+)/)[1] - 1 : -1;
let locked = false;
let readyTimer;
function showTurns(delay) {                          // corner tabs appear only once the page has settled, and vanish on use
  clearTimeout(readyTimer);
  [prevBtn, nextBtn].forEach((b) => b.classList.remove('ready'));
  readyTimer = setTimeout(() => [prevBtn, nextBtn].forEach((b) => b.classList.add('ready')), delay);
}
function ui() {
  bookEl.classList.toggle('closed', current < 0);
  prevBtn.hidden = current < 0;
  nextBtn.hidden = current >= n;
  bookEl.classList.toggle('at-back', current >= n);
  const c = leaves[0].el;
  if (current < 0) { c.setAttribute('role', 'button'); c.tabIndex = 0; c.setAttribute('aria-label', 'Open the book'); }
  else { c.removeAttribute('role'); c.removeAttribute('tabindex'); c.removeAttribute('aria-label'); }
  document.getElementById('indicator').textContent = current < 0 ? 'Front cover' : current >= n ? 'Back cover' : `Spread ${current + 1} of ${n}`;
  for (let i = Math.max(0, current - 1); i <= Math.min(n, current + 3); i++) ensure(i);
}
function snap() {                                   // place every leaf instantly (first paint, deep links)
  bookEl.classList.add('no-anim');
  leaves.forEach((L, i) => { L.el.classList.toggle('turned', i <= current); L.el.style.zIndex = zFor(i); });
  ui();
  void bookEl.offsetWidth;
  requestAnimationFrame(() => requestAnimationFrame(() => bookEl.classList.remove('no-anim')));
}
function turn(dir) {
  if (locked) return;
  if (dir > 0 && current < n) {
    const i = current + 1, L = leaves[i];
    ensure(i);
    const flap = L.front.querySelector('.flap');
    if (flap) { flap.classList.remove('open'); flap.setAttribute('aria-expanded', 'false'); }   // don't carry an open flap across
    L.el.style.zIndex = 200; L.el.classList.add('turned'); current = i;
    setTimeout(() => { L.el.style.zIndex = zFor(i); }, 1200);
  } else if (dir < 0 && current >= 0) {
    const i = current, L = leaves[i];
    L.el.style.zIndex = 200; L.el.classList.remove('turned'); current = i - 1;
    setTimeout(() => { L.el.style.zIndex = zFor(i); }, 1200);
  } else return;
  locked = true; setTimeout(() => { locked = false; }, 700);
  ui();
  showTurns(1500);
}
nextBtn.onclick = () => turn(1);
prevBtn.onclick = () => turn(-1);
cover0.el.addEventListener('click', () => { if (current < 0) turn(1); });
cover0.el.addEventListener('keydown', (e) => { if (current < 0 && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); turn(1); } });
document.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') turn(1); if (e.key === 'ArrowLeft') turn(-1); });
let sx = null;                                       // swipe to turn
pagesEl.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
pagesEl.addEventListener('touchend', (e) => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 60) turn(dx < 0 ? 1 : -1); });

snap();
showTurns(500);
if (/flap$/.test(location.hash) && current >= 0 && current < n) leaves[current + 1].front.querySelector('.flap').click();
