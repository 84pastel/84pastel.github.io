/* ==========================================================================
   PHAN QUOC DAT (+84pastel) — Owner-Only Live Visual Studio (/admin/)
   - Verifies GitHub Fine-Grained PAT with push permission on 84pastel/84pastel.github.io
   - Real-time split-screen preview via same-origin postMessage + blob URL overrides
   - Inline image thumbnails, audio players, and video previews inside editor cards
   ========================================================================== */

(() => {
  const OWNER = '84pastel';
  const REPO = '84pastel.github.io';
  const DATA_PATH = 'data/portfolio.json';
  const STORAGE_KEY = '84pastel_studio_pat';

  const PAGE_URLS = {
    home: '../index.html?preview=1',
    audio: '../audio.html?preview=1',
    video: '../video.html?preview=1',
    contact: '../contact.html?preview=1'
  };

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

  const THEME_PRESETS = [
    {
      id: 'ivory-gold',
      name: 'Warm Ivory & Gold',
      badge: 'Default',
      mode: 'Light',
      desc: 'Original airy warm white canvas with espresso ink and burnished gold accents.',
      swatches: [
        { label: 'Canvas', hex: '#FAF7F2' },
        { label: 'Header / Surface', hex: '#F2EBE0' },
        { label: 'Accent Gold', hex: '#B88109' },
        { label: 'Ink', hex: '#1F1712' }
      ]
    },
    {
      id: 'porcelain-sun',
      name: 'Pure White & Sunlit Yellow',
      badge: 'Yellow & White',
      mode: 'Light',
      desc: 'Crisp gallery-white canvas and header accented by sunlit yellow surfaces and sharp black ink.',
      swatches: [
        { label: 'Pure White', hex: '#FFFFFF' },
        { label: 'Sunlit Band', hex: '#FFF9DB' },
        { label: 'Sun Yellow', hex: '#B38200' },
        { label: 'Ink', hex: '#151513' }
      ]
    },
    {
      id: 'lemon-milk',
      name: 'Soft Lemon & Pure White',
      badge: 'Yellow & White',
      mode: 'Light',
      desc: 'Luminous pastel lemon-yellow header and bands paired with pure white navigation, cards, and graphite type.',
      swatches: [
        { label: 'Lemon White', hex: '#FFFEF5' },
        { label: 'Pastel Lemon', hex: '#FFF3B8' },
        { label: 'Honey Lemon', hex: '#AD8300' },
        { label: 'Ink', hex: '#1D1B14' }
      ]
    },
    {
      id: 'champagne-beige',
      name: 'Champagne Beige & Soft Gold',
      badge: 'Quiet Luxury',
      mode: 'Light',
      desc: 'Creamy champagne-beige silk surfaces paired with antique 24K gold accents and espresso-taupe ink.',
      swatches: [
        { label: 'Canvas', hex: '#F7F1E3' },
        { label: 'Header / Surface', hex: '#EDE1C8' },
        { label: 'Antique Gold', hex: '#946B0E' },
        { label: 'Ink', hex: '#241B13' }
      ]
    },
    {
      id: 'gallery-gold',
      name: 'Swiss Alabaster & 24K Gold',
      badge: 'Minimalist',
      mode: 'Light',
      desc: 'Crisp museum-white alabaster canvas, razor-sharp charcoal ink, and luminous 24K golden highlights.',
      swatches: [
        { label: 'Canvas', hex: '#FAF9F5' },
        { label: 'Header / Surface', hex: '#F1EFE8' },
        { label: '24K Gold', hex: '#A87D00' },
        { label: 'Ink', hex: '#141413' }
      ]
    },
    {
      id: 'sandstone-linen',
      name: 'Honey Sand & Warm Taupe',
      badge: 'Beige Yellow',
      mode: 'Light',
      desc: 'Sun-warmed travertine beige-yellow canvas and linen surfaces with organic honey-ochre details.',
      swatches: [
        { label: 'Canvas', hex: '#F3EAD6' },
        { label: 'Header / Surface', hex: '#E7D8B9' },
        { label: 'Honey Ochre', hex: '#966D0C' },
        { label: 'Ink', hex: '#261E15' }
      ]
    },
    {
      id: 'marigold-editorial',
      name: 'Golden Saffron & Warm Cream',
      badge: 'Editorial',
      mode: 'Light',
      desc: 'Statement sunlit golden-yellow header band framing a calm warm cream canvas and bronze-black type.',
      swatches: [
        { label: 'Canvas', hex: '#FDFAF1' },
        { label: 'Golden Header', hex: '#E8B93C' },
        { label: 'Saffron Gold', hex: '#B07B00' },
        { label: 'Ink', hex: '#1A140B' }
      ]
    },
    {
      id: 'obsidian-gold',
      name: 'Onyx Noir & 24K Gold',
      badge: 'Luxury Dark',
      mode: 'Dark',
      desc: 'Pure obsidian-noir cinema stage with gleaming 24K golden-yellow accents and champagne ivory ink.',
      swatches: [
        { label: 'Canvas', hex: '#0F0F10' },
        { label: 'Surface', hex: '#18181A' },
        { label: '24K Gold', hex: '#E6BE45' },
        { label: 'Ink', hex: '#F7F3E8' }
      ]
    },
    {
      id: 'velvet-forest-gold',
      name: 'Deep Emerald & Champagne Gold',
      badge: 'Heritage Dark',
      mode: 'Dark',
      desc: 'Old-money deep forest emerald canvas illuminated by brushed champagne-yellow gold and parchment text.',
      swatches: [
        { label: 'Canvas', hex: '#0E1915' },
        { label: 'Surface', hex: '#15251F' },
        { label: 'Champagne Gold', hex: '#E4BE54' },
        { label: 'Ink', hex: '#F6F1E3' }
      ]
    },
    {
      id: 'midnight-navy-gold',
      name: 'Midnight Slate & Sunlit Gold',
      badge: 'Modern Dark',
      mode: 'Dark',
      desc: 'Deep midnight-indigo post-studio backdrop paired with sunlit golden-yellow accents and soft alabaster type.',
      swatches: [
        { label: 'Canvas', hex: '#101622' },
        { label: 'Surface', hex: '#172030' },
        { label: 'Sunlit Gold', hex: '#EBC24B' },
        { label: 'Ink', hex: '#F5F1E6' }
      ]
    }
  ];

  const ANIMATION_PRESETS = [
    { value: 'editorial-split', label: 'Editorial Split (Reference)' },
    { value: 'fade-in', label: 'Fade In' },
    { value: 'fade-up', label: 'Fade Up' },
    { value: 'fade-down', label: 'Fade Down' },
    { value: 'fade-left', label: 'Fade Left' },
    { value: 'fade-right', label: 'Fade Right' },
    { value: 'zoom-out', label: 'Zoom Out (Soft Settle)' },
    { value: 'stagger-up', label: 'Stagger Cascade' },
    { value: 'none', label: 'None (Static)' }
  ];

  const PACE_OPTIONS = [
    { value: 'reference', label: 'Reference Slow (1.2s)' },
    { value: 'balanced', label: 'Balanced (0.75s)' },
    { value: 'snappy', label: 'Snappy (0.45s)' }
  ];

  const HOVER_OPTIONS = [
    { value: 'soft-dim', label: 'Reference Soft Dim' },
    { value: 'editorial-lift', label: 'Editorial Lift & Zoom' },
    { value: 'minimal', label: 'Minimal' }
  ];

  const adminMain = document.getElementById('admin-main');
  const authGate = document.getElementById('auth-gate');
  const authForm = document.getElementById('auth-form');
  const tokenInput = document.getElementById('token-input');
  const rememberCheck = document.getElementById('remember-token');
  const unlockBtn = document.getElementById('unlock-btn');
  const studioShell = document.getElementById('studio-shell');
  const signoutBtn = document.getElementById('signout-btn');
  const statusBanner = document.getElementById('global-status');
  const signedInUserEl = document.getElementById('signed-in-user');
  const currentRevEl = document.getElementById('current-rev');
  const draftStatusEl = document.getElementById('draft-status');
  const reloadBtn = document.getElementById('reload-btn');
  const exportBtn = document.getElementById('export-json-btn');
  const importInput = document.getElementById('import-json-input');
  const publishBtn = document.getElementById('publish-btn');
  const workbench = document.getElementById('studio-workbench');
  const previewStage = document.getElementById('preview-stage');
  const previewFrame = document.getElementById('preview-frame');
  const previewReplayBtn = document.getElementById('preview-replay-btn');
  const previewRefreshBtn = document.getElementById('preview-refresh-btn');

  const panels = {
    home: document.getElementById('panel-home'),
    audio: document.getElementById('panel-audio'),
    video: document.getElementById('panel-video'),
    contact: document.getElementById('panel-contact'),
    theme: document.getElementById('panel-theme')
  };
  const tabBtns = Array.from(document.querySelectorAll('.tab-btn'));
  const modeBtns = Array.from(document.querySelectorAll('.mode-btn'));
  const previewPageBtns = Array.from(document.querySelectorAll('[data-preview-page]'));
  const previewSchemeBtns = Array.from(document.querySelectorAll('[data-preview-scheme]'));
  const viewportBtns = Array.from(document.querySelectorAll('[data-viewport]')).filter((b) => b.tagName === 'BUTTON');
  const adminSchemeToggle = document.getElementById('admin-scheme-toggle');

  let activeToken = '';
  let fileSha = '';
  let portfolio = null;
  let activePreviewPage = 'home';
  let activePreviewScheme = 'auto';
  let previewHash = '';
  let syncTimer = null;
  let localPreviewUrls = {};
  let pendingReplaySection = '';

  /* ------------------------------------------------------------------------
     Safe UTF-8 <-> Base64 helpers, URL resolution, & DOM utilities
     ------------------------------------------------------------------------ */
  function utf8ToBase64(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
    }
    return btoa(bin);
  }

  function base64ToUtf8(b64) {
    const bin = atob(b64.replace(/\s+/g, ''));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    return new TextDecoder('utf-8').decode(bytes);
  }

  function arrayBufferToBase64(buf) {
    const bytes = new Uint8Array(buf);
    let bin = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
    }
    return btoa(bin);
  }

  function resolveAdminMediaUrl(rawUrl) {
    if (typeof rawUrl !== 'string') return '';
    const trimmed = rawUrl.trim();
    if (!trimmed) return '';
    if (Object.prototype.hasOwnProperty.call(localPreviewUrls, trimmed)) {
      return localPreviewUrls[trimmed];
    }
    if (trimmed.startsWith('./')) {
      return '../' + trimmed.slice(2);
    }
    if (trimmed.startsWith('/')) {
      return trimmed;
    }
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
    for (const [k, v] of Object.entries(attrs)) {
      if (v === undefined || v === null) continue;
      if (k === 'className') node.className = v;
      else if (k === 'textContent') node.textContent = v;
      else if (k === 'value') node.value = String(v);
      else if (k === 'checked') node.checked = Boolean(v);
      else node.setAttribute(k, String(v));
    }
    for (const ch of Array.isArray(children) ? children : [children]) {
      if (ch === undefined || ch === null) continue;
      node.appendChild(typeof ch === 'string' ? document.createTextNode(ch) : ch);
    }
    return node;
  }

  function showStatus(kind, message, linkUrl = '', linkLabel = '') {
    statusBanner.hidden = false;
    statusBanner.className = `status-banner ${kind === 'error' ? 'status-banner--error' : 'status-banner--ok'}`;
    statusBanner.setAttribute('role', kind === 'error' ? 'alert' : 'status');
    statusBanner.replaceChildren(document.createTextNode(message));
    if (linkUrl) {
      statusBanner.appendChild(document.createTextNode(' '));
      statusBanner.appendChild(el('a', {
        href: linkUrl,
        target: '_blank',
        rel: 'noopener noreferrer',
        textContent: linkLabel || linkUrl
      }));
    }
  }

  function clearStatus() {
    statusBanner.hidden = true;
    statusBanner.replaceChildren();
  }

  function setDirty(dirty) {
    if (!draftStatusEl) return;
    if (dirty) {
      draftStatusEl.textContent = 'Unsaved changes';
      draftStatusEl.className = 'draft-pill draft-pill--dirty';
    } else {
      draftStatusEl.textContent = 'Published';
      draftStatusEl.className = 'draft-pill';
    }
  }

  function slugify(str) {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'item';
  }

  function moveItem(arr, index, delta) {
    const target = index + delta;
    if (target < 0 || target >= arr.length) return false;
    const [removed] = arr.splice(index, 1);
    arr.splice(target, 0, removed);
    return true;
  }

  function ensureAnimations() {
    if (!portfolio) {
      return {
        pace: DEFAULT_ANIMATIONS.pace,
        cardHover: DEFAULT_ANIMATIONS.cardHover,
        reverseOnExit: DEFAULT_ANIMATIONS.reverseOnExit,
        sections: { ...DEFAULT_ANIMATIONS.sections }
      };
    }
    if (!portfolio.animations || typeof portfolio.animations !== 'object') {
      portfolio.animations = {};
    }
    const cur = portfolio.animations;
    const validPresetSet = new Set(ANIMATION_PRESETS.map((o) => o.value));
    const validPaceSet = new Set(PACE_OPTIONS.map((o) => o.value));
    const validHoverSet = new Set(HOVER_OPTIONS.map((o) => o.value));
    if (!validPaceSet.has(cur.pace)) cur.pace = DEFAULT_ANIMATIONS.pace;
    if (!validHoverSet.has(cur.cardHover)) cur.cardHover = DEFAULT_ANIMATIONS.cardHover;
    if (typeof cur.reverseOnExit !== 'boolean') cur.reverseOnExit = DEFAULT_ANIMATIONS.reverseOnExit;
    if (!cur.sections || typeof cur.sections !== 'object') cur.sections = {};
    for (const [k, def] of Object.entries(DEFAULT_ANIMATIONS.sections)) {
      if (!validPresetSet.has(cur.sections[k])) {
        cur.sections[k] = def;
      }
    }
    return cur;
  }

  function ensureTheme() {
    if (!portfolio) {
      return { preset: 'ivory-gold' };
    }
    if (!portfolio.theme || typeof portfolio.theme !== 'object') {
      portfolio.theme = {};
    }
    const valid = new Set(THEME_PRESETS.map((p) => p.id));
    const t = portfolio.theme;
    t.removed = Array.isArray(t.removed)
      ? [...new Set(t.removed.filter((id) => valid.has(id) && id !== 'ivory-gold'))]
      : [];
    if (!t.custom || typeof t.custom !== 'object' || Array.isArray(t.custom)) t.custom = {};
    const hexOk = (h) => typeof h === 'string' && /^#[0-9a-f]{6}$/i.test(h);
    for (const [id, pal] of Object.entries(t.custom)) {
      if (!valid.has(id) || !pal || typeof pal !== 'object') {
        delete t.custom[id];
        continue;
      }
      for (const [slot, pair] of Object.entries(pal)) {
        if (!pair || !hexOk(pair.light) || !hexOk(pair.dark)) delete pal[slot];
      }
      if (!Object.keys(pal).length) delete t.custom[id];
    }
    if (!valid.has(t.preset) || t.removed.includes(t.preset)) {
      t.preset = 'ivory-gold';
    }
    return t;
  }

  /* ------------------------------------------------------------------------
     Studio Color Scheme Toggle & Live Preview Synchronization
     ------------------------------------------------------------------------ */
  function applyAdminSchemeMeta(content) {
    const meta = document.querySelector('meta[name="color-scheme"]');
    const valid = content === 'light' || content === 'dark' || content === 'light dark' ? content : 'light dark';
    if (meta) meta.setAttribute('content', valid);
  }

  function getEffectiveAdminScheme() {
    const content = document.querySelector('meta[name="color-scheme"]')?.getAttribute('content');
    if (content === 'light' || content === 'dark') return content;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function setPreviewScheme(scheme, sync = true) {
    activePreviewScheme = (scheme === 'light' || scheme === 'dark') ? scheme : 'auto';
    previewSchemeBtns.forEach((b) => {
      b.setAttribute('aria-pressed', b.dataset.previewScheme === activePreviewScheme ? 'true' : 'false');
    });
    if (sync) pushPreview();
  }

  function pushPreview() {
    if (!portfolio || !previewFrame?.contentWindow) return;
    try {
      previewFrame.contentWindow.postMessage({
        type: '84pastel-preview',
        payload: portfolio,
        previewOverrides: localPreviewUrls,
        previewScheme: activePreviewScheme
      }, window.location.origin);
    } catch {
      // Ignore if iframe is still initializing; 84pastel-preview-ready will trigger pushPreview
    }
  }

  function markDirtyAndSync(immediate = false) {
    setDirty(true);
    if (immediate) {
      clearTimeout(syncTimer);
      pushPreview();
      return;
    }
    clearTimeout(syncTimer);
    syncTimer = setTimeout(pushPreview, 35);
  }

  function updatePreviewButtons(page) {
    previewPageBtns.forEach((b) => {
      b.setAttribute('aria-pressed', b.dataset.previewPage === page ? 'true' : 'false');
    });
  }

  function selectTab(target, syncPreview = false) {
    tabBtns.forEach((b) => {
      b.setAttribute('aria-selected', b.dataset.tab === target ? 'true' : 'false');
    });
    Object.entries(panels).forEach(([name, panel]) => {
      panel.hidden = name !== target;
    });
    if (syncPreview && PAGE_URLS[target] && activePreviewPage !== target) {
      navigatePreview(target, '');
    }
  }

  function navigatePreview(page, hash = '', forceReload = false) {
    if (!PAGE_URLS[page]) return;
    const normalizedHash = hash ? (hash.startsWith('#') ? hash : `#${hash}`) : '';
    const samePage = activePreviewPage === page;
    activePreviewPage = page;
    previewHash = normalizedHash;
    updatePreviewButtons(page);

    if (samePage && !forceReload && previewFrame?.contentWindow) {
      if (page === 'audio') {
        previewFrame.contentWindow.postMessage({
          type: '84pastel-preview-hash',
          hash: normalizedHash
        }, window.location.origin);
      }
      pushPreview();
      return;
    }

    if (previewFrame) {
      const schemeParam = (activePreviewScheme === 'light' || activePreviewScheme === 'dark')
        ? `&scheme=${activePreviewScheme}`
        : '';
      previewFrame.src = `${PAGE_URLS[page]}${schemeParam}${normalizedHash}`;
    }
  }

  function replayPreview(sectionKey = 'all') {
    if (!portfolio) return;
    if (workbench?.dataset.layout === 'editor') {
      setLayoutMode('split');
    }

    let targetPage = activePreviewPage;
    let targetHash = previewHash;

    if (sectionKey === 'hero' || sectionKey === 'about' || sectionKey === 'galleries') {
      targetPage = 'home';
      targetHash = '';
    } else if (sectionKey === 'audioIndex' || sectionKey === 'audioHeader') {
      targetPage = 'audio';
      targetHash = '';
    } else if (sectionKey === 'audioDetail') {
      targetPage = 'audio';
      if (activePreviewPage !== 'audio' || !previewHash) {
        const firstId = portfolio?.audio?.collections?.[0]?.id || 'collaborative';
        targetHash = `#${encodeURIComponent(firstId)}`;
      }
    } else if (sectionKey === 'video' || sectionKey === 'videoHeader') {
      targetPage = 'video';
      targetHash = '';
    } else if (sectionKey === 'contact') {
      targetPage = 'contact';
      targetHash = '';
    } else if (sectionKey === 'footer') {
      targetPage = activePreviewPage === 'contact' ? 'home' : activePreviewPage;
      targetHash = targetPage === 'audio' ? previewHash : '';
    }

    if (activePreviewPage !== targetPage) {
      pendingReplaySection = sectionKey;
      navigatePreview(targetPage, targetHash);
      return;
    }

    if (targetPage === 'audio' && previewHash !== targetHash) {
      navigatePreview('audio', targetHash);
      setTimeout(() => {
        previewFrame?.contentWindow?.postMessage({
          type: '84pastel-preview-replay',
          section: sectionKey
        }, window.location.origin);
      }, 60);
      return;
    }

    pushPreview();
    previewFrame?.contentWindow?.postMessage({
      type: '84pastel-preview-replay',
      section: sectionKey
    }, window.location.origin);
  }

  function setLayoutMode(mode) {
    if (workbench) workbench.dataset.layout = mode;
    modeBtns.forEach((b) => {
      b.setAttribute('aria-pressed', b.dataset.layout === mode ? 'true' : 'false');
    });
  }

  function setViewport(vp) {
    if (previewStage) previewStage.dataset.viewport = vp;
    viewportBtns.forEach((b) => {
      b.setAttribute('aria-pressed', b.dataset.viewport === vp ? 'true' : 'false');
    });
  }

  /* ------------------------------------------------------------------------
     GitHub API helpers
     ------------------------------------------------------------------------ */
  async function ghApi(path, options = {}) {
    let resp;
    try {
      resp = await fetch(`https://api.github.com${path}`, {
        ...options,
        headers: {
          Authorization: `Bearer ${activeToken}`,
          Accept: 'application/vnd.github+json',
          'X-GitHub-Api-Version': '2022-11-28',
          ...(options.headers || {})
        }
      });
    } catch {
      throw new Error('Could not reach GitHub API. Check your internet connection and token.');
    }
    const text = await resp.text();
    let json = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = null;
    }
    if (!resp.ok) {
      const msg = json?.message || `GitHub API error (${resp.status})`;
      const err = new Error(msg);
      err.status = resp.status;
      throw err;
    }
    return json;
  }

  async function verifyTokenAndUnlock(token, persist) {
    activeToken = token.trim();
    if (!activeToken) {
      throw new Error('Please paste a valid GitHub Personal Access Token.');
    }

    const repo = await ghApi(`/repos/${OWNER}/${REPO}`);
    if (!repo.permissions?.push) {
      throw new Error(`Token verified, but it lacks write (push) permission on ${OWNER}/${REPO}.`);
    }

    let userLogin = OWNER;
    try {
      const user = await ghApi('/user');
      if (user?.login) userLogin = user.login;
    } catch {
      // Fine-grained repo tokens without user read scope still allow repo contents writes
    }

    const contentRes = await ghApi(`/repos/${OWNER}/${REPO}/contents/${DATA_PATH}?ref=main`);
    fileSha = contentRes.sha;
    portfolio = JSON.parse(base64ToUtf8(contentRes.content));
    ensureTheme();
    ensureAnimations();

    sessionStorage.setItem(STORAGE_KEY, activeToken);
    if (persist) {
      localStorage.setItem(STORAGE_KEY, activeToken);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }

    signedInUserEl.textContent = `@${userLogin}`;
    currentRevEl.textContent = portfolio.revision || '—';
    authGate.hidden = true;
    studioShell.hidden = false;
    signoutBtn.hidden = false;
    if (adminMain) adminMain.classList.add('admin-main--studio');
    setDirty(false);
    setLayoutMode(window.innerWidth >= 1024 ? 'split' : 'editor');
    renderAllPanels();
    navigatePreview('home', '', true);
  }

  function revokePreviewUrls() {
    Object.values(localPreviewUrls).forEach((u) => {
      try {
        URL.revokeObjectURL(u);
      } catch {
        // Ignore invalid object URLs
      }
    });
    localPreviewUrls = {};
  }

  function lockStudio() {
    activeToken = '';
    fileSha = '';
    portfolio = null;
    pendingReplaySection = '';
    clearTimeout(syncTimer);
    revokePreviewUrls();
    sessionStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(STORAGE_KEY);
    Object.values(panels).forEach((p) => p.replaceChildren());
    studioShell.hidden = true;
    signoutBtn.hidden = true;
    authGate.hidden = false;
    if (adminMain) adminMain.classList.remove('admin-main--studio');
    if (previewFrame) previewFrame.src = 'about:blank';
    if (tokenInput) tokenInput.value = '';
    clearStatus();
  }

  async function uploadAssetFile(file, onUploaded) {
    if (!file) return;
    if (file.size > 24 * 1024 * 1024) {
      showStatus('error', `File "${file.name}" is ${(file.size / 1e6).toFixed(1)} MB. Keep direct GitHub uploads under 24 MB.`);
      return;
    }

    const ext = (file.name.split('.').pop() || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const cleanBase = slugify(file.name.replace(/\.[^.]+$/, ''));
    const stamp = Date.now().toString(36);
    const repoPath = `assets/uploads/${stamp}-${cleanBase}${ext ? '.' + ext : ''}`;
    const relativeUrl = `./${repoPath}`;

    // Cache local blob URL right away for instant live preview before GitHub Pages rebuilds
    const blobUrl = URL.createObjectURL(file);
    localPreviewUrls[relativeUrl] = blobUrl;

    showStatus('ok', `Uploading ${file.name} (${(file.size / 1024).toFixed(0)} KB)...`);

    try {
      const buf = await file.arrayBuffer();
      const b64 = arrayBufferToBase64(buf);
      const res = await ghApi(`/repos/${OWNER}/${REPO}/contents/${repoPath}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Upload media asset ${repoPath} via 84pastel Studio`,
          content: b64,
          branch: 'main'
        })
      });
      onUploaded(relativeUrl);
      showStatus('ok', `Uploaded "${file.name}" to ${relativeUrl}. Preview updated live! Click "Publish to Live Site" when done editing.`, res.commit?.html_url || '', 'View upload commit');
    } catch (err) {
      delete localPreviewUrls[relativeUrl];
      URL.revokeObjectURL(blobUrl);
      showStatus('error', `Upload failed for "${file.name}": ${err.message}`);
    }
  }

  async function publishPortfolio() {
    if (!portfolio) return;
    publishBtn.disabled = true;
    publishBtn.textContent = 'Publishing...';
    try {
      portfolio.revision = new Date().toISOString();
      const formatted = JSON.stringify(portfolio, null, 2) + '\n';
      const b64 = utf8ToBase64(formatted);
      const res = await ghApi(`/repos/${OWNER}/${REPO}/contents/${DATA_PATH}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Update portfolio content (${portfolio.revision}) via 84pastel Studio`,
          content: b64,
          sha: fileSha,
          branch: 'main'
        })
      });
      fileSha = res.content.sha;
      currentRevEl.textContent = portfolio.revision;
      setDirty(false);
      showStatus(
        'ok',
        'Published! GitHub Pages will update your live site in ~30–60 seconds.',
        res.commit?.html_url || `https://${OWNER}.github.io/`,
        'View commit'
      );
    } catch (err) {
      if (err.status === 409) {
        showStatus('error', 'Conflict detected: another commit updated data/portfolio.json. Click "Reload Latest" and reapply your edits.');
      } else {
        showStatus('error', `Publish failed: ${err.message}`);
      }
    } finally {
      publishBtn.disabled = false;
      publishBtn.textContent = 'Publish to Live Site';
    }
  }

  /* ------------------------------------------------------------------------
     Form Field Builders (with inline visual image/audio/video previews)
     ------------------------------------------------------------------------ */
  function textField(labelText, value, onChange, { type = 'text', multiline = false, placeholder = '' } = {}) {
    const id = `f-${Math.random().toString(36).slice(2, 9)}`;
    const input = multiline
      ? el('textarea', { id, value: value || '', placeholder })
      : el('input', { id, type, value: value || '', placeholder });
    input.addEventListener('input', () => {
      onChange(input.value);
      markDirtyAndSync(false);
    });
    return el('div', { className: 'field' }, [
      el('label', { for: id, textContent: labelText }),
      input
    ]);
  }

  function mediaField(labelText, value, accept, mediaKind, onChange) {
    const id = `m-${Math.random().toString(36).slice(2, 9)}`;
    const fileId = `up-${Math.random().toString(36).slice(2, 9)}`;
    const input = el('input', { id, type: 'text', value: value || '' });
    const fileInput = el('input', { id: fileId, className: 'upload-input', type: 'file', accept });

    const btnText = mediaKind === 'image' ? 'Upload Image'
      : mediaKind === 'audio' ? 'Upload Audio'
      : mediaKind === 'video' ? 'Upload Video' : 'Upload File';

    const controlsChildren = [
      el('div', { className: 'media-input-row' }, [
        input,
        el('label', { className: 'btn btn--sm', for: fileId, textContent: btnText }),
        fileInput
      ])
    ];

    let thumbEl = null;
    let audioEl = null;
    let videoEl = null;
    let videoToggleBtn = null;

    if (mediaKind === 'image') {
      thumbEl = el('img', {
        className: 'media-thumb',
        src: resolveAdminMediaUrl(value) || '../assets/img/favicon.svg',
        alt: ''
      });
      thumbEl.addEventListener('error', () => {
        if (!thumbEl.src.endsWith('favicon.svg')) {
          thumbEl.src = '../assets/img/favicon.svg';
        }
      });
    } else if (mediaKind === 'audio') {
      audioEl = el('audio', {
        className: 'media-audio-preview',
        controls: '',
        preload: 'none',
        src: resolveAdminMediaUrl(value)
      });
      controlsChildren.push(audioEl);
    } else if (mediaKind === 'video') {
      videoToggleBtn = el('button', {
        type: 'button',
        className: 'btn btn--sm',
        textContent: 'Preview Video',
        'aria-expanded': 'false'
      });
      videoEl = el('video', {
        className: 'media-video-preview',
        controls: '',
        playsinline: '',
        preload: 'none',
        hidden: '',
        src: resolveAdminMediaUrl(value)
      });
      videoToggleBtn.addEventListener('click', () => {
        const show = videoEl.hidden;
        videoEl.hidden = !show;
        videoToggleBtn.setAttribute('aria-expanded', show ? 'true' : 'false');
        videoToggleBtn.textContent = show ? 'Hide Video' : 'Preview Video';
        if (!show) videoEl.pause();
      });
      controlsChildren.push(el('div', { className: 'media-input-row' }, [videoToggleBtn]));
      controlsChildren.push(videoEl);
    }

    function updateInlinePreview(nextVal) {
      const resolved = resolveAdminMediaUrl(nextVal);
      if (thumbEl) {
        thumbEl.src = resolved || '../assets/img/favicon.svg';
      }
      if (audioEl) {
        audioEl.pause();
        if (resolved) audioEl.src = resolved;
        else audioEl.removeAttribute('src');
        audioEl.load();
      }
      if (videoEl) {
        videoEl.pause();
        if (resolved) videoEl.src = resolved;
        else videoEl.removeAttribute('src');
        videoEl.load();
      }
    }

    input.addEventListener('input', () => {
      onChange(input.value);
      updateInlinePreview(input.value);
      markDirtyAndSync(false);
    });

    fileInput.addEventListener('change', () => {
      const f = fileInput.files?.[0];
      if (!f) return;
      uploadAssetFile(f, (newUrl) => {
        input.value = newUrl;
        onChange(newUrl);
        updateInlinePreview(newUrl);
        markDirtyAndSync(true);
      });
      fileInput.value = '';
    });

    return el('div', { className: 'field' }, [
      el('label', { for: id, textContent: labelText }),
      el('div', { className: 'media-preview-box' }, [
        thumbEl,
        el('div', { className: 'media-controls' }, controlsChildren)
      ])
    ]);
  }

  function inferMediaType(url, explicitType) {
    if (explicitType === 'video' || explicitType === 'image') return explicitType;
    const raw = String(url || '').trim().toLowerCase();
    if (!raw || raw.startsWith('blob:')) return 'image';
    if (/\.(mp4|webm|mov|m4v|ogv)(?:[?#].*)?$/.test(raw)) return 'video';
    return 'image';
  }

  function visualMediaField(labelText, value, mediaType, onUrlChange, onTypeChange) {
    const id = `m-${Math.random().toString(36).slice(2, 9)}`;
    const imgFileId = `up-img-${Math.random().toString(36).slice(2, 9)}`;
    const vidFileId = `up-vid-${Math.random().toString(36).slice(2, 9)}`;

    let currentKind = inferMediaType(value, mediaType);
    const input = el('input', {
      id,
      type: 'text',
      value: value || '',
      placeholder: 'https://... or ./assets/...'
    });
    const imgFileInput = el('input', {
      id: imgFileId,
      className: 'upload-input',
      type: 'file',
      accept: 'image/*'
    });
    const vidFileInput = el('input', {
      id: vidFileId,
      className: 'upload-input',
      type: 'file',
      accept: 'video/mp4,video/webm,video/quicktime,video/*'
    });

    const imgPill = el('button', {
      type: 'button',
      className: 'media-kind-pill',
      textContent: '1. Image',
      'aria-pressed': currentKind === 'image' ? 'true' : 'false'
    });
    const vidPill = el('button', {
      type: 'button',
      className: 'media-kind-pill',
      textContent: '2. Video',
      'aria-pressed': currentKind === 'video' ? 'true' : 'false'
    });

    const thumbSlot = el('div', { className: 'media-preview-box' });
    let currentThumb = null;

    function buildThumb(kind, val) {
      const resolved = resolveAdminMediaUrl(val);
      if (kind === 'video') {
        const vid = el('video', {
          className: 'media-thumb',
          muted: '',
          loop: '',
          autoplay: '',
          playsinline: '',
          preload: 'metadata',
          src: resolved || ''
        });
        vid.muted = true;
        vid.defaultMuted = true;
        vid.loop = true;
        vid.playsInline = true;
        if (resolved) {
          vid.play().catch(() => {});
        }
        return vid;
      }
      const img = el('img', {
        className: 'media-thumb',
        src: resolved || '../assets/img/favicon.svg',
        alt: ''
      });
      img.addEventListener('error', () => {
        if (!img.src.endsWith('favicon.svg')) {
          img.src = '../assets/img/favicon.svg';
        }
      });
      return img;
    }

    function syncVisualUI(val, kind) {
      currentKind = kind === 'video' ? 'video' : 'image';
      imgPill.setAttribute('aria-pressed', currentKind === 'image' ? 'true' : 'false');
      vidPill.setAttribute('aria-pressed', currentKind === 'video' ? 'true' : 'false');

      const resolved = resolveAdminMediaUrl(val);
      const expectedTag = currentKind === 'video' ? 'VIDEO' : 'IMG';
      if (currentThumb && currentThumb.tagName === expectedTag) {
        if (currentKind === 'video') {
          if (currentThumb.getAttribute('src') !== (resolved || '')) {
            currentThumb.src = resolved || '';
            currentThumb.load();
            if (resolved) currentThumb.play().catch(() => {});
          }
        } else {
          const nextSrc = resolved || '../assets/img/favicon.svg';
          if (currentThumb.getAttribute('src') !== nextSrc) {
            currentThumb.src = nextSrc;
          }
        }
      } else {
        const nextThumb = buildThumb(currentKind, val);
        if (currentThumb) {
          currentThumb.replaceWith(nextThumb);
        } else {
          thumbSlot.prepend(nextThumb);
        }
        currentThumb = nextThumb;
      }
    }

    imgPill.addEventListener('click', () => {
      if (currentKind === 'image') return;
      currentKind = 'image';
      onTypeChange('image');
      syncVisualUI(input.value, 'image');
      markDirtyAndSync(true);
    });

    vidPill.addEventListener('click', () => {
      if (currentKind === 'video') return;
      currentKind = 'video';
      onTypeChange('video');
      syncVisualUI(input.value, 'video');
      markDirtyAndSync(true);
    });

    input.addEventListener('input', () => {
      const nextVal = input.value;
      onUrlChange(nextVal);
      const lower = nextVal.trim().toLowerCase();
      if (/\.(mp4|webm|mov|m4v|ogv)(?:[?#].*)?$/.test(lower) && currentKind !== 'video') {
        currentKind = 'video';
        onTypeChange('video');
      } else if (/\.(webp|png|jpe?g|gif|avif|svg)(?:[?#].*)?$/.test(lower) && currentKind !== 'image') {
        currentKind = 'image';
        onTypeChange('image');
      }
      syncVisualUI(nextVal, currentKind);
      markDirtyAndSync(false);
    });

    imgFileInput.addEventListener('change', () => {
      const f = imgFileInput.files?.[0];
      if (!f) return;
      uploadAssetFile(f, (newUrl) => {
        input.value = newUrl;
        onUrlChange(newUrl);
        onTypeChange('image');
        syncVisualUI(newUrl, 'image');
        markDirtyAndSync(true);
      });
      imgFileInput.value = '';
    });

    vidFileInput.addEventListener('change', () => {
      const f = vidFileInput.files?.[0];
      if (!f) return;
      uploadAssetFile(f, (newUrl) => {
        input.value = newUrl;
        onUrlChange(newUrl);
        onTypeChange('video');
        syncVisualUI(newUrl, 'video');
        markDirtyAndSync(true);
      });
      vidFileInput.value = '';
    });

    const controlsCol = el('div', { className: 'media-controls' }, [
      el('div', { className: 'media-kind-row' }, [
        el('div', {
          className: 'media-kind-pills',
          role: 'group',
          'aria-label': `${labelText} format`
        }, [imgPill, vidPill]),
        el('label', { className: 'btn btn--sm', for: imgFileId, textContent: 'Upload Image' }),
        imgFileInput,
        el('label', { className: 'btn btn--sm', for: vidFileId, textContent: 'Upload Video' }),
        vidFileInput
      ]),
      el('div', { className: 'media-input-row' }, [input])
    ]);

    currentThumb = buildThumb(currentKind, value);
    thumbSlot.append(currentThumb, controlsCol);

    return el('div', { className: 'field' }, [
      el('label', { for: id, textContent: labelText }),
      thumbSlot
    ]);
  }

  function animationPresetField(labelText, sectionKey) {
    const id = `anim-${sectionKey}-${Math.random().toString(36).slice(2, 7)}`;
    const anim = ensureAnimations();
    const selectEl = el('select', {
      id,
      'data-anim-select': sectionKey
    }, ANIMATION_PRESETS.map((opt) => el('option', { value: opt.value, textContent: opt.label })));
    selectEl.value = anim.sections[sectionKey] || DEFAULT_ANIMATIONS.sections[sectionKey] || 'fade-in';

    selectEl.addEventListener('change', () => {
      const cfg = ensureAnimations();
      cfg.sections[sectionKey] = selectEl.value;
      document.querySelectorAll(`[data-anim-select="${sectionKey}"]`).forEach((node) => {
        if (node !== selectEl) node.value = selectEl.value;
      });
      markDirtyAndSync(true);
      replayPreview(sectionKey);
    });

    const replayBtn = el('button', {
      type: 'button',
      className: 'btn btn--sm',
      textContent: 'Replay'
    });
    replayBtn.addEventListener('click', () => {
      replayPreview(sectionKey);
    });

    return el('div', { className: 'anim-control' }, [
      el('label', { className: 'anim-control__label', for: id, textContent: labelText }),
      el('div', { className: 'anim-control__controls' }, [selectEl, replayBtn])
    ]);
  }

  /* ------------------------------------------------------------------------
     Tab Renderers
     ------------------------------------------------------------------------ */
  function renderHomePanel() {
    const host = panels.home;
    host.replaceChildren();
    const h = portfolio.home;
    const anim = ensureAnimations();

    host.appendChild(el('div', { className: 'panel-card' }, [
      el('div', { className: 'panel-card__head' }, [
        el('h2', { className: 'panel-card__title', textContent: 'Brand Header & Hero' })
      ]),
      el('div', { className: 'field-grid field-grid--2' }, [
        textField('Header Brand Name', portfolio.site.brandName, (v) => { portfolio.site.brandName = v; }),
        textField('Handle / Subtitle', portfolio.site.handle, (v) => { portfolio.site.handle = v; })
      ]),
      textField('Cover Hero Caption', h.heroCaption, (v) => { h.heroCaption = v; }),
      visualMediaField('Cover Hero Display (Image or Video)', h.heroImage, h.heroMediaType, (v) => { h.heroImage = v; }, (t) => { h.heroMediaType = t; }),
      textField('Cover Hero Alt Text', h.heroAlt, (v) => { h.heroAlt = v; }),
      animationPresetField('Header Animation', 'header'),
      animationPresetField('Cover Hero Animation', 'hero')
    ]));

    const parasWrap = el('div', { className: 'nested-list' });
    (h.aboutParagraphs || []).forEach((p, idx) => {
      const rmBtn = el('button', {
        type: 'button',
        className: 'btn btn--sm btn--danger',
        textContent: 'Remove'
      });
      rmBtn.addEventListener('click', () => {
        h.aboutParagraphs.splice(idx, 1);
        renderHomePanel();
        markDirtyAndSync(true);
      });

      parasWrap.appendChild(el('div', { className: 'nested-item' }, [
        el('div', { className: 'panel-card__head' }, [
          el('strong', { textContent: `Bio Paragraph ${idx + 1}` }),
          rmBtn
        ]),
        textField('Paragraph Text', p, (v) => { h.aboutParagraphs[idx] = v; }, { multiline: true })
      ]));
    });

    const addParaBtn = el('button', { type: 'button', className: 'btn btn--sm', textContent: '+ Add Paragraph' });
    addParaBtn.addEventListener('click', () => {
      h.aboutParagraphs.push('');
      renderHomePanel();
      markDirtyAndSync(true);
    });

    const sigId = 'show-signature-toggle';
    const sigCheck = el('input', { id: sigId, type: 'checkbox', checked: h.showSignature !== false });
    sigCheck.addEventListener('change', () => {
      h.showSignature = sigCheck.checked;
      markDirtyAndSync(true);
    });

    host.appendChild(el('div', { className: 'panel-card' }, [
      el('div', { className: 'panel-card__head' }, [
        el('h2', { className: 'panel-card__title', textContent: 'About Me Section' }),
        addParaBtn
      ]),
      textField('Section Heading', h.aboutHeading, (v) => { h.aboutHeading = v; }),
      visualMediaField('Portrait Display (Image or Video)', h.portraitImage, h.portraitMediaType, (v) => { h.portraitImage = v; }, (t) => { h.portraitMediaType = t; }),
      el('div', { className: 'field field--inline' }, [
        sigCheck,
        el('label', { for: sigId, textContent: 'Show handwritten "Dat" signature below bio' })
      ]),
      animationPresetField('About Section Animation', 'about'),
      parasWrap
    ]));

    const galWrap = el('div', { className: 'nested-list' });
    (h.galleries || []).forEach((g) => {
      galWrap.appendChild(el('div', { className: 'nested-item' }, [
        textField('Card Title', g.title, (v) => { g.title = v; }),
        visualMediaField('Vertical Card Cover (4:5)', g.image, g.mediaType, (v) => { g.image = v; }, (t) => { g.mediaType = t; }),
        textField('Image Alt Text', g.alt, (v) => { g.alt = v; })
      ]));
    });

    host.appendChild(el('div', { className: 'panel-card' }, [
      el('div', { className: 'panel-card__head' }, [
        el('h2', { className: 'panel-card__title', textContent: 'My Galleries Section' })
      ]),
      el('div', { className: 'field-grid field-grid--2' }, [
        textField('Section Heading', h.galleriesHeading, (v) => { h.galleriesHeading = v; }),
        textField('Subtitle', h.galleriesSubtitle, (v) => { h.galleriesSubtitle = v; })
      ]),
      animationPresetField('Galleries Section Animation', 'galleries'),
      galWrap
    ]));

    const paceId = 'anim-pace-select';
    const paceSel = el('select', { id: paceId }, PACE_OPTIONS.map((opt) => (
      el('option', { value: opt.value, textContent: opt.label })
    )));
    paceSel.value = anim.pace;
    paceSel.addEventListener('change', () => {
      ensureAnimations().pace = paceSel.value;
      markDirtyAndSync(true);
      replayPreview('all');
    });

    const hoverId = 'anim-hover-select';
    const hoverSel = el('select', { id: hoverId }, HOVER_OPTIONS.map((opt) => (
      el('option', { value: opt.value, textContent: opt.label })
    )));
    hoverSel.value = anim.cardHover;
    hoverSel.addEventListener('change', () => {
      ensureAnimations().cardHover = hoverSel.value;
      markDirtyAndSync(true);
    });

    const replayPageBtn = el('button', { type: 'button', className: 'btn btn--sm', textContent: 'Replay Page' });
    replayPageBtn.addEventListener('click', () => replayPreview('all'));

    const resetAnimBtn = el('button', { type: 'button', className: 'btn btn--sm', textContent: 'Reset to Reference Defaults' });
    resetAnimBtn.addEventListener('click', () => {
      portfolio.animations = {
        pace: DEFAULT_ANIMATIONS.pace,
        cardHover: DEFAULT_ANIMATIONS.cardHover,
        reverseOnExit: DEFAULT_ANIMATIONS.reverseOnExit,
        sections: { ...DEFAULT_ANIMATIONS.sections }
      };
      renderAllPanels();
      markDirtyAndSync(true);
      replayPreview('all');
    });

    const reverseId = 'anim-reverse-toggle';
    const reverseCheck = el('input', {
      id: reverseId,
      type: 'checkbox',
      checked: anim.reverseOnExit !== false
    });
    reverseCheck.addEventListener('change', () => {
      ensureAnimations().reverseOnExit = reverseCheck.checked;
      markDirtyAndSync(true);
    });

    host.appendChild(el('div', { className: 'panel-card' }, [
      el('div', { className: 'panel-card__head' }, [
        el('h2', { className: 'panel-card__title', textContent: 'Motion & Hover Style' })
      ]),
      el('div', { className: 'field-grid field-grid--2' }, [
        el('div', { className: 'field' }, [
          el('label', { for: paceId, textContent: 'Motion Pace' }),
          paceSel
        ]),
        el('div', { className: 'field' }, [
          el('label', { for: hoverId, textContent: 'Card Hover Style' }),
          hoverSel
        ])
      ]),
      el('div', { className: 'field field--inline' }, [
        reverseCheck,
        el('label', { for: reverseId, textContent: 'Reverse animation & hide when scrolling out of view' })
      ]),
      animationPresetField('Footer (Contact Me) Animation', 'footer'),
      el('div', { className: 'anim-actions' }, [replayPageBtn, resetAnimBtn])
    ]));
  }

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

  function syncRangeCssVars(rangeEl, valueText = '') {
    if (!rangeEl) return;
    rangeEl.style.setProperty('--attr-min', rangeEl.min || '0');
    rangeEl.style.setProperty('--attr-max', rangeEl.max || '100');
    rangeEl.style.setProperty('--control-value', String(rangeEl.value));
    if (valueText) rangeEl.setAttribute('aria-valuetext', valueText);
  }

  function renderAudioPanel() {
    const host = panels.audio;
    host.replaceChildren();
    const a = portfolio.audio;

    const addColBtn = el('button', { type: 'button', className: 'btn btn--sm btn--primary', textContent: '+ Add Collection' });
    addColBtn.addEventListener('click', () => {
      a.collections.push({
        id: `collection-${Date.now().toString(36)}`,
        title: 'New Collection',
        credit: 'Music Producer · +84pastel (Cloudy)',
        description: '',
        cover: './assets/img/cover-unreleased.webp',
        coverMediaType: 'image',
        coverAlt: 'Collection cover art',
        tracks: []
      });
      renderAudioPanel();
      markDirtyAndSync(true);
    });

    host.appendChild(el('div', { className: 'panel-card' }, [
      el('div', { className: 'panel-card__head' }, [
        el('h2', { className: 'panel-card__title', textContent: 'Audio Page Settings' }),
        addColBtn
      ]),
      el('div', { className: 'field-grid field-grid--2' }, [
        textField('Page Heading', a.heading, (v) => { a.heading = v; }),
        textField('Intro Copy', a.intro, (v) => { a.intro = v; })
      ]),
      animationPresetField('Audio Page Header Animation', 'audioHeader'),
      animationPresetField('Audio Collections Grid Animation', 'audioIndex'),
      animationPresetField('Audio Track Gallery Animation', 'audioDetail'),
      animationPresetField('Footer (Contact Me) Animation', 'footer')
    ]));

    a.collections.forEach((col, cIdx) => {
      const previewColBtn = el('button', { type: 'button', className: 'btn btn--sm', textContent: 'Preview Collection' });
      const upCol = el('button', { type: 'button', className: 'btn btn--sm', textContent: 'Up', disabled: cIdx === 0 ? '' : null });
      const dnCol = el('button', { type: 'button', className: 'btn btn--sm', textContent: 'Down', disabled: cIdx === a.collections.length - 1 ? '' : null });
      const delCol = el('button', { type: 'button', className: 'btn btn--sm btn--danger', textContent: 'Delete' });
      const addTrackBtn = el('button', { type: 'button', className: 'btn btn--sm', textContent: '+ Add Track' });

      previewColBtn.addEventListener('click', () => {
        if (workbench?.dataset.layout === 'editor') setLayoutMode('split');
        navigatePreview('audio', `#${encodeURIComponent(col.id)}`);
      });
      upCol.addEventListener('click', () => {
        if (moveItem(a.collections, cIdx, -1)) {
          renderAudioPanel();
          markDirtyAndSync(true);
        }
      });
      dnCol.addEventListener('click', () => {
        if (moveItem(a.collections, cIdx, 1)) {
          renderAudioPanel();
          markDirtyAndSync(true);
        }
      });
      delCol.addEventListener('click', () => {
        a.collections.splice(cIdx, 1);
        renderAudioPanel();
        markDirtyAndSync(true);
      });
      addTrackBtn.addEventListener('click', () => {
        col.tracks.push({
          id: `track-${Date.now().toString(36)}`,
          title: 'Untitled Track',
          artist: '+84pastel',
          duration: '1:00',
          sampleStart: 0,
          volume: 100,
          artwork: col.cover,
          artworkMediaType: col.coverMediaType || 'image',
          artworkAlt: 'Track artwork',
          artworkAspect: 'square',
          audioSrc: ''
        });
        renderAudioPanel();
        markDirtyAndSync(true);
      });

      const tracksList = el('div', { className: 'nested-list' });
      (col.tracks || []).forEach((trk, tIdx) => {
        const upTrk = el('button', { type: 'button', className: 'btn btn--sm', textContent: 'Up', disabled: tIdx === 0 ? '' : null });
        const dnTrk = el('button', { type: 'button', className: 'btn btn--sm', textContent: 'Down', disabled: tIdx === col.tracks.length - 1 ? '' : null });
        const delTrk = el('button', { type: 'button', className: 'btn btn--sm btn--danger', textContent: 'Remove' });

        upTrk.addEventListener('click', () => {
          if (moveItem(col.tracks, tIdx, -1)) {
            renderAudioPanel();
            markDirtyAndSync(true);
          }
        });
        dnTrk.addEventListener('click', () => {
          if (moveItem(col.tracks, tIdx, 1)) {
            renderAudioPanel();
            markDirtyAndSync(true);
          }
        });
        delTrk.addEventListener('click', () => {
          col.tracks.splice(tIdx, 1);
          renderAudioPanel();
          markDirtyAndSync(true);
        });

        trk.artworkAspect = 'square';
        trk.volume = normalizeVolume(trk.volume);

        const audVolId = `avol-${cIdx}-${tIdx}`;
        const audVolSlider = el('input', {
          id: audVolId,
          type: 'range',
          className: 'volume-slider',
          min: '0',
          max: '100',
          step: '1',
          value: String(trk.volume),
          'data-audio-volume': `${cIdx}-${tIdx}`
        });
        const audVolVal = el('span', {
          className: 'studio-volume-val',
          textContent: trk.volume === 0 ? 'Muted' : `${trk.volume}%`
        });
        syncRangeCssVars(audVolSlider, trk.volume === 0 ? 'Muted' : `${trk.volume}%`);
        audVolSlider.addEventListener('input', () => {
          const pct = normalizeVolume(audVolSlider.value);
          trk.volume = pct;
          audVolVal.textContent = pct === 0 ? 'Muted' : `${pct}%`;
          syncRangeCssVars(audVolSlider, pct === 0 ? 'Muted' : `${pct}%`);
          markDirtyAndSync(false);
        });

        const startFormatted = formatTimeSec(parseSampleStart(trk.sampleStart));

        tracksList.appendChild(el('div', { className: 'nested-item' }, [
          el('div', { className: 'panel-card__head' }, [
            el('strong', { textContent: `${tIdx + 1}. ${trk.title || 'Track'}` }),
            el('div', { className: 'panel-card__actions' }, [upTrk, dnTrk, delTrk])
          ]),
          el('div', { className: 'field-grid field-grid--2' }, [
            textField('Track Title', trk.title, (v) => { trk.title = v; }),
            textField('Artist(s)', trk.artist, (v) => { trk.artist = v; })
          ]),
          el('div', { className: 'field-grid field-grid--2' }, [
            textField('Duration (max 1:00)', trk.duration, (v) => { trk.duration = v; }),
            textField('Sample Start (e.g. 0:00 · 1:00 max)', startFormatted, (v) => { trk.sampleStart = parseSampleStart(v); })
          ]),
          el('div', { className: 'field' }, [
            el('label', { for: audVolId, textContent: 'Default Track Volume' }),
            el('div', { className: 'studio-volume-row' }, [audVolSlider, audVolVal])
          ]),
          visualMediaField('Track Artwork (1:1 Square · Image or Video)', trk.artwork, trk.artworkMediaType, (v) => { trk.artwork = v; }, (t) => { trk.artworkMediaType = t; }),
          mediaField('Audio File (MP3 / M4A / WAV)', trk.audioSrc, 'audio/*', 'audio', (v) => { trk.audioSrc = v; })
        ]));
      });

      host.appendChild(el('div', { className: 'panel-card' }, [
        el('div', { className: 'panel-card__head' }, [
          el('h3', { className: 'panel-card__title', textContent: col.title }),
          el('div', { className: 'panel-card__actions' }, [previewColBtn, addTrackBtn, upCol, dnCol, delCol])
        ]),
        el('div', { className: 'field-grid field-grid--2' }, [
          textField('Collection Title', col.title, (v) => { col.title = v; }),
          textField('URL Slug (#hash)', col.id, (v) => { col.id = slugify(v); })
        ]),
        textField('Role / Credit Line', col.credit, (v) => { col.credit = v; }),
        visualMediaField('Collection Cover (3:4)', col.cover, col.coverMediaType, (v) => { col.cover = v; }, (t) => { col.coverMediaType = t; }),
        textField('Description', col.description, (v) => { col.description = v; }),
        tracksList
      ]));
    });
  }

  function renderVideoPanel() {
    const host = panels.video;
    host.replaceChildren();
    const v = portfolio.video;

    const addSecBtn = el('button', { type: 'button', className: 'btn btn--sm btn--primary', textContent: '+ Add Video Section' });
    addSecBtn.addEventListener('click', () => {
      v.sections.push({
        id: `sec-${Date.now().toString(36)}`,
        title: 'NEW VIDEO CATEGORY',
        items: []
      });
      renderVideoPanel();
      markDirtyAndSync(true);
    });

    host.appendChild(el('div', { className: 'panel-card' }, [
      el('div', { className: 'panel-card__head' }, [
        el('h2', { className: 'panel-card__title', textContent: 'Video Page Settings' }),
        addSecBtn
      ]),
      el('div', { className: 'field-grid field-grid--2' }, [
        textField('Page Heading', v.heading, (val) => { v.heading = val; }),
        textField('Intro Copy', v.intro, (val) => { v.intro = val; })
      ]),
      animationPresetField('Video Page Header Animation', 'videoHeader'),
      animationPresetField('Video Category & Tiles Animation', 'video'),
      animationPresetField('Footer (Contact Me) Animation', 'footer')
    ]));

    v.sections.forEach((sec, sIdx) => {
      const addVidBtn = el('button', { type: 'button', className: 'btn btn--sm', textContent: '+ Add Video' });
      const delSecBtn = el('button', { type: 'button', className: 'btn btn--sm btn--danger', textContent: 'Delete Section' });

      addVidBtn.addEventListener('click', () => {
        sec.items.push({
          id: `video-${Date.now().toString(36)}`,
          client: 'New Client Project',
          role: 'Recording Technician, Mixing Technician, Audio Arranger',
          duration: '1:00',
          videoType: 'file',
          videoSrc: '',
          youtubeUrl: '',
          sampleStart: 0,
          volume: 100,
          poster: './assets/img/hero-studio.webp',
          posterMediaType: 'image',
          posterAlt: 'Video poster still'
        });
        renderVideoPanel();
        markDirtyAndSync(true);
      });
      delSecBtn.addEventListener('click', () => {
        v.sections.splice(sIdx, 1);
        renderVideoPanel();
        markDirtyAndSync(true);
      });

      const itemsWrap = el('div', { className: 'nested-list' });
      (sec.items || []).forEach((item, iIdx) => {
        const up = el('button', { type: 'button', className: 'btn btn--sm', textContent: 'Up', disabled: iIdx === 0 ? '' : null });
        const dn = el('button', { type: 'button', className: 'btn btn--sm', textContent: 'Down', disabled: iIdx === sec.items.length - 1 ? '' : null });
        const del = el('button', { type: 'button', className: 'btn btn--sm btn--danger', textContent: 'Remove' });

        up.addEventListener('click', () => {
          if (moveItem(sec.items, iIdx, -1)) {
            renderVideoPanel();
            markDirtyAndSync(true);
          }
        });
        dn.addEventListener('click', () => {
          if (moveItem(sec.items, iIdx, 1)) {
            renderVideoPanel();
            markDirtyAndSync(true);
          }
        });
        del.addEventListener('click', () => {
          sec.items.splice(iIdx, 1);
          renderVideoPanel();
          markDirtyAndSync(true);
        });

        const detectedYt = extractYouTubeId(item.youtubeUrl || item.videoSrc);
        const videoType = item.videoType === 'youtube'
          ? 'youtube'
          : (item.videoType === 'file' ? 'file' : (detectedYt ? 'youtube' : 'file'));
        item.videoType = videoType;
        item.volume = normalizeVolume(item.volume);

        // Volume slider
        const volId = `vvol-${sIdx}-${iIdx}`;
        const volSlider = el('input', {
          id: volId,
          type: 'range',
          className: 'volume-slider',
          min: '0',
          max: '100',
          step: '1',
          value: String(item.volume),
          'data-video-volume': `${sIdx}-${iIdx}`
        });
        const volVal = el('span', {
          className: 'studio-volume-val',
          textContent: item.volume === 0 ? 'Muted' : `${item.volume}%`
        });
        syncRangeCssVars(volSlider, item.volume === 0 ? 'Muted' : `${item.volume}%`);
        volSlider.addEventListener('input', () => {
          const pct = normalizeVolume(volSlider.value);
          item.volume = pct;
          volVal.textContent = pct === 0 ? 'Muted' : `${pct}%`;
          syncRangeCssVars(volSlider, pct === 0 ? 'Muted' : `${pct}%`);
          markDirtyAndSync(false);
        });

        // Video Source toggle pills
        const fileSrcPill = el('button', {
          type: 'button',
          className: 'media-kind-pill',
          textContent: '1. Video File (MP4 / WebM)',
          'data-video-source': 'file',
          'aria-pressed': videoType === 'file' ? 'true' : 'false'
        });
        const ytSrcPill = el('button', {
          type: 'button',
          className: 'media-kind-pill',
          textContent: '2. YouTube Video',
          'data-video-source': 'youtube',
          'aria-pressed': videoType === 'youtube' ? 'true' : 'false'
        });
        fileSrcPill.addEventListener('click', () => {
          if (item.videoType === 'file') return;
          item.videoType = 'file';
          renderVideoPanel();
          markDirtyAndSync(true);
        });
        ytSrcPill.addEventListener('click', () => {
          if (item.videoType === 'youtube') return;
          item.videoType = 'youtube';
          if (!item.youtubeUrl && extractYouTubeId(item.videoSrc)) {
            item.youtubeUrl = item.videoSrc;
          }
          renderVideoPanel();
          markDirtyAndSync(true);
        });

        const posterSlot = el('div');
        function rebuildPosterSlot() {
          posterSlot.replaceChildren(
            visualMediaField(
              'Poster / Display Preview (16:9 · Image or Video)',
              item.poster,
              item.posterMediaType,
              (val) => { item.poster = val; },
              (t) => { item.posterMediaType = t; }
            )
          );
        }
        rebuildPosterSlot();

        const sourceArea = el('div', { className: 'video-source-area' });

        if (videoType === 'youtube') {
          const ytUrlId = `yt-url-${sIdx}-${iIdx}`;
          const ytInput = el('input', {
            id: ytUrlId,
            type: 'url',
            value: item.youtubeUrl || '',
            placeholder: 'https://www.youtube.com/watch?v=... or https://youtu.be/...',
            'data-yt-url-input': `${sIdx}-${iIdx}`
          });
          const ytFrameSlot = el('div', { className: 'yt-frame-slot' });

          function rebuildYtFramePicker() {
            ytFrameSlot.replaceChildren();
            const ytId = extractYouTubeId(item.youtubeUrl);
            if (!ytId) {
              ytFrameSlot.appendChild(el('p', {
                className: 'hint-text',
                textContent: 'Paste a YouTube watch, youtu.be, or Shorts link above to pick a thumbnail frame.'
              }));
              return;
            }

            const frames = [
              { label: 'HD Cover', url: `https://i.ytimg.com/vi/${ytId}/maxresdefault.jpg`, fallback: `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` },
              { label: 'Frame 1 (~25%)', url: `https://i.ytimg.com/vi/${ytId}/hq1.jpg` },
              { label: 'Frame 2 (~50%)', url: `https://i.ytimg.com/vi/${ytId}/hq2.jpg` },
              { label: 'Frame 3 (~75%)', url: `https://i.ytimg.com/vi/${ytId}/hq3.jpg` }
            ];

            const gridBtns = [];
            frames.forEach((fr, frIdx) => {
              const imgEl = el('img', {
                className: 'yt-frame-img',
                src: fr.url,
                alt: '',
                loading: 'lazy',
                decoding: 'async'
              });
              const isSelected = item.poster === fr.url || (fr.fallback && item.poster === fr.fallback);
              const btn = el('button', {
                type: 'button',
                className: 'yt-frame-btn',
                'data-yt-frame-idx': String(frIdx),
                'data-yt-thumb-url': isSelected && fr.fallback && item.poster === fr.fallback ? fr.fallback : fr.url,
                'aria-pressed': isSelected ? 'true' : 'false'
              }, [
                imgEl,
                el('span', { className: 'yt-frame-label', textContent: fr.label })
              ]);
              if (fr.fallback) {
                imgEl.addEventListener('load', () => {
                  if (imgEl.naturalWidth > 0 && imgEl.naturalWidth <= 120 && !imgEl.src.endsWith('/hqdefault.jpg')) {
                    imgEl.src = fr.fallback;
                    btn.dataset.ytThumbUrl = fr.fallback;
                    if (item.poster === fr.url) {
                      item.poster = fr.fallback;
                      rebuildPosterSlot();
                      markDirtyAndSync(false);
                    }
                  }
                });
              }
              btn.addEventListener('click', () => {
                const chosenUrl = btn.dataset.ytThumbUrl || fr.url;
                item.poster = chosenUrl;
                item.posterMediaType = 'image';
                gridBtns.forEach((b) => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
                rebuildPosterSlot();
                markDirtyAndSync(true);
              });
              gridBtns.push(btn);
            });

            ytFrameSlot.appendChild(el('div', { className: 'yt-frame-picker' }, [
              el('span', { className: 'yt-frame-picker__title', textContent: 'Choose Display Thumbnail Frame from YouTube' }),
              el('div', { className: 'yt-frame-grid' }, gridBtns),
              el('p', {
                className: 'hint-text',
                textContent: "Choose one of YouTube's 4 frames above, or upload any custom frame screenshot below."
              })
            ]));
          }

          ytInput.addEventListener('input', () => {
            item.youtubeUrl = ytInput.value;
            const ytId = extractYouTubeId(ytInput.value);
            if (ytId && (!item.poster || item.poster === './assets/img/hero-studio.webp' || item.poster.includes('i.ytimg.com/vi/'))) {
              item.poster = `https://i.ytimg.com/vi/${ytId}/maxresdefault.jpg`;
              item.posterMediaType = 'image';
              rebuildPosterSlot();
            }
            rebuildYtFramePicker();
            markDirtyAndSync(false);
          });

          rebuildYtFramePicker();
          sourceArea.appendChild(el('div', { className: 'field' }, [
            el('label', { for: ytUrlId, textContent: 'YouTube Video URL or ID' }),
            ytInput
          ]));
          sourceArea.appendChild(ytFrameSlot);
        } else {
          const grabberSlot = el('div');

          function rebuildFrameGrabber() {
            grabberSlot.replaceChildren();
            const resolvedVid = resolveAdminMediaUrl(item.videoSrc);
            if (!resolvedVid) return;

            const grabVideo = el('video', {
              className: 'frame-grabber__video',
              muted: '',
              playsinline: '',
              preload: 'metadata',
              crossorigin: 'anonymous',
              src: resolvedVid
            });
            grabVideo.muted = true;
            grabVideo.playsInline = true;

            const scrubId = `fscrub-${sIdx}-${iIdx}`;
            const scrubRange = el('input', {
              id: scrubId,
              type: 'range',
              className: 'volume-slider',
              min: '0',
              max: '60',
              step: '0.1',
              value: '0',
              'data-frame-scrubber': `${sIdx}-${iIdx}`
            });
            const scrubReadout = el('span', { className: 'studio-volume-val', textContent: '0:00.0' });
            syncRangeCssVars(scrubRange, '0:00.0');

            const formatTenths = (sec) => {
              const s = Math.max(0, Number(sec) || 0);
              const m = Math.floor(s / 60);
              const rem = (s % 60).toFixed(1).padStart(4, '0');
              return `${m}:${rem}`;
            };

            grabVideo.addEventListener('loadedmetadata', () => {
              const maxDur = Number.isFinite(grabVideo.duration) && grabVideo.duration > 0
                ? Math.min(60, Math.round(grabVideo.duration * 10) / 10)
                : 60;
              scrubRange.max = String(maxDur);
              syncRangeCssVars(scrubRange, formatTenths(scrubRange.value));
            });

            scrubRange.addEventListener('input', () => {
              const t = Number(scrubRange.value) || 0;
              scrubReadout.textContent = formatTenths(t);
              syncRangeCssVars(scrubRange, scrubReadout.textContent);
              if (grabVideo.readyState >= 1) {
                try { grabVideo.currentTime = t; } catch {}
              }
            });

            const captureBtn = el('button', {
              type: 'button',
              className: 'btn btn--sm',
              textContent: 'Capture This Frame as Thumbnail',
              'data-capture-frame': `${sIdx}-${iIdx}`
            });

            captureBtn.addEventListener('click', () => {
              if (!grabVideo.videoWidth || !grabVideo.videoHeight) {
                showStatus('error', 'Wait a moment for the video frame to load before capturing.');
                return;
              }
              const targetW = Math.min(960, grabVideo.videoWidth);
              const targetH = Math.max(1, Math.round(grabVideo.videoHeight * (targetW / grabVideo.videoWidth)));
              const canvas = document.createElement('canvas');
              canvas.width = targetW;
              canvas.height = targetH;
              const ctx = canvas.getContext('2d');
              if (!ctx) return;
              ctx.drawImage(grabVideo, 0, 0, targetW, targetH);

              const finishCapture = (blob, ext) => {
                if (!blob) {
                  showStatus('error', 'Could not capture frame from this video.');
                  return;
                }
                const fileName = `${slugify(item.client || 'video')}-frame.${ext}`;
                const file = new File([blob], fileName, { type: blob.type || `image/${ext}` });
                uploadAssetFile(file, (newUrl) => {
                  item.poster = newUrl;
                  item.posterMediaType = 'image';
                  rebuildPosterSlot();
                  markDirtyAndSync(true);
                });
              };

              canvas.toBlob((webpBlob) => {
                if (webpBlob) {
                  finishCapture(webpBlob, 'webp');
                } else {
                  canvas.toBlob((jpgBlob) => finishCapture(jpgBlob, 'jpg'), 'image/jpeg', 0.88);
                }
              }, 'image/webp', 0.86);
            });

            const detailsEl = el('details', { className: 'frame-grabber' }, [
              el('summary', { textContent: 'Pick Frame from Video' }),
              el('div', { className: 'frame-grabber__body' }, [
                grabVideo,
                el('div', { className: 'studio-volume-row' }, [
                  el('label', { for: scrubId, textContent: 'Frame Time' }),
                  scrubRange,
                  scrubReadout
                ]),
                captureBtn
              ])
            ]);
            detailsEl.addEventListener('toggle', () => {
              if (detailsEl.open && grabVideo.preload !== 'auto') {
                grabVideo.preload = 'auto';
                grabVideo.load();
              }
            });
            grabberSlot.appendChild(detailsEl);
          }

          rebuildFrameGrabber();
          sourceArea.appendChild(
            mediaField('Video File (MP4 / WebM)', item.videoSrc, 'video/mp4,video/webm', 'video', (val) => {
              item.videoSrc = val;
              rebuildFrameGrabber();
            })
          );
          sourceArea.appendChild(grabberSlot);
        }

        const vidStartFormatted = formatTimeSec(parseSampleStart(item.sampleStart));

        itemsWrap.appendChild(el('div', { className: 'nested-item', 'data-video-item-idx': `${sIdx}-${iIdx}` }, [
          el('div', { className: 'panel-card__head' }, [
            el('strong', { textContent: `${iIdx + 1}. ${item.client}` }),
            el('div', { className: 'panel-card__actions' }, [up, dn, del])
          ]),
          el('div', { className: 'field-grid field-grid--2' }, [
            textField('Client / Project Name', item.client, (val) => { item.client = val; }),
            textField('Duration (max 1:00)', item.duration, (val) => { item.duration = val; })
          ]),
          el('div', { className: 'field-grid field-grid--2' }, [
            textField('Role / Position', item.role, (val) => { item.role = val; }),
            textField('Sample Start (e.g. 0:00 · 1:00 max)', vidStartFormatted, (val) => { item.sampleStart = parseSampleStart(val); })
          ]),
          el('div', { className: 'field' }, [
            el('label', { for: volId, textContent: 'Default Video Volume' }),
            el('div', { className: 'studio-volume-row' }, [volSlider, volVal])
          ]),
          el('div', { className: 'field' }, [
            el('label', { textContent: 'Video Source' }),
            el('div', { className: 'media-kind-pills video-source-pills' }, [fileSrcPill, ytSrcPill])
          ]),
          sourceArea,
          posterSlot
        ]));
      });

      host.appendChild(el('div', { className: 'panel-card' }, [
        el('div', { className: 'panel-card__head' }, [
          el('h3', { className: 'panel-card__title', textContent: `Section: ${sec.title}` }),
          el('div', { className: 'panel-card__actions' }, [addVidBtn, delSecBtn])
        ]),
        textField('Section Title', sec.title, (val) => { sec.title = val; }),
        itemsWrap
      ]));
    });
  }

  function buildIconOption(value, labelText, iconId) {
    const opt = document.createElement('option');
    opt.value = value;
    if (iconId && window.PASTEL_ICONS?.createBuiltinSvg) {
      opt.appendChild(window.PASTEL_ICONS.createBuiltinSvg(iconId, 16));
    }
    const labelSpan = document.createElement('span');
    labelSpan.className = 'icon-option-label';
    labelSpan.textContent = labelText;
    opt.appendChild(labelSpan);
    return opt;
  }

  function contactIconPickerField({
    label,
    targetKey,
    iconValue,
    customUrl,
    customTint,
    allowAuto = true,
    defaultIcon = 'auto',
    getUrl,
    getLabel,
    onChange
  }) {
    const selectId = `icon-sel-${Math.random().toString(36).slice(2, 9)}`;
    const urlId = `icon-url-${Math.random().toString(36).slice(2, 9)}`;
    const fileId = `icon-up-${Math.random().toString(36).slice(2, 9)}`;
    const tintId = `icon-tint-${Math.random().toString(36).slice(2, 9)}`;

    const validSet = window.PASTEL_ICONS?.VALID_ICON_IDS || new Set();
    const initialRaw = String(iconValue || '').trim();
    let initialIcon = initialRaw;
    if (initialRaw === 'custom') {
      initialIcon = 'custom';
    } else if (allowAuto && (!initialRaw || initialRaw === 'auto')) {
      initialIcon = 'auto';
    } else if (!validSet.has(initialRaw)) {
      initialIcon = defaultIcon;
    }

    const state = {
      icon: initialIcon,
      customIconUrl: String(customUrl || ''),
      customIconTint: Boolean(customTint)
    };

    const previewBox = el('span', { className: 'icon-picker__preview', 'aria-hidden': 'true' });

    const selectEl = el('select', {
      id: selectId,
      name: `icon-${targetKey}`,
      className: 'icon-select',
      'data-icon-select': targetKey
    });
    const triggerBtn = document.createElement('button');
    triggerBtn.type = 'button';
    triggerBtn.appendChild(document.createElement('selectedcontent'));
    selectEl.appendChild(triggerBtn);

    if (allowAuto) {
      selectEl.appendChild(buildIconOption('auto', 'Auto-detect from URL', 'globe'));
    }
    (window.PASTEL_ICONS?.ICON_LIST || []).forEach((ic) => {
      selectEl.appendChild(buildIconOption(ic.id, ic.label, ic.id));
    });
    selectEl.appendChild(buildIconOption('custom', 'Custom Icon (Upload / URL)', 'link'));
    selectEl.value = state.icon;

    const resetBtn = el('button', {
      type: 'button',
      className: 'btn btn--sm',
      textContent: 'Reset',
      'data-icon-reset': targetKey
    });

    const urlInput = el('input', {
      id: urlId,
      type: 'text',
      value: state.customIconUrl,
      placeholder: './assets/uploads/... or https://...',
      'data-icon-url': targetKey
    });
    const fileInput = el('input', {
      id: fileId,
      className: 'upload-input',
      type: 'file',
      accept: 'image/svg+xml,image/png,image/webp,image/x-icon,image/*',
      'data-icon-upload': targetKey
    });
    const tintCheck = el('input', {
      id: tintId,
      type: 'checkbox',
      checked: state.customIconTint ? true : undefined,
      'data-icon-tint': targetKey
    });

    const customPanel = el('div', { className: 'icon-custom-panel' }, [
      el('label', { for: urlId, textContent: 'Custom Icon SVG / Image URL' }),
      el('div', { className: 'icon-custom-row' }, [
        urlInput,
        el('label', { className: 'btn btn--sm', for: fileId, textContent: 'Upload Icon' }),
        fileInput
      ]),
      el('label', { className: 'icon-tint-check', for: tintId }, [
        tintCheck,
        el('span', { textContent: 'Tint custom icon to theme accent' })
      ])
    ]);
    customPanel.hidden = state.icon !== 'custom';

    function isAtDefault() {
      return state.icon === defaultIcon && !state.customIconUrl.trim() && !state.customIconTint;
    }

    function refreshPreview() {
      previewBox.replaceChildren();
      if (window.PASTEL_ICONS?.renderContactIcon) {
        previewBox.appendChild(window.PASTEL_ICONS.renderContactIcon({
          icon: state.icon,
          customIconUrl: state.customIconUrl,
          customIconTint: state.customIconTint,
          url: getUrl ? getUrl() : '',
          label: getLabel ? getLabel() : ''
        }, {
          fallbackId: defaultIcon === 'auto' ? 'link' : defaultIcon,
          size: 18,
          resolveUrl: resolveAdminMediaUrl
        }));
      }
      resetBtn.disabled = isAtDefault();
    }

    selectEl.addEventListener('change', () => {
      state.icon = selectEl.value;
      customPanel.hidden = state.icon !== 'custom';
      refreshPreview();
      onChange({ ...state }, true);
    });

    urlInput.addEventListener('input', () => {
      state.customIconUrl = urlInput.value;
      refreshPreview();
      onChange({ ...state }, false);
    });

    fileInput.addEventListener('change', () => {
      const f = fileInput.files?.[0];
      if (!f) return;
      uploadAssetFile(f, (newUrl) => {
        state.icon = 'custom';
        state.customIconUrl = newUrl;
        selectEl.value = 'custom';
        urlInput.value = newUrl;
        customPanel.hidden = false;
        refreshPreview();
        onChange({ ...state }, true);
      });
      fileInput.value = '';
    });

    tintCheck.addEventListener('change', () => {
      state.customIconTint = tintCheck.checked;
      refreshPreview();
      onChange({ ...state }, true);
    });

    resetBtn.addEventListener('click', () => {
      state.icon = defaultIcon;
      state.customIconUrl = '';
      state.customIconTint = false;
      selectEl.value = defaultIcon;
      urlInput.value = '';
      tintCheck.checked = false;
      customPanel.hidden = true;
      refreshPreview();
      onChange({ ...state }, true);
    });

    refreshPreview();

    const node = el('div', { className: 'field icon-picker', 'data-icon-picker': targetKey }, [
      el('label', { for: selectId, textContent: label }),
      el('div', { className: 'icon-picker__row' }, [
        previewBox,
        selectEl,
        resetBtn
      ]),
      customPanel
    ]);

    return { node, refreshPreview };
  }

  function applyContactIconState(targetObj, iconKey, urlKey, tintKey, next) {
    targetObj[iconKey] = next.icon;
    if (next.customIconUrl && next.customIconUrl.trim()) {
      targetObj[urlKey] = next.customIconUrl.trim();
    } else {
      delete targetObj[urlKey];
    }
    if (next.customIconTint) {
      targetObj[tintKey] = true;
    } else {
      delete targetObj[tintKey];
    }
  }

  function renderContactPanel() {
    const host = panels.contact;
    host.replaceChildren();
    const c = portfolio.contact;
    if (!Array.isArray(c.links)) c.links = [];

    const addLinkBtn = el('button', { type: 'button', className: 'btn btn--sm', textContent: '+ Add Direct Link' });
    addLinkBtn.addEventListener('click', () => {
      c.links.push({ label: 'New Link', url: 'https://', icon: 'auto' });
      renderContactPanel();
      markDirtyAndSync(true);
    });

    const linksWrap = el('div', { className: 'nested-list' });
    c.links.forEach((lnk, idx) => {
      const up = el('button', { type: 'button', className: 'btn btn--sm', textContent: 'Up', disabled: idx === 0 ? '' : null });
      const dn = el('button', { type: 'button', className: 'btn btn--sm', textContent: 'Down', disabled: idx === c.links.length - 1 ? '' : null });
      const del = el('button', { type: 'button', className: 'btn btn--sm btn--danger', textContent: 'Remove' });

      up.addEventListener('click', () => {
        if (moveItem(c.links, idx, -1)) {
          renderContactPanel();
          markDirtyAndSync(true);
        }
      });
      dn.addEventListener('click', () => {
        if (moveItem(c.links, idx, 1)) {
          renderContactPanel();
          markDirtyAndSync(true);
        }
      });
      del.addEventListener('click', () => {
        c.links.splice(idx, 1);
        renderContactPanel();
        markDirtyAndSync(true);
      });

      const headIconWrap = el('span', { className: 'contact-link-head-icon', 'aria-hidden': 'true' });
      const headTitle = el('strong', { textContent: lnk.label || 'Direct Link' });

      const refreshHeadIcon = () => {
        headIconWrap.replaceChildren();
        if (window.PASTEL_ICONS?.renderContactIcon) {
          headIconWrap.appendChild(window.PASTEL_ICONS.renderContactIcon(lnk, {
            fallbackId: 'link',
            size: 16,
            resolveUrl: resolveAdminMediaUrl
          }));
        }
      };

      const iconPicker = contactIconPickerField({
        label: 'Website / Platform Icon',
        targetKey: `link-${idx}`,
        iconValue: lnk.icon,
        customUrl: lnk.customIconUrl,
        customTint: lnk.customIconTint,
        allowAuto: true,
        defaultIcon: 'auto',
        getUrl: () => lnk.url,
        getLabel: () => lnk.label,
        onChange: (next, immediate) => {
          applyContactIconState(lnk, 'icon', 'customIconUrl', 'customIconTint', next);
          refreshHeadIcon();
          markDirtyAndSync(immediate);
        }
      });

      const refreshAll = () => {
        refreshHeadIcon();
        iconPicker.refreshPreview();
      };
      refreshHeadIcon();

      linksWrap.appendChild(el('div', { className: 'nested-item', 'data-contact-link-idx': String(idx) }, [
        el('div', { className: 'panel-card__head' }, [
          el('span', { className: 'contact-link-head-title' }, [headIconWrap, headTitle]),
          el('div', { className: 'panel-card__actions' }, [up, dn, del])
        ]),
        el('div', { className: 'field-grid field-grid--2' }, [
          textField('Label', lnk.label, (v) => {
            lnk.label = v;
            headTitle.textContent = v || 'Direct Link';
            refreshAll();
          }),
          textField('URL', lnk.url, (v) => {
            lnk.url = v;
            refreshAll();
          }, { type: 'url' })
        ]),
        iconPicker.node
      ]));
    });

    const emailIconField = contactIconPickerField({
      label: 'Email Icon',
      targetKey: 'email',
      iconValue: c.emailIcon || 'mail',
      customUrl: c.emailCustomIconUrl,
      customTint: c.emailCustomIconTint,
      allowAuto: false,
      defaultIcon: 'mail',
      getUrl: () => `mailto:${c.email || ''}`,
      getLabel: () => c.email || 'Email',
      onChange: (next, immediate) => {
        applyContactIconState(c, 'emailIcon', 'emailCustomIconUrl', 'emailCustomIconTint', next);
        markDirtyAndSync(immediate);
      }
    });

    const phoneIconField = contactIconPickerField({
      label: 'Phone Icon',
      targetKey: 'phone',
      iconValue: c.phoneIcon || 'phone',
      customUrl: c.phoneCustomIconUrl,
      customTint: c.phoneCustomIconTint,
      allowAuto: false,
      defaultIcon: 'phone',
      getUrl: () => `tel:${c.phone || ''}`,
      getLabel: () => c.phone || 'Phone',
      onChange: (next, immediate) => {
        applyContactIconState(c, 'phoneIcon', 'phoneCustomIconUrl', 'phoneCustomIconTint', next);
        markDirtyAndSync(immediate);
      }
    });

    host.appendChild(el('div', { className: 'panel-card' }, [
      el('div', { className: 'panel-card__head' }, [
        el('h2', { className: 'panel-card__title', textContent: 'Contact Page & Footer Details' }),
        addLinkBtn
      ]),
      el('div', { className: 'field-grid field-grid--2' }, [
        textField('Page Heading', c.heading, (v) => { c.heading = v; }),
        textField('Display Name', c.displayName, (v) => { c.displayName = v; })
      ]),
      el('div', { className: 'field-grid field-grid--2' }, [
        textField('Italic Welcome Line', c.welcomeItalic, (v) => { c.welcomeItalic = v; }),
        textField('Prompt Line', c.promptText, (v) => { c.promptText = v; })
      ]),
      el('div', { className: 'field-grid field-grid--2' }, [
        textField('Email', c.email, (v) => { c.email = v; }, { type: 'email' }),
        textField('Phone', c.phone, (v) => { c.phone = v; })
      ]),
      el('div', { className: 'field-grid field-grid--2' }, [
        emailIconField.node,
        phoneIconField.node
      ]),
      visualMediaField('Contact Backdrop (Image or Video)', c.backdropImage, c.backdropMediaType, (v) => { c.backdropImage = v; }, (t) => { c.backdropMediaType = t; }),
      animationPresetField('Contact Card Animation', 'contact'),
      animationPresetField('Footer (Contact Me) Animation', 'footer'),
      linksWrap
    ]));
  }

  const THEME_SLOT_META = [
    { key: 'canvas', label: 'Page Background', cssVar: '--bg-canvas' },
    { key: 'surface', label: 'Surface / Bands', cssVar: '--bg-surface' },
    { key: 'sand', label: 'Soft Tint Surface', cssVar: '--bg-sand' },
    { key: 'elevated', label: 'Cards & Dialogs', cssVar: '--bg-elevated' },
    { key: 'header', label: 'Header Background', cssVar: '--header-bg' },
    { key: 'headerInk', label: 'Header Text', cssVar: '--header-ink' },
    { key: 'ink', label: 'Main Text', cssVar: '--ink-primary' },
    { key: 'inkSecondary', label: 'Body Text', cssVar: '--ink-secondary' },
    { key: 'inkMuted', label: 'Muted Text', cssVar: '--ink-muted' },
    { key: 'accent', label: 'Accent', cssVar: '--accent-gold' },
    { key: 'accentDeep', label: 'Deep Accent / Links', cssVar: '--accent-gold-dark' },
    { key: 'accentContrast', label: 'Text on Accent', cssVar: '--accent-contrast' }
  ];
  const DARK_NATIVE_PRESETS = new Set(['obsidian-gold', 'velvet-forest-gold', 'midnight-navy-gold']);
  const HEX6_RE = /^#[0-9a-f]{6}$/i;
  let themeDefaults = null;
  let themeDefaultsLoading = false;

  function parseThemeDefaults(css) {
    const cut = css.indexOf('@supports not (color: light-dark');
    const src = cut > 0 ? css.slice(0, cut) : css;
    const blocks = {};
    const blockRe = /:root(?:\[data-theme="([a-z0-9-]+)"\])?\s*\{([^}]*)\}/g;
    let m;
    while ((m = blockRe.exec(src))) {
      const id = m[1] || '__root';
      if (blocks[id]) continue;
      const vars = {};
      const varRe = /(--[a-z0-9-]+)\s*:\s*light-dark\(\s*(#[0-9a-f]{6})\s*,\s*(#[0-9a-f]{6})\s*\)/gi;
      let v;
      while ((v = varRe.exec(m[2]))) {
        vars[v[1]] = { light: v[2].toLowerCase(), dark: v[3].toLowerCase() };
      }
      blocks[id] = vars;
    }
    const out = {};
    for (const p of THEME_PRESETS) {
      const merged = { ...(blocks.__root || {}), ...(p.id === 'ivory-gold' ? {} : (blocks[p.id] || {})) };
      out[p.id] = {};
      for (const s of THEME_SLOT_META) {
        out[p.id][s.key] = merged[s.cssVar] || { light: '#ffffff', dark: '#000000' };
      }
    }
    return out;
  }

  async function loadThemeDefaults() {
    if (themeDefaults || themeDefaultsLoading) return;
    themeDefaultsLoading = true;
    try {
      const resp = await fetch('../assets/css/style.css', { cache: 'no-cache' });
      if (resp.ok) themeDefaults = parseThemeDefaults(await resp.text());
    } catch {
      // Editor shows a retry hint below if defaults cannot load
    } finally {
      themeDefaultsLoading = false;
      renderThemePanel();
    }
  }

  function getSlotColors(presetId, slotKey) {
    const custom = ensureTheme().custom?.[presetId]?.[slotKey];
    const def = themeDefaults?.[presetId]?.[slotKey];
    return {
      light: custom?.light || def?.light || '#ffffff',
      dark: custom?.dark || def?.dark || '#000000'
    };
  }

  function isPresetCustomized(presetId) {
    const c = ensureTheme().custom?.[presetId];
    return Boolean(c && Object.keys(c).length);
  }

  function setSlotColor(presetId, slotKey, mode, hex) {
    const theme = ensureTheme();
    const def = themeDefaults?.[presetId]?.[slotKey];
    const next = { ...getSlotColors(presetId, slotKey), [mode]: hex.toLowerCase() };
    if (!theme.custom[presetId]) theme.custom[presetId] = {};
    if (def && next.light === def.light && next.dark === def.dark) {
      delete theme.custom[presetId][slotKey];
    } else {
      theme.custom[presetId][slotKey] = next;
    }
    if (!Object.keys(theme.custom[presetId]).length) delete theme.custom[presetId];
  }

  function relLuminance(hex) {
    const n = parseInt(hex.slice(1), 16);
    const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
  }

  function contrastRatio(a, b) {
    const la = relLuminance(a);
    const lb = relLuminance(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  }

  function renderThemePanel() {
    const host = panels.theme;
    if (!host) return;
    host.replaceChildren();
    const theme = ensureTheme();
    const removed = new Set(theme.removed);
    const visiblePresets = THEME_PRESETS.filter((p) => !removed.has(p.id));
    const activePreset = visiblePresets.find((p) => p.id === theme.preset) || THEME_PRESETS[0];

    if (!themeDefaults) loadThemeDefaults();

    const resetBtn = el('button', {
      type: 'button',
      className: 'btn btn--sm',
      textContent: 'Use Original (Warm Ivory & Gold)'
    });
    resetBtn.addEventListener('click', () => {
      ensureTheme().preset = 'ivory-gold';
      renderThemePanel();
      markDirtyAndSync(true);
    });

    const headActions = [resetBtn];
    if (removed.size) {
      const restoreBtn = el('button', {
        id: 'restore-presets-btn',
        type: 'button',
        className: 'btn btn--sm',
        textContent: `Restore Removed Presets (${removed.size})`
      });
      restoreBtn.addEventListener('click', () => {
        ensureTheme().removed = [];
        renderThemePanel();
        markDirtyAndSync(true);
      });
      headActions.push(restoreBtn);
    }

    const cards = visiblePresets.map((preset) => {
      const isActive = preset.id === activePreset.id;
      const customized = isPresetCustomized(preset.id);
      const nativeMode = DARK_NATIVE_PRESETS.has(preset.id) ? 'dark' : 'light';
      const chips = customized && themeDefaults
        ? ['canvas', 'header', 'accent', 'ink'].map((k) => ({ label: k, hex: getSlotColors(preset.id, k)[nativeMode] }))
        : preset.swatches;
      const card = el('button', {
        type: 'button',
        className: 'theme-preset-card',
        'data-theme-id': preset.id,
        'aria-pressed': isActive ? 'true' : 'false'
      }, [
        el('div', { className: 'theme-preset-head' }, [
          el('span', { className: 'theme-preset-name', textContent: preset.name }),
          el('span', { className: 'theme-preset-badge', textContent: isActive ? 'Active' : (customized ? 'Customized' : preset.badge) })
        ]),
        el('div', { className: 'theme-swatches', 'aria-hidden': 'true' }, chips.map((sw) => {
          const chip = el('span', { className: 'theme-swatch', title: `${sw.label}: ${sw.hex}` });
          chip.style.backgroundColor = sw.hex;
          return chip;
        })),
        el('p', { className: 'theme-preset-desc', textContent: preset.desc })
      ]);

      card.addEventListener('click', () => {
        if (ensureTheme().preset === preset.id) return;
        ensureTheme().preset = preset.id;
        renderThemePanel();
        markDirtyAndSync(true);
      });

      const item = el('div', { className: 'theme-preset-item' }, [card]);
      if (preset.id !== 'ivory-gold') {
        const removeBtn = el('button', {
          type: 'button',
          className: 'btn btn--sm btn--danger theme-preset-remove',
          'data-remove-theme': preset.id,
          'aria-label': `Remove ${preset.name} preset`,
          textContent: 'Remove'
        });
        removeBtn.addEventListener('click', () => {
          const t = ensureTheme();
          if (!t.removed.includes(preset.id)) t.removed.push(preset.id);
          if (t.preset === preset.id) t.preset = 'ivory-gold';
          renderThemePanel();
          markDirtyAndSync(true);
        });
        item.appendChild(removeBtn);
      }
      return item;
    });

    host.appendChild(el('div', { className: 'panel-card' }, [
      el('div', { className: 'panel-card__head' }, [
        el('h2', { className: 'panel-card__title', textContent: 'Yellow & Gold Color Presets' }),
        el('div', { className: 'theme-head-actions' }, headActions)
      ]),
      el('p', {
        className: 'hint-text',
        textContent: 'Pick a preset, remove the ones you never use (you can restore them anytime), then fine-tune its colors below. Warm Ivory & Gold is the original fallback and cannot be removed.'
      }),
      el('div', { className: 'theme-preset-grid', role: 'group', 'aria-label': 'Color theme presets' }, cards)
    ]));

    host.appendChild(renderThemeCustomizer(activePreset));
  }

  function renderThemeCustomizer(preset) {
    const card = el('div', { className: 'panel-card', id: 'theme-customizer', 'data-customizing': preset.id });
    const resetPresetBtn = el('button', {
      id: 'reset-preset-colors-btn',
      type: 'button',
      className: 'btn btn--sm',
      textContent: 'Reset This Preset to Default'
    });
    resetPresetBtn.disabled = !isPresetCustomized(preset.id);
    resetPresetBtn.addEventListener('click', () => {
      delete ensureTheme().custom[preset.id];
      renderThemePanel();
      markDirtyAndSync(true);
    });

    card.appendChild(el('div', { className: 'panel-card__head' }, [
      el('h2', { className: 'panel-card__title', textContent: `Customize: ${preset.name}` }),
      resetPresetBtn
    ]));
    card.appendChild(el('p', {
      className: 'hint-text',
      textContent: 'Each palette color has a Light and a Dark version. Use the Light / Dark buttons above the preview to see either version while you edit. Changes apply only to this preset.'
    }));

    if (!themeDefaults) {
      card.appendChild(el('p', { className: 'hint-text', textContent: themeDefaultsLoading ? 'Loading preset colors…' : 'Could not load preset colors. Press Refresh in the preview toolbar, then reopen Colors.' }));
      return card;
    }

    const contrastEl = el('p', { className: 'theme-contrast', 'aria-live': 'polite' });
    const updateContrast = () => {
      const ink = getSlotColors(preset.id, 'ink');
      const bg = getSlotColors(preset.id, 'canvas');
      const parts = ['light', 'dark'].map((mode) => {
        const r = contrastRatio(ink[mode], bg[mode]);
        const verdict = r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : 'Low';
        return `${mode === 'light' ? 'Light' : 'Dark'} ${r.toFixed(1)}:1 (${verdict})`;
      });
      contrastEl.textContent = `Main Text on Page Background: ${parts.join(' · ')}`;
      contrastEl.classList.toggle('theme-contrast--low', parts.some((p) => p.includes('Low')));
    };

    const grid = el('div', { className: 'theme-color-grid', role: 'group', 'aria-label': `${preset.name} palette colors` }, [
      el('span', { className: 'theme-color-grid__head', textContent: 'Color' }),
      el('span', { className: 'theme-color-grid__head', textContent: 'Light' }),
      el('span', { className: 'theme-color-grid__head', textContent: 'Dark' })
    ]);

    THEME_SLOT_META.forEach((slot) => {
      const labelId = `slot-label-${slot.key}`;
      grid.appendChild(el('span', { className: 'theme-color-label', id: labelId, textContent: slot.label }));
      ['light', 'dark'].forEach((mode) => {
        const current = getSlotColors(preset.id, slot.key)[mode];
        const picker = el('input', {
          type: 'color',
          value: current,
          'data-slot': slot.key,
          'data-mode': mode,
          'aria-label': `${slot.label} (${mode})`
        });
        const hexInput = el('input', {
          type: 'text',
          className: 'theme-hex-input',
          value: current,
          maxlength: '7',
          spellcheck: 'false',
          'data-slot-hex': slot.key,
          'data-mode': mode,
          'aria-label': `${slot.label} (${mode}) hex value`
        });
        const commit = (hex) => {
          setSlotColor(preset.id, slot.key, mode, hex);
          resetPresetBtn.disabled = !isPresetCustomized(preset.id);
          updateContrast();
          markDirtyAndSync();
        };
        picker.addEventListener('input', () => {
          hexInput.value = picker.value;
          commit(picker.value);
        });
        hexInput.addEventListener('input', () => {
          let v = hexInput.value.trim();
          if (v && !v.startsWith('#')) v = `#${v}`;
          if (HEX6_RE.test(v)) {
            picker.value = v.toLowerCase();
            commit(v);
          }
        });
        hexInput.addEventListener('blur', () => {
          hexInput.value = getSlotColors(preset.id, slot.key)[mode];
        });
        grid.appendChild(el('div', { className: 'theme-color-cell' }, [picker, hexInput]));
      });
    });

    card.appendChild(grid);
    updateContrast();
    card.appendChild(contrastEl);
    return card;
  }

  function renderAllPanels() {
    renderHomePanel();
    renderAudioPanel();
    renderVideoPanel();
    renderContactPanel();
    renderThemePanel();
  }

  /* ------------------------------------------------------------------------
     Tab Switching, Preview Bridge & Event Listeners
     ------------------------------------------------------------------------ */
  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectTab(btn.dataset.tab, true);
    });
  });

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      setLayoutMode(btn.dataset.layout);
      if (btn.dataset.layout !== 'editor') {
        pushPreview();
      }
    });
  });

  previewPageBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.previewPage;
      selectTab(target, false);
      navigatePreview(target, '');
    });
  });

  const SCHEME_STORAGE_KEY = 'color-scheme';

  if (adminSchemeToggle) {
    adminSchemeToggle.addEventListener('click', () => {
      const target = getEffectiveAdminScheme() === 'dark' ? 'light' : 'dark';
      const osDefault = window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      try {
        if (target === osDefault) {
          localStorage.removeItem(SCHEME_STORAGE_KEY);
        } else {
          localStorage.setItem(SCHEME_STORAGE_KEY, target);
        }
      } catch {
        // Ignore storage restrictions
      }
      applyAdminSchemeMeta(target === osDefault ? 'light dark' : target);
    });
  }

  window.addEventListener('storage', (event) => {
    if (event.key !== SCHEME_STORAGE_KEY) return;
    const val = event.newValue;
    applyAdminSchemeMeta(val === 'light' || val === 'dark' ? val : 'light dark');
  });

  previewSchemeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      setPreviewScheme(btn.dataset.previewScheme, true);
    });
  });

  viewportBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      setViewport(btn.dataset.viewport);
    });
  });

  if (previewReplayBtn) {
    previewReplayBtn.addEventListener('click', () => {
      replayPreview('all');
    });
  }

  if (previewRefreshBtn) {
    previewRefreshBtn.addEventListener('click', () => {
      navigatePreview(activePreviewPage, previewHash, true);
    });
  }

  window.addEventListener('message', (event) => {
    if (event.origin !== window.location.origin) return;
    if (!previewFrame || event.source !== previewFrame.contentWindow) return;
    const msg = event.data;
    if (!msg || typeof msg !== 'object') return;

    if (msg.type === '84pastel-preview-ready') {
      if (msg.page && PAGE_URLS[msg.page]) {
        activePreviewPage = msg.page;
        previewHash = msg.hash || '';
        updatePreviewButtons(msg.page);
      }
      pushPreview();
      if (pendingReplaySection) {
        const secToReplay = pendingReplaySection;
        pendingReplaySection = '';
        setTimeout(() => {
          previewFrame?.contentWindow?.postMessage({
            type: '84pastel-preview-replay',
            section: secToReplay
          }, window.location.origin);
        }, 80);
      }
    } else if (msg.type === '84pastel-preview-nav') {
      if (msg.page && PAGE_URLS[msg.page]) {
        activePreviewPage = msg.page;
        previewHash = msg.hash || '';
        updatePreviewButtons(msg.page);
        selectTab(msg.page, false);
      }
    } else if (msg.type === '84pastel-preview-scheme') {
      setPreviewScheme(msg.scheme, false);
    }
  });

  authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearStatus();
    unlockBtn.disabled = true;
    unlockBtn.textContent = 'Verifying...';
    try {
      await verifyTokenAndUnlock(tokenInput.value, rememberCheck.checked);
    } catch (err) {
      showStatus('error', err.message || 'Authentication failed.');
    } finally {
      unlockBtn.disabled = false;
      unlockBtn.textContent = 'Verify & Unlock Studio';
    }
  });

  signoutBtn.addEventListener('click', lockStudio);

  reloadBtn.addEventListener('click', async () => {
    try {
      clearStatus();
      const res = await ghApi(`/repos/${OWNER}/${REPO}/contents/${DATA_PATH}?ref=main`);
      fileSha = res.sha;
      portfolio = JSON.parse(base64ToUtf8(res.content));
      pendingReplaySection = '';
      ensureTheme();
      ensureAnimations();
      currentRevEl.textContent = portfolio.revision || '—';
      setDirty(false);
      renderAllPanels();
      pushPreview();
      showStatus('ok', 'Reloaded latest live content from GitHub.');
    } catch (err) {
      showStatus('error', `Could not reload: ${err.message}`);
    }
  });

  exportBtn.addEventListener('click', () => {
    if (!portfolio) return;
    const blob = new Blob([JSON.stringify(portfolio, null, 2) + '\n'], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = el('a', { href: url, download: 'portfolio-backup.json' });
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });

  importInput.addEventListener('change', async () => {
    const file = importInput.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (!parsed.home || !parsed.audio || !parsed.video || !parsed.contact) {
        throw new Error('JSON is missing required sections (home, audio, video, contact).');
      }
      portfolio = parsed;
      pendingReplaySection = '';
      ensureTheme();
      ensureAnimations();
      renderAllPanels();
      markDirtyAndSync(true);
      showStatus('ok', 'Imported backup JSON into editor & preview. Review your sections and click "Publish to Live Site" to save.');
    } catch (err) {
      showStatus('error', `Invalid JSON file: ${err.message}`);
    }
    importInput.value = '';
  });

  publishBtn.addEventListener('click', publishPortfolio);

  // Auto-restore token from current browser session if present
  const saved = sessionStorage.getItem(STORAGE_KEY) || localStorage.getItem(STORAGE_KEY);
  if (saved) {
    tokenInput.value = saved;
    verifyTokenAndUnlock(saved, Boolean(localStorage.getItem(STORAGE_KEY))).catch(() => {
      lockStudio();
    });
  }
})();
