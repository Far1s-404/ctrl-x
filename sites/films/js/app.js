/* ============================================================================
   SG FILMS
   One page, no framework, no build step.

   ---------------------------------------------------------------------------
   CONTENT — everything you would ever edit lives in this one block.
   Nothing below the block is content.
   ---------------------------------------------------------------------------
   Media naming, all under /media:
     films/<id>.mp4          full loop, 6s, muted
     films/<id>-sm.mp4       half-size loop, used on phones
     films/<id>-poster.jpg   poster frame
     films/<id>-thumb.jpg    strip thumbnail
     stills/<id>-full.jpg    full size
     stills/<id>-mid.jpg     mid
     stills/<id>-thumb.jpg   sheet thumbnail
   Drop files in with the same ids and the site picks them up. Add a film by
   copying an entry in `films` and giving it a new id, its real pixel w/h and
   a category from `categories`.
   ------------------------------------------------------------------------- */

const DEFAULT_CONTENT = {
  "brand": {
    "name": "Greek Films",
    "tagline": "Weddings and proms, Egypt",
    "since": 2019
  },
  "categories": [
    "Weddings",
    "Destination Weddings",
    "Engagements",
    "Henna Nights"
  ],
  "films": [
      {
        "id": "f01",
        "name": "Cairo",
        "year": 2026,
        "category": "Weddings",
        "place": "Cairo",
        "w": 960,
        "h": 540,
        "video": "media/v5/films/f01.mp4",
        "small": "media/v5/films/f01-720.mp4",
        "poster": "media/v5/films/f01-poster.jpg",
        "thumb": "media/v5/films/f01-thumb.jpg"
      },
      {
        "id": "f02",
        "name": "Sahel",
        "year": 2025,
        "category": "Destination Weddings",
        "place": "Sahel",
        "w": 960,
        "h": 540,
        "video": "media/v5/films/f02.mp4",
        "small": "media/v5/films/f02-720.mp4",
        "poster": "media/v5/films/f02-poster.jpg",
        "thumb": "media/v5/films/f02-thumb.jpg"
      },
      {
        "id": "f03",
        "name": "The Reception",
        "year": 2024,
        "category": "Weddings",
        "place": "Cairo",
        "w": 960,
        "h": 540,
        "video": "media/v5/films/f03.mp4",
        "small": "media/v5/films/f03-720.mp4",
        "poster": "media/v5/films/f03-poster.jpg",
        "thumb": "media/v5/films/f03-thumb.jpg"
      }
    ],
  "stills": [
      {
        "id": "p001",
        "w": 1200,
        "h": 800,
        "caption": "The kosha",
        "full": "media/v5/stills/p001-full.webp",
        "mid": "media/v5/stills/p001-mid.webp",
        "thumb": "media/v5/stills/p001-thumb.webp",
        "thumb2x": "media/v5/stills/p001-thumb2x.webp"
      },
      {
        "id": "p002",
        "w": 1200,
        "h": 800,
        "caption": "Ballroom",
        "full": "media/v5/stills/p002-full.webp",
        "mid": "media/v5/stills/p002-mid.webp",
        "thumb": "media/v5/stills/p002-thumb.webp",
        "thumb2x": "media/v5/stills/p002-thumb2x.webp"
      },
      {
        "id": "p003",
        "w": 1200,
        "h": 675,
        "caption": "The hall",
        "full": "media/v5/stills/p003-full.webp",
        "mid": "media/v5/stills/p003-mid.webp",
        "thumb": "media/v5/stills/p003-thumb.webp",
        "thumb2x": "media/v5/stills/p003-thumb2x.webp"
      },
      {
        "id": "p004",
        "w": 1200,
        "h": 800,
        "caption": "Reception",
        "full": "media/v5/stills/p004-full.webp",
        "mid": "media/v5/stills/p004-mid.webp",
        "thumb": "media/v5/stills/p004-thumb.webp",
        "thumb2x": "media/v5/stills/p004-thumb2x.webp"
      },
      {
        "id": "p005",
        "w": 1200,
        "h": 800,
        "caption": "The table",
        "full": "media/v5/stills/p005-full.webp",
        "mid": "media/v5/stills/p005-mid.webp",
        "thumb": "media/v5/stills/p005-thumb.webp",
        "thumb2x": "media/v5/stills/p005-thumb2x.webp"
      },
      {
        "id": "p006",
        "w": 1000,
        "h": 1498,
        "caption": "Henna",
        "full": "media/v5/stills/p006-full.webp",
        "mid": "media/v5/stills/p006-mid.webp",
        "thumb": "media/v5/stills/p006-thumb.webp",
        "thumb2x": "media/v5/stills/p006-thumb2x.webp"
      },
      {
        "id": "p007",
        "w": 1000,
        "h": 1500,
        "caption": "The couple",
        "full": "media/v5/stills/p007-full.webp",
        "mid": "media/v5/stills/p007-mid.webp",
        "thumb": "media/v5/stills/p007-thumb.webp",
        "thumb2x": "media/v5/stills/p007-thumb2x.webp"
      },
      {
        "id": "p008",
        "w": 1200,
        "h": 1500,
        "caption": "The bride",
        "full": "media/v5/stills/p008-full.webp",
        "mid": "media/v5/stills/p008-mid.webp",
        "thumb": "media/v5/stills/p008-thumb.webp",
        "thumb2x": "media/v5/stills/p008-thumb2x.webp"
      },
      {
        "id": "p009",
        "w": 1000,
        "h": 1500,
        "caption": "The gown",
        "full": "media/v5/stills/p009-full.webp",
        "mid": "media/v5/stills/p009-mid.webp",
        "thumb": "media/v5/stills/p009-thumb.webp",
        "thumb2x": "media/v5/stills/p009-thumb2x.webp"
      },
      {
        "id": "p010",
        "w": 1200,
        "h": 1799,
        "caption": "Prom",
        "full": "media/v5/stills/p010-full.webp",
        "mid": "media/v5/stills/p010-mid.webp",
        "thumb": "media/v5/stills/p010-thumb.webp",
        "thumb2x": "media/v5/stills/p010-thumb2x.webp"
      }
    ],
  "about": [
    "Greek Films is a two-person studio in Cairo. We film weddings the way we would film a short film: on location, in the light that is already there, and mostly from a distance.",
    "We started in <span class=\"accent\">2019</span> with a borrowed camera at a wedding in <span class=\"accent\">Alexandria</span> and have not really stopped since. Cairo, the North Coast, Siwa, Aswan, El Gouna, and a few gardens that are not on any map.",
    "The work is quiet. No poses, no list of shots to get through, no asking you to look at each other and laugh. We arrive early, stay out of the way, and film what actually happens: your mother fixing your veil, the ten minutes before you walk in, your friends outside smoking.",
    "Every film is cut by hand, in the order the day happened, and graded for the light it was shot in. Nothing is sped up, and nothing is set to a song that was not already playing.",
    "We take twelve weddings a year. That is the number that lets us know your names before the day, and edit your film ourselves."
  ],
  "aboutSignature": "Cairo · since 2019",
  "contact": {
    "pitch": "Tell us the date and the place. We answer within two days, and send two full films to watch before you decide.",
    "whatsapp": "201000000000",
    "whatsappLabel": "+20 100 000 0000",
    "email": "hello@sgfilms.example",
    "instagram": "https://www.instagram.com/sg_films6",
    "instagramLabel": "@sg_films6",
    "thanks": "Opening WhatsApp with your message. If nothing opens, write to us at "
  }
};

