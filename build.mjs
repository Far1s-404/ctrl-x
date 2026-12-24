// Ctrl-X studio site builder
// Outputs English (/), standard Arabic (/ar/) and Egyptian Arabic (/ar-eg/).
// The hosting layer can suggest /ar-eg/ to Egyptian visitors. Explicit links always win.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

import { fileURLToPath } from 'node:url';
const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(ROOT, 'dist');

const SITE = {
  domain: 'ctrl-x.tech',
  url: 'https://ctrl-x.tech',
  email: 'hello@ctrl-x.tech',
  year: new Date().getFullYear(),
};

/* Every hello@ link opens a message that already asks for the five details
   the form asks for, so a reply is never a blank email. One field per line,
   CRLF-encoded (%0D%0A) so the breaks survive Gmail, Apple Mail and Outlook. */
const MAILTO_FIELDS = {
  en: ['Name', 'Business', 'Phone or WhatsApp', 'Website', 'What the business does'],
  ar: ['الاسم', 'اسم النشاط التجاري', 'رقم الهاتف أو واتساب', 'الموقع الإلكتروني', 'نبذة عن نشاط الشركة'],
  'ar-EG': ['اسمك', 'اسم الشركة أو المشروع', 'رقم الموبايل أو الواتساب', 'لينك موقعك', 'بتشتغل في إيه؟'],
};
const MAILTO_SUBJECT = { en: 'New project', ar: 'مشروع جديد', 'ar-EG': 'مشروع جديد' };
function mailtoHref(lang) {
  const l = MAILTO_FIELDS[lang] ? lang : 'en';
  const body = MAILTO_FIELDS[l].map((f) => f + ':\r\n').join('');
  return SITE.email
    + '?subject=' + encodeURIComponent(MAILTO_SUBJECT[l])
    + '&body=' + encodeURIComponent(body);
}

/* cache-busting stamp for css/js, so the CDN edge never serves an old build */
const VER = (() => {
  try {
    const h = (f) => {
      const b = fs.readFileSync(path.join(ROOT, 'src', f));
      let x = 0x811c9dc5;
      for (let i = 0; i < b.length; i++) { x ^= b[i]; x = Math.imul(x, 0x01000193) >>> 0; }
      return x.toString(16).padStart(8, '0').slice(0, 6);
    };
    return h('style.css') + h('app.js') + h('work.js') + h('money.json');
  } catch { return String(Date.now()).slice(-8); }
})();

/* ------------------------------------------------------------------ */
/* Mark: drawn X. Horizontal arm thickness 21/100 of cap, stance 1.12, */
/* terminals cut flat at the cap line and the baseline.                */
/* ------------------------------------------------------------------ */
const SMALL_WEDGES = [
  'M1.200,9.854 L1.200,9.854 Q0.500,9.140 1.500,9.140 L40.000,9.140 Q44.500,9.140 47.650,12.354 L82.600,48.016 Q83.300,48.730 82.300,48.730 L43.800,48.730 Q39.300,48.730 36.150,45.516 Z',
  'M38.600,61.114 L38.600,61.114 Q39.300,60.400 40.300,60.400 L78.800,60.400 Q83.300,60.400 80.151,63.614 L45.200,99.286 Q44.500,100.000 43.500,100.000 L5.000,100.000 Q0.500,100.000 3.649,96.786 Z',
];
const SMALL_CHEVRON = 'M104.535,4.413 L104.535,4.413 Q108.600,0.000 114.600,0.000 L149.000,0.000 Q154.000,0.000 150.706,3.761 L108.636,51.791 Q106.000,54.800 108.613,57.828 L141.080,95.457 Q145.000,100.000 139.000,100.000 L126.500,100.000 Q122.500,100.000 120.294,96.663 L79.855,35.502 Q78.200,33.000 80.233,30.794 Z';

const MARK_WEDGES = [
  'M1.200,9.854 L1.200,9.854 Q0.500,9.140 1.500,9.140 L40.000,9.140 Q44.500,9.140 47.650,12.354 L82.600,48.016 Q83.300,48.730 82.300,48.730 L43.800,48.730 Q39.300,48.730 36.150,45.516 Z',
  'M38.600,61.114 L38.600,61.114 Q39.300,60.400 40.300,60.400 L78.800,60.400 Q83.300,60.400 80.151,63.614 L45.200,99.286 Q44.500,100.000 43.500,100.000 L5.000,100.000 Q0.500,100.000 3.649,96.786 Z',
];
const MARK_CHEVRON = 'M104.535,4.413 L104.535,4.413 Q108.600,0.000 114.600,0.000 L149.000,0.000 Q154.000,0.000 150.706,3.761 L108.636,51.791 Q106.000,54.800 108.613,57.828 L141.080,95.457 Q145.000,100.000 139.000,100.000 L136.500,100.000 Q132.500,100.000 129.981,96.892 L80.089,35.331 Q78.200,33.000 80.233,30.794 Z';

function xSvg(cls = '', extra = '', wedge = 'currentColor', small = false) {
  const wedges = small ? SMALL_WEDGES : MARK_WEDGES;
  const chevron = small ? SMALL_CHEVRON : MARK_CHEVRON;
  return `<svg class="xmark ${cls}" viewBox="0 0 154.3 100" aria-hidden="true" focusable="false"${extra}>` +
    wedges.map((d) => `<path d="${d}" fill="${wedge}"/>`).join('') +
    `<path d="${chevron}" fill="var(--red)"/></svg>`;
}

const BRAND_SVG = `<svg class="brand-x" viewBox="0 0 154.3 100" aria-hidden="true" focusable="false">` +
  SMALL_WEDGES.map((d) => `<path d="${d}" fill="currentColor"/>`).join('') +
  `<path d="${SMALL_CHEVRON}" fill="var(--red)"/></svg>`;

/* The brand name as the logo draws it: "Ctrl" plus the mark, inline in the
   running text. Only text nodes after </head> are touched, never attributes,
   scripts or styles: meta, alt, og and the manifest keep the plain spelling. */
function brandize(html) {
  const i = html.indexOf('</head>');
  if (i < 0) return html;
  const head = html.slice(0, i + 7), body = html.slice(i + 7);
  let skip = 0;
  return head + body.split(/(<[^>]*>)/).map((seg) => {
    if (!seg) return seg;
    if (seg[0] === '<') {
      if (/^<(script|style|pre|code)\b/i.test(seg)) skip++;
      else if (/^<\/(script|style|pre|code)>/i.test(seg)) skip = Math.max(0, skip - 1);
      return seg;
    }
    if (skip) return seg;
    return seg.replace(/Ctrl-X|CTRL-X/g, `<span class="brand" dir="ltr">Ctrl${BRAND_SVG}</span>`);
  }).join('');
}

function wordmark(lang) {
  return `<a class="wm" href="${lang === 'en' ? '/' : lang === 'ar-EG' ? '/ar-eg/' : '/ar/'}" aria-label="Ctrl-X">
        <span class="wm-txt">Ctrl</span>${xSvg('wm-x', '', 'currentColor', true)}
      </a>`;
}

