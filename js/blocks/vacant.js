/* ═══════════════════════════════════════════════════════════════
   BLOCK · Vacant plot — a placeholder waiting for the next idea
   ═══════════════════════════════════════════════════════════════ */
(function () {
  const KF = window.KF;
  const { flat, box, rng } = KF.iso;
  const { textWallY } = KF.sprites;

  function drawSign(g) {
    box(g, 48, 54, 0, 50, 56, 8, "#555a66");
    box(g, 78, 54, 0, 80, 56, 8, "#555a66");
    box(g, 45, 54, 8, 83, 56, 24, "#f2c230");
    textWallY(g, "$10", 52, 56, 11.5, 12, "#1b1d26", 30);
  }

  function drawCone(g, x, y, lit) {
    box(g, x - 2.5, y - 2.5, 0, x + 2.5, y + 2.5, 1, "#e8622a");
    box(g, x - 1.5, y - 1.5, 1, x + 1.5, y + 1.5, 4, "#e8622a");
    box(g, x - 1, y - 1, 4, x + 1, y + 1, 5.5, "#f4f1e6");
    box(g, x - 0.6, y - 0.6, 5.5, x + 0.6, y + 0.6, 8, lit ? "#ffd24f" : "#e8622a");
  }

  function drawSweeper(g, t) {
    const x = 64 + Math.round(Math.sin(t * 0.5) * 40), y = 96;
    box(g, x - 4, y - 3, 0.5, x + 4, y + 3, 4, "#8fa3b8");
    box(g, x - 1, y - 1, 4, x + 1, y + 1, 5.5, Math.floor(t * 3) % 2 ? "#4fd8ff" : "#2b6f8a");
  }

  KF.defineBlock({
    id: "vacant",
    title: "Bo‘sh joy",
    hotspots: [
      { id: "vacant", title: "Bu joy bo‘sh — $10", text: "Shu joyda o‘z xonangizni qurdiring: narxi $10. Buyurtma uchun Telegramda yozing:", links: [{ type: "telegram", href: "https://t.me/mamasodikoff", label: "t.me/mamasodikoff" }], floor: true },
    ],

    init(seed) {
      const r = rng(seed);
      const crates = [];
      for (let i = 0; i < 3; i++) crates.push({ x: 100 + r() * 16, y: 14 + r() * 26, s: 5 + r() * 4 });
      return { crates, cones: [[30 + r() * 20, 72 + r() * 14], [84 + r() * 20, 60 + r() * 30], [22, 22 + r() * 20]] };
    },

    drawStatic(g) {
      flat(g, 0, 0, 128, 0, 128, "#2a3142");
      for (let k = 0; k <= 128; k += 16) {
        flat(g, 0, k - 0.4, k + 0.4, 0, 128, "#39425a");
        flat(g, 0, 0, 128, k - 0.4, k + 0.4, "#39425a");
      }
      box(g, -3, -3, 0, 128, 0, 10, "#465069");
      box(g, -3, 0, 0, 0, 128, 10, "#465069");
      drawSign(g);
    },

    drawDynamic(g, t, tick, s) {
      const items = s.crates.map((c) => [c.x + c.y, () => box(g, c.x - c.s, c.y - c.s, 0, c.x + c.s, c.y + c.s, c.s * 1.6, "#9a6b3c")]);
      s.cones.forEach((c, i) => items.push([c[0] + c[1], () => drawCone(g, c[0], c[1], (tick + i * 3) % 10 < 5)]));
      items.push([64 + 96, () => drawSweeper(g, t)]);
      items.sort((a, b) => a[0] - b[0]);
      for (const it of items) it[1]();
    },
  });
})();
