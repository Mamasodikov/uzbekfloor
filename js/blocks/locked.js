/* ═══════════════════════════════════════════════════════════════
   BLOCK · Locked plot — future expansion of the floor, not open yet
   Passive: no hotspots (not clickable). Plots with the same price and fade
   share one cached layer, so dozens of them cost almost no memory.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  const KF = window.KF;
  const { flat, box, planeZ } = KF.iso;

  const FLOOR = "#151a26", GRID = "#1d2433", RIM = "#232a3b", MARK = "#2b3346";

  /** Padlock, "TEZ ORADA" and the plot's price painted flat on the floor like a road marking. */
  function drawMark(g, price) {
    planeZ(g, 0.05, () => {
      g.fillStyle = MARK;
      g.strokeStyle = MARK;
      // padlock: shackle + body, centred on the plot
      g.lineWidth = 3;
      g.beginPath();
      g.arc(58, 52, 7, Math.PI, 0);
      g.lineTo(65, 58);
      g.moveTo(51, 52);
      g.lineTo(51, 58);
      g.stroke();
      g.fillRect(46, 58, 24, 18);
      g.fillStyle = FLOOR;
      g.fillRect(56.5, 63, 3, 7);
      // label along the x axis, under the lock
      g.fillStyle = MARK;
      g.font = '400 9px "Silkscreen", "Courier New", monospace';
      g.textAlign = "center";
      g.fillText("TEZ ORADA", 58, 92);
      if (price) g.fillText("$" + price, 58, 106);
    });
  }

  KF.defineBlock({
    id: "locked",
    title: "Tez orada",
    passive: true,
    res: 2,
    sharedLayer: (s) => `${s.price}|${s.alpha}`,
    hotspots: [],

    // entry.dim fades the outer rings into the dark
    init(seed, images, entry) {
      return { alpha: entry && entry.dim !== undefined ? entry.dim : 1, price: entry && entry.price };
    },

    drawStatic(g, s) {
      g.save();
      g.globalAlpha = s.alpha;
      flat(g, 0, 0, 128, 0, 128, FLOOR);
      for (let k = 32; k < 128; k += 32) {
        flat(g, 0, k - 0.4, k + 0.4, 0, 128, GRID);
        flat(g, 0, 0, 128, k - 0.4, k + 0.4, GRID);
      }
      box(g, -3, -3, 0, 128, 0, 10, RIM);
      box(g, -3, 0, 0, 0, 128, 10, RIM);
      drawMark(g, s.price);
      g.restore();
    },

    drawDynamic() {},
  });
})();
