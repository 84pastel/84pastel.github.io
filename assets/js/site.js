/* ==========================================================================
   PHAN QUOC DAT (+84pastel) — Public Portfolio Client Logic
   - Zero-CLS static hydration from ./data/portfolio.json when revision updates
   - Audio collection hash routing (audio.html#<collection-id>)
   - Accessible native <dialog> lightbox with Modern Web Guidance fallbacks
   ========================================================================== */

(() => {
  const DATA_URL = './data/portfolio.json';
  const isPreview =
    window.parent !== window &&
    new URLSearchParams(window.location.search).get('preview') === '1';

  let currentData = null;
  let previewOverrides = {};
  let audioEventsBound = false;

  function safeHref(url) {
    if (typeof url !== 'string') return '#';
    const trimmed = url.trim();
    if (trimmed.startsWith('./') || trimmed.startsWith('/') || trimmed.startsWith('#')) {
      return trimmed;
    }
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'mailto:' || parsed.protocol === 'tel:') {
        return trimmed;
      }
    } catch {
      return '#';
    }
    return '#';
  }

  function safeMediaUrl(url) {
    if (typeof url !== 'string') return '';
    const trimmed = url.trim();
    if (isPreview && Object.prototype.hasOwnProperty.call(previewOverrides, trimmed)) {
      const mapped = String(previewOverrides[trimmed] || '').trim();
      if (mapped.startsWith('blob:')) return mapped;
    }
    if (trimmed.startsWith('./') || trimmed.startsWith('/')) return trimmed;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return trimmed;
    } catch {
      return '';
    }
    return '';
  }

  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) {
      if (value === undefined || value === null) continue;
      if (key === 'className') {
        node.className = value;
      } else if (key === 'textContent') {
        node.textContent = value;
      } else if (key.startsWith('data-')) {
        node.setAttribute(key, String(value));
      } else {
        node.setAttribute(key, String(value));
      }
    }
    for (const child of Array.isArray(children) ? children : [children]) {
      if (child === undefined || child === null) continue;
      node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
    }
    return node;
  }

  function svgIcon(type) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.75');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');

    const paths = {
      play: () => {
        svg.setAttribute('width', '16');
        svg.setAttribute('height', '16');
        const p = document.createElementNS(ns, 'polygon');
        p.setAttribute('points', '7 5 19 12 7 19 7 5');
        p.setAttribute('fill', 'currentColor');
        p.setAttribute('stroke', 'none');
        svg.appendChild(p);
      },
      mail: () => {
        svg.setAttribute('width', '18');
        svg.setAttribute('height', '18');
        const r = document.createElementNS(ns, 'rect');
        r.setAttribute('x', '3');
        r.setAttribute('y', '5');
        r.setAttribute('width', '18');
        r.setAttribute('height', '14');
        r.setAttribute('rx', '2');
        const p = document.createElementNS(ns, 'polyline');
        p.setAttribute('points', '3 7 12 13 21 7');
        svg.append(r, p);
      },
      phone: () => {
        svg.setAttribute('width', '18');
        svg.setAttribute('height', '18');
        const p = document.createElementNS(ns, 'path');
        p.setAttribute('d', 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z');
        svg.appendChild(p);
      },
      link: () => {
        svg.setAttribute('width', '18');
        svg.setAttribute('height', '18');
        const p1 = document.createElementNS(ns, 'path');
        p1.setAttribute('d', 'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71');
        const p2 = document.createElementNS(ns, 'path');
        p2.setAttribute('d', 'M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71');
        svg.append(p1, p2);
      }
    };

    if (paths[type]) paths[type]();
    return svg;
  }

  /* ------------------------------------------------------------------------
     Native <dialog> Lightbox Controller (with Modern Web Guidance fallbacks)
     ------------------------------------------------------------------------ */
  let supportsDisplayTransition;
  function canTransitionDisplay() {
    if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
    if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
      return false;
    }
    const probe = document.createElement('div');
    probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
    document.body.appendChild(probe);
    void getComputedStyle(probe).display;
    probe.style.display = 'none';
    supportsDisplayTransition = getComputedStyle(probe).display === 'block';
    probe.remove();
    return supportsDisplayTransition;
  }

  function supportsTopLayerExit() {
    return Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay());
  }

  async function closeTopLayer(dialog) {
    if (!dialog || !dialog.open) return;
    if (!supportsTopLayerExit()) {
      dialog.setAttribute('data-closing', '');
      const animations = dialog.getAnimations({ subtree: true });
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((resolve) => setTimeout(resolve, 600))
        ]);
      }
      if (!dialog.hasAttribute('data-closing')) return;
      dialog.removeAttribute('data-closing');
    }
    dialog.close();
  }

  function createLightboxController() {
    const dialog = document.getElementById('lightbox');
    if (!dialog) return null;

    const closeBtn = document.getElementById('lightbox-close');
    const prevBtn = document.getElementById('lightbox-prev');
    const nextBtn = document.getElementById('lightbox-next');
    const counterEl = document.getElementById('lightbox-counter');
    const stageContent = document.getElementById('lightbox-content');
    const thumbsEl = document.getElementById('lightbox-thumbs');

    let items = [];
    let currentIndex = 0;
    let mode = 'audio';
    let activeMediaEl = null;

    function stopMedia() {
      if (activeMediaEl) {
        activeMediaEl.pause();
        activeMediaEl.removeAttribute('src');
        activeMediaEl.load();
        activeMediaEl = null;
      }
    }

    function renderSlide() {
      const item = items[currentIndex];
      if (!item || !stageContent) return;

      stopMedia();
      stageContent.replaceChildren();

      if (counterEl) {
        counterEl.textContent = `${currentIndex + 1} / ${items.length}`;
      }
      if (prevBtn) prevBtn.disabled = items.length <= 1;
      if (nextBtn) nextBtn.disabled = items.length <= 1;

      if (mode === 'video') {
        const video = el('video', {
          className: 'lightbox__video',
          controls: '',
          playsinline: '',
          preload: 'metadata',
          width: '1280',
          height: '720',
          poster: safeMediaUrl(item.poster),
          src: safeMediaUrl(item.videoSrc),
          'aria-label': item.client
        });
        activeMediaEl = video;

        const meta = el('div', { className: 'lightbox__meta' }, [
          el('h1', { id: 'lightbox-title', className: 'lightbox__title', textContent: item.client }),
          el('p', { className: 'lightbox__subtitle', textContent: item.role }),
          item.duration ? el('p', { className: 'lightbox__credit', textContent: `Duration: ${item.duration}` }) : null
        ]);
        stageContent.appendChild(el('div', { className: 'lightbox__slide' }, [video, meta]));
      } else {
        const artwork = el('img', {
          className: 'lightbox__artwork',
          src: safeMediaUrl(item.artwork),
          alt: item.artworkAlt || item.title,
          width: item.artworkAspect === 'square' ? '720' : '960',
          height: item.artworkAspect === 'square' ? '720' : '540',
          decoding: 'async'
        });
        const audio = el('audio', {
          className: 'lightbox__audio',
          controls: '',
          preload: 'metadata',
          src: safeMediaUrl(item.audioSrc),
          'aria-labelledby': 'lightbox-title'
        });
        activeMediaEl = audio;

        const meta = el('div', { className: 'lightbox__meta' }, [
          el('h1', { id: 'lightbox-title', className: 'lightbox__title', textContent: item.title }),
          el('p', {
            className: 'lightbox__subtitle',
            textContent: item.duration ? `${item.artist} · ${item.duration}` : item.artist
          }),
          item.credit ? el('p', { className: 'lightbox__credit', textContent: item.credit }) : null
        ]);
        stageContent.appendChild(el('div', { className: 'lightbox__slide' }, [artwork, audio, meta]));
      }

      if (thumbsEl) {
        const buttons = thumbsEl.querySelectorAll('.lightbox__thumb-btn');
        buttons.forEach((btn, idx) => {
          btn.setAttribute('aria-current', idx === currentIndex ? 'true' : 'false');
        });
      }
    }

    function renderThumbs() {
      if (!thumbsEl) return;
      thumbsEl.replaceChildren();
      items.forEach((item, idx) => {
        const imgSrc = mode === 'video' ? item.poster : item.artwork;
        const label = mode === 'video' ? item.client : `${item.title} — ${item.artist}`;
        const btn = el('button', {
          type: 'button',
          className: 'lightbox__thumb-btn',
          'aria-label': `View ${label}`,
          'aria-current': idx === currentIndex ? 'true' : 'false'
        }, [
          el('img', {
            className: 'lightbox__thumb-img',
            src: safeMediaUrl(imgSrc),
            alt: '',
            width: '136',
            height: '96',
            loading: 'lazy'
          })
        ]);
        btn.addEventListener('click', () => {
          currentIndex = idx;
          renderSlide();
        });
        thumbsEl.appendChild(btn);
      });
    }

    function step(delta) {
      if (items.length <= 1) return;
      currentIndex = (currentIndex + delta + items.length) % items.length;
      renderSlide();
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', () => closeTopLayer(dialog));
    }
    if (prevBtn) {
      prevBtn.addEventListener('click', () => step(-1));
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => step(1));
    }

    dialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      closeTopLayer(dialog);
    });

    dialog.addEventListener('close', () => {
      stopMedia();
      dialog.removeAttribute('data-closing');
      dialog.returnValue = '';
    });

    // Fallback light-dismiss where <dialog closedby="any"> is unsupported
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const isOutside = (e) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e) => {
        pressedOutside = isOutside(e);
      });
      dialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && isOutside(e)) {
          closeTopLayer(dialog);
        }
      });
    }

    document.addEventListener('keydown', (e) => {
      if (!dialog.open) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        step(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        step(1);
      }
    });

    return {
      open(nextMode, nextItems, index = 0) {
        mode = nextMode;
        items = nextItems;
        currentIndex = Math.max(0, Math.min(index, items.length - 1));
        renderThumbs();
        renderSlide();
        dialog.showModal();
        if (closeBtn) closeBtn.focus();
      }
    };
  }

  /* ------------------------------------------------------------------------
     Editorial Scroll Reveal & Motion Preset Engine
     ------------------------------------------------------------------------ */
  const VALID_PACES = new Set(['reference', 'balanced', 'snappy']);
  const VALID_HOVERS = new Set(['soft-dim', 'editorial-lift', 'minimal']);
  const VALID_PRESETS = new Set([
    'editorial-split',
    'fade-in',
    'fade-up',
    'fade-down',
    'fade-left',
    'fade-right',
    'zoom-out',
    'stagger-up',
    'none'
  ]);
  const DEFAULT_ANIMATIONS = {
    pace: 'reference',
    cardHover: 'soft-dim',
    sections: {
      header: 'fade-in',
      hero: 'fade-in',
      about: 'editorial-split',
      galleries: 'editorial-split',
      audioIndex: 'fade-in',
      audioDetail: 'fade-up',
      video: 'editorial-split',
      contact: 'fade-in',
      footer: 'editorial-split'
    }
  };

  let revealObserver = null;

  function normalizeAnimations(data) {
    const raw = data && typeof data.animations === 'object' ? data.animations : {};
    const rawSecs = raw && typeof raw.sections === 'object' ? raw.sections : {};
    const sections = {};
    for (const [k, def] of Object.entries(DEFAULT_ANIMATIONS.sections)) {
      const candidate = rawSecs?.[k];
      sections[k] = VALID_PRESETS.has(candidate) ? candidate : def;
    }
    return {
      pace: VALID_PACES.has(raw?.pace) ? raw.pace : DEFAULT_ANIMATIONS.pace,
      cardHover: VALID_HOVERS.has(raw?.cardHover) ? raw.cardHover : DEFAULT_ANIMATIONS.cardHover,
      sections
    };
  }

  function prefersReducedMotion() {
    return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  }

  function stampAnimIndices(secEl) {
    if (!secEl) return;
    Array.from(secEl.querySelectorAll('[data-anim-role]')).forEach((node, idx) => {
      node.style.setProperty('--anim-index', String(Math.min(idx, 8)));
    });
    if (secEl.dataset.animSection === 'contact') {
      Array.from(secEl.querySelectorAll('#contact-links-list > li')).forEach((li, idx) => {
        li.style.setProperty('--anim-index', String(Math.min(idx, 8)));
      });
    }
  }

  function getRevealObserver() {
    if (revealObserver || !('IntersectionObserver' in window)) return revealObserver;
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const target = entry.target;
        target.dataset.animState = 'in';
        revealObserver.unobserve(target);
      });
    }, {
      rootMargin: '0px 0px -6% 0px',
      threshold: 0.05
    });
    return revealObserver;
  }

  function applyAnimationsConfig(data, { observe = true } = {}) {
    const cfg = normalizeAnimations(data);
    const reduced = prefersReducedMotion();

    document.body.dataset.animPace = cfg.pace;
    document.body.dataset.cardHover = cfg.cardHover;

    if (!reduced) {
      document.documentElement.classList.add('js-anim-ready');
    } else {
      document.documentElement.classList.remove('js-anim-ready');
    }

    document.querySelectorAll('[data-anim-section]').forEach((sec) => {
      const key = sec.dataset.animSection;
      const preset = cfg.sections[key] || 'fade-in';
      sec.dataset.animPreset = preset;
      stampAnimIndices(sec);

      if (reduced || preset === 'none' || !('IntersectionObserver' in window)) {
        sec.dataset.animState = 'in';
        if (revealObserver) revealObserver.unobserve(sec);
        return;
      }

      if (sec.dataset.animState !== 'in') {
        if (observe) {
          const rect = sec.getBoundingClientRect();
          if (rect.top < window.innerHeight * 0.96 && rect.bottom > 0) {
            sec.dataset.animState = 'in';
          } else {
            sec.dataset.animState = 'pending';
            const obs = getRevealObserver();
            if (obs) obs.observe(sec);
          }
        } else if (!sec.dataset.animState) {
          sec.dataset.animState = 'in';
        }
      }
    });
  }

  function replaySectionAnimation(secEl, shouldScroll = false) {
    if (!secEl) return;
    const reduced = prefersReducedMotion();
    stampAnimIndices(secEl);

    if (shouldScroll) {
      const key = secEl.dataset.animSection;
      const behavior = reduced ? 'auto' : 'smooth';
      if (key === 'header' || key === 'hero') {
        window.scrollTo({ top: 0, behavior });
      } else {
        secEl.scrollIntoView({ behavior, block: 'center' });
      }
    }

    if (revealObserver) revealObserver.unobserve(secEl);

    if (reduced || secEl.dataset.animPreset === 'none') {
      secEl.dataset.animState = 'in';
      return;
    }

    if (secEl._animRaf) {
      cancelAnimationFrame(secEl._animRaf);
      secEl._animRaf = 0;
    }

    secEl.dataset.animState = 'reset';
    void secEl.offsetWidth;
    secEl._animRaf = requestAnimationFrame(() => {
      secEl._animRaf = 0;
      secEl.dataset.animState = 'in';
    });
  }

  /* ------------------------------------------------------------------------
     Shared Header / Footer Synchronization (when revision changes via /admin/)
     ------------------------------------------------------------------------ */
  function syncSharedChrome(data) {
    const brandNameEl = document.querySelector('.brand-name');
    const brandHandleEl = document.querySelector('.brand-handle');
    if (brandNameEl && data.site?.brandName) brandNameEl.textContent = data.site.brandName;
    if (brandHandleEl && data.site?.handle) brandHandleEl.textContent = data.site.handle;

    const footerName = document.getElementById('footer-display-name');
    const footerEmail = document.getElementById('footer-email');
    const footerPhone = document.getElementById('footer-phone');
    const footerLinks = document.getElementById('footer-social-links');

    if (data.contact) {
      if (footerName) footerName.textContent = data.contact.displayName || '';
      if (footerEmail) {
        footerEmail.textContent = data.contact.email || '';
        footerEmail.setAttribute('href', `mailto:${data.contact.email || ''}`);
      }
      if (footerPhone) {
        footerPhone.textContent = data.contact.phone || '';
        const digits = String(data.contact.phone || '').replace(/[^\d+]/g, '');
        footerPhone.setAttribute('href', `tel:${digits}`);
      }
      if (footerLinks && Array.isArray(data.contact.links)) {
        footerLinks.replaceChildren();
        data.contact.links.forEach((item) => {
          const a = el('a', {
            className: 'footer-link',
            href: safeHref(item.url),
            target: '_blank',
            rel: 'noopener noreferrer',
            textContent: item.label
          });
          footerLinks.appendChild(a);
        });
      }
    }
  }

  /* ------------------------------------------------------------------------
     Page-specific Initializers & Dynamic Hydration
     ------------------------------------------------------------------------ */
  function hydrateHome(data) {
    const h = data.home;
    if (!h) return;

    const heroImg = document.getElementById('home-hero-img');
    const heroCaption = document.getElementById('home-hero-caption');
    if (heroImg && h.heroImage) {
      heroImg.src = safeMediaUrl(h.heroImage);
      heroImg.alt = h.heroAlt || '';
    }
    if (heroCaption) heroCaption.textContent = h.heroCaption || '';

    const aboutHeading = document.getElementById('home-about-heading');
    const aboutText = document.getElementById('home-about-text');
    const portraitImg = document.getElementById('home-portrait-img');
    const sigImg = document.getElementById('home-signature-img');
    if (aboutHeading) aboutHeading.textContent = h.aboutHeading || 'ABOUT ME';
    if (aboutText && Array.isArray(h.aboutParagraphs)) {
      aboutText.replaceChildren(...h.aboutParagraphs.map((p) => el('p', { textContent: p })));
    }
    if (portraitImg && h.portraitImage) {
      portraitImg.src = safeMediaUrl(h.portraitImage);
      portraitImg.alt = h.portraitAlt || '';
    }
    if (sigImg) {
      if (h.showSignature === false || !h.signatureImage) {
        sigImg.hidden = true;
      } else {
        sigImg.hidden = false;
        sigImg.src = safeMediaUrl(h.signatureImage);
      }
    }

    const galHeading = document.getElementById('home-galleries-heading');
    const galSub = document.getElementById('home-galleries-subtitle');
    const galGrid = document.getElementById('home-galleries-grid');
    if (galHeading) galHeading.textContent = h.galleriesHeading || 'MY GALLERIES';
    if (galSub) galSub.textContent = h.galleriesSubtitle || '';
    if (galGrid && Array.isArray(h.galleries)) {
      galGrid.replaceChildren();
      h.galleries.forEach((g) => {
        const card = el('a', {
          className: 'vertical-card',
          'data-anim-role': 'item',
          href: safeHref(g.href)
        }, [
          el('div', { className: 'vertical-card__frame' }, [
            el('img', {
              className: 'vertical-card__img',
              src: safeMediaUrl(g.image),
              alt: g.alt || g.title,
              width: '720',
              height: '900',
              loading: 'lazy',
              decoding: 'async'
            })
          ]),
          el('h3', { className: 'vertical-card__title', textContent: g.title })
        ]);
        galGrid.appendChild(card);
      });
      stampAnimIndices(galGrid.closest('[data-anim-section]'));
    }
  }

  let videoEventsBound = false;

  function renderAudioRoute(lightbox) {
    const audioData = currentData?.audio;
    if (!audioData || !Array.isArray(audioData.collections)) return;

    const pageSec = document.getElementById('audio-page-section');
    const indexSection = document.getElementById('audio-index');
    const detailSection = document.getElementById('audio-detail');
    const detailSubbar = document.getElementById('audio-detail-subbar');
    const detailCrumb = document.getElementById('audio-detail-crumb');
    const gridTracks = document.getElementById('audio-tracks-grid');
    const mainTitle = document.getElementById('audio-main-title');
    const mainIntro = document.getElementById('audio-main-intro');
    const detailCredit = document.getElementById('audio-detail-credit');
    const detailDesc = document.getElementById('audio-detail-description');

    const slug = decodeURIComponent(window.location.hash.replace(/^#/, '').trim());
    const col = slug ? audioData.collections.find((c) => c.id === slug) : null;
    const hasMounted = document.documentElement.classList.contains('js-anim-ready') || Boolean(pageSec?.dataset.animState);
    const animCfg = normalizeAnimations(currentData);

    if (!col) {
      const switched = Boolean(pageSec && pageSec.dataset.animSection !== 'audioIndex');
      if (indexSection) indexSection.hidden = false;
      if (detailSection) detailSection.hidden = true;
      if (detailSubbar) detailSubbar.hidden = true;
      if (mainTitle) mainTitle.textContent = audioData.heading || 'AUDIO';
      if (mainIntro) {
        mainIntro.hidden = false;
        mainIntro.textContent = audioData.intro || '';
      }
      if (detailCredit) detailCredit.hidden = true;
      if (detailDesc) detailDesc.hidden = true;
      document.title = 'Audio — PHAN QUOC DAT (+84pastel)';

      if (pageSec) {
        pageSec.dataset.animSection = 'audioIndex';
        delete pageSec.dataset.activeCollection;
        pageSec.dataset.animPreset = animCfg.sections.audioIndex;
        stampAnimIndices(pageSec);
        if (hasMounted && switched) {
          replaySectionAnimation(pageSec, false);
        }
      }
      return;
    }

    const switched = Boolean(
      pageSec &&
      (pageSec.dataset.animSection !== 'audioDetail' || pageSec.dataset.activeCollection !== col.id)
    );

    if (indexSection) indexSection.hidden = true;
    if (detailSection) detailSection.hidden = false;
    if (detailSubbar) detailSubbar.hidden = false;
    if (detailCrumb) detailCrumb.textContent = col.title;
    if (mainTitle) mainTitle.textContent = col.title;
    if (mainIntro) mainIntro.hidden = true;

    if (detailCredit) {
      detailCredit.hidden = !col.credit;
      detailCredit.textContent = col.credit || '';
    }
    if (detailDesc) {
      detailDesc.hidden = !col.description;
      detailDesc.textContent = col.description || '';
    }

    document.title = `${col.title} · Audio — PHAN QUOC DAT (+84pastel)`;

    if (gridTracks) {
      gridTracks.replaceChildren();
      const tracks = Array.isArray(col.tracks) ? col.tracks : [];
      const itemsWithCredit = tracks.map((t) => ({ ...t, credit: col.credit }));

      tracks.forEach((track, idx) => {
        const isSquare = track.artworkAspect === 'square';
        const tile = el('button', {
          type: 'button',
          className: 'media-tile',
          'data-anim-role': 'item'
        }, [
          el('div', {
            className: `media-tile__thumb-wrap ${isSquare ? 'media-tile__thumb-wrap--square' : ''}`
          }, [
            el('img', {
              className: 'media-tile__img',
              src: safeMediaUrl(track.artwork),
              alt: track.artworkAlt || track.title,
              width: isSquare ? '720' : '960',
              height: isSquare ? '720' : '540',
              loading: idx < 3 ? 'eager' : 'lazy',
              decoding: 'async'
            }),
            el('span', { className: 'media-tile__play', 'aria-hidden': 'true' }, [svgIcon('play')]),
            track.duration ? el('span', { className: 'media-tile__duration', textContent: track.duration }) : null
          ]),
          el('div', { className: 'media-tile__body' }, [
            el('h2', { className: 'media-tile__title', textContent: track.title }),
            el('p', { className: 'media-tile__sub', textContent: track.artist })
          ])
        ]);
        tile.addEventListener('click', () => {
          if (lightbox) lightbox.open('audio', itemsWithCredit, idx);
        });
        gridTracks.appendChild(tile);
      });
    }

    if (pageSec) {
      pageSec.dataset.animSection = 'audioDetail';
      pageSec.dataset.activeCollection = col.id;
      pageSec.dataset.animPreset = animCfg.sections.audioDetail;
      stampAnimIndices(pageSec);
      if (hasMounted && switched) {
        replaySectionAnimation(pageSec, false);
      }
    }
  }

  function renderAudioPage(data, lightbox, forceRenderIndex) {
    const audioData = data.audio;
    if (!audioData || !Array.isArray(audioData.collections)) return;

    const gridIndex = document.getElementById('audio-collections-grid');
    const backBtn = document.getElementById('audio-back-btn');

    if (forceRenderIndex && gridIndex) {
      gridIndex.replaceChildren();
      audioData.collections.forEach((col) => {
        const count = Array.isArray(col.tracks) ? col.tracks.length : 0;
        const card = el('a', {
          className: 'vertical-card',
          'data-anim-role': 'item',
          href: `#${encodeURIComponent(col.id)}`
        }, [
          el('div', { className: 'vertical-card__frame' }, [
            el('img', {
              className: 'vertical-card__img',
              src: safeMediaUrl(col.cover),
              alt: col.coverAlt || col.title,
              width: '660',
              height: '880',
              loading: 'lazy',
              decoding: 'async'
            })
          ]),
          el('h2', { className: 'vertical-card__title', textContent: col.title }),
          el('p', { className: 'vertical-card__meta', textContent: `${count} ${count === 1 ? 'track' : 'tracks'}` })
        ]);
        gridIndex.appendChild(card);
      });
      stampAnimIndices(gridIndex.closest('[data-anim-section]'));
    }

    if (!audioEventsBound) {
      audioEventsBound = true;
      if (backBtn) {
        backBtn.addEventListener('click', (e) => {
          e.preventDefault();
          history.pushState(null, '', window.location.pathname + window.location.search);
          renderAudioRoute(lightbox);
          if (isPreview) {
            window.parent.postMessage({
              type: '84pastel-preview-nav',
              page: 'audio',
              hash: ''
            }, window.location.origin);
          }
        });
      }
      window.addEventListener('hashchange', () => {
        renderAudioRoute(lightbox);
        if (isPreview) {
          window.parent.postMessage({
            type: '84pastel-preview-nav',
            page: 'audio',
            hash: window.location.hash
          }, window.location.origin);
        }
      });
    }

    renderAudioRoute(lightbox);
  }

  function renderVideoPage(data, lightbox, forceRender) {
    const videoData = data.video;
    if (!videoData || !Array.isArray(videoData.sections)) return;

    const container = document.getElementById('video-sections-wrap');
    const headingEl = document.getElementById('video-main-title');
    const introEl = document.getElementById('video-main-intro');
    if (forceRender) {
      if (headingEl) headingEl.textContent = videoData.heading || 'VIDEO';
      if (introEl) introEl.textContent = videoData.intro || '';
    }

    if (forceRender && container) {
      container.replaceChildren();
      let globalOffset = 0;
      videoData.sections.forEach((sec) => {
        const group = el('section', { className: 'video-category-group' }, [
          el('h2', { className: 'video-category-title', 'data-anim-role': 'heading', textContent: sec.title })
        ]);
        const grid = el('div', { className: 'media-gallery-grid media-gallery-grid--video' });
        const secItems = Array.isArray(sec.items) ? sec.items : [];

        secItems.forEach((item, localIdx) => {
          const itemIdx = globalOffset + localIdx;
          const tile = el('button', {
            type: 'button',
            className: 'media-tile',
            'data-anim-role': 'item',
            'data-video-index': String(itemIdx)
          }, [
            el('div', { className: 'media-tile__thumb-wrap media-tile__thumb-wrap--video' }, [
              el('img', {
                className: 'media-tile__img',
                src: safeMediaUrl(item.poster),
                alt: item.posterAlt || item.client,
                width: '960',
                height: '540',
                loading: itemIdx < 2 ? 'eager' : 'lazy',
                decoding: 'async'
              }),
              el('span', { className: 'media-tile__play', 'aria-hidden': 'true' }, [svgIcon('play')]),
              item.duration ? el('span', { className: 'media-tile__duration', textContent: item.duration }) : null
            ]),
            el('div', { className: 'media-tile__body' }, [
              el('h3', { className: 'media-tile__title', textContent: item.client }),
              el('p', { className: 'media-tile__sub', textContent: item.role })
            ])
          ]);
          grid.appendChild(tile);
        });

        globalOffset += secItems.length;
        group.appendChild(grid);
        container.appendChild(group);
      });
      stampAnimIndices(container.closest('[data-anim-section]'));
    }

    if (!videoEventsBound && container) {
      videoEventsBound = true;
      container.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-video-index]');
        if (!btn) return;
        const idx = Number(btn.getAttribute('data-video-index')) || 0;
        const flatItems = [];
        (currentData?.video?.sections || []).forEach((sec) => {
          if (Array.isArray(sec.items)) flatItems.push(...sec.items);
        });
        if (lightbox && flatItems[idx]) {
          lightbox.open('video', flatItems, idx);
        }
      });
    }
  }

  function hydrateContact(data) {
    const c = data.contact;
    if (!c) return;

    const bg = document.getElementById('contact-bg-img');
    const heading = document.getElementById('contact-heading');
    const italic = document.getElementById('contact-italic');
    const prompt = document.getElementById('contact-prompt');
    const linksList = document.getElementById('contact-links-list');
    const sigImg = document.querySelector('.contact-card__signature');

    if (bg && c.backdropImage) bg.src = safeMediaUrl(c.backdropImage);
    if (heading) heading.textContent = c.heading || 'CONTACT';
    if (italic) italic.textContent = c.welcomeItalic || '';
    if (prompt) prompt.textContent = c.promptText || '';
    if (sigImg) {
      const showSig = data.home?.showSignature !== false && Boolean(data.home?.signatureImage);
      sigImg.hidden = !showSig;
      if (showSig) sigImg.src = safeMediaUrl(data.home.signatureImage);
    }

    if (linksList) {
      linksList.replaceChildren();
      if (c.email) {
        linksList.appendChild(el('li', {}, [
          el('a', { className: 'contact-direct-link', href: `mailto:${c.email}` }, [
            svgIcon('mail'),
            el('span', { textContent: c.email })
          ])
        ]));
      }
      if (c.phone) {
        const digits = String(c.phone).replace(/[^\d+]/g, '');
        linksList.appendChild(el('li', {}, [
          el('a', { className: 'contact-direct-link', href: `tel:${digits}` }, [
            svgIcon('phone'),
            el('span', { textContent: c.phone })
          ])
        ]));
      }
      if (Array.isArray(c.links)) {
        c.links.forEach((item) => {
          linksList.appendChild(el('li', {}, [
            el('a', {
              className: 'contact-direct-link',
              href: safeHref(item.url),
              target: '_blank',
              rel: 'noopener noreferrer'
            }, [
              svgIcon('link'),
              el('span', { textContent: item.label })
            ])
          ]));
        });
      }
      stampAnimIndices(linksList.closest('[data-anim-section]'));
    }
  }

  function renderPage(data, lightbox, forceRender) {
    const page = document.body.dataset.page || 'home';
    if (forceRender) {
      syncSharedChrome(data);
    }
    if (page === 'home' && forceRender) {
      hydrateHome(data);
    } else if (page === 'audio') {
      renderAudioPage(data, lightbox, forceRender);
    } else if (page === 'video') {
      renderVideoPage(data, lightbox, forceRender);
    } else if (page === 'contact' && forceRender) {
      hydrateContact(data);
    }
  }

  function setupPreviewBridge(lightbox) {
    if (!isPreview) return;

    window.addEventListener('message', (event) => {
      if (event.origin !== window.location.origin) return;
      const msg = event.data;
      if (!msg || typeof msg !== 'object') return;

      if (msg.type === '84pastel-preview' && msg.payload) {
        previewOverrides = msg.previewOverrides || {};
        currentData = msg.payload;
        renderPage(currentData, lightbox, true);
        applyAnimationsConfig(currentData, { observe: false });
      } else if (msg.type === '84pastel-preview-hash') {
        const rawHash = String(msg.hash || '').trim();
        const nextHash = rawHash ? (rawHash.startsWith('#') ? rawHash : `#${rawHash}`) : '';
        history.replaceState(null, '', window.location.pathname + window.location.search + nextHash);
        if ((document.body.dataset.page || '') === 'audio' && currentData) {
          renderAudioRoute(lightbox);
        }
      } else if (msg.type === '84pastel-preview-replay') {
        if (msg.section === 'all') {
          document.querySelectorAll('[data-anim-section]').forEach((sec) => {
            replaySectionAnimation(sec, false);
          });
        } else if (msg.section) {
          const secKey = String(msg.section);
          let target = Array.from(document.querySelectorAll('[data-anim-section]'))
            .find((elNode) => elNode.dataset.animSection === secKey);
          if (!target && (secKey === 'audioIndex' || secKey === 'audioDetail')) {
            target = document.getElementById('audio-page-section');
          }
          if (target) {
            replaySectionAnimation(target, true);
          }
        }
      }
    });

    // Keep ?preview=1 when navigating between portfolio pages inside the preview pane
    document.addEventListener('click', (event) => {
      const anchor = event.target.closest('a[href]');
      if (!anchor) return;
      const rawHref = anchor.getAttribute('href') || '';
      if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:') || anchor.target === '_blank') {
        return;
      }
      try {
        const url = new URL(anchor.href, window.location.href);
        if (url.origin !== window.location.origin) return;
        if (url.pathname === window.location.pathname && url.hash) return;
        event.preventDefault();
        url.searchParams.set('preview', '1');
        const targetPage = url.pathname.includes('audio') ? 'audio'
          : url.pathname.includes('video') ? 'video'
          : url.pathname.includes('contact') ? 'contact' : 'home';
        window.parent.postMessage({
          type: '84pastel-preview-nav',
          page: targetPage,
          hash: url.hash
        }, window.location.origin);
        window.location.href = url.toString();
      } catch {
        // Let normal navigation handle malformed hrefs
      }
    });
  }

  /* ------------------------------------------------------------------------
     Bootstrap
     ------------------------------------------------------------------------ */
  async function init() {
    const page = document.body.dataset.page || 'home';
    const metaRev = document.querySelector('meta[name="portfolio-rev"]')?.getAttribute('content') || '';
    const lightbox = createLightboxController();

    setupPreviewBridge(lightbox);

    let data = null;
    try {
      const resp = await fetch(DATA_URL, { cache: 'no-cache' });
      if (resp.ok) {
        data = await resp.json();
      }
    } catch {
      // Static markup already covers initial snapshot gracefully
    }

    if (data) {
      currentData = data;
      const changed = Boolean(data.revision && data.revision !== metaRev);
      renderPage(data, lightbox, changed);
    }

    applyAnimationsConfig(data || {}, { observe: true });

    const motionMq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    motionMq?.addEventListener?.('change', () => {
      applyAnimationsConfig(currentData || {}, { observe: false });
    });

    if (isPreview) {
      window.parent.postMessage({
        type: '84pastel-preview-ready',
        page,
        hash: window.location.hash
      }, window.location.origin);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
