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

    function renderRoute(name) {
      const route = ROUTES.includes(name) ? name : 'countdown';
      document.body.dataset.page = route;
      document.querySelectorAll('[data-view]').forEach(el => {
        el.hidden = el.dataset.view !== route;
      });
      document.querySelectorAll('[data-route]').forEach(el => {
        if (el.classList.contains('nav-link')) {
          const active = el.dataset.route === route;
          el.classList.toggle('active', active);
          if (active) el.setAttribute('aria-current', 'page');
          else el.removeAttribute('aria-current');
        }
      });
      if (route !== 'game-card' && typeof app.stopAudio === 'function') {
        app.stopAudio();
      }
      closeMobileMenu();
      window.scrollTo({ top: 0, behavior: 'auto' });

      if (route === 'home' && typeof app.activatePortfolio === 'function') {
        requestAnimationFrame(() => app.activatePortfolio());
      }
    }

    document.addEventListener('click', e => {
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
