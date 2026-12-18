(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* Sticky header state + mobile menu */
  var header = $('.header');
  var nav = $('#nav');
  var menuBtn = $('.menu-btn');
  var onScroll = function () { header.classList.toggle('is-stuck', window.scrollY > 40); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var setMenu = function (open) {
    if (open) document.documentElement.style.setProperty('--nav-top', header.getBoundingClientRect().bottom + 'px');
    nav.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  menuBtn.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  window.addEventListener('resize', function () { if (window.innerWidth > 1020) setMenu(false); });

  /* Reveal on scroll, staggered within each group */
  var reveals = $$('.reveal');
  reveals.forEach(function (el) {
    var sibs = $$(':scope > .reveal', el.parentElement);
    var i = sibs.indexOf(el);
    if (i > 0) el.style.setProperty('--d', Math.min(i % 4, 3) * 0.07 + 's');
  });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* Lightbox: gallery photos and the Vimeo reel (the player only loads on click) */
  var box = $('#lightbox');
  var stage = $('#lb-stage');
  var cap = $('#lb-cap');
  var REEL = 'https://player.vimeo.com/video/1028968212?h=720b13360b&autoplay=1&title=0&byline=0&portrait=0';
  var openBox = function (node, text) {
    stage.innerHTML = '';
    stage.appendChild(node);
    cap.textContent = text || '';
    if (box.showModal) box.showModal(); else box.setAttribute('open', '');
  };
  var closeBox = function () { if (box.open) box.close(); };
  box.addEventListener('close', function () { stage.innerHTML = ''; });
  box.addEventListener('click', function (e) { if (e.target === box) closeBox(); });
  $('.lb-close').addEventListener('click', closeBox);

  $$('.shot').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var img = new Image();
      img.src = btn.getAttribute('data-full');
      img.alt = $('img', btn).alt;
      openBox(img, btn.getAttribute('data-cap'));
    });
  });
  $$('[data-reel]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = REEL;
      f.title = 'Grace Drone Services promotional reel';
      f.allow = 'autoplay; fullscreen; picture-in-picture';
      f.setAttribute('allowfullscreen', '');
      openBox(f, 'Grace Drone Services reel, hosted on Vimeo');
    });
  });

  /* FAQ: one answer open at a time */
  var faqs = $$('.faq details');
  faqs.forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (d.open) faqs.forEach(function (o) { if (o !== d) o.open = false; });
    });
  });

  /* Quote form */
  var form = $('#quote-form');
  var drop = $('#drop');
  var fileInput = $('#f-files');
  var fileList = $('#files');
  var status = $('#form-status');
  var service = $('#f-service');

  $$('[data-pick]').forEach(function (a) {
    a.addEventListener('click', function () { service.value = a.getAttribute('data-pick'); });
  });

  fileInput.addEventListener('change', function () {
    fileList.innerHTML = '';
    Array.prototype.forEach.call(fileInput.files, function (f) {
      var li = document.createElement('li');
      var name = document.createElement('span');
      name.textContent = f.name;
      var size = document.createElement('small');
      size.textContent = f.size > 1048576 ? (f.size / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(f.size / 1024)) + ' KB';
      li.appendChild(name); li.appendChild(size);
      fileList.appendChild(li);
    });
  });
  ['dragenter', 'dragover'].forEach(function (ev) { drop.addEventListener(ev, function () { drop.classList.add('is-over'); }); });
  ['dragleave', 'drop'].forEach(function (ev) { drop.addEventListener(ev, function () { drop.classList.remove('is-over'); }); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var firstBad = null;
    $$('[required]', form).forEach(function (f) {
      var bad = !f.checkValidity();
      f.classList.toggle('is-invalid', bad);
      if (bad && !firstBad) firstBad = f;
    });
    if (firstBad) {
      status.className = 'form-status is-err';
      status.textContent = 'Please add your name, phone, a valid email and a service so we can reply.';
      firstBad.focus();
      return;
    }
    status.className = 'form-status is-ok';
    status.textContent = 'This is a sample form, so nothing was sent. On the live site this request would go to Grace Drone Services. For now, call 973-283-5083 or email Pilot@gracedroneservices.com.';
  });
  form.addEventListener('input', function (e) {
    if (e.target.classList.contains('is-invalid') && e.target.checkValidity()) e.target.classList.remove('is-invalid');
  });
})();