/* ------------------------------------------------------------------ */
/* Copy                                                               */
/* ------------------------------------------------------------------ */
const C = {
  en: {
    lang: 'en',
    dir: 'ltr',
    other: 'ar',
    otherHref: '/ar/',
    title: 'Ctrl-X — websites, systems and apps for businesses in Egypt',
    desc: 'Ctrl-X is a software studio in Egypt. We build the website your customers land on, the system your team runs on, and the app in their pocket. Arabic and English, fixed price agreed before we start.',
    nav: [
      ['/#services', 'Services'],
      ['/#process', 'Process'],
      ['/#faq', 'Questions'],
      ['/contact/', 'Contact'],
    ],
    navCta: 'Start a project',
    langLabel: 'ع',
    langAria: 'النسخة العربية',
    hero: {
      eyebrow: 'Software studio · Egypt · Arabic + English',
      h1: ['Need software?', 'Hit'],
      lede: 'Ctrl-X builds the website your customers land on, the system your team runs on, and the app in their pocket. Arabic and English, a fixed price agreed before we start, and the same person answering after launch.',
      cta1: 'Start a project',
      cta2: 'See the work',
      intro: [
        'Ctrl-X builds the website your customers land on, the system your team runs on, and the app in their pocket.',
        'Arabic and English, right to left from the start, not flipped at the end.',
        'A fixed price agreed before we start, and the same person answering after launch.',
      ],
      talk: "Let's talk!",
      trust: ['Fixed price before we start', 'You own the domain and the code', 'You talk to the person who builds it, not a salesperson'],
    },
    ticker: ['Websites', 'Internal systems', 'Mobile apps', 'Arabic + English'],
    who: {
      label: '01 / Who it is for',
      title: 'For businesses that still run on paper, phone calls and one spreadsheet.',
      body: 'Clinics, restaurants, gyms, workshops, shops, schools, real-estate offices, salons. Wherever the work is booked, sold or tracked by hand, software pays for itself quickly.',
      chips: ['Clinics', 'Restaurants', 'Gyms', 'Workshops and factories', 'Shops', 'Schools', 'Real estate', 'Salons'],
    },
    services: {
      label: '02 / What we build',
      title: 'Why build with CTRL-X?',
      intro: [
        'Not just another website. Not another off-the-shelf solution.',
        'We engineer digital products around your business — from the interface your customers use to the systems, infrastructure and technology powering everything behind it.',
      ],
      items: [
        {
          n: '01',
          title: 'Websites',
          desc: 'A site that answers what a customer asks before they call: what you do, where you are, what it costs, how to book.',
          bullets: [
            'Company sites that open in under two seconds on a phone on 3G',
            'Booking, ordering and online payment',
            'Arabic and English, right to left done properly, not flipped at the end',
            'SEO & GEO: set up so you show up when someone searches your name and your city, in search engines and in AI overviews',
          ],
        },
        {
          n: '02',
          title: 'Internal systems',
          desc: 'One screen instead of the spreadsheet, the notebook and the WhatsApp group.',
          bullets: [
            'Bookings, orders, stock, shifts, invoices and customer records in one place',
            'A dashboard the manager can run from his phone, not only from the office PC',
            'Roles and permissions, so each person sees only his part',
            'Reports you can export and hand to an accountant',
          ],
        },
        {
          n: '03',
          title: 'Mobile apps',
          desc: 'iOS and Android on the same system, so the office and the street see the same numbers.',
          bullets: [
            'Customer apps with login, notifications and payment inside the app',
            'Staff apps for drivers, technicians and teams in the field',
            'Store submission handled: Apple, Google and the paperwork between them',
            'One codebase where it makes sense, native where it matters',
          ],
        },
      ],
    },
    statement: 'Ctrl-X builds the website your customers land on, the system your team runs on, and the app in their pocket.',
    contactPage: {
      title: 'Tell us what you need.',
      lede: 'A line is enough. The person who would build the work reads this, not a salesperson.',
      chips: ['A website', 'An internal system', 'A mobile app', 'Something else'],
      chipsLabel: 'What is it about?',
      fields: { name: 'Your name', phone: 'Phone or WhatsApp', email: 'Email', business: 'Business name', message: 'What the business does, and what you need' },
      submit: 'Send it',
      sending: 'Sending…',
      sent: 'Got it. Your message is in, and it reaches the person who would build it.',
      failed: 'That did not go through.',
      fallback: 'Write to hello@ctrl-x.tech and it will arrive.',
      asideTitle: 'What happens next',
      aside: [
        'It lands in one inbox, read by the person who would do the work.',
        'A 30-minute call to understand the business, not to pitch.',
        'A written scope and one price before anything starts.',
      ],
      directLabel: 'Or write to us directly',
    },
    work: {
      label: '03 / Work',
      tag: 'Padel and pitch booking · Egypt · Arabic first',
      rows: [
        ['The booking site', 'A player opens a venue page, sees the open slots, the price and the rules, and books in three taps on a phone. Arabic from the first screen.'],
        ['The manager dashboard', 'Courts, prices, bookings and closures in one place, so the desk stops running the day on WhatsApp messages and a paper book.'],
        ['Arabic and English', 'Both written as first languages, right to left from the start, not a translation bolted on at the end.'],
      ],
      heading: 'Work.',
      kicker: 'In production',
      title: 'ta2sema: booking football and padel pitches, end to end.',
      body: 'Three products on one API: a player app for iOS and Android, a dashboard for venue managers, and an admin control room. Each venue gets its own website on its own subdomain, generated from the same data the app reads. Card and wallet payments, Arabic and English, in-app notifications, and photo screening on upload.',
      facts: [
        ['3', 'products on one API'],
        ['AR/EN', 'across the product'],
        ['Live', 'running in production'],
        ['2026', 'designed and built'],
      ],
      link: 'ta2sema.com',
      linkHref: 'https://ta2sema.com',
      case2: {
        n: '02',
        name: 'Greek Films',
        tag: 'Weddings and proms · film site',
        still: '/assets/media/work/greek-films.webp',
        facts: [
          ['The reel', 'New work joins it as each film is finished.', 'line'],
          ['CMS', 'the studio edits it'],
        ],
        rows: [
          ['The reel', 'Films open full-bleed behind the index. A guest lands on a moving frame, then picks a wedding by name and year.'],
          ['The stills', 'A wall of stills for the frames a film leaves out, so a venue can be judged before anyone sits through a clip.'],
          ["The owner's side", 'A small admin behind it. The studio edits the film list and the stills itself, without touching code.'],
        ],
        link: 'ctrl-x.tech/films',
        href: '/films/',
      },
      note: 'Built in house. Our own product, so the code is ours to show.',
      challengeTitle: 'The challenge',
      challenge: 'One product had to serve three audiences at once: the player booking a pitch, the venue manager running the schedule, and the operator watching the whole network.',
      implTitle: 'What we built',
      impl: 'One API behind all three. Each venue gets its own site generated from the same data the app reads, with card and wallet payments, Arabic and English, in-app notifications, and photo screening on upload.',
    },
    homeWork: {
      title: 'Work.',
      line: 'The work has its own page: the booking platform behind ta2sema, and a wedding-film studio site.',
      cta: 'See the work',
    },
    workPage: {
      label: '02 / Work',
      title: 'The work, live.',
      lede: 'Each one is a real site you can open. The card says what it is and what went into it; the link takes you there.',
      back: 'Back to the start',
      selected: {
        title: 'Selected work.',
        items: [
          ['ta2sema', 'Sports pitch booking platform. The iOS and Android app, and the dashboard a venue manager runs the day from.', [
            ['/assets/media/work/ta2sema-play.webp', "The ta2sema app's play screen"],
            ['/assets/media/work/ta2sema-profile.webp', "The ta2sema app's profile screen"],
          ], '/work/ta2sema/'],
          ['Ulmira', 'AI employees a business hires instead of staff.', []],
          ['RivalHistory', 'Competitor monitoring SaaS.', []],
          ['Ordis', 'Factory scheduling tool.', []],
        ],
      },
    },
    process: {
      label: '04 / How it goes',
      title: 'Four steps, no surprises.',
      intro: 'Every project runs the same way. You always know what is happening this week and what it costs.',
      steps: [
        ['A 30-minute call', 'You tell us what the business does and where it hurts. We tell you what software can fix and what it cannot. Free, and we say no when the answer is no.'],
        ['A written scope and a fixed price', 'What gets built, what it costs, when it is done. Agreed before anyone starts. No hourly surprises at the end.'],
        ['Built in weekly steps', 'A link every week to click through what is finished. Anything wrong is fixed that week, not discovered at the end.'],
        ['Launch, then stay', 'We put it on your domain, keep it running, back it up nightly, and answer when something breaks.'],
      ],
    },
    faq: {
      label: '05 / Questions',
      title: 'The questions that come before every project.',
      items: [
        ['What does a website cost?', 'It depends on what it has to do, and we will not invent a number to win the call. You get one figure in writing before anything starts, and it does not move unless you ask for something new.'],
        ['How long does it take?', 'A company site is weeks, not months. A system or an app takes longer, because there are more people and more cases to get right. The date comes with the price.'],
        ['Do I own it?', 'Yes. The domain, the code and the accounts are in your name from day one. If you ever want to move to another team, nothing is held hostage.'],
        ['Who actually does the work?', 'One team, from the first call to the last fix. You are not handed to someone junior after the sale, and there is no account manager between you and the person writing the code.'],
        ['What happens after launch?', 'Fixes straight after launch are included. After that you choose: a monthly amount for keeping it running and backed up, or pay for what you need when you need it.'],
        ['I already have a website. Can you work with it?', 'Sometimes. If it is slow or broken underneath, rebuilding is usually cheaper than patching. We will tell you which one it is before you pay anything.'],
      ],
    },
    contact: {
      label: '06 / Contact',
      title: 'Tell us what the business does.',
      lede: 'One line is enough to start. The person who would build it is the one who answers.',
      fields: {
        name: 'Your name',
        business: 'Business name',
        phone: 'Phone or WhatsApp',
        need: 'What you need',
        message: 'A line about the business',
      },
      options: ['A website', 'An internal system', 'A mobile app', 'Not sure yet'],
      submit: 'Send it',
      sending: 'Sending…',
      sent: 'Got it. The person who would build it will answer you.',
      failed: 'That did not go through. Write to hello@ctrl-x.tech instead.',
      direct: 'Or write to us directly:',
      next: [
        ['01', 'You send a line'],
        ['02', 'The person who would build it answers you'],
        ['03', 'A 30-minute call'],
        ['04', 'A written scope and a price'],
      ],
    },
    footer: {
      tagline: 'Software studio, Egypt. Arabic and English.',
      rights: 'All rights reserved.',
    },
    notfound: {
      title: 'This page was cut.',
      body: 'Nothing here. The work is on the home page.',
      cta: 'Back to the start',
    },
  },

  ar: {
    lang: 'ar',
    dir: 'rtl',
    other: 'en',
    otherHref: '/',
    title: 'Ctrl-X — مواقع وأنظمة وتطبيقات للشركات في مصر',
    desc: 'Ctrl-X تطوّر مواقع إلكترونية وأنظمة وتطبيقات للشركات في مصر. نساعدك على الوصول إلى عملائك، وتنظيم عمليات فريقك، وتقديم خدماتك رقميًا. بالعربية والإنجليزية، وبتكلفة ثابتة نتفق عليها قبل بدء التنفيذ.',
    nav: [
      ['/ar/#services', 'الخدمات'],
      ['/ar/#process', 'الخطوات'],
      ['/ar/#faq', 'أسئلة'],
      ['/ar/contact/', 'تواصل'],
    ],
    navCta: 'ابدأ مشروعك',
    langLabel: 'EN',
    langAria: 'English version',
    hero: {
      eyebrow: 'حلول برمجية للأعمال · مصر · العربية والإنجليزية',
      h1: ['تحتاج إلى حل برمجي؟', 'اضغط'],
      lede: 'تطوّر CTRL-X الموقع الذي يعرّف عملاءك بخدماتك، والنظام الذي ينظّم عمليات فريقك، والتطبيق الذي يسهّل على عملائك استخدام خدماتك. نقدّم تجربة متكاملة بالعربية والإنجليزية، ونتفق على تكلفة واضحة قبل بدء التنفيذ، مع تواصل مباشر مع المسؤول عن المشروع حتى بعد الإطلاق.',
      cta1: 'ابدأ مشروعك',
      cta2: 'استعرض أعمالنا',
      intro: [
        'تطوّر CTRL-X الموقع الذي يعرّف عملاءك بخدماتك، والنظام الذي ينظّم عمليات فريقك، والتطبيق الذي يسهّل على عملائك استخدام خدماتك.',
        'تجربة عربية وإنجليزية متكاملة، مع دعم اتجاه الكتابة من اليمين إلى اليسار منذ البداية.',
        'بتكلفة ثابتة نتفق عليها قبل بدء التنفيذ، وتواصل مباشر مع المسؤول عن المشروع بعد الإطلاق.',
      ],
      talk: 'لنتحدث!',
      trust: ['تكلفة متفق عليها قبل بدء التنفيذ', 'النطاق والشفرة البرمجية ملكك', 'تواصل مباشر مع المسؤول عن التنفيذ'],
    },
    ticker: ['مواقع إلكترونية', 'أنظمة داخلية', 'تطبيقات للهواتف', 'العربية والإنجليزية'],
    who: {
      label: '01 / لمن صُممت خدماتنا',
      title: 'للشركات التي لا تزال تدير أعمالها بالورق والمكالمات وجداول البيانات.',
      body: 'نخدم قطاعات متنوعة، منها العيادات والمطاعم والصالات الرياضية والورش والمصانع والمتاجر والمدارس والمكاتب العقارية والصالونات. ويمكن تنظيم عمليات الحجز والبيع والمتابعة التي تُدار يدويًا باستخدام برامج توفّر الوقت وتحدّ من الأخطاء.',
      chips: ['عيادات', 'مطاعم', 'صالات رياضية', 'ورش ومصانع', 'متاجر', 'مدارس', 'مكاتب عقارية', 'صالونات'],
    },
    services: {
      label: '02 / ما الذي نطوّره',
      title: 'لماذا تختار Ctrl-X؟',
      intro: [
        'لا ننشئ موقع آخر أو نقدم حل جاهز لا يراعي طبيعة عملك.',
        'نطوّر منتجات رقمية تُبنى حول احتياجات نشاطك؛ بدءًا من الواجهة التي يستخدمها عملاؤك، وصولًا إلى الأنظمة والبنية التقنية التي تدير أعمالك من خلف الكواليس.',
      ],
      items: [
        {
          n: '01',
          title: 'مواقع',
          desc: 'موقع يجيب عن أسئلة عملائك قبل التواصل معك: ما خدماتك؟ أين تقع؟ ما الأسعار؟ وكيف يمكن الحجز؟',
          bullets: [
            'مواقع للشركات تُحمّل خلال أقل من ثانيتين حتى على اتصال 3G',
            'إتاحة الحجز والطلب والدفع إلكترونيًا',
            'تجربة عربية وإنجليزية متكاملة، مع دعم اتجاه الكتابة من اليمين إلى اليسار منذ البداية',
            'SEO وGEO: تهيئة تساعدك على الظهور عندما يبحث أحد عن اسمك واسم مدينتك، في محركات البحث وفي ملخصات الذكاء الاصطناعي',
          ],
        },
        {
          n: '02',
          title: 'أنظمة داخلية',
          desc: 'نظام موحّد يجمع ما تديره حاليًا عبر جداول البيانات والدفاتر ومجموعات واتساب.',
          bullets: [
            'إدارة الحجوزات والطلبات والمخزون والورديات والفواتير وبيانات العملاء من مكان واحد',
            'لوحة تحكم يستطيع المدير استخدامها من هاتفه، وليس من حاسوب المكتب فقط',
            'صلاحيات مخصّصة تتيح لكل مستخدم الوصول إلى المعلومات والمهام المرتبطة بدوره فقط',
            'تقارير قابلة للتصدير والمشاركة مع المحاسب',
          ],
        },
        {
          n: '03',
          title: 'تطبيقات للهواتف الذكية',
          desc: 'تطبيقات iOS وAndroid متصلة بنظام واحد، بحيث تتزامن بيانات المكتب والفرق الميدانية.',
          bullets: [
            'تطبيقات للعملاء تشمل تسجيل الدخول والإشعارات والدفع داخل التطبيق',
            'تطبيقات للمندوبين والفنيين والفرق الميدانية',
            'إدارة نشر التطبيقات على متجري Apple App Store وGoogle Play واستكمال متطلباتهما',
            'قاعدة برمجية مشتركة عندما يكون ذلك مناسبًا، وتطوير أصلي عندما تفرض الحاجة التقنية ذلك',
          ],
        },
      ],
    },
    statement: 'تطوّر CTRL-X الموقع الذي يعرّف عملاءك بخدماتك، والنظام الذي ينظّم عمليات فريقك، والتطبيق الذي يسهّل على عملائك استخدام خدماتك.',
    contactPage: {
      title: 'أخبرنا بما تحتاج إليه.',
      lede: 'تكفي رسالة قصيرة للبدء. سيقرأ رسالتك الشخص الذي سيتولى تنفيذ المشروع، وليس موظف مبيعات.',
      chips: ['موقع إلكتروني', 'نظام داخلي', 'تطبيق للهواتف', 'خدمة أخرى'],
      chipsLabel: 'ما نوع المشروع؟',
      fields: { name: 'الاسم', phone: 'رقم الهاتف أو واتساب', email: 'البريد الإلكتروني', business: 'اسم النشاط التجاري', message: 'ما طبيعة نشاطك وما الذي تحتاج إلى تطويره؟' },
      submit: 'إرسال',
      sending: 'جارٍ الإرسال…',
      sent: 'وصلتنا رسالتك. سيطّلع عليها الشخص المسؤول عن تنفيذ المشروع ويتواصل معك.',
      failed: 'تعذّر إرسال الرسالة.',
      fallback: 'يمكنك مراسلتنا مباشرةً على hello@ctrl-x.tech.',
      asideTitle: 'ماذا يحدث بعد ذلك؟',
      aside: [
        'تصل رسالتك إلى بريدنا، ويقرأها الشخص المسؤول عن تنفيذ المشروع.',
        'مكالمة لمدة 30 دقيقة لفهم طبيعة نشاطك واحتياجاتك، دون عرض مبيعات.',
        'نرسل إليك نطاق عمل مكتوبًا وتكلفة واضحة قبل بدء التنفيذ.',
      ],
      directLabel: 'أو راسلنا مباشرةً',
    },
    work: {
      label: '03 / أعمالنا',
      tag: 'منصة لحجز ملاعب البادل وكرة القدم · مصر · دعم كامل للعربية',
      rows: [
        ['موقع الحجز', 'يفتح اللاعب صفحة الملعب للاطلاع على المواعيد المتاحة والأسعار والشروط، ثم يُكمل الحجز بخطوات بسيطة عبر الهاتف. وتبدأ التجربة باللغة العربية منذ الشاشة الأولى.'],
        ['لوحة إدارة الملعب', 'تجمع الملاعب والأسعار والحجوزات وأوقات الإغلاق في مكان واحد، لتسهيل إدارة اليوم دون الاعتماد على رسائل واتساب والدفاتر الورقية.'],
        ['العربية والإنجليزية', 'صُممت كل نسخة لتكون تجربة متكاملة بلغتها، مع دعم اتجاه الكتابة من اليمين إلى اليسار منذ البداية، لا بوصفه إضافة لاحقة.'],
      ],
      heading: 'أعمالنا.',
      kicker: 'قيد التشغيل',
      title: 'تقسيمة: نظام متكامل لحجز ملاعب كرة القدم والبادل.',
      body: 'ثلاث واجهات تعمل عبر API واحد: تطبيق للاعبين على iOS وAndroid، ولوحة تحكم لمديري الملاعب، ولوحة إدارة مركزية. يحصل كل ملعب على موقع مستقل بعنوان فرعي خاص به، ويُنشأ من البيانات نفسها التي يستخدمها التطبيق. يدعم النظام الدفع بالبطاقات والمحافظ الإلكترونية، واللغتين العربية والإنجليزية، والإشعارات داخل التطبيق، وفحص الصور عند رفعها.',
      facts: [
        ['3', 'واجهات تعمل عبر API واحد'],
        ['AR/EN', 'في جميع أجزاء المنتج'],
        ['Live', 'متاح ويعمل فعليًا'],
        ['2026', 'تاريخ التصميم والتطوير'],
      ],
      link: 'ta2sema.com',
      linkHref: 'https://ta2sema.com',
      case2: {
        n: '02',
        name: 'Greek Films',
        tag: 'حفلات الزفاف والتخرّج · موقع للأفلام',
        still: '/assets/media/work/greek-films.webp',
        facts: [
          ['معرض الأفلام', 'يُضاف كل فيلم جديد إلى المعرض فور الانتهاء منه.', 'line'],
          ['CMS', 'يدير الاستوديو المحتوى بنفسه'],
        ],
        rows: [
          ['معرض الأفلام', 'تُعرض الأفلام بملء الشاشة خلف الفهرس. يصل الزائر إلى مشهد متحرك، ثم يختار حفل الزفاف بحسب الاسم والسنة.'],
          ['الصور الثابتة', 'معرض للقطات التي لا تظهر في الفيلم، يتيح للزائر تكوين فكرة عن المكان والتفاصيل قبل مشاهدة الفيديو.'],
          ['لوحة إدارة الاستوديو', 'واجهة إدارة بسيطة تتيح لفريق الاستوديو تحديث قائمة الأفلام والصور بنفسه، دون الحاجة إلى تعديل الشفرة البرمجية.'],
        ],
        link: 'ctrl-x.tech/films',
        href: '/films/',
      },
      note: 'مشروع نفّذناه داخليًا، ولذلك يمكننا عرض الشفرة البرمجية الخاصة به.',
      challengeTitle: 'التحدي',
      challenge: 'كان على منتج واحد أن يخدم ثلاث فئات في الوقت نفسه: اللاعب الذي يحجز الملعب، ومدير الملعب المسؤول عن الجدول، والإدارة التي تتابع شبكة الملاعب بالكامل.',
      implTitle: 'ما الذي طوّرناه؟',
      impl: 'واجهة API واحدة تربط المكوّنات الثلاثة. يُنشأ موقع مستقل لكل ملعب من البيانات نفسها التي يستخدمها التطبيق، مع دعم الدفع بالبطاقات والمحافظ الإلكترونية، والعربية والإنجليزية، والإشعارات داخل التطبيق، وفحص الصور عند رفعها.',
    },
    homeWork: {
      title: 'أعمالنا.',
      line: 'تعرّف إلى مشاريعنا: منصة الحجز تقسيمة، وموقع متخصص في أفلام حفلات الزفاف.',
      cta: 'استعرض أعمالنا',
    },
    workPage: {
      label: '02 / أعمالنا',
      title: 'مشاريع حقيقية قيد التشغيل.',
      lede: 'كل مشروع هنا تجربة فعلية يمكنك زيارتها. يوضّح وصف المشروع فكرته وما تم تطويره، وينقلك الرابط إلى الموقع مباشرةً.',
      back: 'العودة إلى الصفحة الرئيسية',
      selected: {
        title: 'نماذج من أعمالنا.',
        items: [
          ['ta2sema', 'منصة لحجز الملاعب، تشمل تطبيقًا على iOS وAndroid ولوحة تحكم تساعد مدير الملعب على إدارة الحجوزات اليومية.', [
            ['/assets/media/work/ta2sema-play.webp', 'شاشة اللعب في تطبيق تقسيمة'],
            ['/assets/media/work/ta2sema-profile.webp', 'شاشة الحساب في تطبيق تقسيمة'],
          ], '/ar/work/ta2sema/'],
          ['Ulmira', 'مساعدون رقميون يعملون بالذكاء الاصطناعي، لمساعدة الشركات على تنفيذ مهام محددة.', []],
          ['RivalHistory', 'منصة برمجية لمتابعة المنافسين وتحليل نشاطهم.', []],
          ['Ordis', 'نظام لتخطيط جداول التشغيل والإنتاج في المصانع.', []],
        ],
      },
    },
    process: {
      label: '04 / آلية العمل',
      title: 'أربع خطوات واضحة، بلا مفاجآت.',
      intro: 'نتبع منهجية واضحة في كل مشروع، لتعرف ما الذي يجري تنفيذه حاليًا، وما الخطوة التالية، وكم تبلغ التكلفة.',
      steps: [
        ['مكالمة لمدة 30 دقيقة', 'نتعرّف إلى نشاطك والتحديات التي تواجهك، ونوضح لك ما يمكن للبرمجيات معالجته وما لا يمكنها معالجته. هذه المكالمة مجانية، ونخبرك بصراحة إذا لم يكن الحل البرمجي مناسبًا.'],
        ['نطاق عمل وتكلفة محددان', 'نوضّح ما سيتم تنفيذه، وموعد التسليم، والتكلفة الإجمالية. نتفق على جميع التفاصيل قبل بدء العمل، دون تكاليف مفاجئة.'],
        ['تنفيذ ومراجعة أسبوعية', 'نشاركك رابطًا لمراجعة ما تم إنجازه كل أسبوع، ونعالج الملاحظات أولًا بأول بدلًا من تأجيلها إلى نهاية المشروع.'],
        ['الإطلاق والدعم المستمر', 'ننشر المشروع على نطاقك، ونتولى تشغيله والنسخ الاحتياطي الدوري له، ونقدّم الدعم عند حدوث أي مشكلة.'],
      ],
    },
    faq: {
      label: '05 / الأسئلة الشائعة',
      title: 'إجابات عن أسئلتك قبل بدء المشروع.',
      items: [
        ['ما تكلفة إنشاء الموقع؟', 'تعتمد التكلفة على الوظائف المطلوبة وطبيعة المشروع. نرسل إليك عرضًا مكتوبًا بتكلفة محددة قبل بدء التنفيذ، ولا تتغير التكلفة إلا إذا طلبت إضافة نطاق عمل جديد.'],
        ['كم يستغرق تنفيذ المشروع؟', 'يستغرق تطوير موقع تعريفي للشركة عادةً بضعة أسابيع، بينما تحتاج الأنظمة والتطبيقات إلى وقت أطول بحسب حجمها وتعقيدها. نحدّد موعد التسليم ضمن العرض المقدم لك.'],
        ['من يملك الموقع والشفرة البرمجية؟', 'تظل ملكية النطاق والشفرة البرمجية والحسابات لك منذ اليوم الأول. ويمكنك نقل المشروع إلى فريق آخر في أي وقت دون قيود.'],
        ['من سينفّذ المشروع؟', 'يتولى فريق واحد المشروع من الاجتماع الأول حتى آخر تعديل. وستتواصل مباشرةً مع الأشخاص المسؤولين عن التنفيذ، دون وسيط بينك وبين فريق التطوير.'],
        ['ماذا يحدث بعد الإطلاق؟', 'تشمل تكلفة المشروع إصلاحات ما بعد الإطلاق المتفق عليها. بعد ذلك يمكنك اختيار باقة شهرية للتشغيل والمتابعة، أو طلب خدمات الدعم والصيانة عند الحاجة.'],
        ['هل يمكنكم تطوير موقعي الحالي؟', 'نعم، بعد مراجعة حالته التقنية. أحيانًا يكون إصلاح الموقع الحالي هو الخيار الأنسب، وأحيانًا تكون إعادة بنائه أكثر كفاءة وأقل تكلفة على المدى الطويل. نوضح لك الخيار الأفضل قبل بدء العمل.'],
      ],
    },
    contact: {
      label: '06 / تواصل معنا',
      title: 'أخبرنا بطبيعة نشاطك.',
      lede: 'تكفي رسالة قصيرة للبدء. سيتواصل معك الشخص المسؤول عن تنفيذ المشروع مباشرةً.',
      fields: {
        name: 'الاسم',
        business: 'اسم النشاط التجاري',
        phone: 'رقم الهاتف أو واتساب',
        need: 'ما الخدمة التي تحتاج إليها؟',
        message: 'نبذة مختصرة عن نشاطك',
      },
      options: ['موقع إلكتروني', 'نظام داخلي', 'تطبيق للهواتف', 'لم أحدد بعد'],
      submit: 'إرسال',
      sending: 'جارٍ الإرسال…',
      sent: 'وصلتنا رسالتك. سيتواصل معك الشخص المسؤول عن تنفيذ المشروع.',
      failed: 'تعذّر إرسال الرسالة. يمكنك مراسلتنا على hello@ctrl-x.tech.',
      direct: 'أو راسلنا مباشرةً:',
      next: [
        ['01', 'ترسل نبذة عن احتياجك'],
        ['02', 'يرد عليك الشخص المسؤول عن التنفيذ'],
        ['03', 'مكالمة لمدة 30 دقيقة'],
        ['04', 'نطاق عمل مكتوب وتكلفة واضحة'],
      ],
    },
    footer: {
      tagline: 'حلول برمجية للأعمال في مصر، بالعربية والإنجليزية.',
      rights: 'كل الحقوق محفوظة.',
    },
    notfound: {
      title: 'هذه الصفحة غير متاحة.',
      body: 'لا يوجد محتوى في هذه الصفحة. يمكنك استكشاف أعمالنا من الصفحة الرئيسية.',
      cta: 'العودة إلى الصفحة الرئيسية',
    },
  },
  'ar-EG': {
    lang: 'ar-EG',
    dir: 'rtl',
    other: 'en',
    otherHref: '/',
    title: 'Ctrl-X — مواقع وسيستمات وتطبيقات للشركات في مصر',
    desc: 'في Ctrl-X بنعمل مواقع وسيستمات وتطبيقات موبايل تناسب شغلك. بنشتغل بالعربي والإنجليزي، وبنتفق معاك على السعر وميعاد التسليم قبل ما نبدأ.',
    nav: [
      ['/ar-eg/#services', 'خدماتنا'],
      ['/ar-eg/#process', 'بنشتغل إزاي؟'],
      ['/ar-eg/#faq', 'أسئلة متكررة'],
      ['/ar-eg/contact/', 'كلّمنا'],
    ],
    navCta: 'ابدأ مشروعك',
    langLabel: 'EN',
    langAria: 'English version',
    hero: {
      eyebrow: 'برمجة للشركات في مصر · عربي وإنجليزي',
      h1: ['محتاج سوفت وير؟', 'اضغط'],
      lede: 'في Ctrl-X بنعملك موقع يعرّف الناس بشغلك، وسيستم ينظّم شغل فريقك، وتطبيق يخلّي خدماتك في إيد عملائك. بنشتغل بالعربي والإنجليزي، وبنتفق على السعر من الأول. وبعد التسليم بتفضل على تواصل مع نفس الفريق.',
      cta1: 'ابدأ مشروعك',
      cta2: 'شوف شغلنا',
      intro: [
        'في Ctrl-X بنعملك موقع يعرّف الناس بشغلك، وسيستم ينظّم شغل فريقك، وتطبيق يخلّي خدماتك في إيد عملائك.',
        'بنصمّم كل شاشة بالعربي والإنجليزي من الأول، عشان كل حاجة تبقى في مكانها في اللغتين.',
        'بنتفق على السعر قبل ما نبدأ، وبعد التسليم بتفضل على تواصل مع نفس الفريق.',
      ],
      talk: 'نتكلم؟',
      trust: ['بنتفق على السعر من الأول', 'الدومين والكود ملكك', 'بتكلّم اللي شغّال على مشروعك مباشرة'],
    },
    ticker: ['مواقع', 'سيستمات للشركات', 'تطبيقات موبايل', 'عربي وإنجليزي'],
    who: {
      label: '01 / بنشتغل مع مين؟',
      title: 'لسه بتتابع شغلك بين الدفتر والواتساب والإكسل؟',
      body: 'سواء عندك عيادة أو مطعم أو مصنع، نقدر نجمعلك الحجوزات والطلبات والحسابات في مكان واحد. كده فريقك يعرف إيه اللي اتعمل وإيه اللي لسه فاضل من غير ما يدوّر في كل شات.',
      chips: ['عيادات', 'مطاعم', 'جيمات', 'ورش ومصانع', 'محلات', 'مدارس', 'مكاتب عقارات', 'صالونات'],
    },
    services: {
      label: '02 / خدماتنا',
      title: 'ليه تشتغل مع Ctrl-X؟',
      intro: [
        'مش مجرد موقع تاني. ولا حل جاهز مش مخصوص لشغلك.',
        'بنصمّم ونبرمج كل حاجة على مقاس شغلك، من أول الواجهة اللي عملاؤك بيتعاملوا معاها، لحد السيستمات والبنية التحتية اللي',
        'بتشغّل كل ده ورا الكواليس.'
      ],
      items: [
        {
          n: '01',
          title: 'مواقع',
          desc: 'بتقدّم إيه؟ مكانك فين؟ والأسعار كام؟ عميلك يلاقي الإجابات ويحجز من الموقع من غير ما يستنى رد.',
          bullets: [
            'مواقع شركات بتفتح في أقل من ثانيتين على الموبايل حتى على شبكة 3G',
            'العميل يقدر يحجز أو يطلب ويدفع أونلاين',
            'بنصمّم الموقع من اليمين للشمال بالعربي، ومن الشمال لليمين بالإنجليزي',
            'بنجهّز موقعك عشان الناس تلاقيك في نتائج البحث وإجابات أدوات الذكاء الاصطناعي',
          ],
        },
        {
          n: '02',
          title: 'سيستمات للشركات',
          desc: 'بدل ما تراجع الدفتر وشيت الإكسل وجروب الواتساب، تابع شغل اليوم كله من شاشة واحدة.',
          bullets: [
            'حجوزات وطلبات ومخزون وورديات وفواتير وبيانات عملاء في مكان واحد',
            'لوحة تحكّم تقدر تتابع منها الشغل من موبايلك',
            'بتحدّد كل واحد في الفريق يقدر يشوف إيه ويعدّل إيه',
            'تقارير تقدر تنزّلها وتبعتها للمحاسب',
          ],
        },
        {
          n: '03',
          title: 'تطبيقات موبايل',
          desc: 'بنعمل تطبيقات للآيفون والأندرويد مرتبطة بنفس السيستم. لو المندوب سلّم طلب، فريق المكتب بيعرف في ساعتها.',
          bullets: [
            'عميلك يقدر يسجّل دخوله ويستقبل إشعارات ويدفع من التطبيق',
            'تطبيقات للمندوبين والفنيين وفرق الشغل اللي بتنزل مواقع',
            'بنتولّى إجراءات نشر التطبيق على App Store وGoogle Play',
            'حسب احتياجات التطبيق، بنكتب كود واحد للنسختين أو بنطوّر كل نسخة لوحدها',
          ],
        },
      ],
    },
    statement: 'في Ctrl-X بنعملك موقع يعرّف الناس بشغلك، وسيستم ينظّم شغل فريقك، وتطبيق يخلّي خدماتك في إيد عملائك.',
    contactPage: {
      title: 'محتاج نعملك إيه؟',
      lede: 'احكيلنا في سطرين عن شغلك وإيه اللي محتاجه. اللي هيرد عليك هو اللي هيشتغل على مشروعك.',
      chips: ['موقع', 'سيستم داخلي', 'تطبيق موبايل', 'حاجة تانية'],
      chipsLabel: 'محتاج إيه؟',
      fields: { name: 'اسمك', phone: 'رقم الموبايل أو الواتساب', email: 'إيميلك', business: 'اسم الشركة أو المشروع', message: 'بتشتغل في إيه؟ وإيه اللي تحب نعملهولك؟' },
      submit: 'ابعت رسالتك',
      sending: 'بنبعت رسالتك…',
      sent: 'رسالتك وصلتنا. اللي هيشتغل على مشروعك هيتواصل معاك.',
      failed: 'الرسالة ما اتبعتش. جرّب تاني.',
      fallback: 'أو ابعتلنا على hello@ctrl-x.tech',
      asideTitle: 'إيه اللي هيحصل بعدها؟',
      aside: [
        'اللي هيشتغل على مشروعك هيقرا رسالتك ويرد عليك.',
        'هنتكلم نص ساعة عشان نفهم شغلك ونعرف إيه اللي محتاجه.',
        'هنبعتلك عرض مكتوب فيه هننفّذ إيه، وهنسلّم إمتى، والتكلفة كام.',
      ],
      directLabel: 'أو ابعتلنا على الإيميل',
    },
    work: {
      label: '03 / شغلنا',
      tag: 'حجز ملاعب كورة وبادل في مصر · بالعربي والإنجليزي',
      rows: [
        ['موقع الحجز', 'اللاعب بيفتح صفحة الملعب من موبايله، وبيشوف المواعيد الفاضية والأسعار وشروط الحجز. بيختار الميعاد اللي يناسبه وبيحجز في كام خطوة، بالعربي من أول شاشة.'],
        ['لوحة تحكّم الملعب', 'مدير الملعب بيظبط الأسعار والمواعيد، وبيتابع الحجوزات ويقفل أي وقت مش متاح، كله من مكان واحد.'],
        ['عربي وإنجليزي', 'صمّمنا كل شاشة باللغتين من الأول، عشان اللاعب يقدر يحجز بنفس السهولة بالعربي أو بالإنجليزي.'],
      ],
      heading: 'شغلنا.',
      kicker: 'شغّال دلوقتي',
      title: 'تقسيمة لحجز ملاعب الكورة والبادل.',
      body: 'عملنا تطبيق للاعبين على الآيفون والأندرويد، ولوحة تحكّم لمدير الملعب، ولوحة تانية لإدارة المنصة. التلاتة مرتبطين بنفس الـ API. كل ملعب ليه موقع بلينك خاص بيه، والمواعيد والأسعار هي نفسها اللي بتظهر في التطبيق. اللاعب يقدر يدفع بالكارت أو بالمحفظة الإلكترونية. المنصة شغّالة بالعربي والإنجليزي، وفيها إشعارات وفحص للصور أول ما تترفع.',
      facts: [
        ['3', 'واجهات مرتبطة بنفس الـ API'],
        ['AR/EN', 'في كل شاشات المنصة'],
        ['Live', 'شغّال دلوقتي'],
        ['2026', 'سنة التصميم والبرمجة'],
      ],
      link: 'ta2sema.com',
      linkHref: 'https://ta2sema.com',
      case2: {
        n: '02',
        name: 'Greek Films',
        tag: 'موقع لعرض أفلام الأفراح وحفلات التخرّج',
        still: '/assets/media/work/greek-films.webp',
        facts: [
          ['معرض الأفلام', 'الفريق بيضيف كل فيلم جديد أول ما يخلص.', 'line'],
          ['CMS', 'الفريق بيحدّث الموقع بنفسه'],
        ],
        rows: [
          ['معرض الأفلام', 'أول ما تفتح الموقع بتلاقي قايمة الأفلام، ووراها مشهد شغّال على الشاشة كلها. تقدر تختار الفرح بالاسم والسنة.'],
          ['الصور', 'معرض لصور من يوم الفرح مش موجودة في الفيلم، عشان تشوف المكان والتفاصيل قبل ما تتفرّج.'],
          ['لوحة التحكّم', 'الفريق بيضيف الأفلام والصور ويرتّبها بنفسه من غير ما يغيّر سطر كود.'],
        ],
        link: 'ctrl-x.tech/films',
        href: '/films/',
      },
      note: 'تقسيمة مشروعنا، وعشان كده نقدر نوريك الكود بتاعه.',
      challengeTitle: 'التحدي',
      challenge: 'إزاي نخلّي اللاعب يحجز بسهولة، ومدير الملعب يظبط جدول اليوم، وفريق الإدارة يتابع كل الملاعب من مكان واحد؟',
      implTitle: 'عملنا إيه؟',
      impl: 'ربطنا التطبيق واللوحتين بنفس الـ API. لكل ملعب موقع خاص بيه بيعرض نفس المواعيد والأسعار اللي في التطبيق. ضفنا الدفع بالكارت والمحفظة الإلكترونية، والإشعارات، وفحص الصور أول ما تترفع. وكل ده شغّال بالعربي والإنجليزي.',
    },
    homeWork: {
      title: 'شغلنا.',
      line: 'شوف إزاي عملنا منصة لحجز الملاعب وموقع لعرض أفلام الأفراح.',
      cta: 'شوف شغلنا',
    },
    workPage: {
      label: '02 / شغلنا',
      title: 'مشاريع تقدر تجرّبها بنفسك.',
      lede: 'شوف كل مشروع بيعمل إيه وإحنا اشتغلنا على إيه فيه. ومن اللينك تقدر تفتحه وتجرّبه بنفسك.',
      back: 'ارجع للرئيسية',
      selected: {
        title: 'من شغلنا.',
        items: [
          ['ta2sema', 'منصة لحجز الملاعب فيها تطبيق للآيفون والأندرويد ولوحة تحكّم لمدير الملعب يتابع منها حجوزات اليوم.', [
            ['/assets/media/work/ta2sema-play.webp', 'شاشة اللعب في تطبيق تقسيمة'],
            ['/assets/media/work/ta2sema-profile.webp', 'صفحة حساب اللاعب في تطبيق تقسيمة'],
          ], '/ar-eg/work/ta2sema/'],
          ['Ulmira', 'مساعدين بالذكاء الاصطناعي بينفّذوا مهام محددة للشركات.', []],
          ['RivalHistory', 'منصة بتساعدك تتابع المنافسين وتحلّل نشاطهم.', []],
          ['Ordis', 'سيستم لتنظيم مواعيد التشغيل والإنتاج في المصانع.', []],
        ],
      },
    },
    process: {
      label: '04 / بنشتغل إزاي؟',
      title: 'من أول مكالمة لحد ما مشروعك يشتغل.',
      intro: 'من الأول هتعرف هنسلّمك إيه، وإمتى، وبكام. وكل أسبوع هتجرّب بنفسك اللي خلصناه.',
      steps: [
        ['نص ساعة نحكي فيها عن شغلك', 'أول مكالمة ببلاش. بنسمع منك إيه اللي معطّل شغلك، ولو الموضوع يتحل من غير برمجة هنقولك.'],
        ['بنتفق على التفاصيل والسعر', 'بنبعتلك عرض مكتوب فيه كل اللي هنعمله، وميعاد التسليم، والسعر النهائي. لما نتفق على التفاصيل بنبدأ الشغل.'],
        ['بتجرّب اللي خلصناه كل أسبوع', 'كل أسبوع بنبعتلك لينك تجرّب منه اللي اشتغلنا عليه. لو عندك ملاحظات، بنعدّل أول بأول.'],
        ['بنشغّل المشروع ونتابعه معاك', 'بنرفع المشروع على الدومين بتاعك، وبنتابع التشغيل حسب اتفاقنا. بناخد نسخ احتياطية بانتظام وبنتدخّل لو ظهرت مشكلة.'],
      ],
    },
    faq: {
      label: '05 / أسئلة متكررة',
      title: 'إيه اللي تحب تعرفه قبل ما نبدأ؟',
      items: [
        ['الموقع هيتكلّف كام؟', 'على حسب محتاج الموقع يعمل إيه. قبل ما نبدأ بنبعتلك عرض سعر مكتوب، والسعر بيفضل ثابت إلا لو طلبت حاجة زيادة عن اللي اتفقنا عليه.'],
        ['المشروع هياخد وقت قد إيه؟', 'الموقع اللي بيعرّف الناس بشركتك وخدماتك غالبًا بياخد كام أسبوع. السيستمات والتطبيقات بتاخد وقت أطول حسب تفاصيلها. هتلاقي ميعاد التسليم في عرض السعر.'],
        ['الموقع والكود هيبقوا ملك مين؟', 'ملكك إنت. الدومين والكود والحسابات بتوعك من أول يوم، وتقدر تنقل المشروع لأي فريق تاني في أي وقت.'],
        ['هتواصل مع مين طول المشروع؟', 'نفس الفريق اللي هتكلّمه في أول مكالمة هو اللي هيشتغل معاك لحد آخر تعديل. لو عندك سؤال أو ملاحظة، هتكلّمهم مباشرة.'],
        ['وبعد التسليم؟', 'السعر بيشمل الإصلاحات اللي اتفقنا عليها بعد التسليم. بعدها تقدر تختار باقة شهرية للتشغيل والمتابعة، أو تطلب صيانة وقت ما تحتاجها.'],
        ['عندي موقع، ينفع تطوّروه؟', 'أيوه. بنراجع الموقع الأول ونشوف إيه اللي محتاج يتظبط. ساعات كام تعديل يكفوا، وساعات بيكون أوفر نعمله من الأول. هنشرحلك السبب والتكلفة قبل ما تقرّر.'],
      ],
    },
    contact: {
      label: '06 / كلّمنا',
      title: 'احكيلنا عن شغلك.',
      lede: 'ابعتلنا فكرتك في سطرين، واللي هيشتغل على المشروع هيرد عليك بنفسه.',
      fields: {
        name: 'اسمك',
        business: 'اسم الشركة أو المشروع',
        phone: 'رقم الموبايل أو الواتساب',
        need: 'محتاج إيه؟',
        message: 'بتشتغل في إيه؟ وإيه اللي محتاجه؟',
      },
      options: ['موقع', 'سيستم داخلي', 'تطبيق موبايل', 'لسه مش محدّد'],
      submit: 'ابعت رسالتك',
      sending: 'بنبعت رسالتك…',
      sent: 'رسالتك وصلتنا. اللي هيشتغل على مشروعك هيتواصل معاك.',
      failed: 'الرسالة ما اتبعتش. جرّب تاني أو ابعتلنا على hello@ctrl-x.tech',
      direct: 'أو ابعتلنا على الإيميل',
      next: [
        ['01', 'بتبعتلنا فكرتك في سطرين'],
        ['02', 'اللي هيشتغل على المشروع بيرد عليك'],
        ['03', 'بنتكلم نص ساعة عن شغلك'],
        ['04', 'بنبعتلك التفاصيل والسعر مكتوبين'],
      ],
    },
    footer: {
      tagline: 'بنعمل مواقع وسيستمات وتطبيقات في مصر، بالعربي والإنجليزي.',
      rights: 'كل الحقوق محفوظة.',
    },
    notfound: {
      title: 'الصفحة دي مش موجودة.',
      body: 'ممكن اللينك يكون اتغيّر. ارجع للرئيسية وشوف خدماتنا أو كلّمنا.',
      cta: 'ارجع للرئيسية',
    },
  },
};

