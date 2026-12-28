/* pix3lhaze.in */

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
  initScrollProgress();
  initScrollReveals();
  initCustomCursor();
  initMenu();
  initWorkFilters();
  initKeyboardActivators();
  initLightbox();
  initFormValidation();
  initSmoothScroll();
  fitHeroBrand();
  window.addEventListener('resize', fitHeroBrand, { passive: true });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(fitHeroBrand);
  }
});

// loader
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

  if (!loader || reduced || sessionStorage.getItem('pix3l_loaded') === '1') {
    if (loader) loader.style.display = 'none';
    document.body.classList.add('is-ready');
    return;
  }

  sessionStorage.setItem('pix3l_loaded', '1');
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

// hero wordmark interaction
function initTypographicHero() {
  const hero  = document.getElementById('hero');
  const brand = document.getElementById('heroBrand');
  if (!hero || !brand) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const chars = Array.from(brand.querySelectorAll('.hb-char'));

  hero.addEventListener('mousemove', e => {
    const r = hero.getBoundingClientRect();
    hero.style.setProperty('--gx', (e.clientX - r.left).toFixed(0) + 'px');
    hero.style.setProperty('--gy', (e.clientY - r.top).toFixed(0) + 'px');
  }, { passive: true });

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

// nav scroll state
function initNavScroll() {
  const nav = document.getElementById('nav');
  if (!nav) return;
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

// reading progress indicator
function initScrollProgress() {
  const bar = document.getElementById('scrollProgress');
  if (!bar) return;
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    bar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
  };
  update();
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update, { passive: true });
}

// scale hero wordmark to fit width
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

// scroll reveals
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

// desktop cursor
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

// menu overlay
function initMenu() {
  const trigger = document.getElementById('menuTrigger');
  const overlay = document.getElementById('menuOverlay');
  const close   = document.getElementById('menuClose');
  if (!trigger || !overlay) return;

  let prevFocus = null;

  const openMenu = () => {
    prevFocus = document.activeElement;
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (close) close.focus();
  };
  const closeMenu = (restoreFocus = true) => {
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (restoreFocus && prevFocus && typeof prevFocus.focus === 'function') {
      prevFocus.focus();
    }
  };

  trigger.addEventListener('click', openMenu);
  if (close) close.addEventListener('click', () => closeMenu(true));

  document.querySelectorAll('[data-menu-link]').forEach(link => {
    link.addEventListener('click', e => {
      const href = link.getAttribute('href');
      if (!href || !href.startsWith('#')) return;
      e.preventDefault();
      closeMenu(false);
      setTimeout(() => {
        const target = document.querySelector(href);
        if (target) target.scrollIntoView({ behavior: 'smooth' });
      }, 280);
    });
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && overlay.classList.contains('is-open')) closeMenu(true);
  });
}

// works filter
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

// keyboard support for role="button" cards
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

// lightbox
let lightboxPrevFocus = null;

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
  const close   = document.getElementById('lightboxClose');
  const titleEl = document.getElementById('lightboxTitle');
  const descEl  = document.getElementById('lightboxDesc');
  if (!lb || !stage) return;

  lightboxPrevFocus = document.activeElement;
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
  if (close) close.focus();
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
  if (lightboxPrevFocus && typeof lightboxPrevFocus.focus === 'function') {
    lightboxPrevFocus.focus();
  }
};

// prefill service from services list
window.selectService = function(serviceName) {
  const select  = document.getElementById('contactService');
  const contact = document.getElementById('contact');
  if (select) select.value = serviceName;
  if (contact) contact.scrollIntoView({ behavior: 'smooth' });
};

// contact form validation & submit (EmailJS)
const FORM_RULES = [
  {
    id: 'contactName',
    errId: 'err-name',
    check: v => (v.trim() ? '' : 'Enter your name.')
  },
  {
    id: 'contactEmail',
    errId: 'err-email',
    check: v => {
      const val = v.trim();
      if (!val) return 'Enter your email address.';
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) ? '' : 'Enter a valid email address.';
    }
  },
  {
    id: 'contactMessage',
    errId: 'err-message',
    check: v => (v.trim().length >= 8 ? '' : 'Add a short brief (at least 8 characters).')
  }
];

function validateField(rule) {
  const input = document.getElementById(rule.id);
  const errEl = document.getElementById(rule.errId);
  if (!input) return true;
  const msg = rule.check(input.value);
  input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  if (errEl) errEl.textContent = msg;
  return !msg;
}

function initFormValidation() {
  FORM_RULES.forEach(rule => {
    const input = document.getElementById(rule.id);
    if (!input) return;
    input.addEventListener('blur', () => validateField(rule));
    input.addEventListener('input', () => {
      if (input.getAttribute('aria-invalid') === 'true') validateField(rule);
    });
  });
}

window.handleFormSubmit = async (e) => {
  e.preventDefault();
  const btn    = document.getElementById('submitBtn');
  const txt    = document.getElementById('submitText');
  const ico    = document.getElementById('submitIcon');
  const status = document.getElementById('formStatus');
  const form   = document.getElementById('contactForm');
  if (!btn || !form) return;

  let firstInvalid = null;
  FORM_RULES.forEach(rule => {
    if (!validateField(rule) && !firstInvalid) {
      firstInvalid = document.getElementById(rule.id);
    }
  });
  if (firstInvalid) {
    firstInvalid.focus();
    return;
  }

  const setIcon = (paths, spin) => {
    if (!ico) return;
    ico.innerHTML = paths;
    ico.classList.toggle('is-spinning', !!spin);
  };

  if (status) {
    status.textContent = '';
    status.className = 'form-status';
  }
  btn.disabled = true;
  if (txt) txt.textContent = 'Sending...';
  setIcon(ICON_SPINNER, true);

  try {
    await emailjs.sendForm(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, form, EMAILJS_PUBLIC_KEY);
    if (txt) txt.textContent = 'Message Sent';
    if (status) {
      status.textContent = 'Thanks — your message is in. Expect a reply within 24 hours.';
      status.classList.add('is-success');
    }
    setIcon(ICON_CHECK, false);
    btn.style.background = 'var(--text)';
    btn.style.color = 'var(--bg)';
    form.reset();
    FORM_RULES.forEach(rule => {
      const input = document.getElementById(rule.id);
      if (input) input.removeAttribute('aria-invalid');
    });
    setTimeout(() => {
      btn.disabled = false;
      if (txt) txt.textContent = 'Send Message';
      setIcon(ICON_ARROW, false);
      btn.style.background = '';
      btn.style.color = '';
    }, 4000);
  } catch (err) {
    console.error('EmailJS error:', err);
    if (txt) txt.textContent = 'Try Again';
    if (status) {
      status.innerHTML = 'Could not send right now. Please try again or email <a href="mailto:hraj79505@gmail.com">hraj79505@gmail.com</a> directly.';
      status.classList.add('is-error');
    }
    setIcon(ICON_ALERT, false);
    setTimeout(() => {
      btn.disabled = false;
      if (txt) txt.textContent = 'Send Message';
      setIcon(ICON_ARROW, false);
    }, 3500);
  }
};

// smooth anchor scroll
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
