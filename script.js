/* pix3lhaze.in */

'use strict';

const ICON_ROCKET  = '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09Z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2Z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>';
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
  initSound();
  initScrollSound();
  initTypographicHero();
  initScrollChoreography();
  initVelocityTickers();
  initScrollReveals();
  initActiveSectionNav();
  initCustomCursor();
  initMenu();
  initWorkFilters();
  initLightbox();
  initHeadingTouch();
  initStepForm();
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
      setTimeout(() => { loader.style.display = 'none'; }, 600);
    }
  };

  if (!loader || reduced || sessionStorage.getItem('pix3l_loaded') === '1') {
    if (loader) loader.style.display = 'none';
    document.body.classList.add('is-ready');
    return;
  }

  sessionStorage.setItem('pix3l_loaded', '1');
  const start = performance.now();
  const duration = 380;

  function step(now) {
    const p = Math.min(1, (now - start) / duration);
    if (numEl) numEl.textContent = String(Math.round(p * 100)).padStart(3, '0');
    if (bar) bar.style.transform = 'scaleX(' + p + ')';
    if (p < 1) requestAnimationFrame(step);
    else setTimeout(finish, 50);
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

  let lastChar = null;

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
      const lift = -(ease * (window.innerWidth < 640 ? 16 : 32));
      const scaleY = 1 + ease * 0.13;
      ch.style.transform = 'translateY(' + lift.toFixed(1) + 'px) scaleY(' + scaleY.toFixed(3) + ')';
      ch.classList.remove('is-active');
      if (dist < closestDist) {
        closestDist = dist;
        closest = ch;
      }
    });

    if (closest && closestDist < spread * 0.55) {
      closest.classList.add('is-active');
      if (closest !== lastChar) {
        lastChar = closest;
        playTouchSound('tick');
      }
    } else {
      lastChar = null;
    }
  };

  const resetWave = () => {
    lastChar = null;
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
  brand.addEventListener('touchend', () => setTimeout(resetWave, 300), { passive: true });
}

// scroll progress, hero parallax, and image depth
function initScrollChoreography() {
  const bar        = document.getElementById('scrollProgress');
  const hero       = document.getElementById('hero');
  const heroInner  = hero ? hero.querySelector('.hero-inner') : null;
  const heroBrandW = hero ? hero.querySelector('.hero-brand-wrap') : null;
  const reduced    = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const parallaxImgs = reduced
    ? []
    : Array.from(document.querySelectorAll('.work-media img, .portrait-media img'));

  let ticking = false;

  const render = () => {
    ticking = false;
    const y = window.scrollY;
    const vh = window.innerHeight || 1;
    const max = document.documentElement.scrollHeight - vh;

    if (bar) {
      const ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      bar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    }

    if (reduced) return;

    if (hero) {
      const hh = hero.offsetHeight || vh;
      const p = Math.min(1, Math.max(0, y / hh));
      if (heroInner) {
        heroInner.style.transform = 'translate3d(0,' + (-p * 52).toFixed(1) + 'px,0)';
        heroInner.style.opacity = String((1 - p * 0.85).toFixed(3));
      }
      if (heroBrandW) {
        heroBrandW.style.transform = 'translate3d(0,' + (p * 30).toFixed(1) + 'px,0) scale(' + (1 - p * 0.045).toFixed(4) + ')';
      }
    }

    const range = window.innerWidth < 720 ? 18 : 28;
    parallaxImgs.forEach(img => {
      const frame = img.parentElement;
      if (!frame) return;
      const r = frame.getBoundingClientRect();
      if (r.bottom < -60 || r.top > vh + 60) return;
      const prog = ((r.top + r.height / 2) - vh / 2) / (vh / 2 + r.height / 2);
      const clamped = Math.max(-1, Math.min(1, prog));
      img.style.setProperty('--py', (-clamped * range).toFixed(1) + 'px');
    });
  };

  const requestTick = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(render);
    }
  };

  render();
  window.addEventListener('scroll', requestTick, { passive: true });
  window.addEventListener('resize', requestTick, { passive: true });
}