/* ------------------------------------------------------------------ */
/* Page                                                               */
/* ------------------------------------------------------------------ */
/* Phone field copy: the country-code list, and the field-level messages.
   The message a visitor sees when a number does not fit the country they picked
   stays in the field, never in the send-failure line. */
/* Budget: the bands are per country, in that country's own money, sized to what
   a client there would spend (src/money.json). One row per country:
   ["USD", 2000, 4000, 8000] reads under 2,000 / 2,000-4,000 / 4,000-8,000 /
   more than 8,000. Changing a country's bands is a one-line edit there. */
const MONEY = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'money.json'), 'utf8'));
const BUDGET_LABEL = {
  en: 'Budget (optional)',
  ar: 'الميزانية (اختياري)',
  'ar-EG': 'الميزانية (اختياري)',
};
/* {A} {B} {C} are the thresholds with the currency, {a} {b} {c} the bare numbers,
   {sym} the currency's sign. The email column is English with the ISO code, so
   the inbox reads the same whichever language the visitor used. */
const BUDGET_TXT = {
  en: ['Under {A}', '{A} - {b}', '{B} - {c}', 'More than {C}'],
  ar: ['أقل من {a} {sym}', 'من {a} إلى {b} {sym}', 'من {b} إلى {c} {sym}', 'أكثر من {c} {sym}'],
  'ar-EG': ['أقل من {a} {sym}', 'من {a} لـ {b} {sym}', 'من {b} لـ {c} {sym}', 'أكتر من {c} {sym}'],
};
const BUDGET_VAL = ['Under {code} {a}', '{code} {a} - {b}', '{code} {b} - {c}', 'More than {code} {c}'];
const BUDGET_UNSURE = { en: 'Not sure yet', ar: 'لم أحدد بعد', 'ar-EG': 'لسه مش متأكد' };