let CONTENT = DEFAULT_CONTENT;

/* content.json is what the owner edits from /admin. If it is missing or broken
   the site falls back to DEFAULT_CONTENT above and still works. */
async function loadContent(){
  try{
    const r = await fetch('content.json', { cache:'no-store' });
    if(!r.ok) return;
    const j = await r.json();
    if(j && Array.isArray(j.films) && j.films.length && Array.isArray(j.stills)) CONTENT = j;
  }catch(e){ /* keep the default */ }
}


/* ============================================================================
   from here down: layout and behaviour
   ========================================================================= */

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mod = (v, n) => ((v % n) + n) % n;
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isPhone = () => window.innerWidth < 760;
let FILMS = CONTENT.films;
let N = FILMS.length;

const cssVar = name => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name)) || 0;
let LH = 34;

/* ---------------------------------------------------------------------------
   1. the rolling index
   ------------------------------------------------------------------------- */
const indexEl = $('#index');
const indexList = $('#indexList');
let active = 0;
let lastOffsets = [];
let lockUntil = 0;

function buildIndex() {
  indexList.innerHTML = '';
  FILMS.forEach((f, i) => {
    const li = document.createElement('li');
    li.setAttribute('role', 'option');
    li.dataset.i = i;
    li.innerHTML = `<span class="nm">${f.name}.</span> <span class="yr">${f.year}</span>`;
    li.addEventListener('click', () => { go(i); });
    indexList.appendChild(li);
  });
  lastOffsets = new Array(N).fill(99);
  paintIndex();
}

