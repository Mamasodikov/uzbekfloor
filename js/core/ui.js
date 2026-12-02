/* ═══════════════════════════════════════════════════════════════
   UI — info panel, about panel, loading screen, toolbar buttons
   ═══════════════════════════════════════════════════════════════ */
(function () {
  const KF = window.KF;
  const $ = (id) => document.getElementById(id);

  // ───────────── Link buttons ─────────────
  // Icons are fixed markup (trusted); labels and hrefs come from block data
  // and are only ever set through textContent / href.
  const ICONS = {
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" stroke="none"/>',
    youtube: '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.5v5l4.5-2.5z" fill="currentColor" stroke="none"/>',
    telegram: '<path d="M21 4 3 11l6 2.2L11 20l3.2-4.1L19 20z"/><path d="m9 13.2 7-5.2"/>',
    link: '<path d="M14 4h6v6"/><path d="M20 4 11 13"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    soundOn: '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 9a4 4 0 0 1 0 6"/><path d="M18.5 6.5a7.5 7.5 0 0 1 0 11"/>',
    soundOff: '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="m16 9 5 6"/><path d="m21 9-5 6"/>',
    chain: '<path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1"/><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1"/>',
  };
  const NETWORK_LABELS = { instagram: "Instagram", youtube: "YouTube", telegram: "Telegram" };

  function iconSvg(type) {
    const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("aria-hidden", "true");
    icon.innerHTML = ICONS[type] || ICONS.link;
    return icon;
  }

  function labelSpan(text) {
    const span = document.createElement("span");
    span.textContent = text;
    return span;
  }

  /** One <a> button. kind: "cta" (gold, primary) or "social" (outline). */
  function linkButton({ type = "link", href, label }, kind) {
    const a = document.createElement("a");
    a.className = kind;
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener";
    a.append(iconSvg(type), labelSpan(label || NETWORK_LABELS[type] || href));
    return a;
  }

  // ───────────── Room link: …/#B2 and its copy button ─────────────
  const COPY_LABEL = "Xona linki", COPY_HINT = "Xona linkini nusxalash";
  const COPIED = "Nusxalandi!", COPY_FAILED = "Nusxalab bo‘lmadi";
  const COPY_RESET_MS = 1800;

  // Public home of the floor: room links always point here, even when the page is opened
  // from a Vercel preview URL or the claude.ai artifact. Change it when a custom domain is added.
  const SITE_URL = "https://uzbekfloor.vercel.app/";

  /** Shareable link of one room; opening it centres the floor on that room (see main.js). */
  const blockUrl = (blockId) => `${SITE_URL}#${blockId}`;

  /** Old-style copy for frames where the async Clipboard API is not allowed. */
  function legacyCopy(text) {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.cssText = "position:fixed;top:0;left:0;opacity:0";
    document.body.append(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);   // rejects when the page may not use the clipboard
      return true;
    } catch {
      return legacyCopy(text);
    }
  }

  /** Dashed gold button that copies the room link and confirms on its own label for a moment. */
  function copyButton(blockId) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "room-link";
    btn.title = COPY_HINT;
    const text = labelSpan(COPY_LABEL);
    btn.append(iconSvg("chain"), text);
    btn.addEventListener("click", async () => {
      const ok = await copyText(blockUrl(blockId));
      text.textContent = ok ? COPIED : COPY_FAILED;
      btn.classList.toggle("done", ok);
      setTimeout(() => {
        text.textContent = COPY_LABEL;
        btn.classList.remove("done");
      }, COPY_RESET_MS);
    });
    return btn;
  }

  // ───────────── Plot ids, prices & Telegram drafts ─────────────
  /** Replaces "{id}" and "{price}" in block copy with the plot's id ("C2") and price ("$50"). */
  function fillPlot(str, plot) {
    if (!str) return str;
    let out = str;
    if (plot.id) out = out.replaceAll("{id}", plot.id);
    if (plot.price) out = out.replaceAll("{price}", `$${plot.price}`);
    return out;
  }

  /** A link with `draft` opens Telegram with that message prefilled: t.me/<user>?text=<draft>. */
  function withDraft(link, plot) {
    if (!link.draft) return link;
    const text = encodeURIComponent(fillPlot(link.draft, plot));
    return { ...link, href: `${link.href}${link.href.includes("?") ? "&" : "?"}text=${text}` };
  }

  // ───────────── Stat tiles (about panel) ─────────────
  /** One small tile: a big number over a short label. */
  function statTile({ value, label }) {
    const tile = document.createElement("div");
    tile.className = "stat";
    const num = document.createElement("strong");
    num.textContent = value;
    tile.append(num, labelSpan(label));
    return tile;
  }

  // ───────────── Info panel ─────────────
  /**
   * @param {string} blockTitle  shown as the eyebrow
   * @param {object} hs          hotspot: { title, text, stats?, links? } — "{id}" / "{price}" in them are the plot's
   * @param {Array}  [socials]   block-level artist links, shown on every hotspot of the block
   * @param {{id?: string, price?: number}} [plot]  the plot: id ("C2") is appended to the eyebrow
   */
  function showPanel(blockTitle, hs, socials = [], plot = {}) {
    const blockId = plot.id || null;
    $("panel-block").textContent = blockId ? `${blockTitle} · #${blockId}` : blockTitle;
    $("panel-title").textContent = fillPlot(hs.title, plot);
    $("panel-text").textContent = fillPlot(hs.text, plot);
    const stats = $("panel-stats");
    stats.replaceChildren(...(hs.stats || []).map(statTile));
    stats.hidden = stats.childElementCount === 0;
    const row = $("panel-links");
    row.replaceChildren(
      ...(hs.links || []).map((l) => linkButton(withDraft(l, plot), "cta")),
      ...socials.map((l) => linkButton(l, "social")),
      ...(blockId ? [copyButton(blockId)] : []),
    );
    row.hidden = row.childElementCount === 0;
    $("panel").hidden = false;
  }
  function hidePanel() {
    $("panel").hidden = true;
  }

  // ───────────── About (brand button) ─────────────
  // Copy for the project info panel opened from the "UZBEK FLOOR" title.
  const ABOUT = {
    eyebrow: "Loyiha haqida",
    title: "UZBEK FLOOR",
    stats: (built, free) => [
      { value: built, label: "xona qurilgan" },
      { value: free, label: "joy bo‘sh" },
    ],
    text:
      "O‘zbek san’atkorlari va bloggerlarining jonli izometrik maydoni. " +
      "Har bir blok — bitta sahna: qahramonlarni bosing, ular haqida o‘qing va ijtimoiy tarmoqlariga o‘ting. " +
      "Bu yer faqat mashhurlar uchun emas — oddiy inson ham o‘z blokini ochib, oilasi, do‘stlari, " +
      "kichik biznesi yoki sevimli mashg‘ulotini shu maydonga olib chiqishi mumkin. " +
      "Narx markaziy xonalardan uzoqlashgan sari arzonlashadi: 1-aylana — $100, 2-aylana — $50, " +
      "keyingilari — $40, $30 va $20, qolganlari — $10. Atrofdagi qolgan bloklar esa Yangi yilga ochiladi.",
    links: [{
      type: "telegram", href: "https://t.me/mamasodikoff", label: "Blok olish · t.me/mamasodikoff",
      draft: "Assalomu alaykum! UZBEK FLOOR’da blok olmoqchiman.",
    }],
  };

  /** Opens the project info panel when the title is clicked. */
  function bindAbout({ built, free }) {
    $("about").addEventListener("click", () =>
      showPanel(ABOUT.eyebrow, {
        title: ABOUT.title, stats: ABOUT.stats(built, free), text: ABOUT.text, links: ABOUT.links,
      }));
  }

  // ───────────── Toolbar ─────────────
  function bindToolbar(actions) {
    $("zoom-in").addEventListener("click", () => actions.zoom(1.5));
    $("zoom-out").addEventListener("click", () => actions.zoom(1 / 1.5));
    $("hints").addEventListener("click", (e) => e.currentTarget.setAttribute("aria-pressed", String(actions.toggleHints())));
    $("pause").addEventListener("click", (e) => {
      const paused = actions.togglePause();
      e.currentTarget.textContent = paused ? "Davom" : "Pauza";
    });
    $("panel-close").addEventListener("click", hidePanel);
  }

  /** Sound switch in the toolbar: speaker with waves while sound is on, crossed out when muted. */
  function bindSound(audio) {
    const btn = $("sound");
    btn.addEventListener("click", () => audio.toggleMute());
    audio.onChange(({ on }) => {
      btn.replaceChildren(iconSvg(on ? "soundOn" : "soundOff"));
      btn.setAttribute("aria-pressed", String(on));
      const label = on ? "Ovozni o‘chirish" : "Ovozni yoqish";
      btn.setAttribute("aria-label", label);
      btn.title = label;
    });
  }

  function setPauseLabel(paused) {
    $("pause").textContent = paused ? "Davom" : "Pauza";
  }

  // ───────────── Loading screen ─────────────
  const LOADING = "Maydon yuklanmoqda…";
  const LOADER_FADE_MS = 450;   // matches the .loader opacity transition in style.css

  /** Progress of the asset download, as a bar and a percentage. */
  function setLoadProgress(done, total) {
    if ($("loader").classList.contains("failed")) return;   // images still arriving after a failure keep the error up
    const pct = total ? Math.round((done / total) * 100) : 100;
    $("loader-fill").style.width = `${pct}%`;
    $("loader-text").textContent = `${LOADING} ${pct}%`;
  }

  /** on: loading screen up; off: fade it out; error: keep it up with the message. */
  function setLoading(on, error) {
    const loader = $("loader");
    if (error) {
      loader.classList.add("failed");
      $("loader-text").textContent = error;
      return;
    }
    loader.classList.toggle("done", !on);
    if (!on) setTimeout(() => (loader.hidden = true), LOADER_FADE_MS);
  }

  /**
   * The floor is ready but the browser holds sound until a gesture: the loading screen swaps its bar
   * for an "enter" button. That press is the gesture that starts the music (audio.js listens for it).
   */
  function showEnter() {
    const btn = $("loader-enter");
    $("loader").classList.add("ready");
    $("loader-text").textContent = "Maydon tayyor";
    btn.prepend(iconSvg("soundOn"));
    btn.hidden = false;
    btn.focus();
    btn.addEventListener("click", () => setLoading(false), { once: true });
  }

  KF.ui = { showPanel, hidePanel, bindToolbar, bindSound, bindAbout, setPauseLabel, setLoading, setLoadProgress, showEnter };
})();
