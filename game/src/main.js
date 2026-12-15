// Twin Harbor: a spot-the-difference hunt across six harbor waves.
// Click a difference in either picture; wrong clicks cost a life and
// five seconds. Hints ring one hiding difference for a score penalty.

import { PANEL_W, PANEL_H, WAVES, baseProps, twinProps, waveDifferences } from "./levels.js";
import { drawPanel } from "./scene.js";
import { shotSetup } from "./shots.js";

const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");
const LEFT = { x: 10, y: 52 };
const RIGHT = { x: 590, y: 52 };

const el = {};
for (const id of ["score", "lives", "wave", "time", "found", "remain", "dots", "message", "overlay", "hints"]) {
  el[id] = document.getElementById(id);
}

const state = {
  mode: "start",
  wave: 0,
  differences: [],
  foundIds: new Set(),
  score: 0,
  lives: 3,
  time: WAVES[0].time,
  hints: 3,
  streak: 0,
  totalFound: 0,
  clicks: 0,
  hintId: null,
  hintUntil: 0,
  wrongMark: null,
  shakeUntil: 0,
  ring: { x: PANEL_W / 2, y: PANEL_H / 2 },
  frozen: false,
  lastTick: performance.now(),
  particles: [],
};

let audioCtx = null;
function beep(freq, dur = 0.12, type = "sine", gain = 0.08) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const amp = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, audioCtx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    osc.connect(amp).connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + dur);
  } catch { /* sound is a garnish, never a blocker */ }
}

function remaining() {
  return state.differences.length - state.foundIds.size;
}

function say(text) {
  el.message.textContent = text;
}

function syncHud() {
  el.score.textContent = state.score.toLocaleString("en-US");
  el.lives.textContent = "♥".repeat(Math.max(0, state.lives)) + "♡".repeat(Math.max(0, 3 - state.lives));
  el.wave.textContent = `${state.wave + 1} / ${WAVES.length}`;
  el.time.textContent = Math.max(0, Math.ceil(state.time));
  el.time.style.color = state.time <= 10 && state.mode === "playing" ? "#ff6b81" : "#ffffff";
  el.found.textContent = `${state.foundIds.size} / ${state.differences.length}`;
  el.remain.textContent = remaining();
  el.hints.textContent = state.hints;
  el.dots.innerHTML = state.differences
    .map((d) => `<span class="dot${state.foundIds.has(d.id) ? " on" : ""}"></span>`)
    .join("");
}

function startWave(index) {
  state.wave = index;
  state.differences = waveDifferences(index);
  state.foundIds = new Set();
  state.time = WAVES[index].time;
  state.streak = 0;
  state.hintId = null;
  state.wrongMark = null;
  state.mode = "playing";
  hideOverlay();
  say(`Wave ${index + 1} — ${WAVES[index].name}: find ${state.differences.length} differences.`);
  syncHud();
}

function newRun() {
  state.score = 0;
  state.lives = 3;
  state.hints = 3;
  state.totalFound = 0;
  state.clicks = 0;
  state.frozen = false;
  startWave(0);
}

function bestScore() {
  try { return Number(localStorage.getItem("twin-harbor-best") || 0); } catch { return 0; }
}

function saveBest() {
  try {
    if (state.score > bestScore()) localStorage.setItem("twin-harbor-best", String(state.score));
  } catch { /* private mode */ }
}

function showOverlay(html) {
  el.overlay.innerHTML = `<div class="panel">${html}</div>`;
  el.overlay.classList.add("show");
  const button = el.overlay.querySelector("button");
  if (button) button.focus();
}

function hideOverlay() {
  el.overlay.classList.remove("show");
  el.overlay.innerHTML = "";
}

function showStart() {
  state.mode = "start";
  showOverlay(`
    <h2>Twin Harbor</h2>
    <p>Two harbor pictures, side by side. They look the same — they are not.</p>
    <p>Click every difference in either picture. Six waves, from morning
       to the lantern-lit night market. Wrong clicks cost a life and
       five seconds; hints ring one hiding difference.</p>
    <div class="grid">
      <div class="cell"><span>Waves</span><strong>6</strong></div>
      <div class="cell"><span>Differences</span><strong>5 → 10</strong></div>
      <div class="cell"><span>Lives</span><strong>♥♥♥</strong></div>
      <div class="cell"><span>Best</span><strong>${bestScore().toLocaleString("en-US")}</strong></div>
    </div>
    <button id="startBtn" type="button">Start hunting</button>`);
  document.getElementById("startBtn").addEventListener("click", () => { beep(660); newRun(); });
}

