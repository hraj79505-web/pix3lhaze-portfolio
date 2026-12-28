/* ================================================
   pix3lhaze — script.js (Zero-bloat vanilla JS)
   Interactive Optical Viewfinder Hero + idle-free rAF
   ================================================ */

'use strict';

const ICON_ARROW   = '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>';
const ICON_SPINNER = '<path d="M21 12a9 9 0 1 1-6.219-8.56"/>';
const ICON_CHECK   = '<path d="M20 6 9 17l-5-5"/>';
const ICON_ALERT   = '<path d="M12 9v4"/><path d="M12 17h.01"/><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/>';

const EMAILJS_SERVICE_ID  = 'service_sxvrwj6';
const EMAILJS_TEMPLATE_ID = 'template_jqujmll';
const EMAILJS_PUBLIC_KEY  = '5ipBI6nAKDHFqSDGo';

const HERO_FRAMES = [
  {
    num: '01',
    label: 'watch madhuram',
    aperture: 'f/1.4 · 60fps',
    title: "Madhuram '26 — Cultural Event Edit",
    desc: 'High-energy stage performance & beat-synced video edit',
    poster: 'videos/thumb_madhuram_hero.webp',
    src: 'videos/video1.mp4',
    type: 'video'
  },
  {
    num: '02',
    label: 'watch cine reel',
    aperture: 'f/1.8 · 4K',
    title: 'Cinematography Reel #1',
    desc: 'Shot & Directed by Himanshu Raj (@pix3lhaze) · 4K 60fps',
    poster: 'videos/thumb_cine1.webp',
    src: 'videos/cine1.mp4',
    type: 'video'
  },
  {
    num: '03',
    label: 'watch reel #2',
    aperture: 'f/2.0 · 60fps',
    title: 'Video Edit #2 — Commercial Reel',
    desc: 'Color graded & beat-synced edit · 4K 60fps',
    poster: 'videos/thumb2.webp',
    src: 'videos/video2_web.mp4',
    type: 'video'
  },
  {
    num: '04',
    label: 'view frame #1',
    aperture: 'f/2.8 · raw',
    title: 'Photography #1 — Portrait & Fine Art',
    desc: 'Fine Art & Portrait Photography by Himanshu Raj',
    poster: 'images/photo1_web.webp',
    src: 'images/photo1_web.webp',
    type: 'image'
  },
  {
    num: '05',
    label: 'view aesthetics',
    aperture: 'f/4.0 · raw',
    title: 'Photography #2 — Visual Aesthetics',
    desc: 'Landscape & Visual Aesthetics by Himanshu Raj',
    poster: 'images/photo2_web.webp',
    src: 'images/photo2_web.webp',
    type: 'image'
  }
];

