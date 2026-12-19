// Ctrl-X studio site builder
// Outputs static EN + AR pages into ./dist
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = path.dirname(new URL(import.meta.url).pathname);
const DIST = path.join(ROOT, 'dist');

const SITE = {
  domain: 'ctrl-x.tech',
  url: 'https://ctrl-x.tech',
  email: 'hello@ctrl-x.tech',
  year: new Date().getFullYear(),
};

/* cache-busting stamp for css/js, so the CDN edge never serves an old build */
const VER = (() => {
  try {
    const h = (f) => {
      const b = fs.readFileSync(path.join(ROOT, 'src', f));
      let x = 0x811c9dc5;
      for (let i = 0; i < b.length; i++) { x ^= b[i]; x = Math.imul(x, 0x01000193) >>> 0; }
      return x.toString(16).padStart(8, '0').slice(0, 6);
    };
    return h('style.css') + h('app.js') + h('work.js');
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
    return seg.replace(/Ctrl-X/g, `<span class="brand" dir="ltr">Ctrl${BRAND_SVG}</span>`);
  }).join('');
}

function wordmark(lang) {
  return `<a class="wm" href="${lang === 'ar' ? '/ar/' : '/'}" aria-label="Ctrl-X">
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
      ['/work/', 'Work'],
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
      h1: ['Cut the noise.', 'Ship the software.'],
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
    ticker: ['Websites', 'Internal systems', 'Mobile apps', 'Arabic + English', 'Egypt'],
    who: {
      label: '01 / Who it is for',
      title: 'For businesses that still run on paper, phone calls and one spreadsheet.',
      body: 'Clinics, restaurants, gyms, workshops, shops, schools, real-estate offices, salons. Wherever the work is booked, sold or tracked by hand, software pays for itself quickly.',
      chips: ['Clinics', 'Restaurants', 'Gyms', 'Workshops and factories', 'Shops', 'Schools', 'Real estate', 'Salons'],
    },
    services: {
      label: '02 / What we build',
      title: 'Why work with us?',
      intro: 'No logo in a day, no follower packages. Software, and the hosting it runs on.',
      items: [
        {
          n: '01',
          title: 'Websites',
          desc: 'A site that answers what a customer asks before they call: what you do, where you are, what it costs, how to book.',
          bullets: [
            'Company sites that open in under two seconds on a phone on 3G',
            'Booking, ordering and online payment through Paymob or Fawry',
            'Arabic and English, right to left done properly, not flipped at the end',
            'Set up so you show up when someone searches your name and your city',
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
    desc: 'Ctrl-X استوديو برمجيات في مصر. بنبني الموقع اللي عملاؤك بيوصلوا منه، والنظام اللي فريقك بيشتغل عليه، والتطبيق اللي في جيبهم. بالعربي والإنجليزي، بسعر ثابت بنتفق عليه قبل ما نبدأ.',
    nav: [
      ['/ar/work/', 'الشغل'],
      ['/ar/#services', 'الخدمات'],
      ['/ar/#process', 'الخطوات'],
      ['/ar/#faq', 'أسئلة'],
      ['/ar/contact/', 'تواصل'],
    ],
    navCta: 'ابدأ مشروعك',
    langLabel: 'EN',
    langAria: 'English version',
    hero: {
      eyebrow: 'استوديو برمجيات · مصر · عربي وإنجليزي',
      h1: ['اقطع الزيادة.', 'وابنِ اللي ينفع.'],
      lede: 'Ctrl-X بيبني الموقع اللي عملاؤك بيوصلوا منه، والنظام اللي فريقك بيشتغل عليه، والتطبيق اللي في جيبهم. بالعربي والإنجليزي، بسعر ثابت بنتفق عليه قبل ما نبدأ، ونفس الشخص بيرد عليك بعد التشغيل.',
      cta1: 'ابدأ مشروعك',
      cta2: 'شوف الشغل',
      intro: [
        'Ctrl-X بيبني الموقع اللي عملاؤك بيوصلوا منه، والنظام اللي فريقك بيشتغل عليه، والتطبيق اللي في جيبهم.',
        'بالعربي والإنجليزي، من الأول لآخر، مش ترجمة في الآخر.',
        'بسعر ثابت بنتفق عليه قبل ما نبدأ، ونفس الشخص بيرد عليك بعد التشغيل.',
      ],
      talk: 'اتكلم معانا!',
      trust: ['سعر ثابت قبل ما نبدأ', 'الدومين والكود ملكك', 'بتتكلم مع اللي هيبني الشغل، مش مبيعات'],
    },
    ticker: ['مواقع', 'أنظمة داخلية', 'تطبيقات موبايل', 'عربي وإنجليزي', 'مصر'],
    who: {
      label: '01 / لمين',
      title: 'للشركات اللي لسه شغالة بالورق والتليفون وشيت واحد.',
      body: 'عيادات، مطاعم، جيمات، ورش ومصانع، محلات، مدارس، مكاتب عقارات، صالونات. أي شغل بيتحجز أو بيتباع أو بيتسجل بالإيد، البرمجة بتوفر فيه وقت وفلوس بسرعة.',
      chips: ['عيادات', 'مطاعم', 'جيمات', 'ورش ومصانع', 'محلات', 'مدارس', 'عقارات', 'صالونات'],
    },
    services: {
      label: '02 / بنبني إيه',
      title: 'تشتغل معانا ليه؟',
      intro: 'مفيش لوجو في يوم ولا باكدجات متابعين. برمجيات، والاستضافة اللي بتشغّلها.',
      items: [
        {
          n: '01',
          title: 'مواقع',
          desc: 'موقع بيجاوب على اللي العميل بيسأله قبل ما يتصل: بتعملوا إيه، فين، بكام، وإزاي يحجز.',
          bullets: [
            'مواقع شركات بتفتح في أقل من ثانيتين على موبايل بشبكة 3G',
            'حجز وطلب ودفع أونلاين عن طريق Paymob أو فوري',
            'عربي وإنجليزي، والاتجاه من اليمين لليسار متظبط من الأول مش معكوس في الآخر',
            'متظبط عشان تظهر لما حد يدوّر على اسمك واسم مدينتك',
          ],
        },
        {
          n: '02',
          title: 'أنظمة داخلية',
          desc: 'شاشة واحدة بدل الشيت والدفتر وجروب الواتساب.',
          bullets: [
            'حجوزات وأوردرات ومخزون وورديات وفواتير وبيانات عملاء في مكان واحد',
            'لوحة تحكم المدير يشغّلها من موبايله، مش من كمبيوتر المكتب بس',
            'صلاحيات، كل واحد يشوف الجزء بتاعه هو بس',
            'تقارير تتصدّر وتتسلم للمحاسب',
          ],
        },
        {
          n: '03',
          title: 'تطبيقات موبايل',
          desc: 'آيفون وأندرويد على نفس النظام، فالمكتب والشارع بيشوفوا نفس الأرقام.',
          bullets: [
            'تطبيق للعميل فيه تسجيل دخول وإشعارات ودفع جوه التطبيق',
            'تطبيقات للمندوبين والفنيين والفرق اللي في الشارع',
            'رفع المتاجر علينا: آبل وجوجل والورق اللي بينهم',
            'كود واحد لما يكون منطقي، وnative لما يفرق فعلاً',
          ],
        },
      ],
    },
    statement: 'Ctrl-X بيبني الموقع اللي عملاؤك بيوصلوا منه، والنظام اللي فريقك بيشتغل عليه، والتطبيق اللي في جيبهم.',
    contactPage: {
      title: 'قول لنا محتاج إيه.',
      lede: 'سطر واحد كفاية. اللي هيبني الشغل هو اللي بيقرا الرسالة، مش سيلز.',
      chips: ['موقع', 'نظام داخلي', 'تطبيق موبايل', 'حاجة تانية'],
      chipsLabel: 'الموضوع إيه؟',
      fields: { name: 'الاسم', phone: 'الموبايل أو واتساب', email: 'الإيميل', business: 'اسم الشركة', message: 'الشركة بتعمل إيه، ومحتاج إيه' },
      submit: 'ابعت',
      sending: 'بيتبعت…',
      sent: 'وصلت. رسالتك عند اللي هيبني الشغل.',
      failed: 'الرسالة مبعتتش.',
      fallback: 'اكتب على hello@ctrl-x.tech وهتوصل.',
      asideTitle: 'بيحصل إيه بعد كده',
      aside: [
        'الرسالة بتوصل لإيميل واحد، بيقراه اللي هيبني الشغل.',
        'مكالمة تلاتين دقيقة نفهم فيها الشركة، مش عشان نبيع.',
        'سكوب مكتوب وسعر واحد قبل ما أي حاجة تبدأ.',
      ],
      directLabel: 'أو اكتب لنا على طول',
    },
    work: {
      label: '03 / الشغل',
      tag: 'حجز ملاعب بادل وكورة · مصر · بالعربي الأول',
      rows: [
        ['موقع الحجز', 'اللاعب يفتح صفحة الملعب، يشوف المواعيد المتاحة والسعر والشروط، ويحجز في تلات لمسات من الموبايل. بالعربي من أول شاشة.'],
        ['لوحة إدارة الملعب', 'الملاعب والأسعار والحجوزات والإغلاقات في مكان واحد، والاستقبال يبطل يمشي يومه على رسايل واتساب ودفتر ورقي.'],
        ['عربي وإنجليزي', 'الاتنين مكتوبين كلغة أولى، من اليمين للشمال من الأول، مش ترجمة اتلزقت في الآخر.'],
      ],
      heading: 'الشغل.',
      kicker: 'شغال في البرودكشن',
      title: 'تقسيمة: حجز ملاعب الكورة والبادل من الأول للآخر.',
      body: 'تلات منتجات على API واحد: تطبيق للاعب على آيفون وأندرويد، لوحة تحكم لمدير الملعب، وغرفة تحكم للإدارة. وكل ملعب بياخد موقع باسمه على subdomain خاص بيه، بيتولّد من نفس البيانات اللي التطبيق بيقراها. دفع بالكارت والمحفظة، عربي وإنجليزي، إشعارات جوه التطبيق، وفحص للصور وقت الرفع.',
      facts: [
        ['3', 'منتجات على API واحد'],
        ['AR/EN', 'في كل المنتج'],
        ['Live', 'شغال في البرودكشن'],
        ['2026', 'اتصمم واتبنى'],
      ],
      link: 'ta2sema.com',
      linkHref: 'https://ta2sema.com',
      case2: {
        n: '02',
        name: 'Greek Films',
        tag: 'أفراح وحفلات · موقع أفلام',
        still: '/assets/media/work/greek-films.webp',
        facts: [
          ['الريل', 'كل شغل جديد بينزل عليه أول ما يخلص.', 'line'],
          ['CMS', 'الاستوديو بيعدّلها بنفسه'],
        ],
        rows: [
          ['الريل', 'الأفلام بتفتح على كامل الشاشة ورا الفهرس. الزائر بيوصل على مشهد متحرك، وبعدها بيختار فرح بالاسم والسنة.'],
          ['الصور', 'حيطة صور للمشاهد اللي الفيلم بيسيبها برة، عشان المكان يتقيّم قبل ما حد يقعد يتفرج على فيلم.'],
          ['ناحية صاحب الاستوديو', 'أدمن صغير وراه. الاستوديو بيعدّل قايمة الأفلام والصور بنفسه، من غير كود.'],
        ],
        link: 'ctrl-x.tech/films',
        href: '/films/',
      },
      note: 'شغل بيتنا. منتجنا إحنا، فالكود بتاعنا نقدر نعرضه.',
      challengeTitle: 'التحدي',
      challenge: 'منتج واحد لازم يخدم تلات جماهير في نفس الوقت: اللاعب اللي بيحجز الملعب، مدير الملعب اللي بيدير الجدول، والإدارة اللي بتراقب الشبكة كلها.',
      implTitle: 'اللي بنيناه',
      impl: 'API واحد ورا التلاتة. كل ملعب بياخد موقعه بيتولّد من نفس البيانات اللي التطبيق بيقراها، بدفع بالكارت والمحفظة، عربي وإنجليزي، إشعارات جوه التطبيق، وفحص للصور وقت الرفع.',
    },
    homeWork: {
      title: 'الشغل.',
      line: 'الشغل ليه صفحة لوحده: منصة الحجز بتاعة تقسيمة، وموقع استوديو أفلام أفراح.',
      cta: 'شوف الشغل',
    },
    workPage: {
      label: '02 / الشغل',
      title: 'الشغل، شغال.',
      lede: 'كل واحدة موقع حقيقي تقدر تفتحه. الكارت بيقول هو إيه واتعمل إزاي؛ واللينك واخدك لهناك.',
      back: 'رجوع للبداية',
      selected: {
        title: 'شغل مختار.',
        items: [
          ['ta2sema', 'منصة حجز ملاعب. تطبيق آيفون وأندرويد، ولوحة مدير الملعب اللي بيمشي بيها يومه.', [
            ['/assets/media/work/ta2sema-play.webp', 'شاشة اللعب في تطبيق تقسيمة'],
            ['/assets/media/work/ta2sema-profile.webp', 'شاشة الحساب في تطبيق تقسيمة'],
          ], '/ar/work/ta2sema/'],
          ['Ulmira', 'موظفين بالذكاء الاصطناعي، الشركة بتوظّفهم بدل ما تعيّن ناس.', []],
          ['RivalHistory', 'متابعة المنافسين كخدمة.', []],
          ['Ordis', 'أداة جدولة للمصانع.', []],
        ],
      },
    },
    process: {
      label: '04 / الخطوات',
      title: 'أربع خطوات، من غير مفاجآت.',
      intro: 'كل مشروع بيمشي بنفس الطريقة. بتعرف دايمًا بيحصل إيه الأسبوع ده وبيكلف كام.',
      steps: [
        ['مكالمة 30 دقيقة', 'إنت تقول لنا الشركة بتعمل إيه وفين الوجع. إحنا نقول لك البرمجة تحل إيه ومش تحل إيه. مجانًا، وبنقول لأ لما الرد يكون لأ.'],
        ['سكوب مكتوب وسعر ثابت', 'هيتعمل إيه، بكام، وهلاقي إمتى. بنتفق قبل ما حد يبدأ. مفيش مفاجآت في الآخر.'],
        ['تنفيذ على أسابيع', 'كل أسبوع لينك تشوف فيه اللي خلص. أي غلط بيتصلح في نفس الأسبوع، مش بيتكتشف في الآخر.'],
        ['التشغيل بعد كده علينا', 'بنحطّه على الدومين بتاعك، بنشغّله، بنعمله باك أب كل ليلة، وبنرد لما يحصل مشكلة.'],
      ],
    },
    faq: {
      label: '05 / أسئلة',
      title: 'الأسئلة اللي بتتسأل قبل أي مشروع.',
      items: [
        ['الموقع بيتكلف كام؟', 'على حسب هو لازم يعمل إيه، ومش هنجاوب برقم من دماغنا عشان نكسب المكالمة. بتاخد رقم واحد مكتوب قبل ما أي حاجة تبدأ، ومش بيتحرك إلا لو إنت طلبت حاجة جديدة.'],
        ['بياخد وقت قد إيه؟', 'موقع شركة أسابيع مش شهور. النظام أو التطبيق بياخد وقت أطول، لأن في ناس أكتر وحالات أكتر لازم تتظبط. والتاريخ بتاخده مع السعر.'],
        ['الشغل بتاعي ولا بتاعكم؟', 'بتاعك. الدومين والكود والحسابات باسمك من أول يوم. لو حبيت تنقل لفريق تاني، مفيش حاجة متمسكة فيك.'],
        ['مين اللي بيعمل الشغل فعلاً؟', 'فريق واحد من أول مكالمة لآخر تعديل. مفيش تسليم لحد تاني بعد ما تدفع، ومفيش حد في النص بينك وبين اللي بيكتب الكود.'],
        ['وبعد التشغيل؟', 'التعديلات اللي بعد الإطلاق داخلة في السعر. بعد كده إنت تختار: مبلغ شهري بنشغّل ونتابع، أو تدفع على اللي محتاجه وقت ما تحتاجه.'],
        ['عندي موقع قديم، تنفعوا تشتغلوا عليه؟', 'ساعات. لو بطيء أو بايظ من جوه، إعادة البناء بتبقى أرخص من الترقيع. هنقولك أنهي واحد قبل ما تدفع أي حاجة.'],
      ],
    },
    contact: {
      label: '06 / تواصل',
      title: 'قول لنا شركتك بتعمل إيه.',
      lede: 'سطر واحد كفاية للبداية. اللي هيبني الشغل هو اللي بيرد عليك.',
      fields: {
        name: 'الاسم',
        business: 'اسم الشركة',
        phone: 'رقم الموبايل أو واتساب',
        need: 'محتاج إيه',
        message: 'سطر عن الشركة',
      },
      options: ['موقع', 'نظام داخلي', 'تطبيق موبايل', 'مش متأكد لسه'],
      submit: 'ابعت',
      sending: 'بيتبعت…',
      sent: 'وصلت. اللي هيبني الشغل هيرد عليك.',
      failed: 'البعت متمش. اكتب لنا على hello@ctrl-x.tech.',
      direct: 'أو اكتب لنا على طول:',
      next: [
        ['01', 'تبعت سطر'],
        ['02', 'اللي هيبني الشغل هو اللي بيرد عليك'],
        ['03', 'مكالمة 30 دقيقة'],
        ['04', 'سكوب مكتوب وسعر'],
      ],
    },
    footer: {
      tagline: 'استوديو برمجيات، مصر. عربي وإنجليزي.',
      rights: 'كل الحقوق محفوظة.',
    },
    notfound: {
      title: 'الصفحة دي اتقطعت.',
      body: 'مفيش حاجة هنا. الشغل في الصفحة الرئيسية.',
      cta: 'ارجع من الأول',
    },
  },
};

/* ------------------------------------------------------------------ */
/* Page                                                               */
/* ------------------------------------------------------------------ */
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
    label: '01 / الشغل / تقسيمة',
    docTitle: 'تقسيمة: حجز ملاعب في المنصورة',
    title: 'نظام حجز ملاعب، شغال في المنصورة.',
    lede: 'تقسيمة منتجنا احنا. تطبيق للاعب على آيفون وأندرويد، ولوحة بيمشي بيها مدير الملعب يومه، وصفحة لكل ملعب.',
    back: 'كل الشغل',
    facts: [
      ['شغال', 'في المنصورة'],
      ['آيفون + أندرويد', 'تطبيق اللاعب'],
      ['عربي / إنجليزي', 'في المنتج كله'],
      ['API واحدة', 'التطبيق واللوحات وصفحات الملاعب'],
    ],
    problem: {
      title: 'المشكلة',
      body: 'حجز ملعب كورة في المنصورة بيمشي على مكالمات وواتساب. اللاعب بيكلم كام ملعب لحد ما يلاقي ساعة فاضية. والملعب بيكتب يومه في دفتر وفي رسايل، فالساعة الواحدة بتتوعد مرتين ومحدش بيعرف غير لما العربية تلاقي عربية تانية على البوابة.',
    },
    built: {
      title: 'اللي عملناه',
      items: [
        ['تطبيق اللاعب', 'آيفون وأندرويد. الملاعب والمواعيد الفاضية والسعر والشروط، والحجز في كام لمسة. بالعربي من أول شاشة.'],
        ['لوحة الملعب', 'يوم الملعب في مكان واحد: الملاعب والمواعيد والأسعار والحجوزات والإغلاقات.'],
        ['لوحة الأدمن', 'ناحية المشغّل: الملاعب والرياضات والموظفين والصلاحيات وسجل الحركة.'],
        ['ماتشات تقسيمة', 'اللاعب اللي جاي لوحده بيدخل ماتش ويتوزع على فريق متوازن.'],
        ['صفحة لكل ملعب', 'كل ملعب ليه موقعه على عنوانه، مبني من نفس البيانات اللي التطبيق بيقراها.'],
      ],
    },
    day: {
      title: 'اليوم بيمشي إزاي',
      steps: [
        ['اللاعب يشوف', 'يفتح التطبيق، يختار الملعب، ويشوف الساعات اللي لسه فاضية النهاردة واللي بعده.'],
        ['يحجز الساعة', 'يختار الساعة ويحجز. الملعب هو اللي بيحدد الشروط واللي بيتطلب مقدمًا.'],
        ['الملعب يشوف', 'الحجز يظهر في لوحة المدير على نفس الملعب والساعة، فالاستقبال مش بيكتبه في مكان تاني.'],
        ['الصفحة تتابع', 'صفحة الملعب العلنية بتعلّم الساعة إنها محجوزة، لأنها بتقرا نفس الحجوزات.'],
        ['الساعات الفاضية تتملي', 'اللاعب لوحده بيدخل ماتش تقسيمة والفريقين بيتوازنوا عليه.'],
      ],
    },
    status: {
      title: 'واقفين فين',
      body: 'شغال في المنصورة على ta2sema.com. ملعب الأبطال بيحجز عليه، على صفحته champions.ta2sema.com.',
    },
    shots: {
      venue: 'صفحة الملعب: الملاعب والمواعيد والساعات الفاضية النهاردة.',
      slots: 'الساعات الفاضية على صفحة الملعب، والسعر على كل ملعب.',
      app: 'تطبيق اللاعب: الملاعب والساعات اللي لسه فاضية.',
      profile: 'تطبيق اللاعب: الحساب والمحفظة واللي اللاعب حجزه.',
    },
    links: [['ta2sema.com', 'https://ta2sema.com'], ['champions.ta2sema.com', 'https://champions.ta2sema.com/']],
    venueShot: '/assets/media/work/ta2sema-venue-ar.webp',
    slotsShot: '/assets/media/work/ta2sema-slots-ar.webp',
  },
};

function page(t) {
  const alt = t.lang === 'en' ? 'ar' : 'en';
  const altUrl = t.lang === 'en' ? `${SITE.url}/ar/` : `${SITE.url}/`;
  const selfUrl = t.lang === 'en' ? `${SITE.url}/` : `${SITE.url}/ar/`;
  const ogImage = (t.lang === 'en' ? `${SITE.url}/og.png` : `${SITE.url}/og-ar.png`) + `?v=${VER}`;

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
  const bandItems = bandCopy + bandCopy;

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
<meta property="og:image:alt" content="${esc(t.hero.h1[0])} ${esc(t.hero.h1[1])}">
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
<a class="skip" href="#main">${t.lang === 'en' ? 'Skip to content' : 'تخطَّ إلى المحتوى'}</a>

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
        <h1 class="hero-h1" data-rv>${esc(t.hero.h1[0])}<br>${redLast(t.hero.h1[1])}</h1>
        <div class="hero-mark" aria-hidden="true">${xSvg('hero-x', '', 'var(--paper)')}</div>
      </div>
      <div class="hero-foot" data-rv style="--i:1">
        <div class="hero-talk">
          <span class="hero-talk-lbl">${t.lang === 'en' ? "Let's talk" : 'تواصل معنا'}</span>
          <a href="mailto:${SITE.email}">${SITE.email}</a>
        </div>
        <a class="scroll-pill" href="#work">${esc(t.hero.cta2)} <span aria-hidden="true">↓</span></a>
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

  <section class="section" id="work">
    <div class="wrap">
      <div class="sec-head">
        <h2 data-rv>${esc(t.homeWork.title)}</h2>
      </div>
      <p class="sec-intro" data-rv style="--i:1">${esc(t.homeWork.line)}</p>
      <a class="pill-btn" href="${t.lang === 'en' ? '/work/' : '/ar/work/'}" data-rv style="--i:2">${esc(t.homeWork.cta)} <span class="arr" aria-hidden="true">↗</span></a>
    </div>
  </section>

  <section class="section" id="services">
    <div class="wrap">
      <div class="sec-head">
        <h2 data-rv>${redLast(t.services.title)}</h2>
      </div>
      <p class="sec-intro" data-rv style="--i:1">${esc(t.services.intro)}</p>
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
        <h2>${redLast(t.hero.talk)}</h2>
        <p class="talk-line">${t.lang === 'en' ? 'One call, thirty minutes, no deck.' : 'مكالمة واحدة، تلاتين دقيقة، من غير عروض.'}</p>
        <a class="pill-btn pill-btn-solid pill-btn-wide" href="mailto:${SITE.email}">${SITE.email} <span class="arr" aria-hidden="true">↗</span></a>
      </div>
    </div>
  </section>

  <section class="contact">
    <div class="wrap">
      <h2 data-rv>${redLast(t.contact.title)}</h2>
      <form class="form" id="form" data-email="${SITE.email}" data-ok="${esc(t.contact.sent)}" data-fail="${esc(t.contact.failed)}" data-sending="${esc(t.contact.sending)}" novalidate>
        <div class="f-row">
          <label class="f">
            <input type="text" name="name" placeholder="${esc(t.contact.fields.name)}" autocomplete="name" required aria-label="${esc(t.contact.fields.name)}">
          </label>
          <label class="f">
            <input type="text" name="business" placeholder="${esc(t.contact.fields.business)}" autocomplete="organization" aria-label="${esc(t.contact.fields.business)}">
          </label>
        </div>
        <div class="f-row">
          <label class="f">
            <input type="tel" name="phone" placeholder="${esc(t.contact.fields.phone)}" inputmode="tel" autocomplete="tel" required aria-label="${esc(t.contact.fields.phone)}">
          </label>
          <label class="f">
            <select name="need" aria-label="${esc(t.contact.fields.need)}">${options}</select>
          </label>
        </div>
        <label class="f">
          <textarea name="message" rows="4" placeholder="${esc(t.contact.fields.message)}" aria-label="${esc(t.contact.fields.message)}"></textarea>
        </label>
        <input type="text" name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
        <div class="f-foot">
          <button class="pill-btn pill-btn-solid" type="submit">${esc(t.contact.submit)}</button>
        </div>
        <p class="f-sent mono" id="fsent" role="status" hidden></p>
      </form>
      <p class="direct" data-rv>${esc(t.contact.direct)} <a href="mailto:${SITE.email}">${SITE.email}</a></p>
    </div>
  </section>
</main>

<footer class="footer">
  <div class="wrap footer-in">
    <span>© ${SITE.year} Ctrl-X · ${esc(t.footer.rights)}</span>
    <div class="footer-links">
      <a href="mailto:${SITE.email}">${SITE.email}</a>
      <a href="${t.work.linkHref}" target="_blank" rel="noopener">ta2sema.com</a>
      <a href="${t.otherHref}" hreflang="${alt}">${t.lang === 'en' ? 'العربية' : 'English'}</a>
    </div>
  </div>
</footer>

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
      <a href="mailto:${SITE.email}">${SITE.email}</a>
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
<a class="skip" href="#main">${t.lang === 'en' ? 'Skip to content' : 'تخطى للمحتوى'}</a>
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
    <p class="cp-back"><a href="${t.lang === 'en' ? '/work/' : '/ar/work/'}"><span aria-hidden="true">←</span> ${esc(c.back)}</a></p>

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
      <a href="mailto:${SITE.email}">${SITE.email}</a>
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
  <a class="wm" href="${t.lang === 'ar' ? '/ar/' : '/'}" aria-label="Ctrl-X"><span class="wm-txt">Ctrl</span>${xSvg('wm-x', '', 'currentColor', true)}</a>
  <h1>${esc(t.notfound.title)}</h1>
  <p>${esc(t.notfound.body)}</p>
  <a class="btn" href="${t.lang === 'ar' ? '/ar/' : '/'}">${esc(t.notfound.cta)}</a>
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
<link rel="canonical" href="${SITE.url}${t.lang === 'en' ? '/contact/' : '/ar/contact/'}">
<link rel="alternate" hreflang="${alt}" href="${SITE.url}${t.lang === 'en' ? '/ar/contact/' : '/contact/'}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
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
      <form class="cp-form" id="cform" data-ok="${esc(cp.sent)}" data-fail="${esc(cp.failed)}" data-sending="${esc(cp.sending)}" data-fallback="${esc(cp.fallback)}" data-email="${SITE.email}" novalidate>
        <fieldset class="cp-chips">
          <legend>${esc(cp.chipsLabel)}</legend>
            ${chips}
        </fieldset>
        <div class="f-row">
          <label class="f"><input type="text" name="name" placeholder="${esc(cp.fields.name)}" autocomplete="name" required aria-label="${esc(cp.fields.name)}"></label>
          <label class="f"><input type="tel" name="phone" placeholder="${esc(cp.fields.phone)}" inputmode="tel" autocomplete="tel" required aria-label="${esc(cp.fields.phone)}"></label>
        </div>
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
          <a href="mailto:${SITE.email}">${SITE.email}</a>
        </div>
      </aside>
    </div>
  </div>
</main>

<footer class="footer">
  <div class="wrap footer-in">
    <span>© ${SITE.year} Ctrl-X · ${esc(t.footer.rights)}</span>
    <div class="footer-links">
      <a href="mailto:${SITE.email}">${SITE.email}</a>
      <a href="${t.otherHref}" hreflang="${alt}">${t.lang === 'en' ? 'العربية' : 'English'}</a>
    </div>
  </div>
</footer>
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

fs.writeFileSync(path.join(DIST, 'index.html'), brandize(page(C.en)));
fs.writeFileSync(path.join(DIST, 'ar', 'index.html'), brandize(page(C.ar)));
fs.mkdirSync(path.join(DIST, 'contact'), { recursive: true });
fs.mkdirSync(path.join(DIST, 'ar', 'contact'), { recursive: true });
fs.writeFileSync(path.join(DIST, 'contact', 'index.html'), brandize(contactPage(C.en)));
fs.writeFileSync(path.join(DIST, 'ar', 'contact', 'index.html'), brandize(contactPage(C.ar)));
fs.mkdirSync(path.join(DIST, 'work'), { recursive: true });
fs.mkdirSync(path.join(DIST, 'ar', 'work'), { recursive: true });
fs.writeFileSync(path.join(DIST, 'work', 'index.html'), brandize(workPage(C.en)));
fs.writeFileSync(path.join(DIST, 'ar', 'work', 'index.html'), brandize(workPage(C.ar)));
fs.mkdirSync(path.join(DIST, 'work', 'ta2sema'), { recursive: true });
fs.mkdirSync(path.join(DIST, 'ar', 'work', 'ta2sema'), { recursive: true });
fs.writeFileSync(path.join(DIST, 'work', 'ta2sema', 'index.html'), brandize(casePage(C.en)));
fs.writeFileSync(path.join(DIST, 'ar', 'work', 'ta2sema', 'index.html'), brandize(casePage(C.ar)));
fs.writeFileSync(path.join(DIST, '404.html'), brandize(notFound(C.en)));
fs.writeFileSync(path.join(DIST, 'ar', '404.html'), brandize(notFound(C.ar)));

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
fs.copyFileSync(path.join(ROOT, 'src', 'work.js'), path.join(DIST, 'assets', 'work.js'));
fs.copyFileSync(path.join(ROOT, 'src', 'favicon.svg'), path.join(DIST, 'favicon.svg'));
for (const f of ['favicon.ico', 'favicon-32.png', 'favicon-48.png', 'favicon-96.png', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'site.webmanifest', 'og.png', 'og-ar.png']) {
  const p = path.join(ROOT, 'src', f);
  if (fs.existsSync(p)) fs.copyFileSync(p, path.join(DIST, f));
}

fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}/sitemap.xml\n`);