function showSettlement(won) {
  state.mode = won ? "won" : "over";
  saveBest();
  const accuracy = state.clicks ? Math.round((state.totalFound / state.clicks) * 100) : 100;
  showOverlay(`
    <h2>${won ? "Harbor Master!" : "Settlement"}</h2>
    <p>${won ? "Every wave cleared — no difference can hide from you."
             : "The run ends here. The harbor keeps its last secrets tonight."}</p>
    <div class="big-score">${state.score.toLocaleString("en-US")}</div>
    <div class="grid">
      <div class="cell"><span>Wave reached</span><strong>${state.wave + 1} / ${WAVES.length}</strong></div>
      <div class="cell"><span>Found</span><strong>${state.totalFound}</strong></div>
      <div class="cell"><span>Accuracy</span><strong>${accuracy}%</strong></div>
      <div class="cell"><span>Best</span><strong>${bestScore().toLocaleString("en-US")}</strong></div>
    </div>
    <button id="againBtn" type="button">Play again</button>`);
  document.getElementById("againBtn").addEventListener("click", () => { beep(660); newRun(); });
}

function waveCleared() {
  const bonus = Math.ceil(state.time) * 10 + state.lives * 100;
  state.score += bonus;
  burst(LEFT.x + PANEL_W / 2, LEFT.y + 120);
  burst(RIGHT.x + PANEL_W / 2, RIGHT.y + 120);
  beep(784, 0.16);
  setTimeout(() => beep(1046, 0.2), 130);
  if (state.wave + 1 >= WAVES.length) {
    syncHud();
    showSettlement(true);
    return;
  }
  state.mode = "waveclear";
  syncHud();
  showOverlay(`
    <h2>Wave ${state.wave + 1} clear!</h2>
    <p>Every difference found. Time and lives bonus: <b>+${bonus}</b></p>
    <div class="big-score">${state.score.toLocaleString("en-US")}</div>
    <p>Next: Wave ${state.wave + 2} — ${WAVES[state.wave + 1].name},
       ${WAVES[state.wave + 1].count} differences.</p>
    <button id="nextBtn" type="button">Next wave</button>`);
  document.getElementById("nextBtn").addEventListener("click", () => startWave(state.wave + 1));
}

function burst(x, y) {
  const colors = ["#ffd166", "#06d6a0", "#ff8fab", "#8ecae6", "#ffffff"];
  for (let i = 0; i < 46; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1.5 + Math.random() * 4;
    state.particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 2,
      life: 1,
      color: colors[i % colors.length],
    });
  }
}

function checkPoint(px, py) {
  if (state.mode !== "playing") return;
  state.clicks++;
  const hit = state.differences.find(
    (d) => !state.foundIds.has(d.id) && Math.hypot(px - d.x, py - d.y) <= d.r + 12,
  );
  if (hit) {
    state.foundIds.add(hit.id);
    state.totalFound++;
    state.streak++;
    const gained = 100 + (state.streak - 1) * 25;
    state.score += gained;
    if (state.hintId === hit.id) state.hintId = null;
    beep(880 + state.streak * 40, 0.14, "triangle", 0.1);
    burst(LEFT.x + hit.x, LEFT.y + hit.y);
    burst(RIGHT.x + hit.x, RIGHT.y + hit.y);
    say(remaining() > 0
      ? `${hit.name} (+${gained}). ${remaining()} still hiding.`
      : `${hit.name} (+${gained}). That was the last one!`);
    syncHud();
    if (remaining() === 0) waveCleared();
    return;
  }
  // A click on an already-found difference is free; anything else hurts.
  const already = state.differences.some(
    (d) => state.foundIds.has(d.id) && Math.hypot(px - d.x, py - d.y) <= d.r + 12,
  );
  if (already) {
    say("Already found that one — keep hunting.");
    return;
  }
  state.lives--;
  state.time = Math.max(0, state.time - 5);
  state.streak = 0;
  state.wrongMark = { x: px, y: py, until: performance.now() + 650 };
  state.shakeUntil = performance.now() + 260;
  beep(160, 0.22, "sawtooth", 0.06);
  say(state.lives > 0
    ? `Not a difference. −1 life, −5 seconds. ${remaining()} still hiding.`
    : "Not a difference — and that was the last life.");
  syncHud();
  if (state.lives <= 0) showSettlement(false);
}

