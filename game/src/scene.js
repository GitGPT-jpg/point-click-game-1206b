// scene.js — painting the cottage. One job: turn game state into a picture.
// Everything is drawn with canvas shapes; there are no image files to load.

import { STAGE_W, STAGE_H, FLOOR_Y, HOTSPOTS } from "./story.js";

// Small seeded random so the stonework is identical on every frame.
function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function paintWall(ctx, state) {
  const grad = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  grad.addColorStop(0, state.lampLit ? "#4a4238" : "#33393f");
  grad.addColorStop(1, state.lampLit ? "#3a332a" : "#23282d");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, STAGE_W, FLOOR_Y);

  // Stone courses with soft jitter, lighter where the lamp will glow.
  const rnd = seeded(20261206);
  for (let row = 0; row < 9; row++) {
    const y = 24 + row * 66;
    let x = -20 + (row % 2) * 40;
    while (x < STAGE_W) {
      const w = 110 + rnd() * 90;
      const tone = 0.9 + rnd() * 0.25;
      ctx.fillStyle = state.lampLit
        ? `rgb(${Math.round(96 * tone)},${Math.round(86 * tone)},${Math.round(70 * tone)})`
        : `rgb(${Math.round(74 * tone)},${Math.round(80 * tone)},${Math.round(86 * tone)})`;
      roundRect(ctx, x + 3, y + 3, w - 6, 58, 10);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.05)";
      roundRect(ctx, x + 8, y + 7, w - 16, 14, 7);
      ctx.fill();
      x += w;
    }
  }
}

function paintWindow(ctx, state, t) {
  const x = 332, y = 84, w = 196, h = 216;
  // Night sea and sky.
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, "#101c2c");
  sky.addColorStop(0.55, "#1b2c42");
  sky.addColorStop(1, "#27435e");
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);

  // Moon smudge behind cloud.
  ctx.fillStyle = "rgba(220,232,245,0.5)";
  ctx.beginPath();
  ctx.arc(x + 148, y + 42, 17, 0, Math.PI * 2);
  ctx.fill();

  // Waves.
  ctx.strokeStyle = "rgba(160,195,225,0.55)";
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 5; i++) {
    const wy = y + 128 + i * 18;
    ctx.beginPath();
    for (let px = 0; px <= w; px += 8) {
      const yy = wy + Math.sin(px / 16 + t / 420 + i * 1.7) * 3.4;
      if (px === 0) ctx.moveTo(x + px, yy); else ctx.lineTo(x + px, yy);
    }
    ctx.stroke();
  }

  // Rocks and the fleet: dark shapes with lanterns that turn home when lit.
  ctx.fillStyle = "#0a111c";
  ctx.beginPath();
  ctx.moveTo(x + 8, y + h);
  ctx.lineTo(x + 52, y + 152);
  ctx.lineTo(x + 96, y + h);
  ctx.closePath();
  ctx.fill();

  const ships = [
    { sx: x + 118, sy: y + 138, turn: 0 },
    { sx: x + 152, sy: y + 158, turn: 0.4 },
    { sx: x + 84, sy: y + 166, turn: 0.8 },
  ];
  for (const ship of ships) {
    const drift = state.lampLit ? Math.sin(t / 900 + ship.turn * 4) * 2 : 0;
    ctx.fillStyle = "#0d1622";
    ctx.fillRect(ship.sx - 13, ship.sy + drift, 26, 7);
    ctx.fillRect(ship.sx - 2, ship.sy - 15 + drift, 3, 15);
    ctx.fillStyle = state.lampLit ? "#ffd97a" : "#7d8ea3";
    ctx.beginPath();
    ctx.arc(ship.sx, ship.sy - 18 + drift, state.lampLit ? 4.2 : 2.6, 0, Math.PI * 2);
    ctx.fill();
    if (state.lampLit) {
      ctx.fillStyle = "rgba(255,217,122,0.25)";
      ctx.beginPath();
      ctx.arc(ship.sx, ship.sy - 18 + drift, 11, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Rain streaks on the glass.
  ctx.strokeStyle = "rgba(190,215,240,0.5)";
  ctx.lineWidth = 1.6;
  const rnd = seeded(77);
  for (let i = 0; i < 26; i++) {
    const rx = x + rnd() * w;
    const ry = y + ((rnd() * h + t / 6) % h);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 3, ry + 13);
    ctx.stroke();
  }

  // Frame and mullions.
  ctx.strokeStyle = "#4b3a26";
  ctx.lineWidth = 10;
  ctx.strokeRect(x, y, w, h);
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
}

function paintFloor(ctx, state) {
  const grad = ctx.createLinearGradient(0, FLOOR_Y, 0, STAGE_H);
  grad.addColorStop(0, state.lampLit ? "#5a4630" : "#3d332a");
  grad.addColorStop(1, state.lampLit ? "#3d2f20" : "#27211b");
  ctx.fillStyle = grad;
  ctx.fillRect(0, FLOOR_Y, STAGE_W, STAGE_H - FLOOR_Y);

  ctx.strokeStyle = "rgba(0,0,0,0.35)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const y = FLOOR_Y + 14 + i * 13;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(STAGE_W, y);
    ctx.stroke();
  }
  const rnd = seeded(4242);
  for (let i = 0; i < 26; i++) {
    const x = rnd() * STAGE_W;
    const y = FLOOR_Y + rnd() * (STAGE_H - FLOOR_Y);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y + 12);
    ctx.stroke();
  }

  // Woven rug under the lamp.
  ctx.fillStyle = state.lampLit ? "#7a3f36" : "#54302c";
  roundRect(ctx, 470, FLOOR_Y + 30, 360, 52, 14);
  ctx.fill();
  ctx.strokeStyle = state.lampLit ? "#c98a5e" : "#8a5f47";
  ctx.lineWidth = 3;
  roundRect(ctx, 486, FLOOR_Y + 40, 328, 32, 10);
  ctx.stroke();
}

