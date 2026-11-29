/* ═══════════════════════════════════════════════════════════════
   UI — info panel, status chip, toolbar buttons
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
  };
  const NETWORK_LABELS = { instagram: "Instagram", youtube: "YouTube", telegram: "Telegram" };

  /** One <a> button. kind: "cta" (gold, primary) or "social" (outline). */
  function linkButton({ type = "link", href, label }, kind) {
    const a = document.createElement("a");
    a.className = kind;
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener";
    const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("aria-hidden", "true");
    icon.innerHTML = ICONS[type] || ICONS.link;
    const text = document.createElement("span");
    text.textContent = label || NETWORK_LABELS[type] || href;
    a.append(icon, text);
    return a;
  }

  // ───────────── Plot ids & Telegram drafts ─────────────
  /** Replaces every "{id}" in block copy with the plot id (e.g. "C2"). */
  const fillId = (str, blockId) => (blockId && str ? str.replaceAll("{id}", blockId) : str);

  /** A link with `draft` opens Telegram with that message prefilled: t.me/<user>?text=<draft>. */
  function withDraft(link, blockId) {
    if (!link.draft) return link;
    const text = encodeURIComponent(fillId(link.draft, blockId));
    return { ...link, href: `${link.href}${link.href.includes("?") ? "&" : "?"}text=${text}` };
  }

  // ───────────── Info panel ─────────────
  /**
   * @param {string} blockTitle  shown as the eyebrow
   * @param {object} hs          hotspot: { title, text, links? } — "{id}" in text/links is the plot id
   * @param {Array}  [socials]   block-level artist links, shown on every hotspot of the block
   * @param {string} [blockId]   plot id ("C2"), appended to the eyebrow
   */
  function showPanel(blockTitle, hs, socials = [], blockId = null) {
    $("panel-block").textContent = blockId ? `${blockTitle} · #${blockId}` : blockTitle;
    $("panel-title").textContent = fillId(hs.title, blockId);
    $("panel-text").textContent = fillId(hs.text, blockId);
    const row = $("panel-links");
    row.replaceChildren(
      ...(hs.links || []).map((l) => linkButton(withDraft(l, blockId), "cta")),
      ...socials.map((l) => linkButton(l, "social")),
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
    text: (built, free) =>
      "O‘zbek san’atkorlari va bloggerlarining jonli izometrik maydoni. " +
      "Har bir blok — bitta sahna: qahramonlarni bosing, ular haqida o‘qing va ijtimoiy tarmoqlariga o‘ting. " +
      "Bu yer faqat mashhurlar uchun emas — oddiy inson ham o‘z blokini ochib, oilasi, do‘stlari, " +
      "kichik biznesi yoki sevimli mashg‘ulotini shu maydonga olib chiqishi mumkin. " +
      `Hozir ${built} ta blok qurilgan, ${free} ta joy bo‘sh — o‘z blokingizni $10 ga oling. ` +
      "Atrofdagi qolgan bloklar esa Yangi yilga ochiladi.",
    links: [{
      type: "telegram", href: "https://t.me/mamasodikoff", label: "Blok olish · t.me/mamasodikoff",
      draft: "Assalomu alaykum! UZBEK FLOOR’da blok olmoqchiman.",
    }],
  };

  /** Opens the project info panel when the title is clicked. */
  function bindAbout({ built, free }) {
    $("about").addEventListener("click", () =>
      showPanel(ABOUT.eyebrow, { title: ABOUT.title, text: ABOUT.text(built, free), links: ABOUT.links }));
  }

  // ───────────── Status chip ─────────────
  function setStatus(built, free) {
    $("status").textContent = `${built} ta xona qurilgan · ${free} ta joy bo‘sh`;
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

  function setPauseLabel(paused) {
    $("pause").textContent = paused ? "Davom" : "Pauza";
  }

  // ───────────── Loading state ─────────────
  function setLoading(on, error) {
    $("status").textContent = error || (on ? "Maydon yuklanmoqda…" : "");
  }

  KF.ui = { showPanel, hidePanel, setStatus, bindToolbar, bindAbout, setPauseLabel, setLoading };
})();