// velocity-reactive infinite specialty tickers
function initVelocityTickers() {
  const bands = Array.from(document.querySelectorAll('[data-ticker]'));
  if (!bands.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const states = bands.map(band => {
    const track = band.querySelector('.ticker-track');
    const first = band.querySelector('.ticker-group');
    const baseDir = parseFloat(band.dataset.dir || '1');
    const st = {
      band,
      track,
      first,
      baseDir,
      offset: 0,
      groupWidth: 0,
      hovered: false,
      visible: true
    };
    band.addEventListener('pointerenter', () => { st.hovered = true; });
    band.addEventListener('pointerleave', () => { st.hovered = false; });
    return st;
  });

  const measure = () => {
    states.forEach(st => {
      if (!st.track || !st.first) return;
      const gw = st.first.getBoundingClientRect().width;
      st.groupWidth = gw;
      if (gw <= 0) return;
      const needed = Math.ceil((window.innerWidth + gw) / gw) + 1;
      while (st.track.children.length < needed) {
        const clone = st.first.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        st.track.appendChild(clone);
      }
    });
  };
  measure();
  window.addEventListener('resize', measure, { passive: true });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(measure);
  }

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        const st = states.find(s => s.band === entry.target);
        if (st) st.visible = entry.isIntersecting;
      });
    }, { rootMargin: '120px 0px' });
    states.forEach(st => io.observe(st.band));
  }

  let lastY = window.scrollY || 0;
  let lastScrollAt = performance.now();
  let scrollVel = 0;
  let scrollDir = 1;

  window.addEventListener('scroll', () => {
    const y = window.scrollY || 0;
    const now = performance.now();
    const dy = y - lastY;
    const dt = Math.max(8, now - lastScrollAt);
    lastY = y;
    lastScrollAt = now;
    if (Math.abs(dy) < 0.5) return;
    scrollDir = dy > 0 ? 1 : -1;
    const instVel = Math.max(-9, Math.min(9, (dy / dt) * 2.4));
    scrollVel = scrollVel * 0.55 + instVel * 0.45;
  }, { passive: true });

  let lastFrame = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;

    // damp velocity smoothly back to 0 when scrolling stops
    scrollVel *= Math.pow(0.06, dt);
    if (Math.abs(scrollVel) < 0.01) scrollVel = 0;

    states.forEach(st => {
      if (!st.visible || !st.track || !st.groupWidth) return;
      const cruise = (st.hovered ? 18 : 44) * st.baseDir * scrollDir;
      const boost = scrollVel * 58 * st.baseDir;
      st.offset -= (cruise + boost) * dt;

      // seamless wrap around one group width
      st.offset = ((st.offset % st.groupWidth) - st.groupWidth) % st.groupWidth;
      const skew = Math.max(-7.5, Math.min(7.5, scrollVel * 0.9 * st.baseDir));
      st.track.style.transform = 'translate3d(' + st.offset.toFixed(1) + 'px,0,0) skewX(' + skew.toFixed(2) + 'deg)';
    });

    requestAnimationFrame(loop);
  };

  requestAnimationFrame(loop);
}

// scale hero wordmark to fit container
function fitHeroBrand() {
  const el = document.getElementById('heroBrand');
  if (!el || !el.parentElement) return;
  el.style.fontSize = '18vw';
  const target = el.parentElement.clientWidth;
  if (target > 0 && el.scrollWidth > 0) {
    const current = parseFloat(getComputedStyle(el).fontSize);
    const scaled = (target / el.scrollWidth) * current * 0.985;
    el.style.fontSize = Math.min(scaled, 224) + 'px';
  }
}

// scroll reveals with sibling stagger
function initScrollReveals() {
  const targets = document.querySelectorAll('[data-reveal]');
  document.querySelectorAll('.portfolio-grid .work-card, .services-list .srv-row').forEach((el, i) => {
    el.style.transitionDelay = ((i % 4) * 55) + 'ms';
  });

  if (!('IntersectionObserver' in window)) {
    targets.forEach(el => el.classList.add('is-visible'));
    return;
  }
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
        if (entry.target.style.transitionDelay) {
          setTimeout(() => { entry.target.style.transitionDelay = ''; }, 900);
        }
      }
    });
  }, { rootMargin: '80px 0px 80px 0px', threshold: 0.01 });

  targets.forEach(el => {
    if (el.getBoundingClientRect().top < window.innerHeight + 80) {
      el.classList.add('is-visible');
    } else {
      io.observe(el);
    }
  });
}

