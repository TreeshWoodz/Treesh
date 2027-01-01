// Listens to a song (mono PCM) and describes what is actually there: the beat, every audible hit, how
// strong and how bright each hit is, how long its note rings, and whether the pitch glides.
// Pure maths with no platform imports, so phone and browser produce the same chart.
export type Hit = { t: number; s: number; p: number; low: number; high: number; sus: number; glide?: number[] };
export type AudioAnalysis = { duration: number; bpm: number; beats: number[]; downbeat: number; hits: Hit[] };

const N = 512;           // FFT window (~46 ms at 11 kHz)
const HOP = 110;         // ~10 ms
const RATE = 11025;
const ONSET_AT = 0.72;   // where inside the window a new sound shows up strongest

function makeFft() {
  const cos = new Float32Array(N / 2), sin = new Float32Array(N / 2), rev = new Uint16Array(N), win = new Float32Array(N);
  for (let i = 0; i < N / 2; i++) { cos[i] = Math.cos((2 * Math.PI * i) / N); sin[i] = Math.sin((2 * Math.PI * i) / N); }
  for (let i = 0; i < N; i++) { let r = 0; for (let b = 0; b < 9; b++) if (i & (1 << b)) r |= 1 << (8 - b); rev[i] = r; win[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N); }
  const re = new Float32Array(N), im = new Float32Array(N);
  return (x: Float32Array, at: number) => {
    for (let i = 0; i < N; i++) { re[rev[i]] = x[at + i] * win[i]; im[i] = 0; }
    for (let size = 2; size <= N; size <<= 1) { const half = size >> 1, step = N / size; for (let i = 0; i < N; i += size) for (let j = 0, k = 0; j < half; j++, k += step) { const a = i + j, b = a + half; const tr = re[b] * cos[k] + im[b] * sin[k], ti = im[b] * cos[k] - re[b] * sin[k]; re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti; } }
    return { re, im };
  };
}

function toRate(ch: Float32Array, sr: number) {
  const ratio = sr / RATE; if (ratio <= 1.01) return { x: ch, sr };
  const out = new Float32Array(Math.floor(ch.length / ratio));
  for (let i = 0; i < out.length; i++) { const a = Math.floor(i * ratio), b = Math.min(ch.length, Math.floor((i + 1) * ratio)); let s = 0; for (let j = a; j < b; j++) s += ch[j]; out[i] = s / Math.max(1, b - a); }
  return { x: out, sr: RATE };
}

function movingMean(v: Float32Array, half: number) {
  const sum = new Float64Array(v.length + 1); for (let i = 0; i < v.length; i++) sum[i + 1] = sum[i] + v[i];
  return Float32Array.from(v, (_, i) => { const a = Math.max(0, i - half), b = Math.min(v.length, i + half + 1); return (sum[b] - sum[a]) / (b - a); });
}

// Finds the tempo, then walks the song choosing beats that land on real hits while keeping steady time.
// Following the song this way means the grid never drifts, even with a live drummer.
function trackBeats(env: Float32Array, fps: number) {
  const n = env.length; const lo = Math.round((fps * 60) / 185), hi = Math.round((fps * 60) / 68);
  const ac = (lag: number) => { let s = 0; for (let i = lag; i < n; i++) s += env[i] * env[i - lag]; return s / Math.max(1, n - lag); };
  const acs = new Float32Array(hi * 2 + 3); for (let l = lo; l <= hi * 2 + 2; l++) acs[l] = ac(l);
  let P = lo, best = -Infinity;
  for (let l = lo; l <= hi; l++) { const s = (acs[l] + 0.5 * Math.max(acs[l * 2 - 1], acs[l * 2], acs[l * 2 + 1])) * Math.exp(-0.5 * Math.pow(Math.log2((fps * 60) / l / 122) / 0.8, 2)); if (s > best) { best = s; P = l; } }
  const a = Math.round(P * 0.6), b = Math.round(P * 1.6); const pen = new Float32Array(b + 1); for (let d = a; d <= b; d++) pen[d] = 60 * Math.pow(Math.log(d / P), 2);
  const score = new Float32Array(n), from = new Int32Array(n).fill(-1);
  for (let i = 0; i < n; i++) { let m = 0, arg = -1; for (let d = a; d <= b && d <= i; d++) { const v = score[i - d] - pen[d]; if (v > m) { m = v; arg = i - d; } } score[i] = env[i] + m; from[i] = arg; }
  let at = n - 1; for (let i = Math.max(0, n - b); i < n; i++) if (score[i] > score[at]) at = i;
  const beats: number[] = []; for (; at >= 0; at = from[at]) beats.push(at);
  return { beats: beats.reverse(), period: P };
}

const breathe = () => new Promise<void>(r => setTimeout(r, 0));

