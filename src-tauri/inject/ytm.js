// YouTube Music (desktop) — injected into https://music.youtube.com (main frame only).
// 1. Custom title bar merged into YouTube Music's own top nav bar.
// 2. Bridge that publishes playback state to the mini player (PIP) and executes its commands.
// YouTube Music enforces Trusted Types: never use innerHTML here, build DOM nodes instead.
(() => {
  if (window.top !== window || location.hostname !== "music.youtube.com") return;
  if (window.__ytMusic) return;

  const invoke = (cmd, args) => {
    const ipc = window.__TAURI_INTERNALS__;
    return ipc ? ipc.invoke(cmd, args || {}).catch(() => {}) : Promise.resolve();
  };
  const reply = (type, data) => invoke("player_state", { state: Object.assign({ _t: type }, data) });

  // ---------------------------------------------------------------- i18n
  // ui/i18n.js is concatenated before this script, so window.I18N exists.
  const I18N = window.I18N;
  let lang = I18N ? I18N.resolve(navigator.language) : "en";
  const t = (k, v) => (I18N ? I18N.t(lang, k, v) : k);

  // ---------------------------------------------------------------- icons
  const SVG_NS = "http://www.w3.org/2000/svg";
  const REPO_URL = "https://github.com/mathis-emaille/YouTube-Music-Desktop";
  const SUPPORT_URL = "https://paypal.me/MathisEma";
  const ICONS = {
    pip: "M19 11h-8v6h8v-6zm4 8V4.98C23 3.88 22.1 3 21 3H3c-1.1 0-2 .88-2 1.98V19c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2zm-2 .02H3V4.97h18v14.05z",
    min: "M5 11.25h14v1.5H5z",
    max: "M6.5 5h11A1.5 1.5 0 0 1 19 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 17.5v-11A1.5 1.5 0 0 1 6.5 5zm0 1.4a.1.1 0 0 0-.1.1v11c0 .06.04.1.1.1h11a.1.1 0 0 0 .1-.1v-11a.1.1 0 0 0-.1-.1h-11z",
    restore: "M9 4h9.5A1.5 1.5 0 0 1 20 5.5V15h-1.4V5.5a.1.1 0 0 0-.1-.1H9V4zM5.5 7.5h10A1.5 1.5 0 0 1 17 9v10a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 4 19V9a1.5 1.5 0 0 1 1.5-1.5zm0 1.4a.1.1 0 0 0-.1.1v10c0 .06.04.1.1.1h10a.1.1 0 0 0 .1-.1V9a.1.1 0 0 0-.1-.1h-10z",
    close: "M6.4 5.4 12 11l5.6-5.6 1 1L13 12l5.6 5.6-1 1L12 13l-5.6 5.6-1-1L11 12 5.4 6.4z",
    gear: "M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.488.488 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z",
    system: "M20 18c1.1 0 1.99-.9 1.99-2L22 6c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2H0v2h24v-2h-4zM4 6h16v10H4V6z",
    display: "M21 3H3c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h5v2h8v-2h5c1.1 0 1.99-.9 1.99-2L23 5c0-1.1-.9-2-2-2zm0 14H3V5h18v12zM12 7l-4 4h3v4h2v-4h3l-4-4z",
    tools: "M22.7 19l-9.1-9.1c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6 6 9 1.6 4.7C.4 7.1.9 10.1 2.9 12.1c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l2.3-2.3c.5-.4.5-1.1.1-1.4z",
    info: "M11 7h2v2h-2zm0 4h2v6h-2zm1-9C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z",
    keyboard: "M20 5H4c-1.1 0-1.99.9-1.99 2L2 17c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm-9 3h2v2h-2V8zm0 3h2v2h-2v-2zM8 8h2v2H8V8zm0 3h2v2H8v-2zm-1 2H5v-2h2v2zm0-3H5V8h2v2zm9 7H8v-2h8v2zm0-4h-2v-2h2v2zm0-3h-2V8h2v2zm3 3h-2v-2h2v2zm0-3h-2V8h2v2z",
    ytm: "M12 5.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 1 0 0-13zm0 1.3a5.2 5.2 0 1 1 0 10.4 5.2 5.2 0 1 1 0-10.4zM10 9v6l5-3z",
    note: "M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6z",
    star: "M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z",
    heart: "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z",
    ext: "M19 19H5V5h7V3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z",
  };
  const icon = (name) => {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    const path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("d", ICONS[name]);
    svg.appendChild(path);
    return svg;
  };

  // ---------------------------------------------------------------- title bar
  // Round 40px buttons vertically centred in YouTube Music's 64px nav bar, so they line
  // up with its own cast / account buttons instead of hugging the window edge.
  const BTN = 40;
  const CAPTION_W = BTN * 5 + 2 * 4 + 13; // 5 buttons, gaps, separator
  const style = document.createElement("style");
  style.textContent = `
    #cm-caption {
      position: fixed; top: 12px; right: 12px; z-index: 2147483000;
      display: flex; align-items: center; gap: 2px; height: ${BTN}px;
      -webkit-user-select: none; user-select: none;
    }
    #cm-caption button {
      width: ${BTN}px; height: ${BTN}px; border: 0; margin: 0; padding: 0; border-radius: 50%;
      display: grid; place-items: center; cursor: pointer; outline: none;
      background: transparent; color: rgba(255,255,255,.78);
      transition: background-color .15s ease, color .15s ease, transform .1s ease;
    }
    #cm-caption button svg { width: 20px; height: 20px; fill: currentColor; pointer-events: none; }
    #cm-caption button:hover { background: rgba(255,255,255,.1); color: #fff; }
    #cm-caption button:active { transform: scale(.92); }
    #cm-caption button.cm-close:hover { background: #e81123; color: #fff; }
    #cm-caption button.cm-pip.cm-on, #cm-caption button.cm-gear.cm-on { color: #ff4e45; }
    #cm-caption .cm-sep { width: 1px; height: 20px; margin: 0 6px; background: rgba(255,255,255,.16); }
    /* Make room for the caption buttons inside YouTube Music's nav bar. */
    ytmusic-nav-bar .right-content, ytmusic-nav-bar #right-content {
      margin-right: ${CAPTION_W}px !important;
    }
    /* Before the app renders, keep a draggable strip. */
    #cm-drag-fallback { position: fixed; inset: 0 ${CAPTION_W + 24}px auto 0; height: 64px; z-index: 2147482999; }
    ytmusic-app ~ #cm-drag-fallback, body:has(ytmusic-nav-bar) #cm-drag-fallback { display: none; }

    /* Slim, unobtrusive scrollbars: invisible track, thin pill that thickens on hover. */
    ::-webkit-scrollbar { width: 12px; height: 12px; background: transparent; }
    ::-webkit-scrollbar-track, ::-webkit-scrollbar-corner { background: transparent; }
    ::-webkit-scrollbar-thumb {
      border-radius: 12px; border: 4px solid transparent; background-clip: padding-box;
      background-color: rgba(255,255,255,.14); min-height: 40px;
    }
    ::-webkit-scrollbar-thumb:hover { border-width: 3px; background-color: rgba(255,255,255,.3); }
    ::-webkit-scrollbar-thumb:active { background-color: rgba(255,255,255,.42); }
    ::-webkit-scrollbar-button { display: none; height: 0; width: 0; }
    /* Carousels already have arrow buttons: hide their horizontal scrollbars. */
    ytmusic-chip-cloud-renderer ::-webkit-scrollbar, ytmusic-carousel ::-webkit-scrollbar,
    #chips::-webkit-scrollbar, #items::-webkit-scrollbar { height: 0 !important; display: none; }
  `;

  const caption = document.createElement("div");
  caption.id = "cm-caption";
  const mkBtn = (cls, ico, title, onClick) => {
    const b = document.createElement("button");
    b.className = cls;
    b.title = title;
    b.tabIndex = -1;
    b.appendChild(icon(ico));
    b.addEventListener("click", (e) => {
      e.stopPropagation();
      onClick();
    });
    return b;
  };
  const pipBtn = mkBtn("cm-pip", "pip", t("y.pipTip"), () => invoke("pip_toggle"));
  const sep = document.createElement("div");
  sep.className = "cm-sep";
  const maxBtn = mkBtn("cm-max", "max", t("y.maximize"), () => invoke("win_toggle_maximize"));
  const gearBtn = mkBtn("cm-gear", "gear", t("y.settingsTip"), () => openSettings());
  caption.append(
    gearBtn,
    pipBtn,
    sep,
    mkBtn("cm-min", "min", t("y.minimize"), () => invoke("win_minimize")),
    maxBtn,
    mkBtn("cm-close", "close", t("y.close"), () => invoke("win_close"))
  );
  let isMaximized = false;
  const applyCaptionTitles = () => {
    pipBtn.title = t("y.pipTip");
    gearBtn.title = t("y.settingsTip");
    maxBtn.title = isMaximized ? t("y.restore") : t("y.maximize");
    const min = caption.querySelector(".cm-min");
    if (min) min.title = t("y.minimize");
    const close = caption.querySelector(".cm-close");
    if (close) close.title = t("y.close");
  };
  const dragFallback = document.createElement("div");
  dragFallback.id = "cm-drag-fallback";

  const mount = () => {
    if (!document.documentElement) return requestAnimationFrame(mount);
    (document.head || document.documentElement).appendChild(style);
    if (!document.body) return requestAnimationFrame(mount);
    document.body.append(dragFallback, caption);
  };
  mount();

  // Drag the window from any empty area of the nav bar; double-click toggles maximize.
  const INTERACTIVE =
    "a,button,input,textarea,select,[role=button],[role=link],[role=tab],[role=menuitem]," +
    "tp-yt-paper-icon-button,yt-icon-button,ytmusic-search-box,ytmusic-settings-button," +
    "tp-yt-paper-item,yt-button-shape,ytmusic-pivot-bar-item-renderer,#cm-caption";
  const isDragZone = (target) => {
    if (!(target instanceof Element)) return false;
    if (target.closest(INTERACTIVE)) return false;
    if (target.id === "cm-drag-fallback") return true;
    return !!target.closest("ytmusic-nav-bar, #nav-bar-background, #nav-bar-divider");
  };
  document.addEventListener(
    "mousedown",
    (e) => {
      if (e.button !== 0 || e.detail > 1 || !isDragZone(e.target)) return;
      e.preventDefault();
      invoke("win_start_drag");
    },
    true
  );
  document.addEventListener(
    "dblclick",
    (e) => {
      if (isDragZone(e.target)) invoke("win_toggle_maximize");
    },
    true
  );
  document.addEventListener(
    "keydown",
    (e) => {
      if (e.ctrlKey && e.altKey && (e.key === "p" || e.key === "P")) {
        e.preventDefault();
        invoke("pip_toggle");
      } else if (e.ctrlKey && !e.altKey && e.key === ",") {
        e.preventDefault();
        openSettings();
      } else if (e.key === "Escape" && settingsRoot && settingsRoot.classList.contains("open")) {
        e.preventDefault();
        e.stopPropagation();
        closeSettings();
      }
    },
    true
  );

  // ---------------------------------------------------------------- helpers
  const $ = (sel, root = document) => (root ? root.querySelector(sel) : null);
  const $$ = (sel, root = document) => (root ? [...root.querySelectorAll(sel)] : []);
  const player = () => $("#movie_player");
  const video = () => $("#movie_player video") || $("video");
  const bar = () => $("ytmusic-player-bar");
  const text = (el) => (el ? el.textContent.replace(/\s+/g, " ").trim() : "");
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const clickIn = (root, ...sels) => {
    for (const s of sels) {
      const el = root && root.querySelector(s);
      if (el) {
        el.click();
        return true;
      }
    }
    return false;
  };
  const waitFor = (fn, timeout = 8000) =>
    new Promise((resolve) => {
      const start = Date.now();
      const tick = () => {
        let r = null;
        try {
          r = fn();
        } catch (_) {}
        if (r) return resolve(r);
        if (Date.now() - start > timeout) return resolve(null);
        setTimeout(tick, 120);
      };
      tick();
    });
  // Thumbnails from the renderer's data model: present even when the <img> is still lazy.
  const thumbFromData = (data) => {
    const stack = [data];
    const seen = new Set();
    let guard = 0;
    while (stack.length && guard++ < 500) {
      const o = stack.pop();
      if (!o || typeof o !== "object" || seen.has(o)) continue;
      seen.add(o);
      if (Array.isArray(o.thumbnails) && o.thumbnails.length) {
        const t = o.thumbnails[o.thumbnails.length - 1];
        if (t && t.url) {
          let url = t.url.startsWith("//") ? "https:" + t.url : t.url;
          // Ask Google's image CDN for a crisper size.
          url = url.replace(/=w\d+-h\d+/, "=w400-h400");
          return url;
        }
      }
      for (const k in o) {
        if (k === "menu" || k === "navigationEndpoint" || k === "overlay") continue;
        const v = o[k];
        if (v && typeof v === "object") stack.push(v);
      }
    }
    return "";
  };
  const dataOf = (el) => el.data || (el.__data && el.__data.data) || null;

  const textOf = (data) =>
    (data && (data.simpleText || (data.runs || []).map((r) => r.text).join(""))) || "";
  const bestThumb = (img) => {
    const src = img && (img.currentSrc || img.src);
    return src && !src.startsWith("data:") ? src : "";
  };

  // ---------------------------------------------------------------- state
  const videoId = () => {
    const p = player();
    try {
      const d = p && p.getVideoData && p.getVideoData();
      if (d && d.video_id) return d.video_id;
    } catch (_) {}
    return new URLSearchParams(location.search).get("v") || "";
  };

  // The <video> element is reused across tracks (shared MediaSource), so its
  // currentTime/duration can accumulate over the queue. The player API reports
  // values relative to the current track, matching what seekTo() expects.
  const num = (x) => (typeof x === "number" && isFinite(x) ? x : NaN);
  // YTM's own progress slider is the source of truth (seconds, per track).
  const slider = () => $("#progress-bar", bar());
  const sliderNum = (s, prop, attr) => {
    if (!s) return NaN;
    const a = num(s[prop]);
    return isNaN(a) ? num(parseFloat(s.getAttribute(attr))) : a;
  };
  const trackDuration = (p, v) => {
    const s = sliderNum(slider(), "max", "aria-valuemax");
    if (s > 0) return s;
    const d = num(p && p.getDuration && p.getDuration());
    if (d > 0) return d;
    return v && isFinite(v.duration) ? v.duration : 0;
  };
  const trackTime = (p, v) => {
    const t = num(p && p.getCurrentTime && p.getCurrentTime());
    const d = trackDuration(p, v);
    if (!isNaN(t) && (!d || t <= d + 1)) return t;
    const s = sliderNum(slider(), "value", "aria-valuenow");
    if (!isNaN(s)) return s;
    return v && isFinite(v.currentTime) ? v.currentTime : 0;
  };

  const readState = () => {
    const v = video();
    const b = bar();
    const p = player();
    const meta = navigator.mediaSession && navigator.mediaSession.metadata;
    const title = (meta && meta.title) || text($(".title", b));
    const byline = text($(".byline", b));
    const artist = (meta && meta.artist) || byline.split("•")[0].trim();
    let art = "";
    if (meta && meta.artwork && meta.artwork.length) art = meta.artwork[meta.artwork.length - 1].src;
    else art = bestThumb($("img.image", b));
    const like = $("ytmusic-like-button-renderer", b);
    const status = like ? like.getAttribute("like-status") : "";
    const tabs = lyricTabs();
    return {
      hasTrack: !!title,
      videoId: videoId(),
      title,
      artist,
      album: (meta && meta.album) || "",
      art,
      paused: v ? v.paused : true,
      buffering: !!(v && !v.paused && v.readyState < 3),
      time: trackTime(p, v),
      duration: trackDuration(p, v),
      volume: p && p.getVolume ? p.getVolume() : v ? Math.round(v.volume * 100) : 100,
      muted: p && p.isMuted ? p.isMuted() : v ? v.muted : false,
      liked: status === "LIKE",
      disliked: status === "DISLIKE",
      repeat: (b && b.getAttribute("repeat-mode_")) || (b && b.getAttribute("repeat-mode")) || "NONE",
      rate: v ? v.playbackRate : 1,
      hasLyrics: !!(tabs[1] && !isDisabled(tabs[1])),
      loggedIn: !!$("ytmusic-settings-button img, ytmusic-nav-bar #right-content img"),
    };
  };

  // User playlists, read from the side guide (it is always rendered, even collapsed).
  const guideEntries = () =>
    $$("ytmusic-guide-entry-renderer").map((el) => {
      const data = el.data || (el.__data && el.__data.data);
      const browseId = data && data.navigationEndpoint && data.navigationEndpoint.browseEndpoint
        ? data.navigationEndpoint.browseEndpoint.browseId
        : "";
      return { el, data, browseId };
    });

  const readPlaylists = () => {
    const out = [{ id: "LM", title: t("y.likedSongs"), liked: true }];
    const seen = new Set(["LM"]);
    for (const { el, data, browseId } of guideEntries()) {
      if (!browseId || !browseId.startsWith("VL")) continue;
      const id = browseId.slice(2);
      if (seen.has(id)) continue;
      seen.add(id);
      const title = textOf(data.formattedTitle) || text($(".title", el));
      const subtitle = textOf(data.formattedSubtitle) || "";
      if (title) out.push({ id, title, subtitle });
    }
    return out;
  };

  // Queue ("Up next") items. Song/video wrappers contain a hidden counterpart: skip it.
  const queueEls = () =>
    $$("ytmusic-player-queue ytmusic-player-queue-item, #side-panel ytmusic-player-queue-item").filter(
      (el, i, all) => !el.closest("#counterpart-renderer") && all.indexOf(el) === i
    );
  const readQueue = () =>
    queueEls().map((el, i) => ({
      i,
      title: text($(".song-title", el)),
      artist: text($(".byline", el)),
      duration: text($(".duration", el)),
      thumb: bestThumb($("img", el)),
      current: el.hasAttribute("selected"),
      automix: !!el.closest("#automix-contents"),
    }));

  // ---------------------------------------------------------------- push loop
  let pipOpen = false;
  let watchQueue = false;
  let lastJson = "";
  let lastPlaylistsJson = "";
  let lastPlaylistsAt = 0;
  let lastQueueJson = "";
  let lastQueueAt = 0;

  const push = (force) => {
    if (!pipOpen) return;
    const state = readState();
    const now = Date.now();
    if (force || now - lastPlaylistsAt > 5000) {
      lastPlaylistsAt = now;
      const pl = JSON.stringify(readPlaylists());
      if (force || pl !== lastPlaylistsJson) {
        lastPlaylistsJson = pl;
        state.playlists = JSON.parse(pl);
      }
    }
    const json = JSON.stringify(state);
    if (force || json !== lastJson) {
      lastJson = json;
      invoke("player_state", { state });
    }
    if (watchQueue && (force || now - lastQueueAt > 1200)) {
      lastQueueAt = now;
      const q = readQueue();
      const qj = JSON.stringify(q);
      if (force || qj !== lastQueueJson) {
        lastQueueJson = qj;
        reply("queue", { items: q });
      }
    }
  };
  setInterval(() => push(false), 400);
  for (const ev of ["play", "pause", "seeked", "volumechange", "loadedmetadata", "timeupdate", "ratechange", "waiting", "playing"]) {
    document.addEventListener(ev, () => push(false), true);
  }

  // ---------------------------------------------------------------- menus
  const MENU_ITEMS =
    "tp-yt-iron-dropdown ytmusic-menu-service-item-renderer, tp-yt-iron-dropdown ytmusic-menu-navigation-item-renderer, " +
    "tp-yt-iron-dropdown ytmusic-toggle-menu-service-item-renderer, tp-yt-iron-dropdown ytmusic-menu-service-item-download-renderer";
  const closeMenus = () => {
    document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", keyCode: 27, bubbles: true }));
    for (const d of $$("tp-yt-iron-dropdown")) if (d.close && d.opened) d.close();
  };
  const MENU_PATTERNS = {
    // These match YouTube Music's own menu labels (they follow the Google account language).
    playNext: /^(lire ensuite|play next|reproducir a continuaci[oó]n|als n[aä]chstes (wiedergeben|abspielen)|(tocar|reproduzir) (a seguir|em seguida|depois)|接下来播放|下一首播放)/i,
    addQueue: /(ajouter à la file|add to queue|a[ñn]adir a la (cola|fila)|agregar a la (cola|fila)|zur warteschlange hinzuf[uü]gen|in die warteschlange|adicionar à fila|添加到队列|加入队列)/i,
    remove: /(retirer de la file|supprimer de la file|remove from queue|quitar de la (cola|fila)|eliminar de la (cola|fila)|aus (der )?warteschlange entfernen|remover da fila|从队列中(移除|删除))/i,
    radio: /(radio|rádio|电台)/i,
  };
  // Opens the "⋮" menu of `root` and clicks the entry matching `pattern`.
  const menuAction = async (root, pattern) => {
    const btn = $(
      "ytmusic-menu-renderer yt-button-shape button, ytmusic-menu-renderer #button, ytmusic-menu-renderer button",
      root
    );
    if (!btn) return false;
    closeMenus();
    btn.click();
    const entry = await waitFor(
      () => $$(MENU_ITEMS).find((e) => e.offsetParent !== null && pattern.test(text(e))),
      2500
    );
    if (entry) {
      ($("tp-yt-paper-item", entry) || entry).click();
      return true;
    }
    closeMenus();
    return false;
  };

  // ---------------------------------------------------------------- lyrics
  const lyricTabs = () => $$("ytmusic-player-page tp-yt-paper-tab");
  const isDisabled = (el) => el.hasAttribute("disabled") || el.getAttribute("aria-disabled") === "true";
  let lyricsCache = { id: "", data: null };
  const getLyrics = async () => {
    const id = videoId();
    if (lyricsCache.id === id && lyricsCache.data) return reply("lyrics", lyricsCache.data);
    const tabs = lyricTabs();
    if (!tabs[1] || isDisabled(tabs[1])) return reply("lyrics", { id, status: "none" });
    tabs[1].click();
    const found = await waitFor(() => {
      const shelf = $("ytmusic-player-page ytmusic-description-shelf-renderer");
      if (shelf && shelf.offsetParent !== null && text(shelf)) return shelf;
      const msg = $("ytmusic-player-page #tab-renderer ytmusic-message-renderer");
      if (msg && msg.offsetParent !== null) return msg;
      return null;
    }, 6000);
    let data = { id, status: "none" };
    if (found && found.tagName.toLowerCase() === "ytmusic-description-shelf-renderer") {
      const body = $(".non-expandable-description, yt-formatted-string.description, #description", found);
      const lines = (body ? body.innerText : found.innerText || "").replace(/\r/g, "");
      data = { id, status: "ok", text: lines.trim(), source: text($(".footer", found)) };
    }
    // Back to "Up next" so the queue keeps rendering.
    if (lyricTabs()[0]) lyricTabs()[0].click();
    lyricsCache = { id, data };
    reply("lyrics", data);
  };

  // ---------------------------------------------------------------- search
  let searchRefs = [];
  const search = async (query) => {
    query = String(query || "").trim();
    if (!query) return;
    const input = $("ytmusic-search-box input#input, ytmusic-search-box input");
    if (!input) return reply("search", { query, error: t("y.searchUnavailable") });
    input.focus();
    input.value = query;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", code: "Enter", keyCode: 13, which: 13, bubbles: true }));
    const ok = await waitFor(
      () => location.pathname === "/search" && new URLSearchParams(location.search).get("q") === query,
      6000
    );
    input.blur();
    if (!ok) return reply("search", { query, error: t("y.searchFailed") });
    await waitFor(() => {
      const page = $("ytmusic-search-page");
      return page && $("ytmusic-shelf-renderer ytmusic-responsive-list-item-renderer, ytmusic-card-shelf-renderer", page);
    }, 8000);
    await sleep(500);
    const results = [];
    searchRefs = [];
    const page = $("ytmusic-search-page");
    const top = $("ytmusic-card-shelf-renderer", page);
    if (top) {
      const title = text($(".title", top));
      if (title) {
        searchRefs.push(top);
        results.push({ i: searchRefs.length - 1, title, subtitle: text($(".subtitle", top)), thumb: bestThumb($("img", top)), section: t("y.topResult"), top: true });
      }
    }
    for (const shelf of $$("ytmusic-shelf-renderer", page)) {
      const section = text($("h2 .title, h2, .title", shelf)).replace(/\s*(Tout afficher|Show all|Mostrar todo|Ver todo|Alle anzeigen|Mostrar tudo|Ver tudo|全部显示|显示全部|查看全部).*$/i, "");
      for (const item of $$("ytmusic-responsive-list-item-renderer", shelf)) {
        const title = text($(".title-column .title, .title", item));
        if (!title) continue;
        searchRefs.push(item);
        results.push({
          i: searchRefs.length - 1,
          title,
          subtitle: $$(".secondary-flex-columns yt-formatted-string", item).map(text).filter(Boolean).join(" · "),
          thumb: bestThumb($("img", item)),
          section,
          playable: !!$("ytmusic-item-thumbnail-overlay-renderer ytmusic-play-button-renderer", item),
        });
        if (results.length >= 40) break;
      }
      if (results.length >= 40) break;
    }
    reply("search", { query, results });
  };

  const playHeader = async () => {
    const header = await waitFor(() =>
      $("ytmusic-browse-response ytmusic-responsive-header-renderer, ytmusic-browse-response ytmusic-detail-header-renderer, ytmusic-responsive-header-renderer, ytmusic-immersive-header-renderer")
    );
    if (!header) return false;
    await sleep(400);
    return clickIn(header, "ytmusic-play-button-renderer", "#play-button button", "button[aria-label*='Play' i]", "button[aria-label*='Lire' i]", "button[aria-label*='Reproducir' i]", "button[aria-label*='Wiedergeben' i]", "button[aria-label*='Abspielen' i]", "button[aria-label*='Tocar' i]", "button[aria-label*='播放' i]");
  };

  // ---------------------------------------------------------------- home
  let homeRefs = [];
  const goHome = async () => {
    if (location.pathname === "/") return true;
    const g = guideEntries().find((e) => e.browseId === "FEmusic_home");
    const target = (g && ($("tp-yt-paper-item", g.el) || g.el)) || $('ytmusic-pivot-bar-item-renderer[tab-id="FEmusic_home"]');
    if (!target) return false;
    target.click();
    return !!(await waitFor(() => location.pathname === "/", 6000));
  };
  const homeShelves = () =>
    $$("ytmusic-browse-response ytmusic-carousel-shelf-renderer, ytmusic-browse-response ytmusic-shelf-renderer").filter(
      (e) => e.offsetParent !== null
    );
  const loadHome = async (opts) => {
    opts = opts || {};
    if (!(await goHome())) return reply("home", { error: t("y.homeUnavailable") });
    if (typeof opts.chip === "number") {
      const c = $$("ytmusic-browse-response ytmusic-chip-cloud-chip-renderer")[opts.chip];
      if (c) {
        ($("a, yt-formatted-string", c) || c).click();
        await sleep(1500);
      }
    }
    await waitFor(() => homeShelves().length, 8000);
    if (opts.more) {
      // Home shelves load lazily on scroll: pull a few continuations.
      const scroller = document.scrollingElement || document.documentElement;
      for (let k = 0; k < 3; k++) {
        const n = homeShelves().length;
        scroller.scrollTop = scroller.scrollHeight;
        await waitFor(() => homeShelves().length > n, 1500);
      }
      scroller.scrollTop = 0;
    }
    await sleep(250);
    homeRefs = [];
    const chips = $$("ytmusic-browse-response ytmusic-chip-cloud-chip-renderer")
      .map((c, i) => ({ i, title: text(c), on: c.hasAttribute("is-selected") || c.getAttribute("aria-selected") === "true" }))
      .filter((c) => c.title);
    const shelves = [];
    for (const shelf of homeShelves()) {
      const head = $("ytmusic-carousel-shelf-basic-header-renderer, .header", shelf);
      const title = text($("h2 .title, .title", head)) || text($("h2", shelf));
      const strap = text($(".strapline", head));
      const items = [];
      for (const it of $$("ytmusic-two-row-item-renderer, ytmusic-responsive-list-item-renderer", shelf)) {
        if (items.length >= 24) break;
        const two = it.tagName.toLowerCase() === "ytmusic-two-row-item-renderer";
        const t = two ? text($(".title", it)) : text($(".title-column .title, .title", it));
        if (!t) continue;
        homeRefs.push(it);
        const data = dataOf(it);
        const ratio = (it.getAttribute("aspect-ratio") || "") + " " + ((data && data.aspectRatio) || "");
        const thumbData = data && (data.thumbnailRenderer || data.thumbnail);
        items.push({
          kind: two ? "card" : "row",
          i: homeRefs.length - 1,
          title: t,
          subtitle: two
            ? text($(".subtitle", it))
            : $$(".secondary-flex-columns yt-formatted-string", it).map(text).filter(Boolean).join(" · "),
          thumb: thumbFromData(thumbData) || bestThumb($("img", it)),
          wide: /16_9/i.test(ratio),
          round: /CROP_CIRCLE/.test(JSON.stringify(thumbData || {})),
        });
      }
      if (title && items.length) shelves.push({ title, strap, items });
    }
    reply("home", { chips, shelves });
  };

  const REFS = { search: () => searchRefs, home: () => homeRefs };
  const refOf = (arg) => {
    const list = arg && REFS[arg.src] ? REFS[arg.src]() : null;
    const el = list && list[arg.i];
    return el && el.isConnected ? el : null;
  };

  const playRef = async (el) => {
    if (!el) return;
    if (clickIn(el, "ytmusic-item-thumbnail-overlay-renderer ytmusic-play-button-renderer", "ytmusic-play-button-renderer")) return;
    const link = $("a[href]", el);
    if (link) {
      link.click();
      playHeader();
    }
  };

  // ---------------------------------------------------------------- playlists
  const playPlaylist = async (id, shuffle) => {
    // Navigate inside the SPA through the guide entry when possible (no full reload).
    const entry = guideEntries().find((g) => g.browseId === "VL" + id);
    const onPage = () => location.pathname === "/playlist" && location.search.includes("list=" + id);
    if (!onPage()) {
      const target = entry && ($("tp-yt-paper-item", entry.el) || entry.el);
      if (!target) {
        location.href = `/watch?list=${encodeURIComponent(id)}`;
        return;
      }
      target.click();
      if (!(await waitFor(onPage))) {
        location.href = `/playlist?list=${encodeURIComponent(id)}`;
        return;
      }
    }
    if (shuffle) {
      const header = await waitFor(() => $("ytmusic-responsive-header-renderer, ytmusic-detail-header-renderer"));
      await sleep(400);
      const btn = header && $$("button", header).find((b) =>
        /shuffle|aléatoire|aleatori|zufall|随机/i.test(b.getAttribute("aria-label") || b.textContent || "")
      );
      if (btn) return btn.click();
    }
    playHeader();
  };

  // ---------------------------------------------------------------- commands
  const exec = (cmd, arg) => {
    const p = player();
    const v = video();
    const b = bar();
    switch (cmd) {
      case "toggle":
        if (!clickIn(b, "#play-pause-button")) v && (v.paused ? v.play() : v.pause());
        break;
      case "pause":
        if (v && !v.paused) clickIn(b, "#play-pause-button") || v.pause();
        break;
      case "next":
        if (!clickIn(b, ".next-button")) p && p.nextVideo && p.nextVideo();
        break;
      case "prev":
        if (!clickIn(b, ".previous-button")) p && p.previousVideo && p.previousVideo();
        break;
      case "seek":
        if (typeof arg === "number") {
          if (p && p.seekTo) p.seekTo(Math.max(0, arg), true);
          else if (v) v.currentTime = arg;
          setTimeout(() => push(false), 50);
        }
        break;
      case "seekBy":
        if (typeof arg === "number" && v) exec("seek", trackTime(p, v) + arg);
        break;
      case "volume":
        if (typeof arg === "number" && p && p.setVolume) {
          const vol = Math.max(0, Math.min(100, Math.round(arg)));
          p.setVolume(vol);
          if (vol > 0 && p.isMuted && p.isMuted()) p.unMute();
          const slider = $("#volume-slider", b);
          if (slider) slider.value = vol;
        }
        break;
      case "mute":
        if (p && p.isMuted) p.isMuted() ? p.unMute() : p.mute();
        break;
      case "rate":
        if (typeof arg === "number" && v) v.playbackRate = Math.max(0.25, Math.min(2, arg));
        break;
      case "like":
        clickIn(b, "ytmusic-like-button-renderer #button-shape-like button", "ytmusic-like-button-renderer .like");
        break;
      case "dislike":
        clickIn(b, "ytmusic-like-button-renderer #button-shape-dislike button", "ytmusic-like-button-renderer .dislike");
        break;
      case "repeat":
        clickIn(b, ".repeat");
        break;
      case "shuffle":
        clickIn(b, ".shuffle");
        break;
      case "radio":
        menuAction(b, MENU_PATTERNS.radio);
        break;
      case "playlist":
        if (arg && typeof arg.id === "string") playPlaylist(arg.id, !!arg.shuffle);
        break;
      case "watchQueue":
        watchQueue = !!arg;
        if (watchQueue) {
          lastQueueJson = "";
          lastQueueAt = 0;
        }
        break;
      case "queuePlay": {
        const el = queueEls()[arg];
        if (el) clickIn(el, "ytmusic-play-button-renderer", ".song-info") || el.click();
        break;
      }
      case "queueRemove": {
        const el = queueEls()[arg];
        if (el) menuAction(el, MENU_PATTERNS.remove).then(() => setTimeout(() => push(false), 300));
        break;
      }
      case "queuePlayNext": {
        const el = queueEls()[arg];
        if (el) menuAction(el, MENU_PATTERNS.playNext);
        break;
      }
      case "lyrics":
        getLyrics();
        break;
      case "search":
        search(arg);
        break;
      case "home":
        loadHome(arg);
        break;
      case "refPlay":
        playRef(refOf(arg));
        break;
      case "refPlayNext":
      case "refAddQueue": {
        const el = refOf(arg);
        const next = cmd === "refPlayNext";
        if (!el) reply("toast", { text: t("y.itemGone") });
        else
          menuAction(el, next ? MENU_PATTERNS.playNext : MENU_PATTERNS.addQueue).then((ok) =>
            reply("toast", { text: ok ? (next ? t("c.willPlayNext") : t("c.addedQueue")) : t("y.actionUnavailable") })
          );
        break;
      }
    }
    setTimeout(() => push(false), 120);
  };


  // ---------------------------------------------------------------- settings dialog
  const settingsStyle = document.createElement("style");
  settingsStyle.textContent = `
    #cm-settings { position: fixed; inset: 0; z-index: 2147483100; display: grid; place-items: center; padding: 24px;
      background: rgba(0,0,0,.55); backdrop-filter: blur(6px); opacity: 0; pointer-events: none; transition: opacity .18s ease;
      font-family: "Segoe UI Variable Text", "Segoe UI", Roboto, system-ui, sans-serif; color: #f1f1f1; -webkit-user-select: none; user-select: none; }
    #cm-settings.open { opacity: 1; pointer-events: auto; }
    #cm-settings * { box-sizing: border-box; }
    #cm-settings button { font: inherit; color: inherit; border: 0; background: none; cursor: pointer; }
    #cm-settings svg { width: 100%; height: 100%; fill: currentColor; display: block; }
    #cm-settings .cms-dialog { width: min(820px, 100%); height: min(580px, 100%); display: grid; grid-template-columns: 220px 1fr;
      background: #161618; border: 1px solid rgba(255,255,255,.08); border-radius: 16px; overflow: hidden;
      box-shadow: 0 30px 80px rgba(0,0,0,.6); transform: translateY(10px) scale(.985); transition: transform .22s cubic-bezier(.2,.8,.2,1); }
    #cm-settings.open .cms-dialog { transform: none; }
    #cm-settings .cms-cta { display: flex; justify-content: flex-end; gap: 8px; padding: 12px 22px 16px; border-top: 1px solid rgba(255,255,255,.06); }
    #cm-settings .cms-cta button { display: inline-flex; align-items: center; gap: 7px; padding: 8px 14px; border-radius: 18px; font-size: 13px; font-weight: 600; background: rgba(255,255,255,.08); color: #fff; }
    #cm-settings .cms-cta button:hover { background: rgba(255,255,255,.16); }
    #cm-settings .cms-cta svg { width: 16px; height: 16px; fill: currentColor; }
    #cm-settings .cms-cta-star svg { fill: #f5c518; }
    #cm-settings .cms-cta-support { background: #ff4e45 !important; }
    #cm-settings .cms-cta-support:hover { background: #ff6a62 !important; }
    #cm-settings .cms-side { background: #111113; padding: 18px 10px; display: flex; flex-direction: column; gap: 2px; border-right: 1px solid rgba(255,255,255,.06); }
    #cm-settings .cms-brand { display: flex; align-items: center; gap: 10px; padding: 4px 10px 18px; }
    #cm-settings .cms-logo { width: 34px; height: 34px; border-radius: 50%; padding: 0; color: #fff; background: #ff0000; flex: none; }
    #cm-settings .cms-logo svg { width: 100%; height: 100%; fill: #fff; fill-rule: evenodd; }
    #cm-settings .cms-brand b { display: block; font-size: 15px; }
    #cm-settings .cms-brand span { font-size: 12px; color: rgba(255,255,255,.5); }
    #cm-settings .cms-nav { display: flex; align-items: center; gap: 12px; padding: 9px 12px; border-radius: 8px; font-size: 14px; color: rgba(255,255,255,.72); text-align: left; }
    #cm-settings .cms-nav svg { width: 18px; height: 18px; flex: none; }
    #cm-settings .cms-nav:hover { background: rgba(255,255,255,.06); color: #fff; }
    #cm-settings .cms-nav.on { background: rgba(255,255,255,.1); color: #fff; font-weight: 600; }
    #cm-settings .cms-main { display: flex; flex-direction: column; min-width: 0; min-height: 0; }
    #cm-settings .cms-head { display: flex; align-items: center; justify-content: space-between; padding: 18px 18px 6px 28px; }
    #cm-settings .cms-head h2 { margin: 0; font-size: 20px; font-weight: 700; }
    #cm-settings .cms-x { width: 34px; height: 34px; border-radius: 50%; padding: 8px; color: rgba(255,255,255,.7); }
    #cm-settings .cms-x:hover { background: rgba(255,255,255,.08); color: #fff; }
    #cm-settings .cms-body { flex: 1; overflow-y: auto; padding: 8px 28px 28px; }
    #cm-settings .cms-group { margin-top: 16px; }
    #cm-settings .cms-gt { font-size: 12px; font-weight: 700; color: rgba(255,255,255,.5); text-transform: uppercase; letter-spacing: .06em; margin: 0 0 8px 2px; }
    #cm-settings .cms-card { background: rgba(255,255,255,.035); border: 1px solid rgba(255,255,255,.06); border-radius: 12px; overflow: hidden; }
    #cm-settings .cms-row { display: flex; align-items: center; gap: 16px; padding: 14px 16px; min-height: 62px; }
    #cm-settings .cms-row + .cms-row { border-top: 1px solid rgba(255,255,255,.06); }
    #cm-settings .cms-row.click { cursor: pointer; }
    #cm-settings .cms-row.click:hover { background: rgba(255,255,255,.04); }
    #cm-settings .cms-txt { flex: 1; min-width: 0; }
    #cm-settings .cms-t { font-size: 14px; font-weight: 500; }
    #cm-settings .cms-d { font-size: 12.5px; color: rgba(255,255,255,.55); margin-top: 2px; line-height: 1.4; }
    #cm-settings .cms-sw { width: 40px; height: 22px; border-radius: 11px; background: rgba(255,255,255,.18); position: relative; flex: none; transition: background .2s; }
    #cm-settings .cms-sw::after { content: ""; position: absolute; top: 3px; left: 3px; width: 16px; height: 16px; border-radius: 50%; background: #fff; transition: transform .2s cubic-bezier(.2,.8,.2,1); }
    #cm-settings .cms-sw.on { background: #ff4e45; }
    #cm-settings .cms-sw.on::after { transform: translateX(18px); }
    #cm-settings .cms-sw:disabled { opacity: .4; cursor: default; }
    #cm-settings .cms-seg { display: flex; gap: 2px; padding: 3px; border-radius: 10px; background: rgba(255,255,255,.07); flex: none; }
    #cm-settings .cms-seg button { padding: 6px 10px; border-radius: 7px; font-size: 12.5px; font-weight: 600; color: rgba(255,255,255,.65); }
    #cm-settings .cms-seg button:hover { color: #fff; }
    #cm-settings .cms-seg button.on { background: #f1f1f1; color: #111; }
    #cm-settings .cms-select { flex: none; min-width: 200px; height: 34px; padding: 0 10px; border-radius: 10px; border: 1px solid rgba(255,255,255,.12);
      background: rgba(255,255,255,.07); color: #f1f1f1; font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; outline: none; }
    #cm-settings .cms-select:hover { background: rgba(255,255,255,.1); }
    #cm-settings .cms-select:focus-visible { border-color: rgba(255,255,255,.4); }
    #cm-settings .cms-select option { background: #1c1c20; color: #f1f1f1; }
    #cm-settings .cms-btn { padding: 8px 14px; border-radius: 18px; font-size: 13px; font-weight: 600; background: rgba(255,255,255,.1); flex: none; white-space: nowrap; }
    #cm-settings .cms-btn:hover { background: rgba(255,255,255,.18); }
    #cm-settings .cms-btn.danger { color: #ff6b63; }
    #cm-settings .cms-btn.primary { background: #fff; color: #000; }
    #cm-settings .cms-btn.primary:hover { background: #e6e6e6; }
    #cm-settings .cms-btn.danger:hover { background: rgba(255,78,69,.16); }
    #cm-settings .cms-btn.primary { background: #f1f1f1; color: #111; }
    #cm-settings .cms-ico { width: 18px; height: 18px; color: rgba(255,255,255,.5); flex: none; }
    #cm-settings .cms-hero { display: flex; align-items: center; gap: 18px; padding: 22px; border-radius: 14px; margin-top: 12px;
      background: radial-gradient(120% 140% at 0% 0%, rgba(255,78,69,.25), transparent 60%), radial-gradient(120% 140% at 100% 100%, rgba(162,42,216,.25), transparent 60%), rgba(255,255,255,.03);
      border: 1px solid rgba(255,255,255,.07); }
    #cm-settings .cms-hero .cms-logo { width: 64px; height: 64px; border-radius: 50%; padding: 0; box-shadow: 0 10px 30px rgba(255,78,69,.3); }
    #cm-update { position: fixed; z-index: 2147483000; right: 20px; bottom: 96px; display: flex; align-items: center; gap: 12px;
      padding: 12px 12px 12px 14px; border-radius: 14px; background: rgba(28,28,32,.96); border: 1px solid rgba(255,255,255,.1);
      box-shadow: 0 16px 40px rgba(0,0,0,.5); color: #fff; font: 13px Roboto, Arial, sans-serif; backdrop-filter: blur(12px); max-width: 420px; }
    #cm-update .cmu-logo { width: 34px; height: 34px; border-radius: 50%; background: #f00; flex: none; }
    #cm-update .cmu-logo svg { width: 100%; height: 100%; fill: #fff; fill-rule: evenodd; }
    #cm-update .cmu-txt { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
    #cm-update .cmu-txt span { color: rgba(255,255,255,.6); font-size: 12px; }
    #cm-update .cmu-go { border: 0; border-radius: 999px; padding: 8px 14px; background: #fff; color: #000; font-weight: 600; cursor: pointer; white-space: nowrap; }
    #cm-update .cmu-x { border: 0; background: none; color: rgba(255,255,255,.6); width: 28px; height: 28px; border-radius: 50%; cursor: pointer; padding: 5px; }
    #cm-update .cmu-x:hover { background: rgba(255,255,255,.1); color: #fff; }
    #cm-update .cmu-x svg { width: 100%; height: 100%; fill: currentColor; }
    #cm-settings .cms-hero h3 { margin: 0; font-size: 22px; }
    #cm-settings .cms-hero p { margin: 4px 0 0; color: rgba(255,255,255,.6); font-size: 13px; line-height: 1.5; }
    #cm-settings .cms-kv { display: grid; grid-template-columns: auto 1fr; gap: 0; }
    #cm-settings .cms-kv > div { padding: 11px 16px; font-size: 13px; border-top: 1px solid rgba(255,255,255,.06); }
    #cm-settings .cms-kv > div:nth-child(-n+2) { border-top: 0; }
    #cm-settings .cms-kv .k { color: rgba(255,255,255,.55); }
    #cm-settings .cms-kv .v { text-align: right; font-family: ui-monospace, Consolas, monospace; font-size: 12px; -webkit-user-select: text; user-select: text; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    #cm-settings .cms-keys { display: grid; grid-template-columns: 1fr auto; }
    #cm-settings .cms-keys > div { padding: 10px 16px; font-size: 13px; border-top: 1px solid rgba(255,255,255,.06); }
    #cm-settings .cms-keys > div:nth-child(-n+2) { border-top: 0; }
    #cm-settings .cms-keys kbd { font: 12px ui-monospace, Consolas, monospace; padding: 2px 7px; border-radius: 5px; background: rgba(255,255,255,.1); border: 1px solid rgba(255,255,255,.14); margin-left: 4px; }
    #cm-settings .cms-foot { color: rgba(255,255,255,.4); font-size: 12px; text-align: center; margin-top: 22px; }
    @media (max-width: 700px) { #cm-settings .cms-dialog { grid-template-columns: 64px 1fr; } #cm-settings .cms-nav span, #cm-settings .cms-brand div { display: none; } #cm-settings .cms-nav { justify-content: center; } }
  `;
  const el = (tag, props, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v == null || v === false) continue;
      if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else if (k === "class") n.className = v;
      else n.setAttribute(k, v === true ? "" : v);
    }
    for (const kid of kids.flat()) if (kid != null && kid !== false) n.append(kid);
    return n;
  };
  const ico = (name) => icon(name);

  let settingsRoot = null;
  let settingsSnap = null;
  let settingsSection = "general";
  const SECTIONS = [
    ["general", "y.secGeneral", "system"],
    ["pip", "c.miniPlayer", "pip"],
    ["display", "y.secDisplay", "display"],
    ["keys", "y.secKeys", "keyboard"],
    ["advanced", "y.secAdvanced", "tools"],
    ["about", "y.secAbout", "info"],
  ];

  const setSetting = async (patch) => {
    const snap = await invoke("set_settings", { patch });
    if (snap) {
      settingsSnap = snap;
      renderSettings();
    }
  };
  const toggleRow = (title, desc, key, opts) => {
    opts = opts || {};
    const on = key === "autostart" ? !!settingsSnap.autostart : !!settingsSnap.settings[key];
    const sw = el("button", { class: "cms-sw" + (on ? " on" : ""), role: "switch", "aria-checked": String(on), disabled: opts.disabled || null });
    return el("div", { class: "cms-row click", onclick: () => !opts.disabled && setSetting({ [key]: !on }) },
      el("div", { class: "cms-txt" }, el("div", { class: "cms-t" }, title), desc ? el("div", { class: "cms-d" }, desc) : null), sw);
  };
  const actionRow = (title, desc, label, onClick, cls) =>
    el("div", { class: "cms-row" },
      el("div", { class: "cms-txt" }, el("div", { class: "cms-t" }, title), desc ? el("div", { class: "cms-d" }, desc) : null),
      el("button", { class: "cms-btn " + (cls || ""), onclick: onClick }, label));
  const group = (title, ...rows) => el("div", { class: "cms-group" }, title ? el("div", { class: "cms-gt" }, title) : null, el("div", { class: "cms-card" }, ...rows));
  const linkRow = (title, desc, url) =>
    el("div", { class: "cms-row click", onclick: () => invoke("open_url", { url }) },
      el("div", { class: "cms-txt" }, el("div", { class: "cms-t" }, title), el("div", { class: "cms-d" }, desc)),
      el("div", { class: "cms-ico" }, ico("ext")));

  const langRow = () => {
    const cur = (settingsSnap.settings && settingsSnap.settings.language) || "auto";
    const detected = I18N ? I18N.NAMES[I18N.resolve(settingsSnap.detectedLang || settingsSnap.lang || navigator.language)] : "";
    const opts = [["auto", t("c.auto", { name: detected })]].concat(I18N ? I18N.LANGS.map((c) => [c, I18N.NAMES[c]]) : []);
    const sel = el("select", { class: "cms-select", "aria-label": t("c.language"), onchange: (e) => setSetting({ language: e.target.value }) },
      opts.map(([v, label]) => el("option", { value: v, selected: v === cur }, label)));
    return el("div", { class: "cms-row" },
      el("div", { class: "cms-txt" }, el("div", { class: "cms-t" }, t("c.language")), el("div", { class: "cms-d" }, t("c.languageDesc"))),
      sel);
  };

  // ---------------------------------------------------------------- updates
  let upd = { state: "idle", info: null, pct: 0, error: "" };
  const checkUpdate = async () => {
    upd = { state: "checking", info: null, pct: 0, error: "" }; renderSettings();
    try {
      const info = await invoke("check_update");
      upd = { state: info && info.available ? "available" : "uptodate", info, pct: 0, error: "" };
    } catch (e) { upd = { state: "error", info: null, pct: 0, error: String(e || t("y.error")) }; }
    renderSettings(); renderUpdateBanner();
  };
  const installUpdate = async () => {
    upd.state = "installing"; upd.pct = 0; renderSettings(); renderUpdateBanner();
    try { await invoke("install_update"); }
    catch (e) { upd.state = "error"; upd.error = String(e || t("y.error")); renderSettings(); renderUpdateBanner(); }
  };
  const updateRow = () => {
    const txt = {
      idle: t("y.uIdle"),
      checking: t("y.uChecking"),
      uptodate: t("y.uUpToDate"),
      available: upd.info ? t("y.uAvailable", { v: upd.info.version }) : "",
      installing: t("y.uInstalling", { pct: upd.pct }),
      error: t("y.uFailed", { e: upd.error }),
    }[upd.state];
    if (upd.state === "available") return actionRow(t("y.uAvailTitle"), txt, t("y.uInstall"), installUpdate, "primary");
    return actionRow(t("y.uCheck"), txt, upd.state === "checking" || upd.state === "installing" ? "…" : t("y.uCheckBtn"), () => upd.state !== "checking" && upd.state !== "installing" && checkUpdate());
  };
  let bannerEl = null;
  function renderUpdateBanner() {
    const show = upd.state === "available" || upd.state === "installing";
    if (!show) { if (bannerEl) bannerEl.remove(); bannerEl = null; return; }
    if (!bannerEl) {
      if (!settingsStyle.isConnected) (document.head || document.documentElement).appendChild(settingsStyle);
      bannerEl = el("div", { id: "cm-update" });
      document.body.appendChild(bannerEl);
    }
    const v = upd.info ? upd.info.version : "";
    bannerEl.replaceChildren(
      el("div", { class: "cmu-logo" }, ico("ytm")),
      el("div", { class: "cmu-txt" }, el("b", {}, upd.state === "installing" ? t("y.bInstalling", { v, pct: upd.pct }) : t("y.bNew", { v })),
        el("span", {}, upd.state === "installing" ? t("y.bRestart") : t("y.bInstallNow"))),
      upd.state === "installing" ? null : el("button", { class: "cmu-go", onclick: installUpdate }, t("y.bUpdate")),
      upd.state === "installing" ? null : el("button", { class: "cmu-x", title: t("y.bLater"), onclick: () => { bannerEl.remove(); bannerEl = null; } }, ico("close")));
  }

  const webviewVersion = () => {
    const m = navigator.userAgent.match(/Edg\/([\d.]+)/);
    return m ? m[1] : "—";
  };

  const sectionBody = () => {
    const st = settingsSnap.settings;
    const about = settingsSnap.about || {};
    switch (settingsSection) {
      case "general":
        return [
          group(t("c.language"), langRow()),
          group(t("y.startup"),
            toggleRow(t("y.autostart"), t("y.autostartDesc"), "autostart"),
            toggleRow(t("y.startMin"), t("y.startMinDesc"), "startMinimized", { disabled: !settingsSnap.autostart })),
          group(t("y.closing"),
            toggleRow(t("y.closeTray"), t("y.closeTrayDesc"), "closeToTray")),
        ];
      case "pip":
        return [
          group(t("y.behavior"),
            toggleRow(t("c.minToPip"), t("y.minToPipDesc"), "minimizeToPip"),
            toggleRow(t("y.hideMain"), t("y.hideMainDesc"), "hideMainInPip")),
          group(t("c.miniPlayer"),
            actionRow(t("y.openPip"), t("y.openPipDesc"), t("c.open"), () => { closeSettings(); invoke("pip_toggle"); }, "primary")),
          el("div", { class: "cms-foot" }, t("y.pipFoot")),
        ];
      case "display": {
        const zooms = [0.8, 0.9, 1, 1.1, 1.25, 1.5];
        return [
          group(t("y.interface"),
            el("div", { class: "cms-row" },
              el("div", { class: "cms-txt" }, el("div", { class: "cms-t" }, t("y.zoom")), el("div", { class: "cms-d" }, t("y.zoomDesc"))),
              el("div", { class: "cms-seg" }, zooms.map((z) => el("button", { class: Math.abs(st.zoom - z) < 0.01 ? "on" : "", onclick: () => setSetting({ zoom: z }) }, Math.round(z * 100) + "%"))))),
        ];
      }
      case "keys": {
        const keys = [
          [t("c.miniPlayer"), ["Ctrl", "Alt", "P"]],
          [t("c.settings"), ["Ctrl", ","]],
          [t("y.kCloseWin"), [t("c.esc")]],
          [t("y.kPlayPause"), [t("c.space")]],
          [t("y.kSearch"), ["/"]],
          [t("y.kMedia"), ["⏯", "⏭", "⏮"]],
        ];
        return [group(t("c.application"),
          el("div", { class: "cms-keys" }, keys.flatMap(([d, k]) => [el("div", {}, d), el("div", {}, ...k.map((x) => el("kbd", {}, x)))])))];
      }
      case "advanced":
        return [
          group(t("y.page"),
            actionRow(t("y.reload"), t("y.reloadDesc"), t("y.reloadBtn"), () => { closeSettings(); invoke("reload_main"); }),
            actionRow(t("y.configDir"), about.configDir || "", t("c.open"), () => invoke("open_config_dir"))),
          group(t("y.privacy"),
            toggleRow(t("y.telemetry"), t("y.telemetryDesc"), "telemetry")),
          group(t("y.data"),
            actionRow(t("y.reset"), t("y.resetDesc"), t("y.resetBtn"), () => {
              if (confirm(t("y.resetConfirm"))) { closeSettings(); invoke("clear_data"); }
            }, "danger")),
          group(t("c.application"),
            actionRow(t("y.quit"), t("y.quitDesc"), t("y.quitBtn"), () => invoke("app_quit"), "danger")),
        ];
      case "about":
        return [
          el("div", { class: "cms-hero" },
            el("div", { class: "cms-logo" }, ico("ytm")),
            el("div", {}, el("h3", {}, about.name || "YouTube Music"),
              el("p", {}, t("y.aboutDesc")))),
          group(t("y.versions"),
            el("div", { class: "cms-kv" },
              el("div", { class: "k" }, t("c.application")), el("div", { class: "v" }, about.version || "—"),
              el("div", { class: "k" }, "Tauri"), el("div", { class: "v" }, about.tauri || "—"),
              el("div", { class: "k" }, "WebView2"), el("div", { class: "v" }, webviewVersion()),
              el("div", { class: "k" }, t("y.platform")), el("div", { class: "v" }, navigator.platform || "—"))),
          group(t("y.updates"),
            toggleRow(t("y.autoUpdate"), t("y.autoUpdateDesc"), "autoUpdate"),
            updateRow()),
          group(t("y.links"),
            linkRow(t("y.source"), t("y.sourceDesc"), about.repo || "https://github.com"),
            linkRow(t("y.issue"), t("y.issueDesc"), (about.repo || "https://github.com") + "/issues"),
            linkRow(t("y.star"), t("y.starTip"), about.repo || "https://github.com"),
            linkRow(t("y.support"), t("y.supportTip"), SUPPORT_URL),
            linkRow("YouTube Music", t("y.openBrowser"), "https://music.youtube.com")),
          el("div", { class: "cms-foot" }, t("y.foot")),
        ];
    }
    return [];
  };

  function renderSettings() {
    if (!settingsRoot || !settingsSnap) return;
    const star = settingsRoot.querySelector(".cms-cta-star"), sup = settingsRoot.querySelector(".cms-cta-support");
    star.lastChild.textContent = t("y.star"); star.title = t("y.starTip");
    sup.lastChild.textContent = t("y.support"); sup.title = t("y.supportTip");
    const body = settingsRoot.querySelector(".cms-body");
    const keep = body.scrollTop;
    for (const b of settingsRoot.querySelectorAll(".cms-nav")) b.classList.toggle("on", b.dataset.id === settingsSection);
    settingsRoot.querySelector(".cms-head h2").textContent = t(SECTIONS.find((x) => x[0] === settingsSection)[1]);
    for (const b of settingsRoot.querySelectorAll(".cms-nav")) b.lastChild.textContent = t(SECTIONS.find((x) => x[0] === b.dataset.id)[1]);
    settingsRoot.querySelector(".cms-dialog").setAttribute("aria-label", t("c.settings"));
    settingsRoot.querySelector(".cms-brand span").textContent = t("c.settings");
    settingsRoot.querySelector(".cms-x").title = t("y.closeEsc");
    body.replaceChildren(...sectionBody());
    body.scrollTop = keep;
  }

  function buildSettings() {
    if (!settingsStyle.isConnected) (document.head || document.documentElement).appendChild(settingsStyle);
    settingsRoot = el("div", { id: "cm-settings", onmousedown: (e) => { if (e.target === settingsRoot) closeSettings(); } },
      el("div", { class: "cms-dialog", role: "dialog", "aria-label": t("c.settings") },
        el("nav", { class: "cms-side" },
          el("div", { class: "cms-brand" }, el("div", { class: "cms-logo" }, ico("ytm")), el("div", {}, el("b", {}, "YouTube Music"), el("span", {}, t("c.settings")))),
          SECTIONS.map(([id, label, ic]) => el("button", { class: "cms-nav", "data-id": id, onclick: () => { settingsSection = id; settingsRoot.querySelector(".cms-body").scrollTop = 0; renderSettings(); } }, ico(ic), el("span", {}, t(label))))),
        el("section", { class: "cms-main" },
          el("div", { class: "cms-head" }, el("h2", {}, ""), el("button", { class: "cms-x", title: t("y.closeEsc"), onclick: () => closeSettings() }, ico("close"))),
          el("div", { class: "cms-body" }),
          el("div", { class: "cms-cta" },
            el("button", { class: "cms-cta-star", onclick: () => invoke("open_url", { url: (settingsSnap && settingsSnap.about && settingsSnap.about.repo) || REPO_URL }) }, ico("star"), el("span", {})),
            el("button", { class: "cms-cta-support", onclick: () => invoke("open_url", { url: SUPPORT_URL }) }, ico("heart"), el("span", {}))))));
    document.body.appendChild(settingsRoot);
  }

  async function openSettings(section) {
    if (!document.body) return;
    if (!settingsRoot) buildSettings();
    if (section) settingsSection = section;
    settingsSnap = (await invoke("get_settings")) || settingsSnap || { settings: {}, about: {} };
    applySnapLang(settingsSnap);
    renderSettings();
    requestAnimationFrame(() => settingsRoot.classList.add("open"));
    gearBtn.classList.add("cm-on");
  }
  function closeSettings() {
    if (!settingsRoot) return;
    settingsRoot.classList.remove("open");
    gearBtn.classList.remove("cm-on");
  }

  // ---------------------------------------------------------------- language
  // Effective language comes from the backend snapshot (snap.lang). We report the
  // YouTube Music page language so "auto" can follow it.
  function applySnapLang(snap) {
    if (!snap || !snap.lang || !I18N) return;
    const next = I18N.LANGS.includes(snap.lang) ? snap.lang : I18N.resolve(snap.lang);
    if (next === lang) return;
    lang = next;
    applyCaptionTitles();
    lastPlaylistsJson = "";
    if (bannerEl) renderUpdateBanner();
    if (settingsRoot && settingsRoot.classList.contains("open")) renderSettings();
  }
  const pageLang = () => {
    let hl = "";
    try { hl = (window.ytcfg && window.ytcfg.get && window.ytcfg.get("HL")) || ""; } catch (_) {}
    return String(hl || document.documentElement.getAttribute("lang") || "").trim();
  };
  let reportedLang = "";
  const detectLang = () => {
    const code = pageLang();
    if (!code || code === reportedLang) return;
    reportedLang = code;
    invoke("set_detected_lang", { lang: code });
  };
  setTimeout(detectLang, 1500);
  setInterval(detectLang, 5000);
  invoke("get_settings").then((snap) => {
    if (!snap) return;
    if (!settingsSnap) settingsSnap = snap;
    applySnapLang(snap);
  });

  window.__ytMusic = {
    exec,
    openSettings: () => openSettings(),
    onSettings(snap) {
      settingsSnap = snap;
      applySnapLang(snap);
      if (settingsRoot && settingsRoot.classList.contains("open")) renderSettings();
    },
    setPip(open) {
      pipOpen = !!open;
      pipBtn.classList.toggle("cm-on", pipOpen);
      if (!pipOpen) watchQueue = false;
      if (pipOpen) push(true);
    },
    onUpdate(info) {
      if (upd.state === "installing") return;
      upd = { state: "available", info, pct: 0, error: "" };
      renderUpdateBanner();
      if (settingsRoot && settingsRoot.classList.contains("open")) renderSettings();
    },
    onUpdateProgress(pct) {
      upd.pct = pct;
      renderUpdateBanner();
      if (settingsRoot && settingsRoot.classList.contains("open")) renderSettings();
    },
    setMaximized(max) {
      document.documentElement.classList.toggle("cm-maximized", !!max);
      const svg = maxBtn.firstChild;
      if (svg) svg.firstChild.setAttribute("d", max ? ICONS.restore : ICONS.max);
      isMaximized = !!max;
      maxBtn.title = max ? t("y.restore") : t("y.maximize");
    },
  };
})();
