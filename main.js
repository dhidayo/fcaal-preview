(function () {
  var doc = document.documentElement;
  var body = document.body;
  doc.classList.add('js');

  var burger = document.querySelector('.burger');
  var menu = document.getElementById('menu');
  var nav = document.querySelector('.nav');

  // Mobile menu
  function setMenu(open) {
    body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.setAttribute('aria-hidden', !open);
    body.style.overflow = open ? 'hidden' : '';
  }
  burger.addEventListener('click', function () { setMenu(!body.classList.contains('menu-open')); });
  menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  if ('IntersectionObserver' in window) {
    // Reveal content in reading order as it enters the screen
    var revealer = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var idx = Array.prototype.indexOf.call(en.target.parentNode.children, en.target);
        en.target.style.transitionDelay = Math.min(idx, 4) * 70 + 'ms';
        en.target.classList.add('in');
        revealer.unobserve(en.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.reveal').forEach(function (el) { revealer.observe(el); });

    // Highlight the current section in the menu
    var links = document.querySelectorAll('.nav-links a');
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          links.forEach(function (l) { l.classList.toggle('active', l.getAttribute('href') === '#' + en.target.id); });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { spy.observe(s); });

    // Make the nav more solid once the page scrolls
    var sentinel = document.createElement('div');
    sentinel.style.cssText = 'position:absolute;top:60px;height:1px;width:1px';
    body.prepend(sentinel);
    var navWatch = new IntersectionObserver(function (en) { nav.classList.toggle('scrolled', !en[0].isIntersecting); });
    navWatch.observe(sentinel);
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  // Contact form: send without leaving the page, fall back to a normal post
  var form = document.querySelector('.form');
  if (form && window.fetch) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var status = form.querySelector('.form-status');
      var btn = form.querySelector('button[type=submit]');
      if (!form.checkValidity()) {
        status.className = 'form-status err';
        status.textContent = 'Please enter your name, a valid email and a message.';
        return;
      }
      if (form.dataset.preview) {
        status.className = 'form-status ok';
        status.textContent = 'Design preview: on the live site, this message is emailed to the FCAAL team.';
        return;
      }
      btn.disabled = true;
      status.className = 'form-status';
      status.textContent = 'Sending...';
      fetch(form.action, { method: 'POST', body: new FormData(form), headers: { 'X-Requested-With': 'XMLHttpRequest' } })
        .then(function (r) { return r.json(); })
        .then(function (d) {
          status.className = 'form-status ' + (d.ok ? 'ok' : 'err');
          status.textContent = d.message;
          if (d.ok) form.reset();
        })
        .catch(function () {
          status.className = 'form-status err';
          status.textContent = 'Sorry, something went wrong. Please email us directly.';
        })
        .finally(function () { btn.disabled = false; });
    });
  }
  /* ---------- Motion layer ---------- */
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Count figures up when they first come into view (once)
  var counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window) {
    var countWatch = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, end = +el.getAttribute('data-count'), t0 = null, dur = 1400;
        countWatch.unobserve(el);
        function step(t) {
          if (!t0) t0 = t;
          var p = Math.min((t - t0) / dur, 1);
          var eased = 1 - Math.pow(1 - p, 4);
          el.textContent = Math.round(end * eased);
          if (p < 1) requestAnimationFrame(step);
        }
        el.textContent = '0';
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { countWatch.observe(el); });
  }

  if (!finePointer) return;

  // Moving light on glass: each surface tracks the pointer over itself (no movement, so kept for reduced motion)
  document.querySelectorAll('.glass, .tile-brand').forEach(function (el) {
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      el.classList.add('lit');
    });
    el.addEventListener('pointerleave', function () { el.classList.remove('lit'); });
  });

  if (reduce) return;

  // Soft 3D tilt on cards (max 4 degrees), eases back on leave
  document.querySelectorAll('.tilt').forEach(function (el) {
    el.addEventListener('pointerenter', function () {
      el.style.transitionDelay = '0ms';
      el.style.transition = 'transform .25s cubic-bezier(.23,1,.32,1)';
    });
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = 'perspective(1000px) rotateX(' + (-y * 4).toFixed(2) + 'deg) rotateY(' + (x * 4).toFixed(2) + 'deg) translateY(-4px)';
    });
    el.addEventListener('pointerleave', function () {
      el.style.transition = 'transform .7s cubic-bezier(.23,1,.32,1)';
      el.style.transform = '';
    });
  });

  // Magnetic primary buttons: pulled gently toward the pointer
  document.querySelectorAll('.magnetic, .btn-primary').forEach(function (btn) {
    btn.addEventListener('pointermove', function (e) {
      var r = btn.getBoundingClientRect();
      var x = Math.max(-8, Math.min(8, (e.clientX - r.left - r.width / 2) * 0.18));
      var y = Math.max(-5, Math.min(5, (e.clientY - r.top - r.height / 2) * 0.3));
      btn.style.translate = x.toFixed(1) + 'px ' + y.toFixed(1) + 'px';
    });
    btn.addEventListener('pointerleave', function () { btn.style.translate = ''; });
  });

  // Hero depth: photo and panel drift in opposite directions with the pointer (smoothed)
  var hero = document.querySelector('.hero');
  var media = document.querySelector('.hero-media');
  var panel = document.querySelector('.hero-panel');
  var stat = document.querySelector('.hero-stat');
  if (hero && media) {
    var tx = 0, ty = 0, cx = 0, cy = 0, running = false;
    function loop() {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      media.style.translate = (cx * -14).toFixed(2) + 'px ' + (cy * -10).toFixed(2) + 'px';
      if (panel) panel.style.translate = (cx * 6).toFixed(2) + 'px ' + (cy * 5).toFixed(2) + 'px';
      if (stat) stat.style.translate = (cx * 10).toFixed(2) + 'px ' + (cy * 8).toFixed(2) + 'px';
      if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) requestAnimationFrame(loop);
      else running = false;
    }
    function kick() { if (!running) { running = true; requestAnimationFrame(loop); } }
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - 0.5;
      ty = (e.clientY - r.top) / r.height - 0.5;
      kick();
    });
    hero.addEventListener('pointerleave', function () { tx = 0; ty = 0; kick(); });
  }

})();