function paintIndex() {
  LH = cssVar('--lh') || 34;
  const rows = $$('li', indexList);
  rows.forEach((li, i) => {
    let d = mod(i - active, N);
    if (d > N / 2) d -= N;
    const jump = Math.abs(d - lastOffsets[i]);
    if (jump > 2) {
      li.classList.add('nt');
      requestAnimationFrame(() => requestAnimationFrame(() => li.classList.remove('nt')));
    }
    li.style.transform = `translateY(${(d * LH - LH / 2).toFixed(2)}px)`;
    li.style.opacity = [1, .46, .34, .22, .10, 0, 0, 0][Math.min(Math.abs(d), 7)];
    li.classList.toggle('sel', d === 0);
    li.setAttribute('aria-selected', d === 0 ? 'true' : 'false');
    li.tabIndex = d === 0 ? 0 : -1;
    lastOffsets[i] = d;
  });
  showBackground(active);
  paintCats();
}

function go(i, opts) {
  const next = mod(i, N);
  if (next === active && !(opts && opts.force)) return;
  active = next;
  paintIndex();
}

function step(dir) {
  const now = performance.now();
  if (now < lockUntil) return;
  lockUntil = now + 320;
  go(active + dir);
}

indexEl.addEventListener('wheel', e => {
  if (document.body.classList.contains('overlay-open')) return;
  e.preventDefault();
  if (Math.abs(e.deltaY) < 4) return;
  step(e.deltaY > 0 ? 1 : -1);
}, { passive: false });

let touchY = null;
let touchStepped = false;
indexEl.addEventListener('touchstart', e => {
  touchY = e.touches[0].clientY;
  touchStepped = false;
}, { passive: true });
indexEl.addEventListener('touchmove', e => {
  if (touchY === null || touchStepped) return;
  const dy = touchY - e.touches[0].clientY;
  if (Math.abs(dy) > 42) {
    step(dy > 0 ? 1 : -1);
    touchStepped = true;          /* one step per gesture, however hard the swipe */
  }
}, { passive: true });
indexEl.addEventListener('touchend', () => { touchY = null; touchStepped = false; });

window.addEventListener('keydown', e => {
  if (document.body.classList.contains('overlay-open')) return;
  if (e.key === 'ArrowDown') { e.preventDefault(); step(1); }
  if (e.key === 'ArrowUp') { e.preventDefault(); step(-1); }
});

/* ---------------------------------------------------------------------------
   2. the background film stack
   ------------------------------------------------------------------------- */
const bg = $('#bg');
let bgVideos = [];
let bgTimer = null;

function bgSrc(f) {
  /* 1080p is the default everywhere. The 720p copy is only for a slow link or
     a data saver, never for a phone just because it is a phone. */
  const c = navigator.connection || navigator.mozConnection || {};
  const slow = c.saveData === true || /(^|\W)(slow-)?2g|(^|\W)3g/.test(String(c.effectiveType || ''));
  return slow && f.small ? f.small : (f.video || f.small);
}

function buildBackground() {
  bg.innerHTML = '';
  bgVideos = FILMS.map((f, i) => {
    const v = document.createElement('video');
    v.muted = true;
    v.loop = true;
    v.playsInline = true;
    v.setAttribute('muted', '');
    v.setAttribute('playsinline', '');
    v.setAttribute('poster', f.poster || f.thumb || '');
    v.preload = 'none';
    v.dataset.i = i;
    bg.appendChild(v);
    return v;
  });
  loadBackground(active);
  showBackground(active);
  /* the clips are small: pull the rest in behind the first one so a switch
     reads from the cache instead of the network */
  const rest = () => { FILMS.forEach((f, k) => { if (k !== active) loadBackground(k); }); };
  /* three small clips: start pulling them straight away so the first switch is
     already served from the cache */
  setTimeout(rest, 250);
}

function loadBackground(i) {
  const v = bgVideos[i];
  if (!v || v.dataset.loaded === '1') return;
  v.dataset.loaded = '1';
  v.preload = 'auto';
  v.src = bgSrc(FILMS[i]);
  v.load();
}