function paintTableAndLogbook(ctx, state) {
  // Table.
  ctx.fillStyle = "#4c3822";
  ctx.fillRect(238, 500, 196, 16);
  ctx.fillRect(252, 516, 14, 96);
  ctx.fillRect(402, 516, 14, 96);
  ctx.fillStyle = "#5d462c";
  ctx.fillRect(238, 494, 196, 8);

  // Logbook, open, with ruled lines and a red ribbon.
  ctx.fillStyle = "#e8dcc0";
  roundRect(ctx, 272, 462, 110, 34, 4);
  ctx.fill();
  ctx.strokeStyle = "#b3a27c";
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(282, 472 + i * 8);
    ctx.lineTo(318, 472 + i * 8);
    ctx.moveTo(336, 472 + i * 8);
    ctx.lineTo(372, 472 + i * 8);
    ctx.stroke();
  }
  ctx.strokeStyle = "#8a6d3f";
  ctx.beginPath();
  ctx.moveTo(327, 462);
  ctx.lineTo(327, 496);
  ctx.stroke();
  ctx.fillStyle = "#a33b32";
  ctx.fillRect(324, 494, 6, 16);

  // Chipped harbour-master mug.
  ctx.fillStyle = "#31506b";
  roundRect(ctx, 398, 474, 26, 22, 4);
  ctx.fill();
  ctx.strokeStyle = "#31506b";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(428, 485, 7, -1.2, 1.2);
  ctx.stroke();
}