// highlight active nav link while scrolling
function initActiveSectionNav() {
  const links = Array.from(document.querySelectorAll('.nav-quick a[href^="#"]'));
  if (!links.length || !('IntersectionObserver' in window)) return;
  const map = new Map();
  links.forEach(a => {
    const sec = document.querySelector(a.getAttribute('href'));
    if (sec) map.set(sec, a);
  });

  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        links.forEach(l => l.classList.remove('is-active'));
        const active = map.get(entry.target);
        if (active) active.classList.add('is-active');
      }
    });
  }, { rootMargin: '-40% 0px -50% 0px', threshold: 0 });

  map.forEach((_, sec) => io.observe(sec));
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

  document.querySelectorAll('a, button, .tool-item').forEach(el => {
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
    trigger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    if (close) close.focus();
  };
  const closeMenu = (restoreFocus = true) => {
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    trigger.setAttribute('aria-expanded', 'false');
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
      }, 240);
    });
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && overlay.classList.contains('is-open')) closeMenu(true);
  });
}

// works filter
function initWorkFilters() {
  const btns  = document.querySelectorAll('.filter-btn');
  const items = document.querySelectorAll('.work-card');
  const count = document.getElementById('filterCount');
  if (!btns.length) return;

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      let shown = 0;

      btns.forEach(b => {
        const isCurrent = b === btn;
        b.classList.toggle('active', isCurrent);
        b.setAttribute('aria-pressed', isCurrent ? 'true' : 'false');
      });

      items.forEach(item => {
        const visible = filter === 'all' || item.dataset.category === filter;
        item.classList.toggle('is-hidden', !visible);
        if (visible) {
          item.classList.add('is-visible');
          shown += 1;
        }
      });

      if (count) {
        count.textContent = String(shown).padStart(2, '0') + (shown === 1 ? ' work' : ' works');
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
  if (stage) setTimeout(() => { stage.innerHTML = ''; }, 200);
  if (lightboxPrevFocus && typeof lightboxPrevFocus.focus === 'function') {
    lightboxPrevFocus.focus();
  }
};

// step-by-step contact form & tile selectors
const STEP_LABELS = ['Your Details', 'Service', 'Budget', 'Project Brief'];
let currentStep = 1;

function syncTileGroup(selectId, value) {
  const group = document.querySelector('.tile-grid[data-sync="' + selectId + '"]');
  if (!group) return;
  group.querySelectorAll('.tile-btn').forEach(btn => {
    const active = btn.dataset.value === value && value !== '';
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
}

function updateStepSummary() {
  const wrap = document.getElementById('stepSummary');
  if (!wrap) return;
  wrap.innerHTML = '';
  const name    = (document.getElementById('contactName')?.value || '').trim();
  const service = document.getElementById('contactService')?.value || '';
  const budget  = document.getElementById('contactBudget')?.value || '';

  const addChip = (text, targetStep) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'summary-chip';
    btn.textContent = text;
    btn.title = 'Edit step ' + targetStep;
    btn.addEventListener('click', () => goToStep(targetStep));
    wrap.appendChild(btn);
  };
  if (name) addChip(name, 1);
  if (service) addChip(service, 2);
  if (budget) addChip(budget, 3);
}

function validateStep1() {
  const rName  = FORM_RULES.find(r => r.id === 'contactName');
  const rEmail = FORM_RULES.find(r => r.id === 'contactEmail');
  const okName  = rName ? validateField(rName) : true;
  const okEmail = rEmail ? validateField(rEmail) : true;
  if (!okName) {
    document.getElementById('contactName')?.focus();
    return false;
  }
  if (!okEmail) {
    document.getElementById('contactEmail')?.focus();
    return false;
  }
  return true;
}

function goToStep(next, focusField) {
  const clamped = Math.max(1, Math.min(4, next));
  const goingBack = clamped < currentStep;
  currentStep = clamped;

  document.querySelectorAll('.step-pane').forEach(pane => {
    const step = parseInt(pane.dataset.step || '1', 10);
    const active = step === currentStep;
    pane.classList.toggle('is-back', goingBack);
    pane.classList.toggle('is-active', active);
  });

  document.querySelectorAll('.step-bar').forEach(bar => {
    const s = parseInt(bar.dataset.stepTarget || '1', 10);
    bar.classList.toggle('is-active', s === currentStep);
    bar.classList.toggle('is-done', s < currentStep);
    if (s === currentStep) bar.setAttribute('aria-current', 'step');
    else bar.removeAttribute('aria-current');
  });

  const numEl  = document.getElementById('stepNum');
  const tagEl  = document.getElementById('stepTag');
  const back   = document.getElementById('stepBackBtn');
  const nextB  = document.getElementById('stepNextBtn');
  const submit = document.getElementById('submitBtn');

  if (numEl) numEl.textContent = '0' + currentStep;
  if (tagEl) tagEl.textContent = STEP_LABELS[currentStep - 1] || '';
  if (back) back.classList.toggle('is-hidden', currentStep === 1);
  if (nextB) nextB.hidden = currentStep === 4;
  if (submit) submit.hidden = currentStep !== 4;
  if (currentStep === 4) updateStepSummary();

  if (focusField) {
    setTimeout(() => {
      if (currentStep === 1) document.getElementById('contactName')?.focus({ preventScroll: true });
      if (currentStep === 4) document.getElementById('contactMessage')?.focus({ preventScroll: true });
    }, 60);
  }
}

function validateChoiceStep(selectId, errId, message) {
  const select = document.getElementById(selectId);
  const group  = document.querySelector('.tile-grid[data-sync="' + selectId + '"]');
  const errEl  = document.getElementById(errId);
  const ok     = !!(select && select.value);
  if (group) group.setAttribute('aria-invalid', ok ? 'false' : 'true');
  if (errEl) errEl.textContent = ok ? '' : message;
  if (!ok && group) group.querySelector('.tile-btn')?.focus();
  return ok;
}

function validateStep2() {
  return validateChoiceStep('contactService', 'err-service', 'Please select a service to continue.');
}

function validateStep3() {
  return validateChoiceStep('contactBudget', 'err-budget', 'Please select a budget range to continue.');
}

function initStepForm() {
  document.querySelectorAll('.tile-grid[data-sync]').forEach(group => {
    const selectId = group.dataset.sync;
    const select = document.getElementById(selectId);
    if (!select) return;
    group.querySelectorAll('.tile-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const next = select.value === btn.dataset.value ? '' : btn.dataset.value;
        select.value = next;
        syncTileGroup(selectId, next);
        if (next) {
          group.removeAttribute('aria-invalid');
          const errId = selectId === 'contactService' ? 'err-service' : 'err-budget';
          const errEl = document.getElementById(errId);
          if (errEl) errEl.textContent = '';
        }
      });
    });
  });

  const backBtn = document.getElementById('stepBackBtn');
  const nextBtn = document.getElementById('stepNextBtn');
  if (backBtn) backBtn.addEventListener('click', () => goToStep(currentStep - 1, false));
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (currentStep === 1 && !validateStep1()) return;
      if (currentStep === 2 && !validateStep2()) return;
      if (currentStep === 3 && !validateStep3()) return;
      goToStep(currentStep + 1, true);
    });
  }

  document.querySelectorAll('.step-bar').forEach(bar => {
    bar.addEventListener('click', () => {
      const target = parseInt(bar.dataset.stepTarget || '1', 10);
      if (target > 1 && !validateStep1()) {
        goToStep(1, false);
        validateStep1();
        return;
      }
      if (target > 2 && !document.getElementById('contactService')?.value) {
        goToStep(2, false);
        validateStep2();
        return;
      }
      if (target > 3 && !document.getElementById('contactBudget')?.value) {
        goToStep(3, false);
        validateStep3();
        return;
      }
      goToStep(target, false);
    });
  });

  ['contactName', 'contactEmail'].forEach(id => {
    const inp = document.getElementById(id);
    if (!inp) return;
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        if (validateStep1()) goToStep(2, false);
      }
    });
  });

  goToStep(1, false);
}

