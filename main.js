(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);

  const yr = $('#yr');
  if (yr) yr.textContent = new Date().getFullYear();

  /* Language: Google Translate (same as the SSP site). Hindi is the page language. */
  const LANGS = [["hi","हिन्दी"],["en","English"],["bn","বাংলা"],["mr","मराठी"],["te","తెలుగు"],["ta","தமிழ்"],["gu","ગુજરાતી"],["ur","اردو"],["kn","ಕನ್ನಡ"],["or","ଓଡ଼ିଆ"],["ml","മലയാളം"],["pa","ਪੰਜਾਬੀ"],["as","অসমীয়া"],["mai","मैथिली"],["bho","भोजपुरी"],["awa","अवधी"],["mwr","मारवाड़ी"],["sa","संस्कृतम्"],["ne","नेपाली"],["sd","سنڌي"],["doi","डोगरी"],["gom","कोंकणी"],["sat","ᱥᱟᱱᱛᱟᱲᱤ"],["mni-Mtei","ꯃꯤꯇꯩꯂꯣꯟ"],["lus","Mizo"],["kha","Khasi"],["trp","Kokborok"],["tcy","ತುಳು"]];
  const sel = $('#lang');
  const cur = (document.cookie.match(/(?:^|;\s*)googtrans=\/[^/;]*\/([^;]+)/) || [])[1] || 'hi';
  if (sel) {
    sel.innerHTML = LANGS.map(([c, n]) => `<option value="${c}">${n}</option>`).join('');
    sel.value = LANGS.some(([c]) => c === cur) ? cur : 'hi';
    sel.addEventListener('change', () => {
      const host = location.hostname.replace(/^www\./, '');
      const hi = sel.value === 'hi';
      const val = hi ? '' : `/hi/${sel.value}`, exp = hi ? '; expires=Thu, 01 Jan 1970 00:00:00 GMT' : '';
      document.cookie = `googtrans=${val}; path=/${exp}`;
      document.cookie = `googtrans=${val}; path=/; domain=.${host}${exp}`;
      location.reload();
    });
  }
  if (cur !== 'hi') {
    window.gtInit = () => new google.translate.TranslateElement({ pageLanguage: 'hi', autoDisplay: false }, 'gt-el');
    const s = document.createElement('script');
    s.src = 'https://translate.google.com/translate_a/element.js?cb=gtInit';
    document.body.appendChild(s);
  }

  /* Nav background + scroll progress bar */
  const nav = $('#nav'), bar = $('.progress');
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    nav.classList.toggle('scrolled', y > 40);
    bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* Mobile menu */
  const btn = $('.menu-btn'), links = $('#links');
  const setMenu = open => {
    nav.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open);
    document.body.classList.toggle('menu-open', open);
  };
  btn.addEventListener('click', () => setMenu(btn.getAttribute('aria-expanded') !== 'true'));
  links.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); btn.focus(); }
  });
  matchMedia('(min-width: 901px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

  /* Reveal on scroll (threshold 0 so very tall blocks like the form still fire) */
  const io = new IntersectionObserver(entries => {
    for (const en of entries) if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
  }, { threshold: 0, rootMargin: '0px 0px -10% 0px' });
  document.querySelectorAll('.reveal, .draw').forEach(el => io.observe(el));

  /* Mandala: rings of petals drawn as rotated ellipses */
  const NS = 'http://www.w3.org/2000/svg';
  const mandala = $('#mandala');
  const el = (tag, attrs, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    parent.appendChild(n);
    return n;
  };
  if (mandala) {
    const base = { fill: 'none', stroke: 'url(#g-gold)', 'stroke-width': 1 };
    [[12, 190, 60, 22], [16, 130, 40, 15], [24, 80, 22, 8]].forEach(([n, r, rx, ry], i) => {
      const g = el('g', base, mandala);
      if (i === 1) g.setAttribute('class', 'r2');
      for (let k = 0; k < n; k++) el('ellipse', { cx: r, cy: 0, rx, ry, transform: `rotate(${(360 / n) * k})` }, g);
    });
    el('circle', { ...base, r: 210 }, mandala);
    el('circle', { ...base, r: 40 }, mandala);
  }

  /* Rising embers in the hero */
  const cv = $('#embers');
  if (cv && !reduce) {
    const ctx = cv.getContext('2d');
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 32;
    const sc = sprite.getContext('2d');
    const grad = sc.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, 'rgba(255,230,160,1)');
    grad.addColorStop(.35, 'rgba(255,150,40,.8)');
    grad.addColorStop(1, 'rgba(255,120,20,0)');
    sc.fillStyle = grad;
    sc.fillRect(0, 0, 32, 32);

    let w = 0, h = 0, raf = 0, t = 0;
    const parts = [];
    const spawn = (p, anywhere) => {
      p.x = Math.random() * w;
      p.y = anywhere ? Math.random() * h : h + 20;
      p.vy = .3 + Math.random() * .9;
      p.s = 4 + Math.random() * 10;
      p.a = .35 + Math.random() * .6;
      p.ph = Math.random() * Math.PI * 2;
      return p;
    };
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(90, Math.round(w / 12));
      while (parts.length < n) parts.push(spawn({}, true));
      parts.length = n;
    };
    const tick = () => {
      t += .016;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      for (const p of parts) {
        p.y -= p.vy;
        const x = p.x + Math.sin(t + p.ph) * 12;
        const fade = Math.min(1, p.y / (h * .35));
        if (p.y < -20) spawn(p, false);
        ctx.globalAlpha = Math.max(0, p.a * fade);
        ctx.drawImage(sprite, x - p.s / 2, p.y - p.s / 2, p.s, p.s);
      }
      raf = requestAnimationFrame(tick);
    };
    resize();
    new ResizeObserver(resize).observe(cv);
    // Only animate while the hero is on screen
    new IntersectionObserver(([en]) => {
      cancelAnimationFrame(raf);
      if (en.isIntersecting) raf = requestAnimationFrame(tick);
    }).observe(cv);
  }

  /* Card spotlight + tilt (mouse/trackpad only) */
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.card').forEach(card => {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.setProperty('--mx', `${x * 100}%`);
        card.style.setProperty('--my', `${y * 100}%`);
        if (!reduce) card.style.transform = `perspective(900px) rotateX(${(.5 - y) * 6}deg) rotateY(${(x - .5) * 8}deg) translateY(-4px)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }

  /* When the form moves to its next page, bring its top back into view */
  const f = $('#form');
  if (f) {
    let loads = 0;
    f.addEventListener('load', () => {
      f.classList.toggle('tall', ++loads > 1); // page 2 is taller than page 1
      if (loads > 1 && f.getBoundingClientRect().top < 0) f.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    });
  }
})();