function showBackground(i) {
  const v = bgVideos[i];
  if (!v) return;
  loadBackground(i);
  const reveal = () => { v.classList.add('on'); v.play().catch(() => {}); };
  if (v.readyState >= 2) reveal();
  else v.addEventListener('loadeddata', reveal, { once: true });
  clearTimeout(bgTimer);
  bgTimer = setTimeout(() => {
    bgVideos.forEach((o, k) => { if (k !== active) { o.classList.remove('on'); o.pause(); } });
  }, 380);
}

function pauseBackground() { if (bgVideos[active]) bgVideos[active].pause(); }
function resumeBackground() { if (bgVideos[active] && !document.body.classList.contains('overlay-open')) bgVideos[active].play().catch(() => {}); }

/* ---------------------------------------------------------------------------
   3. categories
   ------------------------------------------------------------------------- */
const catsEl = $('#cats');

function buildCats() {
  catsEl.innerHTML = '';
  const used = new Set(FILMS.map(f => f.category));
  CONTENT.categories.filter(c => used.has(c)).forEach(c => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = c;
    b.dataset.cat = c;
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => jumpToCategory(c));
    catsEl.appendChild(b);
  });
}

function jumpToCategory(c) {
  for (let k = 1; k <= N; k++) {
    const j = mod(active + k, N);
    if (FILMS[j].category === c) { go(j); break; }
  }
}

function paintCats() {
  const cur = FILMS[active].category;
  $$('button', catsEl).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cat === cur)));
}

/* ---------------------------------------------------------------------------
   4. overlays and routing
   ------------------------------------------------------------------------- */
const ROUTES = ['films', 'stills', 'about', 'contact'];
const navLinks = $$('.links a');