// rocket launch animation & soft whoosh after message send
function launchRocket() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  if (soundEnabled) {
    const ctx = getAudioCtx();
    if (ctx && ctx.state === 'running') {
      const t = ctx.currentTime;
      const bufSize = Math.floor(ctx.sampleRate * 0.9);
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(280, t);
      filter.frequency.exponentialRampToValueAtTime(1600, t + 0.75);
      filter.Q.value = 1.2;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.18, t + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.88);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(t);
    }
  }

  const layer = document.createElement('div');
  layer.className = 'rocket-layer';
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML =
    '<div class="rocket-trail"></div>' +
    '<div class="rocket-ship">' +
      '<svg class="rocket-svg" viewBox="0 0 64 96" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<path d="M32 4C22 18 18 36 18 56H46C46 36 42 18 32 4Z" fill="#f2efe9"/>' +
        '<path d="M32 4C26 14 23 23 22 30H42C41 23 38 14 32 4Z" fill="#ff2a2a"/>' +
        '<circle cx="32" cy="40" r="6" fill="#050505" stroke="#ff2a2a" stroke-width="2.5"/>' +
        '<path d="M18 48L6 66L18 62V48Z" fill="#ff2a2a"/>' +
        '<path d="M46 48L58 66L46 62V48Z" fill="#ff2a2a"/>' +
        '<rect x="24" y="56" width="16" height="8" rx="2" fill="#847f77"/>' +
      '</svg>' +
      '<div class="rocket-flame"></div>' +
    '</div>';

  for (let i = 0; i < 12; i++) {
    const spark = document.createElement('span');
    spark.className = 'rocket-spark';
    const spreadX = (Math.random() - 0.5) * 140;
    const riseY = -(20 + Math.random() * 140);
    spark.style.setProperty('--sx', spreadX.toFixed(0) + 'px');
    spark.style.setProperty('--sy', riseY.toFixed(0) + 'px');
    spark.style.animationDelay = (i * 0.04).toFixed(2) + 's';
    layer.appendChild(spark);
  }

  document.body.appendChild(layer);
  setTimeout(() => layer.remove(), 1700);
}

