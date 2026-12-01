/* ═══════════════════════════════════════════════════════════════
   BLOCK · Ozoda Nursaidova — "Ko'k jiguli" courtyard
   Edge room on the back-left side of the floor: only the outer (back-left) wall.
   Room art, singer, clip characters and neighbours were generated with GPT Image 2.6
   from the clip poster and photos of the singer. The code places and animates them.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  const KF = window.KF;
  const { K } = KF.iso;
  const { OX, OY } = KF.Block;

  // ───────────── Art geometry (pixels of room.webp) ─────────────
  // Floor diamond 1536 px wide (6 px per unit), edges at 30°; cx, cy = back floor corner.
  // The floor was warped so its back edges (not only the front ones) sit exactly on the grid cell.
  const ART = { s: 6, w: 1537, h: 1539, cx: 768, cy: 649.6 };
  const LIFT = 10;            // floor sits on top of the grid rims (rim height 10), flush with the cell lines
  const SPRITE_SCALE = 0.8;   // neighbours and clip characters ≈ 27 units tall
  const SINGER_SCALE = 0.53;  // singer atlas is higher-res; ≈ 32 units, a little taller than the crowd

  /** Room-art pixel → block-local units (origin at the back floor corner). */
  const px = (x, y) => [(x - ART.cx) / ART.s, (y - ART.cy) / ART.s];
  /** Room-art pixel rectangle → tile rectangle for hotspots. */
  const R = (x0, y0, x1, y1) => {
    const a = px(x0, y0), b = px(x1, y1);
    return [a[0] + OX, a[1] + OY - LIFT, b[0] + OX, b[1] + OY - LIFT];
  };

  // ───────────── Atlases: frames are [x, y, w, h, footX] ─────────────
  const SINGER_FRAMES = [[0, 10, 97, 360, 48.3], [105, 9, 98, 361, 52.1], [211, 10, 99, 360, 47.5], [318, 0, 121, 370, 40.8], [447, 9, 98, 361, 50.5], [553, 10, 121, 360, 56.1], [682, 10, 96, 360, 42.2], [786, 10, 95, 360, 47.6]];
  const FRAMES = {
    // 1990s neighbours, seen from behind (they face up-left, towards the stage)
    grandma: [[0, 0, 123, 185, 60.3], [131, 0, 108, 185, 44.9], [247, 0, 108, 185, 45.2], [363, 0, 120, 185, 58.0]],
    cap: [[0, 208, 138, 197, 56.4], [146, 201, 139, 204, 57.2], [293, 193, 122, 212, 42.7], [423, 207, 127, 198, 53.1]],
    bow: [[0, 435, 90, 142, 45.7], [98, 413, 89, 164, 42.9], [195, 426, 96, 151, 45.6], [299, 435, 85, 142, 41.2]],
    boombox: [[0, 585, 132, 194, 62.5], [140, 585, 130, 194, 54.4], [278, 586, 132, 193, 50.5], [418, 585, 135, 194, 56.9]],
    scarf: [[0, 796, 179, 201, 68.0], [187, 789, 201, 208, 70.9], [396, 787, 202, 210, 71.9], [606, 797, 186, 200, 71.2]],
    // characters from the clip poster, three-quarter front view (they face down-right)
    redDress: [[0, 1005, 87, 205, 35.2], [95, 1006, 103, 204, 52.7], [206, 1005, 98, 205, 52.1], [312, 1005, 84, 205, 34.6]],
    whiteSuit: [[0, 1218, 99, 206, 45.4], [107, 1219, 103, 205, 53.3], [218, 1222, 110, 202, 55.3], [336, 1218, 96, 206, 43.7]],
    pinkDress: [[0, 1432, 92, 206, 36.5], [100, 1432, 79, 206, 38.5], [187, 1432, 94, 206, 44.5], [289, 1432, 87, 206, 37.5]],
    denim: [[0, 1646, 110, 205, 51.4], [118, 1653, 108, 198, 53.8], [234, 1647, 108, 204, 53.6], [350, 1646, 112, 205, 51.5]],
  };
  const HOP = { bow: [0, 3, 2, 0] };   // the little girl leaves the floor on her jump frames

  // ───────────── Kids who ran over from the Ozodbek Nazarbekov hall (assets/ozod/sprites.webp) ─────────────
  // Same atlas and scale as that block; seen from behind, facing up-left towards the stage
  const KID_FRAMES = {
    fanHood: [[0, 0, 105, 182, 60.5], [111, 0, 118, 182, 71.0], [235, 0, 118, 182, 63.5], [359, 0, 105, 182, 61.0]],
    fanPhone: [[0, 188, 79, 183, 39.8], [85, 188, 80, 183, 36.0], [171, 188, 78, 183, 37.6], [255, 188, 78, 183, 37.6]],
    fanWave: [[0, 377, 123, 195, 35.5], [129, 377, 102, 195, 35.5], [237, 377, 108, 195, 37.5], [351, 377, 121, 195, 36.5]],
    fanGirl: [[0, 578, 92, 207, 50.5], [98, 578, 83, 207, 41.5], [187, 578, 83, 207, 40.3], [276, 578, 92, 207, 49.3]],
  };
  const KID_HOP = { fanHood: [0, 1.5, 4, 1.5] };   // the jumping kid leaves the floor on the peak frame

  // ───────────── Layout (room-art pixels) ─────────────
  const SINGER_AT = [700, 745];   // on the carpet of the little stage
  // [x, y, frames, flip, fps, phase]
  const CLIP_CAST = [
    [815, 897, "redDress", false, 4, 0],      // the couple dance facing each other
    [900, 921, "whiteSuit", true, 4, 2],
    [1015, 872, "pinkDress", true, 3, 1],
    [640, 1200, "denim", true, 3, 0.5],       // by the car's front
  ];
  const NEIGHBOURS = [
    [1000, 1038, "grandma", 2.2, 0], [1125, 989, "cap", 2, 1.3], [895, 1060, "bow", 3, 0.4],
    [1085, 1121, "boombox", 2.5, 2.1], [1225, 1068, "scarf", 2.4, 0.9], [975, 1181, "cap", 1.8, 2.7],
    [850, 1166, "scarf", 2.1, 1.6], [1180, 1200, "grandma", 2, 3.1], [1310, 1146, "bow", 2.8, 1.1],
  ];

  // [x, y, frames, fps, phase] — jumping kids in front of the little stage
  const KIDS = [
    [560, 905, "fanHood", 2.6, 0], [660, 950, "fanWave", 2.2, 1.1], [760, 1010, "fanGirl", 2.4, 0.5],
    [790, 1260, "fanPhone", 2, 2.3], [905, 1320, "fanHood", 2.8, 1.7],
  ];

  // Warm bulbs on the wall string and the car's four round headlights (room-art pixels)
  const BULBS = [[89, 507], [147, 465], [213, 431], [276, 399], [334, 363], [398, 323], [464, 281], [528, 249], [588, 208], [652, 168], [712, 132]];
  const HEADLIGHTS = [[407, 1177], [430, 1173], [523, 1141], [545, 1135]];

  // ═════════════ DRAWING HELPERS ═════════════

  /** Draw one atlas frame with its feet at local point (x, y). */
  function sprite(g, atlas, f, x, y, flip, scale) {
    const k = (scale || SPRITE_SCALE) / ART.s;
    const w = f[2] * k, h = f[3] * k, ax = f[4] * k;
    g.save();
    g.globalAlpha = 0.26;
    g.fillStyle = "#000000";
    g.beginPath();
    g.ellipse(x, y, w * 0.34, w * 0.34 * K, 0, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha = 1;
    g.translate(x, y);
    if (flip) g.scale(-1, 1);
    g.drawImage(atlas, f[0], f[1], f[2], f[3], -ax, -h, w, h);
    g.restore();
  }

  const frameIndex = (list, t, fps, phase) => Math.floor(t * fps + (phase || 0)) % list.length;

  /** Soft additive glow at art-pixel points. */
  function glow(g, points, radius, color, alphaAt) {
    g.save();
    g.globalCompositeOperation = "lighter";
    g.fillStyle = color;
    points.forEach((pt, i) => {
      const a = alphaAt(i);
      if (a <= 0) return;
      const p = px(pt[0], pt[1]);
      g.globalAlpha = a;
      g.beginPath();
      g.arc(p[0], p[1], radius, 0, Math.PI * 2);
      g.fill();
    });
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

  // ═════════════ BLOCK DEFINITION ═════════════

  KF.defineBlock({
    id: "nursaidova-kok-jiguli",
    title: "Ozoda Nursaidova · Ko‘k jiguli",
    socials: [
      { type: "instagram", href: "https://www.instagram.com/ozodaofficial/" },
    ],
    song: "assets/audio/ozoda.mp3",   // played on a tap in this room (the file starts at the chosen second)
    assets: {
      room: "assets/ozoda/room.webp",
      atlas: "assets/ozoda/sprites.webp",
      singer: "assets/ozoda/singer.webp",
      kids: "assets/ozod/sprites.webp",
    },

    hotspots: [
      { id: "singer", title: "Ozoda Nursaidova", text: "O‘zbekistonda xizmat ko‘rsatgan artist. 2000-yilda uning «Ketma» qo‘shig‘i YouTube’dan ancha oldin butun MDHga tarqalgan.", rects: [R(655, 534, 750, 751)] },
      { id: "car", title: "Ko‘k jiguli", text: "2024-yilgi xitidagi ko‘k «Jiguli». Klip yuklanganidan ikki hafta o‘tib YouTube’da 47,5 million martadan ko‘p ko‘rilgan.", rects: [R(125, 966, 575, 1245)] },
      { id: "story", title: "O‘z hayotidan", text: "Ozodaning aytishicha, klip uning o‘z hayotidan olingan. Keyinroq «Lada» qo‘shig‘i bu hikoyani yakunlagan.", rects: [R(20, 140, 760, 569)] },
      { id: "kids", title: "Sakrayotgan bolalar", text: "Qo‘shni konsert zalidan yugurib kelishgan — endi Ozodaning qo‘shig‘iga sakrab-sakrab raqs tushishyapti.", rects: KIDS.map(([x, y]) => R(x - 40, y - 165, x + 40, y + 8)) },
      { id: "couple", title: "Klipdagi juftlik", text: "Qora no‘xatli qizil ko‘ylakdagi qiz va oq kostyumdagi yigit — to‘g‘ri klip afishasidan.", rects: [R(770, 740, 960, 934)] },
      { id: "boombox", title: "Kassetali magnitofon", text: "Taburetkadagi kassetali magnitofon — retro uslubdagi qo‘shiq uchun.", rects: [R(865, 652, 960, 838)] },
      { id: "neighbours", title: "Butun mahalla", text: "Qo‘shnilar hovliga qo‘shiq tinglashga chiqishdi: buvijonlar, bolalar va magnitofonli yigit.", rects: [R(830, 860, 1360, 1215)] },
    ],

    init() {
      return {};
    },

    drawStatic(g) {
      g.save();
      g.translate(0, -LIFT);
      drawPlinth(g);
      g.drawImage(this.images.room, -ART.cx / ART.s, -ART.cy / ART.s, ART.w / ART.s, ART.h / ART.s);
      g.restore();
    },

    drawDynamic(g, t) {
      g.save();
      g.translate(0, -LIFT);
      const atlas = this.images.atlas;

      // String bulbs twinkle in a slow wave; the headlights flash twice every few seconds
      glow(g, BULBS, 2.4, "#ffd27a", (i) => 0.18 + 0.14 * Math.sin(t * 3 - i * 0.7));
      const beat = t % 4;
      const flash = beat < 0.15 || (beat > 0.3 && beat < 0.45) ? 0.55 : 0;
      glow(g, HEADLIGHTS, 3.2, "#fff4c2", () => flash);

      // Everyone is painted back to front by the height of their feet
      const items = [];
      const singerAt = px(SINGER_AT[0], SINGER_AT[1]);
      items.push([singerAt[1], () => sprite(g, this.images.singer, SINGER_FRAMES[frameIndex(SINGER_FRAMES, t, 3)], singerAt[0], singerAt[1], true, SINGER_SCALE)]);  // mirrored: she turns towards the crowd on her right
      for (const c of CLIP_CAST) {
        const p = px(c[0], c[1]);
        items.push([p[1], () => sprite(g, atlas, FRAMES[c[2]][frameIndex(FRAMES[c[2]], t, c[4], c[5])], p[0], p[1], c[3])]);
      }
      // Neighbours face up-left by default; anyone standing left of the singer turns to face her
      for (const n of NEIGHBOURS) {
        const p = px(n[0], n[1]);
        const list = FRAMES[n[2]];
        const idx = frameIndex(list, t, n[3], n[4]);
        const hop = HOP[n[2]] ? HOP[n[2]][idx] : 0;
        items.push([p[1], () => sprite(g, atlas, list[idx], p[0], p[1] - hop, p[0] < singerAt[0])]);
      }
      // Kids from the concert hall: same facing rule as the neighbours
      for (const k of KIDS) {
        const p = px(k[0], k[1]);
        const list = KID_FRAMES[k[2]];
        const idx = frameIndex(list, t, k[3], k[4]);
        const hop = KID_HOP[k[2]] ? KID_HOP[k[2]][idx] : 0;
        items.push([p[1], () => sprite(g, this.images.kids, list[idx], p[0], p[1] - hop, p[0] < singerAt[0])]);
      }
      items.sort((a, b) => a[0] - b[0]);
      for (const it of items) it[1]();
      g.restore();
    },
  });
})();
