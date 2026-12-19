/* Ctrl-X — small, no dependencies */
(function () {
  'use strict';

  var doc = document;
  var html = doc.documentElement;
  var isRTL = html.getAttribute('dir') === 'rtl';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* nav state ------------------------------------------------------ */
  var nav = doc.getElementById('nav');
  var onScroll = function () {
    if (!nav) return;
    nav.classList.toggle('scrolled', window.scrollY > 8);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* mobile menu ---------------------------------------------------- */
  var burger = doc.getElementById('burger');
  var links = doc.getElementById('navlinks');
  if (burger && links) {
    burger.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      html.classList.toggle('menu-open', open);
    });
    links.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        links.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
        html.classList.remove('menu-open');
      }
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && links.classList.contains('open')) {
        links.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
        html.classList.remove('menu-open');
        burger.focus();
      }
    });
  }

  /* reveal on scroll ----------------------------------------------- */
  var items = Array.prototype.slice.call(doc.querySelectorAll('[data-rv]'));
  if ('IntersectionObserver' in window && !reduce) {
    var vh = window.innerHeight;
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('rv-in');
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );
    items.forEach(function (el) {
      if (el.getBoundingClientRect().top > vh * 0.92) {
        el.classList.add('rv-wait');
        io.observe(el);
      }
    });
  }

  /* hero mark parallax -------------------------------------------- */
  var mark = doc.querySelector('.hero-x');
  if (mark && !reduce && window.matchMedia('(min-width: 981px)').matches) {
    var raf = false;
    var move = function () {
      var y = Math.min(window.scrollY, 900);
      mark.style.transform = 'translateY(' + y * -0.055 + 'px)';
      raf = false;
    };
    window.addEventListener(
      'scroll',
      function () {
        if (!raf) {
          raf = true;
          window.requestAnimationFrame(move);
        }
      },
      { passive: true }
    );
  }

  /* contact form --------------------------------------------------- */
  var form = doc.getElementById('form');
  if (form) {
    var status = doc.getElementById('fsent');
    var btn = form.querySelector('button[type="submit"]');
    var submitLabel = btn ? btn.textContent : 'Send';
    var okMsg = form.getAttribute('data-ok') || 'Sent.';
    var failMsg = form.getAttribute('data-fail') || 'Failed.';
    var sendingMsg = form.getAttribute('data-sending') || 'Sending…';
    var to = form.getAttribute('data-email') || 'hello@ctrl-x.tech';

    var val = function (fd, k) {
      return (fd.get(k) || '').toString().trim();
    };

    var mailto = function (v) {
      var lines = isRTL
        ? ['الاسم: ' + v.name, 'الشركة: ' + v.business, 'الموبايل: ' + v.phone, 'محتاج: ' + v.need, '', v.message]
        : ['Name: ' + v.name, 'Business: ' + v.business, 'Phone: ' + v.phone, 'Needs: ' + v.need, '', v.message];
      var subject = (isRTL ? 'مشروع جديد: ' : 'New project: ') + (v.business || v.name);
      return 'mailto:' + to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
    };

    var say = function (msg) {
      if (!status) return;
      status.textContent = msg;
      status.hidden = false;
    };

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var fd = new FormData(form);
      if (val(fd, 'website')) return; // honeypot: silently drop bots

      var v = {
        name: val(fd, 'name'),
        business: val(fd, 'business'),
        phone: val(fd, 'phone'),
        need: val(fd, 'need'),
        message: val(fd, 'message'),
        lang: isRTL ? 'ar' : 'en',
      };
      if (!v.name || !v.phone) {
        var missing = form.querySelector(v.name ? 'input[name="phone"]' : 'input[name="name"]');
        if (missing) missing.focus();
        return;
      }

      if (btn) {
        btn.disabled = true;
        btn.textContent = sendingMsg;
      }

      var done = function () {
        if (btn) {
          btn.disabled = false;
          btn.textContent = submitLabel;
        }
      };

      if (!window.fetch) {
        window.location.href = mailto(v);
        done();
        return;
      }

      fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(v),
      })
        .then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return r.json();
        })
        .then(function () {
          form.reset();
          say(okMsg);
        })
        .catch(function () {
          window.location.href = mailto(v);
          say(failMsg);
        })
        .then(done, done);
    });
  }
  /* device tilt ---------------------------------------------------- */
  var stage = doc.querySelector('[data-tilt]');
  if (stage && !reduce && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var raf2 = false;
    var tx = 0;
    var ty = 0;
    var apply = function () {
      stage.style.setProperty('--ry', (-17 + tx * 12).toFixed(2) + 'deg');
      stage.style.setProperty('--rx', (13 - ty * 8).toFixed(2) + 'deg');
      stage.style.setProperty('--ry2', (17 + tx * 14).toFixed(2) + 'deg');
      raf2 = false;
    };
    stage.addEventListener(
      'pointermove',
      function (e) {
        var r = stage.getBoundingClientRect();
        tx = (e.clientX - r.left) / r.width - 0.5;
        ty = (e.clientY - r.top) / r.height - 0.5;
        if (!raf2) {
          raf2 = true;
          window.requestAnimationFrame(apply);
        }
      },
      { passive: true }
    );
    stage.addEventListener('pointerleave', function () {
      stage.style.setProperty('--ry', '-17deg');
      stage.style.setProperty('--rx', '13deg');
      stage.style.setProperty('--ry2', '17deg');
    });
  }
  /* statement: words come up with the scroll ----------------------- */
  var stmt = doc.querySelector('[data-stmt]');
  if (stmt && !reduce) {
    var ws = [].slice.call(stmt.querySelectorAll('.w'));
    var total = ws.length;
    var lit = -1;
    var queued = false;
    var paint = function () {
      queued = false;
      var rect = stmt.getBoundingClientRect();
      var vh = window.innerHeight || html.clientHeight;
      var start = vh * 0.95;
      var end = vh * 0.12;
      var p = (start - rect.top) / Math.max(1, start - end);
      if (p < 0) p = 0;
      if (p > 1) p = 1;
      var n = Math.round(p * total);
      if (n === lit) return;
      for (var i = 0; i < total; i++) {
        if (i < n) ws[i].classList.add('on');
        else ws[i].classList.remove('on');
      }
      lit = n;
    };
    var onStmtScroll = function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(paint);
    };
    window.addEventListener('scroll', onStmtScroll, { passive: true });
    window.addEventListener('resize', onStmtScroll, { passive: true });
    paint();
  }

  /* contact page form: posts to our own endpoint ------------------- */
  var cform = doc.getElementById('cform');
  if (cform) {
    var cstatus = doc.getElementById('cstatus');
    var cbtn = cform.querySelector('button[type="submit"]');
    var clabel = cbtn ? cbtn.textContent : 'Send';
    var cok = cform.getAttribute('data-ok') || 'Sent.';
    var cfail = cform.getAttribute('data-fail') || 'Failed.';
    var csending = cform.getAttribute('data-sending') || 'Sending…';
    var cfallback = cform.getAttribute('data-fallback') || '';
    var cmail = cform.getAttribute('data-email') || 'hello@ctrl-x.tech';

    var csay = function (msg, link) {
      if (!cstatus) return;
      cstatus.textContent = msg;
      if (link) {
        var a = doc.createElement('a');
        a.href = cform.getAttribute('data-mailto') || ('mailto:' + cmail);
        a.textContent = ' ' + cmail;
        cstatus.appendChild(a);
      }
      cstatus.hidden = false;
    };

    cform.addEventListener('submit', function (e) {
      e.preventDefault();
      var fd = new FormData(cform);
      var get = function (k) { return (fd.get(k) || '').toString().trim(); };
      if (get('website')) return; // honeypot
      if (!get('name') || !get('phone')) {
        var miss = cform.querySelector(!get('name') ? 'input[name="name"]' : 'input[name="phone"]');
        if (miss) miss.focus();
        return;
      }
      var payload = {
        name: get('name'),
        phone: get('phone'),
        email: get('email'),
        business: get('business'),
        topic: get('topic'),
        message: get('message'),
        lang: isRTL ? 'ar' : 'en',
        page: location.pathname
      };
      if (cbtn) { cbtn.disabled = true; }
      csay(csending);
      fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
        .then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
        .then(function (d) {
          if (d && d.ok) {
            cform.reset();
            csay(cok);
          } else {
            csay(cfail + ' ' + cfallback, true);
          }
        })
        .catch(function () {
          csay(cfail + ' ' + cfallback, true);
        })
        .then(function () { if (cbtn) { cbtn.disabled = false; cbtn.textContent = clabel; } });
    });
  }

  /* case films: no motion when the visitor asked for none */
  var caseFilms = document.querySelectorAll('video.case-video');
  if (caseFilms.length && window.matchMedia) {
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    var applyMotion = function () {
      caseFilms.forEach(function (v) {
        if (reduce.matches) {
          v.removeAttribute('autoplay');
          try { v.pause(); } catch (e) {}
        } else {
          v.setAttribute('autoplay', '');
          var p = v.play();
          if (p && p.catch) { p.catch(function () {}); }
        }
      });
    };
    applyMotion();
    if (reduce.addEventListener) { reduce.addEventListener('change', applyMotion); }
  }

  /* selected work: collapsed rows, one open at a time, images load on open */
  var swItems = document.querySelectorAll('.selwork-item');
  if (swItems.length) {
    var swLoad = function (item) {
      item.querySelectorAll('img[data-src]').forEach(function (img) {
        img.src = img.getAttribute('data-src');
        img.removeAttribute('data-src');
      });
    };
    var swSet = function (item, open) {
      var btn = item.querySelector('.selwork-btn');
      var panel = item.querySelector('.selwork-panel');
      item.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) {
        panel.removeAttribute('inert');
        swLoad(item);
      } else {
        panel.setAttribute('inert', '');
      }
    };
    swItems.forEach(function (item) {
      var btn = item.querySelector('.selwork-btn');
      btn.addEventListener('click', function () {
        var isOpen = item.classList.contains('open');
        swItems.forEach(function (other) { if (other !== item) swSet(other, false); });
        swSet(item, !isOpen);
      });
    });
  }

  /* first-visit language suggestion ---------------------------------
     The site has three locales. Nothing is redirected: /, /ar/ and
     /ar-eg/ always serve what their URL says. A visitor who looks
     Egyptian and has never chosen a language gets one dismissible line
     offering the Egyptian version; any deliberate switch is remembered
     and wins from then on. */
  (function () {
    var KEY = 'ctrlx-lang';
    var lang = html.getAttribute('lang') || 'en';
    var store = null;
    try { store = window.localStorage; } catch (e) {}
    var saved = null;
    try { saved = store && store.getItem(KEY); } catch (e) {}

    var remember = function (code) {
      if (!code) return;
      try { if (store) store.setItem(KEY, code); } catch (e) {}
    };

    /* every switcher on the page records the choice for good */
    Array.prototype.forEach.call(
      doc.querySelectorAll('a.lang, .footer-links a[hreflang]'),
      function (a) {
        a.addEventListener('click', function () {
          remember(a.getAttribute('hreflang'));
        });
      }
    );

    if (saved || lang === 'ar-EG') return;

    var egypt = false;
    try {
      if (Intl.DateTimeFormat().resolvedOptions().timeZone === 'Africa/Cairo') egypt = true;
    } catch (e) {}
    try {
      var langs = navigator.languages || [navigator.language || ''];
      Array.prototype.forEach.call(langs, function (l) {
        if (/^ar(-eg)?$/i.test(String(l))) egypt = true;
      });
    } catch (e) {}
    if (!egypt) return;

    var path = location.pathname.replace(/^\/ar(\/|$)/, '/');
    var href = '/ar-eg' + (path === '/' ? '/' : path);
    var ar = lang === 'ar';

    var bar = doc.createElement('div');
    bar.className = 'lang-hint';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', ar ? 'النسخة المصرية' : 'Egyptian Arabic version');
    bar.innerHTML =
      '<div class="lang-hint-in">' +
        '<p>' + (ar ? 'الموقع متاح كمان بالعربي المصري.' : 'This site is also in Egyptian Arabic.') + '</p>' +
        '<a class="lang-hint-go" href="' + href + '" hreflang="ar-EG" lang="ar-EG" dir="auto">' +
          (ar ? 'افتح النسخة المصرية' : 'Open the Egyptian version') + '</a>' +
        '<button type="button" class="lang-hint-x" aria-label="' + (ar ? 'إغلاق' : 'Close') + '">\u00d7</button>' +
      '</div>';
    doc.body.appendChild(bar);
    html.classList.add('lang-hint-on');

    bar.querySelector('.lang-hint-go').addEventListener('click', function () { remember('ar-EG'); });
    bar.querySelector('.lang-hint-x').addEventListener('click', function () {
      remember(lang);
      html.classList.remove('lang-hint-on');
      if (bar.parentNode) bar.parentNode.removeChild(bar);
    });
  })();

})();
