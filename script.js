/* ================================================
   pix3lhaze — script.js
   Award-winning editorial interactions + GSAP
   ================================================ */

'use strict';

if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

/* ── 1. PRELOADER ── */
(function initLoader() {
  const loader = document.getElementById('loader');
  const numEl  = document.getElementById('loaderNum');
  const bar    = document.getElementById('loaderBar');

  if (!loader) {
    initSite();
    return;
  }

  if (sessionStorage.getItem('pix3l:loader-v2') === '1') {
    loader.style.display = 'none';
    initSite();
    return;
  }

  let count = 0;
  const timer = setInterval(() => {
    count += Math.floor(Math.random() * 5) + 2;
    if (count >= 100) count = 100;
    if (numEl) numEl.textContent = String(count).padStart(3, '0');
    if (bar) bar.style.width = count + '%';

    if (count >= 100) {
      clearInterval(timer);
      setTimeout(revealSite, 240);
    }
  }, 18);

  function revealSite() {
    sessionStorage.setItem('pix3l:loader-v2', '1');
    if (typeof gsap !== 'undefined') {
      gsap.to(loader, {
        yPercent: -100,
        duration: 0.95,
        ease: 'power3.inOut',
        onComplete: () => {
          loader.style.display = 'none';
          initSite();
        }
      });
    } else {
      loader.style.display = 'none';
      initSite();
    }
  }
})();

/* ── 2. SITE INIT ── */
function initSite() {
  fitHeroBrand();
  animateHero();
  initScrollReveals();
  initWorksLetters();
  initCustomCursor();
  initMenu();
  initWorkFilters();
  initLightbox();
  initSmoothScroll();
  window.addEventListener('resize', fitHeroBrand);
}

/* ── 3. HERO ANIMATION ── */
function animateHero() {
  if (typeof gsap === 'undefined') {
    document.querySelectorAll('.hero-kicker, .hero-tag-line, .hero-cta-wrap .btn-pill, .hero-location, .hero-socials')
      .forEach(el => { el.style.transform = 'translateY(0)'; });
    const brand = document.getElementById('heroBrand');
    if (brand) { brand.style.opacity = '1'; brand.style.transform = 'translateY(0)'; }
    return;
  }

  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.from('#nav', { y: -18, opacity: 0, duration: 0.75 }, 0);
  tl.to('#heroBrand', { y: 0, opacity: 0.95, duration: 1.1 }, 0.08);
  tl.to('.hero-kicker', { y: '0%', duration: 0.85 }, 0.18);
  tl.to('.hero-tag-line', { y: '0%', duration: 0.95, stagger: 0.1 }, 0.25);
  tl.to('.hero-cta-wrap .btn-pill', { y: '0%', duration: 0.85 }, 0.45);
  tl.to('.hero-location, .hero-socials', { y: '0%', duration: 0.8, stagger: 0.08 }, 0.45);
}

/* ── 4. FIT HERO BRAND TO VIEWPORT ── */
function fitHeroBrand() {
  const el = document.getElementById('heroBrand');
  if (!el || !el.parentElement) return;
  el.style.fontSize = '19vw';
  const vw = window.innerWidth;
  const pad = parseFloat(getComputedStyle(el).paddingLeft) * 2;
  const target = vw - pad;
  if (el.scrollWidth > 0) {
    const current = parseFloat(getComputedStyle(el).fontSize);
    el.style.fontSize = ((target / el.scrollWidth) * current) + 'px';
  }
}

/* ── 5. SCROLL REVEALS ── */
function initScrollReveals() {
  const els = document.querySelectorAll('[data-reveal]');
  if (typeof ScrollTrigger === 'undefined') {
    els.forEach(el => el.classList.add('is-visible'));
    return;
  }
  els.forEach(el => {
    ScrollTrigger.create({
      trigger: el,
      start: 'top 88%',
      once: true,
      onEnter: () => el.classList.add('is-visible')
    });
  });
}

/* ── 6. WORKS LETTERS CASCADE ── */
function initWorksLetters() {
  const letters = document.querySelectorAll('.wl-inner');
  if (!letters.length) return;
  if (typeof ScrollTrigger === 'undefined' || typeof gsap === 'undefined') {
    letters.forEach(l => { l.style.transform = 'translateY(0)'; });
    return;
  }
  ScrollTrigger.create({
    trigger: '.works-word-row',
    start: 'top 82%',
    once: true,
    onEnter: () => {
      gsap.to(letters, { y: '0%', duration: 0.95, ease: 'power3.out', stagger: 0.055 });
    }
  });
}

/* ── 7. CUSTOM CURSOR ── */
function initCustomCursor() {
  if (window.matchMedia('(hover: none), (pointer: coarse)').matches) return;

  const dot  = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  const text = document.getElementById('cursorText');
  if (!dot || !ring) return;

  let mx = window.innerWidth / 2;
  let my = window.innerHeight / 2;
  let rx = mx;
  let ry = my;

  document.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
  });

  const tick = () => {
    rx += (mx - rx) * 0.14;
    ry += (my - ry) * 0.14;
    dot.style.left  = mx + 'px';
    dot.style.top   = my + 'px';
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';
  };

  if (typeof gsap !== 'undefined') {
    gsap.ticker.add(tick);
  } else {
    (function loop() { tick(); requestAnimationFrame(loop); })();
  }

  document.querySelectorAll('a, button, .srv-row, .tool-chip').forEach(el => {
    el.addEventListener('mouseenter', () => ring.classList.add('is-hovering'));
    el.addEventListener('mouseleave', () => ring.classList.remove('is-hovering'));
  });

  document.querySelectorAll('[data-cursor]').forEach(el => {
    el.addEventListener('mouseenter', () => {
      if (text) text.textContent = el.getAttribute('data-cursor') || '';
      ring.classList.add('has-label');
    });
    el.addEventListener('mouseleave', () => {
      ring.classList.remove('has-label');
      if (text) text.textContent = '';
    });
  });
}

