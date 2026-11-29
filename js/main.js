/* ═══════════════════════════════════════════════════════════════
   MAIN — wire the engine to the page
   ═══════════════════════════════════════════════════════════════ */
(function () {
  const KF = window.KF;

  function start() {
    const engine = KF.createEngine(document.getElementById("scene"));
    const counts = engine.counts();
    KF.ui.setStatus(counts.built, counts.free);
    KF.ui.bindAbout(counts);
    KF.ui.setPauseLabel(engine.isPaused());
    KF.ui.bindToolbar(engine);

    // A room link (…/#B2) opens straight on that room
    const openFromHash = () => {
      const id = decodeURIComponent(location.hash.slice(1)).trim().toUpperCase();
      if (id) engine.focusBlock(id);
    };
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
  }

  KF.ui.setLoading(true);
  KF.loadAssets(KF.world.map((e) => e.block), KF.ui.setLoadProgress)
    .then(() => { KF.ui.setLoading(false); start(); })
    .catch((err) => KF.ui.setLoading(false, "Yuklab bo‘lmadi (" + err.message + "). Sahifani qayta yuklang."));
})();
