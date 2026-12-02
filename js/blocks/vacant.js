/* ═══════════════════════════════════════════════════════════════
   BLOCK · Vacant plot — a placeholder waiting for the next idea
   There are ~140 of them, so the floor, sign board, crates and cone bodies sit
   in a layer shared by every plot with the same prop layout (PROP_LAYOUTS);
   only the price, the plot id, the blinking cone tips and the sweeper robot
   are painted per plot, each frame. Props keep clear of the id and price text,
   so painting that text on top of the shared layer never covers a prop.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  const KF = window.KF;
  const { flat, box, rng, planeZ } = KF.iso;
  const { textWallY } = KF.sprites;

  const PROP_LAYOUTS = 3;                  // variety without one cached layer per plot
  const SWEEPER_Y = 100;                   // in front of every prop, so it can be painted last

  /** Crates at the back and three cones; cones avoid the id text (x 46–82 around y 74–84). */
  function makeProps(r) {
    const crates = [];
    for (let i = 0; i < 3; i++) crates.push({ x: 100 + r() * 16, y: 14 + r() * 26, s: 5 + r() * 4 });
    const cones = [[22 + r() * 14, 72 + r() * 14], [88 + r() * 16, 60 + r() * 30], [22, 22 + r() * 20]];
    return { crates, cones };
  }
  const LAYOUTS = Array.from({ length: PROP_LAYOUTS }, (_, k) => makeProps(rng(500 + k * 97)));

  // ───────────── Shared art ─────────────
  function drawSignBoard(g) {
    box(g, 48, 54, 0, 50, 56, 8, "#555a66");
    box(g, 78, 54, 0, 80, 56, 8, "#555a66");
    box(g, 45, 54, 8, 83, 56, 24, "#f2c230");
  }

  function drawConeBody(g, x, y) {
    box(g, x - 2.5, y - 2.5, 0, x + 2.5, y + 2.5, 1, "#e8622a");
    box(g, x - 1.5, y - 1.5, 1, x + 1.5, y + 1.5, 4, "#e8622a");
    box(g, x - 1, y - 1, 4, x + 1, y + 1, 5.5, "#f4f1e6");
  }

  function drawProps(g, { crates, cones }) {
    const items = crates.map((c) => [c.x + c.y, () => box(g, c.x - c.s, c.y - c.s, 0, c.x + c.s, c.y + c.s, c.s * 1.6, "#9a6b3c")]);
    for (const [x, y] of cones) items.push([x + y, () => drawConeBody(g, x, y)]);
    items.sort((a, b) => a[0] - b[0]);
    for (const it of items) it[1]();
  }

  // ───────────── Per-plot art ─────────────
  function drawPrice(g, price) {
    textWallY(g, "$" + price, 52, 56, 11.5, 12, "#1b1d26", 30);
  }

  /** Plot id painted flat on the floor in front of the sign, like a parking-bay number. */
  function drawPlotId(g, id) {
    planeZ(g, 0.05, () => {
      g.font = '700 14px "IBM Plex Sans", Arial, Helvetica, sans-serif';
      g.textAlign = "center";
      g.fillStyle = "#5d6886";
      g.fillText("#" + id, 64, 84);
    });
  }

  function drawConeTip(g, x, y, lit) {
    box(g, x - 0.6, y - 0.6, 5.5, x + 0.6, y + 0.6, 8, lit ? "#ffd24f" : "#e8622a");
  }

  function drawSweeper(g, t) {
    const x = 64 + Math.round(Math.sin(t * 0.5) * 40), y = SWEEPER_Y;
    box(g, x - 4, y - 3, 0.5, x + 4, y + 3, 4, "#8fa3b8");
    box(g, x - 1, y - 1, 4, x + 1, y + 1, 5.5, Math.floor(t * 3) % 2 ? "#4fd8ff" : "#2b6f8a");
  }

  KF.defineBlock({
    id: "vacant",
    title: "Bo‘sh joy",
    res: 2,                                // simple vector art: a light layer is sharp enough far out
    sharedLayer: (s) => s.layout,
    hotspots: [
      {
        id: "vacant", title: "Bu joy bo‘sh — {price}", floor: true,
        text: "Shu joyda o‘z xonangizni qurdiring: narxi {price}. Telegramda yozing — xabarga blok raqami #{id} o‘zi qo‘shiladi:",
        links: [{
          type: "telegram", href: "https://t.me/mamasodikoff", label: "t.me/mamasodikoff",
          draft: "Assalomu alaykum! UZBEK FLOOR’dagi #{id} blokni {price} ga olmoqchiman.",
        }],
      },
    ],

    init(seed, images, entry) {
      const layout = Math.floor(rng(seed)() * PROP_LAYOUTS);
      return { id: entry && entry.id, price: entry && entry.price, layout, props: LAYOUTS[layout] };
    },

    drawStatic(g, s) {
      flat(g, 0, 0, 128, 0, 128, "#2a3142");
      for (let k = 0; k <= 128; k += 16) {
        flat(g, 0, k - 0.4, k + 0.4, 0, 128, "#39425a");
        flat(g, 0, 0, 128, k - 0.4, k + 0.4, "#39425a");
      }
      box(g, -3, -3, 0, 128, 0, 10, "#465069");
      box(g, -3, 0, 0, 0, 128, 10, "#465069");
      drawSignBoard(g);
      drawProps(g, s.props);
    },

    drawDynamic(g, t, tick, s) {
      drawPrice(g, s.price);
      if (s.id) drawPlotId(g, s.id);
      s.props.cones.forEach(([x, y], i) => drawConeTip(g, x, y, (tick + i * 3) % 10 < 5));
      drawSweeper(g, t);
    },
  });
})();