const num = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
function budgetLabels(iso, lang) {
  const row = MONEY.countries[iso];
  if (!row) return null;
  const sym = ((MONEY.symbols[row[0]] || {})[lang === 'en' ? 'en' : 'ar']) || row[0];
  const gap = /^[$€£¥₹₦₽₩₪₺₴₫฿]$/.test(sym) ? '' : ' ';
  const a = num(row[1]);
  const b = num(row[2]);
  const c = num(row[3]);
  const fill = (s) =>
    s.replace('{A}', sym + gap + a).replace('{B}', sym + gap + b).replace('{C}', sym + gap + c)
     .replace('{a}', a).replace('{b}', b).replace('{c}', c).replace('{sym}', sym);
  return (BUDGET_TXT[lang] || BUDGET_TXT.en).map(fill);
}
function budgetValues(iso) {
  const row = MONEY.countries[iso];
  if (!row) return [];
  const a = num(row[1]);
  const b = num(row[2]);
  const c = num(row[3]);
  return BUDGET_VAL.map((s) => s.replace('{code}', row[0]).replace('{a}', a).replace('{b}', b).replace('{c}', c));
}
/* Egypt is the country the phone field starts on, so the built page ships EGP. */
function budgetOptions(lang, iso = 'EG') {
  const head = `<option value="">${esc(BUDGET_LABEL[lang] || BUDGET_LABEL.en)}</option>`;
  const labels = budgetLabels(iso, lang) || [];
  const values = budgetValues(iso);
  const rows = labels.map((l, i) => `<option value="${esc(values[i])}">${esc(l)}</option>`).join('');
  return head + rows + `<option value="Not sure yet">${esc(BUDGET_UNSURE[lang] || BUDGET_UNSURE.en)}</option>`;
}
/* The whole table travels in one cached file, so the select is repainted in the
   visitor's own money the moment they pick a country, with no round trip. */
