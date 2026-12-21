// Game state: one cabin, three chained locks, an inventory that answers back.
import { ROUTE, HATCH_CODE, TURNS_TO_OPEN, OBJECTIVES } from "./config.js";

export function newGame(now = performance.now()) {
  return {
    startedAt: now, lastProgressAt: now, finishedAt: null, moves: 0,
    stage: 0,                       // index into OBJECTIVES
    readLog: false, routeProgress: 0, routeLit: [],
    panelOpen: false, tookFuse: false, tookCrank: false,
    fuseIn: false, code: "", codeSolved: false,
    crankFitted: false, wheelTurns: 0, hatchOpen: false, escaped: false,
    inventory: [], selected: null,
    message: "The cable sighs. Somewhere above, a bell that isn't ringing.",
    hintLevel: 0, shakeUntil: 0, flashUntil: 0, bellRings: 0,
  };
}

function progress(s, now) { s.lastProgressAt = now; s.hintLevel = 0; }
function say(s, text) { s.message = text; }
export function objective(s) { return OBJECTIVES[s.stage]; }

export function clickLog(s, now) {
  s.moves++;
  if (!s.readLog) {
    s.readLog = true; s.inventory.push("logCard"); s.stage = 1; progress(s, now);
    say(s, "Log card taken. “Last run: 4 → 2 → 6 → 1. She only answers her own route.”");
  } else say(s, "The log again: 4 → 2 → 6 → 1. The route is the key, not a floor.");
  return "paper";
}

export function pressFloor(s, floor, now) {
  s.moves++;
  if (s.panelOpen) { say(s, `Floor ${floor} lights, thinks about it, gives up. The panel is the way now.`); return "click"; }
  if (!s.readLog) { say(s, "Buttons in any order are just noise. Something in here knows the order."); return "buzz"; }
  if (floor === ROUTE[s.routeProgress]) {
    s.routeProgress++; s.routeLit.push(floor); progress(s, now);
    if (s.routeProgress === ROUTE.length) {
      s.panelOpen = true; s.stage = 2;
      say(s, "4-2-6-1. Deep in the wall a latch lets go — the service panel springs open.");
      return "latch";
    }
    say(s, `${floor}. The cabin hums a note lower. ${ROUTE.length - s.routeProgress} to go.`);
    return "ding";
  }
  s.routeProgress = 0; s.routeLit = []; s.shakeUntil = now + 260;
  say(s, `${floor} — wrong. The route resets; the lift pretends it never listened.`);
  return "buzz";
}

export function takeFromPanel(s, what, now) {
  s.moves++;
  if (!s.panelOpen) { say(s, "Sealed service panel. Four screws, no screwdriver, one very smug latch."); return "knock"; }
  if (what === "fuse" && !s.tookFuse) {
    s.tookFuse = true; s.inventory.push("fuse"); progress(s, now);
    if (s.tookCrank) s.stage = 3;
    say(s, "Glass fuse taken — intact, and the empty slot beside it is fuse-shaped.");
    return "pickup";
  }
  if (what === "crank" && !s.tookCrank) {
    s.tookCrank = true; s.inventory.push("crank"); progress(s, now);
    if (s.tookFuse) s.stage = 3;
    say(s, "Brass crank taken. Something is stamped on the grip — select it to look.");
    return "pickup";
  }
  say(s, "Empty hooks and dust. She kept exactly two things.");
  return "click";
}

export function clickFuseSlot(s, now) {
  s.moves++;
  if (!s.panelOpen) return takeFromPanel(s, "fuse", now);
  if (s.fuseIn) { say(s, "The fuse sits warm and happy. The keypad below it glows."); return "click"; }
  if (s.selected === "fuse" || s.inventory.includes("fuse")) {
    s.fuseIn = true; s.inventory = s.inventory.filter(i => i !== "fuse");
    if (s.selected === "fuse") s.selected = null;
    s.stage = Math.max(s.stage, 3); progress(s, now);
    say(s, "Fuse seated. The keypad wakes: three dark windows, waiting for a number.");
    return "power";
  }
  say(s, "An empty fuse slot. Without power the keypad is just jewellery.");
  return "buzz";
}

export function pressKey(s, key, now) {
  s.moves++;
  if (!s.panelOpen) { say(s, "No keypad in reach — the service panel is still sealed."); return "knock"; }
  if (!s.fuseIn) { say(s, "Dead keys. The keypad wants its fuse first."); return "buzz"; }
  if (s.codeSolved) { say(s, "Already accepted. Above you, the hatch brake is off."); return "click"; }
  if (key === "C") { s.code = ""; say(s, "Cleared."); return "click"; }
  if (key === "↵") {
    if (s.code === HATCH_CODE) {
      s.codeSolved = true; s.stage = 4; progress(s, now);
      say(s, "3-1-4. A brake clunks off overhead. The hatch wheel is free — if you have a crank.");
      return "latch";
    }
    s.code = ""; s.shakeUntil = now + 260;
    say(s, "Rejected. The number is stamped on something you carry. Select it and look.");
    return "buzz";
  }
  if (s.code.length < 3) s.code += key;
  say(s, `Keypad: ${s.code.padEnd(3, "·")}`);
  return "click";
}

export function clickHatch(s, now) {
  s.moves++;
  if (s.escaped) return "click";
  if (s.hatchOpen) {
    s.escaped = true; s.finishedAt = now; s.stage = 5; progress(s, now);
    say(s, "Up through the hatch, into the shaft's cold breath. Out.");
    return "win";
  }
  if (!s.crankFitted) {
    if (s.inventory.includes("crank") && s.codeSolved) {
      s.crankFitted = true; s.inventory = s.inventory.filter(i => i !== "crank");
      if (s.selected === "crank") s.selected = null;
      progress(s, now);
      say(s, "Crank fitted to the hatch wheel. Now turn — click the wheel, or hold SPACE.");
      return "latch";
    }
    if (!s.codeSolved) { say(s, "Ceiling hatch, brake locked. The keypad below decides when this turns."); return "knock"; }
    say(s, "A square socket, crank-shaped. The crank is still in the service panel.");
    return "knock";
  }
  return turnWheel(s, 0.25, now);
}

export function turnWheel(s, amount, now) {
  if (!s.crankFitted || s.hatchOpen) return "knock";
  s.wheelTurns = Math.min(TURNS_TO_OPEN, s.wheelTurns + amount);
  progress(s, now);
  if (s.wheelTurns >= TURNS_TO_OPEN) {
    s.hatchOpen = true; s.flashUntil = now + 500;
    say(s, "Third turn — the hatch swings up. Daylight, dust, a ladder. Click the hatch to climb.");
    return "win";
  }
  say(s, `The wheel grinds round… ${s.wheelTurns.toFixed(2)} of ${TURNS_TO_OPEN} turns.`);
  return "creak";
}

export function selectItem(s, item) {
  s.selected = s.selected === item ? null : item;
  return s.selected;
}

export function hint(s, now) {
  const HINTS = [
    "Hint: the framed service log is not decoration. Read it.",
    "Hint: press the floor buttons in the log's route order: 4, then 2, then 6, then 1.",
    "Hint: take both the fuse and the crank from the open service panel.",
    "Hint: seat the fuse, then select the crank in your inventory — its stamp is the code.",
    "Hint: fit the crank to the hatch, then keep clicking the wheel (or hold SPACE).",
    "You are out. R starts the cabin again.",
  ];
  s.hintLevel++;
  say(s, HINTS[s.stage]);
  return "paper";
}

export function elapsedMs(s, now) { return (s.finishedAt ?? now) - s.startedAt; }