// prefill service from services list
window.selectService = function(serviceName) {
  const select  = document.getElementById('contactService');
  const prefill = document.getElementById('stepPrefill');
  const contact = document.getElementById('contact');
  if (select) {
    select.value = serviceName;
    syncTileGroup('contactService', serviceName);
    const group = document.querySelector('.tile-grid[data-sync="contactService"]');
    if (group) group.removeAttribute('aria-invalid');
    const errEl = document.getElementById('err-service');
    if (errEl) errEl.textContent = '';
  }
  if (prefill) {
    prefill.textContent = 'Selected: ' + serviceName;
    prefill.hidden = false;
  }
  goToStep(1, false);
  if (contact) contact.scrollIntoView({ behavior: 'smooth' });
  setTimeout(() => { document.getElementById('contactName')?.focus({ preventScroll: true }); }, 450);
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
      if (!val) return 'Enter your email or phone number.';
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
      const digits = val.replace(/\D/g, '');
      const isPhone = /^\+?[\d\s\-()]+$/.test(val) && digits.length >= 7 && digits.length <= 15;
      return (isEmail || isPhone) ? '' : 'Enter a valid email address or phone number.';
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
    if (firstInvalid.id === 'contactName' || firstInvalid.id === 'contactEmail') {
      goToStep(1, false);
      firstInvalid.focus();
      return;
    }
    if (!validateStep2()) {
      goToStep(2, false);
      return;
    }
    if (!validateStep3()) {
      goToStep(3, false);
      return;
    }
    goToStep(4, false);
    firstInvalid.focus();
    return;
  }
  if (!validateStep2()) {
    goToStep(2, false);
    return;
  }
  if (!validateStep3()) {
    goToStep(3, false);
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
  if (soundEnabled) getAudioCtx();
  if (txt) txt.textContent = 'Sending...';
  setIcon(ICON_SPINNER, true);

  try {
    await emailjs.sendForm(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, form, EMAILJS_PUBLIC_KEY);
    launchRocket();
    if (txt) txt.textContent = 'Launched!';
    if (status) {
      status.textContent = 'Thanks — your message is in. Expect a reply within 24 hours.';
      status.classList.add('is-success');
    }
    setIcon(ICON_CHECK, false);
    form.reset();
    syncTileGroup('contactService', '');
    syncTileGroup('contactBudget', '');
    document.querySelectorAll('.tile-grid[data-sync]').forEach(g => g.removeAttribute('aria-invalid'));
    ['err-service', 'err-budget'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = '';
    });
    const prefill = document.getElementById('stepPrefill');
    if (prefill) {
      prefill.textContent = '';
      prefill.hidden = true;
    }
    FORM_RULES.forEach(rule => {
      const input = document.getElementById(rule.id);
      if (input) input.removeAttribute('aria-invalid');
    });
    setTimeout(() => {
      btn.disabled = false;
      if (txt) txt.textContent = 'Send Message';
      if (status) {
        status.textContent = '';
        status.className = 'form-status';
      }
      setIcon(ICON_ROCKET, false);
      goToStep(1, false);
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
      setIcon(ICON_ROCKET, false);
    }, 3500);
  }
};