function useHint() {
  if (state.mode !== "playing") return;
  if (state.hints <= 0) {
    say("No hints left — trust your eyes.");
    return;
  }
  const hiding = state.differences.filter((d) => !state.foundIds.has(d.id));
  if (!hiding.length) return;
  const pick = hiding[Math.floor(Math.random() * hiding.length)];
  state.hints--;
  state.score = Math.max(0, state.score - 150);
  state.hintId = pick.id;
  state.hintUntil = performance.now() + 3200;
  beep(1174, 0.16, "sine", 0.07);
  say("Hint ring: one difference is inside the pulsing circle (−150).");
  syncHud();
}

function togglePause() {
  if (state.mode === "playing") {
    state.mode = "paused";
    showOverlay(`
      <h2>Paused</h2>
      <p>Wave ${state.wave + 1} — ${WAVES[state.wave].name}. ${remaining()} differences still hiding.</p>
      <button id="resumeBtn" type="button">Keep hunting</button>`);
    document.getElementById("resumeBtn").addEventListener("click", togglePause);
  } else if (state.mode === "paused") {
    state.mode = "playing";
    hideOverlay();
  }
}

canvas.addEventListener("pointerdown", (event) => {
  const rect = canvas.getBoundingClientRect();
  const cx = ((event.clientX - rect.left) / rect.width) * canvas.width;
  const cy = ((event.clientY - rect.top) / rect.height) * canvas.height;
  for (const origin of [LEFT, RIGHT]) {
    const px = cx - origin.x;
    const py = cy - origin.y;
    if (px >= 0 && px <= PANEL_W && py >= 0 && py <= PANEL_H) {
      state.ring = { x: px, y: py };
      checkPoint(px, py);
      return;
    }
  }
});

document.getElementById("hintBtn").addEventListener("click", useHint);
document.getElementById("pauseBtn").addEventListener("click", togglePause);
document.getElementById("restartBtn").addEventListener("click", () => { beep(520); newRun(); });

window.addEventListener("keydown", (event) => {
  const step = event.shiftKey ? 42 : 16;
  if (event.key === "ArrowLeft") state.ring.x = Math.max(8, state.ring.x - step);
  else if (event.key === "ArrowRight") state.ring.x = Math.min(PANEL_W - 8, state.ring.x + step);
  else if (event.key === "ArrowUp") state.ring.y = Math.max(8, state.ring.y - step);
  else if (event.key === "ArrowDown") state.ring.y = Math.min(PANEL_H - 8, state.ring.y + step);
  else if (event.key === "Enter" || event.key === " ") checkPoint(state.ring.x, state.ring.y);
  else if (event.key === "h" || event.key === "H") useHint();
  else if (event.key === "p" || event.key === "P") togglePause();
  else if (event.key === "r" || event.key === "R") newRun();
  else return;
  event.preventDefault();
});

// ---- drawing the board around the two panels ----

function panelLabel(x, text, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, 8, 250, 36, 18);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 20px Trebuchet MS, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(text, x + 125, 33);
}

function drawMarker(origin, diff, index, now) {
  const x = origin.x + diff.x;
  const y = origin.y + diff.y;
  const pulse = 1 + Math.sin(now / 280 + index) * 0.05;
  ctx.beginPath();
  ctx.arc(x, y, diff.r * 0.82 * pulse, 0, Math.PI * 2);
  ctx.strokeStyle = "#06d6a0";
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, diff.r * 0.82 * pulse + 5, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255,255,255,0.9)";
  ctx.lineWidth = 3;
  ctx.stroke();
  // Numbered badge so found spots read at a glance, even shrunk.
  const bx = x + diff.r * 0.62;
  const by = y - diff.r * 0.62;
  ctx.beginPath();
  ctx.arc(bx, by, 15, 0, Math.PI * 2);
  ctx.fillStyle = "#06d6a0";
  ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 17px Trebuchet MS, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(String(index + 1), bx, by + 6);
}

