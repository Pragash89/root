/* ==========================================================================
   ROOT — Digital Agency
   Vanilla JS: preloader, nav, mobile menu, cursor, magnetic buttons,
   canvas network background, scroll reveals, counters, contact form.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------------- PRELOADER ---------------- */
  const preloader = document.getElementById('preloader');
  window.addEventListener('load', () => {
    setTimeout(() => preloader.classList.add('loaded'), 400);
  });
  // fallback in case load event already fired / is slow
  setTimeout(() => preloader && preloader.classList.add('loaded'), 2200);

  /* ---------------- YEAR ---------------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------------- NAVBAR SCROLL STATE ---------------- */
  const navbar = document.getElementById('navbar');
  const onScroll = () => {
    if (window.scrollY > 40) navbar.classList.add('scrolled');
    else navbar.classList.remove('scrolled');
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------------- ACTIVE NAV LINK ON SCROLL ---------------- */
  const sections = document.querySelectorAll('main section[id]');
  const navLinkMap = new Map();
  document.querySelectorAll('.nav-link').forEach(link => {
    const id = link.getAttribute('href').replace('#', '');
    navLinkMap.set(id, link);
  });
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const link = navLinkMap.get(entry.target.id);
      if (!link) return;
      if (entry.isIntersecting) {
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active-link'));
        link.classList.add('active-link');
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
  sections.forEach(sec => navObserver.observe(sec));

  /* ---------------- MOBILE MENU ---------------- */
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');

  function closeMobileMenu() {
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    mobileMenu.classList.remove('open');
    document.body.style.overflow = '';
  }
  function toggleMobileMenu() {
    const isOpen = mobileMenu.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }
  hamburger.addEventListener('click', toggleMobileMenu);
  mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMobileMenu));
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMobileMenu();
  });

  /* ---------------- CUSTOM CURSOR ---------------- */
  const cursorDot = document.querySelector('.cursor-dot');
  const cursorRing = document.querySelector('.cursor-ring');
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (isFinePointer && cursorDot && cursorRing) {
    let mouseX = 0, mouseY = 0, ringX = 0, ringY = 0;
    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX; mouseY = e.clientY;
      cursorDot.style.left = mouseX + 'px';
      cursorDot.style.top = mouseY + 'px';
    });
    (function animateRing() {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      cursorRing.style.left = ringX + 'px';
      cursorRing.style.top = ringY + 'px';
      requestAnimationFrame(animateRing);
    })();

    document.querySelectorAll('a, button, input, textarea').forEach(el => {
      el.addEventListener('mouseenter', () => cursorRing.classList.add('ring-active'));
      el.addEventListener('mouseleave', () => cursorRing.classList.remove('ring-active'));
    });
  }

  /* ---------------- MAGNETIC BUTTONS ---------------- */
  if (isFinePointer) {
    document.querySelectorAll('.btn-magnetic').forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const relX = e.clientX - rect.left - rect.width / 2;
        const relY = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${relX * 0.22}px, ${relY * 0.35}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = 'translate(0, 0)';
      });
    });
  }

  /* ---------------- SCROLL REVEAL (fade-up) ---------------- */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

  document.querySelectorAll('.fade-up').forEach(el => revealObserver.observe(el));

  /* ---------------- STAT CARD BARS ---------------- */
  document.querySelectorAll('.stat-card').forEach(card => {
    const bar = card.querySelector('.stat-card-bar span');
    if (bar) card.style.setProperty('--w', bar.style.width);
    const barObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          barObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    barObserver.observe(card);
  });

  /* ---------------- TIMELINE FILL ---------------- */
  const timelineItems = document.querySelectorAll('.timeline-item');
  const timelineFill = document.querySelector('.timeline-line-fill');
  if (timelineItems.length && timelineFill) {
    const timelineObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) entry.target.classList.add('in-view');
      });
      const inViewCount = document.querySelectorAll('.timeline-item.in-view').length;
      const pct = (inViewCount / timelineItems.length) * 100;
      timelineFill.style.setProperty('--fill', pct + '%');
    }, { threshold: 0.5 });
    timelineItems.forEach(item => timelineObserver.observe(item));
  }

  /* ---------------- COUNT-UP NUMBERS ---------------- */
  const countEls = document.querySelectorAll('[data-count]');
  const countObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.getAttribute('data-count'), 10) || 0;
      const duration = 1400;
      const start = performance.now();
      function tick(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(eased * target);
        if (progress < 1) requestAnimationFrame(tick);
        else el.textContent = target;
      }
      requestAnimationFrame(tick);
      countObserver.unobserve(el);
    });
  }, { threshold: 0.6 });
  countEls.forEach(el => countObserver.observe(el));

  /* ---------------- CONTACT FORM ---------------- */
  const contactForm = document.getElementById('contactForm');
  const formNote = document.getElementById('formNote');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(contactForm);
      const name = data.get('name');
      const business = data.get('business');
      const email = data.get('email');
      const phone = data.get('phone');
      const message = data.get('message');

      const subject = encodeURIComponent(`New Project Inquiry — ${business}`);
      const body = encodeURIComponent(
        `Name: ${name}\nBusiness: ${business}\nEmail: ${email}\nPhone: ${phone}\n\nMessage:\n${message}`
      );

      window.location.href = `mailto:hello@rootagency.lk?subject=${subject}&body=${body}`;

      formNote.textContent = "Opening your email app to send this — if nothing happens, email us directly at hello@rootagency.lk";
      contactForm.reset();
    });
  }

  /* ---------------- HERO CANVAS: NETWORK / NODE GRID ---------------- */
  const canvas = document.getElementById('heroCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    const heroSection = document.querySelector('.hero');
    let width, height, nodes, animationId;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function resize() {
      width = canvas.width = heroSection.offsetWidth * window.devicePixelRatio;
      height = canvas.height = heroSection.offsetHeight * window.devicePixelRatio;
      canvas.style.width = heroSection.offsetWidth + 'px';
      canvas.style.height = heroSection.offsetHeight + 'px';
      initNodes();
    }

    function initNodes() {
      const density = Math.min(90, Math.floor((width * height) / 45000));
      nodes = Array.from({ length: density }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35 * window.devicePixelRatio,
        vy: (Math.random() - 0.5) * 0.35 * window.devicePixelRatio,
        r: Math.random() * 1.6 + 0.6
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      const maxDist = 150 * window.devicePixelRatio;

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const dx = n.x - m.x, dy = n.y - m.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < maxDist) {
            const opacity = (1 - dist / maxDist) * 0.35;
            ctx.strokeStyle = `rgba(0, 184, 148, ${opacity})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.stroke();
          }
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r * window.devicePixelRatio, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 224, 184, 0.55)';
        ctx.fill();
      }

      animationId = requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener('resize', resize);

    let isRunning = false;
    function startLoop() {
      if (isRunning || reduceMotion) return;
      isRunning = true;
      draw();
    }
    function stopLoop() {
      isRunning = false;
      cancelAnimationFrame(animationId);
    }

    if (reduceMotion) {
      draw();
      cancelAnimationFrame(animationId);
    } else {
      startLoop();
    }

    // pause animation when hero is off-screen (perf)
    const heroVisibilityObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) startLoop();
        else stopLoop();
      });
    }, { threshold: 0 });
    heroVisibilityObserver.observe(heroSection);
  }

});
