// The twelve ways the twin picture can differ from the original.
// Each difference knows where it sits in a panel (x, y, radius r, in panel
// coordinates) and how it changes the scene props for the right-hand panel.

export const PANEL_W = 560;
export const PANEL_H = 430;

export function baseProps() {
  return {
    sun: "#ffd166",
    bigCloud: true,
    signAnchor: true,
    awning: "#2a9d8f",
    litWindow: true,
    cat: true,
    cup: "#e63946",
    balloons: 3,
    birds: 3,
    lampGlow: true,
    flowers: "#ef476f",
    sail: "#ffffff",
    clockHour: 4,
    doorOpen: false,
  };
}

export const DIFFERENCES = [
  { id: "sun",       x: 74,  y: 68,  r: 40, name: "The sun turned pink",      mutate: (p) => { p.sun = "#ff8fab"; } },
  { id: "cloud",     x: 438, y: 58,  r: 42, name: "A cloud drifted away",     mutate: (p) => { p.bigCloud = false; } },
  { id: "birds",     x: 330, y: 92,  r: 40, name: "One bird left the flock",   mutate: (p) => { p.birds = 2; } },
  { id: "balloons",  x: 512, y: 168, r: 38, name: "A balloon escaped",        mutate: (p) => { p.balloons = 2; } },
  { id: "sign",      x: 226, y: 138, r: 38, name: "The sign lost its anchor", mutate: (p) => { p.signAnchor = false; } },
  { id: "window",    x: 128, y: 176, r: 34, name: "A window went dark",       mutate: (p) => { p.litWindow = false; } },
  { id: "clock",     x: 458, y: 182, r: 34, name: "The clock jumped an hour", mutate: (p) => { p.clockHour = 7; } },
  { id: "awning",    x: 280, y: 214, r: 44, name: "The awning changed color", mutate: (p) => { p.awning = "#e76f51"; } },
  { id: "door",      x: 368, y: 292, r: 38, name: "The cafe door opened",     mutate: (p) => { p.doorOpen = true; } },
  { id: "lamp",      x: 74,  y: 272, r: 38, name: "The lamp went out",        mutate: (p) => { p.lampGlow = false; } },
  { id: "sail",      x: 490, y: 295, r: 40, name: "The sail turned yellow",   mutate: (p) => { p.sail = "#ffd60a"; } },
  { id: "cup",       x: 168, y: 356, r: 34, name: "The cup changed color",    mutate: (p) => { p.cup = "#4361ee"; } },
  { id: "cat",       x: 452, y: 362, r: 40, name: "The cat wandered off",     mutate: (p) => { p.cat = false; } },
  { id: "flowers",   x: 84,  y: 398, r: 40, name: "The flowers turned violet", mutate: (p) => { p.flowers = "#9d4edd"; } },
];

// Six waves: more differences, less time, and the light changes as the
// harbor day rolls on — morning, noon, gold, dusk, night market, lanterns.
export const WAVES = [
  { name: "Morning Harbor",   count: 5,  time: 90, sky: ["#8fd3e8", "#dff6fb"], sea: "#3a9bc2", hill: "#7fb069", night: 0 },
  { name: "Noon Terrace",     count: 6,  time: 85, sky: ["#6ec6e8", "#e8fbff"], sea: "#2f8fb8", hill: "#6aa84f", night: 0 },
  { name: "Golden Afternoon", count: 7,  time: 80, sky: ["#f7c873", "#fdeeda"], sea: "#4a90b8", hill: "#8a9a5b", night: 0.15 },
  { name: "Dusk Promenade",   count: 8,  time: 80, sky: ["#7a5ea8", "#f2a65a"], sea: "#3d5a80", hill: "#4a5d4f", night: 0.45 },
  { name: "Night Market",     count: 9,  time: 85, sky: ["#1d2b4a", "#3a4a7a"], sea: "#274060", hill: "#2e4038", night: 0.8 },
  { name: "Lantern Finale",   count: 10, time: 90, sky: ["#141e38", "#43356e"], sea: "#1f3350", hill: "#24352c", night: 1 },
];

// A wave takes a rotating slice of the difference pool, so later waves
// mix familiar spots with ones the player has not hunted yet.
export function waveDifferences(waveIndex) {
  const wave = WAVES[waveIndex];
  const start = (waveIndex * 3) % DIFFERENCES.length;
  const picked = [];
  for (let i = 0; i < wave.count; i++) {
    picked.push(DIFFERENCES[(start + i) % DIFFERENCES.length]);
  }
  return picked;
}

export function twinProps(differences) {
  const props = baseProps();
  for (const diff of differences) diff.mutate(props);
  return props;
}
