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
      pause: () => {
        svg.setAttribute('width', '14');
        svg.setAttribute('height', '14');
        const r1 = document.createElementNS(ns, 'rect');
        r1.setAttribute('x', '6');
        r1.setAttribute('y', '4');
        r1.setAttribute('width', '4');
        r1.setAttribute('height', '16');
        r1.setAttribute('fill', 'currentColor');
        r1.setAttribute('stroke', 'none');
        const r2 = document.createElementNS(ns, 'rect');
        r2.setAttribute('x', '14');
        r2.setAttribute('y', '4');
        r2.setAttribute('width', '4');
        r2.setAttribute('height', '16');
        r2.setAttribute('fill', 'currentColor');
        r2.setAttribute('stroke', 'none');
        svg.append(r1, r2);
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
      },
      volume: () => {
        svg.setAttribute('width', '18');
        svg.setAttribute('height', '18');
        const poly = document.createElementNS(ns, 'polygon');
        poly.setAttribute('points', '11 5 6 9 2 9 2 15 6 15 11 19 11 5');
        const wave = document.createElementNS(ns, 'path');
        wave.setAttribute('d', 'M15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14');
        svg.append(poly, wave);
      },
      volumeMuted: () => {
        svg.setAttribute('width', '18');
        svg.setAttribute('height', '18');
        const poly = document.createElementNS(ns, 'polygon');
        poly.setAttribute('points', '11 5 6 9 2 9 2 15 6 15 11 19 11 5');
        const l1 = document.createElementNS(ns, 'line');
        l1.setAttribute('x1', '22');
        l1.setAttribute('y1', '9');
        l1.setAttribute('x2', '16');
        l1.setAttribute('y2', '15');
        const l2 = document.createElementNS(ns, 'line');
        l2.setAttribute('x1', '16');
        l2.setAttribute('y1', '9');
        l2.setAttribute('x2', '22');
        l2.setAttribute('y2', '15');
        svg.append(poly, l1, l2);
      }
    };

    if (paths[type]) paths[type]();
    return svg;
  }

  function inferMediaType(url, explicitType) {
    if (explicitType === 'video' || explicitType === 'image') return explicitType;
    const raw = String(url || '').trim().toLowerCase();
    if (!raw || raw.startsWith('blob:')) return 'image';
    if (/\.(mp4|webm|mov|m4v|ogv)(?:[?#].*)?$/.test(raw)) return 'video';
    return 'image';
  }

  function attachYouTubeThumbFallback(imgEl) {
    if (!imgEl || imgEl.dataset.ytFallbackBound === 'true') return;
    imgEl.dataset.ytFallbackBound = 'true';
    imgEl.addEventListener('load', () => {
      if (imgEl.naturalWidth > 0 && imgEl.naturalWidth <= 120 && imgEl.src.includes('/maxresdefault.jpg')) {
        imgEl.src = imgEl.src.replace('/maxresdefault.jpg', '/hqdefault.jpg');
      }
    });
  }

  function createDisplayMedia(opts) {
    const {
      id,
      className,
      url,
      mediaType,
      alt = '',
      width,
      height,
      eager = false,
      decorative = false,
      nonInteractive = false
    } = opts || {};

    const resolvedSrc = safeMediaUrl(url);
    const kind = inferMediaType(url, mediaType);

    if (kind === 'video') {
      const reduced = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
      const videoAttrs = {
        id: id || undefined,
        className,
        src: resolvedSrc,
        width: width ? String(width) : undefined,
        height: height ? String(height) : undefined,
        muted: '',
        loop: '',
        playsinline: '',
        preload: eager ? 'auto' : 'metadata',
        loading: eager ? undefined : 'lazy'
      };
      if (!reduced) {
        videoAttrs.autoplay = '';
      }
      if (nonInteractive) {
        videoAttrs.disablepictureinpicture = '';
        videoAttrs.disableremoteplayback = '';
        videoAttrs.tabindex = '-1';
        videoAttrs['aria-hidden'] = 'true';
      } else if (decorative || !alt) {
        videoAttrs['aria-hidden'] = 'true';
      } else {
        videoAttrs['aria-label'] = alt;
      }
      const video = el('video', videoAttrs);
      video.muted = true;
      video.defaultMuted = true;
      video.loop = true;
      video.playsInline = true;
      if (nonInteractive) {
        video.disablePictureInPicture = true;
        video.disableRemotePlayback = true;
      }
      if (!reduced) {
        video.autoplay = true;
      }
      return video;
    }

    const img = el('img', {
      id: id || undefined,
      className,
      src: resolvedSrc,
      alt,
      width: width ? String(width) : undefined,
      height: height ? String(height) : undefined,
      loading: eager ? undefined : 'lazy',
      decoding: 'async'
    });
    attachYouTubeThumbFallback(img);
    return img;
  }

  function mountDisplayMedia(hostEl, opts) {
    if (!hostEl) return null;
    const resolvedSrc = safeMediaUrl(opts.url);
    const kind = inferMediaType(opts.url, opts.mediaType);
    const existing = opts.id ? document.getElementById(opts.id) : hostEl.querySelector('img, video');
    const expectedTag = kind === 'video' ? 'VIDEO' : 'IMG';

    if (existing && existing.parentElement === hostEl && existing.tagName === expectedTag) {
      if (existing.getAttribute('src') !== resolvedSrc) {
        existing.src = resolvedSrc;
        if (kind === 'video') {
          existing.load();
          const sec = hostEl.closest('[data-anim-section]');
          const reduced = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
          const paused = hostEl.closest('.cover-hero__media, #home-portrait-frame')?.dataset.videoPaused === 'true';
          if (!reduced && !paused && (!sec || sec.dataset.animState !== 'out')) {
            existing.play().catch(() => {});
          }
        } else {
          attachYouTubeThumbFallback(existing);
        }
      }
      if (kind === 'image') {
        existing.alt = opts.alt || '';
        attachYouTubeThumbFallback(existing);
      } else if (opts.nonInteractive) {
        existing.removeAttribute('controls');
        existing.setAttribute('disablepictureinpicture', '');
        existing.setAttribute('disableremoteplayback', '');
        existing.setAttribute('tabindex', '-1');
        existing.setAttribute('aria-hidden', 'true');
        existing.removeAttribute('aria-label');
        existing.disablePictureInPicture = true;
        existing.disableRemotePlayback = true;
      } else if (!opts.decorative && opts.alt) {
        existing.setAttribute('aria-label', opts.alt);
        existing.removeAttribute('aria-hidden');
      } else {
        existing.removeAttribute('aria-label');
        existing.setAttribute('aria-hidden', 'true');
      }
      return existing;
    }

    const node = createDisplayMedia(opts);
    if (existing && existing.parentElement === hostEl) {
      existing.replaceWith(node);
    } else if (opts.clearHost) {
      hostEl.replaceChildren(node);
    } else {
      hostEl.prepend(node);
    }
    if (kind === 'video') {
      const sec = hostEl.closest('[data-anim-section]');
      const reduced = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
      const paused = hostEl.closest('.cover-hero__media, #home-portrait-frame')?.dataset.videoPaused === 'true';
      if (!reduced && !paused && (!sec || sec.dataset.animState !== 'out')) {
        node.play().catch(() => {});
      }
    }
    return node;
  }

  function syncPauseButton(frameEl, mediaEl) {
    if (!frameEl) return;
    const existingBtn = frameEl.querySelector(':scope > .display-video-toggle');
    if (!mediaEl || mediaEl.tagName !== 'VIDEO') {
      if (existingBtn) existingBtn.remove();
      delete frameEl.dataset.videoPaused;
      return;
    }

    const btn = existingBtn || el('button', {
      type: 'button',
      className: 'display-video-toggle'
    });

    const renderState = () => {
      const isPaused = frameEl.dataset.videoPaused === 'true' || mediaEl.paused;
      btn.setAttribute('aria-label', isPaused ? 'Play background video' : 'Pause background video');
      btn.setAttribute('title', isPaused ? 'Play video' : 'Pause video');
      btn.replaceChildren(svgIcon(isPaused ? 'play' : 'pause'));
    };

    btn.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (mediaEl.paused) {
        delete frameEl.dataset.videoPaused;
        mediaEl.play().catch(() => {});
      } else {
        frameEl.dataset.videoPaused = 'true';
        mediaEl.pause();
      }
      renderState();
    };

    mediaEl.onplay = renderState;
    mediaEl.onpause = renderState;

    if (!existingBtn) {
      frameEl.appendChild(btn);
    }
    if (prefersReducedMotion()) {
      frameEl.dataset.videoPaused = 'true';
      mediaEl.pause();
    }
    renderState();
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

  const MAX_SAMPLE_SECONDS = 60;

  function parseSampleStart(val) {
    if (typeof val === 'number') {
      return Number.isFinite(val) && val >= 0 ? Math.floor(val) : 0;
    }
    const raw = String(val || '').trim();
    if (!raw) return 0;
    if (/^\d+$/.test(raw)) return Math.max(0, parseInt(raw, 10));
    const parts = raw.split(':').map((p) => Number(p.trim()));
    if (parts.some((n) => !Number.isFinite(n) || n < 0)) return 0;
    if (parts.length === 2) return Math.floor(parts[0] * 60 + parts[1]);
    if (parts.length === 3) return Math.floor(parts[0] * 3600 + parts[1] * 60 + parts[2]);
    return 0;
  }

  function formatTimeSec(sec) {
    const total = Math.max(0, Math.floor(Number(sec) || 0));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  function normalizeVolume(val) {
    if (val === undefined || val === null || val === '') return 100;
    const n = Number(val);
    if (!Number.isFinite(n)) return 100;
    return Math.max(0, Math.min(100, Math.round(n)));
  }

  function extractYouTubeId(input) {
    const raw = String(input || '').trim();
    if (!raw) return '';
    if (/^[A-Za-z0-9_-]{11}$/.test(raw)) return raw;
    try {
      const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`);
      const host = url.hostname.replace(/^www\./i, '').toLowerCase();
      let candidate = '';
      if (host === 'youtu.be') {
        candidate = url.pathname.split('/').filter(Boolean)[0] || '';
      } else if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com' || host === 'youtube-nocookie.com') {
        const parts = url.pathname.split('/').filter(Boolean);
        if (url.searchParams.get('v')) {
          candidate = url.searchParams.get('v');
        } else if (parts.length >= 2 && (parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live' || parts[0] === 'v')) {
          candidate = parts[1];
        }
      }
      return /^[A-Za-z0-9_-]{11}$/.test(candidate) ? candidate : '';
    } catch {
      return '';
    }
  }

  function isYouTubeItem(item) {
    if (!item || typeof item !== 'object') return '';
    if (item.videoType === 'file') return extractYouTubeId(item.videoSrc);
    if (item.videoType === 'youtube') return extractYouTubeId(item.youtubeUrl || item.videoSrc);
    return extractYouTubeId(item.youtubeUrl || item.videoSrc);
  }

  let ytApiPromise = null;
  function loadYouTubeIframeApi() {
    if (window.YT?.Player) return Promise.resolve(window.YT);
    if (ytApiPromise) return ytApiPromise;
    ytApiPromise = new Promise((resolve, reject) => {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (typeof prev === 'function') {
          try { prev(); } catch {}
        }
        resolve(window.YT);
      };
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => reject(new Error('YouTube IFrame API failed to load'));
      document.head.appendChild(script);
    });
    return ytApiPromise;
  }

  function sampleWindowText(startSec, endSec) {
    if (startSec > 0) {
      return `Sample preview · ${formatTimeSec(startSec)}–${formatTimeSec(endSec)} (1:00 max)`;
    }
    return 'Sample preview · 1:00 max';
  }

  function attachSampleCap(mediaEl, startSec, noteEl) {
    let effectiveStart = Math.max(0, startSec);
    let effectiveEnd = effectiveStart + MAX_SAMPLE_SECONDS;
    let baseNote = sampleWindowText(effectiveStart, effectiveEnd);
    if (noteEl) noteEl.textContent = baseNote;

    mediaEl.addEventListener('loadedmetadata', () => {
      const dur = Number.isFinite(mediaEl.duration) && mediaEl.duration > 0 ? mediaEl.duration : Infinity;
      effectiveStart = dur < Infinity && startSec >= dur ? 0 : Math.max(0, startSec);
      effectiveEnd = Math.min(effectiveStart + MAX_SAMPLE_SECONDS, dur);
      const shownEnd = Number.isFinite(effectiveEnd) ? Math.round(effectiveEnd) : effectiveStart + MAX_SAMPLE_SECONDS;
      baseNote = sampleWindowText(effectiveStart, shownEnd);
      if (noteEl) noteEl.textContent = baseNote;
      if (effectiveStart > 0 && mediaEl.currentTime < effectiveStart) {
        try { mediaEl.currentTime = effectiveStart; } catch {}
      }
    });

    mediaEl.addEventListener('seeking', () => {
      if (mediaEl.currentTime < effectiveStart) {
        mediaEl.currentTime = effectiveStart;
      } else if (mediaEl.currentTime >= effectiveEnd) {
        mediaEl.currentTime = Math.max(effectiveStart, effectiveEnd - 0.1);
      }
    });

    mediaEl.addEventListener('play', () => {
      if (noteEl) noteEl.textContent = baseNote;
      if (effectiveStart > 0 && mediaEl.currentTime < effectiveStart - 0.1) {
        try { mediaEl.currentTime = effectiveStart; } catch {}
      }
    });

    mediaEl.addEventListener('timeupdate', () => {
      if (!mediaEl.paused && mediaEl.currentTime >= effectiveEnd - 0.05) {
        mediaEl.pause();
        try { mediaEl.currentTime = effectiveStart; } catch {}
        if (noteEl) {
          noteEl.textContent = '1:00 sample preview ended — press Play to replay';
        }
      }
    });
  }

  function createVolumeControl({ initialVolume = 100, label = 'Video volume', mediaNoun = 'media', onVolumeChange }) {
    let current = normalizeVolume(initialVolume);
    let lastNonZero = current > 0 ? current : 100;

    const sliderId = `vol-${Math.random().toString(36).slice(2, 9)}`;
    const muteBtn = el('button', {
      type: 'button',
      className: 'lightbox__mute-btn',
      'aria-label': current === 0 ? `Unmute ${mediaNoun}` : `Mute ${mediaNoun}`,
      'aria-pressed': current === 0 ? 'true' : 'false'
    });
    const slider = el('input', {
      id: sliderId,
      type: 'range',
      className: 'volume-slider',
      min: '0',
      max: '100',
      step: '1',
      value: String(current)
    });
    const valEl = el('span', { className: 'lightbox__volume-val', textContent: current === 0 ? 'Muted' : `${current}%` });

    const syncUi = (pct) => {
      current = normalizeVolume(pct);
      if (current > 0) lastNonZero = current;
      slider.value = String(current);
      slider.setAttribute('aria-valuetext', current === 0 ? 'Muted' : `${current}%`);
      slider.style.setProperty('--attr-min', '0');
      slider.style.setProperty('--attr-max', '100');
      slider.style.setProperty('--control-value', String(current));
      valEl.textContent = current === 0 ? 'Muted' : `${current}%`;
      muteBtn.setAttribute('aria-pressed', current === 0 ? 'true' : 'false');
      muteBtn.setAttribute('aria-label', current === 0 ? `Unmute ${mediaNoun}` : `Mute ${mediaNoun}`);
      muteBtn.replaceChildren(svgIcon(current === 0 ? 'volumeMuted' : 'volume'));
    };

    slider.addEventListener('input', () => {
      const next = Number(slider.value);
      syncUi(next);
      onVolumeChange?.(current);
    });

    muteBtn.addEventListener('click', () => {
      const next = current === 0 ? lastNonZero : 0;
      syncUi(next);
      onVolumeChange?.(current);
    });

    syncUi(current);

    const node = el('div', { className: 'lightbox__volume' }, [
      muteBtn,
      el('label', { className: 'visually-hidden', for: sliderId, textContent: label }),
      slider,
      valEl
    ]);

    return { node, setValue: syncUi };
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
    let activeDecorVideo = null;
    let activeYtPlayer = null;
    let activeYtTimer = null;
    const sessionVolumes = new Map();

    function stopMedia() {
      if (activeYtTimer) {
        clearInterval(activeYtTimer);
        activeYtTimer = null;
      }
      if (activeYtPlayer) {
        try { activeYtPlayer.destroy(); } catch {}
        activeYtPlayer = null;
      }
      if (activeMediaEl) {
        activeMediaEl.pause();
        activeMediaEl.removeAttribute('src');
        activeMediaEl.load();
        activeMediaEl = null;
      }
      if (activeDecorVideo) {
        activeDecorVideo.pause();
        activeDecorVideo.removeAttribute('src');
        activeDecorVideo.load();
        activeDecorVideo = null;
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

      const startSec = parseSampleStart(item.sampleStart);
      const noteEl = el('p', {
        className: 'lightbox__sample-note',
        textContent: sampleWindowText(startSec, startSec + MAX_SAMPLE_SECONDS)
      });

      if (mode === 'video') {
        const itemKey = item.id || `video-${currentIndex}`;
        let desiredVol = sessionVolumes.has(itemKey)
          ? sessionVolumes.get(itemKey)
          : normalizeVolume(item.volume);

        const ytId = isYouTubeItem(item);
        let playerNode;
        let volControl;

        if (ytId) {
          const endSec = startSec + MAX_SAMPLE_SECONDS;
          const params = new URLSearchParams({
            rel: '0',
            modestbranding: '1',
            playsinline: '1',
            enablejsapi: '1',
            start: String(startSec),
            end: String(endSec)
          });
          if (window.location.origin && window.location.origin !== 'null') {
            params.set('origin', window.location.origin);
          }
          const iframe = el('iframe', {
            id: 'lightbox-yt-frame',
            className: 'lightbox__video lightbox__video--youtube',
            title: item.client || 'YouTube video preview',
            src: `https://www.youtube-nocookie.com/embed/${ytId}?${params.toString()}`,
            allow: 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture',
            allowfullscreen: '',
            referrerpolicy: 'strict-origin-when-cross-origin'
          });
          playerNode = iframe;

          const applyYtVol = (pct) => {
            if (!activeYtPlayer || typeof activeYtPlayer.setVolume !== 'function') return;
            try {
              activeYtPlayer.setVolume(pct);
              if (pct === 0) activeYtPlayer.mute();
              else activeYtPlayer.unMute();
            } catch {}
          };

          volControl = createVolumeControl({
            initialVolume: desiredVol,
            label: `${item.client || 'Video'} volume`,
            mediaNoun: 'video',
            onVolumeChange: (pct) => {
              desiredVol = pct;
              sessionVolumes.set(itemKey, pct);
              applyYtVol(pct);
            }
          });

          loadYouTubeIframeApi().then((YT) => {
            if (!iframe.isConnected || !YT?.Player) return;
            activeYtPlayer = new YT.Player(iframe, {
              events: {
                onReady: () => applyYtVol(desiredVol),
                onStateChange: (ev) => {
                  if (activeYtTimer) {
                    clearInterval(activeYtTimer);
                    activeYtTimer = null;
                  }
                  if (ev.data === 1 && activeYtPlayer?.getCurrentTime) {
                    noteEl.textContent = sampleWindowText(startSec, endSec);
                    activeYtTimer = setInterval(() => {
                      if (!activeYtPlayer?.getCurrentTime) return;
                      try {
                        const t = activeYtPlayer.getCurrentTime();
                        if (t < startSec) {
                          activeYtPlayer.seekTo(startSec, true);
                        } else if (t >= endSec) {
                          activeYtPlayer.pauseVideo();
                          activeYtPlayer.seekTo(startSec, true);
                          noteEl.textContent = '1:00 sample preview ended — press Play to replay';
                        }
                      } catch {}
                    }, 250);
                  }
                }
              }
            });
          }).catch(() => {});
        } else {
          const posterKind = inferMediaType(item.poster, item.posterMediaType);
          const video = el('video', {
            className: 'lightbox__video',
            controls: '',
            playsinline: '',
            preload: 'metadata',
            width: '1280',
            height: '720',
            poster: posterKind === 'image' ? safeMediaUrl(item.poster) : undefined,
            src: safeMediaUrl(item.videoSrc),
            'aria-label': item.client
          });
          video.volume = desiredVol / 100;
          video.muted = desiredVol === 0;
          activeMediaEl = video;
          attachSampleCap(video, startSec, noteEl);

          let syncingFromVideo = false;
          volControl = createVolumeControl({
            initialVolume: desiredVol,
            label: `${item.client || 'Video'} volume`,
            mediaNoun: 'video',
            onVolumeChange: (pct) => {
              desiredVol = pct;
              sessionVolumes.set(itemKey, pct);
              syncingFromVideo = true;
              video.volume = pct / 100;
              video.muted = pct === 0;
              syncingFromVideo = false;
            }
          });

          video.addEventListener('volumechange', () => {
            if (syncingFromVideo) return;
            const pct = video.muted ? 0 : Math.round(video.volume * 100);
            desiredVol = pct;
            sessionVolumes.set(itemKey, pct);
            volControl.setValue(pct);
          });

          playerNode = video;
        }

        const meta = el('div', { className: 'lightbox__meta' }, [
          el('h1', { id: 'lightbox-title', className: 'lightbox__title', textContent: item.client }),
          el('p', { className: 'lightbox__subtitle', textContent: item.role }),
          item.duration ? el('p', { className: 'lightbox__credit', textContent: `Duration: ${item.duration}` }) : null
        ]);
        stageContent.appendChild(el('div', { className: 'lightbox__slide' }, [playerNode, volControl.node, noteEl, meta]));
      } else {
        const itemKey = `audio-${item.id || currentIndex}`;
        let desiredVol = sessionVolumes.has(itemKey)
          ? sessionVolumes.get(itemKey)
          : normalizeVolume(item.volume);

        const artwork = createDisplayMedia({
          className: 'lightbox__artwork',
          url: item.artwork,
          mediaType: item.artworkMediaType,
          alt: item.artworkAlt || item.title,
          width: 720,
          height: 720,
          eager: true
        });
        if (artwork.tagName === 'VIDEO') {
          activeDecorVideo = artwork;
        }
        const audio = el('audio', {
          className: 'lightbox__audio',
          controls: '',
          preload: 'metadata',
          src: safeMediaUrl(item.audioSrc),
          'aria-labelledby': 'lightbox-title'
        });
        audio.volume = desiredVol / 100;
        audio.muted = desiredVol === 0;
        activeMediaEl = audio;
        attachSampleCap(audio, startSec, noteEl);

        let syncingFromAudio = false;
        const volControl = createVolumeControl({
          initialVolume: desiredVol,
          label: `${item.title || 'Track'} volume`,
          mediaNoun: 'audio',
          onVolumeChange: (pct) => {
            desiredVol = pct;
            sessionVolumes.set(itemKey, pct);
            syncingFromAudio = true;
            audio.volume = pct / 100;
            audio.muted = pct === 0;
            syncingFromAudio = false;
          }
        });
        volControl.node.classList.add('lightbox__volume--audio');

        audio.addEventListener('volumechange', () => {
          if (syncingFromAudio) return;
          const pct = audio.muted ? 0 : Math.round(audio.volume * 100);
          desiredVol = pct;
          sessionVolumes.set(itemKey, pct);
          volControl.setValue(pct);
        });

        const meta = el('div', { className: 'lightbox__meta' }, [
          el('h1', { id: 'lightbox-title', className: 'lightbox__title', textContent: item.title }),
          el('p', {
            className: 'lightbox__subtitle',
            textContent: item.duration ? `${item.artist} · ${item.duration}` : item.artist
          }),
          item.credit ? el('p', { className: 'lightbox__credit', textContent: item.credit }) : null
        ]);
        stageContent.appendChild(el('div', { className: 'lightbox__slide' }, [artwork, audio, volControl.node, noteEl, meta]));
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
        const src = mode === 'video' ? item.poster : item.artwork;
        const mediaType = mode === 'video' ? item.posterMediaType : item.artworkMediaType;
        const label = mode === 'video' ? item.client : `${item.title} — ${item.artist}`;
        const thumbMedia = createDisplayMedia({
          className: 'lightbox__thumb-img',
          url: src,
          mediaType,
          alt: '',
          width: mode === 'video' ? 152 : 104,
          height: mode === 'video' ? 88 : 104,
          eager: false,
          decorative: true
        });
        const btn = el('button', {
          type: 'button',
          className: `lightbox__thumb-btn ${mode === 'video' ? 'lightbox__thumb-btn--video' : 'lightbox__thumb-btn--audio'}`,
          'aria-label': `View ${label}`,
          'aria-current': idx === currentIndex ? 'true' : 'false'
        }, [thumbMedia]);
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
     Yellow Color Theme Presets & Scroll Reveal Engine
     ------------------------------------------------------------------------ */
  const THEME_STORAGE_KEY = '84pastel_theme_preset';
  const SCHEME_STORAGE_KEY = 'color-scheme';
  const DARK_NATIVE_THEMES = new Set([
    'obsidian-gold',
    'velvet-forest-gold',
    'midnight-navy-gold'
  ]);
  const VALID_THEMES = new Set([
    'ivory-gold',
    'porcelain-sun',
    'lemon-milk',
    'champagne-beige',
    'gallery-gold',
    'sandstone-linen',
    'marigold-editorial',
    'obsidian-gold',
    'velvet-forest-gold',
    'midnight-navy-gold'
  ]);

  function normalizeTheme(data) {
    const preset = String(data?.theme?.preset || '').trim();
    if (!VALID_THEMES.has(preset)) return 'ivory-gold';
    const removed = Array.isArray(data?.theme?.removed) ? data.theme.removed : [];
    if (preset !== 'ivory-gold' && removed.includes(preset)) return 'ivory-gold';
    return preset;
  }

  /* Palette slots a preset exposes for customization -> CSS tokens they drive */
  const THEME_CSS_STORAGE_KEY = '84pastel_theme_css';
  const THEME_SLOTS = {
    canvas: ['--bg-canvas', '--nav-bg'],
    surface: ['--bg-surface', '--scrollbar-track'],
    sand: ['--bg-sand'],
    elevated: ['--bg-elevated'],
    header: ['--header-bg'],
    headerInk: ['--header-ink'],
    ink: ['--ink-primary', '--play-badge-ink', '--selection-ink'],
    inkSecondary: ['--ink-secondary'],
    inkMuted: ['--ink-muted', '--header-ink-muted'],
    accent: ['--accent-gold'],
    accentDeep: ['--accent-gold-dark'],
    accentContrast: ['--accent-contrast']
  };
  const HEX_RE = /^#[0-9a-f]{6}$/i;

  function hexToRgba(hex, alpha) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
  }

  function buildThemeOverrideCss(data) {
    const custom = data?.theme?.custom;
    if (!custom || typeof custom !== 'object') return '';
    const rules = [];
    for (const [id, palette] of Object.entries(custom)) {
      if (!VALID_THEMES.has(id) || !palette || typeof palette !== 'object') continue;
      const decls = [];
      for (const [slot, vars] of Object.entries(THEME_SLOTS)) {
        const pair = palette[slot];
        if (!pair || !HEX_RE.test(pair.light || '') || !HEX_RE.test(pair.dark || '')) continue;
        const l = pair.light.toLowerCase();
        const d = pair.dark.toLowerCase();
        vars.forEach((v) => decls.push(`${v}: light-dark(${l}, ${d});`));
        if (slot === 'accent') {
          decls.push(`--accent-gold-soft: light-dark(${hexToRgba(l, 0.16)}, ${hexToRgba(d, 0.2)});`);
          decls.push(`--selection-bg: light-dark(${hexToRgba(l, 0.24)}, ${hexToRgba(d, 0.3)});`);
        } else if (slot === 'ink') {
          decls.push(`--border-hairline: light-dark(${hexToRgba(l, 0.12)}, ${hexToRgba(d, 0.14)});`);
          decls.push(`--border-strong: light-dark(${hexToRgba(l, 0.24)}, ${hexToRgba(d, 0.28)});`);
        }
      }
      // html:root[...] outranks the stylesheet's :root[data-theme] blocks regardless of order
      if (decls.length) rules.push(`html:root[data-theme="${id}"] { ${decls.join(' ')} }`);
    }
    return rules.join('\n');
  }

  function applyThemeOverrides(data) {
    const css = buildThemeOverrideCss(data);
    let styleEl = document.getElementById('theme-overrides');
    if (!css) {
      styleEl?.remove();
    } else {
      if (!styleEl) {
        styleEl = document.createElement('style');
        styleEl.id = 'theme-overrides';
        document.head.appendChild(styleEl);
      }
      styleEl.textContent = css;
    }
    if (!isPreview) {
      try {
        if (css) localStorage.setItem(THEME_CSS_STORAGE_KEY, css);
        else localStorage.removeItem(THEME_CSS_STORAGE_KEY);
      } catch {
        // Ignore storage restrictions
      }
    }
  }

  function applyThemeConfig(data) {
    // No theme data (e.g. portfolio.json failed to load): keep the cached preset/palette from the head script
    if (!data || !data.theme) return;
    const preset = normalizeTheme(data);
    document.documentElement.dataset.theme = preset;
    applyThemeOverrides(data);
    if (!isPreview) {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, preset);
      } catch {
        // Ignore storage restrictions
      }
    }
  }

  function getSystemScheme() {
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function getDefaultSchemeForPreset(preset) {
    return DARK_NATIVE_THEMES.has(preset) ? 'dark' : getSystemScheme();
  }

  function getColorSchemeMeta() {
    return document.querySelector('meta[name="color-scheme"]');
  }

  function applyColorSchemeMeta(content) {
    const meta = getColorSchemeMeta();
    const valid = content === 'light' || content === 'dark' || content === 'light dark' ? content : 'light dark';
    if (meta) meta.setAttribute('content', valid);
  }

  function getEffectiveColorScheme() {
    const content = getColorSchemeMeta()?.getAttribute('content');
    if (content === 'light' || content === 'dark') return content;
    return getDefaultSchemeForPreset(document.documentElement.dataset.theme || 'ivory-gold');
  }

  function setupColorSchemeToggle() {
    const btn = document.getElementById('theme-scheme-toggle');
    if (btn) {
      btn.addEventListener('click', () => {
        const target = getEffectiveColorScheme() === 'dark' ? 'light' : 'dark';
        if (isPreview) {
          applyColorSchemeMeta(target);
          window.parent.postMessage({
            type: '84pastel-preview-scheme',
            scheme: target
          }, window.location.origin);
          return;
        }
        const def = getDefaultSchemeForPreset(document.documentElement.dataset.theme || 'ivory-gold');
        try {
          if (target === def) {
            localStorage.removeItem(SCHEME_STORAGE_KEY);
          } else {
            localStorage.setItem(SCHEME_STORAGE_KEY, target);
          }
        } catch {
          // Ignore storage restrictions
        }
        applyColorSchemeMeta(target === def ? 'light dark' : target);
      });
    }

    if (!isPreview) {
      window.addEventListener('storage', (event) => {
        if (event.key !== SCHEME_STORAGE_KEY) return;
        const val = event.newValue;
        applyColorSchemeMeta(val === 'light' || val === 'dark' ? val : 'light dark');
      });
    }
  }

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
    reverseOnExit: true,
    sections: {
      header: 'fade-in',
      hero: 'fade-in',
      about: 'editorial-split',
      galleries: 'editorial-split',
      audioHeader: 'editorial-split',
      audioIndex: 'stagger-up',
      audioDetail: 'stagger-up',
      videoHeader: 'editorial-split',
      video: 'editorial-split',
      contact: 'editorial-split',
      footer: 'editorial-split'
    }
  };

  let revealObserver = null;
  let revealReverseEnabled = true;
  let revealFocusBound = false;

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
      reverseOnExit: typeof raw?.reverseOnExit === 'boolean'
        ? raw.reverseOnExit
        : DEFAULT_ANIMATIONS.reverseOnExit,
      sections
    };
  }

  function prefersReducedMotion() {
    return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  }

  function isInRevealViewport(secEl) {
    const rect = secEl.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight || 800;
    const inset = vh < 460 ? 24 : 56;
    return rect.top < (vh - inset) && rect.bottom > inset;
  }

  function stampAnimIndices(secEl) {
    if (!secEl) return;
    if (secEl.classList.contains('anim-slot') && secEl.parentElement) {
      const slots = Array.from(secEl.parentElement.children)
        .filter((node) => node.classList?.contains('anim-slot'));
      const slotIdx = slots.indexOf(secEl);
      const cols = secEl.parentElement.classList.contains('media-gallery-grid--video') ? 2 : 3;
      const localIdx = slotIdx >= 0 ? (slotIdx % cols) : 0;
      secEl.querySelectorAll('[data-anim-role]').forEach((node) => {
        node.style.setProperty('--anim-index', String(localIdx));
      });
      return;
    }
    Array.from(secEl.querySelectorAll('[data-anim-role]')).forEach((node, idx) => {
      node.style.setProperty('--anim-index', String(Math.min(idx, 8)));
    });
    if (secEl.dataset.animSection === 'contact') {
      Array.from(secEl.querySelectorAll('#contact-links-list > li')).forEach((li, idx) => {
        li.style.setProperty('--anim-index', String(Math.min(idx, 8)));
      });
    }
  }

  function syncSectionVideos(secEl, isVisible) {
    if (!secEl) return;
    const reduced = prefersReducedMotion();
    secEl.querySelectorAll('video').forEach((video) => {
      if (video.closest('.lightbox')) return;
      const hostFrame = video.closest('.cover-hero__media, #home-portrait-frame');
      const userPaused = hostFrame?.dataset.videoPaused === 'true';
      if (!isVisible || reduced || userPaused) {
        if (!video.paused) video.pause();
      } else if (video.paused) {
        video.play().catch(() => {});
      }
    });
  }

  function bindRevealFocusGuard() {
    if (revealFocusBound) return;
    revealFocusBound = true;
    document.addEventListener('focusin', (event) => {
      const sec = event.target?.closest?.('[data-anim-section]');
      if (!sec || sec.hidden || sec.closest('[hidden]')) return;
      if (sec.dataset.animState !== 'in') {
        sec.dataset.animState = 'in';
        syncSectionVideos(sec, true);
      }
    });
  }

  function getRevealObserver() {
    if (revealObserver || !('IntersectionObserver' in window)) return revealObserver;
    const vh = window.innerHeight || document.documentElement.clientHeight || 800;
    const inset = vh < 460 ? 24 : 56;
    const callback = (entries) => {
      const atTop = window.scrollY <= 8;
      const curVh = window.innerHeight || document.documentElement.clientHeight || 800;
      const atBottom = (window.scrollY + curVh) >= (document.documentElement.scrollHeight - 8);

      entries.forEach((entry) => {
        const target = entry.target;
        if (target.hidden || target.closest('[hidden]')) {
          revealObserver.unobserve(target);
          return;
        }
        if (target._replaying || target._entering) return;

        const isSlot = target.classList.contains('anim-slot');
        const rootTop = entry.rootBounds ? entry.rootBounds.top : inset;
        const rootBottom = entry.rootBounds ? entry.rootBounds.bottom : (curVh - inset);
        const rect = entry.boundingClientRect;
        const exitedTop = isSlot
          && !atTop
          && rect.top < rootTop
          && rect.bottom < rootBottom
          && entry.intersectionRatio < 0.35;

        if (entry.isIntersecting && !exitedTop) {
          if (
            !isSlot
            || target.dataset.animState !== 'out'
            || rect.top >= rootTop
            || entry.intersectionRatio >= 0.42
            || atTop
          ) {
            target.dataset.animState = 'in';
            syncSectionVideos(target, true);
            if (!revealReverseEnabled) {
              revealObserver.unobserve(target);
            }
          }
          return;
        }

        if (!revealReverseEnabled || prefersReducedMotion() || target.dataset.animPreset === 'none') {
          return;
        }
        if (target.dataset.animState === 'pending' || target.dataset.animState === 'intro') {
          return;
        }

        const secKey = target.dataset.animSection;
        if (secKey === 'header') {
          const pos = getComputedStyle(target).position;
          if (atTop || pos === 'sticky' || pos === 'fixed') return;
        }
        if (secKey === 'footer' && atBottom) {
          return;
        }
        const activeEl = document.activeElement;
        if (activeEl && activeEl !== document.body && target.contains(activeEl) && activeEl.matches?.(':focus-visible')) {
          return;
        }

        target.dataset.animState = 'out';
        syncSectionVideos(target, false);
      });
    };
    const obsOpts = {
      rootMargin: `-${inset}px 0px -${inset}px 0px`,
      threshold: [0, 0.1, 0.25, 0.35, 0.42, 0.55]
    };
    try {
      revealObserver = new IntersectionObserver(callback, { ...obsOpts, root: document });
    } catch {
      revealObserver = new IntersectionObserver(callback, obsOpts);
    }
    return revealObserver;
  }

  function enterSectionFromIntro(secEl, obs) {
    if (!secEl) return;
    secEl._entering = true;
    if (secEl._enterTimer) {
      clearTimeout(secEl._enterTimer);
      secEl._enterTimer = 0;
    }
    if (secEl._animRaf) {
      cancelAnimationFrame(secEl._animRaf);
      secEl._animRaf = 0;
    }
    if (!secEl.dataset.animState) {
      secEl.dataset.animState = 'intro';
    }
    void secEl.offsetWidth;
    secEl._animRaf = requestAnimationFrame(() => {
      secEl._animRaf = requestAnimationFrame(() => {
        secEl._animRaf = 0;
        secEl.dataset.animState = 'in';
        syncSectionVideos(secEl, true);
        if (obs) obs.observe(secEl);
        secEl._enterTimer = setTimeout(() => {
          secEl._enterTimer = 0;
          secEl._entering = false;
        }, 250);
      });
    });
  }

  function bootstrapInitialAnimations() {
    const reduced = prefersReducedMotion();
    if (!reduced) {
      document.documentElement.classList.add('js-anim-ready');
    } else {
      document.documentElement.classList.remove('js-anim-ready');
    }
    bindRevealFocusGuard();

    const obs = (!reduced && 'IntersectionObserver' in window) ? getRevealObserver() : null;
    document.querySelectorAll('[data-anim-section]').forEach((sec) => {
      stampAnimIndices(sec);
      if (sec.hidden || sec.closest('[hidden]')) {
        if (obs) obs.unobserve(sec);
        return;
      }
      const preset = sec.dataset.animPreset || 'fade-in';
      if (reduced || preset === 'none' || !obs) {
        sec.dataset.animState = 'in';
        syncSectionVideos(sec, true);
        return;
      }
      if (isInRevealViewport(sec)) {
        enterSectionFromIntro(sec, obs);
      } else {
        sec.dataset.animState = 'pending';
        syncSectionVideos(sec, false);
        obs.observe(sec);
      }
    });
  }

  function applyAnimationsConfig(data, { observe = true } = {}) {
    applyThemeConfig(data);

    const cfg = normalizeAnimations(data);
    const reduced = prefersReducedMotion();
    revealReverseEnabled = cfg.reverseOnExit;

    document.body.dataset.animPace = cfg.pace;
    document.body.dataset.cardHover = cfg.cardHover;
    document.body.dataset.animReverse = cfg.reverseOnExit ? 'true' : 'false';

    if (!reduced) {
      document.documentElement.classList.add('js-anim-ready');
    } else {
      document.documentElement.classList.remove('js-anim-ready');
    }

    bindRevealFocusGuard();

    document.querySelectorAll('[data-anim-section]').forEach((sec) => {
      const key = sec.dataset.animSection;
      const preset = cfg.sections[key] || 'fade-in';
      sec.dataset.animPreset = preset;
      stampAnimIndices(sec);

      if (sec.hidden || sec.closest('[hidden]')) {
        if (revealObserver) revealObserver.unobserve(sec);
        return;
      }

      if (reduced || preset === 'none' || !('IntersectionObserver' in window)) {
        sec.dataset.animState = 'in';
        syncSectionVideos(sec, true);
        if (revealObserver) revealObserver.unobserve(sec);
        return;
      }

      const obs = getRevealObserver();
      const curState = sec.dataset.animState;

      if (sec._entering || curState === 'in') {
        if (obs) obs.observe(sec);
        return;
      }

      if (observe) {
        if (isInRevealViewport(sec)) {
          enterSectionFromIntro(sec, obs);
        } else {
          sec.dataset.animState = 'pending';
          syncSectionVideos(sec, false);
          if (obs) obs.observe(sec);
        }
      } else {
        if (!cfg.reverseOnExit || !curState || curState === 'intro') {
          sec.dataset.animState = 'in';
          syncSectionVideos(sec, true);
        }
        if (obs) obs.observe(sec);
      }
    });
  }

  function replaySectionAnimation(secEl, shouldScroll = false) {
    if (!secEl) return;
    const reduced = prefersReducedMotion();
    stampAnimIndices(secEl);

    if (secEl._replayTimer) {
      clearTimeout(secEl._replayTimer);
      secEl._replayTimer = 0;
    }
    if (secEl._enterTimer) {
      clearTimeout(secEl._enterTimer);
      secEl._enterTimer = 0;
    }
    secEl._entering = false;
    if (secEl._animRaf) {
      cancelAnimationFrame(secEl._animRaf);
      secEl._animRaf = 0;
    }

    if (shouldScroll) {
      const key = secEl.dataset.animSection;
      const behavior = reduced ? 'auto' : 'smooth';
      if (key === 'header' || key === 'hero' || key === 'audioHeader' || key === 'videoHeader') {
        window.scrollTo({ top: 0, behavior });
      } else {
        secEl.scrollIntoView({ behavior, block: 'center' });
      }
    }

    if (reduced || secEl.dataset.animPreset === 'none') {
      secEl._replaying = false;
      secEl.dataset.animState = 'in';
      syncSectionVideos(secEl, true);
      return;
    }

    secEl._replaying = true;
    secEl.dataset.animState = 'reset';
    void secEl.offsetWidth;
    secEl._animRaf = requestAnimationFrame(() => {
      secEl._animRaf = 0;
      secEl.dataset.animState = 'in';
      syncSectionVideos(secEl, true);
      if (revealObserver && revealReverseEnabled) {
        revealObserver.observe(secEl);
      }
    });

    secEl._replayTimer = setTimeout(() => {
      secEl._replayTimer = 0;
      secEl._replaying = false;
    }, 950);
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
        const emailVal = String(data.contact.email || '').trim();
        footerEmail.textContent = emailVal;
        footerEmail.setAttribute('href', emailVal ? `mailto:${emailVal}` : '#');
        footerEmail.hidden = !emailVal;
      }
      if (footerPhone) {
        const phoneVal = String(data.contact.phone || '').trim();
        footerPhone.textContent = phoneVal;
        const digits = phoneVal.replace(/[^\d+]/g, '');
        footerPhone.setAttribute('href', digits ? `tel:${digits}` : '#');
        footerPhone.hidden = !phoneVal;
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

    const heroFrame = document.querySelector('.cover-hero__media');
    const heroHost = document.getElementById('home-hero-media') || heroFrame;
    const heroCaption = document.getElementById('home-hero-caption');
    if (heroHost && h.heroImage) {
      mountDisplayMedia(heroHost, {
        id: 'home-hero-img',
        className: 'cover-hero__img',
        url: h.heroImage,
        mediaType: h.heroMediaType,
        alt: h.heroAlt || '',
        width: 1600,
        height: 1000,
        eager: true,
        decorative: true,
        nonInteractive: true
      });
      heroFrame?.querySelector(':scope > .display-video-toggle')?.remove();
    }
    if (heroCaption) heroCaption.textContent = h.heroCaption || '';

    const aboutHeading = document.getElementById('home-about-heading');
    const aboutText = document.getElementById('home-about-text');
    const portraitFrame = document.getElementById('home-portrait-frame');
    const portraitHost = portraitFrame || document.getElementById('home-portrait-img')?.parentElement;
    const sigImg = document.getElementById('home-signature-img');
    if (aboutHeading) aboutHeading.textContent = h.aboutHeading || 'ABOUT ME';
    if (aboutText && Array.isArray(h.aboutParagraphs)) {
      aboutText.replaceChildren(...h.aboutParagraphs.map((p) => el('p', { textContent: p })));
    }
    if (portraitHost && h.portraitImage) {
      const portraitMedia = mountDisplayMedia(portraitHost, {
        id: 'home-portrait-img',
        className: 'about-portrait-img',
        url: h.portraitImage,
        mediaType: h.portraitMediaType,
        alt: h.portraitAlt || '',
        width: 900,
        height: 1125,
        eager: true
      });
      syncPauseButton(portraitFrame || portraitHost, portraitMedia);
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
            createDisplayMedia({
              className: 'vertical-card__img',
              url: g.image,
              mediaType: g.mediaType,
              alt: g.alt || g.title,
              width: 720,
              height: 900,
              eager: false,
              decorative: true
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
    const headerSec = document.getElementById('audio-header-section');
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
    const reduced = prefersReducedMotion();
    const obs = (!reduced && 'IntersectionObserver' in window) ? getRevealObserver() : null;
    const hasMounted = document.documentElement.classList.contains('js-anim-ready') || Boolean(headerSec?.dataset.animState);
    const animCfg = normalizeAnimations(currentData);
    const prevColId = pageSec?.dataset.activeCollection || '';

    if (!col) {
      const switched = Boolean(prevColId);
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

      if (pageSec) delete pageSec.dataset.activeCollection;
      if (obs) {
        if (detailSubbar) obs.unobserve(detailSubbar);
        detailSection?.querySelectorAll('[data-anim-section]').forEach((node) => obs.unobserve(node));
      }

      const nodes = [];
      if (headerSec) {
        headerSec.dataset.animPreset = animCfg.sections.audioHeader;
        stampAnimIndices(headerSec);
        nodes.push(headerSec);
      }
      indexSection?.querySelectorAll('.anim-slot').forEach((slot) => {
        slot.dataset.animPreset = animCfg.sections.audioIndex;
        stampAnimIndices(slot);
        nodes.push(slot);
      });

      if (hasMounted && switched) {
        nodes.forEach((node) => {
          if (reduced || node.dataset.animPreset === 'none' || !obs) {
            node.dataset.animState = 'in';
          } else if (isInRevealViewport(node)) {
            replaySectionAnimation(node, false);
          } else {
            node.dataset.animState = 'pending';
            obs.observe(node);
          }
        });
      }
      return;
    }

    const switched = prevColId !== col.id;

    if (indexSection) indexSection.hidden = true;
    if (detailSection) detailSection.hidden = false;
    if (detailSubbar) detailSubbar.hidden = false;
    if (detailCrumb) detailCrumb.textContent = col.title;
    if (mainTitle) mainTitle.textContent = col.title;
    if (mainIntro) mainIntro.hidden = true;

    if (obs) {
      indexSection?.querySelectorAll('[data-anim-section]').forEach((node) => obs.unobserve(node));
    }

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
      gridTracks.classList.add('media-gallery-grid--audio');
      gridTracks.replaceChildren();
      const tracks = Array.isArray(col.tracks) ? col.tracks : [];
      const itemsWithCredit = tracks.map((t) => ({ ...t, credit: col.credit }));

      tracks.forEach((track, idx) => {
        const tile = el('button', {
          type: 'button',
          className: 'media-tile',
          'data-anim-role': 'item'
        }, [
          el('div', {
            className: 'media-tile__thumb-wrap media-tile__thumb-wrap--square'
          }, [
            createDisplayMedia({
              className: 'media-tile__img',
              url: track.artwork,
              mediaType: track.artworkMediaType,
              alt: track.artworkAlt || track.title,
              width: 720,
              height: 720,
              eager: idx < 3,
              decorative: true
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
        const slot = el('div', {
          className: 'anim-slot',
          'data-anim-section': 'audioDetail',
          'data-anim-preset': animCfg.sections.audioDetail
        }, [tile]);
        gridTracks.appendChild(slot);
        stampAnimIndices(slot);
      });
    }

    if (pageSec) {
      pageSec.dataset.activeCollection = col.id;
    }

    const detailNodes = [];
    if (detailSubbar) {
      detailSubbar.dataset.animPreset = animCfg.sections.audioDetail;
      stampAnimIndices(detailSubbar);
      detailNodes.push(detailSubbar);
    }
    if (headerSec) {
      headerSec.dataset.animPreset = animCfg.sections.audioHeader;
      stampAnimIndices(headerSec);
      if (hasMounted && switched) detailNodes.push(headerSec);
    }
    gridTracks?.querySelectorAll('.anim-slot').forEach((slot) => detailNodes.push(slot));

    detailNodes.forEach((node) => {
      if (reduced || node.dataset.animPreset === 'none' || !obs) {
        node.dataset.animState = 'in';
        return;
      }
      if (hasMounted && (switched || !node.dataset.animState)) {
        if (isInRevealViewport(node)) {
          replaySectionAnimation(node, false);
        } else {
          node.dataset.animState = 'pending';
          obs.observe(node);
        }
      } else if (!node.dataset.animState) {
        node.dataset.animState = 'in';
        obs.observe(node);
      }
    });
  }

  function renderAudioPage(data, lightbox, forceRenderIndex) {
    const audioData = data.audio;
    if (!audioData || !Array.isArray(audioData.collections)) return;

    const gridIndex = document.getElementById('audio-collections-grid');
    const backBtn = document.getElementById('audio-back-btn');
    const headerTitle = document.getElementById('audio-main-title');
    const headerIntro = document.getElementById('audio-main-intro');
    if (forceRenderIndex && !window.location.hash) {
      if (headerTitle) headerTitle.textContent = audioData.heading || 'AUDIO';
      if (headerIntro) headerIntro.textContent = audioData.intro || '';
    }

    if (forceRenderIndex && gridIndex) {
      gridIndex.replaceChildren();
      const indexPreset = normalizeAnimations(data).sections.audioIndex;
      audioData.collections.forEach((col, idx) => {
        const count = Array.isArray(col.tracks) ? col.tracks.length : 0;
        const card = el('a', {
          className: 'vertical-card',
          'data-anim-role': 'item',
          href: `#${encodeURIComponent(col.id)}`
        }, [
          el('div', { className: 'vertical-card__frame' }, [
            createDisplayMedia({
              className: 'vertical-card__img',
              url: col.cover,
              mediaType: col.coverMediaType,
              alt: col.coverAlt || col.title,
              width: 660,
              height: 880,
              eager: idx < 3,
              decorative: true
            })
          ]),
          el('h2', { className: 'vertical-card__title', textContent: col.title }),
          el('p', { className: 'vertical-card__meta', textContent: `${count} ${count === 1 ? 'track' : 'tracks'}` })
        ]);
        const slot = el('div', {
          className: 'anim-slot',
          'data-anim-section': 'audioIndex',
          'data-anim-preset': indexPreset
        }, [card]);
        gridIndex.appendChild(slot);
        stampAnimIndices(slot);
      });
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
      const videoPreset = normalizeAnimations(data).sections.video;
      let globalOffset = 0;
      videoData.sections.forEach((sec) => {
        const headerWrap = el('div', {
          className: 'video-category-header',
          'data-anim-section': 'video',
          'data-anim-preset': videoPreset
        }, [
          el('h2', { className: 'video-category-title', 'data-anim-role': 'heading', textContent: sec.title })
        ]);
        const group = el('section', { className: 'video-category-group' }, [headerWrap]);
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
              createDisplayMedia({
                className: 'media-tile__img',
                url: item.poster,
                mediaType: item.posterMediaType,
                alt: item.posterAlt || item.client,
                width: 960,
                height: 540,
                eager: itemIdx < 2,
                decorative: true
              }),
              el('span', { className: 'media-tile__play', 'aria-hidden': 'true' }, [svgIcon('play')]),
              item.duration ? el('span', { className: 'media-tile__duration', textContent: item.duration }) : null
            ]),
            el('div', { className: 'media-tile__body' }, [
              el('h3', { className: 'media-tile__title', textContent: item.client }),
              el('p', { className: 'media-tile__sub', textContent: item.role })
            ])
          ]);
          const slot = el('div', {
            className: 'anim-slot',
            'data-anim-section': 'video',
            'data-anim-preset': videoPreset
          }, [tile]);
          grid.appendChild(slot);
          stampAnimIndices(slot);
        });

        globalOffset += secItems.length;
        group.appendChild(grid);
        container.appendChild(group);
        stampAnimIndices(headerWrap);
      });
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

    const bgWrap = document.getElementById('contact-bg-wrap');
    const bg = document.getElementById('contact-bg-img');
    const heading = document.getElementById('contact-heading');
    const italic = document.getElementById('contact-italic');
    const prompt = document.getElementById('contact-prompt');
    const linksList = document.getElementById('contact-links-list');
    const sigImg = document.querySelector('.contact-card__signature');

    if (bgWrap && c.backdropImage) {
      mountDisplayMedia(bgWrap, {
        id: 'contact-bg-img',
        className: 'contact-stage__bg',
        url: c.backdropImage,
        mediaType: c.backdropMediaType,
        alt: '',
        width: 1600,
        height: 1000,
        eager: true,
        decorative: true
      });
    } else if (bg && c.backdropImage) {
      bg.src = safeMediaUrl(c.backdropImage);
    }
    if (heading) heading.textContent = c.heading || 'CONTACT';
    if (italic) italic.textContent = c.welcomeItalic || '';
    if (prompt) prompt.textContent = c.promptText || '';
    if (sigImg) {
      const showSig = data.home?.showSignature !== false && Boolean(data.home?.signatureImage);
      sigImg.hidden = !showSig;
      if (showSig) sigImg.src = safeMediaUrl(data.home.signatureImage);
    }

    function renderLinkIcon(item, fallbackId) {
      if (window.PASTEL_ICONS?.renderContactIcon) {
        return window.PASTEL_ICONS.renderContactIcon(item, {
          fallbackId,
          size: 18,
          resolveUrl: safeMediaUrl
        });
      }
      return svgIcon(fallbackId);
    }

    if (linksList) {
      linksList.replaceChildren();
      if (c.email) {
        linksList.appendChild(el('li', {}, [
          el('a', { className: 'contact-direct-link', href: `mailto:${c.email}` }, [
            renderLinkIcon({
              icon: c.emailIcon || 'mail',
              customIconUrl: c.emailCustomIconUrl,
              customIconTint: c.emailCustomIconTint,
              url: `mailto:${c.email}`,
              label: c.email
            }, 'mail'),
            el('span', { textContent: c.email })
          ])
        ]));
      }
      if (c.phone) {
        const digits = String(c.phone).replace(/[^\d+]/g, '');
        linksList.appendChild(el('li', {}, [
          el('a', { className: 'contact-direct-link', href: `tel:${digits}` }, [
            renderLinkIcon({
              icon: c.phoneIcon || 'phone',
              customIconUrl: c.phoneCustomIconUrl,
              customIconTint: c.phoneCustomIconTint,
              url: `tel:${digits}`,
              label: c.phone
            }, 'phone'),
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
              renderLinkIcon(item, 'link'),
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
        if (msg.previewScheme === 'light' || msg.previewScheme === 'dark') {
          applyColorSchemeMeta(msg.previewScheme);
        } else if (msg.previewScheme === 'auto') {
          applyColorSchemeMeta('light dark');
        }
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
            if (sec.hidden || sec.closest('[hidden]')) return;
            replaySectionAnimation(sec, false);
          });
        } else if (msg.section) {
          const secKey = String(msg.section);
          const targets = Array.from(document.querySelectorAll('[data-anim-section]'))
            .filter((elNode) => elNode.dataset.animSection === secKey && !elNode.hidden && !elNode.closest('[hidden]'));
          if (targets.length > 0) {
            const firstTarget = targets[0];
            if (!isInRevealViewport(firstTarget)) {
              const reduced = prefersReducedMotion();
              const behavior = reduced ? 'auto' : 'smooth';
              if (secKey === 'header' || secKey === 'hero' || secKey === 'audioHeader' || secKey === 'videoHeader') {
                window.scrollTo({ top: 0, behavior });
              } else {
                firstTarget.scrollIntoView({ behavior, block: 'center' });
              }
            }
            targets.forEach((node) => replaySectionAnimation(node, false));
          }
        }
      }
    });

    // Keep ?preview=1 and any active ?scheme= when navigating between portfolio pages inside the preview pane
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
        const activeMeta = getColorSchemeMeta()?.getAttribute('content');
        if (activeMeta === 'light' || activeMeta === 'dark') {
          url.searchParams.set('scheme', activeMeta);
        } else {
          url.searchParams.delete('scheme');
        }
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

    setupColorSchemeToggle();
    setupPreviewBridge(lightbox);
    bootstrapInitialAnimations();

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
      const reduced = prefersReducedMotion();
      document.querySelectorAll('.cover-hero__media').forEach((frame) => {
        frame.querySelector(':scope > .display-video-toggle')?.remove();
        const vid = frame.querySelector('video');
        if (!vid) return;
        const sec = frame.closest('[data-anim-section]');
        if (reduced) {
          vid.pause();
        } else if (!sec || sec.dataset.animState !== 'out') {
          vid.play().catch(() => {});
        }
      });
      document.querySelectorAll('#home-portrait-frame').forEach((frame) => {
        const vid = frame.querySelector('video');
        if (!vid) return;
        if (reduced) {
          frame.dataset.videoPaused = 'true';
        }
        syncPauseButton(frame, vid);
      });
      document.querySelectorAll('[data-anim-section]').forEach((sec) => {
        syncSectionVideos(sec, sec.dataset.animState === 'in');
      });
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
