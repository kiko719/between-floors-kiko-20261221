// Tiny WebAudio foley: bells, latches and cable creaks, no audio files.
let ctx = null, muted = false;
export function toggleMute() { muted = !muted; return muted; }

function tone(freq, dur, type = "sine", gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  } catch { /* sound is garnish, never a blocker */ }
}

export function playSound(name) {
  switch (name) {
    case "ding":   tone(880, 0.5, "sine", 0.10); tone(1318, 0.35, "sine", 0.05); break;
    case "buzz":   tone(140, 0.22, "square", 0.06, 110); break;
    case "click":  tone(1900, 0.04, "square", 0.03); break;
    case "knock":  tone(180, 0.12, "triangle", 0.14, 90); break;
    case "paper":  tone(2400, 0.07, "triangle", 0.025, 1500); break;
    case "pickup": tone(660, 0.12, "triangle", 0.09); tone(990, 0.16, "triangle", 0.08, null, 0.07); break;
    case "latch":  tone(240, 0.14, "triangle", 0.16, 120); tone(1560, 0.2, "sine", 0.07, null, 0.1); break;
    case "power":  tone(220, 0.3, "sawtooth", 0.035, 440); tone(880, 0.4, "sine", 0.06, null, 0.18); break;
    case "creak":  tone(90 + Math.random() * 60, 0.28, "sawtooth", 0.045, 60); break;
    case "bell":   tone(1174, 0.9, "sine", 0.11); tone(1760, 0.6, "sine", 0.05); break;
    case "win":    [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.55, "triangle", 0.1, null, i * 0.13)); break;
  }
}
