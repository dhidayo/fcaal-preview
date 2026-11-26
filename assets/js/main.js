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
})();