// subtle Web Audio touch feedback
const ICON_SOUND_ON  = '<path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>';
const ICON_SOUND_OFF = '<path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="m22 9-6 6"/><path d="m16 9 6 6"/>';

let audioCtx = null;
let soundEnabled = true;
let lastSoundAt = 0;

function getAudioCtx() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!audioCtx) audioCtx = new AC();
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTouchSound(kind) {
  if (!soundEnabled) return;
  const nowMs = performance.now();
  const minGap = kind === 'tick' ? 36 : 60;
  if (nowMs - lastSoundAt < minGap) return;
  lastSoundAt = nowMs;

  const ctx = getAudioCtx();
  if (!ctx || ctx.state !== 'running') return;

  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  if (kind === 'tick') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(820, t);
    osc.frequency.exponentialRampToValueAtTime(440, t + 0.04);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.2, t + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.05);
  } else {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(320, t);
    osc.frequency.exponentialRampToValueAtTime(115, t + 0.062);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.28, t + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.075);
  }
}

function initSound() {
  const toggle = document.getElementById('soundToggle');
  const icon   = document.getElementById('soundIcon');
  soundEnabled = localStorage.getItem('pix3l_sound') !== 'off';

  const syncUI = () => {
    if (!toggle) return;
    toggle.setAttribute('aria-pressed', soundEnabled ? 'true' : 'false');
    toggle.classList.toggle('is-muted', !soundEnabled);
    if (icon) icon.innerHTML = soundEnabled ? ICON_SOUND_ON : ICON_SOUND_OFF;
  };
  syncUI();

  if (toggle) {
    toggle.addEventListener('click', () => {
      soundEnabled = !soundEnabled;
      localStorage.setItem('pix3l_sound', soundEnabled ? 'on' : 'off');
      syncUI();
      if (soundEnabled) {
        getAudioCtx();
        playTouchSound('tap');
      }
    });
  }

  const unlockEvents = ['pointerdown', 'touchstart', 'touchend', 'mousedown', 'click', 'keydown', 'wheel'];
  const cleanup = () => {
    unlockEvents.forEach(ev => window.removeEventListener(ev, unlock));
  };
  const unlock = () => {
    if (!soundEnabled) return;
    const ctx = getAudioCtx();
    if (!ctx) {
      cleanup();
      return;
    }
    if (ctx.state === 'running') {
      cleanup();
    } else if (typeof ctx.resume === 'function') {
      ctx.resume().then(() => {
        if (ctx.state === 'running') cleanup();
      }).catch(() => {});
    }
  };

  // attempt immediate startup where the browser allows autoplay
  if (soundEnabled) unlock();
  if (!audioCtx || audioCtx.state !== 'running') {
    unlockEvents.forEach(ev => window.addEventListener(ev, unlock, { passive: true }));
  }
}

