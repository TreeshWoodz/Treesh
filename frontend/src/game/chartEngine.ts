import { Chart, Note } from "./types";

// Build a wavy path that sweeps clearly across lanes so the player must TRACE it (not just hold).
// x is normalized 0..1 across the highway; a swing wider than one lane (0.25) guarantees a lane change.
function wavePath(lane: number, time: number, dur: number, dir: number): { t: number; x: number }[] {
  const center = (lane + 0.5) / 4;
  const swing = 0.32; // ~2.5 lanes peak-to-peak — clearly crosses lanes without sweeping edge to edge
  return Array.from({ length: 9 }, (_, k) => {
    const f = k / 8;
    const x = center + dir * Math.sin(f * Math.PI * 2) * swing;
    return { t: time + dur * f, x: Math.max(0.06, Math.min(0.94, x)) };
  });
}

export function clampHolds(notes: Note[]): Note[] {
  const sorted = [...notes].sort((a, b) => a.time - b.time);
  const lanes: Record<number, Note[]> = { 0: [], 1: [], 2: [], 3: [] };
  for (const n of sorted) lanes[n.lane]?.push(n);
  for (const lane of Object.values(lanes)) {
    for (let i = 0; i < lane.length; i++) {
      const n = lane[i]; if (!n.duration) continue;
      const next = lane[i + 1];
      if (next) n.duration = Math.max(0.16, Math.min(n.duration, next.time - n.time - 0.08));
    }
  }
  return sorted;
}

export function trainingChart(): Chart {
  const notes: Note[] = Array.from({ length: 56 }, (_, index) => {
    const isHold = index % 12 === 7;
    const isWavy = index % 12 === 11;
    const time = 1.5 + index * 0.42;
    const lane = index % 4;
    const isSwipe = index % 12 === 3;
    const note: Note = { id: `warmup-${index}`, time, lane, type: isWavy ? "wavy" : isHold ? "hold" : isSwipe ? "swipe" : "tap", duration: isHold ? 0.82 : isWavy ? 1.15 : undefined };
    if (isSwipe) note.dir = lane === 0 ? "left" : lane === 3 ? "right" : "up";
    if (isWavy) note.path = wavePath(lane, time, 1.15, index % 8 < 4 ? 1 : -1);
    return note;
  });
  return { songId: "neon-warmup", difficulty: "Normal", bpm: 143, duration: 26, notes: clampHolds(notes), waveform: Array.from({ length: 96 }, (_, i) => 0.2 + Math.abs(Math.sin(i * 0.48)) * 0.72) };
}

// Guided tutorial on the Voco Warmup track: taps → holds → flicks → waves → a short mix.
export const TUTORIAL_STEPS = [
  { from: 0, to: 6.4, title: "TAP", copy: "Tap each lane as its note hits the glowing line" },
  { from: 6.4, to: 11.6, title: "HOLD", copy: "Press and keep holding until the tail ends" },
  { from: 11.6, to: 17, title: "FLICK", copy: "Tap the arrow note, then flick your finger the way it points" },
  { from: 17, to: 22.6, title: "WAVE", copy: "Tap the wave's head, then drag along the ribbon" },
  { from: 22.6, to: 99, title: "MIX IT UP", copy: "Put it all together — keep the combo alive!" },
];
// Keyboard captions for the tutorial (flick/wave sections become taps/holds without a touchscreen).
export const TUTORIAL_STEPS_KEYBOARD = TUTORIAL_STEPS.map(s => (s.title === "FLICK" ? { ...s, title: "TAP AGAIN", copy: "Arrow notes are plain taps on keyboard — just hit the key" } : s.title === "WAVE" ? { ...s, title: "HOLD AGAIN", copy: "Waves become long notes — hold the key until the tail ends" } : s));

// Mouse/keyboard-only play: flick notes become taps and wavy notes become holds on their starting lane.
export function keyboardChart(chart: Chart): Chart {
  if (!chart.notes.some(n => n.type === "wavy" || n.type === "swipe")) return chart;
  const notes = chart.notes.map(n => (n.type === "wavy" ? { ...n, type: "hold" as const, path: undefined } : n.type === "swipe" ? { ...n, type: "tap" as const, dir: undefined } : n));
  return { ...chart, notes: clampHolds(notes) };
}

export function tutorialChart(): Chart {
  const notes: Note[] = []; let id = 0;
  // Every step lands on the warmup track's beat (first beat 1.5 s, one every 0.42 s).
  const add = (n: Omit<Note, "id">) => { const time = 1.5 + Math.round((n.time - 1.5) / 0.42) * 0.42; notes.push({ id: `tut-${id++}`, ...n, time, ...(n.path ? { path: n.path.map(p => ({ t: p.t + time - n.time, x: p.x })) } : {}) }); };
  [1.6, 2.4, 3.2, 4.0, 4.8, 5.4].forEach((t, i) => add({ time: t, lane: [0, 1, 2, 3, 1, 2][i], type: "tap" }));
  add({ time: 7.0, lane: 1, type: "hold", duration: 1.1 }); add({ time: 8.9, lane: 2, type: "hold", duration: 1.1 }); add({ time: 10.6, lane: 0, type: "hold", duration: 0.7 });
  ([[12.4, 1, "up"], [13.6, 0, "left"], [14.8, 3, "right"], [16.0, 2, "up"]] as const).forEach(([t, l, d]) => add({ time: t, lane: l, type: "swipe", dir: d }));
  add({ time: 17.8, lane: 0, type: "wavy", duration: 1.6, path: wavePath(0, 17.8, 1.6, 1) });
  add({ time: 20.2, lane: 3, type: "wavy", duration: 1.6, path: wavePath(3, 20.2, 1.6, -1) });
  [[23.0, 0, "tap"], [23.4, 3, "tap"], [23.8, 1, "tap"], [24.2, 2, "swipe"], [24.8, 1, "tap"], [25.1, 2, "tap"]].forEach(([t, l, ty]) => add({ time: t as number, lane: l as number, type: ty as Note["type"], ...(ty === "swipe" ? { dir: "up" as const } : {}) }));
  return { songId: "neon-warmup", difficulty: "Custom", bpm: 143, duration: 26, notes, waveform: Array.from({ length: 96 }, () => 0.5) };
}
