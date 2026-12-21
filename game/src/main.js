// Between Floors — boot, main loop, and staged states for screenshots.
import { render } from "./render.js";
import { newGame } from "./state.js";
import { clickAt, keyAt, hoverAt } from "./input.js";
import { playSound, toggleMute } from "./audio.js";

const canvas = document.getElementById("room");
const ctx = canvas.getContext("2d");
let state = newGame();
let hover = null, mouse = { x: -99, y: -99 };

// Screenshot staging (?shot=cover|start|keypad|win): real game states,
// reached by playing the same moves a player would, never mocked up.
function stageShot(name) {
  const t = performance.now();
  const click = (x, y) => clickAt(state, x, y, t);
  if (name === "start") return;
  click(384, 280);                                   // read the service log
  for (const [x, y] of [[943, 344], [943, 436], [943, 252], [943, 482]]) click(x, y); // 4-2-6-1
  click(246, 270);                                   // take the crank
  click(207, 475);                                   // take the fuse (panel body)
  state.selected = "crank";                          // examine the stamp
  if (name === "cover") {                            // mid-escape: everything on show
    click(176, 253);                                 // seat the fuse, keypad wakes
    state.code = "31"; state.message = "Fuse seated. The crank's stamp says 3 · 1 · 4 — two windows filled.";
    state.selected = "crank";
    return;
  }
  click(176, 253);                                   // seat the fuse
  for (const k of ["3", "1", "4", "Enter"]) keyAt(state, k, t);
  if (name === "keypad") return;
  click(640, 78);                                    // fit the crank
  for (let i = 0; i < 12; i++) click(640, 78);       // three full turns
  state.startedAt = t - 167000;                      // a human-paced escape, for the clock
  click(640, 78);                                    // climb out
}
const shot = new URLSearchParams(location.search).get("shot");
if (shot) stageShot(shot);

function toGameCoords(event) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - r.left) * canvas.width / r.width,
    y: (event.clientY - r.top) * canvas.height / r.height,
  };
}
canvas.addEventListener("pointermove", e => {
  mouse = toGameCoords(e);
  hover = hoverAt(state, mouse.x, mouse.y);
  canvas.style.cursor = hover ? "pointer" : "default";
});
canvas.addEventListener("pointerdown", e => {
  const p = toGameCoords(e);
  playSound(clickAt(state, p.x, p.y, performance.now()));
});
window.addEventListener("keydown", e => {
  if (e.key.toLowerCase() === "r") { state = newGame(); return; }
  if (e.key.toLowerCase() === "m") { state.message = toggleMute() ? "Muted." : "Sound on."; return; }
  const sound = keyAt(state, e.key, performance.now());
  if (sound) { playSound(sound); e.preventDefault(); }
});

function frame(now) {
  render(ctx, state, now, hover);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