function routeFromHash() {
  const h = (location.hash || '').replace(/^#\/?/, '').split('?')[0];
  return ROUTES.includes(h) ? h : null;
}

function openRoute(name, push = true) {
  ROUTES.forEach(r => {
    const el = $('#ov-' + r);
    const on = r === name;
    el.classList.toggle('open', on);
    el.setAttribute('aria-hidden', String(!on));
  });
  document.body.classList.toggle('overlay-open', !!name);
  document.body.classList.remove('menu-open');
  /* a panel over the film is near-opaque: stop decoding behind it */
  if (name) pauseBackground(); else resumeBackground();
  navLinks.forEach(a => {
    const on = a.getAttribute('href') === '#/' + name;
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  if (name === 'stills') layoutSheet();
  if (name === 'films') resetStrip();
  if (push) {
    const target = name ? '#/' + name : '#/';
    if (location.hash !== target) history.pushState(null, '', target);
  }
}

function closeAll(push = true) {
  openRoute(null, push);
  closePlayer();
  closeLightbox();
}

$$('[data-close]').forEach(b => b.addEventListener('click', () => {
  closePlayer();
  closeLightbox();
  openRoute(null);
}));

window.addEventListener('popstate', () => {
  const r = routeFromHash();
  if (!r) closeAll(false); else openRoute(r, false);
});

window.addEventListener('keydown', e => {
  if ($('#lightbox').classList.contains('open') && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
    e.preventDefault();
    lightboxStep(e.key === 'ArrowRight' ? 1 : -1);
    return;
  }
  if (e.key !== 'Escape') return;
  if ($('#player').classList.contains('open')) { closePlayer(); return; }
  if ($('#lightbox').classList.contains('open')) { closeLightbox(); return; }
  if (document.body.classList.contains('overlay-open')) closeAll();
});

const burger = $('#burger');
burger.addEventListener('click', () => {
  const open = document.body.classList.toggle('menu-open');
  burger.setAttribute('aria-expanded', String(open));
});
navLinks.forEach(a => a.addEventListener('click', () => {
  document.body.classList.remove('menu-open');
  burger.setAttribute('aria-expanded', 'false');
}));

/* ---------------------------------------------------------------------------
   5. about + contact copy
   ------------------------------------------------------------------------- */
function buildAbout() {
  const col = $('#aboutCol');
  col.className = 'col about';
  col.innerHTML = CONTENT.about.map(p => `<p>${p}</p>`).join('') +
    '<hr class="rule"><p class="sig">' + CONTENT.aboutSignature + '</p>';
}

function buildContact() {
  $('#pitch').innerHTML = CONTENT.contact.pitch;
  const c = CONTENT.contact;
  const reach = $('#reach');
  reach.innerHTML =
    `<a class="wa" href="https://wa.me/${c.whatsapp}" target="_blank" rel="noopener">WhatsApp ${c.whatsappLabel}</a>` +
    `<a href="mailto:${c.email}">${c.email}</a>` +
    `<a href="${c.instagram}" target="_blank" rel="noopener">${c.instagramLabel}</a>`;
}

$('#form').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target;
  const status = $('#status');
  const need = ['name', 'email', 'phone', 'date'];
  const missing = need.filter(k => !f[k].value.trim());
  if (missing.length) {
    status.textContent = 'Please fill in ' + missing.join(', ') + '.';
    status.className = 'status bad';
    f[missing[0]].focus();
    return;
  }
  const lines = [
    'Hello Greek Films,',
    '',
    `Name: ${f.name.value}`,
    `Email: ${f.email.value}`,
    `Phone: ${f.phone.value}`,
    `Date: ${f.date.value}`,
    f.venue.value ? `Venue: ${f.venue.value}` : '',
    f.message.value ? `\n${f.message.value}` : ''
  ].filter(Boolean);
  const url = `https://wa.me/${CONTENT.contact.whatsapp}?text=` + encodeURIComponent(lines.join('\n'));
  window.open(url, '_blank', 'noopener');
  status.className = 'status';
  status.innerHTML = CONTENT.contact.thanks + `<a href="mailto:${CONTENT.contact.email}">${CONTENT.contact.email}</a>.`;
});

/* ---------------------------------------------------------------------------
   6. the films strip
   ------------------------------------------------------------------------- */
const stripWrap = $('#stripWrap');
const stripEl = $('#strip');
const stripBar = $('#stripBar');
const stripHint = $('#stripHint');

let tiles = [];
let setW = 0;
let sx = 0, sTarget = 0;
let sDrag = null;
let hintGone = false;

function buildStrip() {
  stripEl.innerHTML = '';
  tiles = [];
  for (let copy = 0; copy < 3; copy++) {
    FILMS.forEach((f, i) => {
      const t = document.createElement('div');
      t.className = 'tile';
      t.style.setProperty('--ar', (f.w / f.h).toFixed(4));
      t.dataset.i = i;
      t.innerHTML =
        `<div class="shot" role="img" aria-label="${f.name}, ${f.year}" style="background-image:url('${f.thumb || ''}')"></div>
         <div class="cap"><span class="n">${f.name}. ${f.year}</span><span class="p">${f.place}</span></div>`;
      stripEl.appendChild(t);
      tiles.push(t);
    });
  }
  measureStrip();
}

function measureStrip() {
  const gap = parseFloat(getComputedStyle(stripEl).columnGap || getComputedStyle(stripEl).gap) || 0;
  let w = 0;
  FILMS.forEach((f, i) => {
    const t = tiles[i];
    if (t) w += t.getBoundingClientRect().width;
  });
  setW = w + gap * FILMS.length;
  if (!setW) setW = 1;
}

/* lazy video: only tiles near the viewport get a source */
const tileObserver = new IntersectionObserver(entries => {
  entries.forEach(en => {
    const t = en.target;
    const i = +t.dataset.i;
    const f = FILMS[i];
    const vid = $('video', t);
    if (en.isIntersecting) {
      if (!vid) {
        const v = document.createElement('video');
        v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = true;
        v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('autoplay', '');
        v.preload = 'auto';
        v.poster = f.poster || '';
        v.src = f.small || f.video;
        v.addEventListener('playing', () => t.classList.add('ready'), { once: true });
        $('.shot', t).appendChild(v);
        v.play().catch(() => {});
      } else {
        vid.play().catch(() => {});
      }
    } else if (vid) {
      vid.pause();
    }
  });
}, { root: stripWrap, rootMargin: '120% 40%' });

function resetStrip() {
  if (!setW) measureStrip();
  sTarget = 0;
  sDrag = null;
  stripHint.classList.remove('gone');
  hintGone = false;
}

stripEl.addEventListener('pointerdown', e => {
  if (e.button !== 0 && e.pointerType === 'mouse') return;
  sDrag = { x: e.clientX, sx: sx, moved: 0, t: performance.now(), v: 0 };
  stripEl.classList.add('dragging');
  stripEl.setPointerCapture(e.pointerId);
});
stripEl.addEventListener('pointermove', e => {
  if (!sDrag) return;
  const dx = e.clientX - sDrag.x;
  sDrag.moved = Math.max(sDrag.moved, Math.abs(dx));
  sTarget = sDrag.sx + dx;
  sDrag.v = dx / Math.max(1, performance.now() - sDrag.t);
  sDrag.t = performance.now();
  sDrag.lastDx = dx;
  if (sDrag.moved > 30 && !hintGone) { stripHint.classList.add('gone'); hintGone = true; }
});
function endStripDrag() {
  if (!sDrag) return;
  const clampV = v => Math.max(-0.9, Math.min(0.9, v || 0));
  const flick = clampV(sDrag.v) * 150;
  if (Math.abs(flick) > 12) sTarget += flick;
  sDrag = null;
  stripEl.classList.remove('dragging');
}
stripEl.addEventListener('pointerup', endStripDrag);
stripEl.addEventListener('pointercancel', endStripDrag);
stripEl.addEventListener('pointerleave', endStripDrag);

stripWrap.addEventListener('wheel', e => {
  e.preventDefault();
  sTarget -= (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * 1.15;
  if (!hintGone) { stripHint.classList.add('gone'); hintGone = true; }
}, { passive: false });

stripEl.addEventListener('click', e => {
  if (sDrag && sDrag.moved > 6) return;
  const t = e.target.closest('.tile');
  if (!t) return;
  if (e.movementX !== 0 || e.movementY !== 0) return;
  openPlayer(+t.dataset.i);
});

/* ---------------------------------------------------------------------------
   7. the stills sheet
   ------------------------------------------------------------------------- */
const sheet = $('#sheet');
let cells = [];
let ox = 0, oy = 0, tx = 0, ty = 0;
let sheetDrag = null;
let worldW = 1, worldH = 1;

function layoutSheet() {
  const vw = window.innerWidth, vh = window.innerHeight;
  const n = CONTENT.stills.length;
  const cols = vw < 760 ? 3 : Math.min(6, Math.max(3, Math.round(vw / 300)));
  const rows = Math.max(2, Math.ceil(n / cols));
  const cw = vw / cols;
  const ch = vh / rows;
  worldW = cw * cols;
  worldH = ch * rows;
  sheet.innerHTML = '';
  cells = [];

  const rnd = (a, b) => a + Math.random() * (b - a);
  CONTENT.stills.forEach((s, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols) % rows;
    const w = cw * rnd(0.72, 0.94);
    const h = Math.min(w * (s.h / s.w), ch * 0.88);
    const el = document.createElement('div');
    el.className = 'cell';
    el.style.width = w.toFixed(1) + 'px';
    el.innerHTML = `<img src="${s.thumb || s.full}"` +
      (s.thumb2x ? ` srcset="${s.thumb} 320w, ${s.thumb2x} 640w" sizes="${Math.round(w)}px"` : '') +
      ` width="${Math.round(w)}" height="${Math.round(h)}" alt="${s.caption}" decoding="async" style="height:${h.toFixed(1)}px">
                    <div class="num">${String(i + 1).padStart(3, '0')}</div>`;
    sheet.appendChild(el);
    cells.push({
      el, w, h,
      bx: col * cw + rnd(0, cw * 0.05) + ((n % cols) && i >= cols * (rows - 1) ? (cols - (n % cols)) * cw / 2 : 0),
      by: row * ch + rnd(0, ch * 0.06),
      item: s, moved: 0
    });
  });
  ox = tx = 0; oy = ty = 0;
  /* the wall is only shown once every frame in it is decoded: never a grid of
     empty cards */
  sheet.style.opacity = '0';
  const imgs = cells.map(c => c.el.querySelector('img')).filter(Boolean);
  Promise.all(imgs.map(im => (im.decode ? im.decode() : Promise.resolve()).catch(() => {})))
    .then(() => { sheet.style.transition = 'opacity .22s linear'; sheet.style.opacity = '1'; });
}

/* pull the whole set in before the wall is opened, so opening it costs nothing */
function warmSheet() {
  const urls = new Set();
  CONTENT.stills.forEach(s => { if (s.thumb2x) urls.add(s.thumb2x); if (s.thumb) urls.add(s.thumb); });
  urls.forEach(u => { const im = new Image(); im.decoding = 'async'; im.src = u; });
}

const wrap = (v, size, span) => {
  let r = mod(v, size);
  if (r > span) r -= size;
  return r;
};

function drawSheet() {
  const vw = window.innerWidth, vh = window.innerHeight;
  cells.forEach(c => {
    const px = wrap(c.bx + ox, worldW, vw + c.w);
    const py = wrap(c.by + oy, worldH, vh + c.h);
    if (px < -c.w - 120 || px > vw + 120 || py < -c.h - 120 || py > vh + 120) {
      c.el.classList.remove('vis');
      return;
    }
    c.el.classList.add('vis');
    c.el.style.transform = `translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0)`;
  });
}

/* the wall moves with the scroll wheel or trackpad, and with a finger swipe.
   a held mouse drag still works, but it is no longer the way in. */
let sVelX = 0, sVelY = 0, lastWheel = 0;
sheet.addEventListener('wheel', e => {
  e.preventDefault();
  const k = e.deltaMode === 1 ? 32 : 1;
  const dx = e.deltaX * k, dy = e.deltaY * k;
  /* wheel down must carry the wall up, the way the page would scroll */
  tx -= dx; ty -= dy;
  /* a wheel or trackpad already delivers its own momentum: no extra glide */
  sVelX = 0; sVelY = 0;
  lastWheel = performance.now();
}, { passive: false });

sheet.addEventListener('pointerdown', e => {
  sheetDrag = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, ox: tx, oy: ty, moved: 0, vx: 0, vy: 0, t: performance.now() };
  sheet.classList.add('dragging');
  sheet.setPointerCapture(e.pointerId);
});
sheet.addEventListener('pointermove', e => {
  if (!sheetDrag) return;
  sheetDrag.lx = e.clientX; sheetDrag.ly = e.clientY;
  const dx = e.clientX - sheetDrag.x, dy = e.clientY - sheetDrag.y;
  sheetDrag.moved = Math.max(sheetDrag.moved, Math.abs(dx) + Math.abs(dy));
  tx = sheetDrag.ox + dx;
  ty = sheetDrag.oy + dy;
  const dt = Math.max(1, performance.now() - sheetDrag.t);
  sheetDrag.vx = dx / dt; sheetDrag.vy = dy / dt;
  sheetDrag.t = performance.now();
});
function endSheetDrag() {
  if (!sheetDrag) return;
  const wasTap = sheetDrag.moved < 8;
  const tapX = sheetDrag.lx, tapY = sheetDrag.ly;
  /* one gesture = a short glide, never a fling across the wall */
  const clampV = v => Math.max(-0.9, Math.min(0.9, v || 0));
  tx += clampV(sheetDrag.vx) * 110;
  ty += clampV(sheetDrag.vy) * 110;
  sheetDrag = null;
  sheet.classList.remove('dragging');
  /* a tap opens the photo. setPointerCapture retargets click to the sheet,
     so this has to be decided here rather than in a click handler. */
  if (wasTap && tapX != null) {
    const under = document.elementFromPoint(tapX, tapY);
    const cell = under && under.closest ? under.closest('.cell') : null;
    if (cell) {
      const i = cells.findIndex(c => c.el === cell);
      if (i >= 0) openLightbox(i);
    }
  }
}
sheet.addEventListener('pointerup', endSheetDrag);
sheet.addEventListener('pointercancel', endSheetDrag);

