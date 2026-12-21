// Rendering: one brass-and-walnut cabin in a single frame, drawn every tick.
import { W, H, PALETTE as P, HOTSPOTS, FLOOR_BUTTONS, KEYPAD_KEYS, ITEMS, TURNS_TO_OPEN } from "./config.js";
import { objective, elapsedMs } from "./state.js";

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function poly(c, pts, fill) {
  c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
  c.closePath(); c.fillStyle = fill; c.fill();
}
function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([o, col]) => g.addColorStop(o, col)); return g;
}
function text(c, str, x, y, size, color, align = "left", weight = "600", font = "Georgia, serif") {
  c.fillStyle = color; c.font = `${weight} ${size}px ${font}`;
  c.textAlign = align; c.textBaseline = "middle"; c.fillText(str, x, y);
}

function drawCabin(c, t) {
  c.fillStyle = grad(c, 0, 0, 0, H, [[0, "#1c120b"], [1, "#0d0805"]]);
  c.fillRect(0, 0, W, H);
  // side walls in perspective, back wall, ceiling, floor
  poly(c, [[40, 60], [300, 130], [300, 606], [40, 640]], grad(c, 40, 0, 300, 0, [[0, "#33200f"], [1, P.wall]]));
  poly(c, [[1240, 60], [980, 130], [980, 606], [1240, 640]], grad(c, 1240, 0, 980, 0, [[0, "#33200f"], [1, P.wall]]));
  c.fillStyle = grad(c, 300, 130, 300, 606, [[0, "#54381f"], [0.6, P.wall], [1, "#38240f"]]);
  c.fillRect(300, 130, 680, 476);
  poly(c, [[40, 60], [1240, 60], [980, 130], [300, 130]], "#241609");
  poly(c, [[40, 640], [300, 606], [980, 606], [1240, 640], [1240, 720], [40, 720]], "#1e130a");
  // walnut panelling: vertical stiles + brass inlay lines
  c.strokeStyle = "rgba(0,0,0,0.35)"; c.lineWidth = 3;
  for (let x = 340; x < 980; x += 80) { c.beginPath(); c.moveTo(x, 140); c.lineTo(x, 600); c.stroke(); }
  c.strokeStyle = "rgba(232,196,118,0.28)"; c.lineWidth = 1.5;
  for (let x = 344; x < 980; x += 80) { c.beginPath(); c.moveTo(x, 140); c.lineTo(x, 600); c.stroke(); }
  for (const y of [150, 470, 592]) { c.fillStyle = P.brassDark; c.fillRect(300, y, 680, 5); }
  // chequered floor tiles catching door light
  for (let i = 0; i < 10; i++) for (let j = 0; j < 2; j++) {
    c.fillStyle = (i + j) % 2 ? "rgba(233,220,188,0.10)" : "rgba(0,0,0,0.28)";
    poly(c, [[180 + i * 92, 640 + j * 34], [272 + i * 92, 640 + j * 34],
             [252 + i * 92, 674 + j * 34], [160 + i * 92, 674 + j * 34]], c.fillStyle);
  }
  // hanging lamp glow + drifting dust
  const flicker = 0.92 + 0.08 * Math.sin(t / 90) * Math.sin(t / 37);
  const glow = c.createRadialGradient(640, 150, 30, 640, 330, 620);
  glow.addColorStop(0, `rgba(255,217,138,${0.30 * flicker})`); glow.addColorStop(1, "rgba(255,217,138,0)");
  c.fillStyle = glow; c.fillRect(0, 0, W, H);
  c.fillStyle = "rgba(255,236,190,0.5)";
  for (let i = 0; i < 46; i++) {
    const x = (i * 173 + t * 0.008 * (1 + i % 5)) % W, y = 90 + ((i * 97 + t * 0.014) % 500);
    c.globalAlpha = 0.10 + 0.14 * ((i * 7) % 5) / 5;
    c.beginPath(); c.arc(x, y, 1.4, 0, 7); c.fill();
  }
  c.globalAlpha = 1;
}

