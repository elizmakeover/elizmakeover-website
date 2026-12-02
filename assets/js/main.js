/* Elizmakeover — shared site script */
(function () {
  'use strict';

  /* Business WhatsApp number (international format, no + or spaces) */
  var WHATSAPP_NUMBER = '233245078869';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------- ACTIVE NAV LINK ---------- */
  var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  $$('.nav-links a, .mobile-link').forEach(function (a) {
    var href = (a.getAttribute('href') || '').split('#')[0].toLowerCase();
    if (href && href === page) a.classList.add('active');
  });

  /* ---------- NAVBAR SCROLL ---------- */
  var navbar = $('#navbar');
  function updateNavbar() {
    if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 80);
  }
  window.addEventListener('scroll', updateNavbar, { passive: true });
  updateNavbar();

  /* ---------- HERO LOADED (subtle zoom) ---------- */
  var hero = $('.hero');
  if (hero) setTimeout(function () { hero.classList.add('loaded'); }, 100);

  /* ---------- MOBILE MENU ---------- */
  var hamburger = $('#hamburger');
  var mobileMenu = $('#mobileMenu');

  function toggleMenu(force) {
    if (!hamburger || !mobileMenu) return;
    var isOpen = force !== undefined ? force : !mobileMenu.classList.contains('open');
    hamburger.classList.toggle('active', isOpen);
    mobileMenu.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
    if (isOpen && mobileClose) setTimeout(function () { mobileClose.focus(); }, 50);
  }
  var mobileClose = $('#mobileClose');
  if (hamburger) hamburger.addEventListener('click', function () { toggleMenu(); });
  if (mobileClose) mobileClose.addEventListener('click', function () {
    toggleMenu(false);
    if (hamburger) hamburger.focus();
  });
  /* Any link inside the menu (pages, logo, call, directions) closes it */
  $$('.mobile-link, .mobile-menu-logo, .mobile-menu-foot a').forEach(function (link) {
    link.addEventListener('click', function () { toggleMenu(false); });
  });

  /* ---------- LIGHTBOX ---------- */
  var lightbox = $('#lightbox');
  var lightboxImg = $('#lightboxImg');
  var lightboxVideo = $('#lightboxVideo');
  var lightboxClose = $('#lightboxClose');
  var lastFocused = null;

  function stopLightboxVideo() {
    if (!lightboxVideo) return;
    lightboxVideo.pause();
    lightboxVideo.removeAttribute('src');
    lightboxVideo.load();
  }

  function openLightbox(item) {
    if (!lightbox) return;
    lastFocused = document.activeElement;
    var videoSrc = item.getAttribute('data-video');
    if (videoSrc && lightboxVideo) {
      var tileVideo = $('video', item);
      lightboxImg.hidden = true;
      lightboxVideo.hidden = false;
      lightboxVideo.poster = tileVideo ? tileVideo.getAttribute('poster') : '';
      lightboxVideo.src = videoSrc;
      var p = lightboxVideo.play();
      if (p && p.catch) p.catch(function () {});
    } else {
      var img = $('img', item);
      if (lightboxVideo) { stopLightboxVideo(); lightboxVideo.hidden = true; }
      lightboxImg.hidden = false;
      lightboxImg.src = item.getAttribute('data-src') || (img && img.src);
      lightboxImg.alt = img ? img.alt : 'Gallery preview';
    }
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
    lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
    stopLightboxVideo();
    setTimeout(function () { lightboxImg.src = ''; }, 400);
    if (lastFocused) lastFocused.focus();
  }

  /* Video tiles: preview on hover (desktop); click opens the player */
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  $$('.gallery-video').forEach(function (item) {
    var v = $('video', item);
    if (!v || reduceMotion) return;
    item.addEventListener('mouseenter', function () {
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
    });
    item.addEventListener('mouseleave', function () { v.pause(); });
  });

  if (lightbox) {
    $$('.gallery-item').forEach(function (item) {
      item.setAttribute('tabindex', '0');
      item.setAttribute('role', 'button');
      item.addEventListener('click', function () { openLightbox(item); });
      item.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(item); }
      });
    });
    lightboxClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', function (e) { if (e.target === lightbox) closeLightbox(); });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (mobileMenu && mobileMenu.classList.contains('open')) toggleMenu(false);
    if (lightbox && lightbox.classList.contains('open')) closeLightbox();
  });

  /* ---------- GALLERY FILTER ---------- */
  var filterBtns = $$('.filter-btn');
  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.getAttribute('data-filter');
      filterBtns.forEach(function (b) {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-pressed', String(b === btn));
      });
      $$('.gallery-full .gallery-item').forEach(function (item) {
        var show = f === 'all' || (item.getAttribute('data-cat') || '').split(' ').indexOf(f) !== -1;
        item.classList.toggle('is-hidden', !show);
        if (show) item.classList.add('visible');
      });
    });
  });

  /* ---------- SMOOTH SCROLL (same-page anchors only) ---------- */
  $$('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var id = anchor.getAttribute('href');
      if (id.length < 2) return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    });
  });

  /* ---------- REVEAL ANIMATIONS ---------- */
  var revealEls = $$('.reveal, .reveal-left, .reveal-right');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('visible'); });
  }

  /* ---------- ENQUIRY FORM → WHATSAPP ---------- */
  var form = $('#enquiryForm');
  if (!form) return;

  var formMessage = $('#formMessage');
  var courseSelect = $('#course');
  var interestSelect = $('#interest');

  function setSelect(select, value) {
    if (!select || !value) return;
    for (var i = 0; i < select.options.length; i++) {
      if (select.options[i].value === value) { select.value = value; return; }
    }
  }

  function markInvalid(field) {
    field.style.borderColor = '#b03a2e';
    field.style.boxShadow = '0 0 0 3px rgba(176, 58, 46, 0.08)';
    field.setAttribute('aria-invalid', 'true');
  }

  function clearInvalid(field) {
    field.style.borderColor = '';
    field.style.boxShadow = '';
    field.removeAttribute('aria-invalid');
  }

  function showMessage(text, type) {
    formMessage.textContent = text;
    formMessage.className = 'form-message ' + type;
    formMessage.style.display = 'block';
  }

  function clearMessage() {
    formMessage.style.display = 'none';
    formMessage.textContent = '';
    formMessage.className = 'form-message';
  }

  /* Pre-fill from links like admissions.html?course=Makeup&interest=Training#register */
  var params = new URLSearchParams(location.search);
  setSelect(courseSelect, params.get('course'));
  setSelect(interestSelect, params.get('interest'));

  /* Pre-fill from same-page buttons with data-course / data-interest */
  $$('[data-course]').forEach(function (el) {
    el.addEventListener('click', function () {
      setSelect(courseSelect, el.getAttribute('data-course'));
      clearInvalid(courseSelect);
    });
  });
  $$('[data-interest]').forEach(function (el) {
    el.addEventListener('click', function () { setSelect(interestSelect, el.getAttribute('data-interest')); });
  });

  $$('.form-control', form).forEach(function (field) {
    field.addEventListener('input', function () { clearInvalid(field); });
    field.addEventListener('change', function () { clearInvalid(field); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    clearMessage();

    var fullName = $('#fullName');
    var phone = $('#phone');
    var email = $('#email');
    var contactMethod = $('#contactMethod');
    var message = $('#message');

    [fullName, phone, email, courseSelect].forEach(clearInvalid);
    var firstInvalid = null;
    function fail(field) { markInvalid(field); if (!firstInvalid) firstInvalid = field; }

    if (!fullName.value.trim()) fail(fullName);

    /* Accept local (024 000 0000) or international (+233 24 000 0000) numbers */
    var digits = phone.value.replace(/[^\d]/g, '');
    if (digits.length < 9 || digits.length > 15) fail(phone);

    var emailValue = email.value.trim();
    if (emailValue && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) fail(email);

    if (!courseSelect.value) fail(courseSelect);

    if (firstInvalid) {
      showMessage('Please check the highlighted fields and try again.', 'error');
      firstInvalid.focus();
      return;
    }

    var lines = [
      'Hello ElizMakeover! I found you through your website.',
      '',
      '*' + (interestSelect.value === 'Training' ? 'Training Registration' : 'Service Booking') + '*',
      'Name: ' + fullName.value.trim(),
      'Phone: ' + phone.value.trim(),
      'Skill/Service: ' + courseSelect.value
    ];
    if (emailValue) lines.push('Email: ' + emailValue);
    lines.push('Preferred contact: ' + contactMethod.value);
    if (message.value.trim()) lines.push('', message.value.trim());

    var url = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(lines.join('\n'));
    var win = window.open(url, '_blank');
    if (win) { win.opener = null; } else { window.location.href = url; }

    showMessage(
      'Medaase (thank you), ' + fullName.value.trim() + '! WhatsApp is opening with your details filled in. Press send and we will reply soon. If it does not open, call or WhatsApp us on 024 507 8869.',
      'success'
    );
    form.reset();
  });
})();

/* Footer year */
(function () {
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