/* tapping a still is handled in endSheetDrag above */

/* ---------------------------------------------------------------------------
   8. player and lightbox
   ------------------------------------------------------------------------- */
const player = $('#player');
const playerVid = $('#playerVid');

function openPlayer(i) {
  const f = FILMS[i];
  playerVid.src = f.video;
  playerVid.play().catch(() => {});
  $('#pName').textContent = `${f.name}. ${f.year}`;
  $('#pPlace').textContent = f.place;
  player.classList.add('open');
  player.setAttribute('aria-hidden', 'false');
  document.body.classList.add('overlay-open');
}

function closePlayer() {
  if (!player.classList.contains('open')) return;
  playerVid.pause();
  playerVid.removeAttribute('src');
  playerVid.load();
  player.classList.remove('open');
  player.setAttribute('aria-hidden', 'true');
  if (!document.body.classList.contains('overlay-open')) return;
  if (!ROUTES.some(r => $('#ov-' + r).classList.contains('open'))) document.body.classList.remove('overlay-open');
}

const lightbox = $('#lightbox');
const lbImg = $('#lbImg');
const lbNum = $('#lbNum');
let lbIndex = -1;

function paintLightbox() {
  const s = CONTENT.stills[lbIndex];
  if (!s) return;
  lbImg.src = s.full;
  lbImg.alt = s.caption || '';
  const total = CONTENT.stills.length;
  lbNum.textContent = String(lbIndex + 1).padStart(3, '0') + ' / ' + String(total).padStart(3, '0');
}