/* ── 8. FULLSCREEN MENU ── */
function initMenu() {
  const trigger = document.getElementById('menuTrigger');
  const overlay = document.getElementById('menuOverlay');
  const close   = document.getElementById('menuClose');
  if (!trigger || !overlay) return;

  const openMenu = () => {
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (typeof gsap !== 'undefined') {
      gsap.from('.menu-nav-link', {
        y: 36, opacity: 0, duration: 0.55, stagger: 0.06, ease: 'power3.out', delay: 0.08
      });
    }
  };

  const closeMenu = () => {
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  trigger.addEventListener('click', openMenu);
  if (close) close.addEventListener('click', closeMenu);

  document.querySelectorAll('[data-menu-link]').forEach(link => {
    link.addEventListener('click', e => {
      const href = link.getAttribute('href');
      if (!href || !href.startsWith('#')) return;
      e.preventDefault();
      closeMenu();
      setTimeout(() => {
        const target = document.querySelector(href);
        if (target) target.scrollIntoView({ behavior: 'smooth' });
      }, 360);
    });
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && overlay.classList.contains('is-open')) closeMenu();
  });
}

/* ── 9. WORKS CATEGORY FILTER ── */
function initWorkFilters() {
  const btns  = document.querySelectorAll('.w-filter');
  const items = document.querySelectorAll('.work-item');
  if (!btns.length) return;

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      items.forEach(item => {
        const match = filter === 'all' || item.dataset.category === filter;
        item.classList.toggle('is-hidden', !match);
      });
      if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
    });
  });
}

/* ── 10. LIGHTBOX (Video & Photo) ── */
function initLightbox() {
  const lb    = document.getElementById('lightbox');
  const close = document.getElementById('lightboxClose');
  if (!lb) return;

  if (close) close.addEventListener('click', closeLightbox);
  lb.addEventListener('click', e => {
    if (e.target === lb || e.target.id === 'lightboxStage') closeLightbox();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && lb.classList.contains('is-open')) closeLightbox();
  });
}

window.openLightbox = function(title, desc, src, type) {
  const lb      = document.getElementById('lightbox');
  const stage   = document.getElementById('lightboxStage');
  const titleEl = document.getElementById('lightboxTitle');
  const descEl  = document.getElementById('lightboxDesc');
  if (!lb || !stage) return;

  if (titleEl) titleEl.textContent = title || '';
  if (descEl)  descEl.textContent  = desc || '';
  stage.innerHTML = '';

  if (type === 'image') {
    const img = document.createElement('img');
    img.src = src;
    img.alt = title || 'Portfolio work';
    stage.appendChild(img);
  } else {
    const video = document.createElement('video');
    video.src = src;
    video.controls = true;
    video.autoplay = true;
    video.playsInline = true;
    stage.appendChild(video);
  }

  lb.classList.add('is-open');
  lb.setAttribute('aria-hidden', 'false');
  document.body.classList.add('has-lightbox');
  document.body.style.overflow = 'hidden';
};

window.closeLightbox = function() {
  const lb    = document.getElementById('lightbox');
  const stage = document.getElementById('lightboxStage');
  if (!lb) return;

  lb.classList.remove('is-open');
  lb.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('has-lightbox');
  document.body.style.overflow = '';
  if (stage) setTimeout(() => { stage.innerHTML = ''; }, 300);
};

/* ── 11. SERVICE CLICK -> PREFILL CONTACT ── */
window.selectService = function(serviceName) {
  const select  = document.getElementById('contactService');
  const contact = document.getElementById('contact');
  if (select) select.value = serviceName;
  if (contact) contact.scrollIntoView({ behavior: 'smooth' });
};

/* ── 12. CONTACT FORM (EmailJS) ── */
const EMAILJS_SERVICE_ID  = 'service_sxvrwj6';
const EMAILJS_TEMPLATE_ID = 'template_jqujmll';
const EMAILJS_PUBLIC_KEY  = '5ipBI6nAKDHFqSDGo';

if (typeof emailjs !== 'undefined') {
  emailjs.init(EMAILJS_PUBLIC_KEY);
}

window.handleFormSubmit = async (e) => {
  e.preventDefault();
  const btn  = document.getElementById('submitBtn');
  const txt  = document.getElementById('submitText');
  const ico  = document.getElementById('submitIcon');
  const form = document.getElementById('contactForm');
  if (!btn || !form) return;

  btn.disabled = true;
  if (txt) txt.textContent = 'Sending...';
  if (ico) ico.className = 'fas fa-spinner fa-spin';

  try {
    await emailjs.sendForm(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, form, EMAILJS_PUBLIC_KEY);
    if (txt) txt.textContent = 'Message Sent';
    if (ico) ico.className = 'fas fa-check';
    btn.style.background = 'var(--text)';
    btn.style.color = 'var(--bg)';
    form.reset();
    setTimeout(() => {
      btn.disabled = false;
      if (txt) txt.textContent = 'Send Message';
      if (ico) ico.className = 'fas fa-arrow-right';
      btn.style.background = '';
      btn.style.color = '';
    }, 4000);
  } catch (err) {
    console.error('EmailJS error:', err);
    if (txt) txt.textContent = 'Failed — try again';
    if (ico) ico.className = 'fas fa-triangle-exclamation';
    setTimeout(() => {
      btn.disabled = false;
      if (txt) txt.textContent = 'Send Message';
      if (ico) ico.className = 'fas fa-arrow-right';
    }, 4000);
  }
};

/* ── 13. SMOOTH SCROLL ── */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]:not([data-menu-link])').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
}
