/* ═══════════════════════════════════════════════════════════════
   BLOCK · Xamdam Sobirov school-hall concert
   Room art: GPT Image 2.6 (one outer wall — this block sits on the floor's back edge).
   Character frames: Nano Banana 2.1; singers (Xamdam, Rayhon) from reference photos with GPT Image 2.6.
   The code places the frames, animates them and adds lights,
   lettering on top of the room picture.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  const KF = window.KF;
  const { P, K, rng } = KF.iso;
  const { OX, OY } = KF.Block;
  const { textWallX, textWallY } = KF.sprites;

  // ───────────── Art geometry (pixels of room.webp) ─────────────
  // ART: frame the positions below are written in (6 px per unit; cx, cy = back floor corner).
  // ROOM: the room picture, fitted to the engine (floor 1536 px wide, edges at 30°). Its wall top
  // continues the Ozodbek hall's wall line, so the picture sits taller than ART by (ROOM.cy - ART.cy).
  const ART = { s: 6, cx: 768, cy: 623.9 };
  const ROOM = { w: 1537, h: 1526, cx: 768, cy: 637 };
  const LIFT = 10;  // floor sits on top of the grid rims (rim height 10), flush with the cell lines
  const SPRITE_SCALE = 1.15;                                     // people ≈ 34 units tall
  const SINGER_SCALE = 0.57;                                     // singer atlas is higher-res
  const RAYHON_SCALE = 0.53;                                     // duet partner, a little shorter than Xamdam

  /** Room-art pixel → block-local units (origin at the back floor corner). */
  const px = (x, y) => [(x - ART.cx) / ART.s, (y - ART.cy) / ART.s];
  /** Room-art pixel rectangle → tile rectangle for hotspots. */
  const R = (x0, y0, x1, y1) => {
    const a = px(x0, y0), b = px(x1, y1);
    return [a[0] + OX, a[1] + OY - LIFT, b[0] + OX, b[1] + OY - LIFT];
  };

  // ───────────── Singer atlas (separate hi-res sheet, half-scale coords) ─────────────
  const SINGER_FRAMES = [[0, 0, 112, 380, 40.5], [120, 0, 146, 380, 36.0], [274, 0, 154, 380, 36.5], [436, 0, 166, 380, 36.5], [610, 0, 174, 380, 36.0], [792, 0, 158, 380, 31.0], [958, 0, 177, 380, 44.0], [1143, 0, 112, 380, 40.5]];  // [x, y, w, h, footX] in singer.webp
  // Rayhon G‘aniyeva, 8-frame singing loop in rayhon.webp; drawn three-quarter front, facing screen-right
  const RAYHON_FRAMES = [[0, 3, 106, 379, 48.0], [114, 3, 182, 379, 49.1], [304, 3, 112, 379, 47.0], [424, 3, 140, 379, 49.0], [572, 1, 164, 381, 58.2], [744, 0, 157, 382, 48.6], [909, 1, 202, 381, 69.5], [1119, 0, 109, 382, 50.6]];
  // The school couple from the «Maktabimda» clip, couple.webp: he faces screen-right, she faces screen-left
  const COUPLE_FRAMES = {
    schoolBoy: [[6, 6, 223, 394, 48.9], [235, 6, 188, 394, 49.5], [429, 7, 156, 393, 61.5], [591, 11, 151, 389, 54.1]],
    schoolGirl: [[748, 36, 107, 364, 46.8], [861, 40, 106, 360, 46.0], [973, 36, 137, 364, 49.8], [1116, 36, 176, 364, 68.7]],
  };
  const COUPLE_SCALE = 0.48;
  // [x, y, frames, fps, phase] in room-art px: on the floor between the stage steps and the stacked desks
  const COUPLE = [[1050, 990, "schoolBoy", 0.8, 0], [1128, 1032, "schoolGirl", 0.8, 2.5]];
  const FRAMES = {
    fanHood: [[939, 0, 57, 174, 38.9], [342, 0, 70, 184, 37.2]],
    fanPhone: [[434, 200, 63, 163, 34.4], [811, 0, 62, 178, 36.4]],
    fanWave: [[414, 0, 76, 184, 41.8], [265, 0, 75, 185, 42.9]],
    fanGirl: [[499, 200, 58, 162, 28.9], [875, 0, 62, 178, 33.6]],
    elder: [[741, 0, 68, 180, 41.5], [200, 0, 63, 192, 33.3]],
    rose: [[184, 200, 65, 168, 30.8], [367, 200, 65, 164, 30.7]],
    dad: [[0, 0, 61, 198, 26.4], [133, 0, 65, 195, 40.6]],
  };
  const FAN_TYPES = ["fanHood", "fanPhone", "fanWave", "fanGirl", "elder", "rose", "dad"];

  // ───────────── Stage lights on the truss (room-art pixels) ─────────────
  const LAMPS = [
    [807, 162, "#5aa8ff"], [880, 207, "#ff4f6a"], [957, 252, "#4dff88"],
    [1010, 282, "#5aa8ff"], [1070, 316, "#ff4f6a"],
  ];
  const STAGE_CENTER = [753, 796];

  // ═════════════ DRAWING HELPERS ═════════════
  function singerFrame(t, fps) {
    return SINGER_FRAMES[Math.floor(t * fps) % SINGER_FRAMES.length];
  }

  /** Draw one atlas frame with its feet at local point (x, y). */
  function sprite(g, atlas, f, x, y, flip, scale) {
    const k = (scale || SPRITE_SCALE) / ART.s;
    const w = f[2] * k, h = f[3] * k, ax = f[4] * k;
    g.save();
    g.globalAlpha = 0.26;
    g.fillStyle = "#000000";
    g.beginPath();
    g.ellipse(x, y, w * 0.42, w * 0.42 * K, 0, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha = 1;
    g.translate(x, y);
    if (flip) g.scale(-1, 1);
    g.drawImage(atlas, f[0], f[1], f[2], f[3], -ax, -h, w, h);
    g.restore();
  }

  function frameAt(name, t, fps, phase) {
    const list = FRAMES[name];
    return list[Math.floor(t * fps + (phase || 0)) % list.length];
  }

  // ═════════════ DYNAMIC LAYERS ═════════════

  function spotTargets(t) {
    return LAMPS.map((l, i) => {
      const a = t * (0.7 + i * 0.09) + i * 1.9;
      return px(STAGE_CENTER[0] + Math.cos(a) * 117, STAGE_CENTER[1] + Math.sin(a * 1.3) * 44);
    });
  }

  function drawStageGlow(g, t) {
    g.save();
    g.globalCompositeOperation = "lighter";
    g.globalAlpha = 0.2;
    spotTargets(t).forEach((p, i) => {
      g.fillStyle = LAMPS[i][2];
      g.beginPath();
      g.ellipse(p[0], p[1], 11, 11 * K, 0, 0, Math.PI * 2);
      g.fill();
    });
    g.restore();
  }

  function drawBeams(g, t) {
    g.save();
    g.globalCompositeOperation = "lighter";
    g.globalAlpha = 0.11;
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

  /** Wooden base under the floor's front edges, down to the ground (visible where no neighbour rim covers it). */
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

  function drawBanners(g, tick) {
    const pulse = tick % 24 < 12 ? "#ffd24f" : "#ffe08a";
    g.textAlign = "center";  // centred on the black board of the outer wall (x 6..60 along the wall)
    textWallY(g, "XAMDAM", 33, 0, 68.5, 6.5, pulse, 40, "#ff8a1f");
    textWallY(g, "SOBIROV", 33, 0, 60.5, 6.5, pulse, 40, "#ff8a1f");
    g.textAlign = "start";
  }

  // ═════════════ CHARACTERS ═════════════

  function buildCrowd() {
    const r = rng(1989);
    const out = [];
    for (let s = 160; s <= 232; s += 12)
      for (let d = -100; d <= 100; d += 12) {
        const x = (s + d) / 2 + (r() - 0.5) * 5, y = (s - d) / 2 + (r() - 0.5) * 5;
        if (x < 14 || y < 14 || x > 120 || y > 120 || r() < 0.45) continue;
        out.push({ x, y, type: FAN_TYPES[Math.floor(r() * FAN_TYPES.length)], fps: 1.5 + r() * 2, phase: r() * 4 });
      }
    return out;
  }

  // ═════════════ BLOCK DEFINITION ═════════════

  KF.defineBlock({
    id: "sobirov-school-hall",
    title: "Xamdam Sobirov · maktab zalidagi konsert",
    socials: [
      { type: "instagram", href: "https://www.instagram.com/xamdam__sobirov/" },
      { type: "youtube", href: "https://www.youtube.com/channel/UCSzq9nfCAs5WS3S9UED4EBA" },
    ],
    res: 6,
    song: "assets/audio/hamdam.mp3",   // played on a tap in this room (the file starts at the chosen second)
    assets: {
      room: "assets/hamdam/room.webp",
      atlas: "assets/hamdam/sprites.webp",
      singer: "assets/hamdam/singer.webp",
      rayhon: "assets/hamdam/rayhon.webp",
      couple: "assets/hamdam/couple.webp",
    },

    hotspots: [
      { id: "banner", title: "Xamdam Sobirov", text: "O‘zbek estrada xonandasi, 1989-yil 6-yanvarda Navoiy viloyatida tug‘ilgan. Ijodini institutdagi kursdoshlari bilan tuzgan «Mango» guruhida boshlagan, keyin yakkaxon bo‘lgan. Musiqadan oldin kollejni tugatmay Rossiyaga ketgan va qurilishlarda kam maoshga ishlagan.", rects: [R(795, 186, 1135, 478)] },
      { id: "singer", title: "Xamdam Sobirov", text: "San’atkorning o‘zi sahnada — maktab zalida jonli ijro.", rects: [R(665, 669, 782, 893)] },
      { id: "rayhon", title: "Rayhon G‘aniyeva", text: "O‘zbekistonda xizmat ko‘rsatgan artist, 1978-yil 16-sentyabrda Toshkentda aktyorlar oilasida tug‘ilgan: onasi Tamara Shokirova, otasi Otabek G‘aniyev. Professional sahnaga 1999-yilda chiqqan. Xamdam Sobirov bilan «Qizil ko‘ylak» duetini kuylagan — qizil libos ham shu qo‘shiqdan.", rects: [R(820, 650, 915, 870)] },
      { id: "roses", title: "Qora atirgul", text: "Qora atirgullar — Ziyoda bilan kuylagan «Qora atirgul» dueti uchun.", rects: [R(352, 659, 450, 893)] },
      { id: "mango", title: "Mango", text: "Mango yashigi — yakkaxon faoliyatidan oldin kursdoshlari bilan tuzgan «Mango» guruhi sharafiga.", rects: [R(69, 854, 303, 1069)] },
      { id: "board", title: "Maktabimda", text: "Maktab zali «Maktabimda» (2021) qo‘shig‘iga ishora. Afisha.uz uni qo‘shiq va kliplaridagi yangi yo‘nalishning boshlanishi deb ataydi.", rects: [R(987, 424, 1315, 825)] },
      { id: "desks", title: "Taxlangan partalar", text: "Bugun dars yo‘q. Muxlislarga joy bo‘lsin deb partalar devorga surib qo‘yilgan.", rects: [R(1197, 766, 1486, 1069)] },
      { id: "couple", title: "«Maktabimda» juftligi", text: "Xamdam Sobirovning «Maktabimda» klipidagi juftlik: oq ko‘ylakli bola qizga sevgi maktubini uzatadi, o‘rimiga oq lenta taqqan qiz esa uyalib kuladi.", rects: [R(1000, 785, 1178, 1042)] },
      { id: "crowd", title: "Muxlislar", text: "Telefoniga yozib olayotgan, qo‘l silkitayotgan va qora atirgul tutgan muxlislar.", rects: [R(196, 923, 1339, 1421)] },
    ],

    init(seed) {
      const r = rng(seed + 6);
      return { crowd: buildCrowd() };
    },

    drawStatic(g) {
      g.save();
      g.translate(0, -LIFT);
      drawPlinth(g);
      const room = this.images.room;
      g.drawImage(room, -ROOM.cx / ART.s, -ROOM.cy / ART.s, ROOM.w / ART.s, ROOM.h / ART.s);
      g.restore();
    },

    drawDynamic(g, t, tick, s) {
      g.save();
      g.translate(0, -LIFT);
      const atlas = this.images.atlas;
      const singerAtlas = this.images.singer;
      drawBanners(g, tick);
      drawStageGlow(g, t);

      // Rayhon stands just behind and right of Xamdam, mirrored to sing towards him and the hall
      const rayhonAt = px(868, 862);
      const rf = RAYHON_FRAMES[Math.floor(t * 2.6 + 3) % RAYHON_FRAMES.length];
      sprite(g, this.images.rayhon, rf, rayhonAt[0], rayhonAt[1], true, RAYHON_SCALE);

      // Singer (from hi-res singer atlas — 8 frame loop)
      const singerAt = px(714, 879);
      const singerX = singerAt[0];
      sprite(g, singerAtlas, singerFrame(t, 3), singerAt[0], singerAt[1], false, SINGER_SCALE);


      // The «Maktabimda» couple and the crowd, painted back to front
      const items = [];
      for (const [x, y, name, fps, phase] of COUPLE) {
        const p = px(x, y), list = COUPLE_FRAMES[name];
        const f = list[Math.floor(t * fps + phase) % list.length];
        items.push([p[1], () => sprite(g, this.images.couple, f, p[0], p[1], false, COUPLE_SCALE)]);
      }
      for (const f of s.crowd) {
        const p = P(f.x, f.y, 0);
        const fr = frameAt(f.type, t, f.fps, f.phase);
        const hop = f.type === "fanHood" && fr === FRAMES.fanHood[1] ? 3 : 0;
        // Sprites face screen-right by default: fans right of the singer mirror to face him.
        items.push([p[1], () => sprite(g, atlas, fr, p[0], p[1] - hop, p[0] > singerX)]);
      }
      items.sort((a, b) => a[0] - b[0]);
      for (const it of items) it[1]();

      drawBeams(g, t);
      g.restore();
    },
  });
})();