function openLightbox(i) {
  if (!CONTENT.stills.length) return;
  lbIndex = mod(i, CONTENT.stills.length);
  paintLightbox();
  lightbox.classList.add('open');
  lightbox.setAttribute('aria-hidden', 'false');
  document.body.classList.add('overlay-open');
}

function closeLightbox() {
  if (!lightbox.classList.contains('open')) return;
  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('overlay-open');
  lbIndex = -1;
  setTimeout(() => { if (!lightbox.classList.contains('open')) lbImg.removeAttribute('src'); }, 350);
}

function lightboxStep(d) {
  if (lbIndex < 0) return;
  lbIndex = mod(lbIndex + d, CONTENT.stills.length);
  lbImg.style.opacity = '0';
  const next = new Image();
  const s = CONTENT.stills[lbIndex];
  next.onload = () => { lbImg.src = s.full; lbImg.alt = s.caption || ''; lbImg.style.opacity = '1'; };
  next.src = s.full;
  const total = CONTENT.stills.length;
  lbNum.textContent = String(lbIndex + 1).padStart(3, '0') + ' / ' + String(total).padStart(3, '0');
}

$$('[data-lb]').forEach(b => {
  b.addEventListener('click', e => { e.stopPropagation(); lightboxStep(b.dataset.lb === 'next' ? 1 : -1); });
});
lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });

