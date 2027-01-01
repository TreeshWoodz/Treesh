import { Platform } from "react-native";
import { createAudioPlayer, requestRecordingPermissionsAsync, setAudioModeAsync } from "expo-audio";
import { AudioAnalysis, analyzePcm } from "./beatAnalysis";

const sleep = (ms: number) => new Promise<void>(r => setTimeout(r, ms));

function mixToMono(a: Float32Array, b: Float32Array) {
  const out = new Float32Array(a.length);
  for (let i = 0; i < a.length; i++) out[i] = (a[i] + b[i]) * 0.5;
  return out;
}

// ---------------------------------------------------------------------------
// WEB: decode the whole file to PCM via Web Audio, then run the shared core.
// Returns null on native (no AudioContext) — native uses analyzeAudioNative.
// ---------------------------------------------------------------------------
export async function analyzeAudio(uri: string, onProgress?: (p: number) => void): Promise<AudioAnalysis | null> {
  if (Platform.OS !== "web" || typeof window === "undefined") return null;
  try {
    const AudioCtx = (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return null;
    const res = await fetch(uri);
    const buf = await res.arrayBuffer();
    const ctx = new AudioCtx();
    const audio: AudioBuffer = await ctx.decodeAudioData(buf.slice(0));
    ctx.close?.();
    const ch = audio.numberOfChannels > 1
      ? mixToMono(audio.getChannelData(0), audio.getChannelData(1))
      : audio.getChannelData(0);
    return await analyzePcm(ch, audio.sampleRate, audio.duration, onProgress);
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// NATIVE: there is no offline decode API, so we fast-play the track SILENTLY
// (volume 0, 2× speed — the platform max) while tapping expo-audio's real-time
// PCM sample listener. Every chunk is tagged with its song-timeline timestamp,
// so we concatenate them into one mono buffer and run the exact same DSP core.
// Nothing is recorded, saved, or uploaded — we only read the decoded buffer.
// onProgress reports 0..1 so the UI can show an "analysing" bar.
// ---------------------------------------------------------------------------
const ANALYZE_RATE = 2.0;         // platform-capped max playback rate
const MAX_ANALYZE_SAMPLES = 48000 * 330; // hard cap (~5.5 min) to bound memory

export async function analyzeAudioNative(uri: string, durationHint = 0, onProgress?: (p: number) => void): Promise<AudioAnalysis | null> {
  if (Platform.OS === "web") return null;
  let player: any = null;
  const restoreMode = async () => { try { await setAudioModeAsync({ allowsRecording: false }); } catch {} };
  try {
    try { await requestRecordingPermissionsAsync(); } catch {}
    try { await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true }); } catch {}

    player = createAudioPlayer({ uri });
    for (let i = 0; i < 50 && !player.isLoaded; i++) await sleep(80);
    if (!player.isLoaded || !player.isAudioSamplingSupported) { try { player.remove(); } catch {} await restoreMode(); return null; }

    const chunks: Float32Array[] = [];
    const stamps: number[] = [];
    let collected = 0;
    let capped = false;

    const sub = player.addListener("audioSampleUpdate", (s: any) => {
      if (capped) return;
      const chs = s?.channels; if (!chs || !chs.length || !chs[0]?.frames) return;
      const len = chs[0].frames.length; if (!len) return;
      const mono = new Float32Array(len);
      if (chs.length > 1 && chs[1]?.frames) { const a = chs[0].frames, b = chs[1].frames; for (let i = 0; i < len; i++) mono[i] = (a[i] + b[i]) * 0.5; }
      else { const a = chs[0].frames; for (let i = 0; i < len; i++) mono[i] = a[i]; }
      chunks.push(mono); stamps.push(typeof s.timestamp === "number" ? s.timestamp : 0);
      collected += len; if (collected >= MAX_ANALYZE_SAMPLES) capped = true;
    });

    player.setAudioSamplingEnabled(true);
    player.volume = 0;
    try { player.shouldCorrectPitch = false; } catch {}
    try { await player.seekTo(0); } catch {}
    try { player.setPlaybackRate(ANALYZE_RATE); } catch {}
    player.play();

    const dur = durationHint > 1 ? durationHint : (player.duration > 1 ? player.duration : 0);
    const startedWall = Date.now();
    const maxWall = dur > 0 ? (dur / ANALYZE_RATE) * 1000 + 6000 : 120000;
    let lastCur = -1, lastMoveWall = Date.now();
    while (true) {
      await sleep(120);
      const cur = player.currentTime || (stamps.length ? stamps[stamps.length - 1] : 0);
      if (onProgress && dur > 0) onProgress(Math.max(0, Math.min(1, cur / dur)));
      if (cur > lastCur + 0.01) { lastCur = cur; lastMoveWall = Date.now(); }
      const reachedEnd = dur > 0 && cur >= dur - 0.3;
      const stalled = cur > 0.5 && Date.now() - lastMoveWall > 1400;   // playback finished / stopped advancing
      if (capped || reachedEnd || stalled) break;
      if (Date.now() - startedWall > maxWall) break;
    }
    try { sub?.remove?.(); } catch {}
    try { player.pause(); } catch {}
    try { player.remove(); } catch {}
    await restoreMode();

    let totalLen = 0; for (const c of chunks) totalLen += c.length;
    if (totalLen < 2000) return null;

    // Derive sample rate from the timeline: consecutive chunk timestamps differ by (framesLen / sr).
    let sr = 44100;
    if (stamps.length > 3) {
      const span = stamps[stamps.length - 1] - stamps[1];
      let framesBetween = 0; for (let i = 2; i < chunks.length; i++) framesBetween += chunks[i - 1].length;
      if (span > 0.1 && framesBetween > 0) { const est = Math.round(framesBetween / span); if (est >= 8000 && est <= 96000) sr = est; }
    }

    // Place every chunk at its own song time, so a dropped chunk leaves a gap instead of shifting the rest.
    const last = stamps[stamps.length - 1]; const timed = last > 1;
    const mono = new Float32Array(timed ? Math.ceil(last * sr) + chunks[chunks.length - 1].length + 1 : totalLen);
    let off = 0; chunks.forEach((c, i) => { const at = timed ? Math.max(0, Math.round(stamps[i] * sr)) : off; if (at + c.length <= mono.length) mono.set(c, at); off += c.length; });
    chunks.length = 0;
    if (totalLen < mono.length * 0.6) return null; // too little was heard to chart honestly
    return await analyzePcm(mono, sr, dur || mono.length / sr);
  } catch {
    try { player?.remove?.(); } catch {}
    await restoreMode();
    return null;
  }
}
