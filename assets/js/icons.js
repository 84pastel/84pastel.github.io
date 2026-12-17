/* ==========================================================================
   PHAN QUOC DAT (+84pastel) — Shared Website & Contact Icon Registry
   - Used by both public pages (/contact.html) and /admin/ Studio icon picker
   - All built-in 24x24 SVGs use currentColor so they inherit light & dark themes
   ========================================================================== */

(() => {
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const ICON_LIST = [
    {
      id: 'facebook',
      label: 'Facebook',
      shapes: [
        {
          tag: 'path',
          d: 'M14.2 21v-8h2.65l.4-3.1h-3.05V7.95c0-.9.25-1.5 1.53-1.5h1.63V3.7c-.28-.04-1.26-.12-2.4-.12-2.38 0-4 1.45-4 4.12V9.9H8.3V13h2.66v8h3.24z',
          fill: 'currentColor',
          stroke: 'none'
        }
      ]
    },
    {
      id: 'instagram',
      label: 'Instagram',
      shapes: [
        { tag: 'rect', x: 3, y: 3, width: 18, height: 18, rx: 5 },
        { tag: 'circle', cx: 12, cy: 12, r: 4 },
        { tag: 'circle', cx: 17.5, cy: 6.5, r: 1.1, fill: 'currentColor', stroke: 'none' }
      ]
    },
    {
      id: 'linktree',
      label: 'Linktree',
      shapes: [
        {
          tag: 'path',
          d: 'M12 3v7.2M4.5 10.2h15M6.7 4.9L12 10.2l5.3-5.3M6.7 15.5L12 10.2l5.3 5.3M12 16.4V20.8',
          strokeWidth: '2.2',
          strokeLinecap: 'square',
          strokeLinejoin: 'miter'
        }
      ]
    },
    {
      id: 'beatstars',
      label: 'BeatStars',
      shapes: [
        {
          tag: 'path',
          d: 'M4.5 3h8.4c3.2 0 5.4 1.7 5.4 4.5 0 1.7-.95 3.1-2.55 3.85 2.05.65 3.35 2.2 3.35 4.45 0 3.1-2.45 5.2-6 5.2H4.5V3z M11.4 8.2l.94 2.51 2.67.12-2.09 1.66.71 2.58-2.23-1.47-2.23 1.47.71-2.58-2.09-1.66 2.67-.12z',
          fill: 'currentColor',
          stroke: 'none',
          fillRule: 'evenodd'
        }
      ]
    },
    {
      id: 'youtube',
      label: 'YouTube',
      shapes: [
        { tag: 'rect', x: 2.5, y: 5, width: 19, height: 14, rx: 4 },
        { tag: 'polygon', points: '10 9 16 12 10 15 10 9', fill: 'currentColor', stroke: 'none' }
      ]
    },
    {
      id: 'spotify',
      label: 'Spotify',
      shapes: [
        { tag: 'circle', cx: 12, cy: 12, r: 9.5 },
        { tag: 'path', d: 'M7.5 9.6c3-.9 6.6-.6 9.4.8M8.3 12.6c2.5-.7 5.3-.5 7.6.7M9.1 15.4c1.9-.5 4-.3 5.7.5' }
      ]
    },
    {
      id: 'soundcloud',
      label: 'SoundCloud',
      shapes: [
        { tag: 'path', d: 'M3.5 14.2V17M6 12v5M8.5 10.5V17' },
        { tag: 'path', d: 'M11 17h7.3a2.7 2.7 0 0 0 .3-5.38 4.4 4.4 0 0 0-7.6-1.92V17z' }
      ]
    },
    {
      id: 'apple-music',
      label: 'Apple Music',
      shapes: [
        { tag: 'circle', cx: 8, cy: 17.5, r: 2.2 },
        { tag: 'circle', cx: 16.5, cy: 15.8, r: 2.2 },
        { tag: 'path', d: 'M10.2 17.5V6.8l8.5-1.9v10.9M10.2 10l8.5-1.9' }
      ]
    },
    {
      id: 'tiktok',
      label: 'TikTok',
      shapes: [
        { tag: 'path', d: 'M14 4v10.4a3.6 3.6 0 1 1-2.6-3.46M14 4c.95 2.05 2.7 3.4 5 3.7', strokeWidth: '2' }
      ]
    },
    {
      id: 'x',
      label: 'X (Twitter)',
      shapes: [
        {
          tag: 'path',
          d: 'M4.5 4h3.2l4.7 6.3L17.6 4h2.1l-6.3 7.3L20 20h-3.2l-5.1-6.9L5.9 20H3.8l6.8-7.9L4.5 4z',
          fill: 'currentColor',
          stroke: 'none'
        }
      ]
    },
    {
      id: 'threads',
      label: 'Threads',
      shapes: [
        {
          tag: 'path',
          d: 'M19.4 10.6a7.8 7.8 0 1 0-2.1 7.2M14.7 9.7c-1.8-1.3-4.6-1-4.8 1.4-.1 2 1.8 3.2 4 2.9 2.3-.3 4-2.1 4-4.6 0-3-2.5-5.2-6-5.2-3.7 0-6.4 2.6-6.4 6.5'
        }
      ]
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      shapes: [
        { tag: 'rect', x: 3, y: 3, width: 18, height: 18, rx: 3.5 },
        { tag: 'path', d: 'M8 11v6M12 17v-6M12 13a2.5 2.5 0 0 1 5 0v4' },
        { tag: 'circle', cx: 8, cy: 7.8, r: 1, fill: 'currentColor', stroke: 'none' }
      ]
    },
    {
      id: 'vimeo',
      label: 'Vimeo',
      shapes: [
        {
          tag: 'path',
          d: 'M20.5 7.6c-.1 1.9-1.4 4.5-4 7.8C13.9 18.8 11.7 20.5 9.9 20.5c-1.1 0-2-1-2.8-3l-1.5-5.6c-.6-2-1.2-3-1.8-3-.2 0-.6.3-1.5.9l-.9-1.2c1-.9 2-1.8 3-2.7 1.3-1.1 2.3-1.7 3-1.8 1.6-.1 2.6.9 3 3.2.4 2.4.7 3.9.8 4.4.4 2.1.9 3.1 1.4 3.1.4 0 1-.6 1.8-1.9.8-1.3 1.2-2.2 1.3-2.9.1-1.1-.3-1.7-1.3-1.7-.5 0-1 .1-1.5.3 1-3.2 2.9-4.8 5.6-4.7 2.1.1 3.1 1.4 2.9 4z',
          fill: 'currentColor',
          stroke: 'none'
        }
      ]
    },
    {
      id: 'behance',
      label: 'Behance',
      shapes: [
        { tag: 'path', d: 'M3.5 6.8h4.1a2.3 2.3 0 0 1 0 4.6H3.5zm0 4.6h4.5a2.5 2.5 0 0 1 0 5H3.5z' },
        { tag: 'path', d: 'M14.5 7.5h4.8M13.6 13.8a3.1 3.1 0 1 1 5.8 1.6M13.6 13.8h6.1' }
      ]
    },
    {
      id: 'bandcamp',
      label: 'Bandcamp',
      shapes: [
        { tag: 'polygon', points: '3.5 17 8.5 7 20.5 7 15.5 17', fill: 'currentColor', stroke: 'none' }
      ]
    },
    {
      id: 'github',
      label: 'GitHub',
      shapes: [
        {
          tag: 'path',
          d: 'M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21'
        }
      ]
    },
    {
      id: 'discord',
      label: 'Discord',
      shapes: [
        {
          tag: 'path',
          d: 'M18.6 6.4a15 15 0 0 0-3.7-1.1l-.5 1a13.5 13.5 0 0 0-4.8 0l-.5-1a15 15 0 0 0-3.7 1.1C3 9.9 2.4 13.3 2.7 16.6a15.3 15.3 0 0 0 4.5 2.3l.9-1.5a9.6 9.6 0 0 1-1.5-.7l.4-.3a10.8 10.8 0 0 0 10 0l.4.3c-.5.3-1 .5-1.5.7l.9 1.5a15.3 15.3 0 0 0 4.5-2.3c.4-3.7-.6-7.1-2.7-10.2z'
        },
        { tag: 'circle', cx: 9.2, cy: 13.1, r: 1.15, fill: 'currentColor', stroke: 'none' },
        { tag: 'circle', cx: 14.8, cy: 13.1, r: 1.15, fill: 'currentColor', stroke: 'none' }
      ]
    },
    {
      id: 'telegram',
      label: 'Telegram',
      shapes: [
        { tag: 'path', d: 'M21 4.4L3 11.4l6 2.3L18.3 7l-7 8.1 5.4 4.2L21 4.4zM9 13.7l1.2 4.7 1.7-2.5' }
      ]
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      shapes: [
        { tag: 'path', d: 'M20.2 11.8a8.2 8.2 0 0 1-12 7.2L3.8 20.2l1.2-4.2A8.2 8.2 0 1 1 20.2 11.8z' },
        {
          tag: 'path',
          d: 'M9.4 9.5c0 2.7 2.4 5.1 5.1 5.1l1.1-1.1 1.4.7v1.1c0 .4-.3.7-.7.7A7 7 0 0 1 8.5 8.7c0-.4.3-.7.7-.7h1.1l.7 1.4-1.6.1z',
          fill: 'currentColor',
          stroke: 'none'
        }
      ]
    },
    {
      id: 'globe',
      label: 'Website / Globe',
      shapes: [
        { tag: 'circle', cx: 12, cy: 12, r: 9 },
        { tag: 'path', d: 'M3 12h18M12 3a13.5 13.5 0 0 1 0 18M12 3a13.5 13.5 0 0 0 0 18' }
      ]
    },
    {
      id: 'mail',
      label: 'Email',
      shapes: [
        { tag: 'rect', x: 3, y: 5, width: 18, height: 14, rx: 2 },
        { tag: 'polyline', points: '3 7 12 13 21 7' }
      ]
    },
    {
      id: 'phone',
      label: 'Phone',
      shapes: [
        {
          tag: 'path',
          d: 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z'
        }
      ]
    },
    {
      id: 'link',
      label: 'Generic Link',
      shapes: [
        { tag: 'path', d: 'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71' },
        { tag: 'path', d: 'M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71' }
      ]
    }
  ];

  const ICON_MAP = new Map(ICON_LIST.map((item) => [item.id, item]));
  const VALID_ICON_IDS = new Set(ICON_LIST.map((item) => item.id));

  const HOST_RULES = [
    ['facebook', /(?:^|\.)(facebook\.com|fb\.com|fb\.me)$/i],
    ['instagram', /(?:^|\.)(instagram\.com|instagr\.am)$/i],
    ['linktree', /(?:^|\.)(linktr\.ee|linktree\.com)$/i],
    ['beatstars', /(?:^|\.)(beatstars\.com|bsta\.rs)$/i],
    ['youtube', /(?:^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com)$/i],
    ['spotify', /(?:^|\.)(spotify\.com|spoti\.fi)$/i],
    ['soundcloud', /(?:^|\.)(soundcloud\.com|snd\.sc)$/i],
    ['apple-music', /(?:^|\.)(music\.apple\.com|itunes\.apple\.com)$/i],
    ['tiktok', /(?:^|\.)tiktok\.com$/i],
    ['x', /(?:^|\.)(x\.com|twitter\.com|t\.co)$/i],
    ['threads', /(?:^|\.)threads\.(?:net|com)$/i],
    ['linkedin', /(?:^|\.)(linkedin\.com|lnkd\.in)$/i],
    ['vimeo', /(?:^|\.)vimeo\.com$/i],
    ['behance', /(?:^|\.)behance\.net$/i],
    ['bandcamp', /(?:^|\.)bandcamp\.com$/i],
    ['github', /(?:^|\.)(github\.com|github\.io)$/i],
    ['discord', /(?:^|\.)(discord\.gg|discord\.com|discordapp\.com)$/i],
    ['telegram', /(?:^|\.)(t\.me|telegram\.me|telegram\.org)$/i],
    ['whatsapp', /(?:^|\.)(wa\.me|whatsapp\.com)$/i]
  ];

  const LABEL_RULES = [
    ['facebook', /\bfacebook\b|\bfb\b/i],
    ['instagram', /\binstagram\b|\big\b/i],
    ['linktree', /\blinktree\b/i],
    ['beatstars', /\bbeatstars\b/i],
    ['youtube', /\byoutube\b/i],
    ['spotify', /\bspotify\b/i],
    ['soundcloud', /\bsoundcloud\b/i],
    ['apple-music', /\bapple\s*music\b/i],
    ['tiktok', /\btiktok\b/i],
    ['x', /\btwitter\b|^x$/i],
    ['threads', /\bthreads\b/i],
    ['linkedin', /\blinkedin\b/i],
    ['vimeo', /\bvimeo\b/i],
    ['behance', /\bbehance\b/i],
    ['bandcamp', /\bbandcamp\b/i],
    ['github', /\bgithub\b/i],
    ['discord', /\bdiscord\b/i],
    ['telegram', /\btelegram\b/i],
    ['whatsapp', /\bwhatsapp\b/i],
    ['mail', /\b(e-?mail|gmail)\b/i],
    ['phone', /\b(phone|tel|call|mobile)\b/i]
  ];

  function detectIconFromLink(url, label) {
    const rawUrl = String(url || '').trim();
    const rawLabel = String(label || '').trim();
    const lowerUrl = rawUrl.toLowerCase();

    if (lowerUrl.startsWith('mailto:')) return 'mail';
    if (lowerUrl.startsWith('tel:')) return 'phone';

    let hostname = '';
    let isHttp = false;
    if (rawUrl) {
      try {
        const parsed = new URL(/^[a-z][a-z0-9+.-]*:/i.test(rawUrl) ? rawUrl : `https://${rawUrl}`);
        if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
          hostname = parsed.hostname.toLowerCase();
          isHttp = Boolean(hostname && hostname.includes('.'));
        }
      } catch {
        // Ignore unparseable URLs
      }
    }

    if (hostname) {
      for (const [id, re] of HOST_RULES) {
        if (re.test(hostname)) return id;
      }
    }

    if (rawLabel) {
      for (const [id, re] of LABEL_RULES) {
        if (re.test(rawLabel)) return id;
      }
    }

    return isHttp ? 'globe' : 'link';
  }

  function resolveIconSpec(item, fallbackId = 'link') {
    const requested = String(item?.icon || '').trim();
    const customUrl = String(item?.customIconUrl || '').trim();

    if (requested === 'custom' && customUrl) {
      return {
        kind: 'custom',
        id: 'custom',
        url: customUrl,
        tint: Boolean(item?.customIconTint)
      };
    }

    if (VALID_ICON_IDS.has(requested)) {
      return { kind: 'builtin', id: requested };
    }

    return {
      kind: 'builtin',
      id: detectIconFromLink(item?.url, item?.label) || fallbackId
    };
  }

  function createBuiltinSvg(iconId, size = 18) {
    const def = ICON_MAP.get(iconId) || ICON_MAP.get('link');
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('width', String(size));
    svg.setAttribute('height', String(size));
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.75');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.dataset.iconId = def.id;

    def.shapes.forEach((shape) => {
      const node = document.createElementNS(SVG_NS, shape.tag);
      for (const [attr, val] of Object.entries(shape)) {
        if (attr === 'tag' || val === undefined || val === null) continue;
        if (attr === 'strokeWidth') node.setAttribute('stroke-width', String(val));
        else if (attr === 'strokeLinecap') node.setAttribute('stroke-linecap', String(val));
        else if (attr === 'strokeLinejoin') node.setAttribute('stroke-linejoin', String(val));
        else if (attr === 'fillRule') node.setAttribute('fill-rule', String(val));
        else node.setAttribute(attr, String(val));
      }
      svg.appendChild(node);
    });

    return svg;
  }

  function renderContactIcon(item, opts = {}) {
    const fallbackId = opts.fallbackId || 'link';
    const size = opts.size || 18;
    const resolveUrl = typeof opts.resolveUrl === 'function' ? opts.resolveUrl : (u) => u;
    const spec = resolveIconSpec(item, fallbackId);

    if (spec.kind === 'custom') {
      const resolvedUrl = String(resolveUrl(spec.url) || '').trim();
      if (!resolvedUrl) {
        return createBuiltinSvg(detectIconFromLink(item?.url, item?.label) || fallbackId, size);
      }

      if (spec.tint) {
        const span = document.createElement('span');
        span.className = 'contact-link-icon contact-link-icon--mask';
        span.setAttribute('aria-hidden', 'true');
        span.dataset.iconId = 'custom';
        const safeCssUrl = resolvedUrl.replace(/["\\\n\r]/g, encodeURIComponent);
        span.style.setProperty('--icon-mask', `url("${safeCssUrl}")`);
        span.style.width = `${size}px`;
        span.style.height = `${size}px`;
        return span;
      }

      const img = document.createElement('img');
      img.className = 'contact-link-icon contact-link-icon--img';
      img.src = resolvedUrl;
      img.alt = '';
      img.width = size;
      img.height = size;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.dataset.iconId = 'custom';
      return img;
    }

    return createBuiltinSvg(spec.id, size);
  }

  window.PASTEL_ICONS = Object.freeze({
    ICON_LIST,
    VALID_ICON_IDS,
    detectIconFromLink,
    resolveIconSpec,
    createBuiltinSvg,
    renderContactIcon
  });
})();