function drawDoors(c, s, t) {
  const { x, y, w, h } = HOTSPOTS.doors;
  c.fillStyle = grad(c, x - 18, 0, x + w + 18, 0, [[0, P.brassDark], [0.5, P.brassLight], [1, P.brassDark]]);
  rr(c, x - 18, y - 16, w + 36, h + 24, 10); c.fill();
  const gap = s.hatchOpen ? 26 : 5 + Math.sin(t / 700) * 1.5;
  for (const side of [0, 1]) {
    const dx = x + side * (w / 2 + gap / 2), dw = w / 2 - gap / 2;
    c.fillStyle = grad(c, dx, 0, dx + dw, 0, [[0, P.doorLight], [0.5, P.door], [1, "#4a3018"]]);
    c.fillRect(dx, y, dw, h);
    c.strokeStyle = "rgba(232,196,118,0.5)"; c.lineWidth = 2;
    rr(c, dx + 16, y + 22, dw - 32, h * 0.42, 8); c.stroke();
    rr(c, dx + 16, y + h * 0.55, dw - 32, h * 0.38, 8); c.stroke();
    // porthole with shaft darkness and a far-off floor light
    const px = dx + dw / 2, py = y + 96;
    c.beginPath(); c.arc(px, py, 34, 0, 7); c.fillStyle = "#0a0d10"; c.fill();
    c.lineWidth = 6; c.strokeStyle = P.brass; c.stroke();
    c.beginPath(); c.arc(px + (side ? -9 : 9), py + 14, 4, 0, 7);
    c.fillStyle = "rgba(255,217,138,0.85)"; c.fill();
    // rivets down the meeting stile
    c.fillStyle = P.brassLight;
    for (let i = 0; i < 8; i++) {
      c.beginPath(); c.arc(side ? dx + 10 : dx + dw - 10, y + 30 + i * 54, 3.4, 0, 7); c.fill();
    }
  }
  // light bleeding through the meeting gap — the room's one promise
  c.fillStyle = grad(c, 0, y, 0, y + h, [[0, "rgba(255,233,180,0.95)"], [1, "rgba(255,190,90,0.55)"]]);
  c.fillRect(x + w / 2 - gap / 2, y, gap, h);
}

function drawDial(c, s) {
  // floor indicator mounted on the door frame, needle stuck between 3 and 4
  const cx = 640, cy = 196;
  c.beginPath(); c.arc(cx, cy, 40, 0, 7);
  c.fillStyle = P.paper; c.fill(); c.lineWidth = 6; c.strokeStyle = P.brass; c.stroke();
  for (let f = 1; f <= 6; f++) {
    const a = Math.PI * 0.85 + (f - 1) / 5 * Math.PI * 1.3;
    text(c, String(f), cx + Math.cos(a) * 28, cy + Math.sin(a) * 28, 14, P.ink, "center", "700");
  }
  const a = Math.PI * 0.85 + 2.5 / 5 * Math.PI * 1.3 + (s.hatchOpen ? -0.4 : 0);
  c.strokeStyle = P.red; c.lineWidth = 4; c.beginPath();
  c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * 32, cy + Math.sin(a) * 32); c.stroke();
  c.beginPath(); c.arc(cx, cy, 6, 0, 7); c.fillStyle = P.brassDark; c.fill();
}

function drawLogPlaque(c, s) {
  const { x, y, w, h } = HOTSPOTS.logPlaque;
  c.fillStyle = P.brassDark; rr(c, x - 6, y - 6, w + 12, h + 12, 6); c.fill();
  c.fillStyle = grad(c, x, y, x, y + h, [[0, "#f0e2c0"], [1, "#d9c69a"]]);
  rr(c, x, y, w, h, 4); c.fill();
  text(c, "SERVICE LOG", x + w / 2, y + 24, 16, P.ink, "center", "700");
  c.strokeStyle = "rgba(46,33,24,0.5)"; c.beginPath();
  c.moveTo(x + 14, y + 40); c.lineTo(x + w - 14, y + 40); c.stroke();
  const lines = s.readLog
    ? ["last run:", "4 → 2 → 6 → 1", "", "“she only answers", "her own route.”", "", "— E. Vane, liftman"]
    : ["last run:", "· → · → · → ·", "", "“she only answers", "her own route.”", "", "— E. Vane, liftman"];
  lines.forEach((ln, i) =>
    text(c, ln, x + w / 2, y + 62 + i * 17, i === 1 ? 19 : 13.5, P.ink, "center", i === 1 ? "700" : "600"));
}