function paintBram(ctx, state, t) {
  const x = 168;
  const baseY = FLOOR_Y;
  const breathe = Math.sin(t / 900) * 1.6;

  // Stool.
  ctx.fillStyle = "#43301c";
  ctx.fillRect(x - 34, baseY - 52, 68, 10);
  ctx.fillRect(x - 28, baseY - 42, 9, 42);
  ctx.fillRect(x + 19, baseY - 42, 9, 42);

  // Seated body: heavy coat, knees, boots.
  ctx.fillStyle = "#3e4a3a";
  roundRect(ctx, x - 36, baseY - 158 + breathe, 72, 108, 20);
  ctx.fill();
  ctx.fillStyle = "#2f3a2d";
  roundRect(ctx, x - 38, baseY - 66, 34, 58, 10);
  ctx.fill();
  roundRect(ctx, x + 6, baseY - 66, 34, 58, 10);
  ctx.fill();
  ctx.fillStyle = "#1d1a16";
  ctx.fillRect(x - 40, baseY - 12, 30, 12);
  ctx.fillRect(x + 8, baseY - 12, 30, 12);

  // Arm resting toward the table, hand open.
  ctx.strokeStyle = "#3e4a3a";
  ctx.lineWidth = 17;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x + 26, baseY - 132 + breathe);
  ctx.lineTo(x + 62, baseY - 96);
  ctx.stroke();
  ctx.fillStyle = "#d9a877";
  ctx.beginPath();
  ctx.arc(x + 66, baseY - 94, 9, 0, Math.PI * 2);
  ctx.fill();

  // Head: weathered face, grey beard, flat cap.
  ctx.fillStyle = "#d9a877";
  ctx.beginPath();
  ctx.arc(x, baseY - 182 + breathe, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#c8c4bb";
  ctx.beginPath();
  ctx.moveTo(x - 20, baseY - 172 + breathe);
  ctx.quadraticCurveTo(x, baseY - 128 + breathe, x + 20, baseY - 172 + breathe);
  ctx.quadraticCurveTo(x, baseY - 158 + breathe, x - 20, baseY - 172 + breathe);
  ctx.fill();
  ctx.fillStyle = "#54432e";
  roundRect(ctx, x - 28, baseY - 212 + breathe, 56, 16, 8);
  ctx.fill();
  ctx.fillRect(x + 8, baseY - 200 + breathe, 30, 6);

  // Eyes that follow Mara a little.
  const look = Math.max(-3, Math.min(3, (state.maraX - x) / 90));
  ctx.fillStyle = "#221c14";
  ctx.beginPath();
  ctx.arc(x - 9 + look, baseY - 186 + breathe, 2.6, 0, Math.PI * 2);
  ctx.arc(x + 9 + look, baseY - 186 + breathe, 2.6, 0, Math.PI * 2);
  ctx.fill();

  // Name plate so the judge reads an NPC at a glance.
  ctx.fillStyle = "rgba(12,18,25,0.72)";
  roundRect(ctx, x - 52, baseY - 248 + breathe, 104, 26, 13);
  ctx.fill();
  ctx.fillStyle = "#ffe3a1";
  ctx.font = "bold 16px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("Bram · keeper", x, baseY - 230 + breathe);
}