const MONEY_JS = 'window.CX_MONEY=' + JSON.stringify({
  rows: MONEY.countries,
  sym: MONEY.symbols,
  txt: BUDGET_TXT,
  val: BUDGET_VAL,
  unsure: BUDGET_UNSURE,
  head: BUDGET_LABEL,
}) + ';\n';

const PHONE_I18N = {
  en: {
    country: 'Country code',
    searchCountry: 'Search a country or a code',
    noCountry: 'No country matches that.',
    missing: 'Add a phone or WhatsApp number.',
    short: 'That number is too short for {country}. Add the rest of it.',
    long: 'That number is too long for {country}. Check the digits.',
    busy: 'Too many messages from this connection just now. Try again in a few minutes, or write to hello@ctrl-x.tech.',
    failed: 'That did not go through. Try again in a minute.',
    fallback: 'If it keeps failing, write to hello@ctrl-x.tech.',
  },
  ar: {
    country: 'كود الدولة',
    searchCountry: 'ابحث عن دولة أو كود',
    noCountry: 'لا توجد دولة مطابقة.',
    missing: 'أضف رقم هاتف أو واتساب.',
    short: 'هذا الرقم أقصر من أرقام {country}. أكمل بقية الرقم.',
    long: 'هذا الرقم أطول من أرقام {country}. تحقق من الأرقام.',
    busy: 'وصلتنا رسائل كثيرة من هذا الاتصال الآن. جرّب بعد دقائق، أو اكتب إلى hello@ctrl-x.tech.',
    failed: 'لم تصل الرسالة. جرّب مرة أخرى بعد دقيقة.',
    fallback: 'إن تكرر ذلك، اكتب إلى hello@ctrl-x.tech.',
  },
  'ar-EG': {
    country: 'كود البلد',
    searchCountry: 'دور على بلد أو كود',
    noCountry: 'مفيش بلد بالاسم ده.',
    missing: 'اكتب رقم موبايل أو واتساب.',
    short: 'الرقم ده أقصر من أرقام {country}. كمّل باقي الرقم.',
    long: 'الرقم ده أطول من أرقام {country}. راجع الأرقام.',
    busy: 'وصلتنا رسايل كتير من الاتصال ده دلوقتي. جرّب بعد شوية، أو اكتب على hello@ctrl-x.tech.',
    failed: 'الرسالة ما اتبعتش. جرّب تاني بعد دقيقة.',
    fallback: 'لو فضلت مش راضية تتبعت، اكتب على hello@ctrl-x.tech.',
  },
};

