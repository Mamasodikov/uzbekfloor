/* ═══════════════════════════════════════════════════════════════
   ISO PRIMITIVES — isometric drawing, smooth and outlined
   World axes: x → right-down, y → left-down, z → up
   ═══════════════════════════════════════════════════════════════ */
(function () {
  const KF = (window.KF = window.KF || {});
  const INK = "#15101d";
  const K = Math.tan(Math.PI / 6); // true isometric: floor edges rise at 30°, matches generated art

  // ───────────── Colour shading ─────────────
  const shadeCache = new Map();
  function shade(hex, f) {
    const key = hex + f;
    let out = shadeCache.get(key);
    if (out) return out;
    const n = parseInt(hex.slice(1), 16);
    const ch = (v) => Math.max(0, Math.min(255, Math.round(v * f)));
    out = `rgb(${ch(n >> 16)},${ch((n >> 8) & 255)},${ch(n & 255)})`;
    shadeCache.set(key, out);
    return out;
  }

  // ───────────── Projection (screen y grows downward) ─────────────
  function P(x, y, z) {
    return [x - y, (x + y) * K - (z || 0)];
  }

  function trace(g, pts) {
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.closePath();
  }

  /**
   * Filled polygon. line: undefined → hairline in own colour (hides seams),
   * null → no stroke (for transparent shapes), string → outline colour.
   */
  function poly(g, pts, color, line) {
    trace(g, pts);
    g.fillStyle = color;
    g.fill();
    if (line === null) return;
    g.lineJoin = "round";
    g.lineWidth = line ? 0.35 : 0.22;
    g.strokeStyle = line || color;
    g.stroke();
  }

  // ───────────── Planes ─────────────
  function flat(g, z, x0, x1, y0, y1, col, line) {
    poly(g, [P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)], col, line);
  }
  function wallX(g, x, y0, y1, z0, z1, col, line) {
    poly(g, [P(x, y0, z0), P(x, y0, z1), P(x, y1, z1), P(x, y1, z0)], col, line);
  }
  function wallY(g, y, x0, x1, z0, z1, col, line) {
    poly(g, [P(x0, y, z0), P(x0, y, z1), P(x1, y, z1), P(x1, y, z0)], col, line);
  }

  // ───────────── Box: three faces plus an ink outline ─────────────
  function box(g, x0, y0, z0, x1, y1, z1, col, outline) {
    wallY(g, y1, x0, x1, z0, z1, shade(col, 0.8));
    wallX(g, x1, y0, y1, z0, z1, shade(col, 0.62));
    flat(g, z1, x0, x1, y0, y1, col);
    if (outline === false) return;
    const c = P(x1, y1, z1);
    trace(g, [P(x0, y0, z1), P(x1, y0, z1), P(x1, y0, z0), P(x1, y1, z0), P(x0, y1, z0), P(x0, y1, z1)]);
    for (const e of [P(x0, y1, z1), P(x1, y0, z1), P(x1, y1, z0)]) {
      g.moveTo(c[0], c[1]);
      g.lineTo(e[0], e[1]);
    }
    g.lineJoin = "round";
    g.lineWidth = 0.35;
    g.strokeStyle = INK;
    g.stroke();
  }

  // ───────────── Draw flat 2D art onto a plane of the room ─────────────
  /** Wall facing +y. Local coords: (x, -z). */
  function planeY(g, y, fn) {
    g.save();
    g.transform(1, K, 0, 1, -y, y * K);
    fn();
    g.restore();
  }
  /** Wall facing +x. Local coords: (-y, -z), so art reads left → right. */
  function planeX(g, x, fn) {
    g.save();
    g.transform(1, -K, 0, 1, x, x * K);
    fn();
    g.restore();
  }
  /** Horizontal plane at height z. Local coords: (x, y). */
  function planeZ(g, z, fn) {
    g.save();
    g.transform(1, K, -1, K, 0, -z);
    fn();
    g.restore();
  }

  // ───────────── Seeded random ─────────────
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  KF.iso = { INK, K, P, poly, flat, wallX, wallY, box, planeX, planeY, planeZ, shade, rng };
})();
