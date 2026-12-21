// Input: mouse hotspots over the cabin, keyboard for the keypad and wheel.
import { HOTSPOTS, FLOOR_BUTTONS, KEYPAD_KEYS, HINT_AFTER_MS } from "./config.js";
import * as S from "./state.js";

const inBox = (x, y, b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
const inCircle = (x, y, cx, cy, r) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r;

export function inventorySlotAt(x, y) {
  if (y < 666 || y > 708) return null;
  const items = ["logCard", "fuse", "crank"];
  for (let i = 0; i < 3; i++) if (x >= 26 + i * 168 && x <= 26 + i * 168 + 156) return items[i];
  return null;
}

export function hoverAt(s, x, y) {
  for (const b of FLOOR_BUTTONS) if (inCircle(x, y, b.cx, b.cy, b.r + 5)) return `floor ${b.floor} button`;
  for (const k of KEYPAD_KEYS) if (s.panelOpen && inBox(x, y, k)) return `keypad ${k.key}`;
  const item = inventorySlotAt(x, y);
  if (item && s.inventory.includes(item)) return `examine ${item}`;
  for (const [name, box] of Object.entries(HOTSPOTS))
    if (inBox(x, y, box)) return box.label;
  return null;
}

export function clickAt(s, x, y, now) {
  const item = inventorySlotAt(x, y);
  if (item) {
    if (s.inventory.includes(item)) { S.selectItem(s, item); return "paper"; }
    s.message = "That slot is empty — for now.";
    return "click";
  }
  for (const b of FLOOR_BUTTONS)
    if (inCircle(x, y, b.cx, b.cy, b.r + 5)) return S.pressFloor(s, b.floor, now);
  if (s.panelOpen) for (const k of KEYPAD_KEYS)
    if (inBox(x, y, k)) return S.pressKey(s, k.key, now);
  if (inBox(x, y, HOTSPOTS.fuseSlot) && s.panelOpen) return S.clickFuseSlot(s, now);
  if (inBox(x, y, HOTSPOTS.crankHook) && s.panelOpen) return S.takeFromPanel(s, "crank", now);
  if (inBox(x, y, HOTSPOTS.servicePanel))
    return s.panelOpen ? S.takeFromPanel(s, "fuse", now) : S.takeFromPanel(s, "fuse", now);
  if (inBox(x, y, HOTSPOTS.logPlaque)) return S.clickLog(s, now);
  if (inBox(x, y, HOTSPOTS.hatch)) return S.clickHatch(s, now);
  if (inBox(x, y, HOTSPOTS.alarmBell)) {
    s.moves++; s.bellRings++;
    s.message = s.bellRings < 3
      ? "You ring the alarm. The shaft answers with your own echo, politely."
      : "Still ringing it. The liftman retired in 1962; the bell has not forgiven him.";
    return "bell";
  }
  if (inBox(x, y, HOTSPOTS.mirror)) {
    s.moves++;
    s.message = s.readLog
      ? "Your reflection mouths the route back at you, reversed: 1·6·2·4. Mirrors lie about order."
      : "In the mirror, faintly, somebody scratched four numbers — backwards. 1·6·2·4?";
    return "click";
  }
  if (inBox(x, y, HOTSPOTS.doors)) {
    s.moves++;
    s.message = "You prise at the doors. A hand's width of brick shaft, then the brake says no.";
    return "knock";
  }
  s.message = "Walnut, brass, dust. The room keeps its secrets in plain sight.";
  return "click";
}

export function keyAt(s, key, now) {
  if (/^[0-9]$/.test(key)) return S.pressKey(s, key, now);
  if (key === "Enter") return S.pressKey(s, "↵", now);
  if (key === "Backspace") return S.pressKey(s, "C", now);
  if (key === " " || key === "Spacebar") {
    if (s.crankFitted && !s.hatchOpen) { s.moves++; return S.turnWheel(s, 0.125, now); }
    return S.clickHatch(s, now);
  }
  if (key.toLowerCase() === "h") {
    if (now - s.lastProgressAt < HINT_AFTER_MS && !s.escaped) {
      s.message = "No hint yet — the room only helps once you've truly stalled. Keep looking.";
      return "click";
    }
    return S.hint(s, now);
  }
  return null;
}