function drawServicePanel(c, s, t) {
  const { x, y, w, h } = HOTSPOTS.servicePanel;
  c.fillStyle = grad(c, x, y, x + w, y, [[0, "#3c3a36"], [0.5, P.ironLight], [1, "#2c2a27"]]);
  rr(c, x, y, w, h, 8); c.fill();
  c.lineWidth = 3; c.strokeStyle = P.brassDark; rr(c, x, y, w, h, 8); c.stroke();
  text(c, "SERVICE", x + w / 2, y + 16, 14, P.brassLight, "center", "700");
  if (!s.panelOpen) {
    // sealed door: screws, a smug latch, stencilled warning
    c.fillStyle = "#45423d"; rr(c, x + 12, y + 32, w - 24, h - 48, 6); c.fill();
    for (const [sx, sy] of [[x + 24, y + 46], [x + w - 24, y + 46], [x + 24, y + h - 30], [x + w - 24, y + h - 30]]) {
      c.beginPath(); c.arc(sx, sy, 6, 0, 7); c.fillStyle = P.brass; c.fill();
      c.strokeStyle = P.ink; c.lineWidth = 2; c.beginPath();
      c.moveTo(sx - 4, sy); c.lineTo(sx + 4, sy); c.stroke();
    }
    text(c, "LOCK 1", x + w / 2, y + 108, 20, P.cream, "center", "700");
    text(c, "opens for", x + w / 2, y + 140, 14, "#cfc4a8", "center");
    text(c, "her own route", x + w / 2, y + 162, 14, "#cfc4a8", "center");
    c.beginPath(); c.arc(x + w / 2, y + 205, 15, 0, 7);
    c.fillStyle = P.red; c.fill(); c.lineWidth = 3; c.strokeStyle = P.brassLight; c.stroke();
    return;
  }
  // open: dark interior, fuse slot, crank hook, keypad (lock 2)
  c.fillStyle = "#17140f"; rr(c, x + 10, y + 30, w - 20, h - 42, 6); c.fill();
  const fs = HOTSPOTS.fuseSlot;
  c.fillStyle = "#0d0b08"; rr(c, fs.x, fs.y, fs.w, fs.h, 5); c.fill();
  c.strokeStyle = s.fuseIn ? P.green : P.brass; c.lineWidth = 2; rr(c, fs.x, fs.y, fs.w, fs.h, 5); c.stroke();
  if (s.fuseIn || !s.tookFuse) {
    c.fillStyle = "rgba(170,220,255,0.75)"; rr(c, fs.x + 9, fs.y + 9, fs.w - 18, 12, 6); c.fill();
    c.fillStyle = P.brassLight; c.fillRect(fs.x + 5, fs.y + 10, 6, 10); c.fillRect(fs.x + fs.w - 11, fs.y + 10, 6, 10);
    if (s.fuseIn) { c.fillStyle = P.glow; c.fillRect(fs.x + 16, fs.y + 13, fs.w - 32, 4); }
  }
  text(c, "FUSE", fs.x + fs.w / 2, fs.y + fs.h + 11, 10, "#cfc4a8", "center", "700", "Arial");
  if (!s.tookCrank) {
    const hx = HOTSPOTS.crankHook.x + 24, hy = HOTSPOTS.crankHook.y + 8;
    c.strokeStyle = P.brassLight; c.lineWidth = 7; c.lineCap = "round";
    c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx, hy + 34); c.lineTo(hx + 20, hy + 34); c.lineTo(hx + 20, hy + 58); c.stroke();
    c.fillStyle = P.woodLight; rr(c, hx + 13, hy + 52, 15, 22, 6); c.fill();
  }
  text(c, "CRANK", HOTSPOTS.crankHook.x + 24, HOTSPOTS.crankHook.y + 84, 10, "#cfc4a8", "center", "700", "Arial");
  // keypad with three code windows
  const kp = HOTSPOTS.keypad;
  text(c, "LOCK 2 · KEYPAD", kp.x + kp.w / 2, kp.y + 2, 11, P.brassLight, "center", "700", "Arial");
  for (let i = 0; i < 3; i++) {
    const wx = kp.x + 14 + i * 34;
    c.fillStyle = s.fuseIn ? "#12240f" : "#0d0b08"; rr(c, wx, kp.y + 14, 28, 26, 4); c.fill();
    c.strokeStyle = s.codeSolved ? P.green : P.brassDark; c.lineWidth = 2; rr(c, wx, kp.y + 14, 28, 26, 4); c.stroke();
    const ch = s.codeSolved ? "314"[i] : (s.code[i] ?? "·");
    text(c, ch, wx + 14, kp.y + 28, 19, s.fuseIn ? "#b6f09a" : "#5a5348", "center", "700", "Courier New, monospace");
  }
  for (const k of KEYPAD_KEYS) {
    c.fillStyle = s.fuseIn ? grad(c, k.x, k.y, k.x, k.y + k.h, [[0, "#6a6459"], [1, "#403c35"]]) : "#2e2b27";
    rr(c, k.x, k.y, k.w, k.h, 4); c.fill();
    text(c, k.key, k.x + k.w / 2, k.y + k.h / 2 + 1, 13, s.fuseIn ? P.cream : "#7a7264", "center", "700", "Arial");
  }
  if (s.codeSolved) text(c, "BRAKE OFF ✓", kp.x + kp.w / 2, kp.y + kp.h + 2, 11, P.green, "center", "700", "Arial");
  // cable loom tucked under the fuse, clear of every label
  c.strokeStyle = "rgba(201,151,63,0.5)"; c.lineWidth = 2.5;
  for (let i = 0; i < 3; i++) {
    c.beginPath(); c.moveTo(x + 16, y + 78 + i * 6);
    c.quadraticCurveTo(x + 52, y + 86 + i * 6, x + 84, y + 80 + i * 5); c.stroke();
  }
}