/* Applied to both forms in every language, so no copy lives in two places. */
for (const lang of Object.keys(C)) {
  const p = PHONE_I18N[lang] || PHONE_I18N.en;
  for (const box of [C[lang].contact, C[lang].contactPage]) {
    box.fields = Object.assign({}, box.fields, {
      country: p.country,
      searchCountry: p.searchCountry,
      noCountry: p.noCountry,
      budget: BUDGET_LABEL[lang] || BUDGET_LABEL.en,
    });
    box.errMissing = p.missing;
    box.errShort = p.short;
    box.errLong = p.long;
    box.busy = p.busy;
    box.failed = p.failed;
    box.fallback = p.fallback;
  }
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* ------------------------------------------------------------------ */
/* ta2sema case page copy. Kept out of T because it is one page, not   */
/* part of the home dictionary.                                        */
/* ------------------------------------------------------------------ */
const CASE = {
  en: {
    label: '01 / Work / ta2sema',
    docTitle: 'ta2sema: booking pitches in Mansoura',
    title: 'A booking system for pitches, running in Mansoura.',
    lede: 'ta2sema is our own product. A player app for iOS and Android, a dashboard a venue manager runs the day from, and a page of its own for every venue.',
    back: 'All work',
    facts: [
      ['Live', 'in Mansoura'],
      ['iOS + Android', 'the player app'],
      ['AR / EN', 'across the product'],
      ['One API', 'app, dashboards, venue pages'],
    ],
    problem: {
      title: 'The problem',
      body: 'Booking a pitch in Mansoura runs on phone calls and WhatsApp. A player rings around until someone has a free hour. The venue keeps the day in a notebook and in messages, so the same hour gets promised twice and nobody knows until both cars are at the gate.',
    },
    built: {
      title: 'What we built',
      items: [
        ['Player app', 'iOS and Android. The pitches, the free hours, the price and the rules, and a booking in a few taps. Arabic from the first screen.'],
        ['Venue dashboard', 'The day in one place: pitches, hours, prices, bookings and closures.'],
        ['Super-admin dashboard', 'The operator side: venues, sports, staff and roles, and the activity log.'],
        ['Kickoff matches', 'A player who turns up alone joins a match and is put on a balanced team.'],
        ['A page for every venue', 'Each venue gets its own site on its own address, built from the same data the app reads.'],
      ],
    },
    day: {
      title: 'How a day runs',
      steps: [
        ['A player looks', 'Opens the app, picks a pitch, and sees the hours still open today and the days after.'],
        ['Books the hour', 'Chooses an hour and books it. The venue sets the rules and what it asks for up front.'],
        ['The venue sees it', 'The booking appears in the manager dashboard against that pitch and hour, so the desk is not writing it down anywhere else.'],
        ['The page follows', 'The venue\'s public page marks the hour as taken, because it reads the same bookings.'],
        ['Odd hours fill', 'A single player joins a kickoff match and the teams are balanced around them.'],
      ],
    },
    status: {
      title: 'Where it stands',
      body: 'Live in Mansoura, running at ta2sema.com. Champions Arena takes bookings on it, on its own page at champions.ta2sema.com.',
    },
    shots: {
      venue: 'The venue page: the pitches, the hours, and the free slots for the day.',
      slots: 'Free hours on the venue page, with the price on each pitch.',
      app: 'The player app: pitches and the hours still open.',
      profile: 'The player app: the account, the wallet and what the player has booked.',
    },
    links: [['ta2sema.com', 'https://ta2sema.com'], ['champions.ta2sema.com', 'https://champions.ta2sema.com/']],
    venueShot: '/assets/media/work/ta2sema-venue-en.webp',
    slotsShot: '/assets/media/work/ta2sema-slots-en.webp',
  },
  ar: {
    label: '01 / أعمالنا / تقسيمة',
    docTitle: 'تقسيمة: منصة لحجز الملاعب في المنصورة',
    title: 'نظام لحجز الملاعب يعمل في المنصورة.',
    lede: 'تقسيمة أحد منتجاتنا. يتكوّن من تطبيق للاعبين على iOS وAndroid، ولوحة تحكم تساعد مدير الملعب على إدارة يوم العمل، وصفحة مستقلة لكل ملعب.',
    back: 'كل الأعمال',
    facts: [
      ['قيد التشغيل', 'في المنصورة'],
      ['iOS + Android', 'تطبيق اللاعبين'],
      ['AR / EN', 'في جميع أجزاء المنتج'],
      ['API واحدة', 'التطبيق ولوحات التحكم وصفحات الملاعب'],
    ],
    problem: {
      title: 'المشكلة',
      body: 'في المنصورة، يعتمد حجز ملاعب كرة القدم على المكالمات ورسائل واتساب. يتواصل اللاعب مع عدة ملاعب للعثور على موعد متاح، بينما يسجّل العاملون الحجوزات في دفتر ورقي ورسائل متفرقة. قد يؤدي ذلك إلى حجز الموعد نفسه لأكثر من لاعب، ويجعل متابعة الجدول اليومي أكثر صعوبة.',
    },
    built: {
      title: 'ما الذي طوّرناه؟',
      items: [
        ['تطبيق اللاعبين', 'على iOS وAndroid، ويتيح استعراض الملاعب والمواعيد المتاحة والأسعار والشروط وإتمام الحجز بخطوات بسيطة. صُممت التجربة بالعربية منذ الشاشة الأولى.'],
        ['لوحة إدارة الملعب', 'تجمع بيانات الملاعب والمواعيد والأسعار والحجوزات وأوقات الإغلاق في مكان واحد.'],
        ['لوحة الإدارة المركزية', 'تتيح للمشغّل إدارة الملاعب والرياضات والموظفين والصلاحيات ومراجعة سجل النشاط.'],
        ['المباريات المفتوحة', 'يمكن للاعب الذي يحضر بمفرده الانضمام إلى مباراة مفتوحة، ثم يُوزّع اللاعبون على فريقين متوازنين.'],
        ['صفحة مستقلة لكل ملعب', 'يحصل كل ملعب على موقع مستقل بعنوان خاص، ويعتمد على البيانات نفسها التي يستخدمها التطبيق.'],
      ],
    },
    day: {
      title: 'كيف تسير عملية الحجز؟',
      steps: [
        ['يستعرض اللاعب المواعيد', 'يفتح التطبيق ويختار الملعب، ثم يطّلع على الساعات المتاحة اليوم وفي الأيام التالية.'],
        ['يؤكد الحجز', 'يختار الموعد المناسب ويؤكد الحجز وفق الشروط والمبلغ المقدم الذي يحدده الملعب.'],
        ['يتلقى الملعب الحجز', 'يظهر الحجز في لوحة تحكم المدير مرتبطًا بالملعب والموعد المحددين، دون الحاجة إلى تسجيله مرة أخرى.'],
        ['تُحدَّث صفحة الملعب', 'تُحدّث الصفحة العامة حالة الموعد تلقائيًا، لأنها تعتمد على بيانات الحجوزات نفسها.'],
        ['تكتمل الفرق', 'يمكن للاعب المنفرد الانضمام إلى مباراة مفتوحة، ثم يُوزّع اللاعبون على فريقين متوازنين.'],
      ],
    },
    status: {
      title: 'الحالة الحالية',
      body: 'المنصة متاحة وتعمل في المنصورة عبر ta2sema.com، كما يستقبل ملعب الأبطال الحجوزات من خلال صفحته المستقلة champions.ta2sema.com.',
    },
    shots: {
      venue: 'صفحة الملعب: الملاعب والمواعيد والفترات المتاحة للحجز اليوم.',
      slots: 'المواعيد المتاحة على صفحة الملعب، مع توضيح سعر الحجز لكل ملعب.',
      app: 'تطبيق اللاعبين: استعراض الملاعب والمواعيد المتاحة.',
      profile: 'تطبيق اللاعبين: الحساب والمحفظة والحجوزات السابقة.',
    },
    links: [['ta2sema.com', 'https://ta2sema.com'], ['champions.ta2sema.com', 'https://champions.ta2sema.com/']],
    venueShot: '/assets/media/work/ta2sema-venue-ar.webp',
    slotsShot: '/assets/media/work/ta2sema-slots-ar.webp',
  },
  'ar-EG': {
    label: '01 / شغلنا / تقسيمة',
    docTitle: 'تقسيمة لحجز الملاعب في المنصورة',
    title: 'احجز ملعبك في المنصورة من موبايلك.',
    lede: 'تقسيمة مشروع من شغلنا. عملنا تطبيق للعيبة على الآيفون والأندرويد، ولوحة تحكّم لمدير الملعب يتابع منها حجوزات اليوم، وصفحة لكل ملعب بلينك خاص بيه.',
    back: 'كل شغلنا',
    facts: [
      ['شغّال دلوقتي', 'في المنصورة'],
      ['iOS + Android', 'تطبيق اللعيبة'],
      ['AR / EN', 'في كل شاشات المنصة'],
      ['API واحد', 'بيربط التطبيق ولوحات التحكّم وصفحات الملاعب'],
    ],
    problem: {
      title: 'المشكلة كانت فين؟',
      body: 'عشان تلاقي ملعب فاضي في المنصورة يوم الخميس بالليل، ممكن تكلّم كذا ملعب وتستنى الرد على واتساب. وفي الملعب نفسه، حجز مكتوب في الدفتر وحجز تاني في الشات. وساعتها وارد نفس الساعة تتحجز مرتين.',
    },
    built: {
      title: 'عملنا إيه؟',
      items: [
        ['تطبيق اللعيبة', 'من موبايلك بتشوف الملاعب والمواعيد الفاضية والأسعار وشروط الحجز، وبتحجز في كام خطوة. التطبيق شغّال على الآيفون والأندرويد، وبالعربي من أول شاشة.'],
        ['لوحة تحكّم الملعب', 'مدير الملعب بيظبط المواعيد والأسعار، وبيتابع الحجوزات ويقفّل أي وقت مش متاح.'],
        ['لوحة إدارة المنصة', 'فريق الإدارة بيتابع الملاعب والرياضات والموظفين، وبيحدّد صلاحيات كل واحد ويراجع مين عمل إيه وإمتى.'],
        ['ماتشات مفتوحة', 'لو عايز تلعب ومش معاك فريق، تقدر تدخل ماتش مفتوح. تقسيمة بتوزّع اللعيبة على فريقين متوازنين.'],
        ['صفحة لكل ملعب', 'كل ملعب ليه لينك خاص بيه. الصفحة بتعرض نفس الأسعار والمواعيد اللي في التطبيق.'],
      ],
    },
    day: {
      title: 'بتحجز إزاي؟',
      steps: [
        ['اختار الملعب', 'افتح التطبيق واختار الملعب اللي يناسبك وشوف المواعيد الفاضية النهارده والأيام الجاية.'],
        ['أكّد حجزك', 'اختار الميعاد، وراجع شروط الملعب وادفع العربون لو مطلوب، وبعدها أكّد الحجز.'],
        ['الحجز بيوصل للملعب', 'المدير بيشوف اسم الملعب والميعاد في لوحة التحكّم من غير ما يضطر يسجّل الحجز تاني.'],
        ['الميعاد بيتشال من المواعيد الفاضية', 'أول ما الحجز يتأكّد، الميعاد بيظهر محجوز على صفحة الملعب كمان، عشان الصفحة والتطبيق بياخدوا بياناتهم من نفس المكان.'],
        ['معندكش فريق؟', 'انضم لماتش مفتوح، وتقسيمة هتوزّع اللعيبة على فريقين متوازنين.'],
      ],
    },
    status: {
      title: 'تقسيمة شغّالة فين؟',
      body: 'تقدر تحجز في المنصورة من خلال ta2sema.com. ولو عايز تحجز في ملعب الأبطال، افتح صفحته على champions.ta2sema.com',
    },
    shots: {
      venue: 'صفحة الملعب وفيها المواعيد الفاضية للحجز النهارده.',
      slots: 'المواعيد الفاضية وسعر الحجز في كل ملعب.',
      app: 'شاشة اختيار الملعب والميعاد في تطبيق تقسيمة.',
      profile: 'حساب اللاعب والمحفظة والحجوزات اللي فاتت.',
    },
    links: [['ta2sema.com', 'https://ta2sema.com'], ['champions.ta2sema.com', 'https://champions.ta2sema.com/']],
    venueShot: '/assets/media/work/ta2sema-venue-ar.webp',
    slotsShot: '/assets/media/work/ta2sema-slots-ar.webp',
  },
};

const languages = { en: '/', ar: '/ar/', 'ar-EG': '/ar-eg/' };
const labels = { en: 'English', ar: 'الفصحى', 'ar-EG': 'مصري' };
function linksFor(route) {
  return Object.entries({...languages, 'x-default':'/'}).map(([lang, base]) =>
    'rel="alternate" hreflang="' + lang + '" href="' + SITE.url + base + route + '"');
}
function languageLinks(lang, route) {
  return Object.entries(languages).filter(([code]) => code !== lang)
    .map(([code, base]) => '<a lang="' + code + '" dir="auto" hreflang="' + code + '" href="' + base + route + '">' + labels[code] + '</a>')
    .join('\n      ');
}
function localizedPage(t, route, render) {
  const current = languages[t.lang] + route;
  const switchTo = t.lang === 'en' ? 'ar' : 'en';
  const alternate = linksFor(route).map(attrs => '<link ' + attrs + '>').join('\n');
  return brandize(render(t)
    .replace(/<link rel="alternate" hreflang="[^"]+" href="[^"]+">\n/g, '')
    .replace(/<link rel="canonical" [^>]*>/, '<link rel="canonical" href="' + SITE.url + current + '">\n' + alternate)
    .replace(/<meta property="og:url" [^>]*>/, '<meta property="og:url" content="' + SITE.url + current + '">')
    .replace(/<a class="lang" href="[^"]*"/, '<a class="lang" href="' + (switchTo === 'ar' ? '/arabic/' : languages[switchTo]) + route + '"')
    .replace(/(<div class="footer-links">[\s\S]*?<\/a>\s*)<a [^>]+hreflang=[^>]+>[^<]+<\/a>/, (_, before) => before + languageLinks(t.lang, route)));
}

function page(t) {
  const alt = t.lang === 'en' ? 'ar' : 'en';
  const altUrl = t.lang === 'en' ? `${SITE.url}/ar/` : `${SITE.url}/`;
  const selfUrl = t.lang === 'en' ? `${SITE.url}/` : `${SITE.url}/ar/`;
  const ogFile = t.lang === 'en' ? 'og-hero-en.png' : (t.lang === 'ar-EG' ? 'og-hero-ar-eg.png' : 'og-hero-ar.png');
  const ogImage = `${SITE.url}/${ogFile}?v=${VER}`;

  const navLinks = t.nav.map(([href, label]) => `<a href="${href}">${esc(label)}</a>`).join('\n          ');

  const chips = t.who.chips.map((c) => `<li>${esc(c)}</li>`).join('\n            ');

  const svc = t.services.items
    .map(
      (s) => `
        <article class="svc-card" data-rv>
          <span class="svc-n mono">${s.n}</span>
          <h3>${esc(s.title)}</h3>
          <p>${esc(s.desc)}</p>
          <ul>
            ${s.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}
          </ul>
        </article>`
    )
    .join('');

  const introParas = t.hero.intro.map((x) => `<p>${esc(x)}</p>`).join('');

  /* red on the last word of a heading, never a whole line */
  const redLast = (str) => {
    const parts = String(str).trim().split(/\s+/);
    if (parts.length < 2) return esc(str);
    const last = parts.pop();
    return esc(parts.join(' ')) + ' <em class="rd">' + esc(last) + '</em>';
  };

  /* every word in its own span, for the scroll-linked statement.
     An optional phrase keeps a permanent accent colour while still
     lighting with the rest of the sentence on scroll. */
  const words = (str, accent) => {
    const ws = String(str).trim().split(/\s+/);
    const spans = ws.map((w) => `<span class="w">${esc(w)}</span>`);
    if (accent) {
      const key = (w) => w.replace(/[.,،؛:!?؟]+$/g, '').toLowerCase();
      const want = accent.trim().split(/\s+/).map(key);
      for (let i = 0; i + want.length <= ws.length; i++) {
        let hit = true;
        for (let j = 0; j < want.length; j++) if (key(ws[i + j]) !== want[j]) { hit = false; break; }
        if (hit) {
          const inner = spans.slice(i, i + want.length).join(' ');
          return spans.slice(0, i).concat([`<em class="rd">${inner}</em>`]).concat(spans.slice(i + want.length)).join(' ');
        }
      }
    }
    return spans.join(' ');
  };

  const quotes = t.faq.items
    .map(
      ([q, a]) => `
        <div class="qa-card">
          <h3>${esc(q)}</h3>
          <p>${esc(a)}</p>
        </div>`
    )
    .join('');

  const facts = t.work.facts
    .map(([v, l]) => `<div class="fact"><span class="fact-v">${esc(v)}</span><span class="fact-l">${esc(l)}</span></div>`)
    .join('\n            ');

  const steps = t.process.steps
    .map(
      ([h, p], i) => `
          <li class="step" data-rv style="--i:${i}">
            <span class="step-n mono">${String(i + 1).padStart(2, '0')}</span>
            <h3>${esc(h)}</h3>
            <p>${esc(p)}</p>
          </li>`
    )
    .join('');

  const faq = t.faq.items
    .map(
      ([q, a], i) => `
          <details class="qa"${i === 0 ? ' open' : ''}>
            <summary>${esc(q)}</summary>
            <p>${esc(a)}</p>
          </details>`
    )
    .join('');

  const nextSteps = t.contact.next
    .map(([n, label]) => `<div class="next-step"><span class="mono">${n}</span><span>${esc(label)}</span></div>`)
    .join('\n          ');

  const bandCopy = t.ticker
    .map((w) => `<span>${esc(w)}</span><i class="bsep" aria-hidden="true">✕</i>`)
    .join('');
  const bandItems = bandCopy.repeat(6);

  const options = t.contact.options.map((o) => `<option>${esc(o)}</option>`).join('');
  const trust = t.hero.trust.map((x) => `<span>${esc(x)}</span>`).join('');

  return `<!doctype html>
<html lang="${t.lang}" dir="${t.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t.title)}</title>
<meta name="description" content="${esc(t.desc)}">
<link rel="canonical" href="${selfUrl}">
<link rel="alternate" hreflang="${t.lang}" href="${selfUrl}">
<link rel="alternate" hreflang="${alt}" href="${altUrl}">
<link rel="alternate" hreflang="x-default" href="${SITE.url}/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Ctrl-X">
<meta property="og:title" content="${esc(t.title)}">
<meta property="og:description" content="${esc(t.desc)}">
<meta property="og:url" content="${selfUrl}">
<meta property="og:image" content="${ogImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(t.hero.h1[0])} ${esc(t.hero.h1[1])} CTRL-X">
<meta property="og:locale" content="${t.lang === 'en' ? 'en_US' : 'ar_EG'}">
<meta property="og:locale:alternate" content="${t.lang === 'en' ? 'ar_EG' : 'en_US'}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(t.title)}">
<meta name="twitter:description" content="${esc(t.desc)}">
<meta name="twitter:image" content="${ogImage}">
<meta name="theme-color" content="#0B0B0C">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/ReadexPro-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/ReadexPro-arabic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/style.css?v=${VER}">
<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: 'Ctrl-X',
    url: SITE.url,
    email: SITE.email,
    description: t.desc,
    areaServed: { '@type': 'Country', name: 'Egypt' },
    knowsLanguage: ['ar', 'en'],
    makesOffer: t.services.items.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.title, description: s.desc } })),
  })}</script>
</head>
<body>
<a class="skip" href="#main">${t.lang === 'en' ? 'Skip to content' : t.lang === 'ar-EG' ? 'روح للمحتوى' : 'تخطَّ إلى المحتوى'}</a>

<header class="nav" id="nav">
  <div class="wrap nav-in">
    ${wordmark(t.lang)}
    <nav class="pill-nav" id="navlinks" aria-label="${t.lang === 'en' ? 'Sections' : 'الأقسام'}">
      ${navLinks}
    </nav>
    <div class="nav-right">
      <a class="lang" href="${t.otherHref}" hreflang="${alt}" aria-label="${esc(t.langAria)}">${esc(t.langLabel)}</a>
      <button class="burger" id="burger" aria-label="${t.lang === 'en' ? 'Menu' : 'القائمة'}" aria-expanded="false" aria-controls="navlinks">
        <span></span><span></span>
      </button>
    </div>
  </div>
</header>

<main id="main">
  <section class="hero">
    <div class="wrap">
      <div class="hero-top">
        <h1 class="hero-h1" data-rv>${esc(t.hero.h1[0])}<br>${esc(t.hero.h1[1])} <span class="hero-hit-mark" role="img" aria-label="Ctrl-X"><span class="wm-txt">Ctrl</span>${xSvg('hero-hit-x', '', 'currentColor')}</span></h1>
      </div>
    </div>
  </section>

  <section class="statement">
    <div class="wrap">
      <p class="stmt" data-stmt>${words(t.statement, 'Ctrl-X')}</p>
    </div>
  </section>

  <div class="band" dir="ltr" aria-hidden="true">
    <div class="band-track">${bandItems}</div>
  </div>

  <section class="section" id="services">
    <div class="wrap">
      <div class="sec-head">
        <h2 data-rv>${redLast(t.services.title)}</h2>
      </div>
      <div class="sec-intro" data-rv style="--i:1">${[].concat(t.services.intro).map((x) => `<p>${esc(x)}</p>`).join('')}</div>
      <div class="svc-grid">${svc}
      </div>
    </div>
  </section>

  <section class="section" id="process">
    <div class="wrap">
      <div class="sec-head">
        <h2 data-rv>${redLast(t.process.title)}</h2>
      </div>
      <p class="sec-intro" data-rv style="--i:1">${esc(t.process.intro)}</p>
      <ol class="steps">${steps}
      </ol>
    </div>
  </section>

  <section class="section" id="faq">
    <div class="wrap">
      <div class="sec-head">
        <h2 data-rv>${redLast(t.faq.title)}</h2>
      </div>
      <div class="quotes" data-rv>${quotes}
      </div>
    </div>
  </section>

  <section class="talk" id="contact">
    <div class="wrap">
      <div class="talk-panel" data-rv>
        <h2 class="talk-title">${redLast(t.hero.talk)}</h2>
        <p class="talk-line">${t.lang === 'en' ? 'One call, thirty minutes, no deck.' : t.lang === 'ar-EG' ? 'نص ساعة نتكلم فيها عن شغلك ونشوف نقدر نساعدك إزاي.' : 'مكالمة واحدة لمدة 30 دقيقة، دون عروض مبيعات.'}</p>
        <a class="pill-btn pill-btn-solid pill-btn-wide" href="mailto:${mailtoHref(t.lang)}">${SITE.email} <span class="arr" aria-hidden="true">↗</span></a>
        <hr class="talk-rule">
        <h2 class="form-title">${redLast(t.contact.title)}</h2>
        <form class="form" id="form" data-email="${SITE.email}" data-mailto="mailto:${mailtoHref(t.lang)}" data-ok="${esc(t.contact.sent)}" data-fail="${esc(t.contact.failed)}" data-fallback="${esc(t.contact.fallback)}" data-busy="${esc(t.contact.busy)}" data-err-missing="${esc(t.contact.errMissing)}" data-err-short="${esc(t.contact.errShort)}" data-err-long="${esc(t.contact.errLong)}" data-sending="${esc(t.contact.sending)}" novalidate>
        <div class="f-row">
          <label class="f">
            <input type="text" name="name" placeholder="${esc(t.contact.fields.name)}" autocomplete="name" required aria-label="${esc(t.contact.fields.name)}">
          </label>
          <label class="f">
            <input type="text" name="business" placeholder="${esc(t.contact.fields.business)}" autocomplete="organization" aria-label="${esc(t.contact.fields.business)}">
          </label>
        </div>
        <div class="f-row">
          <div class="f f-tel" data-cc>
            <button class="cc-btn" type="button" data-cc-btn aria-haspopup="listbox" aria-expanded="false" aria-label="${esc(t.contact.fields.country)}">
              <span class="cc-flag" data-cc-flag aria-hidden="true">&#127466;&#127468;</span>
              <span class="cc-dial" data-cc-dial dir="ltr">+20</span>
              <span class="cc-caret" aria-hidden="true"></span>
            </button>
            <input type="tel" name="phone" placeholder="${esc(t.contact.fields.phone)}" inputmode="tel" autocomplete="tel" required aria-label="${esc(t.contact.fields.phone)}">
            <div class="cc-pop" data-cc-pop hidden>
              <input type="search" class="cc-search" data-cc-search placeholder="${esc(t.contact.fields.searchCountry)}" aria-label="${esc(t.contact.fields.searchCountry)}" autocomplete="off" spellcheck="false">
              <ul class="cc-list" data-cc-list role="listbox" aria-label="${esc(t.contact.fields.country)}" data-empty="${esc(t.contact.fields.noCountry)}"></ul>
            </div>
          </div>
          <label class="f">
            <select name="need" aria-label="${esc(t.contact.fields.need)}">${options}</select>
          </label>
        </div>
        <p class="f-err" id="ferr" role="alert" hidden></p>
        <label class="f">
          <select name="budget" aria-label="${esc(t.contact.fields.budget)}">${budgetOptions(t.lang)}</select>
        </label>
        <label class="f">
          <textarea name="message" rows="4" placeholder="${esc(t.contact.fields.message)}" aria-label="${esc(t.contact.fields.message)}"></textarea>
        </label>
        <input type="text" name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
        <div class="f-foot">
          <button class="pill-btn pill-btn-solid" type="submit">${esc(t.contact.submit)}</button>
        </div>
        <p class="f-sent mono" id="fsent" role="status" hidden></p>
      </form>
      </div>
    </div>
  </section>
</main>

<footer class="footer">
  <div class="wrap footer-in">
    <span>© ${SITE.year} Ctrl-X · ${esc(t.footer.rights)}</span>
    <div class="footer-links">
      <a href="mailto:${mailtoHref(t.lang)}">${SITE.email}</a>
      <a href="${t.otherHref}" hreflang="${alt}">${t.lang === 'en' ? 'العربية' : 'English'}</a>
    </div>
  </div>
</footer>

<script src="/assets/money.js?v=${VER}" defer></script>
<script src="/assets/app.js?v=${VER}" defer></script>
</body>
</html>
`;
}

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
  const facts = (list) => list.map(([n, l, kind]) => kind === 'line'
    ? `<li class="cf-line"><span class="fl">${esc(n)}</span> ${esc(l)}</li>`
    : `<li><span class="fx">${esc(n)}</span><span class="fl">${esc(l)}</span></li>`).join('');
  const rows = (list) => list.map(([h, p]) => `<li><h4>${esc(h)}</h4><p>${esc(p)}</p></li>`).join('');
  const c2 = t.work.case2;

  return `<!doctype html>
<html lang="${t.lang}" dir="${t.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(wp.title)} · Ctrl-X</title>
<meta name="description" content="${esc(wp.lede)}">
<link rel="canonical" href="${selfUrl}">
<link rel="alternate" hreflang="${alt}" href="${SITE.url}${t.lang === 'en' ? '/ar/work/' : '/work/'}">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/assets/fonts/ReadexPro-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/ReadexPro-arabic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/style.css?v=${VER}">
</head>
<body>
<a class="skip" href="#main">${t.lang === 'en' ? 'Skip to content' : 'انتقل إلى المحتوى'}</a>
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

    <section class="selwork">
      <h2 class="selwork-title">${esc(t.workPage.selected.title)}</h2>
      <ul class="selwork-list">
        ${t.workPage.selected.items.map(([name, line, shots, href], i) => href ? `<li class="selwork-item">
          <h3 class="selwork-h">
            <a class="selwork-btn selwork-btn-link" href="${href}">
              <span class="selwork-name">${esc(name)}</span>
              <span class="selwork-go" aria-hidden="true">↗</span>
            </a>
          </h3>
        </li>` : `<li class="selwork-item">
          <h3 class="selwork-h">
            <button class="selwork-btn" type="button" aria-expanded="false" aria-controls="sw-${t.lang}-${i}">
              <span class="selwork-name">${esc(name)}</span>
              <span class="selwork-ico" aria-hidden="true"></span>
            </button>
          </h3>
          <div class="selwork-panel" id="sw-${t.lang}-${i}" inert>
            <div class="selwork-panel-in">
              <p class="selwork-line">${esc(line)}</p>
              ${shots.length ? `<figure class="selwork-shots">${shots.map(([src, alt]) => `<img data-src="${src}" alt="${esc(alt)}" width="590" height="1047" decoding="async">`).join('')}</figure>` : ''}
            </div>
          </div>
        </li>`).join('\n        ')}
      </ul>
    </section>
  </div>
</main>
<script src="/assets/work.js?v=${VER}" defer></script>

<footer class="footer">
  <div class="wrap footer-in">
    <span>© ${SITE.year} Ctrl-X · ${esc(t.footer.rights)}</span>
    <div class="footer-links">
      <a href="mailto:${mailtoHref(t.lang)}">${SITE.email}</a>
      <a href="${t.otherHref.replace(/\/$/, '')}/work/" hreflang="${alt}">${t.lang === 'en' ? 'العربية' : 'English'}</a>
    </div>
  </div>
</footer>
</body>
</html>
`;
}
function casePage(t) {
  const c = CASE[t.lang];
  const alt = t.lang === 'en' ? 'ar' : 'en';
  const base = t.lang === 'en' ? '/work/ta2sema/' : '/ar/work/ta2sema/';
  const altBase = t.lang === 'en' ? '/ar/work/ta2sema/' : '/work/ta2sema/';
  const selfUrl = SITE.url + base;
  const redLast = (str) => {
    const parts = String(str).trim().split(/\s+/);
    const last = parts.pop();
    return esc(parts.join(' ')) + ' <em class="rd">' + esc(last) + '</em>';
  };
  const navLinks = t.nav.map(([href, label]) => `<a href="${href}">${esc(label)}</a>`).join('\n          ');
  const facts = c.facts.map(([n, l]) => `<li><span class="fx">${esc(n)}</span><span class="fl">${esc(l)}</span></li>`).join('');
  const built = c.built.items.map(([h, p]) => `<li><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join('');
  const steps = c.day.steps.map(([h, p]) => `<li><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join('');
  const links = c.links.map(([label, href]) => `<a href="${href}" target="_blank" rel="noopener">${esc(label)} <span aria-hidden="true">↗</span></a>`).join('');

  return `<!doctype html>
<html lang="${t.lang}" dir="${t.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(c.docTitle)} · Ctrl-X</title>
<meta name="description" content="${esc(c.lede)}">
<link rel="canonical" href="${selfUrl}">
<link rel="alternate" hreflang="${alt}" href="${SITE.url}${altBase}">
<link rel="alternate" hreflang="x-default" href="${SITE.url}/work/ta2sema/">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/assets/fonts/ReadexPro-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/ReadexPro-arabic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/style.css?v=${VER}">
</head>
<body>
<a class="skip" href="#main">${t.lang === 'en' ? 'Skip to content' : 'انتقل إلى المحتوى'}</a>
<header class="nav" id="nav">
  <div class="wrap nav-in">
    ${wordmark(t.lang)}
    <nav class="pill-nav" id="navlinks" aria-label="${t.lang === 'en' ? 'Sections' : 'الأقسام'}">
      ${navLinks}
    </nav>
    <div class="nav-right">
      <a class="lang" href="${altBase}" hreflang="${alt}" aria-label="${esc(t.langAria)}">${esc(t.langLabel)}</a>
      <button class="burger" id="burger" aria-label="${t.lang === 'en' ? 'Menu' : 'القائمة'}" aria-expanded="false" aria-controls="navlinks"><span></span><span></span></button>
    </div>
  </div>
</header>

<main id="main" class="casepage">
  <div class="wrap">
    <p class="cp-back"><a href="${languages[t.lang] + 'work/'}"><span aria-hidden="true">←</span> ${esc(c.back)}</a></p>

    <div class="casepage-head">
      <p class="label mono">${esc(c.label)}</p>
      <h1 data-rv>${redLast(c.title)}</h1>
      <p class="casepage-lede" data-rv style="--i:1">${esc(c.lede)}</p>
    </div>

    <ul class="case-facts" data-rv>${facts}</ul>

    <figure class="cp-shot" data-rv>
      <img src="${c.venueShot}" alt="${esc(c.shots.venue)}" width="1500" height="762" loading="eager" decoding="async">
      <figcaption>${esc(c.shots.venue)}</figcaption>
    </figure>

    <section class="cp-sec" data-rv>
      <h2>${esc(c.problem.title)}</h2>
      <p>${esc(c.problem.body)}</p>
    </section>

    <section class="cp-sec" data-rv>
      <h2>${esc(c.built.title)}</h2>
      <ul class="cp-list">${built}</ul>
    </section>

    <section class="cp-sec" data-rv>
      <h2>${esc(c.day.title)}</h2>
      <ol class="cp-list cp-steps">${steps}</ol>
    </section>

    <figure class="cp-shot" data-rv>
      <img src="${c.slotsShot}" alt="${esc(c.shots.slots)}" width="1500" height="762" loading="lazy" decoding="async">
      <figcaption>${esc(c.shots.slots)}</figcaption>
    </figure>

    <div class="cp-phones" data-rv>
      <figure class="cp-shot">
        <img src="/assets/media/work/ta2sema-play.webp" alt="${esc(c.shots.app)}" width="590" height="1047" loading="lazy" decoding="async">
        <figcaption>${esc(c.shots.app)}</figcaption>
      </figure>
      <figure class="cp-shot">
        <img src="/assets/media/work/ta2sema-profile.webp" alt="${esc(c.shots.profile)}" width="590" height="1047" loading="lazy" decoding="async">
        <figcaption>${esc(c.shots.profile)}</figcaption>
      </figure>
    </div>

    <section class="cp-sec cp-status" data-rv>
      <h2>${esc(c.status.title)}</h2>
      <p>${esc(c.status.body)}</p>
      <p class="cp-links">${links}</p>
    </section>
  </div>
</main>

<footer class="footer">
  <div class="wrap footer-in">
    <span>© ${SITE.year} Ctrl-X · ${esc(t.footer.rights)}</span>
    <div class="footer-links">
      <a href="mailto:${mailtoHref(t.lang)}">${SITE.email}</a>
      <a href="${altBase}" hreflang="${alt}">${t.lang === 'en' ? 'العربية' : 'English'}</a>
    </div>
  </div>
</footer>
</body>
</html>
`;
}

function notFound(t) {
  return `<!doctype html>
<html lang="${t.lang}" dir="${t.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>404 · Ctrl-X</title>
<meta name="robots" content="noindex">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
<link rel="manifest" href="/site.webmanifest">
<link rel="stylesheet" href="/assets/style.css?v=${VER}">
</head>
<body class="nf-body">
<div class="nf">
  <a class="wm" href="${t.lang === 'en' ? '/' : t.lang === 'ar-EG' ? '/ar-eg/' : '/ar/'}" aria-label="Ctrl-X"><span class="wm-txt">Ctrl</span>${xSvg('wm-x', '', 'currentColor', true)}</a>
  <h1>${esc(t.notfound.title)}</h1>
  <p>${esc(t.notfound.body)}</p>
  <a class="btn" href="${t.lang === 'en' ? '/' : t.lang === 'ar-EG' ? '/ar-eg/' : '/ar/'}">${esc(t.notfound.cta)}</a>
</div>
</body>
</html>
`;
}


/* ------------------------------------------------------------------ */
/* Contact page                                                       */
/* ------------------------------------------------------------------ */
function contactPage(t) {
  const cp = t.contactPage;
  const alt = t.lang === 'en' ? 'ar' : 'en';
  const redLast = (str) => {
    const parts = String(str).trim().split(/\s+/);
    const last = parts.pop();
    return esc(parts.join(' ')) + ' <em class="rd">' + esc(last) + '</em>';
  };
  const navLinks = t.nav.map(([href, label]) => `<a href="${href}">${esc(label)}</a>`).join('\n          ');
  const chips = cp.chips
    .map((c, i) => `<label class="chip"><input type="radio" name="topic" value="${esc(c)}"${i === 0 ? ' checked' : ''}><span>${esc(c)}</span></label>`)
    .join('\n            ');
  const aside = cp.aside.map((x, i) => `<li><span class="mono">0${i + 1}</span><span>${esc(x)}</span></li>`).join('\n            ');

  return `<!doctype html>
<html lang="${t.lang}" dir="${t.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(cp.title)} · Ctrl-X</title>
<meta name="description" content="${esc(cp.lede)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Ctrl-X">
<meta property="og:title" content="${esc(cp.title)} · Ctrl-X">
<meta property="og:description" content="${esc(cp.lede)}">
<meta property="og:url" content="${SITE.url}${t.lang === 'en' ? '/contact/' : '/ar/contact/'}">
<meta property="og:image" content="${SITE.url}/${t.lang === 'en' ? 'og-hero-en.png' : (t.lang === 'ar-EG' ? 'og-hero-ar-eg.png' : 'og-hero-ar.png')}?v=${VER}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Ctrl-X">
<meta property="og:locale" content="${t.lang === 'en' ? 'en_US' : 'ar_EG'}">
<meta property="og:locale:alternate" content="${t.lang === 'en' ? 'ar_EG' : 'en_US'}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(cp.title)} · Ctrl-X">
<meta name="twitter:description" content="${esc(cp.lede)}">
<meta name="twitter:image" content="${SITE.url}/${t.lang === 'en' ? 'og-hero-en.png' : (t.lang === 'ar-EG' ? 'og-hero-ar-eg.png' : 'og-hero-ar.png')}?v=${VER}">
<link rel="canonical" href="${SITE.url}${t.lang === 'en' ? '/contact/' : '/ar/contact/'}">
<link rel="alternate" hreflang="${alt}" href="${SITE.url}${t.lang === 'en' ? '/ar/contact/' : '/contact/'}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/ReadexPro-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/ReadexPro-arabic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/style.css?v=${VER}">
</head>
<body>
<a class="skip" href="#main">${t.lang === 'en' ? 'Skip to content' : 'انتقل إلى المحتوى'}</a>
<header class="nav" id="nav">
  <div class="wrap nav-in">
    ${wordmark(t.lang)}
    <nav class="pill-nav" id="navlinks" aria-label="${t.lang === 'en' ? 'Sections' : 'الأقسام'}">
      ${navLinks}
    </nav>
    <div class="nav-right">
      <a class="lang" href="${t.lang === 'en' ? '/ar/contact/' : '/contact/'}" hreflang="${alt}" aria-label="${esc(t.langAria)}">${esc(t.langLabel)}</a>
      <button class="burger" id="burger" aria-label="${t.lang === 'en' ? 'Menu' : 'القائمة'}" aria-expanded="false" aria-controls="navlinks"><span></span><span></span></button>
    </div>
  </div>
</header>

<main id="main" class="cp">
  <div class="wrap">
    <div class="cp-head">
      <h1>${redLast(cp.title)}</h1>
      <p class="cp-lede">${esc(cp.lede)}</p>
    </div>

    <div class="cp-grid">
      <form class="cp-form" id="cform" data-mailto="mailto:${mailtoHref(t.lang)}" data-ok="${esc(cp.sent)}" data-fail="${esc(cp.failed)}" data-sending="${esc(cp.sending)}" data-fallback="${esc(cp.fallback)}" data-busy="${esc(cp.busy)}" data-err-missing="${esc(cp.errMissing)}" data-err-short="${esc(cp.errShort)}" data-err-long="${esc(cp.errLong)}" data-email="${SITE.email}" novalidate>
        <fieldset class="cp-chips">
          <legend>${esc(cp.chipsLabel)}</legend>
            ${chips}
        </fieldset>
        <div class="f-row">
          <label class="f"><input type="text" name="name" placeholder="${esc(cp.fields.name)}" autocomplete="name" required aria-label="${esc(cp.fields.name)}"></label>
          <div class="f f-tel" data-cc>
            <button class="cc-btn" type="button" data-cc-btn aria-haspopup="listbox" aria-expanded="false" aria-label="${esc(cp.fields.country)}">
              <span class="cc-flag" data-cc-flag aria-hidden="true">&#127466;&#127468;</span>
              <span class="cc-dial" data-cc-dial dir="ltr">+20</span>
              <span class="cc-caret" aria-hidden="true"></span>
            </button>
            <input type="tel" name="phone" placeholder="${esc(cp.fields.phone)}" inputmode="tel" autocomplete="tel" required aria-label="${esc(cp.fields.phone)}">
            <div class="cc-pop" data-cc-pop hidden>
              <input type="search" class="cc-search" data-cc-search placeholder="${esc(cp.fields.searchCountry)}" aria-label="${esc(cp.fields.searchCountry)}" autocomplete="off" spellcheck="false">
              <ul class="cc-list" data-cc-list role="listbox" aria-label="${esc(cp.fields.country)}" data-empty="${esc(cp.fields.noCountry)}"></ul>
            </div>
          </div>
        </div>
        <p class="f-err" id="cerr" role="alert" hidden></p>
        <label class="f"><select name="budget" aria-label="${esc(cp.fields.budget)}">${budgetOptions(t.lang)}</select></label>
        <div class="f-row">
          <label class="f"><input type="email" name="email" placeholder="${esc(cp.fields.email)}" autocomplete="email" aria-label="${esc(cp.fields.email)}"></label>
          <label class="f"><input type="text" name="business" placeholder="${esc(cp.fields.business)}" autocomplete="organization" aria-label="${esc(cp.fields.business)}"></label>
        </div>
        <label class="f"><textarea name="message" rows="5" placeholder="${esc(cp.fields.message)}" aria-label="${esc(cp.fields.message)}"></textarea></label>
        <label class="hp" aria-hidden="true"><span>website</span><input type="text" name="website" tabindex="-1" autocomplete="off"></label>
        <button class="pill-btn pill-btn-solid pill-btn-wide" type="submit">${esc(cp.submit)} <span class="arr" aria-hidden="true">↗</span></button>
        <p class="cp-status" id="cstatus" role="status" hidden></p>
      </form>

      <aside class="cp-aside">
        <h2>${esc(cp.asideTitle)}</h2>
        <ol class="cp-steps">
            ${aside}
        </ol>
        <div class="cp-direct">
          <span class="mono">${esc(cp.directLabel)}</span>
          <a href="mailto:${mailtoHref(t.lang)}">${SITE.email}</a>
        </div>
      </aside>
    </div>
  </div>
</main>

<footer class="footer">
  <div class="wrap footer-in">
    <span>© ${SITE.year} Ctrl-X · ${esc(t.footer.rights)}</span>
    <div class="footer-links">
      <a href="mailto:${mailtoHref(t.lang)}">${SITE.email}</a>
      <a href="${t.otherHref}" hreflang="${alt}">${t.lang === 'en' ? 'العربية' : 'English'}</a>
    </div>
  </div>
</footer>
<script src="/assets/money.js?v=${VER}" defer></script>
<script src="/assets/app.js?v=${VER}" defer></script>
</body>
</html>
`;
}

/* ------------------------------------------------------------------ */
/* Write                                                              */
/* ------------------------------------------------------------------ */
function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name);
    const d = path.join(dest, e.name);
    if (e.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(path.join(DIST, 'ar'), { recursive: true });
fs.mkdirSync(path.join(DIST, 'assets'), { recursive: true });

const routes = { '': page, 'contact/': contactPage };
for (const [lang, base] of Object.entries(languages)) {
  const dir = path.join(DIST, base.slice(1));
  for (const [route, render] of Object.entries(routes)) {
    const target = path.join(dir, route);
    fs.mkdirSync(target, { recursive: true });
    fs.writeFileSync(path.join(target, 'index.html'), localizedPage(C[lang], route, render));
  }
  fs.writeFileSync(path.join(dir, '404.html'), brandize(notFound(C[lang])));
}

copyDir(path.join(ROOT, 'src', 'fonts'), path.join(DIST, 'assets', 'fonts'));
if (fs.existsSync(path.join(ROOT, 'src', 'media'))) copyDir(path.join(ROOT, 'src', 'media'), path.join(DIST, 'assets', 'media'));
if (fs.existsSync(path.join(ROOT, 'sites', 'films'))) {
  const fd = path.join(DIST, 'films');
  copyDir(path.join(ROOT, 'sites', 'films'), fd);
  // the films page sits behind the same edge cache as the main site: give its
  // css and js a content hash so a new build is never served with an old sheet
  const h8 = (rel) => crypto.createHash('sha1').update(fs.readFileSync(path.join(fd, rel))).digest('hex').slice(0, 8);
  let fh = fs.readFileSync(path.join(fd, 'index.html'), 'utf8');
  fh = fh.replace('href="css/style.css"', `href="css/style.css?v=${h8('css/style.css')}"`)
         .replace('src="js/app.js"', `src="js/app.js?v=${h8('js/app.js')}"`);
  fs.writeFileSync(path.join(fd, 'index.html'), fh);
}
copyDir(path.join(ROOT, 'src', 'shots'), path.join(DIST, 'assets', 'shots'));
fs.copyFileSync(path.join(ROOT, 'src', 'style.css'), path.join(DIST, 'assets', 'style.css'));
fs.copyFileSync(path.join(ROOT, 'src', 'app.js'), path.join(DIST, 'assets', 'app.js'));
fs.writeFileSync(path.join(DIST, 'assets', 'money.js'), MONEY_JS);
fs.copyFileSync(path.join(ROOT, 'src', 'work.js'), path.join(DIST, 'assets', 'work.js'));
fs.copyFileSync(path.join(ROOT, 'src', 'favicon.svg'), path.join(DIST, 'favicon.svg'));
for (const f of ['favicon.ico', 'favicon-32.png', 'favicon-48.png', 'favicon-96.png', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'site.webmanifest', 'og-hero-en.png', 'og-hero-ar.png', 'og-hero-ar-eg.png']) {
  const p = path.join(ROOT, 'src', f);
  if (fs.existsSync(p)) fs.copyFileSync(p, path.join(DIST, f));
}

fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}/sitemap.xml\n`);
const urlEntries = Object.keys(routes).flatMap(route =>
  Object.values(languages).map(base => [
    '  <url>',
    '    <loc>' + SITE.url + base + route + '</loc>',
    ...linksFor(route).map(attrs => '    <xhtml:link ' + attrs + '/>'),
    '    <changefreq>monthly</changefreq>',
    '    <priority>' + (route ? '0.8' : '1.0') + '</priority>',
    '  </url>'
  ].join('\n'))
);
fs.writeFileSync(path.join(DIST, 'sitemap.xml'), [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  ...urlEntries,
  '</urlset>', ''
].join('\n'));

console.log('built', fs.readdirSync(DIST).join(', '));
