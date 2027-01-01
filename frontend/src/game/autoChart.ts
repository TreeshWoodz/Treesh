// Turns what was heard into something fun to play. Every note sits on a real hit in the song:
// strong hits first, low sounds to the left and bright sounds to the right, holds only where a note
// rings, waves only where the pitch glides. No dice rolls, so the same sound always plays the same way.
import { AudioAnalysis, Hit } from "./beatAnalysis";
import { Chart, Difficulty, Note, SwipeDir } from "./types";

type Level = { rate: number; finest: number; gap: number; floor: number; chord: number; flickGap: number };
// rate: notes per second at full energy · finest: 1 beats, 2 eighths, 3 sixteenths · floor: weakest hit worth a note
const LEVELS: Record<Difficulty, Level> = {
  Easy: { rate: 1.5, finest: 1, gap: 0.42, floor: 0.4, chord: Infinity, flickGap: Infinity },
  Normal: { rate: 2.6, finest: 2, gap: 0.24, floor: 0.32, chord: Infinity, flickGap: 4 },
  Hard: { rate: 4.4, finest: 3, gap: 0.15, floor: 0.24, chord: 1.5, flickGap: 3 },
  Expert: { rate: 6.6, finest: 3, gap: 0.095, floor: 0.16, chord: 1.25, flickGap: 2.2 },
  Custom: { rate: 2.6, finest: 2, gap: 0.24, floor: 0.32, chord: Infinity, flickGap: 4 },
};
const WEIGHT = [1.4, 1.2, 1, 0.75];
type Pick = Hit & { score: number; bar: number; level: number; beat: number };

export function chartFromSong(songId: string, difficulty: Difficulty, a: AudioAnalysis): Chart {
  const L = LEVELS[difficulty]; const { beats, hits } = a; const mid = 60 / a.bpm;
  // 1. Place each hit on the song's own beat grid, keeping the strongest hit per slot.
  const slots = new Map<number, Pick>(); let b = 0;
  const grid = [beats[0] - mid, ...beats, beats[beats.length - 1] + mid];
  for (const h of hits) {
    if (h.t < 0.6 || h.t > a.duration - 0.4) continue;
    while (b < grid.length - 2 && h.t >= grid[b + 1]) b++;
    const len = grid[b + 1] - grid[b]; const q = Math.round(((h.t - grid[b]) / len) * 4); if (q < 0 || q > 4) continue;
    if (Math.abs(h.t - (grid[b] + (q * len) / 4)) > Math.min(0.055, len * 0.11)) continue;
    const beat = b - 1 + (q === 4 ? 1 : 0), sub = q % 4; const inBar = (((beat - a.downbeat) % 4) + 4) % 4;
    const level = sub === 0 ? (inBar === 0 ? 0 : 1) : sub === 2 ? 2 : 3; if (level > L.finest) continue;
    const p: Pick = { ...h, score: h.s * WEIGHT[level], bar: Math.floor((beat - a.downbeat) / 4), level, beat: len };
    const key = beat * 4 + sub, old = slots.get(key); if (!old || p.score > old.score) slots.set(key, p);
  }
  // 2. Per bar, keep the hits that matter most. Busy bars get more notes, quiet ones breathe.
  const bars = new Map<number, Pick[]>(); for (const p of slots.values()) bars.set(p.bar, [...(bars.get(p.bar) || []), p]);
  const sums = [...bars.values()].map(v => v.reduce((n, p) => n + p.s, 0)).sort((x, y) => x - y); const typical = sums[Math.floor(sums.length * 0.6)] || 1;
  let picks: Pick[] = [];
  for (const v of bars.values()) {
    const energy = Math.max(0.5, Math.min(1.25, v.reduce((n, p) => n + p.s, 0) / typical)); const budget = Math.max(1, Math.round(L.rate * v[0].beat * 4 * energy));
    const ranked = [...v].sort((x, y) => y.score - x.score); const kept: Pick[] = [];
    for (const p of ranked) { if (kept.length >= budget || p.score < ranked[0].score * L.floor) break; if (kept.every(o => Math.abs(o.t - p.t) >= L.gap)) kept.push(p); }
    picks.push(...kept);
  }
  picks = picks.sort((x, y) => x.t - y.t).filter((p, i, arr) => !i || p.t - arr[i - 1].t >= L.gap);

  // 3. Lanes: compare each sound's brightness with its neighbours.
  const notes: Note[] = []; let id = 0, lane = -1, run = 0, dir = 1, lastFlick = -10, lastLong = -10, busy = 0;
  const strong = [...picks].map(p => p.score).sort((x, y) => x - y)[Math.floor(picks.length * 0.72)] || 0;
  for (let i = 0; i < picks.length; i++) {
    const p = picks[i]; if (p.t < busy) continue;
    const around = picks.slice(Math.max(0, i - 12), i + 13); let below = 0, same = 0; for (const o of around) { if (o.p < p.p - 0.08) below++; else if (o.p <= p.p + 0.08) same++; }
    let want = Math.min(3, Math.floor(((below + same / 2) / around.length) * 4));
    const since = notes.length ? p.t - notes[notes.length - 1].time : 9;
    run = want === lane ? run + 1 : 0;
    if (run >= (since < 0.2 ? 1 : 2)) { if (want + dir < 0 || want + dir > 3) dir = -dir; want += dir; run = 0; } // never hammer one lane for long
    const prev = picks[i - 1]; lane = want;
    const note: Note = { id: `${songId}-${difficulty}-${id++}`, time: p.t, lane, type: "tap" };
    // 4. A ringing note becomes a hold if nothing more important happens during it.
    let end = p.t + Math.min(p.sus, p.beat * 4);
    for (let j = i + 1; j < picks.length && picks[j].t < end; j++) if (picks[j].score > p.score * 0.8) { end = picks[j].t - 0.12; break; }
    const len = end - p.t; const next = picks[i + 1];
    if (len >= Math.max(0.45, p.beat * 0.9) && p.t - lastLong > p.beat * 3) {
      note.duration = +len.toFixed(3); lastLong = end; busy = end + 0.1;
      const range = p.glide ? Math.max(...p.glide) - Math.min(...p.glide) : 0;
      if (p.glide && difficulty !== "Easy" && len >= 0.7) { const c = (lane + 0.5) / 4, k = Math.min(1.2, 0.5 / range); note.type = "wavy"; note.path = p.glide.map((g, n) => ({ t: p.t + (len * n) / 8, x: Math.max(0.1, Math.min(0.9, c + g * k)) })); }
      else note.type = "hold";
    } else if (p.score >= strong && p.level <= 1 && p.t - lastFlick > L.flickGap && since > 0.3 && (!next || next.t - p.t > 0.34)) {
      // 5. Standout accents become flicks that point where the sound is heading.
      const move = prev ? p.p - prev.p : 0; const d: SwipeDir = lane === 0 && move < 0.3 ? "left" : lane === 3 && move > -0.3 ? "right" : "up";
      note.type = "swipe"; note.dir = d; lastFlick = p.t;
    } else if (p.score >= strong * L.chord && p.level <= 1 && p.low > 2 && p.high > 2) notes.push({ id: `${songId}-${difficulty}-${id++}`, time: p.t, lane: (lane + 2) % 4, type: "tap" }); // kick + cymbal together
    notes.push(note);
  }
  const wave = new Array(96).fill(0.08); for (const h of hits) { const k = Math.min(95, Math.floor((h.t / a.duration) * 96)); wave[k] = Math.min(1, wave[k] + h.s * 0.04); }
  return { songId, difficulty, bpm: a.bpm, duration: a.duration, notes, waveform: wave };
}