// soft low-volume brown-noise fluid glide on scroll
function initScrollSound() {
  let lastY = window.scrollY || 0;
  let lastAt = performance.now();
  let smoothSpeed = 0;
  let stopTimer = null;

  let src = null;
  let filter = null;
  let gain = null;

  const ensureNodes = (ctx) => {
    if (src && ctx.state === 'running') return true;
    if (ctx.state !== 'running') return false;

    const len = Math.floor(ctx.sampleRate * 3);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.025 * white) / 1.025;
      data[i] = lastOut * 2.2;
    }
    // seamless loop crossfade so there is never a seam click
    const fade = Math.floor(ctx.sampleRate * 0.05);
    for (let i = 0; i < fade; i++) {
      const mix = i / fade;
      data[len - fade + i] = data[len - fade + i] * (1 - mix) + data[i] * mix;
    }

    src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 0.7;
    filter.frequency.value = 160;

    gain = ctx.createGain();
    gain.gain.value = 0.0001;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
    return true;
  };

  const fadeOut = () => {
    if (!audioCtx || !gain) return;
    smoothSpeed = 0;
    gain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.14);
  };

  window.addEventListener('scroll', () => {
    const y = window.scrollY || 0;
    const nowMs = performance.now();
    const delta = y - lastY;
    const dt = Math.max(8, nowMs - lastAt);
    lastY = y;
    lastAt = nowMs;

    if (!soundEnabled || document.body.style.overflow === 'hidden') {
      fadeOut();
      return;
    }
    if (!audioCtx || !ensureNodes(audioCtx)) return;
    if (Math.abs(delta) < 0.5) return;

    const rawSpeed = Math.min(1, Math.abs(delta) / dt / 2.2);
    smoothSpeed = smoothSpeed * 0.72 + rawSpeed * 0.28;

    const goingUp = delta < 0;
    const t = audioCtx.currentTime;
    const targetFreq = (goingUp ? 190 : 140) + smoothSpeed * (goingUp ? 270 : 240);
    const targetGain = 0.015 + smoothSpeed * 0.06;

    filter.frequency.setTargetAtTime(targetFreq, t, 0.09);
    gain.gain.setTargetAtTime(targetGain, t, 0.08);

    if (stopTimer) clearTimeout(stopTimer);
    stopTimer = setTimeout(fadeOut, 130);
  }, { passive: true });
}

// touch and hover highlight + sound for headings & controls
function initHeadingTouch() {
  const selector = '.hero-lead, .section-title, .contact-title, .client-quote, .nav-logo, .footer-logo, .work-card, .srv-row, .menu-nav-link, .lightbox-meta h3';
  const clear = el => setTimeout(() => el.classList.remove('is-touched'), 280);

  let lastHoverEl = null;

  const isWorkCard = node => !!(node && node.closest('.work-card, .work-trigger'));

  document.addEventListener('touchstart', e => {
    const el = e.target.closest(selector);
    if (el) {
      el.classList.add('is-touched');
      if (!isWorkCard(e.target)) playTouchSound('tap');
      return;
    }
    if (e.target.closest('button, a, .filter-btn, .tool-item') && !isWorkCard(e.target)) {
      playTouchSound('tap');
    }
  }, { passive: true });

  document.addEventListener('touchend', e => {
    const el = e.target.closest(selector);
    if (el) clear(el);
  }, { passive: true });

  document.addEventListener('touchcancel', e => {
    const el = e.target.closest(selector);
    if (el) clear(el);
  }, { passive: true });

  document.addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse') return;
    const el = e.target.closest(selector + ', .filter-btn, .btn-ghost, .btn-submit, .menu-trigger, .menu-close, .lightbox-close');
    if (el && el !== lastHoverEl) {
      lastHoverEl = el;
      if (!isWorkCard(e.target)) playTouchSound('tap');
    } else if (!el) {
      lastHoverEl = null;
    }
  }, { passive: true });

  document.addEventListener('click', e => {
    if (e.target.closest('#soundToggle')) return;
    if (isWorkCard(e.target)) return;
    if (e.target.closest('a, button, .srv-row')) {
      getAudioCtx();
      playTouchSound('tap');
    }
  });
}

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