function drawButtonPanel(c, s) {
  const { x, y, w, h } = HOTSPOTS.buttonPanel;
  c.fillStyle = grad(c, x, y, x + w, y, [[0, P.brassDark], [0.5, P.brass], [1, P.brassDark]]);
  rr(c, x, y, w, h, 12); c.fill();
  c.fillStyle = "#3a2a16"; rr(c, x + 9, y + 9, w - 18, h - 18, 9); c.fill();
  text(c, "FLOORS", x + w / 2, y + 26, 13, P.brassLight, "center", "700", "Arial");
  for (const b of FLOOR_BUTTONS) {
    const lit = s.routeLit.includes(b.floor);
    const worn = [4, 2, 6, 1].includes(b.floor);   // the route buttons are polished by thumbs
    c.beginPath(); c.arc(b.cx, b.cy, b.r + 4, 0, 7); c.fillStyle = P.brassDark; c.fill();
    c.beginPath(); c.arc(b.cx, b.cy, b.r, 0, 7);
    c.fillStyle = lit ? P.glow : grad(c, b.cx - b.r, b.cy - b.r, b.cx + b.r, b.cy + b.r,
      [[0, worn ? "#f2d491" : "#b98d45"], [1, worn ? "#c9973f" : "#7d5a22"]]);
    c.fill();
    text(c, String(b.floor), b.cx, b.cy + 1, 17, P.ink, "center", "700", "Arial");
  }
  text(c, s.panelOpen ? "ROUTE ✓" : "LOCK 1", x + w / 2, y + h - 18, 12,
    s.panelOpen ? P.green : "#cfc4a8", "center", "700", "Arial");
}

