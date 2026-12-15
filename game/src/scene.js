// Drawing one harbor cafe panel. The same function paints both pictures;
// only the props differ, which is exactly what the player hunts for.

import { PANEL_W, PANEL_H } from "./levels.js";

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function box(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

function roundBox(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function triangle(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function line(ctx, x1, y1, x2, y2, stroke, width) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.stroke();
}

function drawSky(ctx, props, wave) {
  const grad = ctx.createLinearGradient(0, 0, 0, 320);
  grad.addColorStop(0, wave.sky[0]);
  grad.addColorStop(1, wave.sky[1]);
  box(ctx, 0, 0, PANEL_W, PANEL_H, grad);

  if (wave.night > 0.25) {
    for (let i = 0; i < 46; i++) {
      const x = (i * 97 + 31) % PANEL_W;
      const y = (i * 53 + 17) % 190;
      circle(ctx, x, y, i % 5 === 0 ? 2.2 : 1.3, "rgba(255,255,220,0.9)");
    }
  }

  // Sun (or moon) with a soft halo.
  circle(ctx, 74, 68, 46, "rgba(255,240,190,0.35)");
  circle(ctx, 74, 68, 32, props.sun);
  circle(ctx, 63, 58, 6, "rgba(255,255,255,0.45)");

  // Clouds: one small always, one big that may drift away.
  cloud(ctx, 196, 52, 0.8, wave.night);
  if (props.bigCloud) cloud(ctx, 438, 58, 1.15, wave.night);

  // Birds.
  const birdSpots = [[302, 86], [332, 100], [364, 82]];
  for (let i = 0; i < props.birds; i++) {
    const [x, y] = birdSpots[i];
    ctx.beginPath();
    ctx.arc(x - 9, y, 9, Math.PI * 1.15, Math.PI * 1.85);
    ctx.arc(x + 9, y, 9, Math.PI * 1.15, Math.PI * 1.85);
    ctx.strokeStyle = wave.night > 0.4 ? "#dfe9ff" : "#2c4a63";
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  // Hills and sea.
  ctx.beginPath();
  ctx.moveTo(0, 252);
  ctx.quadraticCurveTo(120, 196, 250, 240);
  ctx.quadraticCurveTo(400, 196, PANEL_W, 244);
  ctx.lineTo(PANEL_W, 330);
  ctx.lineTo(0, 330);
  ctx.closePath();
  ctx.fillStyle = wave.hill;
  ctx.fill();
  box(ctx, 0, 292, PANEL_W, 52, wave.sea);
  for (let i = 0; i < 9; i++) {
    const y = 302 + (i % 3) * 13;
    const x = (i * 71 + 18) % 520;
    line(ctx, x, y, x + 34, y, "rgba(255,255,255,0.5)", 3);
  }
}

function cloud(ctx, x, y, scale, night) {
  const fill = night > 0.4 ? "rgba(210,220,245,0.85)" : "rgba(255,255,255,0.95)";
  ellipse(ctx, x, y, 44 * scale, 19 * scale, fill);
  ellipse(ctx, x - 30 * scale, y + 6 * scale, 30 * scale, 14 * scale, fill);
  ellipse(ctx, x + 32 * scale, y + 6 * scale, 32 * scale, 15 * scale, fill);
  ellipse(ctx, x + 2 * scale, y - 12 * scale, 28 * scale, 17 * scale, fill);
}

function windowPane(ctx, x, y, w, h, lit, night) {
  roundBox(ctx, x - 3, y - 3, w + 6, h + 6, 5, "#5b4232");
  box(ctx, x, y, w, h, lit ? (night > 0.3 ? "#ffd166" : "#ffe9a8") : "#33506b");
  line(ctx, x + w / 2, y, x + w / 2, y + h, "#5b4232", 3);
  line(ctx, x, y + h / 2, x + w, y + h / 2, "#5b4232", 3);
  if (lit) box(ctx, x + 4, y + 4, w / 3, h / 4, "rgba(255,255,255,0.55)");
}

function drawBuildings(ctx, props, wave) {
  // Left house with the window that can go dark.
  box(ctx, 66, 150, 118, 168, "#f4e3c1");
  triangle(ctx, 54, 152, 125, 104, 196, 152, "#b5523c");
  box(ctx, 150, 116, 18, 34, "#8a6d5a");
  windowPane(ctx, 106, 156, 44, 42, props.litWindow, wave.night);
  windowPane(ctx, 88, 232, 34, 40, true, wave.night);
  windowPane(ctx, 138, 232, 34, 40, wave.night > 0.2, wave.night);
  box(ctx, 66, 308, 118, 10, "#d9c39a");

  // The cafe in the middle.
  box(ctx, 196, 128, 196, 196, "#fff3dd");
  triangle(ctx, 184, 130, 294, 84, 404, 130, "#7a4a35");
  box(ctx, 196, 312, 196, 12, "#e3cda3");

  // Sign board with its little anchor.
  roundBox(ctx, 206, 116, 176, 44, 10, "#173a52");
  roundBox(ctx, 211, 121, 166, 34, 7, "#1f4c68");
  if (props.signAnchor) drawAnchor(ctx, 226, 138);
  ctx.fillStyle = "#ffd166";
  ctx.font = "bold 19px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("HARBOR CAFE", 320, 146);

  // Striped awning.
  for (let i = 0; i < 8; i++) {
    const x = 196 + i * 24.5;
    ctx.beginPath();
    ctx.moveTo(x, 196);
    ctx.lineTo(x + 24.5, 196);
    ctx.lineTo(x + 30, 230);
    ctx.lineTo(x - 5, 230);
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? props.awning : "#fff7e8";
    ctx.fill();
  }
  for (let i = 0; i < 8; i++) {
    ellipse(ctx, 208 + i * 24.5, 232, 13, 7, i % 2 === 0 ? props.awning : "#fff7e8");
  }

  windowPane(ctx, 218, 252, 52, 56, true, wave.night);
  windowPane(ctx, 288, 252, 44, 56, true, wave.night);

  // Door, shut or swung open.
  if (props.doorOpen) {
    box(ctx, 352, 252, 36, 72, "#2c1e14");
    ctx.beginPath();
    ctx.moveTo(352, 252);
    ctx.lineTo(330, 262);
    ctx.lineTo(330, 332);
    ctx.lineTo(352, 324);
    ctx.closePath();
    ctx.fillStyle = "#8a5a3b";
    ctx.fill();
    circle(ctx, 338, 292, 3.5, "#ffd166");
  } else {
    roundBox(ctx, 352, 252, 36, 72, 4, "#8a5a3b");
    box(ctx, 358, 260, 24, 26, "#a9744f");
    box(ctx, 358, 294, 24, 24, "#a9744f");
    circle(ctx, 381, 290, 3.5, "#ffd166");
  }

  // Right tower with the clock.
  box(ctx, 410, 142, 96, 176, "#e8d8f0");
  triangle(ctx, 400, 144, 458, 100, 516, 144, "#4a5d8a");
  circle(ctx, 458, 182, 27, "#fffdf5");
  ctx.beginPath();
  ctx.arc(458, 182, 27, 0, Math.PI * 2);
  ctx.strokeStyle = "#4a5d8a";
  ctx.lineWidth = 5;
  ctx.stroke();
  const hourAngle = ((props.clockHour % 12) / 12) * Math.PI * 2 - Math.PI / 2;
  line(ctx, 458, 182, 458 + Math.cos(hourAngle) * 14, 182 + Math.sin(hourAngle) * 14, "#26364a", 5);
  line(ctx, 458, 182, 458, 164, "#26364a", 4);
  circle(ctx, 458, 182, 3.5, "#e76f51");
  windowPane(ctx, 434, 232, 48, 48, wave.night > 0.2, wave.night);
}

function drawAnchor(ctx, x, y) {
  ctx.strokeStyle = "#ffd166";
  ctx.lineWidth = 3.4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(x, y - 9, 4.5, 0, Math.PI * 2);
  ctx.stroke();
  line(ctx, x, y - 4, x, y + 12, "#ffd166", 3.4);
  line(ctx, x - 8, y + 1, x + 8, y + 1, "#ffd166", 3.4);
  ctx.beginPath();
  ctx.arc(x, y + 3, 10, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  triangle(ctx, x - 13, y + 6, x - 6, y + 4, x - 9, y + 12, "#ffd166");
  triangle(ctx, x + 13, y + 6, x + 6, y + 4, x + 9, y + 12, "#ffd166");
}

function drawTerrace(ctx, props, wave) {
  // Stone terrace.
  box(ctx, 0, 342, PANEL_W, PANEL_H - 342, wave.night > 0.4 ? "#5a5568" : "#cbb59a");
  for (let i = 0; i < 8; i++) line(ctx, i * 76, 342, i * 76 - 26, PANEL_H, "rgba(90,70,50,0.35)", 3);
  line(ctx, 0, 384, PANEL_W, 384, "rgba(90,70,50,0.3)", 3);

  // String lights sagging across the terrace.
  for (let i = 0; i <= 12; i++) {
    const x = 24 + i * 43;
    const y = 238 + Math.sin((i / 12) * Math.PI) * 16;
    if (i < 12) {
      const nx = 24 + (i + 1) * 43;
      const ny = 238 + Math.sin(((i + 1) / 12) * Math.PI) * 16;
      line(ctx, x, y, nx, ny, "rgba(40,40,60,0.55)", 2);
    }
    const bulbColors = ["#ffd166", "#ff8fab", "#7bf1a8", "#8ecae6"];
    circle(ctx, x, y + 7, wave.night > 0.3 ? 6 : 4.5, bulbColors[i % 4]);
  }

  // Lamp post on the left.
  line(ctx, 52, 398, 52, 278, "#2f3e50", 7);
  line(ctx, 52, 278, 70, 266, "#2f3e50", 6);
  if (props.lampGlow) circle(ctx, 74, 272, 30, "rgba(255,209,102,0.4)");
  circle(ctx, 74, 272, 13, props.lampGlow ? "#ffd166" : "#8d99ae");
  triangle(ctx, 58, 264, 74, 248, 90, 264, "#2f3e50");

  // Cafe table with the cup, a teapot and a seated guest.
  ellipse(ctx, 168, 376, 52, 12, "#7a4a35");
  box(ctx, 163, 376, 10, 34, "#5b4232");
  ellipse(ctx, 168, 412, 30, 7, "#5b4232");
  // cup and saucer
  ellipse(ctx, 168, 366, 17, 5, "#ffffff");
  roundBox(ctx, 156, 346, 24, 18, 5, props.cup);
  ctx.beginPath();
  ctx.arc(184, 355, 7, -Math.PI / 2, Math.PI / 2);
  ctx.strokeStyle = props.cup;
  ctx.lineWidth = 4;
  ctx.stroke();
  ellipse(ctx, 168, 348, 11, 3.5, "#6f4e37");
  // teapot
  ellipse(ctx, 212, 362, 17, 13, "#2a9d8f");
  circle(ctx, 212, 348, 5, "#1d7a6f");
  triangle(ctx, 226, 356, 240, 348, 228, 366, "#2a9d8f");
  // guest
  circle(ctx, 116, 330, 15, "#f2c29b");
  ctx.beginPath();
  ctx.arc(116, 324, 15, Math.PI, Math.PI * 2);
  ctx.fillStyle = "#5b3a29";
  ctx.fill();
  roundBox(ctx, 98, 344, 36, 44, 12, "#4361ee");
  line(ctx, 130, 356, 152, 364, "#f2c29b", 8);

  // Menu board and crates.
  roundBox(ctx, 252, 348, 52, 66, 6, "#26364a");
  ctx.fillStyle = "#ffd166";
  ctx.font = "bold 13px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("MENU", 278, 368);
  ctx.fillStyle = "#eaf6fb";
  ctx.font = "11px Georgia, serif";
  ctx.fillText("soup  6", 278, 386);
  ctx.fillText("cake  4", 278, 400);
  box(ctx, 322, 382, 40, 32, "#b08968");
  line(ctx, 322, 382, 362, 414, "#8a6d4f", 4);
  line(ctx, 362, 382, 322, 414, "#8a6d4f", 4);
  circle(ctx, 334, 378, 9, "#e76f51");
  circle(ctx, 350, 376, 9, "#f4a261");

  // Bench, and the cat who may wander off.
  box(ctx, 408, 384, 96, 10, "#7a4a35");
  box(ctx, 408, 362, 96, 8, "#8a5a3b");
  box(ctx, 414, 394, 8, 24, "#5b4232");
  box(ctx, 490, 394, 8, 24, "#5b4232");
  if (props.cat) drawCat(ctx, 452, 362);

  // Flower pots.
  flowerPot(ctx, 84, 404, props.flowers);
  flowerPot(ctx, 524, 408, "#f4a261");
}

function drawCat(ctx, x, y) {
  ellipse(ctx, x, y + 8, 24, 14, "#f4a261");
  circle(ctx, x - 20, y - 4, 13, "#f4a261");
  triangle(ctx, x - 30, y - 12, x - 26, y - 24, x - 18, y - 14, "#f4a261");
  triangle(ctx, x - 16, y - 14, x - 10, y - 24, x - 7, y - 11, "#f4a261");
  circle(ctx, x - 24, y - 5, 2.2, "#26364a");
  circle(ctx, x - 15, y - 5, 2.2, "#26364a");
  ctx.beginPath();
  ctx.arc(x + 24, y + 2, 16, Math.PI * 0.9, Math.PI * 1.9);
  ctx.strokeStyle = "#e76f51";
  ctx.lineWidth = 6;
  ctx.stroke();
  line(ctx, x - 8, y - 2, x - 8, y + 12, "#e76f51", 4);
  line(ctx, x + 4, y - 3, x + 4, y + 12, "#e76f51", 4);
}

function flowerPot(ctx, x, y, flowerColor) {
  triangle(ctx, x - 18, y, x + 18, y, x + 12, y + 24, "#b5523c");
  box(ctx, x - 20, y - 6, 40, 9, "#c96f4a");
  const spots = [[-14, -16], [0, -24], [14, -16], [-7, -10], [8, -11]];
  for (const [dx, dy] of spots) {
    line(ctx, x, y - 4, x + dx, y + dy, "#2d6a4f", 3);
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      circle(ctx, x + dx + Math.cos(a) * 5, y + dy + Math.sin(a) * 5, 4.5, flowerColor);
    }
    circle(ctx, x + dx, y + dy, 3.4, "#ffd166");
  }
}

function drawBoatAndBalloons(ctx, props) {
  // Little sailboat on the water at the right.
  line(ctx, 472, 330, 472, 262, "#5b4232", 5);
  triangle(ctx, 476, 266, 476, 322, 512, 322, props.sail);
  triangle(ctx, 468, 274, 468, 322, 442, 322, "#f1fa8c");
  ctx.beginPath();
  ctx.moveTo(436, 326);
  ctx.lineTo(516, 326);
  ctx.lineTo(500, 344);
  ctx.lineTo(452, 344);
  ctx.closePath();
  ctx.fillStyle = "#b5523c";
  ctx.fill();
  triangle(ctx, 472, 262, 472, 248, 490, 256, "#e63946");

  // Balloon bunch tied to the tower.
  const balloons = [
    [496, 148, "#e63946"],
    [522, 136, "#4361ee"],
    [510, 172, "#ffd166"],
  ];
  for (let i = 0; i < props.balloons; i++) {
    const [x, y, color] = balloons[i];
    line(ctx, x, y + 20, 514, 238, "rgba(40,40,60,0.6)", 2);
    ellipse(ctx, x, y, 17, 21, color);
    ellipse(ctx, x - 6, y - 7, 5, 8, "rgba(255,255,255,0.55)");
    triangle(ctx, x - 4, y + 20, x + 4, y + 20, x, y + 27, color);
  }
}

export function drawPanel(ctx, props, wave) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, PANEL_W, PANEL_H);
  ctx.clip();
  drawSky(ctx, props, wave);
  drawBuildings(ctx, props, wave);
  drawBoatAndBalloons(ctx, props);
  drawTerrace(ctx, props, wave);
  if (wave.night > 0) {
    box(ctx, 0, 0, PANEL_W, PANEL_H, `rgba(16,24,64,${wave.night * 0.16})`);
  }
  ctx.restore();
}
