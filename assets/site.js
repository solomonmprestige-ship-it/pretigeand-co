/* Prestige & Co — shared script
   Cookie consent, mobile menu, custom cursor, reveal on scroll,
   footer year, and the apply-page form switcher. */

/* ─── Cookie consent (key "pc_consent") ─────────────────── */
(function () {
  var CONSENT_KEY = 'pc_consent';
  var stored;
  try { stored = localStorage.getItem(CONSENT_KEY); } catch (e) { stored = null; }

  function pcConsent(choice) {
    // Decline stops Google Analytics on this page at once; the line in each page's head keeps it off afterwards
    if (choice === 'denied') window['ga-disable-G-PMX1SWHYSB'] = true;
    if (typeof gtag === 'function') {
      gtag('consent', 'update', {
        analytics_storage: choice,
        ad_storage: choice,
        ad_user_data: choice,
        ad_personalization: choice
      });
    }
    try { localStorage.setItem(CONSENT_KEY, choice); } catch (e) {}
    var b = document.getElementById('pc-banner');
    if (b) { b.style.display = 'none'; document.body.style.paddingBottom = ''; }
  }
  window.pcConsent = pcConsent;

  if (stored === 'granted') {
    if (typeof gtag === 'function') {
      gtag('consent', 'update', {
        analytics_storage: 'granted',
        ad_storage: 'granted',
        ad_user_data: 'granted',
        ad_personalization: 'granted'
      });
    }
  } else if (!stored) {
    var show = function () {
      var b = document.getElementById('pc-banner');
      if (b) { b.style.display = 'block'; document.body.style.paddingBottom = b.offsetHeight + 'px'; }
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show);
    else show();
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-consent]');
    if (btn) pcConsent(btn.getAttribute('data-consent'));
  });
})();

/* ─── Mobile menu ───────────────────────────────────────── */
(function () {
  var toggle = document.querySelector('.nav-toggle');
  var menu = document.getElementById('nav-menu');
  if (!toggle || !menu) return;
  function setOpen(open) {
    menu.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.textContent = open ? 'Close' : 'Menu';
  }
  toggle.addEventListener('click', function () { setOpen(!menu.classList.contains('open')); });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.nav') && menu.classList.contains('open')) setOpen(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.classList.contains('open')) { setOpen(false); toggle.focus(); }
  });
  menu.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () { setOpen(false); });
  });
})();

/* ─── Footer year ───────────────────────────────────────── */
(function () {
  var y = document.getElementById('yr');
  if (y) y.textContent = new Date().getFullYear();
})();

/* ─── Reveal on scroll ──────────────────────────────────── */
(function () {
  window.__pcReveal = true;
  var root = document.documentElement;
  if (!root.classList.contains('reveal-on')) return;
  var els = document.querySelectorAll('.r');
  if (!('IntersectionObserver' in window)) {
    root.classList.remove('reveal-on');
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  els.forEach(function (el) { io.observe(el); });
})();

/* ─── Custom cursor (desktop, fine pointer, motion allowed) ─ */
(function () {
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!fine || calm) return;

  var dot = document.createElement('div');
  var ring = document.createElement('div');
  dot.className = 'cur is-hidden';
  ring.className = 'cur-ring is-hidden';
  dot.setAttribute('aria-hidden', 'true');
  ring.setAttribute('aria-hidden', 'true');
  document.body.appendChild(dot);
  document.body.appendChild(ring);
  document.documentElement.classList.add('has-cursor');

  var mx = -100, my = -100, rx = -100, ry = -100, running = false;
  function frame() {
    rx += (mx - rx) * 0.18;
    ry += (my - ry) * 0.18;
    ring.style.transform = 'translate3d(' + rx + 'px,' + ry + 'px,0)';
    if (Math.abs(mx - rx) > 0.1 || Math.abs(my - ry) > 0.1) requestAnimationFrame(frame);
    else running = false;
  }
  document.addEventListener('mousemove', function (e) {
    mx = e.clientX; my = e.clientY;
    dot.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0)';
    dot.classList.remove('is-hidden');
    ring.classList.remove('is-hidden');
    if (!running) { running = true; requestAnimationFrame(frame); }
  });
  document.addEventListener('mouseleave', function () {
    dot.classList.add('is-hidden');
    ring.classList.add('is-hidden');
  });
  var LINKS = 'a, button, label, select, input[type="submit"], input[type="checkbox"], input[type="file"], [role="button"]';
  document.addEventListener('mouseover', function (e) {
    ring.classList.toggle('is-link', !!e.target.closest(LINKS));
  });
})();

