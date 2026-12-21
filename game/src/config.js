// Between Floors — room geometry, puzzle answers and palette in one place.
export const W = 1280, H = 720;

export const ROUTE = [4, 2, 6, 1];        // lock 1: the lift only answers her own route
export const HATCH_CODE = "314";          // lock 2: stamped on the crank handle
export const TURNS_TO_OPEN = 3;           // lock 3: full turns of the hatch wheel
export const HINT_AFTER_MS = 40000;       // a hint only once the room has stalled

export const PALETTE = {
  wallDark: "#2a1c12", wall: "#4a3220", wood: "#6b4527", woodLight: "#8a5c33",
  brass: "#c9973f", brassLight: "#e8c476", brassDark: "#8a6420",
  door: "#5d4028", doorLight: "#7a5636", iron: "#33302c", ironLight: "#55504a",
  paper: "#e9dcbc", ink: "#2e2118", red: "#a83a2c", green: "#7fae5a",
  glow: "#ffd98a", shadow: "rgba(0,0,0,0.45)", cream: "#f3e7cd",
};

// Clickable regions of the single-frame cabin. Order is draw order.
export const HOTSPOTS = {
  logPlaque:   { x: 318, y: 196, w: 132, h: 176, label: "service log" },
  servicePanel:{ x: 128, y: 214, w: 158, h: 268, label: "service panel" },
  fuseSlot:    { x: 150, y: 238, w: 52,  h: 30,  label: "fuse slot" },
  crankHook:   { x: 222, y: 238, w: 48,  h: 74,  label: "brass crank" },
  keypad:      { x: 148, y: 322, w: 118, h: 150, label: "keypad" },
  buttonPanel: { x: 884, y: 196, w: 118, h: 330, label: "floor buttons" },
  hatch:       { x: 528, y: 30,  w: 224, h: 96,  label: "ceiling hatch" },
  doors:       { x: 492, y: 168, w: 296, h: 438, label: "lift doors" },
  alarmBell:   { x: 1032, y: 214, w: 72, h: 92, label: "alarm bell" },
  mirror:      { x: 1046, y: 340, w: 118, h: 196, label: "mirror" },
};

export const FLOOR_BUTTONS = [6, 5, 4, 3, 2, 1].map((floor, i) => ({
  floor, cx: 943, cy: 252 + i * 46, r: 17,
}));

export const KEYPAD_KEYS = ["1","2","3","4","5","6","7","8","9","C","0","↵"]
  .map((key, i) => ({ key, x: 156 + (i % 3) * 38, y: 372 + Math.floor(i / 3) * 26, w: 32, h: 22 }));

export const ITEMS = {
  logCard: { name: "log card",    blurb: "Last run: 4 → 2 → 6 → 1. She only answers her own route." },
  fuse:    { name: "glass fuse",  blurb: "Intact. The service panel has an empty slot shaped exactly like this." },
  crank:   { name: "brass crank", blurb: "Stamped on the grip, worn but legible: 3 · 1 · 4" },
};

export const OBJECTIVES = [
  "The lift stopped between floors. Read the room.",
  "Lock 1 — she only answers her own route.",
  "The service panel sprang open. Take what she kept.",
  "Lock 2 — the keypad wants power, then a number somebody stamped.",
  "Lock 3 — fit the crank and turn the hatch wheel. Three full turns.",
  "Out. Between floors no more.",
];
