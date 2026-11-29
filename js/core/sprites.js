/* ═══════════════════════════════════════════════════════════════
   SPRITES — outlined cartoon people and wall lettering
   People are drawn in screen space around their feet: (0,0) is the
   ground point, negative y is up, one unit is one world unit.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  const KF = window.KF;
  const { P, INK, planeX, planeY } = KF.iso;

  // ═════════════ DRAWING HELPERS ═════════════

  /** Thick rounded line with an ink edge (limbs, sticks, necks). */
  function tube(g, pts, w, col) {
    g.lineCap = "round";
    g.lineJoin = "round";
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.strokeStyle = INK;
    g.lineWidth = w + 0.7;
    g.stroke();
    g.strokeStyle = col;
    g.lineWidth = w;
    g.stroke();
  }

  /** Fill the current path and give it an ink edge. */
  function ink(g, col, w) {
    g.fillStyle = col;
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = w || 0.35;
    g.stroke();
  }

  function rrect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }

  function disc(g, x, y, rx, ry) {
    g.beginPath();
    g.ellipse(x, y, rx, ry || rx, 0, 0, Math.PI * 2);
  }

  // ═════════════ PERSON PARTS ═════════════

  // Arm poses as [elbow, hand] for the right arm; the left arm is mirrored.
  const POSES = {
    down: [[3.4, -9], [3.6, -6.2]],
    up: [[4.4, -13.4], [3.8, -18]],
    out: [[5.2, -11], [7.6, -12.2]],
    mic: [[3.8, -8.6], [1.3, -11.4]],
    fwd: [[3.6, -8.6], [1.7, -7.4]],
  };

  function drawArm(g, o, side, pose) {
    if (pose === "none") return;
    const pts = typeof pose === "string" ? POSES[pose].map((q) => [q[0] * side, q[1]]) : pose;
    tube(g, [[2.5 * side, -11.3], pts[0], pts[1]], 1.5, o.top);
    disc(g, pts[1][0], pts[1][1], 0.9);
    ink(g, o.skin, 0.3);
    if (o.phone && side > 0 && pose === "up") {
      g.globalAlpha = 0.25;
      disc(g, pts[1][0], pts[1][1] - 1.6, 3);
      g.fillStyle = "#bfe6ff";
      g.fill();
      g.globalAlpha = 1;
      rrect(g, pts[1][0] - 0.9, pts[1][1] - 3.1, 1.8, 2.9, 0.4);
      ink(g, "#f4f8ff", 0.3);
    }
  }

  function drawLegs(g, o) {
    tube(g, [[-1.3, -6.2], [-1.4, -0.9]], 1.9, o.bottom);
    tube(g, [[1.3, -6.2], [1.4, -0.9]], 1.9, o.bottom);
    for (const s of [-1, 1]) {
      disc(g, 1.5 * s, -0.5, 1.3, 0.75);
      ink(g, "#1a1418", 0.3);
    }
  }

  function drawSkirt(g, o) {
    const hem = () => {
      g.beginPath();
      g.moveTo(-2.4, -7.6);
      g.lineTo(2.4, -7.6);
      g.lineTo(5.2, -1.4);
      g.quadraticCurveTo(0, 0.8, -5.2, -1.4);
      g.closePath();
    };
    g.save();
    hem();
    g.clip();
    g.lineCap = "butt";
    for (let i = 0; i < 9; i++) {
      g.beginPath();
      g.moveTo(-2 + i * 0.5, -8);
      g.lineTo(-6 + i * 1.5, 1);
      g.strokeStyle = o.skirt[i % o.skirt.length];
      g.lineWidth = 1.7;
      g.stroke();
    }
    g.restore();
    hem();
    g.strokeStyle = INK;
    g.lineWidth = 0.35;
    g.stroke();
  }

  function drawTorso(g, o) {
    rrect(g, -2.7, -12.7, 5.4, 7.4, 1.5);
    ink(g, o.top);
    if (o.shirt && !o.back) {
      g.beginPath();
      g.moveTo(-1.1, -12.6);
      g.lineTo(1.1, -12.6);
      g.lineTo(0, -9.4);
      g.closePath();
      g.fillStyle = o.shirt;
      g.fill();
    }
  }

  function drawHead(g, o) {
    const cy = -15.4;
    if (o.braids) {
      tube(g, [[-2.2, cy], [-3.2, -9]], 0.9, o.hair);
      tube(g, [[2.2, cy], [3.2, -9]], 0.9, o.hair);
    }
    disc(g, 0, cy, 2.75);
    ink(g, o.back ? o.hair : o.skin);
    if (!o.back) {
      g.beginPath();
      g.arc(0, cy - 0.2, 2.85, Math.PI * 1.02, Math.PI * 1.98);
      g.quadraticCurveTo(0, cy - 1.5, -2.8, cy - 0.3);
      g.closePath();
      ink(g, o.hair, 0.3);
      g.fillStyle = INK;
      disc(g, -1, cy + 0.5, 0.36); g.fill();
      disc(g, 1, cy + 0.5, 0.36); g.fill();
      if (o.sing) { disc(g, 0, cy + 1.7, 0.55, 0.7); g.fill(); }
    }
    if (o.hat) {
      rrect(g, -2.2, cy - 3.5, 4.4, 1.8, 0.5);
      ink(g, o.hat, 0.3);
      if (o.hatTrim) {
        g.fillStyle = o.hatTrim;
        for (const dx of [-1.2, 0, 1.2]) { disc(g, dx, cy - 2.6, 0.3); g.fill(); }
      }
    }
  }

  // ═════════════ PERSON ═════════════

  /**
   * Draw a figure standing at world point (x, y, z).
   * o: { x, y, z, bob, skin, hair, hat, hatTrim, top, shirt, bottom,
   *      skirt:[colours], braids, armR, armL, back, phone, sing,
   *      under(g), extra(g) } — under/extra draw props in the figure's space.
   */
  function person(g, o) {
    o.skin = o.skin || "#dba577";
    o.hair = o.hair || "#1b1410";
    o.bottom = o.bottom || "#22242e";
    const ground = P(o.x, o.y, o.z || 0);

    g.save();
    g.translate(ground[0], ground[1]);
    g.globalAlpha = 0.28;
    disc(g, 0, 0, 3.6, 1.7);
    g.fillStyle = "#000000";
    g.fill();
    g.globalAlpha = 1;

    g.translate(0, -(o.bob || 0));
    if (o.under) o.under(g);
    if (o.skirt) drawSkirt(g, o);
    else drawLegs(g, o);
    drawTorso(g, o);
    drawArm(g, o, 1, o.armR || "down");
    drawArm(g, o, -1, o.armL || "down");
    drawHead(g, o);
    if (o.extra) o.extra(g);
    g.restore();
  }

  // ═════════════ WALL LETTERING ═════════════

  function label(g, str, x, y, size, color, maxW, glow) {
    g.font = `700 ${size}px "IBM Plex Sans", Arial, Helvetica, sans-serif`;
    g.textBaseline = "alphabetic";
    g.lineJoin = "round";
    if (glow) { g.shadowColor = glow; g.shadowBlur = 7; }
    g.fillStyle = color;
    g.fillText(str, x, y, maxW);
    g.shadowBlur = 0;
  }

  /** Text on a wall facing +y, starting at x0 with its baseline at height z. */
  function textWallY(g, str, x0, y, z, size, color, maxW, glow) {
    planeY(g, y, () => label(g, str, x0, -z, size, color, maxW, glow));
  }
  /** Text on a wall facing +x, starting at yStart and running toward smaller y. */
  function textWallX(g, str, yStart, x, z, size, color, maxW, glow) {
    planeX(g, x, () => label(g, str, -yStart, -z, size, color, maxW, glow));
  }

  KF.sprites = { person, tube, ink, rrect, disc, textWallX, textWallY };
})();