/* ─── Apply page: form switcher (only runs on /apply/) ──── */
(function () {
  if (!document.getElementById('form-bo')) return;
  var params = new URLSearchParams(window.location.search);
  var type = params.get('type') || 'business-owner';
  // FACT_FIND: these types have a fact find, so the visitor goes straight to it. The others keep their form.
  var factFind = { 'business-owner': '', 'investor': '/buying-a-business', 'capital-investor': '/investing' };
  if (type in factFind) { window.location.replace('https://crm.prestigeand.co/start' + factFind[type] + '?from=apply'); return; }
  var service = params.get('service') || '';
  var configs = {
    'business-owner': {
      title: 'Apply to work with us',
      intro: 'Tell us about your business, what you want to achieve, and by when.',
      formId: 'form-bo'
    },
    'investor': {
      title: 'Apply to work with us',
      intro: 'Tell us what you are looking for: sectors, deal size and location. We work with buyers seeking a controlling stake (50% or more).',
      formId: 'form-inv'
    },
    'capital-investor': {
      title: 'Book an Open and Explore meeting',
      intro: 'Register below. Once we\u2019ve verified your firm, we\u2019ll send you our fact find, then arrange your Open and Explore meeting.',
      formId: 'form-capinv'
    },
    'property': {
      title: 'Apply to work with us',
      intro: 'Tell us about the property opportunity, and what you want to achieve.',
      formId: 'form-prop'
    },
    'introducer': {
      title: 'Apply to work with us',
      intro: 'Tell us about your firm, your clients and the referrals you have in mind.',
      formId: 'form-intro'
    },
    'energy': {
      title: 'Apply to work with us — Energy',
      intro: 'Tell us about your business or trade, what you want to achieve, and by when.',
      formId: 'form-en'
    },
    'commodities': {
      title: 'Apply to work with us — Commodities',
      intro: 'Tell us about your business or trade, what you want to achieve, and by when.',
      formId: 'form-cm'
    }
  };
  var cfg = configs[type] || configs['business-owner'];
  var titleEl = document.getElementById('page-title');
  var introEl = document.getElementById('page-intro');
  if (titleEl) {
    titleEl.textContent = service ? cfg.title + ' — ' + service : cfg.title;
    document.title = titleEl.textContent + ' — Prestige & Co';
  }
  if (introEl) introEl.textContent = cfg.intro;
  if (service) {
    var svcEl = document.getElementById('f-service');
    if (svcEl) svcEl.value = service;
  }
  var formEl = document.getElementById(cfg.formId);
  if (formEl) formEl.style.display = 'flex';
  document.querySelectorAll('.f-select').forEach(function (sel) {
    sel.addEventListener('change', function () {
      this.classList.toggle('has-value', this.value !== '');
    });
  });
})();

/* ─── Menu groups (Focus sectors, Services, Who we work with) ─ */
(function () {
  var toggles = document.querySelectorAll('.sub-toggle');
  function closeAll(except) {
    toggles.forEach(function (t) {
      if (t !== except) { t.setAttribute('aria-expanded', 'false'); t.parentNode.classList.remove('open'); }
    });
  }
  toggles.forEach(function (t) {
    t.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = t.getAttribute('aria-expanded') !== 'true';
      closeAll(t);
      t.setAttribute('aria-expanded', open ? 'true' : 'false');
      t.parentNode.classList.toggle('open', open);
    });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.has-sub')) closeAll(null); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(null); });
})();

/* ─── Cookie settings link (footer): show the choice again ─ */
(function () {
  document.addEventListener('click', function (e) {
    if (!e.target.closest('[data-cookie-settings]')) return;
    var b = document.getElementById('pc-banner');
    if (b) { b.style.display = 'block'; document.body.style.paddingBottom = b.offsetHeight + 'px'; }
  });
})();

// Investor form: the LinkedIn link is required unless "I don't have a LinkedIn profile" is ticked
(function () {
  var box = document.getElementById('ci-no-linkedin');
  var url = document.getElementById('ci-linkedin');
  if (!box || !url) return;
  function sync() {
    url.required = !box.checked;
    url.disabled = box.checked;
    if (box.checked) url.value = '';
  }
  box.addEventListener('change', sync);
  sync();
})();

/* Timeline cards: same height for every card (symmetry) */
(function(){
  var cards=document.querySelectorAll('.tl-card');
  if(!cards.length) return;
  function eq(){
    var max=0;
    cards.forEach(function(c){c.style.minHeight='';});
    cards.forEach(function(c){
      var d=c.style.display; c.style.display='flex';
      max=Math.max(max,c.getBoundingClientRect().height); c.style.display=d;
    });
    cards.forEach(function(c){c.style.minHeight=Math.ceil(max)+'px';});
  }
  window.addEventListener('load',eq);
  window.addEventListener('resize',eq);
})();
