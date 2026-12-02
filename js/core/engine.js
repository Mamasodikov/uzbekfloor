/* ═══════════════════════════════════════════════════════════════
   ENGINE — camera, block tiles, render loop, pointer and keys
   ═══════════════════════════════════════════════════════════════ */
(function () {
  const KF = window.KF;
  const { N, OX, OY, W, H, SPACING, RES } = KF.Block;
  const { K } = KF.iso;
  const TICKS_PER_SECOND = 12;
  const ZOOM_MIN = 0.4, ZOOM_MAX = 6;   // at 0.4 the whole open floor (rings 1–6) fits a laptop screen
  // Above this many screen pixels per world unit a cached tile layer (res px/unit) would be
  // upscaled and blurry, so the tile is painted straight onto the screen from its source art.
  const SHARP_SLACK = 1.05;
  // "<block id>|<key>" → one cached layer for every plot of that block with that key (see sharedLayer)
  const sharedLayers = new Map();

  // ═════════════ BLOCK INSTANCE (one placed tile) ═════════════

  class Tile {
    constructor(entry, index) {
      this.def = KF.blocks[entry.block];
      this.id = entry.id || null;                     // plot id, e.g. "C2" (see world.js)
      this.price = entry.price || null;               // plot price in $, by ring (see world.js)
      const [i, j] = entry.cell;
      this.order = i + j + (entry.front ? 100 : 0);  // front: paint over neighbours (raised slab)
      this.wx = (i - j) * SPACING - OX;
      this.wy = (i + j) * SPACING * K - OY;
      this.res = this.def.res || RES;
      this.state = this.def.init ? this.def.init(1000 + index * 77, this.def.images, entry) : {};
      // Static art is cached once; the moving parts are painted straight on top. Identical plots
      // (all vacant plots of one price, …) share a single layer instead of holding one each.
      if (!this.def.sharedLayer) { this.bg = this.paintLayer(); return; }
      const key = `${this.def.id}|${this.def.sharedLayer(this.state)}`;
      if (!sharedLayers.has(key)) sharedLayers.set(key, this.paintLayer());
      this.bg = sharedLayers.get(key);
    }

    /** A canvas with this tile's static art at `res` pixels per unit. */
    paintLayer() {
      const c = document.createElement("canvas");
      c.width = W * this.res;
      c.height = H * this.res;
      const g = c.getContext("2d");
      g.setTransform(this.res, 0, 0, this.res, OX * this.res, OY * this.res);
      this.def.drawStatic(g, this.state);
      return c;
    }

    /**
     * Paint the tile onto the screen at zoom z (screen px per unit) with its canvas corner at (sx, sy):
     * the cached static layer while it is sharp enough, the source art when zoomed past `res`,
     * then the moving parts straight on top. Block draw functions are pure (time + seeded state).
     */
    draw(ctx, z, sx, sy, t, tick) {
      const cached = this.bg && z <= this.res * SHARP_SLACK;
      if (cached) ctx.drawImage(this.bg, sx, sy, W * z, H * z);
      ctx.save();
      ctx.setTransform(z, 0, 0, z, sx + OX * z, sy + OY * z);
      ctx.beginPath();
      ctx.rect(-OX, -OY, W, H);   // same bounds as the cached layer
      ctx.clip();
      if (!cached) this.def.drawStatic(ctx, this.state);
      this.def.drawDynamic(ctx, t, tick, this.state);
      ctx.restore();
    }

    /** Is a tile-local point inside this plot's floor diamond? */
    onFloor(lx, ly) {
      return Math.abs(lx - OX) / N + Math.abs(ly - OY - N * K) / (N * K) <= 1;
    }

    /** Find the hotspot zone under a tile-local pixel, if any. */
    zoneAt(lx, ly) {
      for (const z of this.def.zones) {
        if (z.floor) {
          if (this.onFloor(lx, ly)) return z;
        } else if (lx >= z.rect[0] && lx <= z.rect[2] && ly >= z.rect[1] && ly <= z.rect[3]) return z;
      }
      return null;
    }
  }

  // ═════════════ ENGINE ═════════════

  /** opts.onTap(tile | null): called on every tap on the floor, inside the user gesture (used to start audio). */
  KF.createEngine = function (canvas, opts = {}) {
    const ctx = canvas.getContext("2d");
    const tiles = KF.world.map((e, i) => new Tile(e, i)).sort((a, b) => a.order - b.order);
    const cam = { x: (KF.view || {}).x ?? SPACING, y: (KF.view || {}).y ?? N * K - 40, zoom: 2 };
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const st = { paused: reduceMotion, hints: false, time: 0, last: 0, hover: null, dpr: 1 };

    // ───────────── Sizing and camera ─────────────

    function resize() {
      st.dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(canvas.clientWidth * st.dpr);
      canvas.height = Math.round(canvas.clientHeight * st.dpr);
    }

    function fitZoom() {
      const fit = Math.min(canvas.clientWidth / 560, canvas.clientHeight / 320);
      cam.zoom = Math.max(1, Math.min(5, Math.floor(fit * 2) / 2));
    }

    function toWorld(cx, cy) {
      const r = canvas.getBoundingClientRect();
      return [(cx - r.left - r.width / 2) / cam.zoom + cam.x, (cy - r.top - r.height / 2) / cam.zoom + cam.y];
    }

    function zoomBy(f, cx, cy) {
      const r = canvas.getBoundingClientRect();
      if (cx === undefined) { cx = r.left + r.width / 2; cy = r.top + r.height / 2; }
      const before = toWorld(cx, cy);
      cam.zoom = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, cam.zoom * f));
      const after = toWorld(cx, cy);
      cam.x += before[0] - after[0];
      cam.y += before[1] - after[1];
    }

    function pick(cx, cy) {
      const [wx, wy] = toWorld(cx, cy);
      for (let k = tiles.length - 1; k >= 0; k--) {
        const tile = tiles[k];
        const zone = tile.zoneAt(wx - tile.wx, wy - tile.wy);
        if (zone) return { tile, zone };
      }
      return null;
    }

    /** The plot whose floor is under a screen point, front-most first. */
    function tileAt(cx, cy) {
      const [wx, wy] = toWorld(cx, cy);
      for (let k = tiles.length - 1; k >= 0; k--) if (tiles[k].onFloor(wx - tiles[k].wx, wy - tiles[k].wy)) return tiles[k];
      return null;
    }

    // ───────────── Drawing ─────────────

    function tileScreen(tile, z) {
      return [
        Math.round((tile.wx - cam.x) * z + canvas.width / 2),
        Math.round((tile.wy - cam.y) * z + canvas.height / 2),
      ];
    }

    function drawBrackets(tile, zone, z, color) {
      const [sx, sy] = tileScreen(tile, z);
      let x0, y0, x1, y1;
      if (zone.floor) [x0, y0, x1, y1] = KF.Block.floorRect();
      else [x0, y0, x1, y1] = zone.rect;
      x0 = sx + x0 * z; x1 = sx + x1 * z; y0 = sy + y0 * z; y1 = sy + y1 * z;
      const L = Math.min(14 * st.dpr, (x1 - x0) / 3, (y1 - y0) / 3);
      ctx.strokeStyle = color;
      ctx.lineWidth = 2 * st.dpr;
      ctx.beginPath();
      for (const [x, y, dx, dy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) {
        ctx.moveTo(x + dx * L, y);
        ctx.lineTo(x, y);
        ctx.lineTo(x, y + dy * L);
      }
      ctx.stroke();
    }

    function draw() {
      const z = cam.zoom * st.dpr;
      const tick = Math.floor(st.time * TICKS_PER_SECOND);
      ctx.fillStyle = "#0a0d18";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";

      for (const tile of tiles) {
        const [sx, sy] = tileScreen(tile, z);
        const w = Math.round(W * z), h = Math.round(H * z);
        if (sx > canvas.width || sy > canvas.height || sx + w < 0 || sy + h < 0) continue;
        tile.draw(ctx, z, sx, sy, st.time, tick);
      }

      if (st.hints)
        for (const tile of tiles)
          for (const zone of tile.def.zones) if (!zone.floor) drawBrackets(tile, zone, z, "rgba(255,210,79,0.55)");
      if (st.hover) drawBrackets(st.hover.tile, st.hover.zone, z, "#fff6c9");
    }

    // The animations are 1–3 fps sprite loops, so ~30 fps is plenty: on 60/120 Hz screens most display
    // frames are skipped. Anything that moves the view (drag, pinch, wheel, keys, hover) redraws at once,
    // and a paused floor is not redrawn at all until the view changes.
    const ANIM_FRAME_MS = 1000 / 30;
    let lastDraw = -Infinity, lastView = "", lastHover = null;

    function frame(now) {
      const dt = Math.min(0.1, (now - st.last) / 1000 || 0);
      st.last = now;
      if (!st.paused) st.time += dt;
      const view = `${cam.x},${cam.y},${cam.zoom},${canvas.width},${canvas.height},${st.hints}`;
      const animDue = !st.paused && now - lastDraw >= ANIM_FRAME_MS - 2;
      if (animDue || view !== lastView || st.hover !== lastHover) {
        draw();
        lastDraw = now; lastView = view; lastHover = st.hover;
      }
      requestAnimationFrame(frame);
    }

    // ───────────── Pointer: drag to pan, pinch to zoom, tap to open ─────────────

    const pointers = new Map();
    let moved = 0, pinch = 0;

    canvas.addEventListener("pointerdown", (e) => {
      canvas.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, [e.clientX, e.clientY]);
      moved = 0;
      if (pointers.size === 2) pinch = spread();
    });

    canvas.addEventListener("pointermove", (e) => {
      const prev = pointers.get(e.pointerId);
      if (!prev) {
        if (e.pointerType === "mouse") {
          st.hover = pick(e.clientX, e.clientY);
          canvas.style.cursor = st.hover ? "pointer" : "grab";
        }
        return;
      }
      pointers.set(e.pointerId, [e.clientX, e.clientY]);
      if (pointers.size === 1) {
        const dx = e.clientX - prev[0], dy = e.clientY - prev[1];
        moved += Math.abs(dx) + Math.abs(dy);
        cam.x -= dx / cam.zoom;
        cam.y -= dy / cam.zoom;
        if (moved > 6) canvas.style.cursor = "grabbing";
      } else if (pointers.size === 2) {
        const d = spread(), pts = [...pointers.values()];
        if (pinch > 0) zoomBy(d / pinch, (pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2);
        pinch = d;
        moved = 99;
      }
    });

    function spread() {
      const p = [...pointers.values()];
      return Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]);
    }

    function release(e) {
      const wasTap = pointers.size === 1 && moved <= 6 && e.type === "pointerup";
      pointers.delete(e.pointerId);
      canvas.style.cursor = "grab";
      if (!wasTap) return;
      const hit = pick(e.clientX, e.clientY);
      if (hit) KF.ui.showPanel(hit.tile.def.title, hit.zone.hs, hit.tile.def.socials, hit.tile);
      else KF.ui.hidePanel();
      if (opts.onTap) opts.onTap(hit ? hit.tile : tileAt(e.clientX, e.clientY));
      st.hover = e.pointerType === "mouse" ? hit : null;
    }
    canvas.addEventListener("pointerup", release);
    canvas.addEventListener("pointercancel", release);

    canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      zoomBy(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX, e.clientY);
    }, { passive: false });

    // ───────────── Keyboard ─────────────

    canvas.addEventListener("keydown", (e) => {
      const step = 40 / cam.zoom;
      const keys = {
        ArrowLeft: () => (cam.x -= step), ArrowRight: () => (cam.x += step),
        ArrowUp: () => (cam.y -= step), ArrowDown: () => (cam.y += step),
        "+": () => zoomBy(1.5), "=": () => zoomBy(1.5), "-": () => zoomBy(1 / 1.5),
        Escape: () => KF.ui.hidePanel(),
      };
      if (keys[e.key]) { keys[e.key](); e.preventDefault(); }
    });

    // ───────────── Room links: centre a plot and open its info ─────────────

    /** Centres the camera on plot `id` ("B2") and opens its intro hotspot; false if no such plot. */
    function focusBlock(id) {
      const tile = tiles.find((t) => t.id === id);
      if (!tile) return false;
      cam.x = tile.wx + OX;                 // middle of the floor diamond
      cam.y = tile.wy + OY + N * K;
      const { hotspots = [], intro, title, socials } = tile.def;
      const hs = hotspots.find((h) => h.id === intro) || hotspots[0];
      if (hs) KF.ui.showPanel(title, hs, socials, tile);
      return true;
    }

    // ───────────── Start ─────────────

    window.addEventListener("resize", resize);
    resize();
    fitZoom();
    requestAnimationFrame(frame);

    return {
      zoom: (f) => zoomBy(f),
      toggleHints: () => (st.hints = !st.hints),
      togglePause: () => (st.paused = !st.paused),
      isPaused: () => st.paused,
      focusBlock,
      counts: () => ({
        built: tiles.filter((t) => t.def.id !== "vacant" && !t.def.passive).length,
        free: tiles.filter((t) => t.def.id === "vacant").length,
      }),
    };
  };
})();
