/* ═══════════════════════════════════════════════════════════════
   WORLD MAP — which block sits in which cell of the floor
   To add a room: create js/blocks/<name>.js, then place it in the 4 × 4 core below
   (or swap a vacant ring plot for it).

   Rings: the floor is built in square rings around its centre (the corner where
   cells 0 and 1 meet). Ring 1 is the middle 2 × 2, ring 2 completes the 4 × 4 core,
   rings 3–6 are open vacant plots, rings 7–8 are locked ("coming soon").

   Layout rule, so blocks never hide each other:
   · back corner [-1, -1]          → room with both back walls
   · back edges  [i, -1] / [-1, j] → room with ONE outer wall only
                                     (back-right wall on [i, -1], back-left wall on [-1, j])
   · every other cell              → open block: no walls, props lower than ~35 units

   Plot ids (shown in the info panel, painted on the floor, prefilled into Telegram, used in #links):
   · 4 × 4 core: "<column letter><row number>", A1 … D4 (letter from i, number from j)
   · ring plots: "<ring letter><place>": E = ring 3, F = ring 4, G = ring 5, H = ring 6;
     places count clockwise on screen from the ring's back (top) corner, e.g. E1 … E20

   Prices fall with distance from the centre (see PRICE_TIERS).
   ═══════════════════════════════════════════════════════════════ */
(function () {
  // ───────────── Rings ─────────────
  const OPEN_RINGS = [3, 4, 5, 6];
  const LOCKED_RINGS = [[7, 1], [8, 0.45]];   // [ring, dim]: the outer ring fades into the dark

  /** Square ring of a cell around the floor centre. */
  const ringOf = ([i, j]) => (Math.max(Math.abs(2 * i - 1), Math.abs(2 * j - 1)) + 1) / 2;

  /** Cells of ring r in screen-clockwise order, starting at its back (top) corner. */
  function ringCells(r) {
    const lo = 1 - r, hi = r, out = [];
    for (let i = lo; i < hi; i++) out.push([i, lo]);   // back-right edge, towards the right corner
    for (let j = lo; j < hi; j++) out.push([hi, j]);   // front-right edge, towards the front tip
    for (let i = hi; i > lo; i--) out.push([i, hi]);   // front-left edge, towards the left corner
    for (let j = hi; j > lo; j--) out.push([lo, j]);   // back-left edge, back to the start
    return out;
  }

  // ───────────── Ids ─────────────
  /** Plot id of a 4 × 4 core cell ("C2"). */
  const coreId = ([i, j]) => "ABCD"[i + 1] + (j + 2);

  /** Letter of ring r ≥ 3: E for ring 3, F for ring 4, … (continues after the core's A–D). */
  const ringLetter = (r) => String.fromCharCode(65 + r + 1);

  // ───────────── Prices ─────────────
  // [last ring of the tier, price in $]: rings 1–2 (the core) $50, then $40, $30, $20
  const PRICE_TIERS = [[2, 50], [3, 40], [4, 30], [5, 20]];
  const OUTER_PRICE = 10;                    // every ring further out

  /** Price of a plot in $, by its ring. */
  function plotPrice(cell) {
    const ring = ringOf(cell);
    const tier = PRICE_TIERS.find(([lastRing]) => ring <= lastRing);
    return tier ? tier[1] : OUTER_PRICE;
  }

  // ───────────── Map ─────────────
  const core = [
    { cell: [-1, -1], block: "nazarbekov-stage" },
    { cell: [-1, 0], block: "nursaidova-kok-jiguli" },
    { cell: [-1, 1], block: "vacant" },
    { cell: [-1, 2], block: "vacant" },
    { cell: [0, -1], block: "sobirov-school-hall" },
    { cell: [0, 0], block: "mansurov-vayn-hovli" },
    { cell: [0, 1], block: "vacant" },
    { cell: [0, 2], block: "vacant" },
    { cell: [1, -1], block: "vacant" },
    { cell: [1, 0], block: "vacant" },
    { cell: [1, 1], block: "vacant" },
    { cell: [1, 2], block: "vacant" },
    { cell: [2, -1], block: "vacant" },
    { cell: [2, 0], block: "vacant" },
    { cell: [2, 1], block: "vacant" },
    { cell: [2, 2], block: "vacant" },
  ].map((entry) => ({ ...entry, id: coreId(entry.cell) }));

  const open = OPEN_RINGS.flatMap((r) =>
    ringCells(r).map((cell, k) => ({ cell, block: "vacant", id: ringLetter(r) + (k + 1) })));

  const locked = LOCKED_RINGS.flatMap(([r, dim]) =>
    ringCells(r).map((cell) => ({ cell, block: "locked", dim, id: null })));

  window.KF.world = [...core, ...open, ...locked];
  for (const entry of window.KF.world) entry.price = plotPrice(entry.cell);

  // Where the camera starts (world screen units): the walled back rooms plus the middle courtyard
  window.KF.view = { x: -10, y: -20 };
})();
