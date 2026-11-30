const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const EMAIL = 'trushna.kundale@gmail.com';

  // 1. Theme toggle (remembers choice when the browser allows it)
  const root = document.documentElement;
  try { const t = localStorage.getItem('theme'); if (t) root.dataset.theme = t; } catch (e) {}
  document.getElementById('theme').addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
    if (window.__netColors) window.__netColors();
  });

  // 2. Name reveal: split into letters and stagger once on load
  document.querySelectorAll('#name .word').forEach((w, wi) => {
    [...w.dataset.text].forEach((c, i) => {
      const s = document.createElement('span');
      s.className = 'ch'; s.textContent = c; s.setAttribute('aria-hidden', 'true');
      s.style.animationDelay = (wi * 0.28 + i * 0.045 + 0.1) + 's';
      w.appendChild(s);
    });
  });

  // 3. Typing effect for the role line
  (() => {
    const el = document.getElementById('role');
    const phrases = ['Full-stack developer', 'AI & ML student', 'IT trainer'];
    if (reduce) { el.textContent = phrases[0]; return; }
    let i = 0, j = 0, del = false, started = false;
    setTimeout(() => { started = true; }, 2000);
    (function tick() {
      if (!started) return setTimeout(tick, 100);
      const p = phrases[i];
      el.textContent = p.slice(0, j);
      if (!del && j === p.length) { del = true; return setTimeout(tick, 1600); }
      if (del && j === 0) { del = false; i = (i + 1) % phrases.length; }
      j += del ? -1 : 1;
      setTimeout(tick, del ? 35 : 70);
    })();
  })();

  // 4. Neural-network canvas
  (() => {
    const canvas = document.getElementById('net');
    const ctx = canvas.getContext('2d');
    const hero = canvas.parentElement;
    let w, h, pts = [], running = true, A = '138,151,255', B = '255,179,71';
    const mouse = { x: -9999, y: -9999 };
    const LINK = 130, REACH = 170;

    function colors() {
      const cs = getComputedStyle(root);
      A = cs.getPropertyValue('--net-a').trim().replace(/\s/g, '');
      B = cs.getPropertyValue('--net-b').trim().replace(/\s/g, '');
      draw();
    }
    window.__netColors = colors;

    function resize() {
      const r = hero.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width; h = r.height;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(95, (w * h) / 15000));
      pts = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - .5) * .32, vy: (Math.random() - .5) * .32,
        r: 1.3 + Math.random() * 1.6, hot: Math.random() < .09
      }));
      colors();
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        for (let j = i + 1; j < pts.length; j++) {
          const b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < LINK) {
            ctx.strokeStyle = `rgba(${A},${(1 - d / LINK) * .4})`;
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        const dm = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (dm < REACH) {
          ctx.strokeStyle = `rgba(${B},${(1 - dm / REACH) * .7})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
        ctx.fillStyle = `rgb(${a.hot ? B : A})`;
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fill();
      }
    }
    function step() {
      if (running) {
        for (const p of pts) {
          p.x += p.vx; p.y += p.vy;
          if (p.x < 0 || p.x > w) p.vx *= -1;
          if (p.y < 0 || p.y > h) p.vy *= -1;
          const dx = mouse.x - p.x, dy = mouse.y - p.y, d = Math.hypot(dx, dy);
          if (d < REACH && d > 1) { p.x += (dx / d) * .35; p.y += (dy / d) * .35; }
        }
        draw();
      }
      requestAnimationFrame(step);
    }
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });
    new IntersectionObserver(([e]) => { running = e.isIntersecting; }).observe(hero);
    addEventListener('resize', resize);
    resize();
    if (!reduce) requestAnimationFrame(step);
  })();

  // 5. Photo 3D tilt with moving glare
  (() => {
    const stage = document.getElementById('stage');
    const photo = document.getElementById('photo');
    if (reduce || !finePointer) return;
    stage.addEventListener('pointermove', e => {
      const r = stage.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      photo.style.setProperty('--ry', ((x - .5) * 16) + 'deg');
      photo.style.setProperty('--rx', ((.5 - y) * 16) + 'deg');
      photo.style.setProperty('--gx', (x * 100) + '%');
      photo.style.setProperty('--gy', (y * 100) + '%');
      photo.style.setProperty('--go', 1);
    });
    stage.addEventListener('pointerleave', () => {
      photo.style.setProperty('--rx', '0deg'); photo.style.setProperty('--ry', '0deg'); photo.style.setProperty('--go', 0);
    });
  })();

  // 6. Cursor spotlight (desktop only)
  (() => {
    if (reduce || !finePointer) return;
    const s = document.getElementById('spot');
    addEventListener('pointermove', e => {
      s.style.transform = `translate(${e.clientX - 260}px, ${e.clientY - 260}px)`;
      s.style.opacity = 1;
    });
    document.addEventListener('pointerleave', () => { s.style.opacity = 0; });
  })();

  // 7. Scroll progress bar
  (() => {
    const bar = document.getElementById('bar');
    const update = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    };
    addEventListener('scroll', update, { passive: true }); update();
  })();

  // 8. Reveal on scroll
  (() => {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: .15 });
    document.querySelectorAll('.reveal').forEach(el => io.observe(el));
  })();

  // 9. Active nav link while scrolling
  (() => {
    const links = [...document.querySelectorAll('.nav a.link')];
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section').forEach(s => io.observe(s));
  })();

  // 10. Project rows: one open at a time
  document.querySelectorAll('.project button').forEach(btn => {
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') === 'true';
      document.querySelectorAll('.project button').forEach(b => {
        b.setAttribute('aria-expanded', 'false');
        document.getElementById(b.getAttribute('aria-controls')).classList.remove('open');
      });
      if (!open) {
        btn.setAttribute('aria-expanded', 'true');
        document.getElementById(btn.getAttribute('aria-controls')).classList.add('open');
      }
    });
  });

  // 11. Certificates: filters and gallery dialog with next / previous
  (() => {
    const dlg = document.getElementById('certDialog');
    const img = document.getElementById('dlgImg'), msg = document.getElementById('dlgMsg');
    const title = document.getElementById('dlgTitle'), desc = document.getElementById('dlgDesc'), count = document.getElementById('dlgCount');
    const cards = [...document.querySelectorAll('.cert-card')];
    const filters = [...document.querySelectorAll('.filters button')];
    let shown = [], idx = 0;

    filters.forEach(f => f.addEventListener('click', () => {
      filters.forEach(x => x.setAttribute('aria-pressed', x === f ? 'true' : 'false'));
      const cat = f.dataset.filter;
      cards.forEach(c => { c.hidden = !(cat === 'all' || c.dataset.cat === cat); });
      cards.filter(c => !c.hidden).forEach((c, i) => {
        c.classList.remove('pop'); void c.offsetWidth;
        c.style.animationDelay = (i * 60) + 'ms';
        c.classList.add('pop');
      });
    }));

    function show(i) {
      idx = (i + shown.length) % shown.length;
      const c = shown[idx];
      msg.textContent = ''; img.style.display = '';
      img.onerror = () => { img.style.display = 'none'; msg.textContent = 'This certificate image could not be loaded.'; };
      img.alt = c.dataset.title + ' certificate';
      img.src = c.querySelector('img').src;
      title.textContent = c.dataset.title;
      desc.textContent = c.dataset.desc;
      count.textContent = (idx + 1) + ' / ' + shown.length;
    }
    cards.forEach(c => c.addEventListener('click', () => {
      shown = cards.filter(x => !x.hidden);
      show(shown.indexOf(c));
      dlg.showModal();
    }));
    document.getElementById('dlgPrev').addEventListener('click', () => show(idx - 1));
    document.getElementById('dlgNext').addEventListener('click', () => show(idx + 1));
    dlg.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
    dlg.querySelector('.dlg-close').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  })();

  // 11b. Back-to-top button with a scroll progress ring
  (() => {
    const btn = document.getElementById('toTop'), ring = btn.querySelector('.ring');
    const C = 131.95;
    const upd = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      ring.style.strokeDashoffset = C * (1 - (max > 0 ? scrollY / max : 0));
      btn.classList.toggle('show', scrollY > 600);
    };
    addEventListener('scroll', upd, { passive: true }); upd();
    btn.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));
  })();

  // 11c. Footer clock (India time)
  (() => {
    const el = document.getElementById('clock');
    const fmt = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' });
    const tick = () => { el.textContent = 'Local time in Chhatrapati Sambhajinagar: ' + fmt.format(new Date()); };
    tick(); setInterval(tick, 30000);
  })();

  // 11d. Mobile menu
  (() => {
    const btn = document.getElementById('menuBtn'), menu = document.getElementById('mobileMenu');
    const set = o => {
      menu.classList.toggle('open', o);
      btn.setAttribute('aria-expanded', String(o));
      btn.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
    };
    btn.addEventListener('click', () => set(!menu.classList.contains('open')));
    menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => set(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
    addEventListener('resize', () => { if (innerWidth > 760) set(false); });
  })();

  // 18. Stagger helpers for skills and project tags
  document.querySelectorAll('.skills ul, .tags').forEach(ul => [...ul.children].forEach((li, i) => li.style.setProperty('--i', i)));

  // 19. Section lines draw in when a section is reached
  (() => {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } }), { threshold: .08 });
    document.querySelectorAll('main section').forEach(sec => io.observe(sec));
  })();

  // 20. Headings: words rise out of a mask
  (() => {
    const heads = document.querySelectorAll('section h2');
    heads.forEach(h => {
      const text = h.textContent.trim();
      h.setAttribute('aria-label', text);
      h.textContent = '';
      text.split(/\s+/).forEach((w, i, arr) => {
        const o = document.createElement('span'); o.className = 'hw'; o.setAttribute('aria-hidden', 'true');
        const n = document.createElement('span'); n.textContent = w; n.style.setProperty('--w', i);
        o.appendChild(n); h.appendChild(o);
        if (i < arr.length - 1) h.appendChild(document.createTextNode(' '));
      });
    });
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('words-in'); io.unobserve(e.target); } }), { threshold: .3 });
    heads.forEach(h => io.observe(h));
  })();

  // 21. About text lights up word by word as you scroll
  (() => {
    const paras = [...document.querySelectorAll('#about .prose > p')];
    const data = paras.map(p => {
      const words = p.textContent.split(/\s+/).filter(Boolean);
      p.textContent = '';
      const spans = words.map((w, i) => {
        const s = document.createElement('span'); s.className = 'w'; s.textContent = w; p.appendChild(s);
        if (i < words.length - 1) p.appendChild(document.createTextNode(' '));
        return s;
      });
      return { p, spans, on: 0 };
    });
    if (reduce) { data.forEach(d => d.spans.forEach(sp => sp.classList.add('on'))); return; }
    const upd = () => {
      const vh = innerHeight;
      data.forEach(d => {
        const r = d.p.getBoundingClientRect();
        const prog = Math.min(1, Math.max(0, (vh * .9 - r.top) / (vh * .35 + r.height)));
        const n = Math.round(prog * d.spans.length);
        if (n === d.on) return;
        d.spans.forEach((sp, i) => sp.classList.toggle('on', i < n));
        d.on = n;
      });
    };
    addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  })();

  // 22. Count-up numbers
  (() => {
    const nums = [...document.querySelectorAll('[data-count]')];
    const run = el => {
      const end = +el.dataset.count, suf = el.dataset.suffix || '';
      if (reduce) { el.textContent = end + suf; return; }
      const t0 = performance.now(), dur = 1500;
      (function f(t) {
        const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        el.textContent = Math.round(end * e) + suf;
        if (k < 1) requestAnimationFrame(f);
      })(t0);
    };
    if (!reduce) nums.forEach(n => { n.textContent = '0' + (n.dataset.suffix || ''); });
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } }), { threshold: .6 });
    nums.forEach(n => io.observe(n));
  })();

  // 23. Timeline: the line draws while you scroll and each dot lights up
  (() => {
    const tl = document.querySelector('.timeline'); if (!tl) return;
    const fill = document.createElement('span'); fill.className = 'tl-fill'; tl.appendChild(fill);
    const items = [...tl.children].filter(el => el.tagName === 'LI');
    const upd = () => {
      const r = tl.getBoundingClientRect(), mark = innerHeight * .62;
      const full = Math.max(0, r.height - 20);
      fill.style.height = (reduce ? full : Math.min(full, Math.max(0, mark - (r.top + 10)))) + 'px';
      items.forEach(li => li.classList.toggle('lit', reduce || li.getBoundingClientRect().top + 10 < mark));
    };
    addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  })();

  // 24. Parallax orbs behind the page
  (() => {
    if (reduce) return;
    let queued = false;
    const set = () => { root.style.setProperty('--py', scrollY); queued = false; };
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(set); } }, { passive: true });
    set();
  })();

  // 25. Marquees speed up with your scroll and reverse when you scroll up
  (() => {
    if (reduce) return;
    const els = [...document.querySelectorAll('.vmarquee')];
    if (!els.length) return;
    root.classList.add('js-marquee');
    const items = els.map(el => ({ el, track: el.querySelector('.track'), x: 0, half: 0, vis: true, base: parseFloat(el.dataset.v || '.6'), dir: parseFloat(el.dataset.dir || '-1') }));
    const measure = () => items.forEach(i => { i.half = i.track.scrollWidth / 2; });
    measure(); addEventListener('resize', measure); addEventListener('load', measure);
    items.forEach(i => new IntersectionObserver(([e]) => { i.vis = e.isIntersecting; }).observe(i.el));
    let last = scrollY, vel = 0;
    (function loop() {
      const dy = scrollY - last; last = scrollY;
      vel += (dy - vel) * .1;
      items.forEach(i => {
        if (!i.vis || !i.half) return;
        i.x += i.dir * (i.base + Math.abs(vel) * .35) * (vel < -0.5 ? -1 : 1);
        if (i.x <= -i.half) i.x += i.half;
        if (i.x > 0) i.x -= i.half;
        i.track.style.transform = `translate3d(${i.x}px, 0, 0)`;
      });
      requestAnimationFrame(loop);
    })();
  })();

  // 18b. Portrait certificate: blurred copy of itself fills the thumbnail
  document.querySelectorAll('.cert-card.portrait .cc-thumb').forEach(t => {
    const i = t.querySelector('img'); if (i) t.style.setProperty('--bg', 'url("' + i.src + '")');
  });

  // 12. Intro curtain: lifts after load, then hero animations start
  (() => {
    const c = document.getElementById('curtain');
    const go = () => { root.classList.add('ready'); c.classList.add('done'); };
    if (reduce) { root.classList.add('ready'); c.remove(); return; }
    addEventListener('load', () => setTimeout(go, 900));
    setTimeout(go, 2500); // safety net
  })();

  // 13. Custom cursor ring (desktop only)
  (() => {
    if (reduce || !finePointer) return;
    const ring = document.getElementById('cursor');
    let x = 0, y = 0, tx = 0, ty = 0;
    addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; ring.style.opacity = 1; });
    document.documentElement.addEventListener('mouseleave', () => { ring.style.opacity = 0; });
    (function loop() {
      x += (tx - x) * .18; y += (ty - y) * .18;
      ring.style.transform = `translate(${x}px, ${y}px)`;
      requestAnimationFrame(loop);
    })();
    document.querySelectorAll('a, button, input, textarea').forEach(el => {
      el.addEventListener('pointerenter', () => ring.classList.add('big'));
      el.addEventListener('pointerleave', () => ring.classList.remove('big'));
    });
  })();

  // 14. Magnetic buttons (desktop only)
  (() => {
    if (reduce || !finePointer) return;
    document.querySelectorAll('.btn').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * .25;
        const y = (e.clientY - r.top - r.height / 2) * .35;
        b.style.transform = `translate(${x}px, ${y}px)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  })();

  // 15. Glow border follows the pointer on cards
  document.querySelectorAll('.glow').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      el.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  // 16. Copy email with a small confirmation toast
  (() => {
    const toast = document.getElementById('toast');
    let id;
    const show = t => {
      toast.textContent = t; toast.classList.add('show');
      clearTimeout(id); id = setTimeout(() => toast.classList.remove('show'), 2200);
    };
    document.getElementById('copyEmail').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(EMAIL); show('Email copied'); }
      catch (e) { show(EMAIL); }
    });
  })();

  // 17. Contact form opens the visitor's email app with the message filled in
  document.getElementById('contactForm').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, note = document.getElementById('formNote');
    if (!f.name.value.trim() || !f.email.value.trim() || !f.message.value.trim()) {
      note.textContent = 'Please fill in your name, email and message.'; return;
    }
    const subject = encodeURIComponent('Portfolio message from ' + f.name.value.trim());
    const body = encodeURIComponent(f.message.value.trim() + '\n\nFrom: ' + f.name.value.trim() + ' (' + f.email.value.trim() + ')');
    note.textContent = 'Opening your email app...';
    location.href = 'mailto:' + EMAIL + '?subject=' + subject + '&body=' + body;
  });
