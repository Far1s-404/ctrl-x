import re

p = '/home/sandbox/ctrlx-site/build.mjs'
s = open(p, encoding='utf-8').read()

# ---------- 1. nav points at the Work page ----------
s = s.replace("      ['/#work', 'Work'],", "      ['/work/', 'Work'],", 1)
s = s.replace("      ['/ar/#work', '\u0627\u0644\u0634\u063a\u0644'],", "      ['/ar/work/', '\u0627\u0644\u0634\u063a\u0644'],", 1)

# ---------- 2. case2 becomes Greek Films, with facts ----------
s = s.replace("""      case2: {
        n: '02',
        name: 'Wedding films',
        tag: 'Weddings and proms \u00b7 film site',""",
"""      case2: {
        n: '02',
        name: 'Greek Films',
        tag: 'Weddings and proms \u00b7 film site',
        still: '/assets/media/wedding/hero-poster.jpg',
        facts: [
          ['5', 'films in the reel'],
          ['16', 'stills'],
          ['CMS', 'the studio edits it'],
        ],""", 1)

s = s.replace("""      case2: {
        n: '02',
        name: '\u0623\u0641\u0644\u0627\u0645 \u0623\u0641\u0631\u0627\u062d',
        tag: '\u0623\u0641\u0631\u0627\u062d \u0648\u062d\u0641\u0644\u0627\u062a \u00b7 \u0645\u0648\u0642\u0639 \u0623\u0641\u0644\u0627\u0645',""",
"""      case2: {
        n: '02',
        name: 'Greek Films',
        tag: '\u0623\u0641\u0631\u0627\u062d \u0648\u062d\u0641\u0644\u0627\u062a \u00b7 \u0645\u0648\u0642\u0639 \u0623\u0641\u0644\u0627\u0645',
        still: '/assets/media/wedding/hero-poster.jpg',
        facts: [
          ['5', '\u0623\u0641\u0644\u0627\u0645 \u0641\u064a \u0627\u0644\u0631\u064a\u0644'],
          ['16', '\u0635\u0648\u0631\u0629'],
          ['CMS', '\u0627\u0644\u0627\u0633\u062a\u0648\u062f\u064a\u0648 \u0628\u064a\u0639\u062f\u0651\u0644\u0647\u0627 \u0628\u0646\u0641\u0633\u0647'],
        ],""", 1)

# ---------- 3. home page strings ----------
s = s.replace("""    process: {
      label: '04 / How it goes',""",
"""    homeWork: {
      title: 'Work.',
      line: 'Two cases on their own page: the booking platform behind ta2sema, and a wedding-film studio site.',
      cta: 'See the work',
    },
    workPage: {
      label: '02 / Work',
      title: 'Two cases, both live.',
      lede: 'Each one is a real site you can open. The card says what it is and what went into it; the link takes you there.',
      back: 'Back to the start',
    },
    process: {
      label: '04 / How it goes',""", 1)

s = s.replace("""    process: {
      label: '04 / \u0627\u0644\u062e\u0637\u0648\u0627\u062a',""",
"""    homeWork: {
      title: '\u0627\u0644\u0634\u063a\u0644.',
      line: '\u062d\u0627\u0644\u062a\u064a\u0646 \u0639\u0644\u0649 \u0635\u0641\u062d\u0629 \u0644\u0648\u062d\u062f\u0647\u0627: \u0645\u0646\u0635\u0629 \u0627\u0644\u062d\u062c\u0632 \u0628\u062a\u0627\u0639\u0629 \u062a\u0642\u0633\u064a\u0645\u0629\u060c \u0648\u0645\u0648\u0642\u0639 \u0627\u0633\u062a\u0648\u062f\u064a\u0648 \u0623\u0641\u0644\u0627\u0645 \u0623\u0641\u0631\u0627\u062d.',
      cta: '\u0634\u0648\u0641 \u0627\u0644\u0634\u063a\u0644',
    },
    workPage: {
      label: '02 / \u0627\u0644\u0634\u063a\u0644',
      title: '\u062d\u0627\u0644\u062a\u064a\u0646\u060c \u0648\u0627\u0644\u0627\u062a\u0646\u064a\u0646 \u0634\u063a\u0627\u0644\u064a\u0646.',
      lede: '\u0643\u0644 \u0648\u0627\u062d\u062f\u0629 \u0645\u0648\u0642\u0639 \u062d\u0642\u064a\u0642\u064a \u062a\u0642\u062f\u0631 \u062a\u0641\u062a\u062d\u0647. \u0627\u0644\u0643\u0627\u0631\u062a \u0628\u064a\u0642\u0648\u0644 \u0647\u0648 \u0625\u064a\u0647 \u0648\u0627\u062a\u0639\u0645\u0644 \u0625\u0632\u0627\u064a\u061b \u0648\u0627\u0644\u0644\u064a\u0646\u0643 \u0648\u0627\u062e\u062f\u0643 \u0644\u0647\u0646\u0627\u0643.',
      back: '\u0631\u062c\u0648\u0639 \u0644\u0644\u0628\u062f\u0627\u064a\u0629',
    },
    process: {
      label: '04 / \u0627\u0644\u062e\u0637\u0648\u0627\u062a',""", 1)

# ---------- 4. replace the home #work section with a short pointer ----------
start = s.index('  <section class="section" id="work">')
end = s.index('  <section class="section" id="services">')
teaser = """  <section class="section" id="work">
    <div class="wrap">
      <div class="sec-head">
        <h2 data-rv>${esc(t.homeWork.title)}</h2>
      </div>
      <p class="sec-intro" data-rv style="--i:1">${esc(t.homeWork.line)}</p>
      <a class="pill-btn" href="${t.lang === 'en' ? '/work/' : '/ar/work/'}" data-rv style="--i:2">${esc(t.homeWork.cta)} <span class="arr" aria-hidden="true">\u2197</span></a>
    </div>
  </section>

"""
s = s[:start] + teaser + s[end:]

open(p, 'w', encoding='utf-8').write(s)
print('stage 1 done')