fs.writeFileSync(
  path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <url>
    <loc>${SITE.url}/</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${SITE.url}/"/>
    <xhtml:link rel="alternate" hreflang="ar" href="${SITE.url}/ar/"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE.url}/"/>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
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
    <loc>${SITE.url}/work/ta2sema/</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${SITE.url}/work/ta2sema/"/>
    <xhtml:link rel="alternate" hreflang="ar" href="${SITE.url}/ar/work/ta2sema/"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE.url}/work/ta2sema/"/>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>${SITE.url}/ar/work/ta2sema/</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${SITE.url}/work/ta2sema/"/>
    <xhtml:link rel="alternate" hreflang="ar" href="${SITE.url}/ar/work/ta2sema/"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE.url}/work/ta2sema/"/>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>${SITE.url}/contact/</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${SITE.url}/contact/"/>
    <xhtml:link rel="alternate" hreflang="ar" href="${SITE.url}/ar/contact/"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE.url}/contact/"/>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>${SITE.url}/ar/contact/</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${SITE.url}/contact/"/>
    <xhtml:link rel="alternate" hreflang="ar" href="${SITE.url}/ar/contact/"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE.url}/contact/"/>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>${SITE.url}/ar/</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${SITE.url}/"/>
    <xhtml:link rel="alternate" hreflang="ar" href="${SITE.url}/ar/"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE.url}/"/>
    <changefreq>monthly</changefreq>
    <priority>0.9</priority>
  </url>
</urlset>
`
);

console.log('built', fs.readdirSync(DIST).join(', '));
