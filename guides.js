(() => {
  'use strict';
  const byId = (id) => document.getElementById(id);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const setHidden = (el, hide, btn) => {
    if (!el) return;
    el.toggleAttribute('hidden', hide);
    if (btn) btn.setAttribute('aria-expanded', String(!hide));
  };

  const langBtn = byId('lang-toggle');
  const langMenu = byId('lang-menu');
  const mobBtn = byId('mobile-menu-toggle');
  const mobNav = byId('mobile-nav');

  if (langBtn && langMenu) {
    langBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setHidden(langMenu, !langMenu.hasAttribute('hidden'), langBtn);
    });
  }
  if (mobBtn && mobNav) {
    mobBtn.addEventListener('click', () => setHidden(mobNav, !mobNav.hasAttribute('hidden'), mobBtn));
    $$('a', mobNav).forEach((a) => a.addEventListener('click', () => setHidden(mobNav, true, mobBtn)));
  }

  document.addEventListener('click', (e) => {
    if (langMenu && langBtn && !langMenu.hasAttribute('hidden') && !langMenu.contains(e.target) && !langBtn.contains(e.target)) {
      setHidden(langMenu, true, langBtn);
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      setHidden(langMenu, true, langBtn);
      setHidden(mobNav, true, mobBtn);
    }
  });

  const faqItems = $$('.faq-item');
  faqItems.forEach((item) => {
    const trigger = item.querySelector('.faq-trigger');
    const panel = item.querySelector('.faq-panel');
    const icon = item.querySelector('.faq-icon');
    if (!trigger || !panel) return;
    trigger.addEventListener('click', () => {
      const open = trigger.getAttribute('aria-expanded') === 'true';
      faqItems.forEach((other) => {
        const ot = other.querySelector('.faq-trigger');
        const op = other.querySelector('.faq-panel');
        const oi = other.querySelector('.faq-icon');
        if (!ot || !op) return;
        ot.setAttribute('aria-expanded', 'false');
        op.setAttribute('hidden', '');
        if (oi) oi.textContent = '+';
      });
      if (!open) {
        trigger.setAttribute('aria-expanded', 'true');
        panel.removeAttribute('hidden');
        if (icon) icon.textContent = '−';
      }
    });
  });
})();