/* ==========================================================
   หน้าแรกสไตล์ Cinematic Scrapbook (อ้างอิง example.html)
   ใช้ GSAP + ScrollTrigger (ถ้าโหลดไม่ได้หรือลดแอนิเมชัน จะใช้โหมด .static)
   ========================================================== */
window.Huachuea = window.Huachuea || {};

(function (app) {
  const SITE = {
    name: 'หัวเชื้อสตูดิโอ',
    signature: 'Huachuea',
    role: 'เราไม่ได้แค่สร้างคอนเทนต์ แต่เราสร้างเรื่องราวในแบบของเราเอง',
    statement: 'ทุกกิจกรรมมีเรื่องราว ทุกเรื่องราวมีพวกเรา',
    about: 'กลุ่มเพื่อนที่รวมตัวกันสร้างผลงานสื่อและความบันเทิง จะเดินทาง ทำอาหาร ลองของใหม่ แข่งกัน หรือเรื่องธรรมดาในแต่ละวัน ก็เป็นเรื่องเล่าได้หมด คำว่า “หัวเชื้อ” คือจุดตั้งต้นของเรื่องราวที่ไม่มีที่สิ้นสุด',
    cta: 'มาสร้างเรื่องราวด้วยกันไหม',
    portrait: 'assets/images/hero/portrait.jpg',
    portraitFallback: 'assets/images/logo.png',
    storyPhoto: 'assets/images/story/story.jpg',
    quotePhoto: 'assets/images/story/quote.jpg',
    servicesPhoto: 'assets/images/story/services.jpg',
    stats: [
      ['5', 'สมาชิกหลัก'],
      ['5', 'หมวดคอนเทนต์'],
      ['4', 'ช่องทาง']
    ],
    works: [
      {
        title: 'เดินป่าเชียงใหม่ ห้วยตึงเฒ่า–ขุนช่างเคี่ยน',
        src: 'assets/images/works/work-01.jpg',
        youtubeId: 'L9qWA4I1zug',
        youtubeEmbed: 'https://www.youtube.com/embed/L9qWA4I1zug?si=6H_7MuKxTNVtCUyE'
      },
      {
        title: 'เทศกาลโคมแสนดวง ลำพูน 2569',
        src: 'assets/images/works/work-02.jpg',
        youtubeId: '_vWcQmbrqQU',
        youtubeEmbed: 'https://www.youtube.com/embed/_vWcQmbrqQU?si=G5SThOcvwFslX-zm'
      },
      {
        title: 'การวิ่งครั้งนี้…จะไม่เหมือนเดิม',
        src: 'assets/images/works/work-03.jpg',
        youtubeId: 'EmkRGRXJguc',
        youtubeEmbed: 'https://www.youtube.com/embed/EmkRGRXJguc?si=GMe8_6Ly35UtMOsN'
      },
      {
        title: 'ขึ้นเขา EP.2 ผาม้าพยศ',
        src: 'assets/images/works/work-04.jpg',
        youtubeId: '5L8Fvuc9qvY',
        youtubeEmbed: 'https://www.youtube.com/embed/5L8Fvuc9qvY?si=VG9NB-KfLIOteCDc'
      },
      {
        title: 'ตอนใหม่ เร็ว ๆ นี้',
        isTeaser: true,
        teaserLabel: 'ตอนใหม่ เร็ว ๆ นี้',
        teaserTitle: 'ทริปลับล่าสุด',
        teaserAction: 'กดเพื่อเปิดดูคำใบ้',
        clueCoords: '17.80°N, 98.43°E',
        clueText: 'ทางไกล ดอยสูง อากาศหนาว',
        clueNote: 'เจอกันเร็ว ๆ นี้ บน YouTube '
      }
    ],
    services: [
      ['Adventure', 'เดินป่า ท่องเที่ยวธรรมชาติ สำรวจที่ใหม่'],
      ['Lifestyle', 'ทำอาหาร กินเที่ยว กิจกรรมกับเพื่อน'],
      ['Challenge', 'เกมแข่งขัน ภารกิจแปลกใหม่ บทลงโทษสุดฮา'],
      ['Activity', 'ออกกำลังกาย ลองสิ่งที่ไม่เคยทำ ท้าขีดจำกัด'],
      ['Entertainment', 'เรื่องตลก เรื่องลึกลับชวนขนลุก โมเมนต์ธรรมชาติ']
    ],
    brands: ['Instagram', 'Facebook', 'YouTube', 'TikTok', 'Same Stories'],
    crew: [
      ['ไก่', 'เงียบ จริงจัง ขี้กลัว แต่เป็นตัวเปิดประเด็น'],
      ['เสือ', 'กวน เงียบ ชอบลุย'],
      ['หมี', 'พูดเก่ง ฮา ลุย มีรอยยิ้มอันตราย'],
      ['มอส', 'ตัวเปิดประเด็น กวน ฮา ตบมุกเก่ง'],
      ['อาม', 'เงียบ กวน ฮา จริงจัง ได้พูดเมื่อไหร่ตบมุกตลอด']
    ],
    socials: [
      ['Instagram', 'https://www.instagram.com/huachuea.studio'],
      ['Facebook', 'https://www.facebook.com/huachuea.studio'],
      ['YouTube', 'https://www.youtube.com/@huachuea.studio'],
      ['TikTok', 'https://www.tiktok.com/@huachuea.studio']
    ],
    steps: [
      ['Content Planning', 'วางแผนและคิดไอเดีย'],
      ['Production', 'ถ่ายทำและดำเนินรายการ'],
      ['Video Editing', 'ตัดต่อและเรียบเรียงเรื่องราว'],
      ['Graphic Design', 'ออกแบบภาพและสื่อประชาสัมพันธ์'],
      ['Social Media', 'ดูแลช่องทางออนไลน์'],
      ['Channel Management', 'จัดการและเผยแพร่ผลงาน']
    ]
  };

  function ph(label, bg) {
    bg = bg || '#14235a';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900"><rect width="100%" height="100%" fill="${bg}"/><rect x="40" y="40" width="1520" height="820" fill="none" stroke="#ffbd0b" stroke-width="8" stroke-dasharray="30 24"/><text x="800" y="475" text-anchor="middle" font-family="Anuphan,sans-serif" font-size="76" font-weight="700" fill="#faf8f0">${label}</text></svg>`;
    return 'data:image/svg+xml,' + encodeURIComponent(svg);
  }

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }

  function setBrandText(node, text) {
    const parts = text.split(/(หัวเชื้อ\s*สตูดิโอ)/g);
    node.replaceChildren(...parts.map(part => {
      if (/^หัวเชื้อ\s*สตูดิโอ$/.test(part)) {
        return el('span', 'brand-name', part);
      }
      return document.createTextNode(part);
    }));
  }

  function media(src, label, youtubeId) {
    if (/\.(mp4|webm)$/i.test(src)) {
      const v = el('video');
      Object.assign(v, { src, muted: true, loop: true, playsInline: true, preload: 'metadata' });
      return v;
    }
    const i = el('img');
    i.alt = label || '';
    const ytThumb = youtubeId ? `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg` : '';
    const fallbackToPh = () => {
      i.onerror = null;
      i.src = ph(label);
    };
    if (src) {
      i.onerror = () => {
        if (ytThumb) {
          i.onerror = fallbackToPh;
          i.src = ytThumb;
        } else {
          fallbackToPh();
        }
      };
      i.src = src;
    } else if (ytThumb) {
      i.onerror = fallbackToPh;
      i.src = ytThumb;
    } else {
      i.src = ph(label);
    }
    return i;
  }

  function teaserCard(w) {
    const wrap = el('div', 'pf-teaser');
    wrap.setAttribute('role', 'button');
    wrap.setAttribute('tabindex', '0');
    wrap.setAttribute('aria-pressed', 'false');
    wrap.setAttribute('aria-label', w.teaserLabel + ' — ' + w.teaserAction);

    const inner = el('div', 'pf-teaser-inner');

    const front = el('div', 'pf-teaser-face pf-teaser-front');
    front.append(
      el('span', 'pf-teaser-label', w.teaserLabel),
      el('h3', 'pf-teaser-title', w.teaserTitle),
      el('span', 'pf-teaser-cta', w.teaserAction)
    );

    const back = el('div', 'pf-teaser-face pf-teaser-back');
    const note = el('p', 'pf-teaser-note');
    note.append(document.createTextNode(w.clueNote), el('span', 'brand-name', 'หัวเชื้อสตูดิโอ'));
    back.append(
      el('span', 'pf-teaser-coords', w.clueCoords),
      el('h3', 'pf-teaser-clue', w.clueText),
      note,
      el('span', 'pf-teaser-close', 'กดอีกครั้งเพื่อปิด')
    );

    inner.append(front, back);
    wrap.append(inner);

    const toggle = () => {
      const flipped = wrap.classList.toggle('is-flipped');
      wrap.setAttribute('aria-pressed', String(flipped));
    };
    wrap.onclick = toggle;
    wrap.onkeydown = e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle();
      }
    };
    return wrap;
  }

  function youtubeFrame(w) {
    const f = document.createElement('iframe');
    f.src = w.youtubeEmbed;
    f.title = w.title;
    f.loading = 'lazy';
    f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.allowFullscreen = true;
    f.setAttribute('frameborder', '0');
    return f;
  }

  let animated = false;

  app.initPortfolio = function () {
    const root = document.getElementById('view-home');
    if (!root) return;

    root.querySelectorAll('[data-t]').forEach(e => {
      const val = SITE[e.dataset.t] || '';
      if (e.dataset.t === 'name') {
        if (e.closest('#pf-hero')) {
          const line1 = el('span', 'brand-name pf-name-line', 'หัวเชื้อ');
          const line2 = el('span', 'brand-name pf-name-line', 'สตูดิโอ');
          e.replaceChildren(line1, line2);
        } else {
          setBrandText(e, val);
        }
      } else if (e.dataset.t === 'role') {
        setBrandText(e, val);
      } else if (e.dataset.t === 'statement') {
        // แบ่งบรรทัดตามวลีธรรมชาติ ป้องกันคำตกกลางคำ
        const phrases = val.split(' ').filter(Boolean);
        const nodes = [];
        phrases.forEach((p, idx) => {
          if (idx > 0) nodes.push(document.createElement('br'));
          const s = el('span', '', p);
          nodes.push(s);
        });
        e.replaceChildren(...nodes);
      } else {
        e.textContent = val;
      }
    });

    root.querySelectorAll('[data-img]').forEach(img => {
      const key = img.dataset.img;
      const labels = {
        storyPhoto: 'story.jpg',
        quotePhoto: 'quote.jpg',
        servicesPhoto: 'services.jpg'
      };
      const fallback = key === 'portrait' ? SITE.portraitFallback : ph(labels[key] || 'ภาพเบื้องหลัง');
      img.onerror = () => {
        img.onerror = null;
        img.src = fallback;
      };
      img.src = SITE[key] || fallback;
    });

    const statsEl = document.getElementById('stats');
    if (statsEl) {
      statsEl.replaceChildren(...SITE.stats.map(([n, l]) => {
        const d = el('div', '', n);
        d.append(el('small', '', l));
        return d;
      }));
    }

    const floatsEl = document.getElementById('floats');
    if (floatsEl) {
      const corners = ['pf-c1', 'pf-c2', 'pf-c3', 'pf-c4'];
      floatsEl.replaceChildren(...SITE.works.slice(0, 4).map((w, i) => {
        const f = el('div', 'pf-float ' + corners[i]);
        f.append(media(w.src, 'รอภาพจริง ' + (i + 1), w.youtubeId));
        return f;
      }));
    }

    const ringEl = document.getElementById('ring');
    if (ringEl) {
      ringEl.replaceChildren(...SITE.works.map((w, i) => {
        const c = el('figure', 'pf-card' + (w.isTeaser ? ' pf-card-teaser' : ''));
        if (w.isTeaser) {
          c.append(teaserCard(w));
        } else {
          c.append(w.youtubeEmbed ? youtubeFrame(w) : media(w.src, 'ผลงาน ' + (i + 1), w.youtubeId));
        }
        c.setAttribute('aria-label', w.title);
        return c;
      }));
    }

    const svcEl = document.getElementById('svc');
    if (svcEl) {
      svcEl.replaceChildren(...SITE.services.map(([t, d]) => {
        const b = el('div');
        b.append(el('h3', '', t), el('p', '', d));
        return b;
      }));
    }

    const rowEl = document.getElementById('row');
    if (rowEl) {
      rowEl.replaceChildren(...[...SITE.brands, ...SITE.brands].map(b => el('span', '', b)));
    }

    const crewEl = document.getElementById('crew');
    if (crewEl) {
      crewEl.replaceChildren(...SITE.crew.map(([n, d]) => {
        const b = el('article', 'pf-mate');
        b.append(el('h3', '', n), el('p', '', d));
        return b;
      }));
    }

    const followEl = document.getElementById('follow');
    if (followEl) {
      followEl.replaceChildren(...SITE.socials.map(([n, url]) => {
        const a = el('a', '', n);
        a.href = url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        return a;
      }));
    }

    const stepsEl = document.getElementById('steps');
    if (stepsEl) {
      stepsEl.replaceChildren(...SITE.steps.map(([t, d]) => {
        const b = el('div', 'pf-step');
        b.append(el('h3', '', t), el('p', '', d));
        return b;
      }));
    }

    const servicesBg = document.getElementById('pf-services');
    if (servicesBg) {
      const fallbackBg = ph('services.jpg');
      if (SITE.servicesPhoto) {
        const probe = new Image();
        probe.onload = () => { servicesBg.style.backgroundImage = `url("${SITE.servicesPhoto}")`; };
        probe.onerror = () => { servicesBg.style.backgroundImage = `url("${fallbackBg}")`; };
        probe.src = SITE.servicesPhoto;
      } else {
        servicesBg.style.backgroundImage = `url("${fallbackBg}")`;
      }
    }
  };

  app.activatePortfolio = function () {
    const root = document.getElementById('view-home');
    if (!root) return;

    const noAnim = !window.gsap || !window.ScrollTrigger || matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (noAnim) {
      root.classList.add('pf-static');
      if (!animated) {
        root.querySelectorAll('.pf-card').forEach((c, i) => {
          if (!c.querySelector('figcaption')) {
            c.append(el('figcaption', '', SITE.works[i].title));
          }
        });
        root.querySelectorAll('video').forEach(v => { v.controls = true; });
        animated = true;
      }
      return;
    }

    root.classList.remove('pf-static');

    if (animated) {
      window.ScrollTrigger.refresh();
      return;
    }
    animated = true;

    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);

    const pin = (trigger, len) => gsap.timeline({
      scrollTrigger: {
        trigger,
        start: 'top top',
        end: '+=' + len + '%',
        scrub: 0.6,
        pin: true,
        invalidateOnRefresh: true
      }
    });

    const mm = gsap.matchMedia();
    mm.add('(min-width: 721px)', () => {
      pin('#pf-hero', 100)
        .to('.pf-c1', { xPercent: -18, yPercent: -28, rotate: -14 }, 0)
        .to('.pf-c2', { xPercent: 18, yPercent: -28, rotate: 13 }, 0)
        .to('.pf-c3', { xPercent: -18, yPercent: 22, rotate: -10 }, 0)
        .to('.pf-c4', { xPercent: 18, yPercent: 22, rotate: 12 }, 0)
        .to('#pf-wipe', { top: '-150%', ease: 'none', duration: 1 }, 0.12);
    });

    gsap.set('#pf-about', { xPercent: 100, autoAlpha: 0 });
    pin('#pf-story', 220)
      .to('#pf-story .pf-win', { clipPath: 'inset(0% 0% 0% 0%)', duration: 1 })
      .to('#pf-story h2', { xPercent: -130, duration: 0.8 }, 0.2)
      .to('#pf-about', { xPercent: 0, autoAlpha: 1, duration: 0.7 })
      .to({}, { duration: 0.5 });

    const cards = [...root.querySelectorAll('.pf-card')];
    const last = Math.max(0, cards.length - 1);
    const titleEl = document.getElementById('pf-title');
    const barFill = document.querySelector('#pf-bar i');
    let now = -1;

    const place = p => {
      const at = p * last;
      cards.forEach((c, i) => {
        const d = i - at;
        const a = Math.abs(d);
        gsap.set(c, {
          x: d * innerWidth * (innerWidth < 700 ? 0.7 : 0.42),
          z: -Math.min(a, 3) * 260,
          rotationY: gsap.utils.clamp(-50, 50, -d * 38),
          autoAlpha: a > 2.5 ? 0 : 1,
          zIndex: 100 - Math.round(a * 10),
          pointerEvents: a < 0.45 ? 'auto' : 'none'
        });
      });
      const k = Math.round(at);
      if (k !== now && titleEl) {
        now = k;
        titleEl.textContent = SITE.works[k].title;
        gsap.fromTo(titleEl, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35 });
        cards.forEach((c, i) => {
          const v = c.querySelector('video');
          if (v) { i === k ? v.play().catch(() => {}) : v.pause(); }
        });
      }
      if (barFill) barFill.style.scale = p + ' 1';
    };

    place(0);
    ScrollTrigger.create({
      trigger: '#pf-work',
      start: 'top top',
      end: '+=' + cards.length * 45 + '%',
      pin: true,
      scrub: true,
      onUpdate: s => place(s.progress),
      onRefresh: s => place(s.progress)
    });

    pin('#pf-quote', 90).to('#pf-peek', {
      scale: () => Math.max(innerWidth, innerHeight) / document.getElementById('pf-peek').offsetWidth * 2.5,
      ease: 'power2.in'
    });

    gsap.to('#row', { xPercent: -45, ease: 'none', scrollTrigger: { trigger: '#pf-brands', scrub: true } });
    root.querySelectorAll('.pf-step').forEach(s => {
      gsap.fromTo(s, { opacity: 0.2 }, { opacity: 1, scrollTrigger: { trigger: s, start: 'top 75%', end: 'top 50%', scrub: true } });
    });
    gsap.fromTo('#pf-contact .pf-sign',
      { clipPath: 'inset(-20% 100% -20% 0)' },
      { clipPath: 'inset(-20% -5% -20% 0)', scrollTrigger: { trigger: '#pf-contact', start: 'top 60%', end: 'bottom bottom', scrub: true } }
    );

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }
    window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
    setTimeout(() => ScrollTrigger.refresh(), 120);
  };
})(window.Huachuea);
