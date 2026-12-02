/* ═══════════════════════════════════════════════════════════════
   WORLD MAP — which block sits in which cell of the floor
   To add a room: create js/blocks/<name>.js, then place it in the 4 × 4 core below
   (or swap a vacant ring plot for it).

   Rings: the back walls of the 4 × 4 core (cells with i = -1 or j = -1) are the floor's
   border, so it only grows towards the front — right, left and the middle. Ring 1 is the
   middle 2 × 2, ring 2 completes the core; every further ring r is the L-shaped band of
   cells with max(i, j) = r that wraps the floor from the front. Rings 3–6 are open vacant
   plots, rings 7–8 are locked ("coming soon"). Behind the back walls lie two rows of
   bare ground (not plots) so the floor does not end in the void.

   Layout rule, so blocks never hide each other:
   · back corner [-1, -1]          → room with both back walls
   · back edges  [i, -1] / [-1, j] → room with ONE outer wall only
                                     (back-right wall on [i, -1], back-left wall on [-1, j])
   · every other cell              → open block: no walls, props lower than ~35 units

   Plot ids (shown in the info panel, painted on the floor, prefilled into Telegram, used in #links):
   · 4 × 4 core: "<column letter><row number>", A1 … D4 (letter from i, number from j)
   · ring plots: "<ring letter><place>": E = ring 3, F = ring 4, G = ring 5, H = ring 6;
     places count left to right on screen, from the back-left border through the front tip
     to the back-right border, e.g. E1 … E9

   Prices fall with distance from the centre (see PRICE_TIERS).
   ═══════════════════════════════════════════════════════════════ */
(function () {
  // ───────────── Rings ─────────────
  const OPEN_RINGS = [3, 4, 5, 6];
  const LOCKED_RINGS = [[7, 1], [8, 0.45]];   // [ring, dim]: the outer ring fades into the dark
  const GROUND_ROWS = [[-2, 0.8], [-3, 0.4]];  // [row, dim]: bare land behind the back walls

  const BORDER = -1;                          // first row and column: the back walls

  /** Ring of a plot (plots never lie behind the border, so this is the square ring around the centre). */
  const ringOf = ([i, j]) => (Math.max(Math.abs(2 * i - 1), Math.abs(2 * j - 1)) + 1) / 2;

  /** Cells of front ring r ≥ 3, left to right on screen: along the front-left side, then up the front-right side. */
  function ringCells(r) {
    const out = [];
    for (let i = BORDER; i <= r; i++) out.push([i, r]);       // back-left border → front tip
    for (let j = r - 1; j >= BORDER; j--) out.push([r, j]);   // front tip → back-right border
    return out;
  }

  /** Cells of back row k < BORDER, as wide as the floor's outermost ring. */
  function backRowCells(k) {
    const far = LOCKED_RINGS[LOCKED_RINGS.length - 1][0], out = [];
    for (let j = k; j <= far; j++) out.push([k, j]);         // behind the back-left wall
    for (let i = k + 1; i <= far; i++) out.push([i, k]);     // behind the back-right wall
    return out;
  }

  // ───────────── Ids ─────────────
  /** Plot id of a 4 × 4 core cell ("C2"). */
  const coreId = ([i, j]) => "ABCD"[i + 1] + (j + 2);

  /** Letter of ring r ≥ 3: E for ring 3, F for ring 4, … (continues after the core's A–D). */
  const ringLetter = (r) => String.fromCharCode(65 + r + 1);

  // ───────────── Prices ─────────────
  // [last ring of the tier, price in $]: ring 1 (the middle 2 × 2) $100, ring 2 $50, then $40, $30, $20
  const PRICE_TIERS = [[1, 100], [2, 50], [3, 40], [4, 30], [5, 20]];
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

  const plots = [...core, ...open, ...locked];
  for (const entry of plots) entry.price = plotPrice(entry.cell);

  const ground = GROUND_ROWS.flatMap(([k, dim]) =>
    backRowCells(k).map((cell) => ({ cell, block: "ground", dim, id: null })));

  window.KF.world = [...plots, ...ground];

  // Where the camera starts (world screen units): the walled back rooms plus the middle courtyard
  window.KF.view = { x: -10, y: -20 };
})();
