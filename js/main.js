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
  }

  KF.ui.setLoading(true);
  KF.loadAssets(KF.world.map((e) => e.block))
    .then(() => { KF.ui.setLoading(false); start(); })
    .catch((err) => KF.ui.setLoading(false, "Yuklab bo‘lmadi (" + err.message + "). Sahifani qayta yuklang."));
})();
