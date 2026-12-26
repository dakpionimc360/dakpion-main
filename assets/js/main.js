/* DAKPION IMC — 360° Marketing Solutions · v4
   Motion engine: GSAP + ScrollTrigger + SplitText, with native scrolling (self-hosted in /assets/js/vendor)
   Everything degrades gracefully: without GSAP or with reduced motion, content is simply shown. */
(function () {
  "use strict";

  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  const animate = hasGsap && !reduced;
  let lenis = null;

  /* ── Always-on UI ─────────────────────────────── */
  function setActiveNav() {
    const page = document.body.dataset.page;
    $$('[data-nav="' + page + '"]').forEach(a => a.closest('li')?.classList.add('active'));
    const y = $('#year'); if (y) y.textContent = new Date().getFullYear();
  }

  function initHeader() {
    const header = $('.site-header');
    if (!header) return;
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      header.classList.toggle('is-scrolled', y > 20);
      const hide = y > 240 && y > lastY && !root.classList.contains('menu-open');
      header.classList.toggle('is-hidden', hide);
      lastY = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    const btn = $('.menu-btn');
    const setMenu = open => {
      root.classList.toggle('menu-open', open);
      btn?.setAttribute('aria-expanded', String(open));
      btn?.querySelector('span') && (btn.querySelector('span').textContent = open ? 'Close' : 'Menu');
      if (lenis) open ? lenis.stop() : lenis.start();
      else document.body.style.overflow = open ? 'hidden' : '';
    };
    btn?.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', () => { if (window.innerWidth > 980) setMenu(false); });
    $$('.menu a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  }

  /* Header dropdowns: one box that changes size as the pointer moves between Services, Industries and Work */
  function initMega() {
    const header = $('.site-header'), mega = $('.mega'), box = $('.mega-box');
    if (!header || !mega) return;
    const triggers = $$('.nav a.has-mega'), panels = $$('.mega-panel', mega);
    let timer, current = '';
    const set = key => {
      current = key;
      header.classList.toggle('mega-open', !!key);
      triggers.forEach(t => t.setAttribute('aria-expanded', String(t.dataset.nav === key)));
      panels.forEach(p => p.classList.toggle('on', p.dataset.for === key));
      const on = panels.find(p => p.dataset.for === key);
      if (on) box.style.height = on.offsetHeight + 'px';
    };
    const later = (key, ms) => { clearTimeout(timer); timer = setTimeout(() => set(key), ms); };
    $$('.nav a').forEach(a => {
      const key = a.classList.contains('has-mega') ? a.dataset.nav : '';
      a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') later(key, current ? 40 : 90); });
      a.addEventListener('focus', () => later(key, 0));
      // on a touch screen the first tap opens the list, the second follows the link
      a.addEventListener('click', e => { if (key && current !== key && matchMedia('(hover: none)').matches) { e.preventDefault(); set(key); } });
    });
    $('.nav').addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') later('', 220); });
    box.addEventListener('pointerenter', () => clearTimeout(timer));
    box.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') later('', 220); });
    header.addEventListener('focusout', e => { if (!header.contains(e.relatedTarget)) later('', 0); });
    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape' || !current) return;
      const t = triggers.find(x => x.dataset.nav === current);
      t?.focus(); later('', 0);
    });
    document.addEventListener('pointerdown', e => { if (current && !header.contains(e.target)) set(''); });
    window.addEventListener('scroll', () => { if (current && header.classList.contains('is-hidden')) set(''); }, { passive: true });
    $$('a', mega).forEach(a => {
      a.addEventListener('click', () => set(''));
      if (!a.dataset.img) return;
      const img = $('.mega-shot img', a.closest('.mega-panel'));
      ['pointerenter', 'focus'].forEach(t => a.addEventListener(t, () => {
        if (!img || img.getAttribute('src') === a.dataset.img) return;
        img.src = a.dataset.img;
        img.animate?.([{ opacity: 0, transform: 'scale(1.1)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.22,1,.36,1)' });
      }));
    });
    $$('.msub-btn').forEach(b => b.addEventListener('click', () => {
      b.setAttribute('aria-expanded', String(b.parentElement.classList.toggle('open')));
    }));
  }

  function initFaq() {
    $$('.faq-q').forEach(q => q.addEventListener('click', () => {
      const item = q.closest('.faq-item');
      const wasOpen = item.classList.contains('open');
      $$('.faq-item', item.parentElement).forEach(i => {
        i.classList.remove('open');
        $('.faq-q', i)?.setAttribute('aria-expanded', 'false');
      });
      if (!wasOpen) { item.classList.add('open'); q.setAttribute('aria-expanded', 'true'); }
      setTimeout(() => window.ScrollTrigger?.refresh(), 520);
    }));
  }

  function initFilter() {
    const bar = $('.filter');
    if (!bar) return;
    const cards = $$('[data-cat]');
    bar.addEventListener('click', e => {
      const btn = e.target.closest('button');
      if (!btn) return;
      $$('button', bar).forEach(b => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-pressed', String(b === btn));
      });
      const f = btn.dataset.filter;
      const shown = [];
      cards.forEach(c => {
        const on = f === 'all' || c.dataset.cat.split(' ').includes(f);
        c.style.display = on ? '' : 'none';
        if (on) shown.push(c);
      });
      if (animate) gsap.fromTo(shown, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: .7, stagger: .06, ease: 'expo.out', clearProps: 'transform' });
      window.ScrollTrigger?.refresh();
    });
  }

  function initForms() {
    $$('form[data-form]').forEach(form => form.addEventListener('submit', async e => {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const ok = form.parentElement.querySelector('.form-success');
      const err = $('.form-error', form);
      const btn = $('[type=submit]', form);
      if (btn.disabled) return;
      btn.disabled = true; btn.style.opacity = '.6';
      if (err) err.hidden = true;
      try {
        const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) throw new Error(data.error || 'Something went wrong. Please try again or email us.');
        window.gtag?.('event', 'generate_lead');
        window.fbq?.('track', 'Lead');
        form.reset();
        form.style.display = 'none';
        ok?.classList.add('show');
        if (animate && ok) gsap.from(ok.children, { y: 30, opacity: 0, stagger: .08, duration: .8, ease: 'expo.out' });
      } catch (ex) {
        if (err) { err.textContent = ex instanceof TypeError ? 'Network error — please try again.' : ex.message; err.hidden = false; }
      } finally {
        btn.disabled = false; btn.style.opacity = '';
      }
    }));
  }

  /* "Let's talk" buttons open the enquiry form in place; the overlay grows out of the button */
  function initTalk() {
    const talk = $('dialog.talk');
    if (!talk || !talk.showModal) return;
    const path = a => new URL(a.href, location.href).pathname.replace(/\/$/, '');
    let closing = false;
    document.addEventListener('click', e => {
      const a = e.target.closest('a.btn, a.btn-orb');
      if (!a || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !/\/contact(\.php)?$/.test(path(a))) return;
      e.preventDefault();
      const r = a.getBoundingClientRect();
      talk.style.setProperty('--x', (r.left + r.width / 2) + 'px');
      talk.style.setProperty('--y', (r.top + r.height / 2) + 'px');
      talk.classList.remove('closing');
      talk.showModal();
      lenis?.stop();
    }, true);
    const close = () => {
      if (closing) return;
      closing = true;
      talk.classList.add('closing');
      setTimeout(() => {
        talk.close();
        closing = false;
        // after a sent message, the next opening starts with a fresh form
        const ok = $('.form-success', talk);
        if (ok.classList.contains('show')) { ok.classList.remove('show'); $('form', talk).style.display = ''; }
      }, reduced ? 0 : 450);
    };
    $('.talk-x', talk).addEventListener('click', close);
    talk.addEventListener('cancel', e => { e.preventDefault(); close(); });
    talk.addEventListener('click', e => { if (e.target === talk) close(); });
    talk.addEventListener('close', () => lenis?.start());
  }

  /* Offer popup: shows after its delay, at most once per session/day/week/ever (set in the admin). */
  function initPopup() {
    const pop = $('#offer-popup');
    if (!pop) return;
    const key = 'dk-pop-' + pop.dataset.key, every = pop.dataset.every;
    const ttl = { day: 864e5, week: 6048e5 }[every];
    const store = every === 'session' ? sessionStorage : localStorage;
    try {
      const seen = store.getItem(key);
      if (seen && (every !== 'day' && every !== 'week' || Date.now() - +seen < ttl)) return;
    } catch (e) {}
    const close = () => {
      pop.classList.remove('show');
      setTimeout(() => { pop.hidden = true; }, 350);
      document.removeEventListener('keydown', onKey);
    };
    const onKey = e => { if (e.key === 'Escape') close(); };
    setTimeout(() => {
      if (root.classList.contains('menu-open')) return;
      pop.hidden = false;
      requestAnimationFrame(() => pop.classList.add('show'));
      try { store.setItem(key, String(Date.now())); } catch (e) {}
      document.addEventListener('keydown', onKey);
      $('.popup-card', pop)?.focus({ preventScroll: true });
    }, Math.max(0, +pop.dataset.delay || 0) * 1000);
    pop.addEventListener('click', e => { if (e.target === pop || e.target.closest('[data-popup-close]')) close(); });
  }

  /* Videos with data-sources: the hero one loads at once (smaller file on phones), others when near the
     screen. They play only while visible; the toggle button pauses/plays (and starts paused for reduced motion). */
  function initReels() {
    const vids = $$('video[data-sources]');
    if (!vids.length) return;
    const load = v => {
      if (v.dataset.loaded) return;
      v.dataset.loaded = '1';
      const small = innerWidth < 768;
      const list = small && v.dataset.sourcesMobile ? v.dataset.sourcesMobile : v.dataset.sources;
      if (small && v.dataset.posterMobile) v.poster = v.dataset.posterMobile;
      JSON.parse(list).forEach(([src, type]) => {
        const s = document.createElement('source'); s.src = src; s.type = type; v.appendChild(s);
      });
      v.load();
    };
    vids.forEach(v => {
      const btn = v.parentElement.querySelector('[data-video-toggle]');
      const sync = () => { if (!btn) return; btn.classList.toggle('is-paused', v.paused); btn.setAttribute('aria-label', v.paused ? 'Play video' : 'Pause video'); };
      v.addEventListener('play', sync); v.addEventListener('pause', sync);
      if (reduced) { v.removeAttribute('autoplay'); v.dataset.userPaused = '1'; }
      btn?.addEventListener('click', () => {
        if (v.paused) { delete v.dataset.userPaused; load(v); v.play().catch(() => {}); }
        else { v.dataset.userPaused = '1'; v.pause(); }
      });
      sync();
      if ('eager' in v.dataset) load(v);
    });
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      const v = en.target;
      if (en.isIntersecting && v.offsetParent !== null) { if (!v.dataset.userPaused) { load(v); v.play().catch(() => {}); } }
      else if (!v.paused) v.pause();
    }), { rootMargin: '100px 0px' });
    vids.forEach(v => io.observe(v));
    document.addEventListener('visibilitychange', () => vids.forEach(v => {
      if (document.hidden) { if (!v.paused) { v.pause(); v.dataset.tabPaused = '1'; } }
      else if (v.dataset.tabPaused) { delete v.dataset.tabPaused; v.play().catch(() => {}); }
    }));
  }

  function initRotator() {
    $$('.rotator').forEach(r => {
      const words = $$('span', r);
      if (words.length < 2) return;
      let i = 0;
      words[0].classList.add('is-on');
      if (reduced) return;
      setInterval(() => {
        if (document.hidden || r.dataset.manual) return;
        const cur = words.find(w => w.classList.contains('is-on')) || words[i];
        i = words.indexOf(cur);
        i = (i + 1) % words.length;
        cur.classList.remove('is-on'); cur.classList.add('is-out');
        words[i].classList.remove('is-out'); words[i].classList.add('is-on');
        setTimeout(() => cur.classList.remove('is-out'), 900);
      }, 2200);
    });
  }

  function showCountersStatic() {
    $$('[data-count]').forEach(el => { el.textContent = el.dataset.count + (el.dataset.suffix || ''); });
  }

  function anchorLinks() {
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const t = $(id);
      if (!t) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(t, { offset: -90, duration: 1.4 });
      else t.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    }));
    $$('.to-top').forEach(b => b.addEventListener('click', e => {
      e.preventDefault();
      if (lenis) lenis.scrollTo(0, { duration: 1.8 }); else window.scrollTo({ top: 0, behavior: 'smooth' });
    }));
  }

  /* Client tiles: one turns over every beat and shows the next logo. Only while they can be seen. */
  function initFlips() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    $$('.flips').forEach(wall => {
      const logos = JSON.parse(wall.dataset.logos), tiles = $$('.flip', wall);
      if (logos.length <= tiles.length) return;
      let next = tiles.length, at = 0, seen = false;
      new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(wall);
      setInterval(() => {
        if (!seen || document.hidden || getComputedStyle(wall).visibility === 'hidden' || wall.matches(':hover')) return;
        at = (at + 3) % tiles.length; // skip around the wall instead of going left to right
        const tile = tiles[at], shown = tiles.map(t => $('img', t).alt);
        while (shown.includes(logos[next % logos.length][1])) next++;
        const [src, name] = logos[next++ % logos.length];
        const img = new Image();
        img.onload = () => {
          tile.classList.add('turn');
          setTimeout(() => { $('img', tile).src = src; $('img', tile).alt = name; $('figcaption', tile).textContent = name; tile.classList.remove('turn'); }, 320);
        };
        img.src = src;
      }, 1500);
    });
  }

  /* ── Motion ───────────────────────────────────── */
  function initPageTransitions() {
    const pt = $('.pt');
    if (!pt) return;
    if (root.classList.contains('pt-enter')) {
      gsap.to(pt, { yPercent: -100, duration: .7, ease: 'expo.inOut', delay: .05, onComplete: () => {
        root.classList.remove('pt-enter'); gsap.set(pt, { clearProps: 'all' });
      } });
    }
    try { sessionStorage.removeItem('dk-pt'); } catch (e) {}

    document.addEventListener('click', e => {
      const a = e.target.closest('a');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (a.target && a.target !== '_self') return;
      if (a.hasAttribute('download')) return;
      const href = a.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname) return; // same page (hash links)
      e.preventDefault();
      gsap.fromTo(pt, { yPercent: 100 }, { yPercent: 0, duration: .55, ease: 'expo.inOut', onComplete: () => {
        try { sessionStorage.setItem('dk-pt', '1'); } catch (err) {}
        location.href = url.href;
      } });
    });
    window.addEventListener('pageshow', ev => {
      if (ev.persisted) { root.classList.remove('pt-enter'); gsap.set(pt, { clearProps: 'all' }); }
    });
  }

  function initLoader(done) {
    const loader = $('.loader');
    if (!loader || !root.classList.contains('show-loader')) { done(); return; }
    const num = $('b', loader);
    const o = { v: 0 };
    gsap.timeline({ onComplete: () => { root.classList.remove('show-loader'); done(); } })
      .to(o, { v: 360, duration: .85, ease: 'power2.inOut', onUpdate: () => { num.textContent = Math.round(o.v) + '°'; } })
      .to(loader, { yPercent: -100, duration: .8, ease: 'expo.inOut' }, '+=.08');
    try { sessionStorage.setItem('dk-seen', '1'); } catch (e) {}
  }

  function heroIntro() {
    const ph = $('.page-hero h1');
    if (ph) splitReveal(ph, true);
  }

  function splitReveal(el, immediate) {
    if (typeof window.SplitText === 'undefined') { gsap.set(el, { visibility: 'visible' }); return; }
    SplitText.create(el, {
      type: 'lines', mask: 'lines', linesClass: 'split-line', autoSplit: true,
      onSplit(self) {
        gsap.set(el, { visibility: 'visible' });
        return gsap.from(self.lines, {
          yPercent: 115, duration: 1.2, stagger: .09, ease: 'expo.out',
          delay: immediate ? .15 : 0,
          scrollTrigger: immediate ? null : { trigger: el, start: 'top 88%', once: true }
        });
      }
    });
  }

  function initReveals() {
    $$('[data-split]').forEach(el => { if (!el.closest('.page-hero')) splitReveal(el, false); });

    // Watched by the browser itself, so a block can't stay hidden when the page's height changes after load
    const shown = new IntersectionObserver(entries => {
      const els = entries.filter(e => e.isIntersecting).map(e => e.target);
      els.forEach(el => shown.unobserve(el));
      if (els.length) gsap.to(els, { opacity: 1, y: 0, duration: 1.1, stagger: .08, ease: 'expo.out', overwrite: true });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('[data-reveal]').forEach(el => shown.observe(el));
    // and the scroll-linked effects are measured again whenever the page grows or shrinks
    let again, tall = document.body.offsetHeight;
    new ResizeObserver(() => {
      if (Math.abs(document.body.offsetHeight - tall) < 4) return;
      tall = document.body.offsetHeight;
      clearTimeout(again); again = setTimeout(() => ScrollTrigger.refresh(), 250);
    }).observe(document.body);

    $$('.hl').forEach(h => gsap.fromTo(h, { '--hl': 0 }, {
      '--hl': 1, duration: 1.1, ease: 'expo.inOut', delay: .4,
      scrollTrigger: { trigger: h, start: 'top 88%', once: true }
    }));

    $$('[data-count]').forEach(el => {
      const o = { v: 0 }; const end = parseFloat(el.dataset.count); const suf = el.dataset.suffix || '';
      el.textContent = '0' + suf;
      gsap.to(o, { v: end, duration: 2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        onUpdate: () => { el.textContent = Math.round(o.v) + suf; } });
    });

    $$('[data-speed]').forEach(el => gsap.to(el, {
      y: () => parseFloat(el.dataset.speed) * -120, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true }
    }));
  }

  /* "By the numbers": outlined 360° drifts and turns with the scroll, numbers pop in one by one. */
  function initStatsSection() {
    $$('.stats-sec').forEach(sec => {
      const big = $('.big-360', sec);
      if (big) gsap.fromTo(big, { xPercent: 18, rotate: -10, opacity: .4 }, {
        xPercent: -8, rotate: 4, opacity: 1, ease: 'none',
        scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: .8 }
      });
      const nums = $$('.stat b', sec);
      if (nums.length) gsap.from(nums, {
        yPercent: 60, scale: .7, opacity: 0, duration: 1.1, stagger: .12, ease: 'back.out(1.8)',
        scrollTrigger: { trigger: sec.querySelector('.stats') || sec, start: 'top 85%', once: true }
      });
    });
  }

  function initManifesto() {
    const m = $('.manifesto');
    if (!m || typeof window.SplitText === 'undefined') { m && m.classList.add('no-split'); return; }
    const s = SplitText.create(m, { type: 'words', wordsClass: 'w' });
    gsap.to(s.words, { opacity: 1, stagger: .1, ease: 'none',
      scrollTrigger: { trigger: m, start: 'top 78%', end: 'bottom 45%', scrub: .6 } });
  }

  function initTapes() {
    const tapes = $$('.tape');
    if (!tapes.length) return;
    let vel = 0, dir = 1;
    ScrollTrigger.create({ trigger: '.tapes', start: 'top bottom', end: 'bottom top',
      onUpdate: self => { vel = Math.abs(self.getVelocity()); dir = self.direction; } });
    tapes.forEach((tape, idx) => {
      const tracks = $$('.tape-track', tape);
      const sign = idx % 2 ? 1 : -1;
      let x = sign > 0 ? -tracks[0].offsetWidth : 0;
      const setX = gsap.quickSetter(tracks, 'x', 'px');
      dragX(tape, dx => {
        const w = tracks[0].offsetWidth;
        x += dx;
        while (x <= -w) x += w;
        while (x > 0) x -= w;
        setX(x);
      }, { touch: true });
      gsap.ticker.add((t, dt) => {
        const w = tracks[0].offsetWidth;
        if (!w) return;
        if (tape.classList.contains('dragging')) return;
        const speed = (0.9 + Math.min(vel, 4000) / 380) * (dt / 16.67);
        x += speed * sign * dir;
        if (x <= -w) x += w;
        if (x > 0) x -= w;
        setX(x);
      });
    });
    gsap.ticker.add(() => { vel *= .92; });
  }

  function initHScroll(mm) {
    const pin = $('.hs-pin'), track = $('.hs-track');
    if (!pin || !track) return;
    dragX(pin, dx => { if (window.innerWidth > 980) window.scrollBy({ top: -dx, behavior: 'instant' }); });
    mm.add('(min-width: 981px)', () => {
      const dist = () => track.scrollWidth - window.innerWidth;
      const skew = gsap.quickTo(track, 'skewX', { duration: .5, ease: 'power3' });
      const tw = gsap.to(track, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: {
          trigger: pin, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: true, invalidateOnRefresh: true,
          onUpdate: self => skew(gsap.utils.clamp(-6, 6, self.getVelocity() / -400))
        }
      });
      $$('.svc', track).forEach(card => {
        gsap.from(card, { rotate: 6, y: 80, opacity: .3, ease: 'none',
          scrollTrigger: { trigger: card, containerAnimation: tw, start: 'left 105%', end: 'left 60%', scrub: true } });
      });
    });
  }

  function initStack(mm) {
    const cards = $$('.stack-card');
    if (cards.length < 2) return;
    mm.add('(min-width: 981px)', () => {
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        if (!next) return;
        gsap.to(card, { scale: .9 + i * .012, ease: 'none',
          scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 30%', scrub: true } });
      });
    });
  }

  function initTimeline() {
    const t = $('.timeline .bar');
    if (!t) return;
    gsap.fromTo(t, { '--p': 0 }, { '--p': 1, ease: 'none',
      scrollTrigger: { trigger: '.timeline', start: 'top 80%', end: 'bottom 60%', scrub: true } });
  }

  function initFooterWord() {
    const w = $$('.f-word span');
    if (!w.length) return;
    gsap.from(w, { yPercent: 100, duration: 1.3, stagger: .08, ease: 'expo.out',
      scrollTrigger: { trigger: '.f-word', start: 'top 95%', once: true } });
  }

  function initProgress() {
    const bar = $('.progress');
    if (!bar) return;
    gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: .3 } });
  }

  function initBlobs() {
    const b1 = $('.blob--1'), b2 = $('.blob--2');
    if (!b1) return;
    gsap.to(b1, { yPercent: 30, scale: 1.2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    if (!finePointer) return;
    const x1 = gsap.quickTo(b1, 'x', { duration: 2, ease: 'power3' }), y1 = gsap.quickTo(b1, 'y', { duration: 2, ease: 'power3' });
    const x2 = b2 && gsap.quickTo(b2, 'x', { duration: 2.6, ease: 'power3' }), y2 = b2 && gsap.quickTo(b2, 'y', { duration: 2.6, ease: 'power3' });
    window.addEventListener('mousemove', e => {
      const dx = e.clientX / innerWidth - .5, dy = e.clientY / innerHeight - .5;
      x1(dx * -120); y1(dy * -80);
      if (x2) { x2(dx * 90); y2(dy * 60); }
    }, { passive: true });
  }

  /* ── Pointer niceties (desktop) ───────────────── */
  function initCursor() {
    const c = $('.cursor'), d = $('.cursor-dot');
    if (!c || !d) return;
    const label = $('span', c);
    const cx = gsap.quickTo(c, 'x', { duration: .45, ease: 'power3' }), cy = gsap.quickTo(c, 'y', { duration: .45, ease: 'power3' });
    const dx = gsap.quickSetter(d, 'x', 'px'), dy = gsap.quickSetter(d, 'y', 'px');
    window.addEventListener('mousemove', e => {
      root.classList.add('has-cursor');
      cx(e.clientX); cy(e.clientY); dx(e.clientX); dy(e.clientY);
    }, { passive: true });
    document.addEventListener('mouseleave', () => root.classList.remove('has-cursor'));
    document.addEventListener('mouseover', e => {
      const lab = e.target.closest('[data-cursor]');
      const hov = e.target.closest('a, button, label, input, select, textarea');
      c.classList.toggle('is-label', !!lab);
      c.classList.toggle('is-hover', !lab && !!hov);
      if (lab) label.textContent = lab.dataset.cursor;
    });
  }

  function initMagnetic() {
    $$('[data-magnetic]').forEach(el => {
      const s = parseFloat(el.dataset.magnetic) || .35;
      const xT = gsap.quickTo(el, 'x', { duration: .8, ease: 'elastic.out(1, .4)' });
      const yT = gsap.quickTo(el, 'y', { duration: .8, ease: 'elastic.out(1, .4)' });
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        xT((e.clientX - r.left - r.width / 2) * s);
        yT((e.clientY - r.top - r.height / 2) * s);
      });
      el.addEventListener('mouseleave', () => { xT(0); yT(0); });
    });
  }

  function initTilt() {
    $$('[data-tilt]').forEach(el => {
      const card = $('.card', el) || el;
      const rx = gsap.quickTo(card, 'rotateX', { duration: .6, ease: 'power3' });
      const ry = gsap.quickTo(card, 'rotateY', { duration: .6, ease: 'power3' });
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - .5) * 14);
        rx(((e.clientY - r.top) / r.height - .5) * -14);
      });
      el.addEventListener('mouseleave', () => { rx(0); ry(0); });
    });
  }

  /* Selected work: one panel is open at a time and hands over when its bar fills */
  function initSpot() {
    const box = $('.spot');
    if (!box) return;
    const panels = $$('.spot-p', box);
    const open = i => panels.forEach((p, n) => {
      p.classList.toggle('on', n === i);
      $('.spot-tab', p).setAttribute('aria-expanded', n === i);
    });
    panels.forEach((p, i) => {
      $('.spot-tab', p).addEventListener('click', () => open(i));
      // a mouse only has to rest on a panel; the short wait skips panels it just passes over
      let wait;
      p.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') wait = setTimeout(() => open(i), 110); });
      p.addEventListener('pointerleave', () => clearTimeout(wait));
      $('.spot-bar', p).addEventListener('animationend', () => open((i + 1) % panels.length));
    });
    new IntersectionObserver(([en]) => box.classList.toggle('live', en.isIntersecting), { threshold: .35 }).observe(box);
  }

  function initWorkPreview() {
    const list = $('.wl'), pv = $('.preview');
    if (!list || !pv) return;
    const thumbs = $$('.thumb', pv);
    const w = () => pv.offsetWidth, h = () => pv.offsetHeight;
    const xT = gsap.quickTo(pv, 'x', { duration: .6, ease: 'power3' });
    const yT = gsap.quickTo(pv, 'y', { duration: .6, ease: 'power3' });
    const rT = gsap.quickTo(pv, 'rotate', { duration: .8, ease: 'power3' });
    let lastX = 0;
    list.addEventListener('mousemove', e => {
      xT(e.clientX - w() / 2); yT(e.clientY - h() / 2);
      rT(gsap.utils.clamp(-12, 12, (e.clientX - lastX) * .6)); lastX = e.clientX;
    });
    list.addEventListener('mouseenter', e => {
      gsap.set(pv, { x: e.clientX - w() / 2, y: e.clientY - h() / 2 });
      gsap.to(pv, { opacity: 1, scale: 1, duration: .5, ease: 'expo.out' });
    });
    list.addEventListener('mouseleave', () => gsap.to(pv, { opacity: 0, scale: .6, duration: .4, ease: 'power3' }));
    $$('.wl-row', list).forEach((row, i) => row.addEventListener('mouseenter', () => {
      thumbs.forEach((t, j) => t.classList.toggle('on', j === i));
    }));
  }

  /* Pull something sideways by hand. A real pull swallows the click that follows it,
     so dragging across a link doesn't open it. */
  function dragX(el, move, { touch = false, end } = {}) {
    let from = null, pulled = false;
    el.addEventListener('pointerdown', e => {
      pulled = false;
      if (e.button === 0 && (touch || e.pointerType === 'mouse')) from = e.clientX;
    });
    window.addEventListener('pointermove', e => {
      if (from === null) return;
      const dx = e.clientX - from;
      if (!pulled && Math.abs(dx) < 5) return;
      pulled = true; el.classList.add('dragging');
      from = e.clientX; move(dx);
    });
    const up = () => {
      if (from === null) return;
      from = null; el.classList.remove('dragging');
      if (pulled && end) end();
    };
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    el.addEventListener('click', e => { if (pulled) { e.preventDefault(); e.stopPropagation(); pulled = false; } }, true);
    el.addEventListener('dragstart', e => e.preventDefault());
  }

  /* Logo, review and menu strips: they drift by themselves and are real scrollers,
     so a finger, trackpad or mouse can push them either way, round and round. */
  function initStrips() {
    $$('.logos-row, .tm, .mm-row').forEach(box => {
      const menu = box.matches('.mm-row');
      const first = box.firstElementChild;
      // the markup holds one set twice; `unit` is one set, `loop` its width
      const unit = menu ? [...first.children].slice(0, first.children.length / 2) : [first];
      const host = menu ? first : box;
      const second = () => menu ? first.children[unit.length] : box.children[1];
      const dir = menu && box.matches(':nth-child(2)') ? -1 : 1;
      const pace = menu ? 36 : 45; // pixels a second
      box.classList.add('strip');

      let pos = 0, last = 0, rest = 0, then = 0, frame = 0, seen = false, held = false;
      const loop = () => second().offsetLeft - unit[0].offsetLeft;
      const wrap = () => {
        const w = loop();
        if (w <= 0) return;
        // add copies until there is room to travel a whole set in either direction
        for (let n = 0; n < 6 && box.scrollWidth - box.clientWidth < w + 2; n++) {
          unit.forEach(el => {
            const c = el.cloneNode(true);
            c.setAttribute('aria-hidden', 'true'); c.tabIndex = -1;
            host.appendChild(c);
          });
        }
        if (box.scrollLeft < 1) box.scrollLeft += w;
        else if (box.scrollLeft >= w + 1) box.scrollLeft -= w;
      };

      const tick = now => {
        frame = seen ? requestAnimationFrame(tick) : 0;
        const dt = Math.min(now - (then || now), 50); then = now;
        if (!box.clientWidth || (menu && !box.closest('.mega-open'))) return;
        if (Math.abs(box.scrollLeft - last) > 2) rest = now + 1500; // someone else moved it
        const before = box.scrollLeft;
        wrap();
        pos += box.scrollLeft - before; // carry the loop's jump over, or the drift undoes it
        const busy = reduced || held || now < rest || box.matches(':hover, :focus-within, .dragging');
        if (busy) pos = box.scrollLeft;
        else { pos += dir * pace * dt / 1000; box.scrollLeft = pos; if (Math.abs(box.scrollLeft - pos) > 2) pos = box.scrollLeft; }
        last = box.scrollLeft;
      };

      dragX(box, dx => { box.scrollLeft -= dx; wrap(); }, { end: () => { rest = performance.now() + 1500; } });
      box.addEventListener('touchstart', () => { held = true; }, { passive: true });
      ['touchend', 'touchcancel'].forEach(t => box.addEventListener(t, () => { held = false; rest = performance.now() + 1500; }, { passive: true }));
      new IntersectionObserver(([e]) => {
        seen = e.isIntersecting;
        if (seen && !frame) { then = 0; frame = requestAnimationFrame(tick); }
      }).observe(box);
    });

    // the team slider already swipes; let a mouse pull it too
    $$('.team-track').forEach(track => dragX(track, dx => {
      track.style.scrollSnapType = 'none'; track.scrollLeft -= dx;
    }, { end: () => { track.style.scrollSnapType = ''; } }));
  }

  /* Home team: auto-sliding carousel (native scroll + snap, so swipe works too). */
  function initTeamSlider() {
    $$('[data-team-slider]').forEach(slider => {
      const track = $('.team-track', slider);
      const cards = track ? $$('.member', track) : [];
      const section = slider.closest('section');
      const prev = section && $('.ts-prev', section), next = section && $('.ts-next', section);
      if (!cards.length) return;

      const step = () => cards[0].offsetWidth + (parseFloat(getComputedStyle(track).columnGap) || 0);
      const maxScroll = () => track.scrollWidth - track.clientWidth;
      const pages = () => Math.max(1, Math.round(maxScroll() / step()) + 1);
      const index = () => Math.min(pages() - 1, Math.round(track.scrollLeft / step()));

      const dots = document.createElement('div');
      dots.className = 'ts-dots';
      slider.after(dots);

      const go = i => {
        const last = pages() - 1;
        if (i > last) i = 0;
        if (i < 0) i = last;
        track.scrollTo({ left: Math.min(i * step(), maxScroll()), behavior: reduced ? 'auto' : 'smooth' });
      };

      let timer = null, paused = false, inView = true;
      const tick = () => { if (!paused && inView && !document.hidden && maxScroll() > 2) go(index() + 1); };
      const restart = () => { clearInterval(timer); if (!reduced) timer = setInterval(tick, 3200); };

      const renderDots = () => {
        const n = maxScroll() > 2 ? pages() : 0;
        if (dots.children.length !== n) {
          dots.innerHTML = '';
          for (let i = 0; i < n; i++) {
            const b = document.createElement('button');
            b.type = 'button';
            b.setAttribute('aria-label', 'Go to slide ' + (i + 1));
            b.addEventListener('click', () => { go(i); restart(); });
            dots.appendChild(b);
          }
        }
        const cur = index();
        [...dots.children].forEach((d, i) => d.classList.toggle('on', i === cur));
        [prev, next].forEach(b => { if (b) b.hidden = n === 0; });
      };

      if (prev) prev.addEventListener('click', () => { go(index() - 1); restart(); });
      if (next) next.addEventListener('click', () => { go(index() + 1); restart(); });
      slider.addEventListener('mouseenter', () => { paused = true; });
      slider.addEventListener('mouseleave', () => { paused = false; restart(); });
      slider.addEventListener('focusin', () => { paused = true; });
      slider.addEventListener('focusout', () => { paused = false; });
      track.addEventListener('touchstart', () => { paused = true; }, { passive: true });
      track.addEventListener('touchend', () => { paused = false; restart(); }, { passive: true });

      let raf = 0;
      track.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(renderDots); }, { passive: true });
      window.addEventListener('resize', renderDots);
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(([e]) => { inView = e.isIntersecting; }).observe(slider);
      }
      renderDots();
      restart();
    });
  }

  /* ── Boot ─────────────────────────────────────── */
  function boot() {
    setActiveNav();
    initHeader();
    initFaq();
    initFilter();
    initForms();
    initMega();
    initFlips();
    initTalk();
    initPopup();
    initReels();
    initRotator();
    initTeamSlider();
    initStrips();
    window.__animReady = true;

    if (!animate) {
      root.classList.add('no-anim');
      root.classList.remove('show-loader', 'pt-enter');
      showCountersStatic();
      anchorLinks();
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    if (window.SplitText) gsap.registerPlugin(SplitText);
    anchorLinks();
    initPageTransitions();
    initProgress();

    const mm = gsap.matchMedia();
    const start = () => {
      heroIntro();
      initReveals();
      initStatsSection();
      initManifesto();
      initTapes();
      initHScroll(mm);
      initStack(mm);
      initTimeline();
      initFooterWord();
      initBlobs();
      if (finePointer) { initCursor(); initMagnetic(); initTilt(); initWorkPreview(); }
      initSpot();
      ScrollTrigger.refresh();
    };
    const fontsReady = document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1200))]) : Promise.resolve();
    fontsReady.then(() => initLoader(start));
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