function drawBoard(now) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const bg = ctx.createLinearGradient(0, 0, 0, canvas.height);
  bg.addColorStop(0, "#173a52");
  bg.addColorStop(1, "#10283d");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const shake = now < state.shakeUntil ? Math.sin(now / 18) * 5 : 0;
  ctx.save();
  ctx.translate(shake, 0);

  panelLabel(LEFT.x, "ORIGINAL", "#2a9d8f");
  panelLabel(RIGHT.x + PANEL_W - 250, "TWIN — SPOT IT", "#e76f51");

  // Remaining counter between the labels, big enough to read shrunk.
  ctx.beginPath();
  ctx.roundRect(488, 4, 184, 44, 22);
  ctx.fillStyle = "#ffb703";
  ctx.fill();
  ctx.fillStyle = "#431f00";
  ctx.font = "bold 24px Trebuchet MS, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(`${remaining()} TO FIND`, 580, 34);

  const wave = WAVES[state.wave];
  for (const [origin, props] of [[LEFT, baseProps()], [RIGHT, twinProps(state.differences)]]) {
    ctx.save();
    ctx.translate(origin.x, origin.y);
    ctx.beginPath();
    ctx.roundRect(0, 0, PANEL_W, PANEL_H, 14);
    ctx.clip();
    drawPanel(ctx, props, wave);
    ctx.restore();
    ctx.beginPath();
    ctx.roundRect(origin.x, origin.y, PANEL_W, PANEL_H, 14);
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  // Found markers on both pictures.
  let index = 0;
  for (const diff of state.differences) {
    if (!state.foundIds.has(diff.id)) continue;
    drawMarker(LEFT, diff, index, now);
    drawMarker(RIGHT, diff, index, now);
    index++;
  }

  // Hint ring pulses around one hiding difference, on both pictures.
  if (state.hintId && now < state.hintUntil) {
    const diff = state.differences.find((d) => d.id === state.hintId);
    if (diff) {
      const r = diff.r + 26 + Math.sin(now / 160) * 9;
      for (const origin of [LEFT, RIGHT]) {
        ctx.beginPath();
        ctx.arc(origin.x + diff.x, origin.y + diff.y, r, 0, Math.PI * 2);
        ctx.strokeStyle = "#ffd60a";
        ctx.lineWidth = 7;
        ctx.setLineDash([16, 10]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
  } else if (state.hintId) {
    state.hintId = null;
  }

  // Wrong-click X on both pictures.
  if (state.wrongMark && now < state.wrongMark.until) {
    for (const origin of [LEFT, RIGHT]) {
      const x = origin.x + state.wrongMark.x;
      const y = origin.y + state.wrongMark.y;
      ctx.strokeStyle = "#ef233c";
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x - 18, y - 18);
      ctx.lineTo(x + 18, y + 18);
      ctx.moveTo(x + 18, y - 18);
      ctx.lineTo(x - 18, y + 18);
      ctx.stroke();
    }
  }

  // Keyboard ring on the twin picture.
  if (state.mode === "playing") {
    ctx.beginPath();
    ctx.arc(RIGHT.x + state.ring.x, RIGHT.y + state.ring.y, 20, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.lineWidth = 3;
    ctx.setLineDash([7, 6]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Confetti.
  state.particles = state.particles.filter((p) => p.life > 0);
  for (const p of state.particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.14;
    p.life -= 0.016;
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - 4, p.y - 3, 8, 6);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

function frame(now) {
  const dt = Math.min(0.1, (now - state.lastTick) / 1000);
  state.lastTick = now;
  if (state.mode === "playing" && !state.frozen) {
    state.time -= dt;
    if (state.time <= 0) {
      state.time = 0;
      syncHud();
      say("Time! The harbor keeps its last secrets tonight.");
      showSettlement(false);
    } else if (Math.ceil(state.time) !== Number(el.time.textContent)) {
      syncHud();
    }
  }
  drawBoard(now);
  requestAnimationFrame(frame);
}

// ---- boot, with optional screenshot pose ----

state.differences = waveDifferences(0);
const shot = shotSetup(new URLSearchParams(location.search).get("shot"));
if (shot) {
  state.wave = shot.wave;
  state.differences = waveDifferences(shot.wave);
  state.foundIds = new Set(state.differences.slice(0, shot.found).map((d) => d.id));
  state.score = shot.score;
  state.lives = shot.lives;
  state.time = shot.time;
  state.hints = shot.hints;
  state.totalFound = shot.totalFound ?? shot.found;
  state.clicks = shot.clicks ?? shot.found;
  state.frozen = true;
  state.mode = shot.mode;
  if (shot.hint) {
    const hiding = state.differences.find((d) => !state.foundIds.has(d.id));
    state.hintId = hiding.id;
    state.hintUntil = performance.now() + 60_000;
  }
  say(shot.message);
  syncHud();
  if (shot.mode === "over") showSettlement(false);
} else {
  syncHud();
  showStart();
}
requestAnimationFrame(frame);
