/* ═══════════════════════════════════════════════════════════════
   BLOCK REGISTRY — every room of the floor is one block definition
   A block gives: id, title, hotspots, init(), drawStatic(), drawDynamic()
   ═══════════════════════════════════════════════════════════════ */
(function () {
  const KF = window.KF;
  const { P, K } = KF.iso;

  // ───────────── Shared geometry of one block tile ─────────────
  const N = 128;                 // room footprint in world units
  const OX = 144, OY = 132;      // where room corner (0,0,0) sits in the tile canvas
  const W = OX * 2, H = Math.ceil(OY + 2 * N * K + 34);
  const SPACING = N;             // grid pitch: neighbouring floors meet corner to corner
  const RES = 4;                 // tile pixels per world unit (sharpness)

  KF.Block = { N, OX, OY, W, H, SPACING, RES };

  /** Tile-pixel rectangle of a floor diamond, used by floor hotspots and brackets. */
  KF.Block.floorRect = () => [OX - N, OY, OX + N, OY + 2 * N * K];
  KF.blocks = {};

  // ───────────── Hotspot box → 2D rectangle in tile pixels ─────────────
  function boxRect(b) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const x of [b[0], b[3]]) for (const y of [b[1], b[4]]) for (const z of [b[2], b[5]]) {
      const p = P(x, y, z);
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]);
      y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    return [x0 + OX - 2, y0 + OY - 2, x1 + OX + 2, y1 + OY + 2];
  }

  /**
   * Register a block type so world.js can place it by id.
   * Hotspots may use world boxes (boxes), tile-unit rectangles (rects) or the whole floor (floor).
   * Optional: res (tile pixels per unit), assets ({ name: url }) loaded before the floor starts,
   * sharedLayer(state) → key: plots with the same key share one cached static layer, so drawStatic
   * may only depend on what the key covers (per-plot art goes in drawDynamic),
   * passive (not clickable or counted).
   */
  KF.defineBlock = function (def) {
    def.zones = [];
    for (const hs of def.hotspots || []) {
      if (hs.floor) def.zones.push({ hs, floor: true });
      for (const b of hs.boxes || []) def.zones.push({ hs, rect: boxRect(b) });
      for (const r of hs.rects || []) def.zones.push({ hs, rect: r });
    }
    def.images = {};
    KF.blocks[def.id] = def;
  };

  // ───────────── Asset loading (images a block draws) ─────────────
  // One download per file: atlases shared by several blocks (e.g. assets/ozod/sprites.webp) are fetched once
  const imageCache = new Map();
  function loadImage(url) {
    if (!imageCache.has(url)) {
      imageCache.set(url, new Promise((resolve, reject) => {
        const img = new Image();
        img.decoding = "async";
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error("Could not load " + url));
        img.src = url;
      }));
    }
    return imageCache.get(url);
  }

  /**
   * Load every asset of every block in use; resolves once all are ready.
   * onProgress(done, total) is called once up front and after each image.
   */
  KF.loadAssets = function (ids, onProgress = () => {}) {
    const jobs = [];
    let done = 0;
    for (const id of new Set(ids)) {
      const def = KF.blocks[id];
      for (const [name, url] of Object.entries(def.assets || {}))
        jobs.push(loadImage(url).then((img) => {
          def.images[name] = img;
          onProgress(++done, jobs.length);   // every job is queued before the first one resolves
        }));
    }
    onProgress(0, jobs.length);
    return Promise.all(jobs);
  };
})();
