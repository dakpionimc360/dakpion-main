/* Work page showcase: instant section switching, video preview on hover, full-screen viewer. */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const cards = $$('.wk'), tabs = $$('.wk-tabs a, .wk-sub a'), navs = $$('.wk-tabs, .wk-sub');
  const more = $('.wk-more'), empty = $('.wk-empty'), view = $('.wk-view');
  const STEP = 18;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hover = matchMedia('(hover: hover)').matches;
  let key = ($('.wk-sub a.on') || $('.wk-tabs a.on'))?.dataset.key || '';
  let limit = STEP;

  const matching = () => cards.filter(c => !key || c.dataset.sec.split(' ').includes(key));

  /* cards rise in as they enter the screen, one after another */
  let queue = 0;
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    en.target.style.transitionDelay = (queue++ % 6) * 60 + 'ms';
    en.target.classList.add('in');
    io.unobserve(en.target);
    setTimeout(() => { en.target.style.transitionDelay = ''; queue = 0; }, 800);
  }), { rootMargin: '0px 0px -40px' });

  function render() {
    const list = matching();
    $('.wk-grid').classList.toggle('is-soft', key === 'software');
    cards.forEach(c => { c.hidden = true; c.classList.remove('in', 'is-later'); io.unobserve(c); });
    list.forEach((c, i) => { c.hidden = false; c.classList.toggle('is-later', i >= limit); });
    void document.body.offsetHeight; // restart the entrance
    list.slice(0, limit).forEach(c => io.observe(c));
    more.hidden = list.length <= limit;
    empty.hidden = list.length > 0;
    window.ScrollTrigger?.refresh();
  }

  more.firstElementChild.addEventListener('click', () => {
    const next = matching().slice(limit, limit + STEP);
    limit += STEP;
    next.forEach(c => { c.classList.remove('is-later'); io.observe(c); });
    more.hidden = matching().length <= limit;
    window.ScrollTrigger?.refresh();
  });

  /* a dark pill slides to the chosen tab */
  function pills() {
    navs.forEach(nav => {
      const on = $('a.on', nav);
      let pill = $('.wk-pill', nav);
      if (!pill) { pill = document.createElement('span'); pill.className = 'wk-pill'; nav.prepend(pill); }
      nav.classList.toggle('has-pill', !!on);
      pill.hidden = !on;
      if (!on || nav.hidden) return;
      pill.style.width = on.offsetWidth + 'px';
      pill.style.height = on.offsetHeight + 'px';
      pill.style.transform = `translateX(${on.offsetLeft}px)`;
      nav.scrollTo({ left: on.offsetLeft - (nav.clientWidth - on.offsetWidth) / 2, behavior: still ? 'auto' : 'smooth' });
    });
  }

  function select(k, push) {
    const tab = tabs.find(t => t.dataset.key === k && !(k === '' && t.closest('.wk-sub')));
    if (!tab) return;
    key = k; limit = STEP;
    const parent = tab.dataset.parent || k;
    $$('.wk-sub').forEach(n => { n.hidden = n.dataset.for !== parent; });
    tabs.forEach(t => {
      const on = t.closest('.wk-tabs') ? t.dataset.key === parent : t.dataset.key === k;
      t.classList.toggle('on', on);
      on ? t.setAttribute('aria-current', 'page') : t.removeAttribute('aria-current');
    });
    document.title = tab.dataset.title;
    const h1 = $('.page-hero h1'), crumb = $('.page-hero .crumbs span:last-child');
    if (h1) h1.innerHTML = tab.dataset.h1;
    if (crumb) crumb.textContent = tab.dataset.crumb;
    if (push) history.pushState({ k }, '', tab.href);
    pills();
    render();
  }

  tabs.forEach(t => t.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    if (t.dataset.key === key) return;
    select(t.dataset.key, true);
    // if the reader is far down the wall, bring the new set to the top
    const grid = $('.wk-grid'), top = grid.getBoundingClientRect().top;
    if (top < 0) window.scrollTo({ top: scrollY + top - 190, behavior: still ? 'auto' : 'smooth' });
  }));
  history.replaceState({ k: key }, '');
  window.addEventListener('popstate', e => { if (e.state && 'k' in e.state) select(e.state.k, false); });
  window.addEventListener('resize', pills);
  document.fonts?.ready.then(pills);

  /* muted preview while the pointer is on a video */
  if (hover && !still) cards.filter(c => c.dataset.kind === 'video').forEach(c => {
    let v;
    c.addEventListener('pointerenter', () => {
      v = document.createElement('video');
      Object.assign(v, { src: c.href, muted: true, loop: true, playsInline: true });
      v.addEventListener('playing', () => v.classList.add('on'));
      $('.wk-media', c).append(v);
      v.play().catch(() => {});
    });
    c.addEventListener('pointerleave', () => { v?.remove(); v = null; });
  });

  /* full-screen viewer */
  const stage = $('.wk-stage', view), cap = $('figcaption', view);
  let list = [], at = 0;

  function show(i) {
    at = (i + list.length) % list.length;
    const c = list[at], kind = c.dataset.kind;
    const el = document.createElement(kind === 'video' ? 'video' : 'img');
    if (kind === 'video') Object.assign(el, { src: c.href, poster: c.dataset.poster, controls: true, autoplay: true, loop: true, playsInline: true });
    else Object.assign(el, { src: c.dataset.poster, alt: c.dataset.title });
    stage.replaceChildren(el);
    stage.style.animation = 'none'; void stage.offsetWidth; stage.style.animation = '';
    $('b', cap).textContent = c.dataset.title;
    $('span', cap).textContent = [c.dataset.label, c.dataset.note].filter(Boolean).join('. ');
    $('em', cap).textContent = `${at + 1} of ${list.length}`;
    const visit = $('.wk-visit', cap);
    visit.hidden = kind !== 'site';
    visit.href = c.href;
    $('.wk-ask', cap).hidden = kind === 'site';
  }

  cards.forEach(c => c.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || !view.showModal) return;
    // a card with neither picture nor video keeps behaving as a plain link
    if (!c.dataset.poster && c.dataset.kind !== 'video') return;
    e.preventDefault();
    list = matching().filter(x => x.dataset.poster || x.dataset.kind === 'video');
    view.showModal();
    show(list.indexOf(c));
  }));
  $('.wk-x', view).addEventListener('click', () => view.close());
  $('.wk-prev', view).addEventListener('click', () => show(at - 1));
  $('.wk-next', view).addEventListener('click', () => show(at + 1));
  view.addEventListener('close', () => stage.replaceChildren());
  view.addEventListener('keydown', e => {
    if (e.target.tagName === 'VIDEO') return;
    if (e.key === 'ArrowLeft') show(at - 1);
    if (e.key === 'ArrowRight') show(at + 1);
  });
  let x0 = null;
  stage.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener('touchend', e => {
    if (x0 === null) return;
    const d = e.changedTouches[0].clientX - x0;
    x0 = null;
    if (Math.abs(d) > 60) show(at + (d < 0 ? 1 : -1));
  }, { passive: true });

  pills();
  render();
})();