function drawHatch(c, s, t) {
  const { x, y, w, h } = HOTSPOTS.hatch;
  poly(c, [[x, y + h], [x + 26, y], [x + w - 26, y], [x + w, y + h]], "#241a10");
  c.strokeStyle = P.brassDark; c.lineWidth = 4;
  c.beginPath(); c.moveTo(x, y + h); c.lineTo(x + 26, y); c.lineTo(x + w - 26, y); c.lineTo(x + w, y + h); c.stroke();
  if (s.hatchOpen) {
    // daylight shaft + ladder rungs: the way out, drawn loud for the cover
    const shaft = grad(c, 0, y, 0, 470, [[0, "rgba(255,240,200,0.55)"], [1, "rgba(255,240,200,0)"]]);
    poly(c, [[x + 34, y + 8], [x + w - 34, y + 8], [x + w + 70, 470], [x - 70, 470]], shaft);
    c.fillStyle = "#fff3d0"; rr(c, x + 30, y + 4, w - 60, h - 14, 6); c.fill();
    c.strokeStyle = "#8a6420"; c.lineWidth = 5;
    for (let i = 0; i < 4; i++) {
      c.beginPath(); c.moveTo(x + 62, y + 18 + i * 20); c.lineTo(x + w - 62, y + 18 + i * 20); c.stroke();
    }
    text(c, "CLIMB OUT ↑", x + w / 2, y + h + 18, 16, P.glow, "center", "700", "Arial");
    return;
  }
  c.fillStyle = "#3d2c1a"; rr(c, x + 30, y + 8, w - 60, h - 20, 6); c.fill();
  c.strokeStyle = "rgba(232,196,118,0.45)"; c.lineWidth = 2; rr(c, x + 30, y + 8, w - 60, h - 20, 6); c.stroke();
  // the wheel: spokes rotate with turns; progress ring shows lock 3
  const cx = x + w / 2, cy = y + h / 2 - 4, r = 34;
  const ang = s.wheelTurns * Math.PI * 2;
  c.strokeStyle = s.crankFitted ? P.brassLight : P.brassDark; c.lineWidth = 7;
  c.beginPath(); c.arc(cx, cy, r, 0, 7); c.stroke();
  c.lineWidth = 5;
  for (let i = 0; i < 4; i++) {
    const a = ang + i * Math.PI / 2;
    c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); c.stroke();
  }
  c.beginPath(); c.arc(cx, cy, 9, 0, 7); c.fillStyle = P.brass; c.fill();
  if (s.crankFitted) {
    const hx = cx + Math.cos(ang) * (r + 13), hy = cy + Math.sin(ang) * (r + 13);
    c.beginPath(); c.arc(hx, hy, 9, 0, 7); c.fillStyle = P.woodLight; c.fill();
    c.strokeStyle = P.brassLight; c.lineWidth = 3; c.stroke();
  }
  c.strokeStyle = P.green; c.lineWidth = 5;
  c.beginPath(); c.arc(cx, cy, r + 9, -Math.PI / 2, -Math.PI / 2 + (s.wheelTurns / TURNS_TO_OPEN) * Math.PI * 2); c.stroke();
  text(c, s.crankFitted ? `LOCK 3 · ${s.wheelTurns.toFixed(1)}/${TURNS_TO_OPEN} TURNS`
    : s.codeSolved ? "LOCK 3 · FIT THE CRANK" : "LOCK 3 · HATCH",
    cx, y + h + 16, 13, s.codeSolved ? P.glow : "#cfc4a8", "center", "700", "Arial");
}

function drawBellAndMirror(c, s, t) {
  const b = HOTSPOTS.alarmBell, cx = b.x + b.w / 2;
  const sway = s.bellRings > 0 ? Math.sin(t / 60) * 0.12 : Math.sin(t / 1600) * 0.03;
  c.save(); c.translate(cx, b.y + 6); c.rotate(sway);
  c.fillStyle = grad(c, -30, 0, 30, 0, [[0, P.brassDark], [0.5, P.brassLight], [1, P.brassDark]]);
  c.beginPath(); c.moveTo(-30, 58); c.quadraticCurveTo(-26, 8, 0, 4);
  c.quadraticCurveTo(26, 8, 30, 58); c.closePath(); c.fill();
  c.fillRect(-34, 58, 68, 9);
  c.beginPath(); c.arc(0, 76, 7, 0, 7); c.fillStyle = P.iron; c.fill();
  c.restore();
  text(c, "ALARM", cx, b.y + b.h + 12, 11, "#cfc4a8", "center", "700", "Arial");
  const m = HOTSPOTS.mirror;
  c.fillStyle = P.brassDark; rr(c, m.x - 6, m.y - 6, m.w + 12, m.h + 12, 26); c.fill();
  c.fillStyle = grad(c, m.x, m.y, m.x + m.w, m.y + m.h, [[0, "#9db3b5"], [0.45, "#5f7377"], [0.55, "#c7d6d4"], [1, "#48585c"]]);
  rr(c, m.x, m.y, m.w, m.h, 22); c.fill();
  // your own reflection, and — hidden in plain sight — the route, reversed
  c.fillStyle = "rgba(20,16,12,0.55)";
  c.beginPath(); c.arc(m.x + m.w / 2, m.y + 74, 26, 0, 7); c.fill();
  poly(c, [[m.x + 22, m.y + m.h], [m.x + 34, m.y + 118], [m.x + m.w - 34, m.y + 118], [m.x + m.w - 22, m.y + m.h]],
    "rgba(20,16,12,0.55)");
  // scratched route, high contrast so the clue reads in a thumbnail
  c.fillStyle = "rgba(24,18,12,0.55)"; rr(c, m.x + 14, m.y + 12, m.w - 28, 34, 8); c.fill();
  c.save(); c.translate(m.x + m.w / 2, m.y + 30); c.scale(-1, 1);
  text(c, "4·2·6·1", 0, 0, 21, "#ffe9b0", "center", "700", "Arial");
  c.restore();
}

