/* ==========================================================
   ระบบนำทางหน้า (Hash SPA)
   เริ่มต้นที่หน้านับถอยหลัง (countdown) ก่อนเข้าสู่หน้าแรก (home)
   ========================================================== */
window.Huachuea = window.Huachuea || {};

(function (app) {
  const ROUTES = ['countdown', 'home', 'game-card'];
  app.ROUTES = ROUTES;

  app.initRouter = function () {
    const navMenu = document.getElementById('navMenu');
    const navToggle = document.getElementById('navToggle');

    function closeMobileMenu() {
      if (navMenu) navMenu.classList.remove('open');
      if (navToggle) navToggle.setAttribute('aria-expanded', 'false');
    }

    if (navToggle && navMenu) {
      navToggle.onclick = () => {
        const open = navMenu.classList.toggle('open');
        navToggle.setAttribute('aria-expanded', String(open));
      };
    }

    const HOME_SECTIONS = [
      { id: 'pf-story', nav: 'pf-story' },
      { id: 'pf-work', nav: 'pf-work' },
      { id: 'pf-team', nav: 'pf-team' },
      { id: 'pf-contact', nav: 'pf-contact' }
    ];

    function setActiveHomeNav(activeId) {
      if (document.body.dataset.page !== 'home') return;
      document.querySelectorAll('.nav-menu .nav-link').forEach(el => {
        let isActive = false;
        if (activeId) {
          isActive = el.dataset.scroll === activeId;
        } else {
          isActive = el.dataset.route === 'home';
        }
        el.classList.toggle('active', isActive);
        if (isActive) el.setAttribute('aria-current', 'page');
        else el.removeAttribute('aria-current');
      });
    }

    function getSectionStart(sectionId) {
      const target = document.getElementById(sectionId);
      if (!target) return null;
      if (window.ScrollTrigger && typeof window.ScrollTrigger.getAll === 'function') {
        const match = window.ScrollTrigger.getAll().find(st => st.trigger === target);
        if (match && typeof match.start === 'number') {
          return match.start;
        }
      }
      return target.getBoundingClientRect().top + window.scrollY;
    }

    function updateScrollSpy() {
      if (document.body.dataset.page !== 'home') return;
      const y = window.scrollY + Math.min(180, window.innerHeight * 0.28);
      let current = null;
      for (const s of HOME_SECTIONS) {
        const start = getSectionStart(s.id);
        if (start !== null && y >= start) {
          current = s.nav;
        }
      }
      setActiveHomeNav(current);
    }

    let spyRaf = false;
    window.addEventListener('scroll', () => {
      if (spyRaf || document.body.dataset.page !== 'home') return;
      spyRaf = true;
      requestAnimationFrame(() => {
        spyRaf = false;
        updateScrollSpy();
      });
    }, { passive: true });

    function renderRoute(name) {
      const route = ROUTES.includes(name) ? name : 'countdown';
      document.body.dataset.page = route;
      document.querySelectorAll('[data-view]').forEach(el => {
        el.hidden = el.dataset.view !== route;
      });
      document.querySelectorAll('.nav-menu .nav-link').forEach(el => {
        const active = el.dataset.route === route;
        el.classList.toggle('active', active);
        if (active) el.setAttribute('aria-current', 'page');
        else el.removeAttribute('aria-current');
      });
      if (route !== 'game-card' && typeof app.stopAudio === 'function') {
        app.stopAudio();
      }
      closeMobileMenu();
      window.scrollTo({ top: 0, behavior: 'auto' });

      if (route === 'home' && typeof app.activatePortfolio === 'function') {
        requestAnimationFrame(() => {
          app.activatePortfolio();
          updateScrollSpy();
        });
      }
    }

    function scrollToSection(sectionId) {
      const y = getSectionStart(sectionId);
      if (y === null) return;
      setActiveHomeNav(sectionId);
      window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    }

    document.addEventListener('click', e => {
      const scrollTrigger = e.target.closest('[data-scroll]');
      if (scrollTrigger) {
        e.preventDefault();
        const sectionId = scrollTrigger.dataset.scroll;
        const alreadyHome = document.body.dataset.page === 'home';
        if (!alreadyHome) {
          if (location.hash !== '#home') location.hash = 'home';
          renderRoute('home');
          setTimeout(() => scrollToSection(sectionId), 200);
        } else {
          closeMobileMenu();
          scrollToSection(sectionId);
        }
        return;
      }

      const trigger = e.target.closest('[data-route]');
      if (!trigger) return;
      const route = trigger.dataset.route;
      if (ROUTES.includes(route)) {
        e.preventDefault();
        if (location.hash !== '#' + route) location.hash = route;
        renderRoute(route);
      }
    });

    window.addEventListener('hashchange', () => {
      renderRoute((location.hash || '#countdown').slice(1));
    });

    app.renderRoute = renderRoute;
    const initial = (location.hash || '').slice(1);
    renderRoute(initial || 'countdown');
  };
})(window.Huachuea);
