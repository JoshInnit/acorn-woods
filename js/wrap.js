// Gift-wrapping intro: the book starts inside a present. Tap it to unwrap and reveal the cover.
// Everything is drawn in CSS/SVG (css/wrap.css); no artwork files. Needs `bookEl`, `wrapped`, `showTurns` from book.js.
(function () {
  const caption = document.getElementById('indicator');
  if (!wrapped) return;

  const bow = `
    <svg viewBox="0 0 200 150" aria-hidden="true">
      <defs>
        <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#f6df8d"/><stop offset=".45" stop-color="#d9b04a"/><stop offset="1" stop-color="#b98a2b"/>
        </linearGradient>
        <linearGradient id="goldDark" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#d9b04a"/><stop offset="1" stop-color="#9a6f1e"/>
        </linearGradient>
      </defs>
      <path d="M92 84 L58 140 L82 128 L96 146 Z" fill="url(#goldDark)"/>
      <path d="M108 84 L142 140 L118 128 L104 146 Z" fill="url(#goldDark)"/>
      <path d="M100 78 C70 20 8 6 10 44 C12 72 62 84 100 78 Z" fill="url(#gold)" stroke="#9a6f1e" stroke-width="2"/>
      <path d="M100 78 C130 20 192 6 190 44 C188 72 138 84 100 78 Z" fill="url(#gold)" stroke="#9a6f1e" stroke-width="2"/>
      <path d="M96 76 C70 40 36 26 28 42" fill="none" stroke="#fff3c0" stroke-opacity=".65" stroke-width="3" stroke-linecap="round"/>
      <path d="M104 76 C130 40 164 26 172 42" fill="none" stroke="#fff3c0" stroke-opacity=".65" stroke-width="3" stroke-linecap="round"/>
      <rect x="84" y="62" width="32" height="34" rx="11" fill="url(#gold)" stroke="#9a6f1e" stroke-width="2"/>
      <path d="M92 70 Q100 66 108 70" fill="none" stroke="#fff3c0" stroke-opacity=".8" stroke-width="3" stroke-linecap="round"/>
    </svg>`;

  const wrap = document.createElement('button');
  wrap.type = 'button';
  wrap.className = 'wrap';
  wrap.setAttribute('aria-label', 'A present. Tap to unwrap the book.');
  wrap.innerHTML = `
    <span class="paper l"></span><span class="paper r"></span>
    <span class="rib v"></span>
    <span class="bow">${bow}</span>
    <span class="tag"><span class="tag-hole"></span><span class="tag-text">Open me!</span></span>`;
  bookEl.classList.add('wrapped');
  bookEl.appendChild(wrap);
  caption.textContent = 'A present for you';

  wrap.addEventListener('click', () => {
    if (wrap.classList.contains('going')) return;
    wrap.classList.add('going');
    caption.textContent = '';
    setTimeout(() => {
      wrap.remove();
      wrapped = false;
      try { localStorage.setItem(PRESENT_KEY, '1'); } catch (e) {}
      bookEl.classList.remove('wrapped');
      caption.textContent = 'Front cover';
      showTurns(300);
    }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1900);
  });
})();