function drawInventory(c, s) {
  const y = 640;
  c.fillStyle = "rgba(16,10,6,0.92)"; c.fillRect(0, y - 8, W, H - y + 8);
  c.fillStyle = P.brassDark; c.fillRect(0, y - 8, W, 3);
  text(c, "INVENTORY", 26, y + 14, 13, P.brassLight, "left", "700", "Arial");
  const slots = ["logCard", "fuse", "crank"];
  slots.forEach((item, i) => {
    const x = 26 + i * 168, held = s.inventory.includes(item);
    const used = (item === "fuse" && s.fuseIn) || (item === "crank" && s.crankFitted);
    c.fillStyle = s.selected === item ? "#4d3a1c" : "#241809";
    rr(c, x, y + 26, 156, 42, 8); c.fill();
    c.strokeStyle = s.selected === item ? P.glow : "rgba(201,151,63,0.5)";
    c.lineWidth = s.selected === item ? 3 : 1.5; rr(c, x, y + 26, 156, 42, 8); c.stroke();
    const label = held ? `▣ ${ITEMS[item].name}` : used ? `✓ ${ITEMS[item].name} (fitted)` : `· ${ITEMS[item].name}`;
    text(c, label, x + 12, y + 48, 15, held ? P.cream : "#8d7c5c", "left", "700", "Arial");
  });
  const sel = s.selected ? ITEMS[s.selected].blurb : "Click a thing to examine it. Click the room to use it.";
  text(c, sel, 548, y + 48, 15.5, "#e6d9b8", "left", "600");
}

function drawHud(c, s, now, hoverLabel) {
  text(c, "BETWEEN FLOORS", 26, 30, 24, P.cream, "left", "700");
  text(c, objective(s), 26, 58, 16.5, P.glow, "left", "600");
  const secs = Math.floor(elapsedMs(s, now) / 1000);
  const clock = `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;
  text(c, `⏱ ${clock}   moves ${s.moves}`, W - 26, 30, 17, P.cream, "right", "700", "Arial");
  text(c, "mouse + keys 0-9 · H hint · R restart · M mute", W - 26, 58, 13, "#b8a888", "right", "600", "Arial");
  // message strip above the inventory
  c.fillStyle = "rgba(12,8,5,0.88)"; rr(c, 150, 600, W - 300, 32, 16); c.fill();
  c.strokeStyle = "rgba(201,151,63,0.55)"; c.lineWidth = 1.5; rr(c, 150, 600, W - 300, 32, 16); c.stroke();
  text(c, s.message, W / 2, 617, 16, P.cream, "center", "600");
  if (hoverLabel) text(c, `▸ ${hoverLabel}`, W / 2, 582, 15, P.glow, "center", "700", "Arial");
}

function drawWin(c, s, now) {
  c.fillStyle = "rgba(10,7,4,0.62)"; c.fillRect(0, 0, W, H);
  const secs = Math.floor(elapsedMs(s, now) / 1000);
  text(c, "OUT.", W / 2, 268, 92, P.cream, "center", "700");
  text(c, "Between floors no more.", W / 2, 338, 30, P.glow, "center", "600");
  text(c, `escaped in ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")} · ${s.moves} moves · 3 locks, one route, one stamp`,
    W / 2, 392, 19, "#e6d9b8", "center", "600", "Arial");
  text(c, "Press R to ride again", W / 2, 446, 18, P.brassLight, "center", "700", "Arial");
}

export function render(c, s, now, hoverLabel) {
  c.save();
  if (now < s.shakeUntil) c.translate(Math.sin(now / 18) * 5, 0);
  drawCabin(c, now);
  drawDoors(c, s, now);
  drawDial(c, s);
  drawLogPlaque(c, s);
  drawServicePanel(c, s, now);
  drawButtonPanel(c, s);
  drawBellAndMirror(c, s, now);
  drawHatch(c, s, now);
  if (now < s.flashUntil) { c.fillStyle = "rgba(255,243,208,0.35)"; c.fillRect(0, 0, W, H); }
  c.restore();
  drawHud(c, s, now, hoverLabel);
  drawInventory(c, s);
  if (s.escaped) drawWin(c, s, now);
  // vignette: unease at the edges
  const v = c.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,0.5)");
  c.fillStyle = v; c.fillRect(0, 0, W, H);
}
