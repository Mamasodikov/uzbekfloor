/* ═══════════════════════════════════════════════════════════════
   WORLD MAP — which block sits in which cell of the floor (4 × 4)
   To add a room: create js/blocks/<name>.js, then place it here.

   Layout rule, so blocks never hide each other:
   · back corner [-1, -1]          → room with both back walls
   · back edges  [i, -1] / [-1, j] → room with ONE outer wall only
                                     (back-right wall on [i, -1], back-left wall on [-1, j])
   · every other cell              → open block: no walls, props lower than ~35 units
   · rings outside the 4 × 4       → "locked" plots: passive, not clickable, opening later

   Plot ids: every floor cell gets "<column letter><row number>", A1 … D4
   (letter from i, number from j). Shown in the info panel and prefilled into Telegram.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  /** Passive "coming soon" plots: the square ring `r` cells outside the -1..2 floor. */
  function lockedRing(r, dim) {
    const lo = -1 - r, hi = 2 + r, out = [];
    for (let i = lo; i <= hi; i++)
      for (let j = lo; j <= hi; j++)
        if (i === lo || i === hi || j === lo || j === hi) out.push({ cell: [i, j], block: "locked", dim });
    return out;
  }

  /** Plot id of a floor cell ("C2"), or null outside the 4 × 4 floor. */
  function blockId([i, j]) {
    const onFloor = (v) => v >= -1 && v <= 2;
    return onFloor(i) && onFloor(j) ? "ABCD"[i + 1] + (j + 2) : null;
  }

  window.KF.world = [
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
    ...lockedRing(1, 1),      // locked plots right around the floor
    ...lockedRing(2, 0.45),   // a fainter outer ring fading into the dark
  ];
  for (const entry of window.KF.world) entry.id = blockId(entry.cell);

  // Where the camera starts (world screen units): the walled back rooms plus the middle courtyard
  window.KF.view = { x: -10, y: -20 };
})();