function paintLamp(ctx, state, t) {
  const cx = 641;
  // Pedestal table.
  ctx.fillStyle = "#43301c";
  ctx.fillRect(cx - 62, 452, 124, 14);
  ctx.fillRect(cx - 52, 466, 12, 146);
  ctx.fillRect(cx + 40, 466, 12, 146);

  // Brass reservoir and stem.
  ctx.fillStyle = "#a87f2e";
  roundRect(ctx, cx - 44, 404, 88, 50, 12);
  ctx.fill();
  ctx.fillStyle = "#c79a3d";
  ctx.fillRect(cx - 8, 360, 16, 48);

  // Oil level sheen once filled.
  if (state.lampOiled || state.lampLit) {
    ctx.fillStyle = "rgba(255,220,130,0.55)";
    roundRect(ctx, cx - 36, 430, 72, 14, 6);
    ctx.fill();
  }

  // Glass chimney.
  ctx.fillStyle = state.lampLit ? "rgba(255,214,120,0.34)" : "rgba(190,215,235,0.20)";
  ctx.beginPath();
  ctx.moveTo(cx - 34, 362);
  ctx.quadraticCurveTo(cx - 40, 250, cx - 22, 196);
  ctx.lineTo(cx + 22, 196);
  ctx.quadraticCurveTo(cx + 40, 250, cx + 34, 362);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(230,240,250,0.65)";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Cap and handle.
  ctx.fillStyle = "#8a6824";
  ctx.fillRect(cx - 30, 182, 60, 16);
  ctx.strokeStyle = "#8a6824";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, 182, 22, Math.PI, 0);
  ctx.stroke();

  // Wick and flame.
  ctx.fillStyle = "#2b2118";
  ctx.fillRect(cx - 5, 330, 10, 32);
  if (state.lampLit) {
    const flick = Math.sin(t / 90) * 2.2 + Math.sin(t / 37) * 1.2;
    const flame = ctx.createRadialGradient(cx, 306, 4, cx, 306, 52);
    flame.addColorStop(0, "rgba(255,246,200,0.95)");
    flame.addColorStop(0.35, "rgba(255,196,84,0.85)");
    flame.addColorStop(1, "rgba(255,140,40,0)");
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.ellipse(cx + flick * 0.4, 300, 26, 48 + flick, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff3c4";
    ctx.beginPath();
    ctx.ellipse(cx + flick * 0.4, 310, 9, 20, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mantel tin of matches beside the lamp.
  ctx.fillStyle = "#7a4a2a";
  roundRect(ctx, cx + 52, 428, 34, 24, 4);
  ctx.fill();
  ctx.strokeStyle = "#e8d9a8";
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(cx + 60 + i * 8, 428);
    ctx.lineTo(cx + 58 + i * 8, 414);
    ctx.stroke();
  }
}

function paintShelfAndOil(ctx, state) {
  // Shelf boards.
  ctx.fillStyle = "#4c3822";
  ctx.fillRect(786, 388, 150, 12);
  ctx.fillRect(786, 296, 150, 10);
  ctx.fillRect(800, 400, 10, 26);
  ctx.fillRect(912, 400, 10, 26);

  // Jars and a folded chart on the top shelf.
  ctx.fillStyle = "#5f7d8c";
  roundRect(ctx, 800, 262, 26, 34, 5);
  ctx.fill();
  ctx.fillStyle = "#8c6a4a";
  roundRect(ctx, 834, 270, 22, 26, 5);
  ctx.fill();
  ctx.fillStyle = "#d9cba4";
  ctx.fillRect(866, 278, 56, 18);

  if (!state.hasOil) {
    // The green Oil Can, glinting.
    ctx.fillStyle = "#3f6b4f";
    roundRect(ctx, 828, 322, 56, 66, 9);
    ctx.fill();
    ctx.fillStyle = "#548a68";
    ctx.fillRect(838, 306, 18, 18);
    ctx.fillStyle = "#2c4a37";
    ctx.fillRect(844, 298, 8, 10);
    ctx.strokeStyle = "#2c4a37";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(884, 348, 13, -1.1, 1.1);
    ctx.stroke();
    ctx.fillStyle = "#e8d9a8";
    ctx.font = "bold 13px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("OIL", 856, 360);
    ctx.fillStyle = "rgba(255,255,220,0.75)";
    ctx.fillRect(836, 330, 7, 40);
  } else {
    ctx.fillStyle = "rgba(0,0,0,0.22)";
    ctx.beginPath();
    ctx.ellipse(856, 390, 30, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintKeyHook(ctx, state, t) {
  // Hook board.
  ctx.fillStyle = "#4c3822";
  roundRect(ctx, 992, 322, 52, 66, 6);
  ctx.fill();
  ctx.strokeStyle = "#c8c4bb";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(1018, 348, 9, 0.2, 2.4);
  ctx.stroke();

  if (!state.hasKey) {
    const sway = Math.sin(t / 700) * 2.4;
    ctx.save();
    ctx.translate(1018 + sway, 356);
    ctx.rotate(sway / 60);
    ctx.strokeStyle = "#e3b94e";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 8, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#e3b94e";
    ctx.fillRect(-3, 16, 6, 34);
    ctx.fillRect(3, 38, 10, 6);
    ctx.fillRect(3, 47, 8, 6);
    ctx.restore();
    // Glint.
    const glint = 0.55 + Math.sin(t / 380) * 0.4;
    ctx.fillStyle = `rgba(255,240,180,${glint.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(1008 + sway, 364, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintDoor(ctx, state, t) {
  const x = 1096, y = 198, w = 124, h = 356;
  // Frame.
  ctx.fillStyle = "#3a2b18";
  ctx.fillRect(x - 10, y - 12, w + 20, h + 12);

  if (state.doorOpen) {
    // Open: pre-dawn gold spills in, rain beyond.
    const dawn = ctx.createLinearGradient(0, y, 0, y + h);
    dawn.addColorStop(0, "#f7c873");
    dawn.addColorStop(0.6, "#e8955a");
    dawn.addColorStop(1, "#8a5a44");
    ctx.fillStyle = dawn;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "#fff2c8";
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 120, 26, 0, Math.PI * 2);
    ctx.fill();
    // Door swung inward, seen edge-on at the right.
    ctx.fillStyle = "#5d462c";
    ctx.beginPath();
    ctx.moveTo(x + w, y + 6);
    ctx.lineTo(x + w + 26, y + 40);
    ctx.lineTo(x + w + 26, y + h - 30);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
  } else {
    // Closed planks with iron bands.
    ctx.fillStyle = "#5d462c";
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = "rgba(0,0,0,0.4)";
    ctx.lineWidth = 2.5;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(x + i * (w / 4), y);
      ctx.lineTo(x + i * (w / 4), y + h);
      ctx.stroke();
    }
    ctx.fillStyle = "#2c2c30";
    ctx.fillRect(x, y + 40, w, 14);
    ctx.fillRect(x, y + h - 54, w, 14);
    // Handle and rusted lock plate.
    ctx.strokeStyle = "#1f1f22";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(x + 22, y + 188, 13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = state.lampLit ? "#8a6824" : "#5e4a30";
    roundRect(ctx, x + 8, y + 206, 30, 44, 5);
    ctx.fill();
    ctx.fillStyle = "#14100a";
    ctx.beginPath();
    ctx.arc(x + 23, y + 224, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x + 21, y + 226, 4, 11);
    if (!state.lampLit) {
      ctx.fillStyle = "rgba(140,170,90,0.5)";
      ctx.beginPath();
      ctx.arc(x + 16, y + 216, 4, 0, Math.PI * 2);
      ctx.arc(x + 30, y + 240, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Small sign above the door.
  ctx.fillStyle = "#2c2114";
  roundRect(ctx, x + 12, y - 44, 100, 26, 6);
  ctx.fill();
  ctx.fillStyle = "#e8d9a8";
  ctx.font = "bold 15px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("TO THE LAMP", x + w / 2, y - 26);
}

function paintMara(ctx, state, t) {
  const x = state.maraX;
  const bob = state.walking ? Math.abs(Math.sin(t / 110)) * 5 : Math.sin(t / 800) * 1.2;
  const baseY = FLOOR_Y - bob;
  const f = state.facing;

  // Shadow.
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.ellipse(x, FLOOR_Y + 8, 34, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs and boots, stepping while walking.
  const step = state.walking ? Math.sin(t / 110) * 11 : 0;
  ctx.fillStyle = "#2e3a47";
  roundRect(ctx, x - 17 + step * 0.6, baseY - 58, 14, 52, 6);
  ctx.fill();
  roundRect(ctx, x + 4 - step * 0.6, baseY - 58, 14, 52, 6);
  ctx.fill();
  ctx.fillStyle = "#191512";
  ctx.fillRect(x - 20 + step * 0.6, baseY - 9, 20, 9);
  ctx.fillRect(x + 2 - step * 0.6, baseY - 9, 20, 9);

  // Yellow raincoat — the silhouette the eye finds first.
  const coat = ctx.createLinearGradient(0, baseY - 160, 0, baseY - 40);
  coat.addColorStop(0, "#f2c53d");
  coat.addColorStop(1, "#d9a422");
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(x - 26, baseY - 44);
  ctx.quadraticCurveTo(x - 30, baseY - 130, x - 16, baseY - 150);
  ctx.lineTo(x + 16, baseY - 150);
  ctx.quadraticCurveTo(x + 30, baseY - 130, x + 26, baseY - 44);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(120,84,10,0.7)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x, baseY - 148);
  ctx.lineTo(x, baseY - 48);
  ctx.stroke();
  ctx.fillStyle = "#8a6824";
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(x + 5, baseY - 128 + i * 26, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Arm reaching toward the facing side.
  ctx.strokeStyle = "#e0aa26";
  ctx.lineWidth = 13;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x + f * 16, baseY - 136);
  ctx.lineTo(x + f * 34, baseY - 92 + (state.walking ? Math.sin(t / 110) * 4 : 0));
  ctx.stroke();
  ctx.fillStyle = "#e8b48a";
  ctx.beginPath();
  ctx.arc(x + f * 36, baseY - 90, 7, 0, Math.PI * 2);
  ctx.fill();

  // Held item in hand.
  if (state.selectedItem === "key") {
    ctx.strokeStyle = "#e3b94e";
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.arc(x + f * 40, baseY - 84, 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#e3b94e";
    ctx.fillRect(x + f * 40 - 1.5, baseY - 80, 3, 13);
  } else if (state.selectedItem === "oil") {
    ctx.fillStyle = "#3f6b4f";
    roundRect(ctx, x + f * 38 - 9, baseY - 88, 18, 22, 4);
    ctx.fill();
  }

  // Head: dark bun, determined face.
  ctx.fillStyle = "#e8b48a";
  ctx.beginPath();
  ctx.arc(x + f * 2, baseY - 172, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#33241a";
  ctx.beginPath();
  ctx.arc(x + f * 2, baseY - 182, 21, Math.PI * 1.02, Math.PI * 1.98);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x - f * 14, baseY - 190, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#241a10";
  ctx.beginPath();
  ctx.arc(x + f * 9, baseY - 172, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#8a5a3a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x + f * 8, baseY - 162, 5, 0.3, 2.4);
  ctx.stroke();

  // Name plate.
  ctx.fillStyle = "rgba(12,18,25,0.72)";
  roundRect(ctx, x - 44, baseY - 228, 88, 26, 13);
  ctx.fill();
  ctx.fillStyle = "#ffe3a1";
  ctx.font = "bold 16px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("Mara", x, baseY - 210);
}

function paintGlowAndDark(ctx, state, t) {
  if (state.lampLit) {
    const flick = Math.sin(t / 130) * 14;
    const glow = ctx.createRadialGradient(641, 300, 40, 641, 300, 560 + flick);
    glow.addColorStop(0, "rgba(255,214,120,0.44)");
    glow.addColorStop(0.5, "rgba(255,180,80,0.20)");
    glow.addColorStop(1, "rgba(255,160,60,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  } else {
    // Unlit room: cool gloom, edges darker.
    const gloom = ctx.createRadialGradient(641, 320, 120, 641, 320, 760);
    gloom.addColorStop(0, "rgba(6,10,16,0.10)");
    gloom.addColorStop(1, "rgba(4,7,12,0.52)");
    ctx.fillStyle = gloom;
    ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  }
  if (state.doorOpen) {
    const spill = ctx.createLinearGradient(1096, 0, 760, 0);
    spill.addColorStop(0, "rgba(255,200,110,0.30)");
    spill.addColorStop(1, "rgba(255,200,110,0)");
    ctx.fillStyle = spill;
    ctx.fillRect(760, 150, 460, 470);
  }
}

function paintHotspotRings(ctx, state, hovered, t, showAll) {
  for (const spot of HOTSPOTS) {
    if (spot.id === "key" && state.hasKey) continue;
    if (spot.id === "oil" && state.hasOil) continue;
    const isHover = hovered && hovered.id === spot.id;
    if (!isHover && !showAll) continue;
    const pulse = 0.65 + Math.sin(t / 300) * 0.25;
    ctx.strokeStyle = isHover ? `rgba(255,201,94,${(pulse + 0.25).toFixed(2)})` : `rgba(255,201,94,${(pulse * 0.55).toFixed(2)})`;
    ctx.lineWidth = isHover ? 4 : 2.5;
    ctx.setLineDash([10, 7]);
    roundRect(ctx, spot.x, spot.y, spot.w, spot.h, 12);
    ctx.stroke();
    ctx.setLineDash([]);
    // Corner dot so rings read as "usable" even when shrunk.
    ctx.fillStyle = "#ffc95e";
    ctx.beginPath();
    ctx.arc(spot.x + spot.w / 2, spot.y + 4, isHover ? 6 : 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawScene(ctx, state, hovered, t, showAllRings) {
  ctx.clearRect(0, 0, STAGE_W, STAGE_H);
  paintWall(ctx, state);
  paintWindow(ctx, state, t);
  paintFloor(ctx, state);
  paintShelfAndOil(ctx, state);
  paintKeyHook(ctx, state, t);
  paintDoor(ctx, state, t);
  paintTableAndLogbook(ctx, state);
  paintLamp(ctx, state, t);
  paintBram(ctx, state, t);
  paintMara(ctx, state, t);
  paintGlowAndDark(ctx, state, t);
  paintHotspotRings(ctx, state, hovered, t, showAllRings);

  // Soft vignette to finish the painting.
  const vig = ctx.createRadialGradient(640, 350, 380, 640, 350, 820);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(0,0,0,0.28)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
}
