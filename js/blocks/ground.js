/* ═══════════════════════════════════════════════════════════════
   BLOCK · Ground — bare land behind the back walls
   The floor never grows past its back walls, so these cells are not plots:
   no lock, no price, no rim — just dark earth with a few pebbles, fading
   into the night. Passive (not clickable or counted); every cell with the
   same fade shares one cached layer.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  const KF = window.KF;
  const { flat, rng } = KF.iso;

  const EARTH = "#141823", PEBBLE = "#1c2130";
  const PEBBLES = (() => {                 // one fixed scatter: cells read as one continuous field
    const r = rng(731), out = [];
    for (let k = 0; k < 14; k++) out.push([4 + r() * 118, 4 + r() * 118, 1 + r() * 2.5]);
    return out;
  })();

  KF.defineBlock({
    id: "ground",
    title: "Yer",
    passive: true,
    res: 2,
    sharedLayer: (s) => s.alpha,
    hotspots: [],

    init(seed, images, entry) {
      return { alpha: entry && entry.dim !== undefined ? entry.dim : 1 };
    },

    drawStatic(g, s) {
      g.save();
      g.globalAlpha = s.alpha;
      flat(g, 0, 0, 128, 0, 128, EARTH);
      for (const [x, y, d] of PEBBLES) flat(g, 0.05, x, x + d, y, y + d, PEBBLE);
      g.restore();
    },

    drawDynamic() {},
  });
})();
