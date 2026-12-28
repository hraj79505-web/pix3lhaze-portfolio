/* ================================================
   pix3lhaze — script.js (Zero-bloat vanilla JS)
   Kinetic typographic hero + idle-free interactions
   ================================================ */

'use strict';

const ICON_ARROW   = '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>';
const ICON_SPINNER = '<path d="M21 12a9 9 0 1 1-6.219-8.56"/>';
const ICON_CHECK   = '<path d="M20 6 9 17l-5-5"/>';
const ICON_ALERT   = '<path d="M12 9v4"/><path d="M12 17h.01"/><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/>';

const EMAILJS_SERVICE_ID  = 'service_sxvrwj6';
const EMAILJS_TEMPLATE_ID = 'template_jqujmll';
const EMAILJS_PUBLIC_KEY  = '5ipBI6nAKDHFqSDGo';

document.addEventListener('DOMContentLoaded', () => {
  if (typeof emailjs !== 'undefined') {
    emailjs.init(EMAILJS_PUBLIC_KEY);
  }
  initLoader();
  initTypographicHero();
  initNavScroll();
  initScrollReveals();
  initCustomCursor();
  initMenu();
  initWorkFilters();
  initKeyboardActivators();
  initLightbox();
  initSmoothScroll();
  fitHeroBrand();
  window.addEventListener('resize', fitHeroBrand, { passive: true });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(fitHeroBrand);
  }
});

/* ── 1. SNAPPY PRELOADER (~400ms, once per session) ── */
function initLoader() {
  const loader = document.getElementById('loader');
  const numEl  = document.getElementById('loaderNum');
  const bar    = document.getElementById('loaderBar');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const finish = () => {
    document.body.classList.add('is-ready');
    if (loader) {
      loader.classList.add('is-done');
      setTimeout(() => { loader.style.display = 'none'; }, 650);
    }
  };

  if (!loader || reduced || sessionStorage.getItem('pix3l:loader-v5') === '1') {
    if (loader) loader.style.display = 'none';
    document.body.classList.add('is-ready');
    return;
  }

  sessionStorage.setItem('pix3l:loader-v5', '1');
  const start = performance.now();
  const duration = 400;

  function step(now) {
    const p = Math.min(1, (now - start) / duration);
    if (numEl) numEl.textContent = String(Math.round(p * 100)).padStart(3, '0');
    if (bar) bar.style.transform = 'scaleX(' + p + ')';
    if (p < 1) requestAnimationFrame(step);
    else setTimeout(finish, 60);
  }
  requestAnimationFrame(step);
}

/* ── 2. INTERACTIVE TYPOGRAPHIC HERO (zero media, magnetic letter wave) ── */
function initTypographicHero() {
  const hero  = document.getElementById('hero');
  const brand = document.getElementById('heroBrand');
  if (!hero || !brand) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const chars = Array.from(brand.querySelectorAll('.hb-char'));

  // Subtle ambient glow follows pointer across obsidian surface
  hero.addEventListener('mousemove', e => {
    const r = hero.getBoundingClientRect();
    hero.style.setProperty('--gx', (e.clientX - r.left).toFixed(0) + 'px');
    hero.style.setProperty('--gy', (e.clientY - r.top).toFixed(0) + 'px');
  }, { passive: true });

  // Magnetic wave lift across letters of "pix3lhaze" (mouse + touch sweep)
  const applyWave = (clientX) => {
    const spread = window.innerWidth < 640 ? 90 : 170;
    let closest = null;
    let closestDist = Infinity;

    chars.forEach(ch => {
      const cr = ch.getBoundingClientRect();
      const center = cr.left + cr.width / 2;
      const dist = Math.abs(clientX - center);
      const t = Math.max(0, 1 - dist / spread);
      const ease = t * t * (3 - 2 * t);
      const lift = -(ease * (window.innerWidth < 640 ? 18 : 34));
      const scaleY = 1 + ease * 0.14;
      ch.style.transform = 'translateY(' + lift.toFixed(1) + 'px) scaleY(' + scaleY.toFixed(3) + ')';
      ch.classList.remove('is-active');
      if (dist < closestDist) {
        closestDist = dist;
        closest = ch;
      }
    });

    if (closest && closestDist < spread * 0.55) {
      closest.classList.add('is-active');
    }
  };

  const resetWave = () => {
    chars.forEach(ch => {
      ch.style.transform = '';
      ch.classList.remove('is-active');
    });
  };

  brand.addEventListener('mousemove', e => applyWave(e.clientX), { passive: true });
  brand.addEventListener('mouseleave', resetWave);
  brand.addEventListener('touchstart', e => {
    const t = e.touches[0];
    if (t) applyWave(t.clientX);
  }, { passive: true });
  brand.addEventListener('touchmove', e => {
    const t = e.touches[0];
    if (t) applyWave(t.clientX);
  }, { passive: true });
  brand.addEventListener('touchend', () => setTimeout(resetWave, 320), { passive: true });
}

