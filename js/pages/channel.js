/* ==========================================================
   เรนเดอร์ข้อมูลช่อง (หน้าแรก / หน้าคลิป / หน้าเกี่ยวกับช่อง)
   ========================================================== */
window.Huachuea = window.Huachuea || {};

(function (app) {
  app.initChannelPages = function () {
    const data = app.CHANNEL_DATA;
    const routes = app.ROUTES || ['home', 'videos', 'game-card', 'about'];

    function setTextWithBrandFont(el, text) {
      if (!el || !text) return;
      const parts = text.split(/(หัวเชื้อ\s*สตูดิโอ)/g);
      const nodes = parts.map(part => {
        if (/^หัวเชื้อ\s*สตูดิโอ$/.test(part)) {
          const span = document.createElement('span');
          span.className = 'brand-name';
          span.textContent = part;
          return span;
        }
        return document.createTextNode(part);
      });
      el.replaceChildren(...nodes);
    }

    const heroTagline = document.getElementById('heroTagline');
    if (heroTagline) setTextWithBrandFont(heroTagline, data.tagline);
    const aboutText = document.getElementById('aboutText');
    if (aboutText) setTextWithBrandFont(aboutText, data.about);
    const contactEmail = document.getElementById('contactEmail');
    if (contactEmail) contactEmail.textContent = data.contactEmail;

    function createVideoCard(v) {
      const card = document.createElement('article');
      card.className = 'video-card';

      const thumb = document.createElement('div');
      thumb.className = 'thumb';
      const img = document.createElement('img');
      if (v.thumb) {
        img.src = v.thumb;
        img.alt = v.title;
      } else {
        img.src = data.logo;
        img.alt = 'หัวเชื้อสตูดิโอ';
        img.className = 'thumb-logo';
      }
      const ep = document.createElement('span');
      ep.className = 'ep-badge';
      ep.textContent = v.ep;
      const dur = document.createElement('span');
      dur.className = 'dur-badge';
      dur.textContent = v.duration;
      thumb.append(img, ep, dur);

      const body = document.createElement('div');
      body.className = 'video-body';
      const cat = document.createElement('div');
      cat.className = 'video-cat';
      cat.textContent = v.category;
      const title = document.createElement('h3');
      title.className = 'video-title';
      title.textContent = v.title;
      const meta = document.createElement('p');
      meta.className = 'video-meta';
      meta.textContent = v.desc;

      const link = document.createElement('a');
      link.className = 'btn alt video-cta';
      if (v.url && v.url.startsWith('#') && routes.includes(v.url.slice(1))) {
        link.href = v.url;
        link.dataset.route = v.url.slice(1);
        link.textContent = v.url === '#game-card' ? 'เล่นเกมนี้' : 'ดูรายละเอียด';
      } else if (v.url && v.url !== '#') {
        link.href = v.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = 'เปิดดูคลิป';
      } else {
        link.href = '#videos';
        link.textContent = 'เร็ว ๆ นี้ (ใส่ลิงก์)';
        link.onclick = ev => { ev.preventDefault(); };
      }

      body.append(cat, title, meta, link);
      card.append(thumb, body);
      return card;
    }

    const homeVideoGrid = document.getElementById('homeVideoGrid');
    if (homeVideoGrid) homeVideoGrid.replaceChildren(...data.videos.slice(0, 3).map(createVideoCard));

    const categories = ['ทั้งหมด', ...new Set(data.videos.map(v => v.category))];
    let activeCat = 'ทั้งหมด';
    const filterBar = document.getElementById('filterBar');
    const allVideoGrid = document.getElementById('allVideoGrid');

    function renderVideos() {
      const list = activeCat === 'ทั้งหมด'
        ? data.videos
        : data.videos.filter(v => v.category === activeCat);
      allVideoGrid.replaceChildren(...list.map(createVideoCard));
      filterBar.replaceChildren(...categories.map(cat => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'filter-btn' + (cat === activeCat ? ' active' : '');
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-selected', String(cat === activeCat));
        b.textContent = cat;
        b.onclick = () => { activeCat = cat; renderVideos(); };
        return b;
      }));
    }
    renderVideos();

    const socialList = document.getElementById('socialList');
    socialList.replaceChildren(...data.socials.map(s => {
      const a = document.createElement('a');
      a.className = 'social-item';
      a.href = s.url || '#';
      if (s.url && s.url !== '#') {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
      const name = document.createElement('span');
      name.textContent = s.name;
      const handle = document.createElement('small');
      handle.textContent = s.handle;
      a.append(name, handle);
      return a;
    }));

    document.getElementById('copyEmail').onclick = async () => {
      const status = document.getElementById('copyStatus');
      try {
        await navigator.clipboard.writeText(data.contactEmail);
        status.textContent = 'คัดลอกแล้ว!';
      } catch (e) {
        status.textContent = 'คัดลอกอัตโนมัติไม่สำเร็จ';
      }
      setTimeout(() => { status.textContent = ''; }, 2500);
    };
  };
})(window.Huachuea);
