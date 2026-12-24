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

  /* phone: country code first, then the number ---------------------- */
  var CC_RAW = "AC:247:5,6:AC|AD:376:6,8,9:Andorra|AE:971:5,6,7,8,9,10,11,12:United Arab Emirates|AF:93:9:Afghanistan|AG:1:10:Antigua and Barbuda|AI:1:10:Anguilla|AL:355:6,7,8,9:Albania|AM:374:8:Armenia|AO:244:9:Angola|AR:54:10,11:Argentina|AS:1:10:American Samoa|AT:43:4,5,6,7,8,9,10,11,12,13:Austria|AU:61:5,6,7,8,9,10,12:Australia|AW:297:7:Aruba|AX:358:5,6,7,8,9,10,11,12:Åland Islands|AZ:994:9:Azerbaijan|BA:387:8,9:Bosnia and Herzegovina|BB:1:10:Barbados|BD:880:6,7,8,9,10:Bangladesh|BE:32:8,9:Belgium|BF:226:8:Burkina Faso|BG:359:6,7,8,9,12:Bulgaria|BH:973:8:Bahrain|BI:257:8:Burundi|BJ:229:8,10:Benin|BL:590:9:Saint Barthélemy|BM:1:10:Bermuda|BN:673:7:Brunei Darussalam|BO:591:8,9:Bolivia, Plurinational State of|BQ:599:7:Bonaire, Sint Eustatius and Saba|BR:55:8,9,10,11:Brazil|BS:1:10:Bahamas|BT:975:7,8:Bhutan|BW:267:7,8,10:Botswana|BY:375:6,7,8,9,10,11:Belarus|BZ:501:7,11:Belize|CA:1:7,10:Canada|CC:61:6,7,8,9,10,12:Cocos (Keeling) Islands|CD:243:7,8,9,10:Congo, the Democratic Republic of the|CF:236:8:Central African Republic|CG:242:9:Congo|CH:41:9,12:Switzerland|CI:225:10:Côte d'Ivoire|CK:682:5:Cook Islands|CL:56:9,10,11:Chile|CM:237:8,9:Cameroon|CN:86:7,8,9,10,11,12:China|CO:57:8,10,11:Colombia|CR:506:8,10:Costa Rica|CU:53:6,7,8,10:Cuba|CV:238:7:Cape Verde|CW:599:7,8:Curaçao|CX:61:6,7,8,9,10,12:Christmas Island|CY:357:8:Cyprus|CZ:420:9,10,11,12:Czech Republic|DE:49:4,5,6,7,8,9,10,11,12,13,14,15:Germany|DJ:253:8:Djibouti|DK:45:8:Denmark|DM:1:10:Dominica|DO:1:10:Dominican Republic|DZ:213:8,9:Algeria|EC:593:8,9,10,11:Ecuador|EE:372:7,8,10:Estonia|EG:20:8,9,10:Egypt|EH:212:9:Western Sahara|ER:291:7:Eritrea|ES:34:9:Spain|ET:251:9:Ethiopia|FI:358:5,6,7,8,9,10,11,12:Finland|FJ:679:7,11:Fiji|FK:500:5:Falkland Islands (Malvinas)|FM:691:7:Micronesia, Federated States of|FO:298:6:Faroe Islands|FR:33:9:France|GA:241:7,8:Gabon|GB:44:7,9,10:United Kingdom|GD:1:10:Grenada|GE:995:9:Georgia|GF:594:9:French Guiana|GG:44:7,9,10:Guernsey|GH:233:8,9:Ghana|GI:350:8:Gibraltar|GL:299:6:Greenland|GM:220:7:Gambia|GN:224:8,9:Guinea|GP:590:9:Guadeloupe|GQ:240:9:Equatorial Guinea|GR:30:10,11,12:Greece|GT:502:8,11:Guatemala|GU:1:10:Guam|GW:245:7,9:Guinea-Bissau|GY:592:7:Guyana|HK:852:5,6,7,8,9,11:Hong Kong|HN:504:8,11:Honduras|HR:385:6,7,8,9:Croatia|HT:509:8:Haiti|HU:36:8,9:Hungary|ID:62:7,8,9,10,11,12,13,14,15,16,17:Indonesia|IE:353:7,8,9,10:Ireland|IL:972:7,8,9,10,11,12:Israel|IM:44:10:Isle of Man|IN:91:8,9,10,11,12,13:India|IO:246:7:British Indian Ocean Territory|IQ:964:8,9,10:Iraq|IR:98:4,5,6,7,10:Iran, Islamic Republic of|IS:354:7,9:Iceland|IT:39:6,7,8,9,10,11,12:Italy|JE:44:10:Jersey|JM:1:10:Jamaica|JO:962:8,9:Jordan|JP:81:8,9,10,11,12,13,14,15,16,17:Japan|KE:254:7,8,9,10:Kenya|KG:996:9,10:Kyrgyzstan|KH:855:8,9,10:Cambodia|KI:686:5,8:Kiribati|KM:269:7:Comoros|KN:1:10:Saint Kitts and Nevis|KP:850:8,10:Korea, Democratic People's Republic of|KR:82:5,6,8,9,10,11,12,13,14:Korea, Republic of|KW:965:7,8:Kuwait|KY:1:10:Cayman Islands|KZ:7:10,14:Kazakhstan|LA:856:8,9,10:Lao People's Democratic Republic|LB:961:7,8:Lebanon|LC:1:10:Saint Lucia|LI:423:7,9:Liechtenstein|LK:94:9:Sri Lanka|LR:231:7,8,9:Liberia|LS:266:8:Lesotho|LT:370:8:Lithuania|LU:352:4,5,6,7,8,9,10,11:Luxembourg|LV:371:8:Latvia|LY:218:9:Libya|MA:212:9:Morocco|MC:377:8,9:Monaco|MD:373:8:Moldova, Republic of|ME:382:8,9:Montenegro|MF:590:9:Saint Martin (French part)|MG:261:9:Madagascar|MH:692:7:Marshall Islands|MK:389:8:Macedonia, the Former Yugoslav Republic of|ML:223:8:Mali|MM:95:6,7,8,9,10:Myanmar|MN:976:8,9,10:Mongolia|MO:853:7,8:Macao|MP:1:10:Northern Mariana Islands|MQ:596:9:Martinique|MR:222:8:Mauritania|MS:1:10:Montserrat|MT:356:8:Malta|MU:230:7,8,10:Mauritius|MV:960:7,10:Maldives|MW:265:7,9:Malawi|MX:52:10:Mexico|MY:60:8,9,10:Malaysia|MZ:258:8,9:Mozambique|NA:264:8,9:Namibia|NC:687:6:New Caledonia|NE:227:8:Niger|NF:672:6:Norfolk Island|NG:234:8,10,11,12,13,14:Nigeria|NI:505:8:Nicaragua|NL:31:5,6,7,8,9,10,11:Netherlands|NO:47:5,8:Norway|NP:977:8,10,11:Nepal|NR:674:7:Nauru|NU:683:4,7:Niue|NZ:64:5,6,7,8,9,10:New Zealand|OM:968:7,8,9:Oman|PA:507:7,8,10,11:Panama|PE:51:8,9:Peru|PF:689:6,8,9:French Polynesia|PG:675:7,8:Papua New Guinea|PH:63:6,8,9,10,11,12,13:Philippines|PK:92:8,9,10,11,12:Pakistan|PL:48:6,7,8,9,10:Poland|PM:508:6,9:Saint Pierre and Miquelon|PR:1:10:Puerto Rico|PS:970:8,9,10:Palestine, State of|PT:351:9:Portugal|PW:680:7:Palau|PY:595:6,7,8,9,10,11:Paraguay|QA:974:7,8,9,11:Qatar|RE:262:9:Réunion|RO:40:6,9:Romania|RS:381:6,7,8,9,10,11,12:Serbia|RU:7:10,14:Russian Federation|RW:250:8,9:Rwanda|SA:966:9,10:Saudi Arabia|SB:677:5,7:Solomon Islands|SC:248:7:Seychelles|SD:249:9:Sudan|SE:46:6,7,8,9,10,12:Sweden|SG:65:8,10,11:Singapore|SH:290:4,5:Saint Helena, Ascension and Tristan da Cunha|SI:386:5,6,7,8:Slovenia|SJ:47:5,8:Svalbard and Jan Mayen|SK:421:6,7,9:Slovakia|SL:232:8:Sierra Leone|SM:378:8,10:San Marino|SN:221:9:Senegal|SO:252:6,7,8,9:Somalia|SR:597:6,7:Suriname|SS:211:9:South Sudan|ST:239:7:Sao Tome and Principe|SV:503:7,8,11:El Salvador|SX:1:10:Sint Maarten (Dutch part)|SY:963:8,9:Syrian Arab Republic|SZ:268:8,9:Eswatini|TA:290:4:TA|TC:1:10:Turks and Caicos Islands|TD:235:8:Chad|TG:228:8:Togo|TH:66:8,9,10,13:Thailand|TJ:992:9:Tajikistan|TK:690:4,5,6,7:Tokelau|TL:670:7,8:Timor-Leste|TM:993:8:Turkmenistan|TN:216:8:Tunisia|TO:676:5,7:Tonga|TR:90:7,10,12,13:Turkey|TT:1:10:Trinidad and Tobago|TV:688:5,6,7:Tuvalu|TW:886:7,8,9,10,11:Taiwan, Province of China|TZ:255:9:Tanzania, United Republic of|UA:380:9,10:Ukraine|UG:256:9:Uganda|US:1:10:United States|UY:598:6,7,8,9,10,11,12,13:Uruguay|UZ:998:9:Uzbekistan|VA:39:6,7,8,9,10,11,12:Holy See (Vatican City State)|VC:1:10:Saint Vincent and the Grenadines|VE:58:10:Venezuela, Bolivarian Republic of|VG:1:10:Virgin Islands, British|VI:1:10:Virgin Islands, U.S.|VN:84:7,8,9,10:Viet Nam|VU:678:5,7:Vanuatu|WF:681:6,9:Wallis and Futuna|WS:685:5,6,7,10:Samoa|XK:383:8,9,10,11,12:XK|YE:967:7,8,9:Yemen|YT:262:9:Mayotte|ZA:27:5,6,7,8,9,10:South Africa|ZM:260:9:Zambia|ZW:263:5,6,7,8,9,10:Zimbabwe";
  var CC = [];
  CC_RAW.split('|').forEach(function (row) {
    var p = row.split(':');
    if (p.length < 3 || !p[0] || !p[1]) return;
    CC.push({
      iso: p[0],
      dial: p[1],
      lens: p[2] ? p[2].split(',').map(Number) : [],
      en: p[3] || p[0]
    });
  });
  var CC_DEFAULT = 'EG';
  var langTag = html.getAttribute('lang') || 'en';
  var regionNames = null;
  try {
    if (window.Intl && window.Intl.DisplayNames) {
      regionNames = new window.Intl.DisplayNames([langTag], { type: 'region' });
    }
  } catch (e) { regionNames = null; }

  var ccName = function (c) {
    if (regionNames) {
      try {
        var n = regionNames.of(c.iso);
        if (n && n !== c.iso) return n;
      } catch (e) {}
    }
    return c.en;
  };
  var flagOf = function (iso) {
    var out = '';
    for (var i = 0; i < iso.length; i++) out += String.fromCodePoint(127397 + iso.charCodeAt(i));
    return out;
  };
  var digitsOf = function (s) { return String(s == null ? '' : s).replace(/[^\d]/g, ''); };
  var ccByIso = function (iso) {
    for (var i = 0; i < CC.length; i++) if (CC[i].iso === iso) return CC[i];
    return null;
  };
  var ccFromDial = function (digits) {
    var best = null;
    for (var i = 0; i < CC.length; i++) {
      var c = CC[i];
      if (digits.indexOf(c.dial) === 0 && (!best || c.dial.length > best.dial.length)) best = c;
    }
    return best;
  };

  /* Loose but real: the national digits have to be a length that country uses. */
  var composePhone = function (c, raw) {
    var d = digitsOf(raw);
    if (!d) return { err: 'missing', country: c };
    var nat = d.replace(/^0+/, '');
    if (!nat) return { err: 'short', country: c };
    var lens = c.lens && c.lens.length ? c.lens : [];
    var min = lens.length ? Math.min.apply(null, lens) : 6;
    var max = lens.length ? Math.max.apply(null, lens) : 15;
    var fits = function (n) {
      if (lens.length && lens.indexOf(n) !== -1) return true;
      return n >= min && n <= max;
    };
    if (!fits(nat.length) && !fits(d.length)) {
      return { err: nat.length < min ? 'short' : 'long', country: c };
    }
    if (c.dial.length + nat.length > 15) return { err: 'long', country: c };
    return { full: '+' + c.dial + nat, country: c };
  };

  var phoneField = function (root, errEl, onCountry) {
    var btn = root.querySelector('[data-cc-btn]');
    var flagEl = root.querySelector('[data-cc-flag]');
    var dialEl = root.querySelector('[data-cc-dial]');
    var pop = root.querySelector('[data-cc-pop]');
    var search = root.querySelector('[data-cc-search]');
    var list = root.querySelector('[data-cc-list]');
    var input = root.querySelector('input[name="phone"]');
    if (!btn || !pop || !search || !list) return null;

    var current = ccByIso(CC_DEFAULT) || CC[0];
    var active = 0;
    var shown = [];
    var emptyText = list.getAttribute('data-empty') || '';

    var paint = function () {
      flagEl.textContent = flagOf(current.iso);
      dialEl.textContent = '+' + current.dial;
      btn.setAttribute('aria-label', ccName(current) + ' +' + current.dial);
      if (input) input.setAttribute('data-dial', current.dial);
      if (onCountry) onCountry(current);
    };

    var render = function () {
      var q = (search.value || '').trim().toLowerCase();
      var qd = q.replace(/[^\d]/g, '');
      shown = [];
      for (var i = 0; i < CC.length; i++) {
        var c = CC[i];
        if (!q) { shown.push(c); continue; }
        var name = ccName(c).toLowerCase();
        if (name.indexOf(q) !== -1 || c.en.toLowerCase().indexOf(q) !== -1) { shown.push(c); continue; }
        if (c.iso.toLowerCase() === q) { shown.push(c); continue; }
        if (qd && c.dial.indexOf(qd) === 0) { shown.push(c); continue; }
      }
      active = 0;
      var frag = doc.createDocumentFragment();
      shown.forEach(function (c, i) {
        var li = doc.createElement('li');
        li.className = 'cc-item' + (c.iso === current.iso ? ' is-on' : '') + (i === 0 ? ' is-active' : '');
        li.setAttribute('role', 'option');
        li.setAttribute('aria-selected', c.iso === current.iso ? 'true' : 'false');
        li.setAttribute('data-iso', c.iso);
        var f = doc.createElement('span');
        f.className = 'cc-i-flag';
        f.setAttribute('aria-hidden', 'true');
        f.textContent = flagOf(c.iso);
        var n = doc.createElement('span');
        n.className = 'cc-i-name';
        n.textContent = ccName(c);
        var dl = doc.createElement('span');
        dl.className = 'cc-i-dial';
        dl.setAttribute('dir', 'ltr');
        dl.textContent = '+' + c.dial;
        var ic = doc.createElement('span');
        ic.className = 'cc-i-iso';
        ic.textContent = c.iso;
        li.appendChild(f); li.appendChild(n); li.appendChild(dl); li.appendChild(ic);
        frag.appendChild(li);
      });
      list.textContent = '';
      if (!shown.length) {
        var none = doc.createElement('li');
        none.className = 'cc-none';
        none.textContent = emptyText;
        list.appendChild(none);
      } else {
        list.appendChild(frag);
      }
    };

    var close = function (back) {
      pop.hidden = true;
      root.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
      if (back) btn.focus();
    };
    var open = function () {
      search.value = '';
      render();
      pop.hidden = false;
      root.classList.add('is-open');
      btn.setAttribute('aria-expanded', 'true');
      var on = list.querySelector('.is-on') || list.querySelector('.cc-item');
      if (on && on.scrollIntoView) on.scrollIntoView({ block: 'center' });
      search.focus();
    };
    var choose = function (iso) {
      var c = ccByIso(iso);
      if (!c) return;
      current = c;
      paint();
      close();
      if (input) input.focus();
    };

    btn.addEventListener('click', function (e) {
      e.preventDefault();
      if (pop.hidden) open(); else close(true);
    });
    btn.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
      else if (e.key === 'Escape') close(true);
    });
    search.addEventListener('input', render);
    search.addEventListener('keydown', function (e) {
      var items = list.querySelectorAll('.cc-item');
      if (!items.length) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        active = (active + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
        for (var i = 0; i < items.length; i++) items[i].classList.toggle('is-active', i === active);
        if (items[active].scrollIntoView) items[active].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter') {
        e.preventDefault();
        var t = items[active];
        if (t) choose(t.getAttribute('data-iso'));
      } else if (e.key === 'Escape') {
        e.preventDefault();
        close(true);
      }
    });
    list.addEventListener('click', function (e) {
      var el = e.target;
      while (el && el !== list && !el.getAttribute('data-iso')) el = el.parentNode;
      if (el && el !== list) choose(el.getAttribute('data-iso'));
    });
    doc.addEventListener('click', function (e) {
      if (pop.hidden) return;
      if (!root.contains(e.target)) close();
    });

    /* a pasted +country number picks the country for the visitor */
    if (input) {
      input.addEventListener('input', function () {
        var v = input.value.trim();
        if (v.charAt(0) !== '+') return;
        var d = digitsOf(v);
        var c = ccFromDial(d);
        if (c && d.length > c.dial.length) {
          current = c;
          paint();
          input.value = d.slice(c.dial.length);
        }
      });
    }

    paint();

    var showError = function (msg) {
      if (!errEl) return;
      errEl.textContent = msg;
      errEl.hidden = false;
      root.classList.add('has-err');
      if (input) input.setAttribute('aria-invalid', 'true');
    };
    var clearError = function () {
      if (errEl) { errEl.hidden = true; errEl.textContent = ''; }
      root.classList.remove('has-err');
      if (input) input.removeAttribute('aria-invalid');
    };
    if (input) input.addEventListener('input', clearError);

    return {
      country: function () { return current; },
      showError: showError,
      clearError: clearError
    };
  };

  /* budget: the bands follow the country picked in the phone field ---- */
  var MONEY = window.CX_MONEY || null;
  var budgetLang = (function () {
    var l = html.getAttribute('lang') || 'en';
    return l === 'en' ? 'en' : l === 'ar-EG' ? 'ar-EG' : 'ar';
  })();
  var num = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var budgetRows = function (iso) {
    if (!MONEY || !MONEY.rows) return null;
    var row = MONEY.rows[iso];
    if (!row) return null;
    var sym = ((MONEY.sym[row[0]] || {})[budgetLang === 'en' ? 'en' : 'ar']) || row[0];
    var gap = /^[$€£¥₹₦₽₩₪₺₴₫฿]$/.test(sym) ? '' : ' ';
    var a = num(row[1]);
    var b = num(row[2]);
    var c = num(row[3]);
    var fill = function (t) {
      return t.replace('{A}', sym + gap + a).replace('{B}', sym + gap + b).replace('{C}', sym + gap + c)
              .replace('{a}', a).replace('{b}', b).replace('{c}', c).replace('{sym}', sym);
    };
    return {
      labels: (MONEY.txt[budgetLang] || MONEY.txt.en).map(fill),
      values: MONEY.val.map(function (t) {
        return t.replace('{code}', row[0]).replace('{a}', a).replace('{b}', b).replace('{c}', c);
      })
    };
  };
  var applyBudget = function (select, iso) {
    var rows = budgetRows(iso);
    if (!select || !rows) return;
    var keep = select.selectedIndex;
    var frag = doc.createDocumentFragment();
    var head = doc.createElement('option');
    head.value = '';
    head.textContent = (MONEY.head && MONEY.head[budgetLang]) || '';
    frag.appendChild(head);
    rows.labels.forEach(function (label, i) {
      var o = doc.createElement('option');
      o.value = rows.values[i];
      o.textContent = label;
      frag.appendChild(o);
    });
    var unsure = doc.createElement('option');
    unsure.value = 'Not sure yet';
    unsure.textContent = (MONEY.unsure && MONEY.unsure[budgetLang]) || 'Not sure yet';
    frag.appendChild(unsure);
    select.textContent = '';
    select.appendChild(frag);
    if (keep > 0) select.selectedIndex = Math.min(keep, rows.labels.length + 1);
  };

  /* contact form --------------------------------------------------- */
  var form = doc.getElementById('form');
  if (form) {
    var status = doc.getElementById('fsent');
    var ferr = doc.getElementById('ferr');
    var btn = form.querySelector('button[type="submit"]');
    var submitLabel = btn ? btn.textContent : 'Send';
    var okMsg = form.getAttribute('data-ok') || 'Sent.';
    var failMsg = form.getAttribute('data-fail') || 'Failed.';
    var busyMsg = form.getAttribute('data-busy') || failMsg;
    var sendingMsg = form.getAttribute('data-sending') || 'Sending…';
    var to = form.getAttribute('data-email') || 'hello@ctrl-x.tech';
    var msgs = {
      missing: form.getAttribute('data-err-missing') || '',
      short: form.getAttribute('data-err-short') || '',
      long: form.getAttribute('data-err-long') || ''
    };
    var phoneRoot = form.querySelector('[data-cc]');
    var budgetSel = form.querySelector('select[name="budget"]');
    var phoneUI = phoneRoot ? phoneField(phoneRoot, ferr, function (c) { applyBudget(budgetSel, c.iso); }) : null;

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

    var say = function (msg, link) {
      if (!status) return;
      status.textContent = msg;
      if (link) {
        var a = doc.createElement('a');
        a.href = link;
        a.textContent = ' ' + to;
        status.appendChild(a);
      }
      status.hidden = false;
    };

    var phoneMsg = function (p) {
      var tpl = p.err === 'missing' ? msgs.missing : p.err === 'short' ? msgs.short : msgs.long;
      return String(tpl || '').replace('{country}', ccName(p.country) + ' (+' + p.country.dial + ')');
    };

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var fd = new FormData(form);
      if (val(fd, 'website')) return; // honeypot: silently drop bots
      if (phoneUI) phoneUI.clearError();

      var v = {
        name: val(fd, 'name'),
        business: val(fd, 'business'),
        phone: val(fd, 'phone'),
        need: val(fd, 'need'),
        message: val(fd, 'message'),
        lang: isRTL ? 'ar' : 'en',
      };
      if (!v.name) {
        var missName = form.querySelector('input[name="name"]');
        if (missName) missName.focus();
        return;
      }
      var p = composePhone(phoneUI ? phoneUI.country() : ccByIso(CC_DEFAULT) || CC[0], v.phone);
      if (p.err) {
        if (phoneUI) phoneUI.showError(phoneMsg(p));
        else say(failMsg);
        return;
      }
      v.phone = p.full;

      var payload = {
        name: v.name,
        business: v.business,
        phone: v.phone,
        topic: v.need,
        budget: val(fd, 'budget'),
        message: v.message,
        lang: v.lang,
      };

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

      fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
        .then(function (r) {
          return r
            .json()
            .catch(function () { return {}; })
            .then(function (d) {
              d = d || {};
              d.status = r.status;
              return d;
            });
        })
        .then(function (d) {
          if (d && d.ok) {
            form.reset();
            if (phoneUI) phoneUI.clearError();
            say(okMsg);
          } else if (d && d.status === 429) {
            say(busyMsg, 'mailto:' + to);
          } else {
            say(failMsg, 'mailto:' + to);
          }
        })
        .catch(function () {
          say(failMsg, 'mailto:' + to);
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
    var cerr = doc.getElementById('cerr');
    var cbtn = cform.querySelector('button[type="submit"]');
    var clabel = cbtn ? cbtn.textContent : 'Send';
    var cok = cform.getAttribute('data-ok') || 'Sent.';
    var cfail = cform.getAttribute('data-fail') || 'Failed.';
    var cbusy = cform.getAttribute('data-busy') || cfail;
    var cfallback = cform.getAttribute('data-fallback') || '';
    var cmail = cform.getAttribute('data-email') || 'hello@ctrl-x.tech';
    var cmsgs = {
      missing: cform.getAttribute('data-err-missing') || '',
      short: cform.getAttribute('data-err-short') || '',
      long: cform.getAttribute('data-err-long') || ''
    };
    var cphoneRoot = cform.querySelector('[data-cc]');
    var cbudgetSel = cform.querySelector('select[name="budget"]');
    var cphoneUI = cphoneRoot ? phoneField(cphoneRoot, cerr, function (c) { applyBudget(cbudgetSel, c.iso); }) : null;

    var csay = function (msg, link) {
      if (!cstatus) return;
      cstatus.textContent = msg;
      if (link) {
        var a = doc.createElement('a');
        a.href = cform.getAttribute('data-mailto') || 'mailto:' + cmail;
        a.textContent = ' ' + cmail;
        cstatus.appendChild(a);
      }
      cstatus.hidden = false;
    };

    var cphoneMsg = function (p) {
      var tpl = p.err === 'missing' ? cmsgs.missing : p.err === 'short' ? cmsgs.short : cmsgs.long;
      return String(tpl || '').replace('{country}', ccName(p.country) + ' (+' + p.country.dial + ')');
    };

    cform.addEventListener('submit', function (e) {
      e.preventDefault();
      var fd = new FormData(cform);
      var get = function (k) { return (fd.get(k) || '').toString().trim(); };
      if (get('website')) return; // honeypot
      if (cphoneUI) cphoneUI.clearError();
      if (!get('name')) {
        var miss = cform.querySelector('input[name="name"]');
        if (miss) miss.focus();
        return;
      }
      var cp = composePhone(cphoneUI ? cphoneUI.country() : ccByIso(CC_DEFAULT) || CC[0], get('phone'));
      if (cp.err) {
        if (cphoneUI) cphoneUI.showError(cphoneMsg(cp));
        else csay(cfail);
        return;
      }
      var payload = {
        name: get('name'),
        phone: cp.full,
        email: get('email'),
        business: get('business'),
        topic: get('topic'),
        budget: get('budget'),
        message: get('message'),
        lang: isRTL ? 'ar' : 'en',
        page: location.pathname
      };
      if (cbtn) { cbtn.disabled = true; }
      csay(cform.getAttribute('data-sending') || 'Sending…');
      fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
        .then(function (r) {
          return r
            .json()
            .catch(function () { return {}; })
            .then(function (d) { d = d || {}; d.status = r.status; return d; });
        })
        .then(function (d) {
          if (d && d.ok) {
            cform.reset();
            if (cphoneUI) cphoneUI.clearError();
            csay(cok);
          } else if (d && d.status === 429) {
            csay(cbusy + ' ' + cfallback, true);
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


})();
