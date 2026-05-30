/* ============================================================
   RAHUL.OJHA — interactions
   ============================================================ */
(function () {
  'use strict';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Custom cursor (dot + lagging ring) ---------- */
  const dot = document.querySelector('.cursor-dot');
  const ring = document.querySelector('.cursor-ring');
  if (dot && ring && window.matchMedia('(hover: hover)').matches) {
    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let rx = mx, ry = my;
    window.addEventListener('mousemove', (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.left = mx + 'px';
      dot.style.top = my + 'px';
    });
    function loop() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ring.style.left = rx + 'px';
      ring.style.top = ry + 'px';
      requestAnimationFrame(loop);
    }
    loop();
    const hoverSel = 'a, button, .btn, .svc, .info-card, .chip, .cert, .nav-cta';
    document.querySelectorAll(hoverSel).forEach((el) => {
      el.addEventListener('mouseenter', () => ring.classList.add('hover'));
      el.addEventListener('mouseleave', () => ring.classList.remove('hover'));
    });
  }

  /* ---------- Navbar scrolled state ---------- */
  const nav = document.getElementById('nav');
  const onScroll = () => {
    if (window.scrollY > 30) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Typewriter ---------- */
  const phrases = [
    'LLM Agent Engineer',
    'AI Freelancer',
    'Multi-Agent Architect',
    'RAG Systems Builder'
  ];
  const typed = document.getElementById('typed');
  if (typed) {
    let p = 0, c = 0, deleting = false;
    function tick() {
      const word = phrases[p];
      if (!deleting) {
        c++;
        typed.textContent = word.slice(0, c);
        if (c === word.length) { deleting = true; return setTimeout(tick, 1500); }
      } else {
        c--;
        typed.textContent = word.slice(0, c);
        if (c === 0) { deleting = false; p = (p + 1) % phrases.length; return setTimeout(tick, 320); }
      }
      setTimeout(tick, deleting ? 45 : 80);
    }
    if (reduced) { typed.textContent = phrases[0]; }
    else tick();
  }

  /* ---------- Counter animation ---------- */
  function runCounter(el) {
    const target = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const suffix = el.dataset.suffix || '';
    const dur = 1400;
    const start = performance.now();
    function step(now) {
      const t = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = target * eased;
      el.textContent = val.toFixed(decimals) + suffix;
      if (t < 1) requestAnimationFrame(step);
      else el.textContent = target.toFixed(decimals) + suffix;
    }
    requestAnimationFrame(step);
  }

  /* ---------- Scroll reveal + stagger + timeline + counters ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.classList.add('in');

      // stagger chips inside a revealed group
      const chips = el.querySelectorAll('[data-stagger] .chip');
      chips.forEach((chip, i) => {
        chip.style.opacity = '0';
        chip.style.transform = 'translateX(-26px)';
        chip.style.transition = 'opacity .5s var(--ease), transform .5s var(--ease)';
        setTimeout(() => {
          chip.style.opacity = '1';
          chip.style.transform = 'none';
        }, 60 + i * 55);
      });

      // counters
      el.querySelectorAll('[data-count]').forEach(runCounter);

      io.unobserve(el);
    });
  }, { threshold: 0.18, rootMargin: '0px 0px -8% 0px' });

  document.querySelectorAll('.reveal, .reveal-l, .tl-item').forEach((el) => io.observe(el));

  // counters may live in the hero (above the fold) — kick them after load too
  window.addEventListener('load', () => {
    document.querySelectorAll('.hero [data-count]').forEach((el) => {
      if (el.textContent === '0' || el.textContent === '0.0') runCounter(el);
    });
  });
})();
