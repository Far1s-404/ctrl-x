import sys

p = '/home/sandbox/ctrlx-site/build.mjs'
s = open(p, encoding='utf-8').read()

en_anchor = """      link: 'ta2sema.com',
      linkHref: 'https://ta2sema.com',
      note: 'Built in house."""
en_new = """      link: 'ta2sema.com',
      linkHref: 'https://ta2sema.com',
      case2: {
        n: '02',
        name: 'Wedding films',
        tag: 'Weddings and proms \u00b7 film site',
        rows: [
          ['The reel', 'Films open full-bleed behind the index. A guest lands on a moving frame, then picks a wedding by name and year.'],
          ['The stills', 'A wall of stills for the frames a film leaves out, so a venue can be judged before anyone sits through a clip.'],
          ["The owner's side", 'A small admin behind it. The studio edits the film list and the stills itself, without touching code.'],
        ],
        link: 'ctrl-x.tech/films',
        href: '/films/',
      },
      note: 'Built in house."""
assert en_anchor in s, 'en anchor'
s = s.replace(en_anchor, en_new, 1)

ar_anchor = """      link: 'ta2sema.com',
      linkHref: 'https://ta2sema.com',
      note: '\u0634\u063a\u0644 \u0628\u064a\u062a\u0646\u0627."""
ar_new = """      link: 'ta2sema.com',
      linkHref: 'https://ta2sema.com',
      case2: {
        n: '02',
        name: '\u0623\u0641\u0644\u0627\u0645 \u0623\u0641\u0631\u0627\u062d',
        tag: '\u0623\u0641\u0631\u0627\u062d \u0648\u062d\u0641\u0644\u0627\u062a \u00b7 \u0645\u0648\u0642\u0639 \u0623\u0641\u0644\u0627\u0645',
        rows: [
          ['\u0627\u0644\u0631\u064a\u0644', '\u0627\u0644\u0623\u0641\u0644\u0627\u0645 \u0628\u062a\u0641\u062a\u062d \u0639\u0644\u0649 \u0643\u0627\u0645\u0644 \u0627\u0644\u0634\u0627\u0634\u0629 \u0648\u0631\u0627 \u0627\u0644\u0641\u0647\u0631\u0633. \u0627\u0644\u0632\u0627\u0626\u0631 \u0628\u064a\u0648\u0635\u0644 \u0639\u0644\u0649 \u0645\u0634\u0647\u062f \u0645\u062a\u062d\u0631\u0643\u060c \u0648\u0628\u0639\u062f\u0647\u0627 \u0628\u064a\u062e\u062a\u0627\u0631 \u0641\u0631\u062d \u0628\u0627\u0644\u0627\u0633\u0645 \u0648\u0627\u0644\u0633\u0646\u0629.'],
          ['\u0627\u0644\u0635\u0648\u0631', '\u062d\u064a\u0637\u0629 \u0635\u0648\u0631 \u0644\u0644\u0645\u0634\u0627\u0647\u062f \u0627\u0644\u0644\u064a \u0627\u0644\u0641\u064a\u0644\u0645 \u0628\u064a\u0633\u064a\u0628\u0647\u0627 \u0628\u0631\u0629\u060c \u0639\u0634\u0627\u0646 \u0627\u0644\u0645\u0643\u0627\u0646 \u064a\u062a\u0642\u064a\u0651\u0645 \u0642\u0628\u0644 \u0645\u0627 \u062d\u062f \u064a\u0642\u0639\u062f \u064a\u062a\u0641\u0631\u062c \u0639\u0644\u0649 \u0641\u064a\u0644\u0645.'],
          ['\u0646\u0627\u062d\u064a\u0629 \u0635\u0627\u062d\u0628 \u0627\u0644\u0627\u0633\u062a\u0648\u062f\u064a\u0648', '\u0623\u062f\u0645\u0646 \u0635\u063a\u064a\u0631 \u0648\u0631\u0627\u0647. \u0627\u0644\u0627\u0633\u062a\u0648\u062f\u064a\u0648 \u0628\u064a\u0639\u062f\u0651\u0644 \u0642\u0627\u064a\u0645\u0629 \u0627\u0644\u0623\u0641\u0644\u0627\u0645 \u0648\u0627\u0644\u0635\u0648\u0631 \u0628\u0646\u0641\u0633\u0647\u060c \u0645\u0646 \u063a\u064a\u0631 \u0643\u0648\u062f.'],
        ],
        link: 'ctrl-x.tech/films',
        href: '/films/',
      },
      note: '\u0634\u063a\u0644 \u0628\u064a\u062a\u0646\u0627."""
assert ar_anchor in s, 'ar anchor'
s = s.replace(ar_anchor, ar_new, 1)

mk_anchor = """      <div class="facts" data-rv>
        ${facts}
      </div>
    </div>
  </section>"""
mk_new = """      <div class="facts" data-rv>
        ${facts}
      </div>
      <article class="case case-media" data-rv>
        <div class="case-head">
          <span class="case-n mono">${esc(t.work.case2.n)}</span>
          <h3 class="case-name">${esc(t.work.case2.name)}</h3>
          <p class="case-tag">${esc(t.work.case2.tag)}</p>
        </div>
        <div class="case-film">
          <video class="case-video" poster="/assets/media/wedding/hero-poster.jpg" muted loop playsinline autoplay preload="metadata" aria-label="${esc(t.work.case2.name)}">
            <source src="/assets/media/wedding/hero.mp4" type="video/mp4">
          </video>
        </div>
        <ul class="case-stills">
          ${[1, 2, 3, 4, 5, 6].map((i) => `<li><img src="/assets/media/wedding/s${i}.jpg" alt="" loading="lazy" decoding="async"></li>`).join('')}
        </ul>
        <ul class="case-rows">
          ${t.work.case2.rows.map(([h, p]) => `<li><h4>${esc(h)}</h4><p>${esc(p)}</p></li>`).join('')}
        </ul>
        <a class="case-link" href="${t.work.case2.href}">${esc(t.work.case2.link)} <span aria-hidden="true">\u2197</span></a>
      </article>
    </div>
  </section>"""
assert mk_anchor in s, 'markup anchor'
s = s.replace(mk_anchor, mk_new, 1)

copy_anchor = "copyDir(path.join(ROOT, 'src', 'fonts'), path.join(DIST, 'assets', 'fonts'));"
copy_new = """copyDir(path.join(ROOT, 'src', 'fonts'), path.join(DIST, 'assets', 'fonts'));
if (fs.existsSync(path.join(ROOT, 'src', 'media'))) copyDir(path.join(ROOT, 'src', 'media'), path.join(DIST, 'assets', 'media'));
if (fs.existsSync(path.join(ROOT, 'sites', 'films'))) copyDir(path.join(ROOT, 'sites', 'films'), path.join(DIST, 'films'));"""
assert copy_anchor in s, 'copy anchor'
s = s.replace(copy_anchor, copy_new, 1)

open(p, 'w', encoding='utf-8').write(s)
print('build.mjs patched')