document.addEventListener('DOMContentLoaded', () => {
  if (typeof emailjs !== 'undefined') {
    emailjs.init(EMAILJS_PUBLIC_KEY);
  }
  initLoader();
  initInteractiveHero();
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

/* ── 1. SNAPPY PRELOADER (~450ms, once per session) ── */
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

  if (!loader || reduced || sessionStorage.getItem('pix3l:loader-v4') === '1') {
    if (loader) loader.style.display = 'none';
    document.body.classList.add('is-ready');
    return;
  }

  sessionStorage.setItem('pix3l:loader-v4', '1');
  const start = performance.now();
  const duration = 420;

  function step(now) {
    const p = Math.min(1, (now - start) / duration);
    if (numEl) numEl.textContent = String(Math.round(p * 100)).padStart(3, '0');
    if (bar) bar.style.transform = 'scaleX(' + p + ')';
    if (p < 1) requestAnimationFrame(step);
    else setTimeout(finish, 60);
  }
  requestAnimationFrame(step);
}

/* ── 2. INTERACTIVE OPTICAL VIEWFINDER HERO ── */
function initInteractiveHero() {
  const hero      = document.getElementById('hero');
  const stage     = document.getElementById('heroStage');
  const ambient   = document.getElementById('heroAmbient');
  const aperture  = document.getElementById('heroAperture');
  const ring      = document.getElementById('heroLensRing');
  const lensLabel = document.getElementById('heroLensLabel');
  const hudFrame  = document.getElementById('heroHudFrame');
  const hudCoords = document.getElementById('heroHudCoords');
  const openBtn   = document.getElementById('heroOpenBtn');
  const openText  = document.getElementById('heroOpenText');
  const canvas    = document.getElementById('heroGrid');
  const frameBtns = document.querySelectorAll('.hf-btn');
  if (!hero || !stage || !ambient || !aperture) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let activeIdx = 0;

  // Target & smoothed lens position (upper open canvas on mobile so headline stays crystal clear)
  let rect = stage.getBoundingClientRect();
  const isMobileInit = () => window.innerWidth <= 720;
  let tx = rect.width * (isMobileInit() ? 0.5 : 0.62);
  let ty = rect.height * (isMobileInit() ? 0.28 : 0.42);
  let cx = tx;
  let cy = ty;
  let rafId = null;

  // Canvas viewfinder crosshair ticks (idle-free: redraws only while lens moves/resizes)
  const ctx = canvas && !reduced ? canvas.getContext('2d') : null;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const resizeCanvas = () => {
    rect = stage.getBoundingClientRect();
    if (!ctx) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawGrid(cx, cy);
  };

  function drawGrid(px, py) {
    if (!ctx) return;
    const w = rect.width;
    const h = rect.height;
    ctx.clearRect(0, 0, w, h);

    const gap = w < 640 ? 48 : 64;
    const maxDist = w < 640 ? 180 : 260;

    for (let y = gap / 2; y < h; y += gap) {
      for (let x = gap / 2; x < w; x += gap) {
        const dx = px - x;
        const dy = py - y;
        const dist = Math.hypot(dx, dy);
        const pull = Math.max(0, 1 - dist / maxDist);
        const len = 3.5 + pull * 6.5;
        const alpha = 0.1 + pull * 0.45;
        const angle = pull > 0 ? Math.atan2(dy, dx) : 0;

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        ctx.strokeStyle = pull > 0.35
          ? 'rgba(201, 168, 76, ' + alpha.toFixed(2) + ')'
          : 'rgba(240, 237, 232, ' + alpha.toFixed(2) + ')';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-len, 0);
        ctx.lineTo(len, 0);
        if (pull < 0.15) {
          ctx.moveTo(0, -len);
          ctx.lineTo(0, len);
        }
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  const updateLensDOM = () => {
    const pxPct = (cx / Math.max(1, rect.width)) * 100;
    const pyPct = (cy / Math.max(1, rect.height)) * 100;
    stage.style.setProperty('--mx', cx.toFixed(1) + 'px');
    stage.style.setProperty('--my', cy.toFixed(1) + 'px');
    if (ring) {
      ring.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
    }
    if (hudCoords) {
      const ix = String(Math.round(Math.max(0, Math.min(100, pxPct)))).padStart(3, '0');
      const iy = String(Math.round(Math.max(0, Math.min(100, pyPct)))).padStart(3, '0');
      hudCoords.textContent = 'X ' + ix + ' · Y ' + iy;
    }
    drawGrid(cx, cy);
  };

  const stepLens = () => {
    cx += (tx - cx) * 0.15;
    cy += (ty - cy) * 0.15;
    updateLensDOM();
    if (Math.abs(tx - cx) > 0.35 || Math.abs(ty - cy) > 0.35) {
      rafId = requestAnimationFrame(stepLens);
    } else {
      cx = tx;
      cy = ty;
      updateLensDOM();
      rafId = null;
    }
  };

  const setTarget = (clientX, clientY) => {
    if (reduced) return;
    rect = stage.getBoundingClientRect();
    tx = Math.max(0, Math.min(rect.width, clientX - rect.left));
    ty = Math.max(0, Math.min(rect.height, clientY - rect.top));
    if (!rafId) rafId = requestAnimationFrame(stepLens);
  };

  // Pointer (mouse) tracking
  hero.addEventListener('mouseenter', () => document.body.classList.add('in-hero-stage'));
  hero.addEventListener('mouseleave', () => document.body.classList.remove('in-hero-stage'));
  hero.addEventListener('mousemove', e => setTarget(e.clientX, e.clientY), { passive: true });

  // Touch drag/tap tracking on phone (never blocks vertical scroll or hijacks tab taps)
  hero.addEventListener('touchstart', e => {
    if (e.target.closest('a, button, .hero-foot')) return;
    const t = e.touches[0];
    if (t) setTarget(t.clientX, t.clientY);
  }, { passive: true });
  hero.addEventListener('touchmove', e => {
    if (e.target.closest('a, button, .hero-foot')) return;
    const t = e.touches[0];
    if (t) setTarget(t.clientX, t.clientY);
  }, { passive: true });

  // Click empty stage area to open the currently focused frame
  stage.addEventListener('click', () => {
    const f = HERO_FRAMES[activeIdx];
    if (f) window.openLightbox(f.title, f.desc, f.src, f.type);
  });

  // Switch active frame (with subtle optical shutter fade)
  const selectFrame = (idx) => {
    if (idx < 0 || idx >= HERO_FRAMES.length) return;
    activeIdx = idx;
    const f = HERO_FRAMES[idx];

    frameBtns.forEach((b, i) => {
      const isActive = i === idx;
      b.classList.toggle('active', isActive);
      b.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });

    if (hudFrame) hudFrame.textContent = 'FRAME ' + f.num + ' / 05';
    if (lensLabel) lensLabel.textContent = f.aperture;
    if (openText) openText.textContent = f.label;

    stage.classList.add('is-swapping');
    const preload = new Image();
    preload.onload = () => {
      ambient.src = f.poster;
      aperture.src = f.poster;
      aperture.alt = 'Featured frame — ' + f.title;
      stage.classList.remove('is-swapping');
    };
    preload.onerror = () => stage.classList.remove('is-swapping');
    preload.src = f.poster;
  };

  frameBtns.forEach(btn => {
    btn.addEventListener('click', () => selectFrame(parseInt(btn.dataset.frame, 10)));
  });

  if (openBtn) {
    openBtn.addEventListener('click', () => {
      const f = HERO_FRAMES[activeIdx];
      if (f) window.openLightbox(f.title, f.desc, f.src, f.type);
    });
  }

  // Arrow keys cycle hero frames when not typing or in lightbox/menu
  document.addEventListener('keydown', e => {
    if (document.body.style.overflow === 'hidden') return;
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (window.scrollY > window.innerHeight * 0.7) return;
    if (e.key === 'ArrowRight') selectFrame((activeIdx + 1) % HERO_FRAMES.length);
    if (e.key === 'ArrowLeft') selectFrame((activeIdx - 1 + HERO_FRAMES.length) % HERO_FRAMES.length);
  });

  // Initial sizing & lens placement
  if (lensLabel) lensLabel.textContent = HERO_FRAMES[0].aperture;
  resizeCanvas();
  if (!reduced) updateLensDOM();
  window.addEventListener('resize', () => {
    const prevW = rect.width || 1;
    const prevH = rect.height || 1;
    const rx = cx / prevW;
    const ry = cy / prevH;
    resizeCanvas();
    cx = tx = rect.width * rx;
    cy = ty = rect.height * ry;
    if (!reduced) updateLensDOM();
  }, { passive: true });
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
    el.style.fontSize = Math.min(scaled, 220) + 'px';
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
