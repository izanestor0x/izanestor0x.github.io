(() => {
  'use strict';

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = matchMedia('(max-width: 899px)').matches;
  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const SPEC = 'assets/specimens/';
  let lang = 'es'; // set by i18n(); Spanish is what index.html is written in
  // which page is on screen: the site is five one-screen pages, switched by the address (#trabajo…)
  const onView = (name) => (document.documentElement.dataset.view || 'top') === name;
  const LIGHT = { x: .35, y: .6 }; // where the light comes from, -1..1; shadows fall the other way (see light())

  const loadImage = (src) => new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });

  // Runs a rAF loop only while `el` is on screen and the tab is visible.
  function visibleLoop(el, frame) {
    let on = false, raf = 0, last = 0;
    const tick = (t) => {
      const dt = Math.min((t - (last || t)) / 1000, 1 / 20);
      last = t;
      frame(dt, t / 1000);
      raf = requestAnimationFrame(tick);
    };
    const set = (v) => {
      if (v === on) return;
      on = v;
      if (on) { last = 0; raf = requestAnimationFrame(tick); } else cancelAnimationFrame(raf);
    };
    let inView = false;
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; set(inView && !document.hidden); }).observe(el);
    document.addEventListener('visibilitychange', () => set(inView && !document.hidden));
  }

  /* ——— Swarm: paper cut-outs, animated on twelves like stop-motion ——— */

  // [file, how far across the picture the body sits]
  const SPECIES = [
    ['swallowtail-a', .5], ['swallowtail-b', .52], ['peacock', .5], ['brown-butterfly', .5],
    ['fritillary', .5], ['ringlet', .5], ['skipper', .5], ['owlet-moth', .5],
    ['lace-moth', .47], ['hawk-moth', .52], ['tiger-moth', .5], ['emperor-moth', .5],
  ];
  // Papers, not paints: the stock of the plates, a little aged
  const PAPERS = ['#f5eedf', '#f1e8d6', '#ece0c9', '#f7f2e7', '#e6d8bd', '#efe3cc'];
  const FPS = 12;
  const POSES = [1, .6, .22, .6]; // wings open → closed → open, drawn as four frames

  // Engraving → cut-out: a scissor margin around the figure, filled with paper, the engraving printed on it.
  const PAD = 14; // room for the scissor margin and the shadow baked under it
  function silhouette(img, maxW) {
    const w = Math.min(img.naturalWidth, maxW);
    const h = Math.round(img.naturalHeight * w / img.naturalWidth);
    const c = document.createElement('canvas');
    c.width = w + PAD * 2; c.height = h + PAD * 2;
    const g = c.getContext('2d', { willReadFrequently: true });
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 8) {
      g.drawImage(img, PAD + Math.cos(a) * 3.4, PAD + Math.sin(a) * 3.4, w, h);
    }
    const d = g.getImageData(0, 0, c.width, c.height);
    for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 10 ? 255 : 0;
    g.putImageData(d, 0, 0);
    return { c, w, h };
  }

  function makeSprite(img, mask, paper) {
    const c = document.createElement('canvas');
    c.width = mask.c.width; c.height = mask.c.height;
    const g = c.getContext('2d');
    g.drawImage(mask.c, 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = paper;
    g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = 'multiply';
    g.drawImage(img, PAD, PAD, mask.w, mask.h);
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(mask.c, 0, 0);
    // the shadow is baked in once here, so the canvas never blurs anything while the swarm flies
    const out = document.createElement('canvas');
    out.width = c.width; out.height = c.height;
    const o = out.getContext('2d');
    o.shadowColor = 'rgba(74, 56, 30, .22)';
    o.shadowBlur = 6;
    o.shadowOffsetX = 3;
    o.shadowOffsetY = 6;
    o.drawImage(c, 0, 0);
    return out;
  }

  async function swarm(hero) {
    const canvas = hero.querySelector('.hero__swarm');
    const ctx = canvas.getContext('2d');
    const imgs = await Promise.all(SPECIES.map(([f]) => loadImage(SPEC + f + '.webp')));
    const kinds = [];
    SPECIES.forEach(([name, body], i) => {
      if (!imgs[i]) return;
      const mask = silhouette(imgs[i], 220);
      kinds.push({ name, body, sprites: PAPERS.map((p) => makeSprite(imgs[i], mask, p)) });
    });
    if (!kinds.length) return { start() {}, resize() {} };

    let W = 0, H = 0;
    const text = { l: 0, r: 0, t: 0, b: 0, cx: 0, cy: 0 };
    const resize = () => {
      const r = hero.getBoundingClientRect();
      W = r.width; H = r.height;
      canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
      const t = hero.querySelector('.mark').getBoundingClientRect();
      const inner = hero.querySelector('.hero__inner').getBoundingClientRect();
      Object.assign(text, {
        l: inner.left - r.left - 30, r: inner.right - r.left + 30, t: inner.top - r.top - 20, b: inner.bottom - r.top + 20,
        cx: t.left + t.width / 2 - r.left, cy: t.top + t.height / 2 - r.top,
      });
    };
    resize();
    addEventListener('resize', resize);

    const flies = [];
    const unit = clamp(Math.min(innerWidth, innerHeight) / 900, .6, 1.2);

    function spawn(x, y, opts = {}) {
      const kind = pick(kinds);
      const f = {
        kind,
        sprite: pick(kind.sprites),
        x, y,
        z: opts.z ?? rand(.55, 1.1),
        grow: opts.grow ?? 1,
        a: opts.a ?? rand(0, Math.PI * 2),
        v: opts.v ?? rand(45, 85),
        pose: (Math.random() * 4) | 0,
        jit: 0,
        o1: rand(0, 99), o2: rand(0, 99), w1: rand(.6, 1.4), w2: rand(1.7, 3.1),
        mode: opts.mode || 'fly',
        size: rand(58, 112) * unit,
        boost: opts.boost || 0,
      };
      flies.push(f);
      return f;
    }

    const turn = (a, target, k) => {
      const d = ((target - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
      return a + d * k;
    };

    // One stop-motion frame: everything moves by a whole step, nothing in between.
    function update(dt, time) {
      const m = 80;
      for (let i = flies.length - 1; i >= 0; i--) {
        const f = flies[i];
        f.pose = (f.pose + 1) % POSES.length;
        f.jit = rand(-.05, .05);
        f.grow = Math.min(1, f.grow + dt * 2.2);
        let speed = f.v + f.boost;
        f.boost *= Math.exp(-2.4 * dt);
        if (f.mode === 'burst' || f.mode === 'leave') {
          f.a += (Math.sin(time * f.w1 + f.o1) * .5) * dt;
          if (f.mode === 'leave') f.a = turn(f.a, Math.atan2(f.y - H / 2, f.x - W / 2), Math.min(1, dt * 3));
          if (f.x < -160 || f.x > W + 160 || f.y < -160 || f.y > H + 160) { flies.splice(i, 1); continue; }
        } else {
          f.a += (Math.sin(time * f.w1 + f.o1) * 1.6 + Math.sin(time * f.w2 + f.o2) * 1.1) * dt;
          if (f.x < m || f.x > W - m || f.y < m || f.y > H - m) {
            f.a = turn(f.a, Math.atan2(H / 2 - f.y, W / 2 - f.x), Math.min(1, dt * 2.2));
          }
          // keep the words readable: drift around the name and the lede, not across them
          if (f.boost < 30 && f.x > text.l && f.x < text.r && f.y > text.t && f.y < text.b) {
            f.a = turn(f.a, Math.atan2(f.y - (text.t + text.b) / 2, (f.x - (text.l + text.r) / 2) * .4), Math.min(1, dt * 5));
            speed *= 1.4;
          }
        }
        f.x += Math.cos(f.a) * speed * dt;
        f.y += Math.sin(f.a) * speed * dt;
      }
    }

    function draw() {
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.clearRect(0, 0, W, H);
      flies.sort((p, q) => p.z - q.z);
      for (const f of flies) {
        const s = f.sprite;
        const w = f.size * f.z * f.grow;
        const h = w * s.height / s.width;
        ctx.save();
        ctx.translate(Math.round(f.x), Math.round(f.y));
        ctx.rotate(f.a + Math.PI / 2 + f.jit);
        ctx.scale(POSES[f.pose], 1);
        ctx.drawImage(s, -w * f.kind.body, -h / 2, w, h);
        ctx.restore();
      }
    }

    let acc = 0, clock = 0;
    function tick(dt) {
      if (!onView('top')) return;
      acc += dt;
      if (acc < 1 / FPS) return;
      clock += acc;
      update(acc, clock);
      draw();
      acc = 0;
    }

    function burst() {
      // Out of the middle of the word, streaming to both sides.
      const n = phone ? 34 : 64;
      const keep = phone ? 5 : 8;
      for (let i = 0; i < n; i++) {
        setTimeout(() => {
          const side = Math.random() < .5 ? 0 : Math.PI;
          const resident = i >= n - keep;
          spawn(text.cx + rand(-30, 30), text.cy + rand(-24, 24), {
            a: side + rand(-.7, .7),
            v: resident ? rand(45, 80) : rand(200, 400) * unit,
            boost: resident ? 320 : 0,
            mode: resident ? 'fly' : 'burst',
            grow: .15,
            z: resident ? rand(.6, .95) : rand(.55, 1.2),
          });
        }, i * (1150 / n));
      }
    }

    function staticFrame() {
      for (let i = 0; i < (phone ? 6 : 10); i++) spawn(rand(40, W - 40), rand(80, H - 80), { a: rand(-2.2, -1) });
      flies.forEach((f) => { f.pose = 0; });
      draw();
    }

    return {
      resize,
      start() {
        if (reduced) { staticFrame(); return; }
        visibleLoop(hero, tick);
        setTimeout(burst, 200);
      },
    };
  }

  /* ——— Wordmark: IZAN\ set at once, the backslash resting behind the N ——— */

  const SLASH = .52; // em: the room the backslash takes after the N
  const LEAN = 'translate(-50%, -50%) rotate(-24deg)';

  function setMark(mark) {
    const rest = mark.querySelector('.mark__rest');
    const bar = mark.querySelector('.mark__bar');
    const slots = [...mark.querySelectorAll('.mark__slot')];
    slots.forEach((s) => s.querySelector('.mark__glyph').classList.add('is-shown'));
    mark.classList.add('is-done');
    mark.classList.remove('is-pending');
    rest.style.width = '';
    const em = parseFloat(getComputedStyle(mark).fontSize);
    const nRight = slots[3].offsetLeft + slots[3].offsetWidth;
    bar.style.left = (nRight / em + SLASH / 2) + 'em';
    bar.style.transform = LEAN;
    bar.style.opacity = '1';
  }

  // The nav wordmark reads IZAN on the first screen. Scrolling down, ZAN folds back into the I letter by
  // letter (the N first), then the I tips over into a "/" and grows a crossbar three quarters of the way
  // up its stem: a steep t. Scrolling back up plays it in reverse.
  function leanI() {
    const hero = document.querySelector('.hero');
    const slot = document.querySelector('.nav__i');
    const stem = slot.querySelector('.nav__stem');
    const cross = slot.querySelector('.nav__cross');
    const rest = document.querySelector('.nav__rest');
    const letters = [...rest.children];
    const LEAN = 24 * Math.PI / 180;
    const REACH = .705 * .25; // em: from the middle of the stem to its three-quarter point
    const ease = (t) => t * t * (3 - 2 * t);
    let restW = 0;
    const measure = () => { rest.style.width = ''; restW = rest.getBoundingClientRect().width; };
    const target = () => (onView('top') ? 0 : 1);
    let p = target(), v = 0, raf = 0;
    const paint = () => {
      if (!restW) measure();
      // first half: the letters go, the N first, each sliding into the one before it
      const fold = ease(clamp(p / .5, 0, 1));
      rest.style.width = (restW * (1 - fold)).toFixed(2) + 'px';
      letters.forEach((l, i) => {
        const k = ease(clamp((fold - (letters.length - 1 - i) * .18) / .64, 0, 1));
        l.style.opacity = (1 - k).toFixed(3);
        l.style.transform = `translateX(${(-k * .35).toFixed(3)}em)`;
      });
      // second half: the I leans and the crossbar draws out from the stem
      const lean = clamp((p - .38) / .62, 0, 1.08);
      const a = LEAN * lean;
      const bar = clamp((p - .62) / .38, 0, 1.06);
      stem.style.transform = `rotate(${a}rad)`;
      cross.style.transform = `translate(calc(-50% + ${(REACH * Math.sin(a)).toFixed(4)}em), calc(-50% - ${(REACH * Math.cos(a)).toFixed(4)}em)) scaleX(${bar})`;
    };
    // a soft spring toward the scroll position: it follows the wheel and settles with one small overshoot
    const tick = () => {
      const t = target();
      if (reduced) { p = t; paint(); raf = 0; return; }
      v = (v + (t - p) * .09) * .78;
      p += v;
      paint();
      raf = Math.abs(t - p) > .001 || Math.abs(v) > .001 ? requestAnimationFrame(tick) : 0;
    };
    document.addEventListener('view:change', () => { if (!raf) raf = requestAnimationFrame(tick); });
    addEventListener('resize', () => { measure(); paint(); });
    document.fonts.ready.then(() => { measure(); paint(); });
    paint();
  }

  /* ——— Intro cuts ——— */

  async function playIntro() {
    const intro = document.querySelector('.intro');
    let seen = false;
    try { seen = sessionStorage.getItem('pf-intro') === '1'; sessionStorage.setItem('pf-intro', '1'); } catch (e) { /* private mode */ }
    if (reduced || seen || scrollY > 40) return;
    const cuts = intro.querySelectorAll('.intro__cut');
    await Promise.all([...intro.querySelectorAll('img')].map((i) => i.decode ? i.decode().catch(() => {}) : null));
    intro.classList.add('is-playing');
    cuts[0].classList.add('is-on');
    await wait(360);
    cuts[0].classList.remove('is-on');
    cuts[1].classList.add('is-on');
    await wait(340);
    intro.classList.remove('is-playing');
  }

  async function hero() {
    const el = document.querySelector('.hero');
    const mark = el.querySelector('.mark');
    mark.classList.add('is-pending');
    await document.fonts.ready;
    const s = await swarm(el);
    await playIntro();
    setMark(mark);
    s.resize();
    s.start();
    el.classList.add('is-ready');
    setTimeout(s.resize, 400);
    addEventListener('resize', () => setMark(mark));
  }

  /* ——— Navigation ——— */

  function nav() {
    // the bar takes the ground of the page under it
    const bar = document.querySelector('.nav');
    const update = () => {
      bar.classList.toggle('on-stone', onView('trayectoria'));
      bar.classList.toggle('on-dark', onView('contacto'));
      document.querySelectorAll('.nav__links a').forEach((a) => {
        const on = onView(a.getAttribute('href').slice(1));
        if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      });
    };
    document.addEventListener('view:change', update);
    update();
  }


  /* ——— Entrances ——— */

  function rise() {
    const groups = new Map();
    document.querySelectorAll('[data-rise]').forEach((el) => {
      const page = el.closest('.view');
      const n = groups.get(page) || 0;
      el.style.setProperty('--i', n);
      groups.set(page, n + 1);
    });
    // each time a page opens, its parts rise in again, one after another
    document.addEventListener('view:change', () => {
      const page = document.querySelector('.view.is-active');
      const parts = page ? [...page.querySelectorAll('[data-rise]')] : [];
      parts.forEach((el) => el.classList.remove('is-in'));
      requestAnimationFrame(() => requestAnimationFrame(() => parts.forEach((el) => el.classList.add('is-in'))));
    });
  }

  /* ——— Pages: one screen each, chosen by the address; no page ever scrolls on a desktop ——— */

  function views() {
    const pages = [...document.querySelectorAll('.view')];
    const show = () => {
      const name = location.hash.slice(1) || 'top';
      const page = pages.find((p) => p.dataset.view === name) || pages[0];
      document.documentElement.dataset.view = page.dataset.view;
      pages.forEach((p) => {
        const on = p === page;
        p.classList.toggle('is-active', on);
        p.inert = !on; // hidden pages cannot be tabbed into or read out
        if (on) p.scrollTop = 0;
      });
      document.dispatchEvent(new Event('view:change'));
    };
    addEventListener('hashchange', show);
    show();
  }


  /* ——— Word field: a head in profile made of vocabulary, words lighting up in bold ——— */

  async function wordfield() {
    const field = document.querySelector('.wordfield');
    if (!field) return;
    const es = field.dataset.words;
    let vocab = (lang === 'es' ? es : window.I18N.vocab[lang]).split(' ');
    await document.fonts.ready;
    const measure = document.createElement('canvas').getContext('2d');
    let words = [];

    // A head in profile, facing the text, drawn on a 100 × 100 sheet
    // Traced from the reference silhouette with tools/trace_profile.py; it faces left, toward the text
    const HEAD = new Path2D('M48.1 0.0 L43.2 1.0 L36.8 3.5 L30.7 7.7 L25.2 13.5 L22.3 18.0 L22.3 18.6 L20.4 22.5 L20.4 23.5 L19.5 26.0 L19.1 31.2 L18.8 31.5 L18.8 33.1 L19.1 33.4 L19.1 40.8 L18.8 41.2 L18.8 42.1 L16.6 46.0 L12.1 51.1 L10.8 53.7 L11.1 55.0 L12.4 56.3 L15.6 58.2 L15.9 58.8 L15.6 64.0 L17.5 65.3 L16.6 66.2 L16.2 67.8 L16.9 69.1 L18.8 70.7 L18.8 72.7 L17.8 74.6 L17.8 76.8 L18.2 77.5 L20.1 79.4 L22.0 80.1 L32.0 80.7 L33.9 81.0 L37.8 82.6 L39.4 84.2 L40.7 86.8 L41.3 90.7 L41.6 91.0 L41.6 96.8 L42.0 97.7 L42.6 98.7 L44.9 99.7 L77.7 100.0 L79.6 99.4 L80.5 98.4 L80.9 97.7 L80.9 95.2 L79.6 91.6 L79.3 88.4 L78.9 88.1 L78.9 85.5 L78.6 85.2 L78.6 80.7 L78.3 80.4 L78.6 70.7 L78.9 70.4 L78.9 68.8 L79.3 68.5 L79.9 65.0 L81.5 60.1 L82.2 59.2 L82.5 57.6 L83.1 56.6 L83.1 55.9 L83.8 55.0 L83.8 54.3 L84.4 53.4 L84.4 52.7 L85.0 51.8 L87.3 45.7 L87.3 44.7 L87.9 43.4 L88.6 39.5 L88.9 39.2 L88.9 37.3 L89.2 37.0 L89.2 30.5 L88.9 30.2 L88.9 28.3 L88.6 28.0 L88.3 25.4 L87.0 21.5 L84.7 17.0 L81.8 12.9 L77.0 8.0 L72.2 4.8 L65.4 1.9 L57.7 0.3 Z');

    const build = () => {
      const cs = getComputedStyle(field);
      const size = field.clientWidth;
      if (size < 40) return; // not laid out yet (a hidden tab, a collapsed pane): the next resize builds it
      const fs = parseFloat(cs.fontSize);
      const lh = fs * 1.32;
      measure.font = `420 ${fs}px Archivo`;
      const gap = fs * .4;
      // rasterise the head once, then read which stretches of each line fall inside it
      const mask = document.createElement('canvas');
      mask.width = mask.height = Math.round(size);
      const mg = mask.getContext('2d', { willReadFrequently: true });
      mg.scale(size / 100, size / 100);
      mg.fill(HEAD);
      const px = mg.getImageData(0, 0, mask.width, mask.height).data;
      const inside = (x, y) => px[(Math.round(y) * mask.width + Math.round(x)) * 4 + 3] > 128;

      const frag = document.createDocumentFragment();
      const lines = Math.floor(size / lh);
      for (let i = 0; i < lines; i++) {
        const top = i * lh, mid = top + lh / 2;
        let x = 0;
        while (x < size) {
          while (x < size && !(inside(x, top + 2) && inside(x, mid) && inside(x, top + lh - 2))) x++;
          const x0 = x;
          while (x < size && inside(x, top + 2) && inside(x, mid) && inside(x, top + lh - 2)) x++;
          const width = x - x0;
          if (width < fs * 2.5) continue;
          const run = document.createElement('span');
          run.className = 'wordfield__run';
          run.style.cssText = `left:${x0}px;top:${top}px;width:${width}px`;
          let w = 0, guard = 0;
          while (guard++ < 60) {
            const word = pick(vocab);
            const ww = measure.measureText(word).width * 1.03;
            if (w + ww > width) break;
            const s = document.createElement('span');
            s.className = 'wordfield__w';
            s.textContent = word;
            s.dataset.w = word;
            run.append(s);
            w += ww + gap;
          }
          if (run.childElementCount) frag.append(run);
        }
      }
      field.replaceChildren(frag);
      words = [...field.querySelectorAll('.wordfield__w')];
    };
    build();
    let lastW = field.clientWidth;
    addEventListener('resize', () => {
      if (Math.abs(field.clientWidth - lastW) > 20 || !words.length) { lastW = field.clientWidth; build(); }
    });

    if (reduced) {
      for (let i = 0; i < 24; i++) pick(words).classList.add('is-bold');
    } else {
      setInterval(() => {
        if (!onView('sobre-mi') || !words.length) return;
        for (let k = 0; k < 3; k++) {
          const w = pick(words);
          w.classList.add('is-bold');
          setTimeout(() => w.classList.remove('is-bold'), rand(900, 2600));
        }
      }, 220);
    }

    // Terms in the text light up every matching word in the field
    const light = () => {
      const active = [...document.querySelectorAll('.term')].filter((t) => t.classList.contains('is-on') || t.matches(':hover, :focus-visible'));
      const set = new Set(active.flatMap((t) => t.dataset.term.split(' ')));
      words.forEach((w) => w.classList.toggle('is-lit', set.has(w.dataset.w)));
    };
    // a term stays lit while its definition card is open (see definitions())
    document.addEventListener('definition:change', light);
    ['pointerover', 'pointerout', 'focusin', 'focusout'].forEach((ev) => document.addEventListener(ev, (e) => {
      if (e.target.closest && e.target.closest('.term')) requestAnimationFrame(light);
    }));
    document.addEventListener('lang:change', () => {
      vocab = (lang === 'es' ? es : window.I18N.vocab[lang]).split(' ');
      build();
    });
  }

  /* ——— Work: one plate per project, hard cuts like the film ——— */

  function work() {
    const projects = [...document.querySelectorAll('.project')];
    const plates = [...document.querySelectorAll('.work__plates .plate')];
    const setActive = (i) => {
      projects.forEach((p, k) => p.classList.toggle('is-active', k === i));
      plates.forEach((p, k) => p.classList.toggle('is-on', k === i));
    };
    projects.forEach((p, i) => {
      p.addEventListener('pointerenter', () => setActive(i));
      p.addEventListener('focusin', () => setActive(i));
      p.addEventListener('click', () => setActive(i));
    });
    setActive(0);
  }

  /* ——— Path: a calendar plate, red squares and an ink blot spreading from now ——— */

  function path() {
    const section = document.querySelector('.path');
    const grid = section.querySelector('.calendar__grid');
    const ink = section.querySelector('.calendar__ink');
    const items = [...section.querySelectorAll('.milestones li')];
    const cells = [];
    // one cell per month, from January of the first year on the plate
    const years = [...section.querySelectorAll('.calendar__year')].map((y) => Number(y.textContent));
    for (let i = 0; i < years.length * 12; i++) {
      const c = document.createElement('div');
      c.className = 'cell';
      c.innerHTML = '<span class="cell__mark"></span>';
      grid.append(c);
      cells.push(c);
    }
    const cellOf = (li) => {
      const [y, m] = li.dataset.cell.split('-').map(Number);
      return cells[(y - years[0]) * 12 + (m - 1)];
    };
    const nowCell = cellOf(items[items.length - 1]);
    items.forEach((li) => {
      li.addEventListener('pointerenter', () => { li.classList.add('is-hover'); cellOf(li).classList.add('is-hot'); });
      li.addEventListener('pointerleave', () => { li.classList.remove('is-hover'); if (cellOf(li) !== nowCell) cellOf(li).classList.remove('is-hot'); });
    });

    // ink particles, fixed once so the blot grows instead of flickering
    const dots = [];
    for (let i = 0; i < 1600; i++) {
      const a = Math.random() * Math.PI * 2;
      dots.push({ a, d: .5 + Math.pow(Math.random(), 1.6) * .75, s: rand(.4, 2.6), o: rand(.25, .9) });
    }
    const tendrils = [];
    for (let i = 0; i < 70; i++) tendrils.push({ a: Math.random() * Math.PI * 2, l: rand(.85, 1.4), w: rand(.4, 1.4) });
    const edge = [];
    const k1 = rand(0, 9), k2 = rand(0, 9);
    for (let i = 0; i < 160; i++) {
      const a = i / 160 * Math.PI * 2;
      edge.push(1 + Math.sin(a * 5 + k1) * .07 + Math.sin(a * 13 + k2) * .035 + rand(-.035, .035));
    }
    const g = ink.getContext('2d');

    const drawInk = (p) => {
      const r = ink.getBoundingClientRect();
      if (ink.width !== Math.round(r.width * DPR)) { ink.width = Math.round(r.width * DPR); ink.height = Math.round(r.height * DPR); }
      g.setTransform(DPR, 0, 0, DPR, 0, 0);
      g.clearRect(0, 0, r.width, r.height);
      if (p <= 0) return;
      const nr = nowCell.getBoundingClientRect();
      const cx = nr.left + nr.width / 2 - r.left, cy = nr.top + nr.height / 2 - r.top;
      const R = p * grid.clientWidth * .22;
      g.fillStyle = '#151412';
      g.shadowColor = 'rgba(21, 20, 18, .55)';
      g.shadowBlur = R * .18;
      g.beginPath();
      edge.forEach((e, i) => {
        const a = i / edge.length * Math.PI * 2;
        const x = cx + Math.cos(a) * R * .62 * e, y = cy + Math.sin(a) * R * .62 * e;
        i ? g.lineTo(x, y) : g.moveTo(x, y);
      });
      g.closePath();
      g.fill();
      g.shadowBlur = 0;
      for (const d of dots) {
        g.globalAlpha = d.o * (1.1 - d.d * .8);
        g.beginPath();
        g.arc(cx + Math.cos(d.a) * d.d * R, cy + Math.sin(d.a) * d.d * R, d.s * (.5 + p * .5), 0, Math.PI * 2);
        g.fill();
      }
      g.strokeStyle = '#151412';
      for (const t of tendrils) {
        g.globalAlpha = .2;
        g.lineWidth = t.w * .8;
        g.beginPath();
        g.moveTo(cx + Math.cos(t.a) * R * .55, cy + Math.sin(t.a) * R * .55);
        g.lineTo(cx + Math.cos(t.a + .04) * R * t.l, cy + Math.sin(t.a + .04) * R * t.l);
        g.stroke();
      }
      g.globalAlpha = 1;
    };

    let p = 0, run = 0;
    const update = () => {
      items.forEach((li, i) => {
        const on = reduced || p > (i + .5) / (items.length + 1.5);
        li.classList.toggle('is-on', on);
        cellOf(li).classList.toggle('is-on', on);
      });
      nowCell.classList.toggle('is-hot', items[items.length - 1].classList.contains('is-on'));
      drawInk(reduced ? 1 : clamp((p - .45) / .5, 0, 1));
    };
    // opening the page plays the four years through: the squares fill in order, then the stain spreads
    document.addEventListener('view:change', () => {
      cancelAnimationFrame(run);
      p = 0;
      if (!onView('trayectoria')) { update(); return; }
      if (reduced) { p = 1; update(); return; }
      const t0 = performance.now();
      const step = (t) => {
        p = Math.min(1, (t - t0) / 2600);
        update();
        if (p < 1) run = requestAnimationFrame(step);
      };
      run = requestAnimationFrame(step);
    });
    addEventListener('resize', update);
    update();
  }

  /* ——— Contact: a night of drifting stars ——— */

  function contact() {
    const footer = document.querySelector('.contact');
    const canvas = footer.querySelector('.contact__stars');
    const g = canvas.getContext('2d');
    let W = 0, H = 0;
    const resize = () => {
      W = footer.clientWidth; H = footer.clientHeight;
      canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    };
    resize();
    addEventListener('resize', resize);
    const stars = Array.from({ length: phone ? 60 : 130 }, () => ({ x: Math.random(), y: Math.random(), l: rand(1, 6), v: rand(.004, .02), o: rand(.25, .85) }));
    const drawStars = (dt) => {
      g.setTransform(DPR, 0, 0, DPR, 0, 0);
      g.clearRect(0, 0, W, H);
      g.strokeStyle = '#efe5d2';
      g.lineCap = 'round';
      for (const s of stars) {
        s.x += s.v * dt; s.y += s.v * dt * .45;
        if (s.x > 1.02) { s.x = -.02; s.y = Math.random(); }
        if (s.y > 1.02) s.y = -.02;
        g.globalAlpha = s.o;
        g.lineWidth = 1.4;
        g.beginPath();
        g.moveTo(s.x * W, s.y * H);
        g.lineTo(s.x * W - s.l * .9, s.y * H - s.l * .4);
        g.stroke();
      }
    };

    if (reduced) { drawStars(0); return; }

    visibleLoop(footer, (dt) => { if (onView('contacto')) drawStars(dt); });
  }

  /* ——— Definitions: each underlined term opens an index card from an old dictionary ——— */

  // word, its pronunciation, the grammar line (etymology in brackets), the sense, and a figurative sense in Izan's voice
  const DEFS = {
    linux: [
      ['Linux', '/ˈli.nuks/', '(De Linus Torvalds, su creador, y Unix). m. Inform.', 'Núcleo de sistema operativo libre, escrito en 1991 y mejorado desde entonces por miles de personas que no se conocen. Sobre él funcionan la mayoría de los servidores del mundo.', 'Prueba de que algo hecho entre muchos puede ser más sólido que algo hecho por uno.'],
      ['Apache', '/aˈpa.tʃe/', 'm. Inform.', 'Servidor web de código abierto que atiende a quien llama a la puerta de un sitio y le entrega la página que ha pedido.', null],
    ],
    dominio: [
      ['Active Directory', '/ˈæk.tɪv daɪˈrek.tə.ri/', '(Del ingl. «directorio activo»). m. Inform.', 'Servicio de Microsoft que guarda quién es quién en una red: usuarios, equipos, grupos y lo que cada uno puede abrir.', 'El registro civil de una oficina.'],
      ['Samba', '/ˈsam.ba/', 'f. Inform.', 'Programa libre que enseña a Linux a hablar el idioma de las redes de Windows, hasta poder gobernar un dominio entero.', 'Entendimiento entre dos mundos que no se parecen. ‖ También, baile.'],
    ],
    cloudflare: [
      ['Cloudflare', '/ˈklaʊd.fleə/', '(Del ingl. cloud «nube» y flare «destello»). Inform.', 'Red repartida por todo el planeta que se interpone entre un sitio y quien lo visita para que llegue antes y llegue a salvo.', null],
      ['túnel', '/ˈtu.nel/', 'm. Inform.', 'Conexión que sale desde dentro del servidor hacia la red, de modo que el sitio se publica sin abrir ni un solo puerto.', 'Forma de estar presente sin dejar la puerta abierta.'],
    ],
    web: [
      ['Java', '/ˈdʒɑː.və/', '(Por la isla de Java, de donde venía el café). m. Inform.', 'Lenguaje de programación nacido en 1995 con una promesa: escribir una vez y ejecutar en cualquier parte.', null],
      ['HTML', '/ˈa.tʃe ˈte ˈe.me ˈe.le/', '(Sigla del ingl. HyperText Markup Language). m. Inform.', 'Lenguaje que da estructura a una página: dice qué es cada cosa.', null],
      ['CSS', '/θe ˈe.se ˈe.se/', '(Sigla del ingl. Cascading Style Sheets). f. Inform.', 'Hojas de estilo que dicen cómo se ve cada cosa.', 'Lo primero que se nota y lo último que se termina.'],
    ],
    entender: [
      ['entender', '/en.tenˈdeɾ/', '(Del lat. intendĕre «dirigir la atención hacia algo»). tr.', 'Llegar a ver cómo funciona algo por dentro, y no solo qué hace por fuera.', null],
      ['entender antes de tocar', '/en.tenˈdeɾ ˈan.tes ðe toˈkaɾ/', 'loc.', 'Costumbre de quien lee los registros antes de reiniciar, pregunta antes de suponer y escucha a la avería antes de arreglarla.', 'Paciencia aplicada.'],
    ],
  };

  function definitions() {
    const card = document.getElementById('definicion');
    if (!card) return;
    const body = card.querySelector('.definition__body');
    const tab = card.querySelector('.definition__tab');
    let current = null, closing = 0;
    const esc = (t) => t.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);

    const place = () => {
      if (!current) return;
      const r = current.getBoundingClientRect();
      const w = card.offsetWidth, h = card.offsetHeight, gap = 46; // room for the tab above the card
      const left = clamp(r.left, 16, innerWidth - w - 16);
      const below = r.bottom + gap + h < innerHeight || r.top < h + gap + 40;
      card.style.left = left + scrollX + 'px';
      card.style.top = (below ? r.bottom + gap : r.top - h - 16) + scrollY + 'px';
      card.classList.toggle('is-above', !below);
      card.style.setProperty('--tab-x', clamp(r.left + Math.min(r.width, 60) / 2 - left - 22, 18, w - 64) + 'px');
    };

    const close = (refocus) => {
      if (!current) return;
      const t = current;
      current = null;
      t.classList.remove('is-on');
      t.setAttribute('aria-expanded', 'false');
      card.classList.remove('is-open');
      document.dispatchEvent(new Event('definition:change'));
      clearTimeout(closing);
      closing = setTimeout(() => { if (!current) card.hidden = true; }, reduced ? 0 : 420);
      if (refocus) t.focus();
    };

    const open = (t) => {
      clearTimeout(closing);
      if (current) { current.classList.remove('is-on'); current.setAttribute('aria-expanded', 'false'); }
      current = t;
      const entries = (lang === 'es' ? DEFS : window.I18N.defs[lang])[t.dataset.def];
      tab.textContent = entries[0][0].charAt(0).toUpperCase();
      body.innerHTML = entries.map(([word, ipa, gram, sense, fig], i) => `
        <article class="entry">
          <h3 class="entry__word"${i ? '' : ' id="definicion-palabra"'}><span class="entry__head">${esc(word)}</span> <span class="entry__ipa">${esc(ipa)}</span></h3>
          <p class="entry__gram">${esc(gram)}</p>
          <p class="entry__sense">${esc(sense)}</p>
          ${fig ? `<p class="entry__fig"><i>fig.</i> ${esc(fig)}</p>` : ''}
        </article>`).join('');
      t.classList.add('is-on');
      t.setAttribute('aria-expanded', 'true');
      document.dispatchEvent(new Event('definition:change'));
      card.classList.remove('is-open');
      card.hidden = false;
      place();
      card.offsetWidth; // start the unfold from closed every time
      card.classList.add('is-open');
      card.focus({ preventScroll: true });
      // a tall card that runs off the bottom brings itself into view, no further than it needs
      const over = card.getBoundingClientRect().bottom - innerHeight + 24;
      if (over > 0) scrollBy({ top: over, behavior: reduced ? 'auto' : 'smooth' });
    };

    // delegated, because a language change rebuilds the paragraphs that hold the terms
    document.addEventListener('click', (e) => {
      const t = e.target.closest('.term[data-def]');
      if (t) { if (current === t) close(true); else open(t); return; }
      if (e.target.closest('.definition__close')) { close(true); return; }
      if (!card.contains(e.target)) close(false);
    });
    document.addEventListener('lang:change', () => close(false));
    document.addEventListener('view:change', () => close(false));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(true); });
    addEventListener('resize', place);
  }

  /* ——— Languages: EN / ES / CA, written in index.html (ES) and i18n.js (EN, CA) ——— */

  function i18n() {
    const T = window.I18N;
    if (!T) return;
    const attrs = [['data-i18n', 'innerHTML'], ['data-i18n-alt', 'alt'], ['data-i18n-label', 'aria-label'], ['data-i18n-href', 'href']];
    // Spanish is read from the page as it was served, so it is never written twice
    const es = {
      'meta.title': document.title,
      'meta.description': document.querySelector('meta[name="description"]').content,
    };
    attrs.forEach(([a, prop]) => document.querySelectorAll(`[${a}]`).forEach((el) => {
      es[el.getAttribute(a)] = prop === 'innerHTML' ? el.innerHTML : el.getAttribute(prop);
    }));
    const opts = [...document.querySelectorAll('.lang__opt')];

    const set = (next, quiet) => {
      if (!T[next] && next !== 'es') next = 'es';
      lang = next;
      const dict = next === 'es' ? es : T[next];
      const get = (k) => dict[k] ?? es[k];
      attrs.forEach(([a, prop]) => document.querySelectorAll(`[${a}]`).forEach((el) => {
        const v = get(el.getAttribute(a));
        if (v == null) return;
        if (prop === 'innerHTML') { if (el.innerHTML !== v) el.innerHTML = v; } else el.setAttribute(prop, v);
      }));
      document.documentElement.lang = next;
      document.title = get('meta.title');
      document.querySelector('meta[name="description"]').content = get('meta.description');
      opts.forEach((o) => o.setAttribute('aria-pressed', String(o.dataset.lang === next)));
      try { localStorage.setItem('pf-lang-v2', next); } catch (e) { /* private mode */ }
      if (!quiet) document.dispatchEvent(new Event('lang:change'));
    };

    opts.forEach((o) => o.addEventListener('click', () => { if (o.dataset.lang !== lang) set(o.dataset.lang); }));

    // a saved choice wins; otherwise a Catalan or English browser is met in its own language
    // English unless the visitor has picked another language here before
    let first = 'en';
    try { first = localStorage.getItem('pf-lang-v2') || 'en'; } catch (e) { first = 'en'; }
    set(first, true);
  }

  /* ——— Theme: light paper or dark paper, remembered; the first visit follows the system ——— */

  function theme() {
    const btn = document.querySelector('.theme');
    const meta = document.querySelector('meta[name="theme-color"]');
    const apply = (t) => {
      document.documentElement.dataset.theme = t;
      btn.setAttribute('aria-pressed', String(t === 'dark'));
      meta.content = t === 'dark' ? '#2c2620' : '#EFE5D2';
    };
    apply(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
    btn.addEventListener('click', () => {
      const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      apply(t);
      try { localStorage.setItem('pf-theme', t); } catch (e) { /* private mode */ }
    });
  }

  /* ——— Light: one lamp the pointer carries; every shadow on the page leans away from it ——— */

  function light() {
    // the light is set on the few things that cast a moving shadow, not on the root: a root variable
    // would make the browser restyle every element of the page on every frame the mouse moves
    const lit = [...document.querySelectorAll('.work__plates .plate, .plate--inline, .btn, .definition')];
    let tx = LIGHT.x, ty = LIGHT.y, raf = 0, skip = false;
    const paint = () => {
      // shadows only need to keep up with the eye, not the display: repaint them every other frame
      skip = !skip;
      if (skip) { raf = requestAnimationFrame(paint); return; }
      LIGHT.x += (tx - LIGHT.x) * .15;
      LIGHT.y += (ty - LIGHT.y) * .15;
      const x = LIGHT.x.toFixed(3), y = LIGHT.y.toFixed(3);
      lit.forEach((el) => { el.style.setProperty('--lx', x); el.style.setProperty('--ly', y); });
      raf = Math.abs(tx - LIGHT.x) + Math.abs(ty - LIGHT.y) > .004 ? requestAnimationFrame(paint) : 0;
    };
    const aim = (x, y) => { tx = x; ty = y; if (!raf) raf = requestAnimationFrame(paint); };
    if (reduced) return;
    // a pointer is the lamp: shadows fall away from it, always a little downward
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      aim((.5 - e.clientX / innerWidth) * 2, .35 + (.5 - e.clientY / innerHeight) * 1.1);
    }, { passive: true });
    // on a phone there is no pointer, so the lamp swings slowly as the page scrolls
    if (matchMedia('(pointer: coarse)').matches) {
      addEventListener('scroll', () => aim(Math.sin(scrollY / 520) * .7, .55 + Math.cos(scrollY / 700) * .25), { passive: true });
    }
  }

  /* ——— Ink: the letters' edges boil on a three-frame loop, like stop-motion ——— */

  // Only the big name (when it is on screen) and the small logo boil; the headings keep one still
  // impression of ink, because re-drawing turbulence across every heading costs more than it shows.
  function ink() {
    if (reduced) return;
    const big = [...document.querySelectorAll('#ink-lg .ink-noise')];
    const small = [...document.querySelectorAll('#ink-sm .ink-noise')];
    const seeds = (list) => list.map((n) => Number(n.getAttribute('seed')));
    const bigSeeds = seeds(big), smallSeeds = seeds(small);
    let frame = 0;
    setInterval(() => {
      if (document.hidden) return;
      frame = (frame + 1) % 3;
      if (onView('top') || onView('contacto')) big.forEach((n, i) => n.setAttribute('seed', bigSeeds[i] + frame * 11));
      small.forEach((n, i) => n.setAttribute('seed', smallSeeds[i] + frame * 11));
    }, 125);
  }

  theme();
  i18n();
  light();
  ink();
  definitions();
  leanI();
  hero();
  nav();
  rise();
  wordfield();
  work();
  path();
  contact();
  views();
})();