let lbTouch = null;
lightbox.addEventListener('touchstart', e => { lbTouch = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }, { passive: true });
lightbox.addEventListener('touchend', e => {
  if (!lbTouch) return;
  const dx = (e.changedTouches[0].clientX - lbTouch.x);
  const dy = (e.changedTouches[0].clientY - lbTouch.y);
  lbTouch = null;
  if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy)) lightboxStep(dx < 0 ? 1 : -1);
}, { passive: true });

/* ---------------------------------------------------------------------------
   9. the frame loop
   ------------------------------------------------------------------------- */
function frame() {
  if (stripEl.parentElement && setW > 1) {
    sx += (sTarget - sx) * (reduced ? 1 : 0.12);
    if (sx <= -setW) { sx += setW; sTarget += setW; }
    if (sx > 0) { sx -= setW; sTarget -= setW; }
    stripEl.style.transform = `translate3d(${sx.toFixed(2)}px,0,0)`;
    const p = clamp(mod(-sx, setW) / setW, 0, 1);
    stripBar.style.width = (p * 100).toFixed(2) + '%';
  }
  if (document.body.classList.contains('overlay-open') && $('#ov-stills').classList.contains('open')) {
    if (!reduced && performance.now() - lastWheel > 70) {
      if (Math.abs(sVelX) > 0.25 || Math.abs(sVelY) > 0.25) {
        tx += sVelX; ty += sVelY;
        sVelX *= 0.93; sVelY *= 0.93;
      } else { sVelX = 0; sVelY = 0; }
    }
    ox += (tx - ox) * (reduced ? 1 : 0.14);
    oy += (ty - oy) * (reduced ? 1 : 0.14);
    drawSheet();
  }
  requestAnimationFrame(frame);
}

/* ---------------------------------------------------------------------------
   10. start
   ------------------------------------------------------------------------- */
async function start() {
  await loadContent();
  FILMS = CONTENT.films; N = FILMS.length;
  buildIndex();
  buildBackground();
  buildCats();
  buildAbout();
  buildContact();
  buildStrip();
  tiles.forEach(t => tileObserver.observe(t));
  /* the stills set is small enough to load in full, in the background, before
     anyone opens the wall */
  const warm = () => setTimeout(warmSheet, 400);
  if (document.readyState === 'complete') warm(); else addEventListener('load', warm, { once: true });
  layoutSheet();
  const r = routeFromHash();
  if (r) openRoute(r, false);
  requestAnimationFrame(frame);
}

let rsz;
window.addEventListener('resize', () => {
  clearTimeout(rsz);
  rsz = setTimeout(() => {
    paintIndex();
    measureStrip();
    layoutSheet();
  }, 180);
});

document.addEventListener('DOMContentLoaded', start);
if (document.readyState !== 'loading') start();
