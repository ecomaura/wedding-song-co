/* The Wedding Song Co. — main.js (v1.1.0) */
(function () {
  'use strict';
  var d = document, root = d.documentElement, body = d.body;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };

  /* Header state */
  var header = $('.site-header');
  function onScroll() {
    header.classList.toggle('scrolled', window.scrollY > 20);
  }
  onScroll();

  /* Mobile nav */
  var btn = $('.menu-btn');
  function setNav(open) {
    body.classList.toggle('nav-open', open);
    root.classList.toggle('nav-open', open);
    btn.setAttribute('aria-expanded', open);
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (btn) {
    btn.addEventListener('click', function () { setNav(!body.classList.contains('nav-open')); });
    $$('.mobile-nav a').forEach(function (a) { a.addEventListener('click', function () { setNav(false); }); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') setNav(false); });
    window.matchMedia('(min-width:1000px)').addEventListener('change', function (m) { if (m.matches) setNav(false); });
  }

  /* Page transitions */
  $$('a[href]').forEach(function (a) {
    var h = a.getAttribute('href');
    if (!h || h.charAt(0) === '#' || /^(https?:|mailto:|tel:)/.test(h) || a.target === '_blank') return;
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || reduce) return;
      e.preventDefault();
      body.classList.add('leaving');
      setTimeout(function () { window.location.href = h; }, 260);
    });
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted) body.classList.remove('leaving'); });

  /* Reveal on scroll */
  var items = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          var el = en.target; el.classList.add('in'); io.unobserve(el);
          el.addEventListener('transitionend', function f(ev) {
            if (ev.target === el && ev.propertyName === 'opacity') { el.removeAttribute('data-reveal'); el.removeEventListener('transitionend', f); }
          });
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else { items.forEach(function (el) { el.classList.add('in'); }); }

  /* Counters */
  $$('[data-count]').forEach(function (el) {
    var end = parseFloat(el.dataset.count), suffix = el.dataset.suffix || '', done = false;
    function run() {
      if (done) return; done = true;
      if (reduce) { el.textContent = end + suffix; return; }
      var t0 = performance.now(), dur = 1600;
      (function tick(t) {
        var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 4);
        el.textContent = Math.round(end * e) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en, o) { if (en[0].isIntersecting) { run(); o.disconnect(); } }, { threshold: .5 }).observe(el);
    } else run();
  });

  /* Hero parallax (very light) */
  var hm = $('.hero-media');
  if (hm && !reduce) {
    var tick = false;
    window.addEventListener('scroll', function () {
      if (tick) return; tick = true;
      requestAnimationFrame(function () {
        var y = Math.min(window.scrollY, 700);
        hm.style.transform = 'translate3d(0,' + (y * 0.12).toFixed(1) + 'px,0) scale(' + (1 + y * 0.00012).toFixed(4) + ')';
        tick = false;
      });
    }, { passive: true });
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Sample players */
  var current = null;
  function fmt(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  $$('.track').forEach(function (tr) {
    var wave = $('.wave', tr), timeEl = $('.time', tr), play = $('.play', tr);
    if (!wave || !play) return;
    var total = parseInt(tr.dataset.seconds, 10) || 200, N = 38, bars = [];
    var seed = (tr.dataset.seed || tr.textContent.length) * 1;
    for (var i = 0; i < N; i++) {
      var s = document.createElement('span');
      var h = 18 + Math.abs(Math.sin((i + 1) * 1.7 + seed) * 62 + Math.sin(i * .6 + seed) * 20);
      s.style.setProperty('--h', Math.min(100, h) + '%'); s.style.setProperty('--k', i);
      wave.appendChild(s); bars.push(s);
    }
    var pos = 0, timer = null, audio = tr.dataset.src ? new Audio(tr.dataset.src) : null;
    function paint() {
      var on = Math.round(pos / total * N);
      bars.forEach(function (b, i) { b.classList.toggle('on', i < on); });
      if (timeEl) timeEl.textContent = pos > 0 ? fmt(pos) + ' / ' + fmt(total) : fmt(total);
    }
    function stop() {
      tr.classList.remove('is-playing'); play.setAttribute('aria-pressed', 'false');
      clearInterval(timer); if (audio) audio.pause();
    }
    function start() {
      if (current && current !== stop_ref) current();
      current = stop_ref;
      tr.classList.add('is-playing'); play.setAttribute('aria-pressed', 'true');
      if (audio) { audio.currentTime = pos; audio.play().catch(function () {}); }
      timer = setInterval(function () {
        pos = audio ? audio.currentTime : pos + .25;
        if (pos >= total) { pos = 0; stop(); }
        paint();
      }, 250);
    }
    var stop_ref = stop;
    play.addEventListener('click', function () { tr.classList.contains('is-playing') ? stop() : start(); });
    wave.addEventListener('click', function (e) {
      var r = wave.getBoundingClientRect(); pos = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * total;
      if (audio) audio.currentTime = pos; paint(); if (!tr.classList.contains('is-playing')) start();
    });
    paint();
  });

  /* Confetti pop on buttons and play */
  if (!reduce) {
    var cols = ['#ff5d8f', '#ffc93c', '#22d3c5', '#7c5cff', '#ff8a3d'];
    d.addEventListener('pointerdown', function (e) {
      var t = e.target.closest && e.target.closest('.btn, .play, .filter');
      if (!t) return;
      var box = d.createElement('div'); box.className = 'confetti';
      box.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)';
      for (var i = 0; i < 14; i++) {
        var p = d.createElement('i'), a = Math.random() * Math.PI * 2, dist = 40 + Math.random() * 60;
        p.style.setProperty('--col', cols[i % cols.length]);
        p.style.setProperty('--x', Math.cos(a) * dist + 'px');
        p.style.setProperty('--y', Math.sin(a) * dist - 20 + 'px');
        p.style.setProperty('--r', (Math.random() * 540 - 270) + 'deg');
        box.appendChild(p);
      }
      body.appendChild(box); setTimeout(function () { box.remove(); }, 900);
    });
  }

  /* Sample filters */
  var filters = $$('.filter');
  filters.forEach(function (f) {
    f.addEventListener('click', function () {
      filters.forEach(function (x) { x.classList.remove('active'); x.setAttribute('aria-pressed', 'false'); });
      f.classList.add('active'); f.setAttribute('aria-pressed', 'true');
      var cat = f.dataset.filter, n = 0;
      $$('.tracks .track').forEach(function (t) {
        var show = cat === 'all' || t.dataset.cat === cat;
        t.hidden = !show; t.classList.remove('pop');
        if (show) { void t.offsetWidth; t.style.animationDelay = (n++ * 60) + 'ms'; t.classList.add('pop'); }
      });
    });
  });

  /* FAQ */
  $$('.faq-item').forEach(function (it) {
    var q = $('.faq-q', it);
    q.addEventListener('click', function () {
      var open = it.classList.toggle('open'); q.setAttribute('aria-expanded', open);
    });
  });

  /* WhatsApp enquiry form */
  var num = body.dataset.wa;
  var form = $('#enquiry');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var v = function (n) { return (form.elements[n].value || '').trim(); };
      var msg = 'Hi The Wedding Song Co.! I\'d like to create a custom song.\n\n' +
        'Names: ' + v('names') + '\nOccasion: ' + v('occasion') + '\nEvent date: ' + (v('date') || 'Not fixed yet') +
        '\nSong language: ' + (v('language') || 'Not sure yet') + '\nPackage: ' + v('package') +
        '\nPhone: ' + v('phone') + '\n\nOur story:\n' + v('story');
      window.open('https://wa.me/' + num + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    });
    var pkg = new URLSearchParams(location.search).get('package');
    if (pkg && form.elements.package) form.elements.package.value = pkg;
  }
})();
