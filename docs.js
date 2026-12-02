// Documentation pages: mark the section being read in the contents, and open the contents
// as a drawer on small screens.
(() => {
  'use strict';

  const links = [...document.querySelectorAll('.toc a')];
  const byId = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
  const heads = [...document.querySelectorAll('.doc h2[id], .doc h3[id]')];

  // the current section is the last heading that has passed the top quarter of the screen
  const mark = () => {
    const line = innerHeight * .25;
    let current = heads[0];
    for (const h of heads) {
      if (h.getBoundingClientRect().top <= line) current = h; else break;
    }
    links.forEach((a) => a.classList.toggle('is-current', a === byId.get(current.id)));
    const a = byId.get(current.id);
    if (a) {
      const toc = a.closest('.toc');
      const r = a.getBoundingClientRect(), t = toc.getBoundingClientRect();
      if (r.top < t.top + 40 || r.bottom > t.bottom - 40) toc.scrollTop += r.top - t.top - t.height / 3;
    }
  };
  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; mark(); });
  }, { passive: true });
  mark();

  const toc = document.querySelector('.toc');
  const button = document.querySelector('.top__menu');
  const setOpen = (open) => {
    toc.classList.toggle('is-open', open);
    button.setAttribute('aria-expanded', String(open));
  };
  button.addEventListener('click', () => setOpen(!toc.classList.contains('is-open')));
  links.forEach((a) => a.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
  document.addEventListener('click', (e) => {
    if (toc.classList.contains('is-open') && !toc.contains(e.target) && e.target !== button) setOpen(false);
  });
})();
