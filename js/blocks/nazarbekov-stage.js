/* ═══════════════════════════════════════════════════════════════
   BLOCK · Ozodbek Nazarbekov concert hall
   Room art, singer, band, dancers and audience were generated with GPT Image 2.6.
   The singer was generated from reference photos.
   The code places the frames, animates them and adds stage lights.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  const KF = window.KF;
  const { P, K, rng } = KF.iso;
  const { OX, OY } = KF.Block;

  // ───────────── Art geometry (pixels of room.webp) ─────────────
  const ART = { s: 6, w: 1537, h: 1533, cx: 768.0, cy: 643.2 }; // cx, cy: back floor corner
  const DROP = -10; // floor sits on top of the grid rims (rim height 10), flush with the cell lines
  const SPRITE_SCALE = 0.8;                                      // people ≈ 25 units tall
  const SINGER_SCALE = 0.6;                                      // singer atlas is higher-res; body ≈ 34 units, the tallest on stage

  /** Room-art pixel → block-local units (origin at the back floor corner). */
  const px = (x, y) => [(x - ART.cx) / ART.s, (y - ART.cy) / ART.s];
  /** Room-art pixel rectangle → tile rectangle for hotspots. */
  const R = (x0, y0, x1, y1) => {
    const a = px(x0, y0), b = px(x1, y1);
    return [a[0] + OX, a[1] + OY + DROP, b[0] + OX, b[1] + OY + DROP];
  };

  // ───────────── Atlases: frames are [x, y, w, h, footX] ─────────────
  const SINGER_FRAMES = [[0, 0, 106, 370, 35.5], [114, 0, 133, 370, 35.5], [255, 0, 154, 370, 52.0], [417, 0, 172, 370, 48.5], [597, 0, 154, 370, 40.5], [759, 0, 174, 370, 32.0], [941, 0, 121, 370, 31.5], [1070, 0, 107, 370, 40.5]];
  const FRAMES = {
    // the jumping kids of this atlas (fanHood … fanGirl, y 0–785) now dance in the Ozoda Nursaidova yard
    elder: [[0, 791, 126, 188, 56.9], [132, 791, 110, 188, 47.0], [248, 791, 109, 188, 45.9], [363, 791, 126, 188, 56.0]],
    karnayA: [[0, 985, 220, 212, 31.5], [226, 985, 220, 212, 31.5], [452, 985, 226, 212, 40.0], [684, 985, 222, 212, 32.5]],
    karnayB: [[0, 1203, 225, 229, 32.0], [231, 1203, 225, 229, 29.0], [462, 1203, 218, 229, 25.0], [686, 1203, 226, 229, 30.0]],
    doira: [[0, 1438, 150, 183, 59.0], [156, 1438, 150, 183, 60.0], [312, 1438, 150, 183, 59.5], [468, 1438, 151, 183, 60.0]],
    rubab: [[0, 1627, 187, 187, 63.0], [193, 1627, 187, 187, 63.0], [386, 1627, 187, 187, 63.0], [579, 1627, 187, 187, 62.5]],
    keys: [[0, 1820, 144, 219, 63.5], [150, 1820, 144, 219, 63.0], [300, 1820, 145, 219, 63.0], [451, 1820, 145, 219, 63.0]],
    dancerA: [[0, 2045, 92, 201, 33.0], [98, 2045, 120, 201, 49.0], [224, 2045, 144, 201, 62.5], [374, 2045, 135, 201, 54.0], [515, 2045, 114, 201, 41.5], [635, 2045, 92, 201, 34.0]],
    dancerB: [[0, 2252, 93, 214, 34.5], [99, 2252, 120, 214, 49.5], [225, 2252, 147, 214, 63.5], [378, 2252, 140, 214, 53.5], [524, 2252, 114, 214, 41.0], [644, 2252, 92, 214, 34.0]],
  };
  // Calm young fans (assets/ozod/fans.webp): seen from behind, facing up-left, gently swaying in place
  const FAN_FRAMES = {
    atlasGirl: [[8, 9, 73, 201, 31.2], [89, 9, 85, 201, 39.9], [182, 8, 74, 202, 31.6], [264, 9, 76, 201, 31.6]],
    doppiClap: [[8, 218, 77, 199, 39.4], [93, 218, 70, 199, 32.4], [171, 218, 68, 199, 29.9], [247, 218, 76, 199, 38.1]],
    phoneGirl: [[8, 425, 84, 195, 35.0], [100, 425, 87, 195, 36.7], [195, 425, 84, 195, 35.2], [287, 425, 84, 195, 34.4]],
    heartBoy: [[8, 628, 67, 205, 28.4], [83, 630, 67, 203, 28.0], [158, 628, 67, 205, 28.1], [233, 628, 67, 205, 28.0]],
  };
  // [frames, atlas] — the elder still comes from the main atlas
  const FAN_TYPES = [["atlasGirl", "fans"], ["doppiClap", "fans"], ["phoneGirl", "fans"], ["elder", "atlas"], ["heartBoy", "fans"], ["atlasGirl", "fans"]];

  // ───────────── Guests borrowed from the Xamdam Sobirov hall (assets/hamdam/sprites.webp) ─────────────
  const GUEST_SCALE = 0.85;
  const GUEST_FRAMES = {
    fanHood: [[939, 0, 57, 174, 38.9], [342, 0, 70, 184, 37.2]],
    fanPhone: [[434, 200, 63, 163, 34.4], [811, 0, 62, 178, 36.4]],
    fanWave: [[414, 0, 76, 184, 41.8], [265, 0, 75, 185, 42.9]],
    fanGirl: [[499, 200, 58, 162, 28.9], [875, 0, 62, 178, 33.6]],
    elder: [[741, 0, 68, 180, 41.5], [200, 0, 63, 192, 33.3]],
    rose: [[184, 200, 65, 168, 30.8], [367, 200, 65, 164, 30.7]],
    dad: [[0, 0, 61, 198, 26.4], [133, 0, 65, 195, 40.6]],
  };
  const GUEST_TYPES = ["dad", "rose", "fanGirl", "fanPhone", "fanWave", "elder"];
  // In pairs (a back and a front row) on the carpet in front of the stage: left rosette, centre medallion, right stairs
  const GUEST_SPOTS = [[560, 1018], [605, 1045], [745, 1040], [795, 1066], [985, 990], [1030, 1016]];

  // Shown both on the singer himself and on his name banner on the back wall
  const BIO = "O‘zbek xonandasi, 1974-yil 7-mayda Andijon viloyatining Shahrixon tumanida tug‘ilgan. 1994-yildan sahnada, 2002–2008-yillarda «O‘zbeknavo» ansamblining yakkaxoni bo‘lgan, keyinroq O‘zbekiston Madaniyat vaziri bo‘lgan.";

  // ───────────── Layout (room-art pixels) ─────────────
  const SINGER_AT = [740, 888];   // front of the stage, beside the microphone stand
  const DANCERS = [[560, 835, "dancerA", false], [985, 840, "dancerB", true]];
  const BAND = [
    [480, 830, "karnayA", false, 3, 0],
    [1060, 835, "karnayB", true, 3, 1.5],
    [640, 770, "doira", false, 4, 0.7],
    [770, 745, "rubab", true, 3, 2.2],
    [905, 770, "keys", true, 3.5, 1.1],
  ];
  const FAN_SPOTS = [[620, 1000], [700, 990], [840, 995], [920, 1005], [680, 1060], [870, 1065]];

  // ───────────── Stage lights on the truss ─────────────
  const LAMPS = [
    [447, 322, "#5aa8ff"], [552, 262, "#ffd24f"], [657, 208, "#ff4fd8"],
    [895, 208, "#ffd24f"], [997, 262, "#ff4fd8"], [1100, 322, "#5aa8ff"],
  ];
  const STAGE_CENTER = [770, 800];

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

  function pick(list, t, fps, phase) {
    return list[Math.floor(t * fps + (phase || 0)) % list.length];
  }
  const frameIndex = (list, t, fps, phase) => Math.floor(t * fps + (phase || 0)) % list.length;

  // ═════════════ DYNAMIC LAYERS ═════════════

  function spotTargets(t) {
    return LAMPS.map((l, i) => {
      const a = t * (0.7 + i * 0.09) + i * 1.9;
      return px(STAGE_CENTER[0] + Math.cos(a) * 190, STAGE_CENTER[1] + Math.sin(a * 1.3) * 60);
    });
  }

  function drawStageGlow(g, t) {
    g.save();
    g.globalCompositeOperation = "lighter";
    g.globalAlpha = 0.1;
    spotTargets(t).forEach((p, i) => {
      g.fillStyle = LAMPS[i][2];
      g.beginPath();
      g.ellipse(p[0], p[1], 6, 6 * K, 0, 0, Math.PI * 2);
      g.fill();
    });
    g.restore();
  }

  function drawBeams(g, t) {
    g.save();
    g.globalCompositeOperation = "lighter";
    g.globalAlpha = 0.05;
    spotTargets(t).forEach((p, i) => {
      const src = px(LAMPS[i][0], LAMPS[i][1]);
      g.fillStyle = LAMPS[i][2];
      g.beginPath();
      g.moveTo(src[0], src[1]);
      g.lineTo(p[0] - 10, p[1]);
      g.lineTo(p[0] + 10, p[1]);
      g.closePath();
      g.fill();
    });
    g.restore();
  }

  // ═════════════ BLOCK DEFINITION ═════════════

  KF.defineBlock({
    id: "nazarbekov-stage",
    title: "Ozodbek Nazarbekov · konsert zali",
    socials: [
      { type: "instagram", href: "https://www.instagram.com/ozodbek_axmadovich/" },
    ],
    res: 6,
    song: "assets/audio/ozod.mp3",   // played on a tap in this room (the file starts at the chosen second)
    assets: {
      room: "assets/ozod/room.webp",
      atlas: "assets/ozod/sprites.webp",
      singer: "assets/ozod/singer.webp",
      guests: "assets/hamdam/sprites.webp",
      fans: "assets/ozod/fans.webp",
    },

    hotspots: [
      { id: "singer", title: "Ozodbek Nazarbekov", text: BIO, rects: [R(700, 700, 790, 890)] },
      { id: "karnay", title: "Karnay", text: "Ikki sozanda uzun mis karnaylarni sahna uzra ko‘taradi. Aynan shu karnaylar o‘zbek to‘ylari va bayramlarini boshlab beradi.", rects: [R(440, 700, 540, 860), R(1010, 700, 1110, 865)] },
      { id: "dancers", title: "Atlas raqqosalari", text: "Liboslar atlas ipagining ikat naqshida. Farg‘ona vodiysidagi Marg‘ilon aynan shu mato bilan mashhur.", rects: [R(520, 690, 610, 840), R(940, 690, 1030, 845)] },
      { id: "doira", title: "Doira", text: "Ichiga metall halqalar qadalgan doira. Butun ansamblning ritmini ushlab turadi.", rects: [R(590, 640, 690, 775)] },
      { id: "rubab", title: "Rubob", text: "Mediator bilan chalinadigan uzun dastali torli soz.", rects: [R(720, 620, 830, 750)] },
      { id: "keys", title: "Sintezator", text: "Har bir to‘y ansamblida bor. Bu sozanda orqa burchakdan hech qayoqqa ketmaydi.", rects: [R(850, 640, 960, 775)] },
      { id: "camera", title: "Kamera", text: "Qizil chiroq yonib turibdi — bugungi konsert yozib olinmoqda.", rects: [R(700, 1100, 840, 1460)] },
      { id: "speakers", title: "Kolonkalar", text: "Sahnaning ikki tomonida odam bo‘yi baravar kolonkalar.", rects: [R(335, 645, 435, 865), R(1100, 645, 1200, 865)] },
      { id: "marquee", title: "Ozodbek Nazarbekov", text: BIO, rects: [R(690, 290, 850, 600)] },
      { id: "crowd", title: "Tomoshabinlar", text: "Yoshlar qo‘shiqni maromida, sekin chayqalib tinglashadi: kimdir ohista qarsak chaladi, kimdir qo‘lini ko‘ksiga qo‘ygan, kimdir konsertni telefoniga yozib oladi.", rects: [R(520, 930, 1070, 1090)] },
    ],

    init(seed) {
      const r = rng(seed + 7);
      const crowd = FAN_SPOTS.map((p, i) => {
        const [type, atlas] = FAN_TYPES[i % FAN_TYPES.length];
        return { at: px(p[0], p[1]), type, atlas, fps: 0.9 + r() * 0.6, phase: r() * 4 };   // slow: they sway, not jump
      });
      const guests = GUEST_SPOTS.map((p, i) => ({ at: px(p[0], p[1]), type: GUEST_TYPES[i % GUEST_TYPES.length], fps: 1.6 + r() * 1.4, phase: r() * 4 }));
      return { crowd, guests };
    },

    drawStatic(g) {
      g.save();
      g.translate(0, DROP);
      // Plinth under the floor edges so the room reads as a solid cube
      const T = 10, NK = 128 * K, L = [-128, NK], B = [0, 2 * NK], Rt = [128, NK];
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
      g.strokeStyle = "#d9a441"; g.lineWidth = 0.7;
      g.beginPath(); g.moveTo(L[0], L[1] + 1.2); g.lineTo(B[0], B[1] + 1.2); g.lineTo(Rt[0], Rt[1] + 1.2); g.stroke();
      const room = this.images.room;
      g.drawImage(room, -ART.cx / ART.s, -ART.cy / ART.s, ART.w / ART.s, ART.h / ART.s);
      g.restore();
    },

    drawDynamic(g, t, tick, s) {
      g.save();
      g.translate(0, DROP);
      const atlas = this.images.atlas;
      const singerAtlas = this.images.singer;
      drawStageGlow(g, t);
      drawBeams(g, t);

      // Everyone is painted back to front by the height of their feet
      const items = [];
      const singerAt = px(SINGER_AT[0], SINGER_AT[1]);
      const singerX = singerAt[0];
      items.push([singerAt[1], () => sprite(g, singerAtlas, pick(SINGER_FRAMES, t, 3), singerAt[0], singerAt[1], false, SINGER_SCALE)]);

      const sway = Math.sin(t * 2) * 0.8;
      DANCERS.forEach((d, i) => {
        const p = px(d[0], d[1]);
        items.push([p[1], () => sprite(g, atlas, pick(FRAMES[d[2]], t, 5, i * 2), p[0] + (d[3] ? -sway : sway), p[1], d[3])]);
      });
      for (const b of BAND) {
        const p = px(b[0], b[1]);
        items.push([p[1], () => sprite(g, atlas, pick(FRAMES[b[2]], t, b[4], b[5]), p[0], p[1], b[3])]);
      }
      // Audience frames face up-left by default; fans left of the singer mirror to face him
      for (const f of s.crowd) {
        const list = f.atlas === "fans" ? FAN_FRAMES[f.type] : FRAMES[f.type];
        const img = f.atlas === "fans" ? this.images.fans : atlas;
        const idx = frameIndex(list, t, f.fps, f.phase);
        items.push([f.at[1], () => sprite(g, img, list[idx], f.at[0], f.at[1], f.at[0] < singerX)]);
      }
      // Sobirov-hall guests face up-right by default; mirror them when they stand right of the singer
      for (const f of s.guests) {
        const idx = frameIndex(GUEST_FRAMES[f.type], t, f.fps, f.phase);
        items.push([f.at[1], () => sprite(g, this.images.guests, GUEST_FRAMES[f.type][idx], f.at[0], f.at[1], f.at[0] > singerX, GUEST_SCALE)]);
      }
      items.sort((a, b) => a[0] - b[0]);
      for (const it of items) it[1]();
      g.restore();
    },
  });
})();