/* ── 3. NAV SOLID ON SCROLL ── */
function initNavScroll() {
  const nav = document.getElementById('nav');
  if (!nav) return;
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

/* ── 4. FIT HERO BRAND TO VIEWPORT ── */
function fitHeroBrand() {
  const el = document.getElementById('heroBrand');
  if (!el || !el.parentElement) return;
  el.style.fontSize = '18vw';
  const target = el.parentElement.clientWidth;
  if (target > 0 && el.scrollWidth > 0) {
    const current = parseFloat(getComputedStyle(el).fontSize);
    const scaled = (target / el.scrollWidth) * current * 0.985;
    el.style.fontSize = Math.min(scaled, 240) + 'px';
  }
}

/* ── 5. NATIVE SCROLL REVEALS ── */
function initScrollReveals() {
  const targets = document.querySelectorAll('[data-reveal], #worksWordRow');
  if (!('IntersectionObserver' in window)) {
    targets.forEach(el => el.classList.add('is-visible'));
    return;
  }
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { rootMargin: '60px 0px 60px 0px', threshold: 0.01 });

  targets.forEach(el => {
    if (el.getBoundingClientRect().top < window.innerHeight + 60) {
      el.classList.add('is-visible');
    } else {
      io.observe(el);
    }
  });
}

/* ── 6. CUSTOM CURSOR (desktop non-touch only) ── */
function initCustomCursor() {
  if (window.innerWidth <= 900 ||
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0 ||
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    return;
  }
  const dot  = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  const text = document.getElementById('cursorText');
  if (!dot || !ring) return;

  let mx = 0, my = 0, rx = 0, ry = 0;
  let rafId = null;
  let active = false;

  const hideCursor = () => {
    active = false;
    dot.classList.remove('is-active');
    ring.classList.remove('is-active');
  };

  const animate = () => {
    rx += (mx - rx) * 0.18;
    ry += (my - ry) * 0.18;
    ring.style.transform = 'translate3d(' + rx + 'px,' + ry + 'px,0)';
    if (Math.abs(mx - rx) > 0.1 || Math.abs(my - ry) > 0.1) {
      rafId = requestAnimationFrame(animate);
    } else {
      ring.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0)';
      rafId = null;
    }
  };

  window.addEventListener('touchstart', hideCursor, { passive: true });
  window.addEventListener('mousemove', e => {
    if (window.innerWidth <= 900) { hideCursor(); return; }
    mx = e.clientX;
    my = e.clientY;
    dot.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0)';
    if (!active) {
      active = true;
      rx = mx;
      ry = my;
      dot.classList.add('is-active');
      ring.classList.add('is-active');
    }
    if (!rafId) rafId = requestAnimationFrame(animate);
  }, { passive: true });

  document.addEventListener('mouseleave', hideCursor);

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

/* ── 7. FULLSCREEN MENU ── */
function initMenu() {
  const trigger = document.getElementById('menuTrigger');
  const overlay = document.getElementById('menuOverlay');
  const close   = document.getElementById('menuClose');
  if (!trigger || !overlay) return;

  const openMenu = () => {
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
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
      }, 280);
    });
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && overlay.classList.contains('is-open')) closeMenu();
  });
}

/* ── 8. WORKS FILTER ── */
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
        item.classList.toggle('is-hidden', filter !== 'all' && item.dataset.category !== filter);
      });
    });
  });
}

/* ── 9. KEYBOARD SUPPORT FOR INTERACTIVE CARDS ── */
function initKeyboardActivators() {
  document.querySelectorAll('[role="button"][tabindex="0"]').forEach(el => {
    el.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        el.click();
      }
    });
  });
}

/* ── 10. LIGHTBOX (loads full video/image on demand) ── */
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
  if (stage) setTimeout(() => { stage.innerHTML = ''; }, 240);
};

/* ── 11. SERVICE CLICK -> PREFILL CONTACT ── */
window.selectService = function(serviceName) {
  const select  = document.getElementById('contactService');
  const contact = document.getElementById('contact');
  if (select) select.value = serviceName;
  if (contact) contact.scrollIntoView({ behavior: 'smooth' });
};

/* ── 12. CONTACT FORM (EmailJS) ── */
window.handleFormSubmit = async (e) => {
  e.preventDefault();
  const btn  = document.getElementById('submitBtn');
  const txt  = document.getElementById('submitText');
  const ico  = document.getElementById('submitIcon');
  const form = document.getElementById('contactForm');
  if (!btn || !form) return;

  const setIcon = (paths, spin) => {
    if (!ico) return;
    ico.innerHTML = paths;
    ico.classList.toggle('is-spinning', !!spin);
  };

  btn.disabled = true;
  if (txt) txt.textContent = 'Sending...';
  setIcon(ICON_SPINNER, true);

  try {
    await emailjs.sendForm(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, form, EMAILJS_PUBLIC_KEY);
    if (txt) txt.textContent = 'Message Sent';
    setIcon(ICON_CHECK, false);
    btn.style.background = 'var(--text)';
    btn.style.color = 'var(--bg)';
    form.reset();
    setTimeout(() => {
      btn.disabled = false;
      if (txt) txt.textContent = 'Send Message';
      setIcon(ICON_ARROW, false);
      btn.style.background = '';
      btn.style.color = '';
    }, 4000);
  } catch (err) {
    console.error('EmailJS error:', err);
    if (txt) txt.textContent = 'Failed — try again';
    setIcon(ICON_ALERT, false);
    setTimeout(() => {
      btn.disabled = false;
      if (txt) txt.textContent = 'Send Message';
      setIcon(ICON_ARROW, false);
    }, 4000);
  }
};

/* ── 13. SMOOTH ANCHOR SCROLL ── */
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
