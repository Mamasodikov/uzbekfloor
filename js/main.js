/* ═══════════════════════════════════════════════════════════════
   MAIN — wire the engine to the page
   ═══════════════════════════════════════════════════════════════ */
(function () {
  const KF = window.KF;

  function start() {
    // A tap on a room plays its song; a tap on an empty or locked plot plays the ambient tune
    const engine = KF.createEngine(document.getElementById("scene"), { onTap: (tile) => KF.audio.playFor(tile && tile.def) });
    const counts = engine.counts();
    KF.ui.bindAbout(counts);
    KF.ui.setPauseLabel(engine.isPaused());
    KF.ui.bindToolbar(engine);
    KF.ui.bindSound(KF.audio);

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
    .then(() => { start(); return KF.audio.autoStart(); })
    // sound already playing: straight in; held by the browser: one "enter" press starts it
    .then((audible) => (audible ? KF.ui.setLoading(false) : KF.ui.showEnter()))
    .catch((err) => KF.ui.setLoading(false, "Yuklab bo‘lmadi (" + err.message + "). Sahifani qayta yuklang."));
})();
