p = '/home/sandbox/ctrlx-site/build.mjs'
s = open(p, encoding='utf-8').read()

WORK_PAGE = r"""
function workPage(t) {
  const wp = t.workPage;
  const alt = t.lang === 'en' ? 'ar' : 'en';
  const selfUrl = SITE.url + (t.lang === 'en' ? '/work/' : '/ar/work/');
  const redLast = (str) => {
    const parts = String(str).trim().split(/\s+/);
    const last = parts.pop();
    return esc(parts.join(' ')) + ' <em class="rd">' + esc(last) + '</em>';
  };
  const navLinks = t.nav.map(([href, label]) => `<a href="${href}">${esc(label)}</a>`).join('\n          ');
  const facts = (list) => list.map(([n, l]) => `<li><span class="fx">${esc(n)}</span><span class="fl">${esc(l)}</span></li>`).join('');
  const rows = (list) => list.map(([h, p]) => `<li><h4>${esc(h)}</h4><p>${esc(p)}</p></li>`).join('');
  const c2 = t.work.case2;

  return `<!doctype html>
<html lang="${t.lang}" dir="${t.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(wp.title)} · Ctrl+X</title>
<meta name="description" content="${esc(wp.lede)}">
<link rel="canonical" href="${selfUrl}">
<link rel="alternate" hreflang="${alt}" href="${SITE.url}${t.lang === 'en' ? '/ar/work/' : '/work/'}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
<link rel="preload" href="/assets/fonts/ReadexPro-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/ReadexPro-arabic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/style.css?v=${VER}">
</head>
<body>
<a class="skip" href="#main">${t.lang === 'en' ? 'Skip to content' : 'تخطى للمحتوى'}</a>
<header class="nav" id="nav">
  <div class="wrap nav-in">
    ${wordmark(t.lang)}
    <nav class="pill-nav" id="navlinks" aria-label="${t.lang === 'en' ? 'Sections' : 'الأقسام'}">
      ${navLinks}
    </nav>
    <div class="nav-right">
      <a class="lang" href="${t.lang === 'en' ? '/ar/work/' : '/work/'}" hreflang="${alt}" aria-label="${esc(t.langAria)}">${esc(t.langLabel)}</a>
      <button class="burger" id="burger" aria-label="${t.lang === 'en' ? 'Menu' : 'القائمة'}" aria-expanded="false" aria-controls="navlinks"><span></span><span></span></button>
    </div>
  </div>
</header>

<main id="main" class="wp">
  <div class="wrap">
    <div class="wp-head">
      <p class="label mono">${esc(wp.label)}</p>
      <h1 data-rv>${redLast(wp.title)}</h1>
      <p class="wp-lede" data-rv style="--i:1">${esc(wp.lede)}</p>
    </div>

    <article class="case case-work" data-rv>
      <div class="case-head">
        <span class="case-n mono">01</span>
        <h2 class="case-name">ta2sema</h2>
        <p class="case-tag">${esc(t.work.tag)}</p>
      </div>
      <ul class="case-facts">${facts(t.work.facts)}</ul>
      <ul class="case-rows">${rows(t.work.rows)}</ul>
      <a class="case-link" href="${t.work.linkHref}" target="_blank" rel="noopener">${esc(t.work.link)} <span aria-hidden="true">↗</span></a>
    </article>

    <article class="case case-work" data-rv>
      <div class="case-head">
        <span class="case-n mono">${esc(c2.n)}</span>
        <h2 class="case-name">${esc(c2.name)}</h2>
        <p class="case-tag">${esc(c2.tag)}</p>
      </div>
      <figure class="case-still">
        <img src="${c2.still}" alt="" width="1280" height="720" loading="lazy" decoding="async">
      </figure>
      <ul class="case-facts">${facts(c2.facts)}</ul>
      <ul class="case-rows">${rows(c2.rows)}</ul>
      <a class="case-link" href="${c2.href}">${esc(c2.link)} <span aria-hidden="true">↗</span></a>
    </article>
  </div>
</main>

<footer class="footer">
  <div class="wrap footer-in">
    <span>© ${SITE.year} Ctrl+X · ${esc(t.footer.rights)}</span>
    <div class="footer-links">
      <a href="mailto:${SITE.email}">${SITE.email}</a>
      <a href="${t.otherHref.replace(/\/$/, '')}/work/" hreflang="${alt}">${t.lang === 'en' ? 'العربية' : 'English'}</a>
    </div>
  </div>
</footer>
</body>
</html>
`;
}

"""

anchor = 'function notFound(t) {'
assert anchor in s
s = s.replace(anchor, WORK_PAGE.strip('\n') + '\n' + anchor, 1)

# write the pages
w = "fs.writeFileSync(path.join(DIST, 'contact', 'index.html'), contactPage(C.en));"
assert w in s
s = s.replace(w, w, 1)
add = """fs.mkdirSync(path.join(DIST, 'work'), { recursive: true });
fs.mkdirSync(path.join(DIST, 'ar', 'work'), { recursive: true });
fs.writeFileSync(path.join(DIST, 'work', 'index.html'), workPage(C.en));
fs.writeFileSync(path.join(DIST, 'ar', 'work', 'index.html'), workPage(C.ar));
"""
anchor2 = "fs.writeFileSync(path.join(DIST, '404.html'), notFound(C.en));"
assert anchor2 in s
s = s.replace(anchor2, add + anchor2, 1)

# sitemap entries for /work/
sm = """  <url>
    <loc>${SITE.url}/contact/</loc>"""
smnew = """  <url>
    <loc>${SITE.url}/work/</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${SITE.url}/work/"/>
    <xhtml:link rel="alternate" hreflang="ar" href="${SITE.url}/ar/work/"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE.url}/work/"/>
    <changefreq>monthly</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>${SITE.url}/ar/work/</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${SITE.url}/work/"/>
    <xhtml:link rel="alternate" hreflang="ar" href="${SITE.url}/ar/work/"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE.url}/work/"/>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>${SITE.url}/contact/</loc>"""
assert sm in s
s = s.replace(sm, smnew, 1)

open(p, 'w', encoding='utf-8').write(s)
print('stage 2 done')
