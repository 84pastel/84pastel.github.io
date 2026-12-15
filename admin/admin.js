/* ==========================================================================
   PHAN QUOC DAT (+84pastel) — Owner-Only Portfolio Studio Controller (/admin/)
   - Verifies GitHub Fine-Grained PAT with push permission on 84pastel/84pastel.github.io
   - Loads & commits data/portfolio.json with UTF-8 safe Base64 encoding
   - Uploads new images, MP3/M4A audio, or MP4 videos into assets/uploads/
   ========================================================================== */

(() => {
  const OWNER = '84pastel';
  const REPO = '84pastel.github.io';
  const DATA_PATH = 'data/portfolio.json';
  const STORAGE_KEY = '84pastel_studio_pat';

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
  const reloadBtn = document.getElementById('reload-btn');
  const exportBtn = document.getElementById('export-json-btn');
  const importInput = document.getElementById('import-json-input');
  const publishBtn = document.getElementById('publish-btn');

  const panels = {
    home: document.getElementById('panel-home'),
    audio: document.getElementById('panel-audio'),
    video: document.getElementById('panel-video'),
    contact: document.getElementById('panel-contact')
  };
  const tabBtns = Array.from(document.querySelectorAll('.tab-btn'));

  let activeToken = '';
  let fileSha = '';
  let portfolio = null;

  /* ------------------------------------------------------------------------
     Safe UTF-8 <-> Base64 helpers & DOM utilities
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
    renderAllPanels();
  }

  function lockStudio() {
    activeToken = '';
    fileSha = '';
    portfolio = null;
    sessionStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(STORAGE_KEY);
    Object.values(panels).forEach((p) => p.replaceChildren());
    studioShell.hidden = true;
    signoutBtn.hidden = true;
    authGate.hidden = false;
    if (tokenInput) tokenInput.value = '';
    clearStatus();
  }

  async function uploadAssetFile(file, acceptHint, onUploaded) {
    if (!file) return;
    if (file.size > 24 * 1024 * 1024) {
      showStatus('error', `File "${file.name}" is ${(file.size / 1e6).toFixed(1)} MB. Keep direct GitHub uploads under 24 MB.`);
      return;
    }

    const ext = (file.name.split('.').pop() || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const cleanBase = slugify(file.name.replace(/\.[^.]+$/, ''));
    const stamp = Date.now().toString(36);
    const repoPath = `assets/uploads/${stamp}-${cleanBase}${ext ? '.' + ext : ''}`;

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
      const relativeUrl = `./${repoPath}`;
      onUploaded(relativeUrl);
      showStatus('ok', `Uploaded "${file.name}" to ${relativeUrl}. Remember to click "Publish to Live Site" when done editing.`, res.commit?.html_url || '', 'View upload commit');
    } catch (err) {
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
     Form Field Builders
     ------------------------------------------------------------------------ */
  function textField(labelText, value, onChange, { type = 'text', multiline = false, placeholder = '' } = {}) {
    const id = `f-${Math.random().toString(36).slice(2, 9)}`;
    const input = multiline
      ? el('textarea', { id, value: value || '', placeholder })
      : el('input', { id, type, value: value || '', placeholder });
    input.addEventListener('input', () => onChange(input.value));
    return el('div', { className: 'field' }, [
      el('label', { for: id, textContent: labelText }),
      input
    ]);
  }

  function mediaField(labelText, value, accept, onChange) {
    const id = `m-${Math.random().toString(36).slice(2, 9)}`;
    const fileId = `up-${Math.random().toString(36).slice(2, 9)}`;
    const input = el('input', { id, type: 'text', value: value || '' });
    input.addEventListener('input', () => onChange(input.value));

    const fileInput = el('input', { id: fileId, className: 'upload-input', type: 'file', accept });
    fileInput.addEventListener('change', () => {
      const f = fileInput.files?.[0];
      if (!f) return;
      uploadAssetFile(f, accept, (newUrl) => {
        input.value = newUrl;
        onChange(newUrl);
      });
      fileInput.value = '';
    });

    return el('div', { className: 'field' }, [
      el('label', { for: id, textContent: labelText }),
      el('div', { className: 'media-input-row' }, [
        input,
        el('label', { className: 'btn btn--sm', for: fileId, textContent: 'Upload File' }),
        fileInput
      ])
    ]);
  }

  /* ------------------------------------------------------------------------
     Tab Renderers
     ------------------------------------------------------------------------ */
  function renderHomePanel() {
    const host = panels.home;
    host.replaceChildren();
    const h = portfolio.home;

    // Site Identity
    host.appendChild(el('div', { className: 'panel-card' }, [
      el('div', { className: 'panel-card__head' }, [
        el('h2', { className: 'panel-card__title', textContent: 'Brand Header & Hero' })
      ]),
      el('div', { className: 'field-grid field-grid--2' }, [
        textField('Header Brand Name', portfolio.site.brandName, (v) => { portfolio.site.brandName = v; }),
        textField('Handle / Subtitle', portfolio.site.handle, (v) => { portfolio.site.handle = v; })
      ]),
      textField('Cover Hero Caption', h.heroCaption, (v) => { h.heroCaption = v; }),
      el('div', { className: 'field-grid field-grid--2' }, [
        mediaField('Cover Hero Image', h.heroImage, 'image/*', (v) => { h.heroImage = v; }),
        textField('Cover Hero Alt Text', h.heroAlt, (v) => { h.heroAlt = v; })
      ])
    ]));

    // About Me
    const parasWrap = el('div', { className: 'nested-list' });
    (h.aboutParagraphs || []).forEach((p, idx) => {
      parasWrap.appendChild(el('div', { className: 'nested-item' }, [
        el('div', { className: 'panel-card__head' }, [
          el('strong', { textContent: `Bio Paragraph ${idx + 1}` }),
          el('button', {
            type: 'button',
            className: 'btn btn--sm btn--danger',
            textContent: 'Remove',
            onclick: null
          })
        ]),
        textField('Paragraph Text', p, (v) => { h.aboutParagraphs[idx] = v; }, { multiline: true })
      ]));
      const rmBtn = parasWrap.lastChild.querySelector('.btn--danger');
      rmBtn.addEventListener('click', () => {
        h.aboutParagraphs.splice(idx, 1);
        renderHomePanel();
      });
    });

    const addParaBtn = el('button', { type: 'button', className: 'btn btn--sm', textContent: '+ Add Paragraph' });
    addParaBtn.addEventListener('click', () => {
      h.aboutParagraphs.push('');
      renderHomePanel();
    });

    const sigId = 'show-signature-toggle';
    const sigCheck = el('input', { id: sigId, type: 'checkbox', checked: h.showSignature !== false });
    sigCheck.addEventListener('change', () => { h.showSignature = sigCheck.checked; });

    host.appendChild(el('div', { className: 'panel-card' }, [
      el('div', { className: 'panel-card__head' }, [
        el('h2', { className: 'panel-card__title', textContent: 'About Me Section' }),
        addParaBtn
      ]),
      el('div', { className: 'field-grid field-grid--2' }, [
        textField('Section Heading', h.aboutHeading, (v) => { h.aboutHeading = v; }),
        mediaField('Portrait Image', h.portraitImage, 'image/*', (v) => { h.portraitImage = v; })
      ]),
      el('div', { className: 'field field--inline' }, [
        sigCheck,
        el('label', { for: sigId, textContent: 'Show handwritten "Dat" signature below bio' })
      ]),
      parasWrap
    ]));

    // My Galleries
    const galWrap = el('div', { className: 'nested-list' });
    (h.galleries || []).forEach((g) => {
      galWrap.appendChild(el('div', { className: 'nested-item' }, [
        el('div', { className: 'field-grid field-grid--2' }, [
          textField('Card Title', g.title, (v) => { g.title = v; }),
          mediaField('Vertical Card Cover (4:5)', g.image, 'image/*', (v) => { g.image = v; })
        ]),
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
      galWrap
    ]));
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
        coverAlt: 'Collection cover art',
        tracks: []
      });
      renderAudioPanel();
    });

    host.appendChild(el('div', { className: 'panel-card' }, [
      el('div', { className: 'panel-card__head' }, [
        el('h2', { className: 'panel-card__title', textContent: 'Audio Page Settings' }),
        addColBtn
      ]),
      el('div', { className: 'field-grid field-grid--2' }, [
        textField('Page Heading', a.heading, (v) => { a.heading = v; }),
        textField('Intro Copy', a.intro, (v) => { a.intro = v; })
      ])
    ]));

    a.collections.forEach((col, cIdx) => {
      const upCol = el('button', { type: 'button', className: 'btn btn--sm', textContent: 'Up', disabled: cIdx === 0 ? '' : null });
      const dnCol = el('button', { type: 'button', className: 'btn btn--sm', textContent: 'Down', disabled: cIdx === a.collections.length - 1 ? '' : null });
      const delCol = el('button', { type: 'button', className: 'btn btn--sm btn--danger', textContent: 'Delete Collection' });
      const addTrackBtn = el('button', { type: 'button', className: 'btn btn--sm', textContent: '+ Add Track' });

      upCol.addEventListener('click', () => { if (moveItem(a.collections, cIdx, -1)) renderAudioPanel(); });
      dnCol.addEventListener('click', () => { if (moveItem(a.collections, cIdx, 1)) renderAudioPanel(); });
      delCol.addEventListener('click', () => { a.collections.splice(cIdx, 1); renderAudioPanel(); });
      addTrackBtn.addEventListener('click', () => {
        col.tracks.push({
          id: `track-${Date.now().toString(36)}`,
          title: 'Untitled Track',
          artist: '+84pastel',
          duration: '0:00',
          artwork: col.cover,
          artworkAlt: 'Track artwork',
          artworkAspect: 'square',
          audioSrc: ''
        });
        renderAudioPanel();
      });

      const tracksList = el('div', { className: 'nested-list' });
      (col.tracks || []).forEach((trk, tIdx) => {
        const upTrk = el('button', { type: 'button', className: 'btn btn--sm', textContent: 'Up', disabled: tIdx === 0 ? '' : null });
        const dnTrk = el('button', { type: 'button', className: 'btn btn--sm', textContent: 'Down', disabled: tIdx === col.tracks.length - 1 ? '' : null });
        const delTrk = el('button', { type: 'button', className: 'btn btn--sm btn--danger', textContent: 'Remove Track' });

        upTrk.addEventListener('click', () => { if (moveItem(col.tracks, tIdx, -1)) renderAudioPanel(); });
        dnTrk.addEventListener('click', () => { if (moveItem(col.tracks, tIdx, 1)) renderAudioPanel(); });
        delTrk.addEventListener('click', () => { col.tracks.splice(tIdx, 1); renderAudioPanel(); });

        const aspectId = `asp-${cIdx}-${tIdx}`;
        const aspectSel = el('select', { id: aspectId }, [
          el('option', { value: 'square', textContent: 'Square (1:1)' }),
          el('option', { value: 'wide', textContent: 'Widescreen (16:10)' })
        ]);
        aspectSel.value = trk.artworkAspect === 'square' ? 'square' : 'wide';
        aspectSel.addEventListener('change', () => { trk.artworkAspect = aspectSel.value; });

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
            textField('Duration (e.g. 3:09)', trk.duration, (v) => { trk.duration = v; }),
            el('div', { className: 'field' }, [
              el('label', { for: aspectId, textContent: 'Artwork Aspect' }),
              aspectSel
            ])
          ]),
          el('div', { className: 'field-grid field-grid--2' }, [
            mediaField('Track Artwork Image', trk.artwork, 'image/*', (v) => { trk.artwork = v; }),
            mediaField('Audio File (MP3 / M4A / WAV)', trk.audioSrc, 'audio/*', (v) => { trk.audioSrc = v; })
          ])
        ]));
      });

      host.appendChild(el('div', { className: 'panel-card' }, [
        el('div', { className: 'panel-card__head' }, [
          el('h3', { className: 'panel-card__title', textContent: `Collection: ${col.title}` }),
          el('div', { className: 'panel-card__actions' }, [addTrackBtn, upCol, dnCol, delCol])
        ]),
        el('div', { className: 'field-grid field-grid--2' }, [
          textField('Collection Title', col.title, (v) => { col.title = v; }),
          textField('URL Slug (#hash)', col.id, (v) => { col.id = slugify(v); })
        ]),
        el('div', { className: 'field-grid field-grid--2' }, [
          textField('Role / Credit Line', col.credit, (v) => { col.credit = v; }),
          mediaField('Collection Cover (3:4)', col.cover, 'image/*', (v) => { col.cover = v; })
        ]),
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
    });

    host.appendChild(el('div', { className: 'panel-card' }, [
      el('div', { className: 'panel-card__head' }, [
        el('h2', { className: 'panel-card__title', textContent: 'Video Page Settings' }),
        addSecBtn
      ]),
      el('div', { className: 'field-grid field-grid--2' }, [
        textField('Page Heading', v.heading, (val) => { v.heading = val; }),
        textField('Intro Copy', v.intro, (val) => { v.intro = val; })
      ])
    ]));

    v.sections.forEach((sec, sIdx) => {
      const addVidBtn = el('button', { type: 'button', className: 'btn btn--sm', textContent: '+ Add Video' });
      const delSecBtn = el('button', { type: 'button', className: 'btn btn--sm btn--danger', textContent: 'Delete Section' });

      addVidBtn.addEventListener('click', () => {
        sec.items.push({
          id: `video-${Date.now().toString(36)}`,
          client: 'New Client Project',
          role: 'Recording Technician, Mixing Technician, Audio Arranger',
          duration: '0:30',
          poster: './assets/img/hero-studio.webp',
          posterAlt: 'Video poster still',
          videoSrc: ''
        });
        renderVideoPanel();
      });
      delSecBtn.addEventListener('click', () => {
        v.sections.splice(sIdx, 1);
        renderVideoPanel();
      });

      const itemsWrap = el('div', { className: 'nested-list' });
      (sec.items || []).forEach((item, iIdx) => {
        const up = el('button', { type: 'button', className: 'btn btn--sm', textContent: 'Up', disabled: iIdx === 0 ? '' : null });
        const dn = el('button', { type: 'button', className: 'btn btn--sm', textContent: 'Down', disabled: iIdx === sec.items.length - 1 ? '' : null });
        const del = el('button', { type: 'button', className: 'btn btn--sm btn--danger', textContent: 'Remove' });

        up.addEventListener('click', () => { if (moveItem(sec.items, iIdx, -1)) renderVideoPanel(); });
        dn.addEventListener('click', () => { if (moveItem(sec.items, iIdx, 1)) renderVideoPanel(); });
        del.addEventListener('click', () => { sec.items.splice(iIdx, 1); renderVideoPanel(); });

        itemsWrap.appendChild(el('div', { className: 'nested-item' }, [
          el('div', { className: 'panel-card__head' }, [
            el('strong', { textContent: `${iIdx + 1}. ${item.client}` }),
            el('div', { className: 'panel-card__actions' }, [up, dn, del])
          ]),
          el('div', { className: 'field-grid field-grid--2' }, [
            textField('Client / Project Name', item.client, (val) => { item.client = val; }),
            textField('Duration (e.g. 0:30)', item.duration, (val) => { item.duration = val; })
          ]),
          textField('Role / Position', item.role, (val) => { item.role = val; }),
          el('div', { className: 'field-grid field-grid--2' }, [
            mediaField('Poster Still Image', item.poster, 'image/*', (val) => { item.poster = val; }),
            mediaField('Video File (MP4 / WebM)', item.videoSrc, 'video/mp4,video/webm', (val) => { item.videoSrc = val; })
          ])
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

  function renderContactPanel() {
    const host = panels.contact;
    host.replaceChildren();
    const c = portfolio.contact;

    const addLinkBtn = el('button', { type: 'button', className: 'btn btn--sm', textContent: '+ Add Direct Link' });
    addLinkBtn.addEventListener('click', () => {
      c.links.push({ label: 'Instagram', url: 'https://instagram.com/', icon: 'link' });
      renderContactPanel();
    });

    const linksWrap = el('div', { className: 'nested-list' });
    (c.links || []).forEach((lnk, idx) => {
      const up = el('button', { type: 'button', className: 'btn btn--sm', textContent: 'Up', disabled: idx === 0 ? '' : null });
      const dn = el('button', { type: 'button', className: 'btn btn--sm', textContent: 'Down', disabled: idx === c.links.length - 1 ? '' : null });
      const del = el('button', { type: 'button', className: 'btn btn--sm btn--danger', textContent: 'Remove' });

      up.addEventListener('click', () => { if (moveItem(c.links, idx, -1)) renderContactPanel(); });
      dn.addEventListener('click', () => { if (moveItem(c.links, idx, 1)) renderContactPanel(); });
      del.addEventListener('click', () => { c.links.splice(idx, 1); renderContactPanel(); });

      linksWrap.appendChild(el('div', { className: 'nested-item' }, [
        el('div', { className: 'panel-card__head' }, [
          el('strong', { textContent: lnk.label || 'Direct Link' }),
          el('div', { className: 'panel-card__actions' }, [up, dn, del])
        ]),
        el('div', { className: 'field-grid field-grid--2' }, [
          textField('Label', lnk.label, (v) => { lnk.label = v; }),
          textField('URL', lnk.url, (v) => { lnk.url = v; }, { type: 'url' })
        ])
      ]));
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
      mediaField('Contact Backdrop Image', c.backdropImage, 'image/*', (v) => { c.backdropImage = v; }),
      linksWrap
    ]));
  }

  function renderAllPanels() {
    renderHomePanel();
    renderAudioPanel();
    renderVideoPanel();
    renderContactPanel();
  }

  /* ------------------------------------------------------------------------
     Tab Switching & Event Listeners
     ------------------------------------------------------------------------ */
  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      tabBtns.forEach((b) => {
        b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
      });
      Object.entries(panels).forEach(([name, panel]) => {
        panel.hidden = name !== target;
      });
    });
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
      currentRevEl.textContent = portfolio.revision || '—';
      renderAllPanels();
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
      renderAllPanels();
      showStatus('ok', 'Imported backup JSON into editor. Review your sections and click "Publish to Live Site" to save.');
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