export async function analyzePcm(pcm: Float32Array, rate: number, durationHint = 0, onProgress?: (p: number) => void): Promise<AudioAnalysis | null> {
  const { x, sr } = toRate(pcm, rate); const fps = sr / HOP; const frames = Math.floor((x.length - N) / HOP);
  if (frames < fps * 4) return null;
  const hz = sr / N; const bin = (f: number) => Math.round(f / hz); const B = Math.min(N / 2, bin(5400)); const LOW = Math.max(3, bin(170)), MID = bin(2200);
  const fft = makeFft(); const spec = new Float32Array(frames * B); const loud = new Float32Array(frames); let peak = 0;
  for (let f = 0; f < frames; f++) {
    const { re, im } = fft(x, f * HOP); let e = 0;
    for (let b = 1; b < B; b++) { const m = Math.sqrt(re[b] * re[b] + im[b] * im[b]); spec[f * B + b] = m; e += m * m; }
    loud[f] = Math.sqrt(e); if (loud[f] > peak) peak = loud[f];
    if (f % 600 === 599) { onProgress?.(f / frames); await breathe(); }
  }
  if (peak < 1e-4) return null; // silence
  // Spectral flux: how much new energy appears in each band, on a loudness (log) scale.
  const gain = 400 / peak; const flux = [new Float32Array(frames), new Float32Array(frames), new Float32Array(frames)]; const bright = new Float32Array(frames);
  for (let f = 2; f < frames; f++) {
    if (loud[f - 1] === 0) continue; // gap in the captured audio, not a hit
    let cw = 0, cs = 0;
    for (let b = 1; b < B; b++) { const d = Math.log1p(gain * spec[f * B + b]) - Math.log1p(gain * Math.max(spec[(f - 2) * B + b], b > 1 ? spec[(f - 2) * B + b - 1] : 0, b < B - 1 ? spec[(f - 2) * B + b + 1] : 0)); if (d > 0) { flux[b < LOW ? 0 : b < MID ? 1 : 2][f] += d; const w = d * spec[f * B + b]; cw += w; cs += w * Math.log2(b * hz); } }
    bright[f] = cw > 0 ? cs / cw : 0;
  }
  const env = new Float32Array(frames); const unit = flux.map(v => { let s = 0; for (const q of v) s += q; return s / frames || 1; });
  for (let f = 0; f < frames; f++) env[f] = flux[0][f] / unit[0] + 0.8 * (flux[1][f] / unit[1]) + 0.6 * (flux[2][f] / unit[2]);
  const near = movingMean(env, Math.round(fps * 0.5)), wide = movingMean(env, Math.round(fps * 5)); let mean = 0; for (const v of env) mean += v; mean /= frames;
  const level = (f: number) => near[f] * 0.3 + wide[f] * 0.4 + mean * 0.3;
  const time = (f: number) => (f * HOP + N * ONSET_AT) / sr;

  const clean = Float32Array.from(env, (v, f) => Math.max(0, v - near[f]) / level(f));
  const { beats, period } = trackBeats(clean, fps);
  // Bars start on the beat that most often carries the kick or bass.
  const bar = [0, 0, 0, 0]; beats.forEach((f, i) => { let m = 0; for (let k = Math.max(0, f - 3); k <= Math.min(frames - 1, f + 3); k++) m = Math.max(m, flux[0][k] / unit[0] + 0.3 * clean[k]); bar[i % 4] += m; });

  const hits: Hit[] = []; const ringFrom = Math.max(4, bin(190)), ringTo = bin(2400);
  for (let f = 3; f < frames - 4; f++) {
    const v = env[f]; if (loud[f + 2] < peak * 0.03 || v < near[f] * 1.45 || v < level(f) * 0.9) continue;
    let top = true; for (let k = -3; k <= 3; k++) if (k && (env[f + k] > v || (k < 0 && env[f + k] === v))) { top = false; break; }
    if (!top || (hits.length && time(f) - hits[hits.length - 1].t < 0.06)) continue;
    // Follow the loudest pitch after the attack: how long it rings, and where it moves.
    const g = Math.min(frames - 1, f + 5); let pb = ringFrom; for (let b = ringFrom; b < ringTo; b++) if (spec[g * B + b] > spec[g * B + pb]) pb = b;
    const ref = spec[g * B + pb]; let cur = pb, q = g; const line: number[] = [];
    const prominent = ref > loud[g] * 0.22;
    while (prominent && q < frames && q - f < fps * 3) { let nb = cur; for (let b = Math.max(ringFrom, cur - 1); b <= cur + 1; b++) if (spec[q * B + b] > spec[q * B + nb]) nb = b; if (spec[q * B + nb] < ref * 0.42) break; cur = nb; line.push(Math.log2(cur * hz)); q++; }
    const sus = line.length / fps; const hit: Hit = { t: +time(f).toFixed(3), s: +(v / level(f)).toFixed(2), p: +bright[f].toFixed(2), low: +(flux[0][f] / unit[0]).toFixed(1), high: +(flux[2][f] / unit[2]).toFixed(1), sus: +sus.toFixed(2) };
    if (sus > 0.5 && pb > 9) { const pts = Array.from({ length: 9 }, (_, i) => line[Math.round((i / 8) * (line.length - 1))]); if (Math.max(...pts) - Math.min(...pts) > 0.2) hit.glide = pts.map(z => +(z - pts[0]).toFixed(2)); }
    hits.push(hit);
  }
  if (hits.length < 8 || beats.length < 8) return null;
  const span = (time(beats[beats.length - 1]) - time(beats[0])) / (beats.length - 1);
  return { duration: durationHint > 1 ? durationHint : x.length / sr, bpm: Math.round(60 / (span || period / fps)), beats: beats.map(f => +time(f).toFixed(3)), downbeat: bar.indexOf(Math.max(...bar)), hits };
}
