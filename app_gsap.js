(() => {
  'use strict';

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const byId = (id) => document.getElementById(id);
  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const headerH = () => Math.round($('header')?.getBoundingClientRect().height || 0) || (innerWidth >= 768 ? 76 : 68);
  const setHidden = (el, hide, btn) => {
    el?.toggleAttribute('hidden', hide);
    btn?.setAttribute('aria-expanded', String(!hide));
  };

  const SEQ_COUNT = 15;

  function initI18nAndNav({ onLang, onLayout }) {
    const dicts = window.MIAM_TRANSLATIONS || {};
    const htmlLang = (document.documentElement.lang || 'en').slice(0, 2).toUpperCase();
    let lang = dicts[htmlLang] ? htmlLang : (dicts.EN ? 'EN' : 'KA');
    const [langBtn, langMenu, langLabel, mobBtn, mobNav] = [
      'lang-toggle', 'lang-menu', 'lang-current', 'mobile-menu-toggle', 'mobile-nav',
    ].map(byId);

    const syncUi = () => {
      if (langLabel) langLabel.textContent = lang === 'KA' ? 'GE' : lang;
      $$('[data-lang]', langMenu || document).forEach((el) => {
        if (el.dataset.lang === lang) el.setAttribute('aria-current', 'page');
        else el.removeAttribute('aria-current');
      });
      onLang(dicts[lang] || dicts.EN || dicts.KA || {});
    };

    const setLang = (code) => {
      const dict = dicts[code];
      if (!dict) return;
      lang = code;
      document.documentElement.lang = code.toLowerCase();
      if (dict.page_title) document.title = dict.page_title;

      $$('[data-i18n]').forEach((el) => {
        const v = dict[el.dataset.i18n];
        if (v !== undefined) el.textContent = v;
      });
      $$('[data-i18n-html]').forEach((el) => {
        const v = dict[el.dataset.i18nHtml];
        if (v !== undefined) el.innerHTML = v;
      });
      syncUi();
      requestAnimationFrame(onLayout);
    };

    if (langBtn && langMenu) {
      langBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        setHidden(langMenu, !langMenu.hasAttribute('hidden'), langBtn);
      });
      $$('[data-lang]', langMenu).forEach((el) =>
        el.addEventListener('click', (e) => {
          const code = el.dataset.lang;
          if (!code) return;
          if (el.tagName === 'A') {
            if (location.protocol === 'file:') {
              e.preventDefault();
              const base = (document.documentElement.dataset && document.documentElement.dataset.assetBase) || '';
              const targetFile = code === 'EN' ? 'index.html' : `${code.toLowerCase()}/index.html`;
              location.href = base + targetFile;
              return;
            }
            setHidden(langMenu, true, langBtn);
            return;
          }
          setLang(code);
          setHidden(langMenu, true, langBtn);
        })
      );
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

    return { setLang, syncUi, getDict: () => dicts[lang] || dicts.EN || dicts.KA || {}, getLang: () => lang };
  }

  function initFormatsShowcase(getDict) {
    const formats = window.MIAM_FORMATS || {};
    const cta = byId('format-cta-label');
    const cards = $$('.format-card');
    let current = 'M';

    const updateCopy = (dict = getDict()) => {
      const price = formats[current]?.price || '19 ₾';
      if (cta && dict?.format_cta_tpl) {
        cta.textContent = dict.format_cta_tpl.replace('{fmt}', current).replace('{price}', price);
      }
    };

    const select = (fmt) => {
      if (!formats[fmt]) return;
      current = fmt;
      updateCopy();
      cards.forEach((c) => c.setAttribute('aria-checked', String(c.dataset.format === fmt)));
    };

    cards.forEach((c) => c.addEventListener('click', () => select(c.dataset.format)));
    return updateCopy;
  }

  function initCombosShowcase(getDict) {
    const combos = window.MIAM_COMBOS || {};
    const cta = byId('combo-cta-label');
    const pill = byId('combo-stage-pill');
    const track = byId('combo-slider-track');
    const cards = $$('.combo-card');
    let current = 'M';

    const updateCopy = (dict = getDict()) => {
      const meta = combos[current];
      if (!meta || !dict) return;
      const name = dict[meta.nameKey] || 'Classic Combo';
      const save = dict[meta.saveKey] || 'Save 2.50 ₾';
      if (cta && dict.combo_cta_tpl) {
        cta.textContent = dict.combo_cta_tpl.replace('{name}', name).replace('{price}', meta.price);
      }
      if (pill && dict.combo_pill_tpl) {
        pill.textContent = dict.combo_pill_tpl.replace('{name}', name).replace('{save}', save).replace('{price}', meta.price);
      }
    };

    const select = (key) => {
      const meta = combos[key];
      if (!meta) return;
      current = key;
      updateCopy();

      cards.forEach((c) => c.setAttribute('aria-checked', String(c.dataset.combo === key)));

      const pct = -(meta.index * 100) / 3;
      if (track) {
        if (window.gsap) {
          gsap.to(track, { xPercent: pct, duration: 0.48, ease: 'power3.out', overwrite: true });
        } else {
          track.style.transform = `translateX(${pct}%)`;
        }
      }
      if (pill && window.gsap) {
        gsap.fromTo(pill, { scale: 0.94 }, { scale: 1, duration: 0.24, ease: 'power2.out', overwrite: true });
      }
    };

    if (track && combos[current]) {
      const pct = -(combos[current].index * 100) / 3;
      if (window.gsap) gsap.set(track, { xPercent: pct });
      else track.style.transform = `translateX(${pct}%)`;
    }
    cards.forEach((c) => c.addEventListener('click', () => select(c.dataset.combo)));
    return updateCopy;
  }

  function initDessertSizeToggle() {
    const pills = $$('.dessert-size-pill');
    if (!pills.length) return;
    pills.forEach((btn) =>
      btn.addEventListener('click', () => {
        const size = btn.dataset.dessertSize;
        pills.forEach((p) => p.setAttribute('aria-checked', String(p.dataset.dessertSize === size)));
      })
    );
  }

  function initFaq(onLayout) {
    const triggers = $$('.faq-trigger');
    const setOpen = (btn, open) => {
      const item = btn.closest('.faq-item');
      const panel = $('.faq-panel', item);
      const icon = $('.faq-icon', btn);
      btn.setAttribute('aria-expanded', String(open));
      if (icon) {
        icon.textContent = open ? '−' : '+';
        icon.classList.toggle('text-crimson-pill', open);
        icon.classList.toggle('text-light-on-surface', !open);
      }
      if (!panel) return;
      if (!window.gsap) {
        panel.toggleAttribute('hidden', !open);
        requestAnimationFrame(onLayout);
        return;
      }
      gsap.killTweensOf(panel);
      if (open) {
        const wasHidden = panel.hasAttribute('hidden');
        const curH = wasHidden ? 0 : panel.offsetHeight;
        const curPb = wasHidden ? 0 : parseFloat(getComputedStyle(panel).paddingBottom) || 0;
        const curOp = wasHidden ? 0 : parseFloat(getComputedStyle(panel).opacity) || 0;
        gsap.set(panel, { clearProps: 'height,paddingBottom,overflow,opacity' });
        panel.removeAttribute('hidden');
        const targetPb = getComputedStyle(panel).paddingBottom;
        gsap.fromTo(
          panel,
          { height: curH, paddingBottom: curPb, opacity: curOp, overflow: 'hidden' },
          {
            height: 'auto',
            paddingBottom: targetPb,
            opacity: 1,
            duration: 0.28,
            ease: 'power2.out',
            clearProps: 'height,paddingBottom,overflow,opacity',
            onComplete: onLayout,
          }
        );
      } else {
        if (panel.hasAttribute('hidden')) return;
        gsap.to(panel, {
          height: 0,
          paddingBottom: 0,
          opacity: 0,
          overflow: 'hidden',
          duration: 0.22,
          ease: 'power2.inOut',
          onComplete: () => {
            panel.setAttribute('hidden', '');
            gsap.set(panel, { clearProps: 'height,paddingBottom,overflow,opacity' });
            onLayout();
          },
        });
      }
    };

    triggers.forEach((btn) =>
      btn.addEventListener('click', () => {
        const open = btn.getAttribute('aria-expanded') !== 'true';
        triggers.forEach((t) => { if (t !== btn || !open) setOpen(t, false); });
        if (open) setOpen(btn, true);
      })
    );
  }

  function initAnatomyHotspots() {
    const stage = byId('bowl-anatomy-stage');
    if (!stage) return null;
    const pins = $$('[data-bowl-pin]', stage);
    const steps = $$('[data-bowl-step]', stage);
    const lines = $$('[data-bowl-line]', stage);

    const highlight = (id) => {
      steps.forEach((el) => {
        const on = el.dataset.bowlStep === id;
        el.classList.toggle('ring-2', on);
        el.classList.toggle('ring-crimson-pill', on);
      });
      pins.forEach((el) => el.classList.toggle('scale-110', el.dataset.bowlPin === id));
      lines.forEach((el) => {
        const on = el.dataset.bowlLine === id;
        el.setAttribute('stroke', on ? '#C62828' : '#1F1B19');
        el.setAttribute('stroke-opacity', on ? '1' : '0.65');
      });
    };

    const bind = (el, id) => {
      ['mouseenter', 'focus'].forEach((e) => el.addEventListener(e, () => highlight(id)));
      ['mouseleave', 'blur'].forEach((e) => el.addEventListener(e, () => highlight(null)));
    };

    pins.forEach((pin) => {
      const id = pin.dataset.bowlPin;
      bind(pin, id);
      pin.addEventListener('click', () => {
        highlight(id);
        if (innerWidth < 1024) $(`[data-bowl-step="${id}"]`, stage)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });
    steps.forEach((el) => bind(el, el.dataset.bowlStep));
    return stage;
  }

  function initSmoothScroll(onBeforeScroll) {
    if (!window.Lenis) return null;
    const lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)), smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);

    $$('a[href^="#"]').forEach((a) => {
      const href = a.getAttribute('href');
      if (!href || href === '#') return;
      a.addEventListener('click', (e) => {
        const target = $(href);
        if (!target) return;
        e.preventDefault();
        onBeforeScroll?.();
        lenis.scrollTo(href === '#home' ? 0 : target, { offset: href === '#home' ? 0 : -headerH(), duration: 1.15 });
      });
    });
    return lenis;
  }

  function initHeroChoreography(stage) {
    const [
      runway, section, bowlImg, canvas, topBox, topImg, anatImg, flyImg,
      flyServeImg, title, callouts, trayBox, trayBowl, trayShadow,
    ] = [
      'hero-scroll-runway', 'home', 'hero-bowl-img', 'hero-seq-canvas', 'hero-bowl-top-box',
      'hero-bowl-top', 'anatomy-bowl-img', 'flying-bowl', 'flying-bowl-serving',
      'bowl-section-title', 'anatomy-callouts', 'about-tray-bowl-box', 'about-tray-bowl',
      'about-tray-bowl-shadow',
    ].map(byId);

    if (!stage || [runway, section, bowlImg, canvas, topBox, topImg, anatImg, flyImg].some((el) => !el)) {
      return () => { };
    }

    const chefCol = $('#about-us [data-reveal="slide-right"]');
    const hasServe = Boolean(trayBox && trayBowl && flyServeImg);
    const ctx = canvas.getContext('2d');
    const enterEls = $$('[data-hero-enter]');
    const pins = $$('[data-bowl-pin]', stage);
    const cards = $$('[data-bowl-step]', stage).sort((a, b) => a.dataset.bowlStep - b.dataset.bowlStep);
    const frames = new Array(SEQ_COUNT);
    const ready = new Array(SEQ_COUNT).fill(false);
    const ease = gsap.parseEase('power2.inOut');

    const s = {
      frame: -1, introDone: false, introTl: null, titleOp: -1, cards: null, refreshing: false,
      pinSt: null, flightSt: null, serveSt: null, landingY: 950, serveStartY: 1150, serveEndY: 1500,
      startBox: null, endBox: null, trayBox: null, endScale: 1, trayScale: 1,
    };

    const setTitleOp = (op) => {
      if (!title) return;
      const v = clamp01(op);
      if (Math.abs(v - s.titleOp) >= 0.005) gsap.set(title, { opacity: (s.titleOp = v) });
    };

    const setTrayVis = (bowlOp, shadowOp = 0) => {
      if (trayBowl) gsap.set(trayBowl, { opacity: bowlOp });
      if (trayShadow) gsap.set(trayShadow, { opacity: shadowOp });
    };

    const placeCentered = (el, baseW, baseH, cx, cy, scale, extra) => {
      gsap.set(el, {
        x: cx - scrollX - baseW / 2,
        y: cy - scrollY - baseH / 2,
        scale,
        transformPerspective: 900,
        ...extra,
      });
    };

    const drawFrame = (idx) => {
      if (!ctx) return false;
      let i = idx;
      while (i >= 0 && !ready[i]) i--;
      if (i < 0) return false;
      if (i !== s.frame) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(frames[i], 0, 0, canvas.width, canvas.height);
        s.frame = i;
      }
      return true;
    };

    const explodedSrc = `${(document.documentElement.dataset && document.documentElement.dataset.assetBase) || ''}images/poyo-poyo-hero-exploded.webp`;
    const ensureExplodedSrc = () => {
      if (!bowlImg.getAttribute('src')?.endsWith('poyo-poyo-hero-exploded.webp')) {
        bowlImg.src = explodedSrc;
      }
    };

    const finishIntro = () => {
      if (s.introDone) return;
      s.introDone = true;
      s.introTl?.kill();
      s.introTl = null;
      ensureExplodedSrc();
      gsap.set(enterEls, { opacity: 1, x: 0, clearProps: 'transform' });
    };

    const setCards = (show, immediate = false) => {
      if (!immediate && s.cards === show) return;
      s.cards = show;
      gsap.killTweensOf(cards);
      gsap.killTweensOf(pins);
      if (callouts) gsap.killTweensOf(callouts);
      const pe = (list) => list.forEach((el) => (el.style.pointerEvents = show ? 'auto' : 'none'));
      const op = show ? 1 : 0;
      pe(cards);
      pe(pins);

      if (immediate) {
        gsap.set(cards, { opacity: op, y: show ? 0 : 18 });
        gsap.set(pins, { opacity: op });
        if (callouts) gsap.set(callouts, { opacity: op });
        return;
      }

      gsap.to(cards, {
        opacity: op,
        y: show ? 0 : 18,
        duration: show ? 0.26 : 0.2,
        stagger: show ? 0.05 : { each: 0.03, from: 'end' },
        ease: show ? 'power3.out' : 'power2.in',
        overwrite: true,
      });
      gsap.to(pins, {
        opacity: op,
        duration: show ? 0.24 : 0.16,
        ...(show && { stagger: 0.05, ease: 'power2.out' }),
        overwrite: true,
      });
      if (callouts) gsap.to(callouts, { opacity: op, duration: show ? 0.24 : 0.16, overwrite: true });
    };

    const measure = () => {
      if (!s.pinSt) return;
      const tb = topBox.getBoundingClientRect();
      const hr = section.getBoundingClientRect();
      const ar = anatImg.getBoundingClientRect();
      if (!tb.width || !ar.width) return;

      const unpinY = Math.round(s.pinSt.end);
      s.startBox = { left: tb.left + scrollX, top: unpinY + headerH() + (tb.top - hr.top), width: tb.width, height: tb.height };
      s.endBox = { left: ar.left + scrollX, top: ar.top + scrollY, width: ar.width, height: ar.height };

      gsap.set(flyImg, { width: s.startBox.width, height: s.startBox.height, x: 0, y: 0, scale: 1, rotationX: 0 });
      const fit = Flip.fit(flyImg, anatImg, { scale: true, getVars: true });
      s.endScale = typeof fit?.scaleX === 'number' ? fit.scaleX : s.endBox.width / s.startBox.width;
      s.landingY = Math.round(Math.max(unpinY + 120, s.endBox.top - Math.max(160, innerHeight * 0.41)));

      if (hasServe) {
        const stBottom = stage.getBoundingClientRect().bottom + scrollY;
        const tr = trayBox.getBoundingClientRect();
        const chefX = chefCol ? Number(gsap.getProperty(chefCol, 'x')) || 0 : 0;
        if (tr.width) {
          s.trayBox = { left: tr.left + scrollX - chefX, top: tr.top + scrollY, width: tr.width, height: tr.height };
          gsap.set(flyServeImg, { width: s.endBox.width, height: s.endBox.height, x: 0, y: 0, scale: 1, rotationX: 0 });
          const fitTray = Flip.fit(flyServeImg, trayBowl, { scale: true, getVars: true });
          s.trayScale = typeof fitTray?.scaleX === 'number' ? fitTray.scaleX : s.trayBox.width / s.endBox.width;
          s.serveStartY = Math.round(Math.max(s.landingY + Math.min(100, innerHeight * 0.11), stBottom - innerHeight * 0.85));
          s.serveEndY = Math.round(Math.max(s.serveStartY + 200, s.trayBox.top - Math.max(220, innerHeight * 0.50)));
        }
      }
    };

    const syncCards = (fp, sp2) => {
      if (sp2 > 0.14 || fp < 0.72) setCards(false);
      else if (fp >= 0.90 && sp2 <= 0.08) setCards(true);
    };

    const update = () => {
      if (s.refreshing || !s.pinSt || !s.flightSt || !s.startBox || !s.endBox) return;
      const { pinSt, flightSt, serveSt, startBox, endBox, trayBox: tbBox, landingY, endScale, trayScale } = s;
      const fp = clamp01(flightSt.progress);
      const sp2 = hasServe && serveSt && tbBox ? clamp01(serveSt.progress) : 0;

      if (scrollY > pinSt.start + 2 && !s.introDone) finishIntro();

      if (scrollY <= pinSt.start + 1 && pinSt.progress <= 0.005) {
        if (!s.introDone) return;
        gsap.set(bowlImg, { opacity: 1 });
        gsap.set([canvas, topImg], { opacity: 0, clearProps: 'transform' });
        gsap.set([flyImg, anatImg], { opacity: 0 });
        if (flyServeImg) gsap.set(flyServeImg, { opacity: 0 });
        setTrayVis(0, 0);
        setTitleOp(0);
        return syncCards(0, 0);
      }

      if (scrollY <= pinSt.end && fp <= 0.01 && sp2 <= 0.005) {
        const sp = pinSt.progress;
        gsap.set([flyImg, anatImg], { opacity: 0 });
        if (flyServeImg) gsap.set(flyServeImg, { opacity: 0 });
        setTrayVis(0, 0);
        setTitleOp(0);
        syncCards(0, 0);

        if (sp < 0.56) {
          const drew = drawFrame(Math.min(SEQ_COUNT - 1, Math.round(clamp01(sp / 0.56) * (SEQ_COUNT - 1))));
          gsap.set(bowlImg, { opacity: drew ? 0 : 1 });
          gsap.set(canvas, drew ? { opacity: 1, transformOrigin: '50% 78%', clearProps: 'transform' } : { opacity: 0 });
          return gsap.set(topImg, { opacity: 0, clearProps: 'transform' });
        }

        const tp = clamp01((sp - 0.56) / 0.32);
        const topIn = ease(clamp01((tp - 0.24) / 0.76));
        drawFrame(SEQ_COUNT - 1);
        gsap.set(bowlImg, { opacity: 0 });
        gsap.set(canvas, {
          opacity: clamp01(1 - Math.max(0, (tp - 0.18) / 0.38)),
          transformOrigin: '50% 78%',
          transform: `perspective(900px) rotateX(${(tp * 54).toFixed(2)}deg) rotateZ(${(-tp * 18).toFixed(2)}deg) scale(${(1 - tp * 0.12).toFixed(4)})`,
        });
        return gsap.set(topImg, {
          opacity: clamp01((tp - 0.18) / 0.45),
          transform: `perspective(900px) rotateX(${(-26 * (1 - topIn)).toFixed(2)}deg) rotateZ(${(18 * (1 - topIn)).toFixed(2)}deg) scale(${(0.88 + 0.12 * topIn).toFixed(4)})`,
        });
      }

      if (hasServe && tbBox && sp2 > 0.005) {
        gsap.set([bowlImg, canvas, topImg, anatImg], { opacity: 0 });
        setTitleOp(1);
        syncCards(fp, sp2);

        if (sp2 >= 0.995) {
          gsap.set([flyImg, flyServeImg], { opacity: 0 });
          return setTrayVis(1, 1);
        }

        const rotP = clamp01(sp2 / 0.18);
        const moveP = ease(clamp01((sp2 - 0.18) / 0.82));
        const curW = endBox.width * (1 + (trayScale - 1) * moveP);
        const cx = endBox.left + endBox.width / 2 + (tbBox.left + tbBox.width / 2 - (endBox.left + endBox.width / 2)) * moveP;
        const cy = endBox.top + endBox.height / 2 + (tbBox.top + tbBox.height / 2 - (endBox.top + endBox.height / 2)) * moveP;
        const shadowIn = clamp01((sp2 - 0.86) / 0.14);

        placeCentered(flyImg, startBox.width, startBox.height, cx, cy, curW / startBox.width, {
          opacity: rotP >= 1 ? 0 : clamp01(1 - Math.max(0, (rotP - 0.28) / 0.56)),
          rotationX: 46 * rotP,
        });
        placeCentered(flyServeImg, endBox.width, endBox.height, cx, cy, curW / endBox.width, {
          opacity: rotP >= 1 ? 1 : clamp01((rotP - 0.20) / 0.56),
          rotationX: -24 * (1 - rotP),
        });
        return setTrayVis(0, shadowIn);
      }

      if (scrollY >= landingY - 1.5 && fp >= 0.995) {
        gsap.set([bowlImg, canvas, topImg, flyImg], { opacity: 0 });
        if (flyServeImg) gsap.set(flyServeImg, { opacity: 0 });
        gsap.set(anatImg, { opacity: 1 });
        setTrayVis(0, 0);
        setTitleOp(1);
        return syncCards(1, 0);
      }

      const fe = ease(fp);
      const scale = 1 + (endScale - 1) * fe;
      const cx = startBox.left + startBox.width / 2 + (endBox.left + endBox.width / 2 - (startBox.left + startBox.width / 2)) * fe;
      const cy = startBox.top + startBox.height / 2 + (endBox.top + endBox.height / 2 - (startBox.top + startBox.height / 2)) * fe;

      gsap.set([bowlImg, canvas, topImg, anatImg], { opacity: 0 });
      if (flyServeImg) gsap.set(flyServeImg, { opacity: 0 });
      setTrayVis(0, 0);
      placeCentered(flyImg, startBox.width, startBox.height, cx, cy, scale, { opacity: 1, rotationX: 0 });
      setTitleOp(clamp01((fp - 0.08) / 0.44));
      syncCards(fp, 0);
    };

    const scrub = innerWidth < 1024 ? 0.2 : 0.65;
    setTitleOp(0);
    setCards(false, true);

    ScrollTrigger.addEventListener('refreshInit', () => { s.refreshing = true; });
    s.pinSt = ScrollTrigger.create({
      trigger: section,
      start: () => `top ${headerH()}px`,
      end: () => `+=${innerWidth < 1024 ? 320 : 440}`,
      pin: section,
      pinSpacing: true,
      scrub,
      invalidateOnRefresh: true,
      onUpdate: update,
      onRefresh: measure,
    });
    s.flightSt = ScrollTrigger.create({ start: () => s.pinSt.end, end: () => s.landingY, scrub, invalidateOnRefresh: true, onUpdate: update });
    if (hasServe) {
      s.serveSt = ScrollTrigger.create({ start: () => s.serveStartY, end: () => s.serveEndY, scrub, invalidateOnRefresh: true, onUpdate: update });
    }
    ScrollTrigger.addEventListener('refresh', () => { s.refreshing = false; measure(); update(); });
    measure();

    const assetBase = (document.documentElement.dataset && document.documentElement.dataset.assetBase) || '';
    const explodedPreload = new Image();
    explodedPreload.decoding = 'async';
    explodedPreload.src = explodedSrc;

    let loadedCount = 0;
    let hasFrameError = false;
    let introStarted = false;
    const maybeStartIntro = () => {
      if (introStarted || s.introDone) return;
      if (hasFrameError || scrollY > s.pinSt.start + 2) return finishIntro(), update();
      if (loadedCount < SEQ_COUNT) return;
      introStarted = true;
      const proxy = { frame: SEQ_COUNT - 1 };
      drawFrame(SEQ_COUNT - 1);
      gsap.set(canvas, { opacity: 1 });
      gsap.set(bowlImg, { opacity: 0 });
      s.introTl = gsap.timeline({
        onComplete: () => {
          s.introDone = true;
          ensureExplodedSrc();
          gsap.set(bowlImg, { opacity: 1 });
          gsap.set(canvas, { opacity: 0 });
        },
      }).to(proxy, {
        frame: 0,
        duration: 0.64,
        ease: 'power2.out',
        onUpdate: () => drawFrame(Math.max(0, Math.round(proxy.frame))),
      });
    };

    let seqStarted = false;
    const loadSeq = () => {
      if (seqStarted) return;
      seqStarted = true;
      for (let i = 0; i < SEQ_COUNT; i++) {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
          ready[i] = true;
          loadedCount++;
          if (!s.introDone && loadedCount === SEQ_COUNT) setTimeout(maybeStartIntro, 200);
          if (s.introDone && i === s.frame) update();
        };
        img.onerror = () => {
          hasFrameError = true;
          loadedCount++;
          if (!s.introDone && loadedCount === SEQ_COUNT) maybeStartIntro();
        };
        img.src = `${assetBase}images/poyo-poyo-seq-${String(i).padStart(2, '0')}.webp`;
        frames[i] = img;
      }
    };
    const scheduleSeq = () => ('requestIdleCallback' in window ? requestIdleCallback(loadSeq, { timeout: 1200 }) : setTimeout(loadSeq, 350));
    if (document.readyState === 'complete') scheduleSeq();
    else addEventListener('load', scheduleSeq, { once: true });
    addEventListener('scroll', loadSeq, { once: true, passive: true });

    // Keep initial Hero text & assembled bowl visible at t=0 for instant LCP
    gsap.set(enterEls, { opacity: 1, clearProps: 'transform' });
    gsap.set(bowlImg, { opacity: 1 });
    gsap.set(canvas, { opacity: 0 });
    if (scrollY > s.pinSt.start + 2) {
      finishIntro();
      update();
    }

    return finishIntro;
  }

  function initSectionReveals() {
    const mm = gsap.matchMedia();
    const st = (trigger, start) => ({ scrollTrigger: { trigger, start, toggleActions: 'play none none reverse' } });
    const seq = (trigger, start, steps) => {
      if (steps.some(([el]) => !el)) return;
      const tl = gsap.timeline(st(trigger, start));
      steps.forEach(([el, from, to, at = 0]) => {
        gsap.set(el, from);
        tl.to(el, to, at);
      });
    };
    const stagger = (sel, trigger, start, from, to) => {
      const els = gsap.utils.toArray(sel);
      if (!els.length) return;
      gsap.set(els, from);
      gsap.to(els, { ...to, ...st(trigger, start) });
    };

    seq('#about-us', 'top 84%', [
      [$('#about-us [data-reveal="slide-right"]'), { x: -36 }, { x: 0, duration: 0.5, ease: 'power3.out', clearProps: 'transform' }],
      [$('#about-us [data-reveal="slide-left"]'), { x: 42 }, { x: 0, duration: 0.55, ease: 'power3.out', clearProps: 'transform' }, 0.05],
    ]);

    stagger('#about-pillars [data-reveal="slide-up"]', '#about-pillars', 'top 76%', { y: 24 }, { y: 0, duration: 0.5, stagger: 0.14, ease: 'power3.out', clearProps: 'transform' });

    const fmtTitle = $('#formats [data-reveal="fade"]');
    if (fmtTitle) gsap.fromTo(fmtTitle, { y: 18 }, { y: 0, duration: 0.5, ease: 'power2.out', clearProps: 'transform', ...st('#formats', 'top 78%') });

    const FORMAT_WEIGHTS = {
      S: { weight: 300, dur: 0.72, ease: 'back.out(1.45)' },
      M: { weight: 550, dur: 0.88, ease: 'back.out(1.35)' },
      L: { weight: 888, dur: 1.05, ease: 'back.out(1.25)' },
    };
    const fmtCards = gsap.utils.toArray('#format-list .format-card');
    const animScale = (card, tl, at = 0) => {
      const cfg = FORMAT_WEIGHTS[card.dataset.format];
      const needle = $('.scale-needle', card);
      const valEl = $('.scale-weight-val', card);
      const arcEl = $('.scale-zone-arc', card);
      if (!cfg || !needle || !valEl) return;

      const state = { w: 0 };
      const apply = () => {
        const arcDeg = Math.max(0, state.w * 0.3);
        needle.style.setProperty('--needle-deg', `${(-150 + state.w * 0.3).toFixed(2)}deg`);
        if (arcEl) arcEl.style.setProperty('--arc-deg', `${arcDeg.toFixed(2)}deg`);
        valEl.textContent = String(Math.max(0, Math.min(cfg.weight, Math.round(state.w)))).padStart(3, '0');
      };
      tl.fromTo(
        state,
        { w: 0 },
        { w: cfg.weight, duration: cfg.dur, ease: cfg.ease, onStart: () => { state.w = 0; apply(); }, onUpdate: apply },
        at
      );
    };
    if (fmtCards.length) {
      mm.add('(min-width: 1024px)', () => {
        const tl = gsap.timeline(st('#format-list', 'top 58%'));
        fmtCards.forEach((c, i) => animScale(c, tl, i * 0.14));
      });
      mm.add('(max-width: 1023px)', () => {
        fmtCards.forEach((c) => animScale(c, gsap.timeline(st(c, 'top 64%')), 0));
      });
    }

    seq('#dessert', 'top 76%', [
      [$('#dessert [data-reveal="dessert-left"]'), { x: -28 }, { x: 0, duration: 0.55, ease: 'power3.out', clearProps: 'transform' }],
      [$('#dessert [data-reveal="dessert-cup"]'), { y: 24, scale: 0.92 }, { y: 0, scale: 1, duration: 0.58, ease: 'power3.out', clearProps: 'transform' }],
      [$('#dessert [data-reveal="dessert-right"]'), { x: 28 }, { x: 0, duration: 0.55, ease: 'power3.out', clearProps: 'transform' }],
    ]);

    const cTitle = $('#combos [data-reveal="recoil-right"]');
    if (cTitle) gsap.fromTo(cTitle, { x: -42 }, { x: 0, duration: 0.6, ease: 'back.out(1.3)', clearProps: 'transform', ...st(cTitle, 'top 80%') });

    stagger('#combos [data-reveal="row-up"]', '#combos', 'top 78%', { y: 24 }, { y: 0, duration: 0.5, stagger: 0.12, ease: 'power3.out', clearProps: 'transform' });

    const revealFaq = (trigger, start, withChef) => {
      const chef = withChef ? $('#faq-chef-stage [data-reveal="flip-3d"]') : null;
      const card = byId('faq-card');
      const items = gsap.utils.toArray('#faq .faq-item[data-reveal="drop-down"]');
      if (!items.length || (withChef && !chef && !card)) return;
      if (chef) gsap.set(chef, { rotationX: 18, scale: 0.96, transformPerspective: 750, transformOrigin: 'bottom center' });
      if (card) gsap.set(card, { y: 24, scale: 0.99, transformOrigin: 'top center' });
      gsap.set(items, { y: -10 });
      const tl = gsap.timeline(st(trigger, start));
      if (chef) {
        tl.to(chef, { rotationX: 0, scale: 1, duration: 0.6, ease: 'power3.out', clearProps: 'transform' }, 0);
      }
      if (card) {
        tl.to(card, { y: 0, scale: 1, duration: 0.48, ease: 'power3.out', clearProps: 'transform' }, chef ? 0.06 : 0);
      }
      tl.to(items, { y: 0, duration: 0.36, stagger: 0.06, ease: 'power3.out', clearProps: 'transform' }, card ? (chef ? 0.16 : 0.12) : 0);
    };
    mm.add('(min-width: 1024px)', () => revealFaq('#faq', 'top 80%', true));
    mm.add('(max-width: 1023px)', () => revealFaq(byId('faq-card') || '#faq', 'top 86%', false));

    const locSign = $('#locations [data-reveal="sign-drop"]');
    const locCard = $('#locations [data-reveal="slide-left"]');
    if (locSign && locCard) {
      gsap.set(locSign, { y: -28, scale: 0.96, transformOrigin: 'top center' });
      gsap.set(locCard, { x: 36 });
      gsap.timeline(st('#locations', 'top 88%'))
        .to(locSign, { y: 0, scale: 1, duration: 0.56, ease: 'back.out(1.3)', clearProps: 'transform' }, 0)
        .to(locCard, { x: 0, duration: 0.52, ease: 'power3.out', clearProps: 'transform' }, 0.18);
    }
  }

  // Bootstrap
  const hasGsap = Boolean(window.gsap && window.ScrollTrigger && window.Flip);
  if (hasGsap) gsap.registerPlugin(ScrollTrigger, Flip);

  let lenis = null;
  let updateCta = () => { };
  let updateComboCta = () => { };
  const refresh = () => {
    lenis?.resize();
    if (hasGsap) ScrollTrigger.refresh();
  };

  const i18n = initI18nAndNav({
    onLang: (d) => {
      updateCta(d);
      updateComboCta(d);
    },
    onLayout: refresh,
  });
  updateCta = initFormatsShowcase(i18n.getDict);
  updateComboCta = initCombosShowcase(i18n.getDict);
  initDessertSizeToggle();
  initFaq(refresh);
  const anatomyStage = initAnatomyHotspots();
  i18n.syncUi();

  if (!hasGsap) return;
  lenis = initSmoothScroll(initHeroChoreography(anatomyStage));
  initSectionReveals();

  const onRefresh = () => ScrollTrigger.refresh();
  addEventListener('load', onRefresh);
  addEventListener('pageshow', onRefresh);
  document.fonts?.ready.then(onRefresh);
})();