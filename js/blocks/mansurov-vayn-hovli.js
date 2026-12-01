/* ═══════════════════════════════════════════════════════════════
   BLOCK · Bobur Mansurov — vine-shoot courtyard (hovli)
   Open block in the middle of the floor: no walls, every prop lower than ~2 m.
   Floor, props and cast were generated with GPT Image 2.6 from photos of Bobur and his team.
   The floor was fitted to the cell with a homography; props and people are separate sprites
   at real-world scale (people ≈ 27 units ≈ 1.6 m, the G-class ≈ 2 m tall), all depth-sorted together.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  const KF = window.KF;
  const { K } = KF.iso;
  const { OX, OY } = KF.Block;

  // ───────────── Art geometry ─────────────
  // Layout coordinates are "floor-art px": 6 px per unit, back floor corner at (cx, cy).
  // room.webp is stored at 8 px/unit and drawn into the same rectangle (sharper when zoomed in).
  const ART = { s: 6, w: 1537, h: 895, cx: 768, cy: 4 };
  const LIFT = 10;            // floor sits on top of the grid rims (rim height 10), flush with the cell lines
  const ATLAS_SCALE = 0.5;    // props and cast atlases are stored at 2× floor-art scale
  const TOPCHAN_TOP = 9 * ART.s;   // topchan mattress height (≈ 0.5 m), in floor-art px

  /** Floor-art pixel → block-local units (origin at the back floor corner). */
  const px = (x, y) => [(x - ART.cx) / ART.s, (y - ART.cy) / ART.s];
  /** Floor-art pixel rectangle → tile rectangle for hotspots. */
  const R = (x0, y0, x1, y1) => {
    const a = px(x0, y0), b = px(x1, y1);
    return [a[0] + OX, a[1] + OY - LIFT, b[0] + OX, b[1] + OY - LIFT];
  };

  // ───────────── Props: frame [x, y, w, h] in props.webp, anchor = bottom centre at `at` ─────────────
  // shadow: [dy, rx] soft contact shadow dy above the anchor (floor-art px)
  // depth:  sort key override for big props whose bottom point is far in front of their back part
  // img:    image asset holding the frame (default "props")
  const PROPS = {
    car:       { f: [886, 0, 889, 724],    at: [477.6, 652],    shadow: [-133, 208] },
    topchan:   { f: [0, 0, 882, 725],      at: [1147.5, 522.1], shadow: [-120, 215], depth: 395 },
    ochoq:     { f: [460, 729, 293, 272],  at: [510, 262],      shadow: [-36, 68] },
    ringlight: { f: [1779, 0, 155, 432],   at: [745, 470],      shadow: [-10, 38] },
    stall:     { f: [0, 729, 456, 415],    at: [800, 232],      shadow: [-50, 115] },
    reflector: { f: [757, 729, 140, 192],  at: [1042, 672],     shadow: [-6, 30], flip: true },
    crate:     { f: [1191, 729, 200, 177], at: [1150, 610],     shadow: [-25, 52] },
    basket:    { f: [1395, 729, 180, 176], at: [1245, 575],     shadow: [-20, 44] },
    bucket:    { f: [1579, 729, 109, 120], at: [868, 768],      shadow: [-8, 26] },
    potR:      { f: [1046, 729, 141, 192], at: [1119, 690],     shadow: [-8, 30] },
    camera:    { f: [0, 0, 155, 360],      at: [812, 818],      shadow: [-10, 34], img: "camera" },   // faces the team photo
    trash:     { f: [0, 0, 300, 437],      at: [652, 356],      shadow: [-42, 78], img: "trash" },    // where Bobur the homeless man found dollars
  };
  // Roof strip just in front of the open sunroof (car-sprite px). It is painted again over the
  // person standing in the sunroof, so his body sinks into the opening instead of ending in a cut.
  const SUNROOF_LIP = [[245, 116], [380, 190], [512, 145], [512, 215], [380, 262], [245, 186]];

  // ───────────── Cast atlas: frames are [x, y, w, h, footX, hop?] (hop = lift above the ground, px) ─────────────
  const FRAMES = {
    // the G-class father's extra boasting and upset frames, in dad2.webp (see FRAME_ATLAS)
    dadBoast: [[6, 12, 166, 334, 60.6], [178, 11, 317, 335, 139.6], [501, 11, 158, 335, 47.1], [665, 11, 199, 335, 112.7]],
    dadUpset: [[870, 8, 164, 338, 58.1], [1040, 6, 138, 340, 52.6], [1184, 16, 147, 330, 58.8], [1337, 16, 165, 330, 72.9]],
    // the cheating-girlfriend vine, in role.webp (see FRAME_ATLAS)
    rolebobur: [[6, 13, 265, 335, 132.7], [277, 15, 266, 333, 181.1], [549, 12, 162, 336, 89.4], [717, 12, 159, 336, 82.5], [882, 8, 294, 340, 130.3], [1182, 19, 283, 329, 184.8], [1471, 7, 151, 341, 62.4], [1628, 6, 294, 342, 152.9]],
    leanWhite: [[6, 386, 139, 316, 105.8], [151, 384, 140, 318, 106.0], [297, 386, 255, 316, 173.4]],
    leanBlack: [[558, 354, 134, 348, 98.1], [698, 354, 132, 348, 95.4], [836, 354, 184, 348, 98.3]],
    leanGirl: [[1026, 373, 130, 329, 97.8], [1162, 372, 153, 330, 120.2], [1321, 372, 135, 330, 102.1]],
    leanBurgundy: [[1462, 371, 165, 331, 128.7], [1633, 368, 140, 334, 103.9], [1779, 369, 178, 333, 137.5]],
    leanCap: [[6, 708, 151, 276, 116.8], [163, 710, 143, 274, 108.6], [312, 712, 146, 272, 111.7]],
    huvaydo: [[0, 342, 194, 324, 95.7], [198, 342, 191, 324, 92.2], [393, 342, 226, 324, 117.4], [623, 342, 148, 323, 77.4]],
    sohiba: [[775, 342, 162, 312, 82.8], [941, 342, 180, 312, 99.2], [1125, 342, 181, 311, 97.3], [1310, 342, 162, 318, 80.1]],
    baby: [[1476, 342, 137, 190, 65.4], [1617, 342, 136, 193, 64.1], [1757, 342, 135, 192, 64.1], [1896, 342, 138, 192, 65.4]],
    sunroof: [[0, 670, 291, 189, 144.9], [295, 670, 211, 193, 135.3], [510, 670, 220, 191, 76.2], [734, 670, 230, 193, 118.1]],
    team: [[968, 670, 246, 371, 161.6], [1218, 670, 246, 372, 161.6], [1468, 670, 246, 372, 161.9], [1718, 670, 247, 373, 162.2]],
    grandpa: [[0, 1047, 191, 334, 88.8], [195, 1047, 149, 309, 64.2], [348, 1047, 165, 309, 50.3], [517, 1047, 245, 315, 152.4]],
    kid: [[270, 1715, 250, 316, 124.7, 37], [524, 1715, 168, 332, 83.3], [696, 1715, 254, 263, 93.3]],
    dad: [[766, 1047, 213, 335, 118.8], [983, 1047, 165, 336, 68.3], [1152, 1047, 154, 336, 60.2], [1310, 1047, 290, 336, 121.2]],
    seller: [[0, 1387, 195, 324, 94.1], [199, 1387, 138, 324, 61.4], [341, 1387, 139, 324, 59.1], [484, 1387, 223, 324, 100.1]],
    bomj: [[711, 1387, 155, 319, 76.5], [870, 1387, 198, 318, 107.9], [1072, 1387, 141, 315, 64.3]],
    customer: [[954, 1715, 237, 312, 92.5], [1195, 1715, 223, 312, 92.0], [1422, 1715, 182, 312, 96.1], [1608, 1715, 165, 312, 87.6]],
    melonboy: [[0, 2055, 161, 314, 46.5], [165, 2055, 150, 324, 66.9], [319, 2055, 138, 324, 53.4], [461, 2055, 170, 325, 72.7]],
  };

  // Frames that GPT drew facing the other way from the rest of their sheet (true = faces right, not left)
  const FACES_RIGHT = { kid: [false, true, true] };   // jump faces left; tongue-out and dodge face right

  // ───────────── Cast layout (floor-art px) ─────────────
  // [x, y, frames, flip, fps, phase, on, scale] — `on` = standing on / in a prop (drawn right after that prop)
  const CAST = [
    [915, 452, "huvaydo", true, 1.6, 0.5],           // scolds the "baby" on the topchan
    [1062, 398, "baby", false, 1.4, 0, "topchan"],   // sits on the mattress
    [544.6, 204.7, "sohiba", false, 2, 0.3],         // behind the stove, ladle in the qozon
    [548, 332, "bomj", true, 1.4, 0],                // Bobur as the homeless man who found dollars in the trash
    [444.4, 398, "sunroof", false, 1.8, 0, "car"],   // waves from the open sunroof
    [935, 695, "team", false, 1.1, 0, null, 1.2],    // team photo on the white chair, a little larger
    [394, 291, "grandpa", true, 1.6, 0],            // Bobur as grandpa, behind the G-class, shakes his cane at Shahriyor
    [180, 438, "kid", false, 1.8, 0.6],               // front-left of the car, facing grandpa: jumps, tongue out, dodges
    [815, 522, "dad", false, 1.4, 0.2],              // Bobur as the father showing off the new G-class
    // The cheating-girlfriend vine: she and her four "boyfriends" lean on the G-class (drawn just after it),
    // Bobur in a mullet wig catches them. [x, y, name, flip, fps, phase, on, scale, after]
    [366, 595, "leanWhite", false, 0.9, 0, null, 1.03, "car"],
    [416, 618, "leanBlack", false, 0.8, 0.7, null, 0.98, "car"],
    [466, 642, "leanGirl", false, 0.7, 0.3, null, 0.92, "car"],
    [516, 665, "leanBurgundy", false, 0.8, 1.2, null, 1, "car"],
    [566, 689, "leanCap", false, 0.9, 0.5, null, 1.17, "car"],
    [690, 712, "rolebobur", false, 1.6, 0, null, 1.05],   // faces left: shouts and points at them
    [845, 185, "seller", false, 1.5, 0],             // Bobur as the melon seller, behind the stall
    [870, 288, "customer", false, 1.3, 0.7],         // mother and son at the seller's end of the stall
    [805, 270, "melonboy", true, 1.2, 0.4],          // tastes a slice of melon, turned to his mother
  ];
  const at = (name) => CAST.findIndex((c) => c[2] === name);
  // The leaning group was drawn tilted back 6–15°; turn each upright to a ~3° lean so they rest on the car
  const DEG = Math.PI / 180;
  const TILT = { leanWhite: 7.5 * DEG, leanBlack: 3.5 * DEG, leanGirl: 8.5 * DEG, leanBurgundy: 6.5 * DEG, leanCap: 10.5 * DEG };
  // Frames that live in another atlas than cast.webp
  const FRAME_ATLAS = { dadBoast: "dad2", dadUpset: "dad2", rolebobur: "role", leanWhite: "role", leanBlack: "role", leanGirl: "role", leanBurgundy: "role", leanCap: "role" };

  // Who is who in the team-photo sprite (team-frame pixels), as labelled by KOCMOC on the group photo
  const TEAM_LABELS = {
    bobur: [88, 95, 170, 371], ikrom: [0, 90, 88, 330], ibrat: [170, 85, 246, 340],
    sardor: [40, 25, 110, 95], shahriyor: [110, 0, 235, 90],
  };

  // Dollar bills fluttering down from the homeless man's raised hands
  const BILLS = 6, BILL_FALL = 2.6;   // count, seconds per fall

  // Glows (floor-art px): the ring light and the G-class headlight
  const RING = [[745, 282]];
  const HEADLIGHT = [[586.8, 562.5]];

  // ═════════════ DRAWING HELPERS ═════════════

  /** Soft iso-circle shadow on the floor. */
  function shadow(g, x, y, r, alpha) {
    g.save();
    g.globalAlpha = alpha;
    g.fillStyle = "#000000";
    g.beginPath();
    g.ellipse(x, y, r, r * K, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }

  /** Draw one atlas frame with its anchor (feet / base) at local point (x, y), optionally scaled. */
  function sprite(g, atlas, f, x, y, flip, scale = 1, tilt = 0) {
    const k = ATLAS_SCALE * scale / ART.s;
    const w = f[2] * k, h = f[3] * k, ax = (f[4] ?? f[2] / 2) * k;
    g.save();
    g.translate(x, y);
    if (tilt) g.rotate(tilt);   // radians around the feet, clockwise on screen
    if (flip) g.scale(-1, 1);
    g.drawImage(atlas, f[0], f[1], f[2], f[3], -ax, -h, w, h);
    g.restore();
  }

  /** Paint a prop again, clipped to a polygon given in that prop's sprite pixels. */
  function spriteClipped(g, atlas, p, poly) {
    const k = ATLAS_SCALE / ART.s, [ax, ay] = px(p.at[0], p.at[1]);
    const toLocal = ([sx, sy]) => [ax + (sx - p.f[2] / 2) * k, ay + (sy - p.f[3]) * k];
    g.save();
    g.beginPath();
    poly.map(toLocal).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.clip();
    sprite(g, atlas, p.f, ax, ay, p.flip);
    g.restore();
  }

  const frameIndex = (list, t, fps, phase) => Math.floor(t * fps + (phase || 0)) % list.length;

  /** Green bills drifting down and swaying from a point above (x, y) to the ground at y. */
  function bills(g, x, y, t) {
    for (let i = 0; i < BILLS; i++) {
      const u = ((t / BILL_FALL) + i / BILLS) % 1;          // 0 → 1 over one fall
      const bx = x + 3 + 5 * Math.sin(t * 2.1 + i * 1.7) + (i - BILLS / 2) * 1.4;
      const by = y - 30 + u * 29;
      g.save();
      g.globalAlpha = u > 0.85 ? (1 - u) / 0.15 : 1;
      g.translate(bx, by);
      g.rotate(0.6 * Math.sin(t * 3 + i));
      g.fillStyle = "#7cbf62"; g.strokeStyle = "#2c5a24"; g.lineWidth = 0.25;
      g.fillRect(-1.7, -0.85, 3.4, 1.7); g.strokeRect(-1.7, -0.85, 3.4, 1.7);
      g.fillStyle = "#cfe8b8"; g.fillRect(-0.45, -0.45, 0.9, 0.9);
      g.restore();
    }
  }

  /** Soft additive glow at floor-art points. */
  function glow(g, points, radius, color, alpha) {
    if (alpha <= 0) return;
    g.save();
    g.globalCompositeOperation = "lighter";
    g.fillStyle = color;
    g.globalAlpha = alpha;
    for (const pt of points) {
      const p = px(pt[0], pt[1]);
      g.beginPath();
      g.arc(p[0], p[1], radius, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }

  /** Wooden base under the floor's front edges, down to the ground (hidden where a neighbour rim covers it). */
  function drawPlinth(g) {
    const T = LIFT, NK = 128 * K, L = [-128, NK], B = [0, 2 * NK], Rt = [128, NK];
    const face = (a, b, fill) => {
      g.beginPath();
      g.moveTo(a[0], a[1] - 2); g.lineTo(b[0], b[1] - 2);
      g.lineTo(b[0], b[1] + T); g.lineTo(a[0], a[1] + T);
      g.closePath();
      g.fillStyle = fill; g.fill();
      g.lineWidth = 0.5; g.strokeStyle = "#15101d"; g.stroke();
    };
    face(L, B, "#5b3320");
    face(B, Rt, "#74432a");
  }

  // ───────────── Hotspot rectangles from the layout ─────────────
  const propRect = (n, pad = 0) => {
    const { f: [, , w0, h0], at: [x, y] } = PROPS[n];
    const w = w0 * ATLAS_SCALE, h = h0 * ATLAS_SCALE;
    return R(x - w / 2 - pad, y - h - pad, x + w / 2 + pad, y + pad);
  };
  const castRect = (name) => {
    const [x, y, , flip, , , on, scale = 1] = CAST[at(name)];
    const f = FRAMES[name][0], k = ATLAS_SCALE * scale;
    const lift = on === "topchan" ? TOPCHAN_TOP : 0;
    const left = (flip ? f[2] - f[4] : f[4]) * k, right = f[2] * k - left;
    return R(x - left - 6, y - lift - f[3] * k - 4, x + right + 6, y - lift + 4);
  };
  // Hotspots are tried in order, so they are sorted front-most first by the same depth as drawing
  const propZ = (n) => PROPS[n].depth ?? PROPS[n].at[1];
  const castZ = (n) => { const c = CAST[at(n)]; return c[6] ? propZ(c[6]) + 0.01 : c[8] ? propZ(c[8]) + 0.02 : c[1]; };

  /** Rectangle around one person inside the team-photo sprite. */
  const teamRect = (who) => {
    const [x0, y0, x1, y1] = TEAM_LABELS[who];
    const [x, y, , , , , , scale = 1] = CAST[at("team")], f = FRAMES.team[0], k = ATLAS_SCALE * scale;
    return R(x + (x0 - f[4]) * k, y + (y0 - f[3]) * k, x + (x1 - f[4]) * k, y + (y1 - f[3]) * k);
  };

  // ───────────── The G-class father: boasts, then sulks and starts to smoulder ─────────────
  // One DAD_LOOP: DAD_BOAST seconds of boasting, then the upset frames while flames and smoke shoot out of his seat.
  const DAD_LOOP = 14, DAD_BOAST = 7;
  const DAD_BOAST_SEQ = [["dad", 0], ["dadBoast", 0], ["dad", 1], ["dadBoast", 1], ["dad", 2], ["dadBoast", 2], ["dad", 3], ["dadBoast", 3]];
  const DAD_SULK_SEQ = [["dadUpset", 1], ["dadUpset", 2], ["dadUpset", 3], ["dadUpset", 2]];

  /** Frame [key, index] and burn strength 0–1 of the father at time t. */
  function dadState(t, phase) {
    const u = (t + phase) % DAD_LOOP;
    if (u < DAD_BOAST) return { key: DAD_BOAST_SEQ[Math.floor(u * 1.4) % DAD_BOAST_SEQ.length], burn: 0 };
    const v = u - DAD_BOAST;                                     // seconds since the smile dropped
    const key = v < 1 ? ["dadUpset", 0] : DAD_SULK_SEQ[Math.floor((v - 1) * 1.1) % DAD_SULK_SEQ.length];
    const rise = Math.min(1, Math.max(0, (v - 1) / 1.5));         // smoke builds up for 1.5 s
    const fade = Math.min(1, (DAD_LOOP - u) / 0.8);              // and dies down at the end of the loop
    return { key, burn: rise * fade };
  }

  const SMOKE_PUFFS = 12, SMOKE_LIFE = 2.4, FLAMES = 5;
  const BUTT_UP = 12.5, BUTT_BACK = 2.6;            // seat of his trousers: units above the feet / behind the body axis
  const FLAME_ANGLE = 68 * Math.PI / 180;           // from straight up, tilted backwards: the blaze shoots out behind him

  /** Thick smoke trailing from the seat of a person whose feet are at (x, y); `side` is +1 when the back is screen-right. */
  function smokeFx(g, x, y, t, k, side) {
    const ox = x + (BUTT_BACK + 8) * side, oy = y - BUTT_UP - 2;     // puffs leave from the tip of the flames
    g.save();
    for (let i = 0; i < SMOKE_PUFFS; i++) {
      const u = (t / SMOKE_LIFE + i / SMOKE_PUFFS) % 1;
      const r = 1.6 + u * 6.5;
      g.globalAlpha = k * 0.75 * (1 - u) * Math.min(1, u * 6);
      const c = Math.round(55 + u * 95);
      g.fillStyle = `rgb(${c},${c},${c})`;
      g.beginPath();
      g.arc(ox + side * (u * 12 + Math.sin(i * 1.7 + t * 1.3) * 1.5), oy - u * 24, r, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }

  /** One cartoon tongue of flame with its root at the origin, pointing straight up (rotate the context to aim it). */
  function tongue(g, w, h, sway, fill) {
    g.fillStyle = fill;
    g.beginPath();
    g.moveTo(0, w * 0.8);
    g.bezierCurveTo(-w * 1.4, 0, -w * 0.6, -h * 0.5, sway, -h);
    g.bezierCurveTo(w * 0.6, -h * 0.5, w * 1.4, 0, 0, w * 0.8);
    g.fill();
  }

  /** Flames shooting out of the seat of his trousers, backwards and a little up — painted behind the sprite. */
  function flameFx(g, x, y, t, k, side) {
    const ox = x + BUTT_BACK * side, oy = y - BUTT_UP;
    g.save();
    g.globalCompositeOperation = "lighter";
    g.globalAlpha = k * 0.3;
    const gx = ox + 4 * side, glowG = g.createRadialGradient(gx, oy, 0, gx, oy, 9);
    glowG.addColorStop(0, "#ff8a1f"); glowG.addColorStop(1, "rgba(255,120,20,0)");
    g.fillStyle = glowG;
    g.beginPath(); g.arc(gx, oy, 9, 0, Math.PI * 2); g.fill();
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = Math.min(1, k * 1.2);
    for (let i = 0; i < FLAMES; i++) {
      const spread = (i - (FLAMES - 1) / 2) * 0.2 + 0.08 * Math.sin(t * 5 + i);   // a small fan of tongues
      const h = k * (10 + 3 * Math.sin(t * 10 + i * 2.1) + 1.8 * Math.sin(t * 15 + i));
      if (h <= 0.8) continue;
      const w = 1.7 + 0.35 * Math.sin(t * 8 + i), sway = 0.8 * Math.sin(t * 7 + i * 1.3);
      g.save();
      g.translate(ox, oy + (i - 2) * 0.5);
      g.rotate(side * (FLAME_ANGLE + spread));
      tongue(g, w, h, sway, "#e8420c");                         // red-orange outer flame
      tongue(g, w * 0.62, h * 0.66, sway * 0.7, "#ff9d0a");
      tongue(g, w * 0.32, h * 0.38, sway * 0.4, "#ffe066");      // yellow core
      g.restore();
    }
    g.restore();
  }

  // ═════════════ BLOCK DEFINITION ═════════════

  KF.defineBlock({
    id: "mansurov-vayn-hovli",
    title: "Bobur Mansurov · vayn hovlisi",
    intro: "bobur",   // hotspot a room link (#B2) opens on
    res: 6,
    socials: [
      { type: "instagram", href: "https://www.instagram.com/boburmansurov_/" },
    ],
    song: "assets/audio/bobur.mp3",   // played on a tap in this room (the file starts at the chosen second)
    assets: {
      room: "assets/bobur/room.webp",
      props: "assets/bobur/props.webp",
      cast: "assets/bobur/cast.webp",
      camera: "assets/bobur/camera.webp",
      trash: "assets/bobur/trash.webp",
      role: "assets/bobur/role.webp",
      dad2: "assets/bobur/dad2.webp",
    },

    // Front-most first (sorted by depth below), the whole floor last as a fallback
    hotspots: [
      { id: "bobur", title: "Bobur Mansurov", text: "Aktyor, rejissyor va vayner, 1992-yilda Sirdaryo viloyatining Xovos tumanida tug‘ilgan. San’at institutini bitirgan, lekin yillar davomida birorta kastingdan o‘ta olmagan. Rossiyaga ishlashga ketmoqchi bo‘lib turganida kursdoshlari vayn olishni taklif qilishgan. Bu sahnada esa — sevgilisi xiyonat qilgan yigit: qizni «Gelik»ka suyanib turgan to‘rt yigit bilan ushlab oldi.", rects: [castRect("rolebobur")], z: castZ("rolebobur") },
      { id: "girlfriend", title: "Popona (Komila Lolo)", text: "Xiyonatkor qiz rolida: Boburni aldab yuribdi — endi uni to‘rtta «sevgilisi» bilan birga «Gelik» yonida ushlab olishdi. U esa parvo ham qilmaydi.", rects: [castRect("leanGirl")], z: castZ("leanGirl") },
      { id: "najm", title: "Piradas «NAJM»", text: "Ko‘zoynakli «sevgili» rolida: Bobur aynan u bilan yuzma-yuz kelib qoladi, u esa ko‘zoynagini to‘g‘rilab, kulib turibdi.", rects: [castRect("leanBurgundy")], z: castZ("leanBurgundy") },
      { id: "boyfriends", title: "Yana uch «sevgili»", text: "«Gelik»ka suyanib turgan yana uch yigit — qizning boshqa sevgililari. Bobur baqirib ularni ko‘rsatyapti, ular esa kulib turishibdi.", rects: ["leanWhite", "leanBlack", "leanCap"].map(castRect), z: castZ("leanCap") },
      { id: "sunroof", title: "Shahriyor Baxtiyorov", text: "«Gelik» lyukidan chiqib, hammaga qo‘l silkitmoqda. Tomoshabinlar uni «jingalak soch» deb taniydi.", rects: [castRect("sunroof")], z: castZ("sunroof") },
      { id: "baby", title: "Shahriyor Baxtiyorov", text: "Chaqaloq rolida: pijama, to‘rli qalpoq va baland ovozda «yig‘lash» — vaynlardagi eng kulgili obrazlaridan biri.", rects: [castRect("baby")], z: castZ("baby") },
      { id: "huvaydo", title: "Huvaydo Jumayeva", text: "Komediya aktrisasi. Uning aytishicha, bugun Bobur Mansurov vaynlarida chiqish serial va kinoda o‘ynashdan ham obro‘liroq.", rects: [castRect("huvaydo")], z: castZ("huvaydo") },
      { id: "sohiba", title: "Sohiba", text: "Bobur Mansurov vaynlaridagi aktrisa. Bu yerda u qozon boshida: ovqat pishguncha hammani kuldiradi.", rects: [castRect("sohiba"), propRect("ochoq")], z: castZ("sohiba") },
      { id: "grandpa", title: "Bobur Mansurov", text: "Jahldor bobo rolida: hassasini silkitib, sho‘x nevarasini quvlayapti.", rects: [castRect("grandpa")], z: castZ("grandpa") },
      { id: "kid", title: "Shahriyor Baxtiyorov", text: "Sho‘x bola rolida: bobosining oldida qiliq qilib, hassadan qochib yuribdi.", rects: [castRect("kid")], z: castZ("kid") },
      { id: "dad", title: "Bobur Mansurov", text: "Gelikli ota rolida: yangi «Gelik» bilan maqtanadi — keyin esa mashinasiga begona yigitlar suyanib olganini ko‘rib, xafa bo‘ladi va «ko‘t»idan o‘t chiqib ketadi.", rects: [castRect("dad")], z: castZ("dad") },
      { id: "bomj", title: "Bobur Mansurov", text: "«Chiqindixonadagi motivator» — eng mashhur vaynlaridan biriga ishora: bomj axlat konteyneridan dollar topib oldi!", rects: [castRect("bomj")], z: castZ("bomj") },
      { id: "trash", title: "Axlat konteyneri", text: "Bobur vayn olishni aynan «musorka»dan boshlagan — Diyora Usmonova bilan ham chiqindixonada vayn suratga olgan.", rects: [propRect("trash")], z: propZ("trash") },
      { id: "seller", title: "Bobur Mansurov", text: "Bozorchi rolida: qovunini maqtab, xaridor chaqiryapti.", rects: [castRect("seller")], z: castZ("seller") },
      { id: "customer", title: "Xaridor ona", text: "Bozor vaynidan: o‘g‘li bilan bozorga chiqqan, narxni tushirmaguncha ketmaydigan xaridor.", rects: [castRect("customer")], z: castZ("customer") },
      { id: "melonboy", title: "Qiziquvchan o‘g‘il", text: "Bozor vaynidan: onasi savdolashayotganda u qovunni tatib ko‘ryapti.", rects: [castRect("melonboy")], z: castZ("melonboy") },
      // Team photo: each person first, the whole group as a fallback
      { id: "team-bobur", title: "Bobur Mansurov", text: "Jamoa sardori — kursdoshlari bilan fotosessiyada, oq kreslo markazida.", rects: [teamRect("bobur")], z: castZ("team") + 0.1 },
      { id: "team-shahriyor", title: "Shahriyor Baxtiyorov", text: "Model, aktyor va bloger. Tomoshabinlar uni «jingalak soch» deb taniydi — jamoadagi rollari bilan mashhur.", rects: [teamRect("shahriyor")], z: castZ("team") + 0.1 },
      { id: "team-ibrat", title: "Ibrat Azamatov", text: "Jamoa a’zosi. Bobur aytishicha, ilk vaynlari aynan Ibrat sabab Instagram’ga joylangan. Ibratning o‘zi: «Boshida besh kishi bo‘ldik, oxirigacha shunday bo‘lamiz».", rects: [teamRect("ibrat")], z: castZ("team") + 0.1 },
      { id: "team-sardor", title: "Sardor", text: "Bobur Mansurov jamoasi a’zosi, Boburning san’at institutidagi kursdoshi.", rects: [teamRect("sardor")], z: castZ("team") + 0.1 },
      { id: "team-ikrom", title: "Ikrom", text: "Bobur Mansurov jamoasi a’zosi, Boburning san’at institutidagi kursdoshi.", rects: [teamRect("ikrom")], z: castZ("team") + 0.1 },
      { id: "team", title: "Bobur Mansurov jamoasi", text: "Besh kishilik jamoa: Bobur, Shahriyor, Ibrat, Sardor va Ikrom. Hammasi san’at institutida birga o‘qigan kursdoshlar, yotoqxonada bir xonada yashashgan.", rects: [castRect("team")], z: castZ("team") },
      { id: "stall", title: "Bozor rastasi", text: "Qovun-tarvuz va tarozi — vaynlardagi bozor sahnalari uchun.", rects: [R(686, 128, 914, 236), R(686, 25, 730, 128), propRect("crate"), propRect("basket")], z: propZ("stall") },
      { id: "camera", title: "Fotosessiya", text: "Kamera jamoaga qaratilgan: besh kursdosh oq kreslo atrofida suratga tushmoqda.", rects: [propRect("camera", 4)], z: propZ("camera") },
      { id: "ringlight", title: "Vayn studiyasi", text: "Telefon va ring-chiroq — butun studiya shu. Bugun Bobur Mansurovning Instagram’da 5,5 milliondan ortiq kuzatuvchisi bor.", rects: [propRect("ringlight", 4)], z: propZ("ringlight") },
      { id: "car", title: "Gelik", text: "Bir paytlar cho‘ntagida 5 ming so‘m ham bo‘lmagan aktyorning hozir shahar markazida uyi va qimmatbaho avtomobillari bor.", rects: [propRect("car")], z: propZ("car") },
      { id: "topchan", title: "So‘ri", text: "Hovlidagi so‘ri: choy, non va uzum. Bobur oddiy odamlar hayotidan kulgili videolar olishi bilan boshqa vaynerlardan ajralib turadi.", rects: [propRect("topchan")], z: propZ("topchan") },
      { id: "yard", title: "Bobur Mansurov · vayn hovlisi", text: "Oddiy o‘zbek hovlisi — Bobur Mansurov jamoasining vayn suratga olish maydoni.", floor: true, z: -Infinity },
    ].sort((a, b) => b.z - a.z),

    init() {
      return {};
    },

    drawStatic(g) {
      g.save();
      g.translate(0, -LIFT);
      drawPlinth(g);
      g.drawImage(this.images.room, -ART.cx / ART.s, -ART.cy / ART.s, ART.w / ART.s, ART.h / ART.s);
      for (const p of Object.values(PROPS)) {             // contact shadows under the props
        const c = px(p.at[0], p.at[1] + p.shadow[0]);
        shadow(g, c[0], c[1], p.shadow[1] / ART.s, 0.22);
      }
      g.restore();
    },

    drawDynamic(g, t) {
      g.save();
      g.translate(0, -LIFT);
      const { props } = this.images;

      // Props and people painted back to front by the height of their base / feet
      const items = [];
      const order = {};
      for (const [name, p] of Object.entries(PROPS)) {
        const a = px(p.at[0], p.at[1]);
        order[name] = p.depth !== undefined ? px(0, p.depth)[1] : a[1];
        items.push([order[name], () => sprite(g, this.images[p.img || "props"], p.f, a[0], a[1], p.flip)]);
      }
      for (const [x, y, name, flip, fps, phase, on, scale = 1, after] of CAST) {
        const list = FRAMES[name];
        const atlas = this.images[FRAME_ATLAS[name] || "cast"];
        const a = px(x, y);
        const lift = on === "topchan" ? TOPCHAN_TOP / ART.s : 0;
        // on: stands on a prop; after: stands in front of a prop whose base point lies further forward
        const key = on ? order[on] + 0.01 : after ? order[after] + 0.02 : a[1];
        items.push([key, () => {
          let fi = frameIndex(list, t, fps, phase), f = list[fi], img = atlas, burn = 0;
          if (name === "dad") {                                    // timed story instead of a plain loop
            const st = dadState(t, phase);
            f = FRAMES[st.key[0]][st.key[1]]; img = this.images[FRAME_ATLAS[st.key[0]] || "cast"]; burn = st.burn; fi = -1;
          }
          const hop = (f[5] || 0) * ATLAS_SCALE / ART.s;
          const facing = flip !== Boolean(FACES_RIGHT[name] && FACES_RIGHT[name][fi]);   // per-frame facing fix
          if (!on) shadow(g, a[0], a[1], 4.2 * scale, 0.24);
          const back = flip ? -1 : 1;                               // he faces left, so his back is screen-right
          if (burn > 0) {                                           // his trousers catch fire: smoke and flames out of the seat
            smokeFx(g, a[0], a[1], t, burn, back);
            flameFx(g, a[0], a[1], t, burn, back);
          }
          sprite(g, img, f, a[0], a[1] - lift - hop, facing, scale, TILT[name]);
          if (on === "car") spriteClipped(g, props, PROPS.car, SUNROOF_LIP);   // body sinks into the sunroof
        }]);
      }
      items.sort((a, b) => a[0] - b[0]);
      for (const it of items) it[1]();
      const bomj = CAST[at("bomj")], bp = px(bomj[0], bomj[1]);
      bills(g, bp[0], bp[1], t);

      // Ring light breathes softly; the G-class flashes its headlight now and then
      glow(g, RING, 4.5, "#fff1c9", 0.16 + 0.06 * Math.sin(t * 2.2));
      const beat = t % 5;
      glow(g, HEADLIGHT, 3, "#fff4c2", beat < 0.15 || (beat > 0.3 && beat < 0.45) ? 0.5 : 0);
      g.restore();
    },
  });
})();
