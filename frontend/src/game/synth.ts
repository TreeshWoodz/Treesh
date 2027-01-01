import { Directory, File, Paths } from "expo-file-system";
import { Platform } from "react-native";

function writeString(view: DataView, offset: number, value: string) {
  for (let i = 0; i < value.length; i++) view.setUint8(offset + i, value.charCodeAt(i));
}

function createWarmupWav() {
  const rate = 11025;
  const duration = 26;
  const samples = Math.floor(rate * duration);
  const buffer = new ArrayBuffer(44 + samples * 2);
  const view = new DataView(buffer);
  writeString(view, 0, "RIFF"); view.setUint32(4, 36 + samples * 2, true);
  writeString(view, 8, "WAVEfmt "); view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); view.setUint16(22, 1, true);
  view.setUint32(24, rate, true); view.setUint32(28, rate * 2, true);
  view.setUint16(32, 2, true); view.setUint16(34, 16, true);
  writeString(view, 36, "data"); view.setUint32(40, samples * 2, true);
  for (let i = 0; i < samples; i++) {
    // Same shape as the warmup chart: a kick on every beat and a melody that climbs with the lanes,
    // ringing on the long notes and gliding on the waves.
    const time = i / rate; const beat = Math.floor((time - 1.5) / 0.42);
    let kick = 0, lead = 0, hat = 0;
    if (beat >= 0 && beat < 56) {
      const ph = time - 1.5 - beat * 0.42; kick = Math.sin(2 * Math.PI * (50 * ph + 3 * (1 - Math.exp(-ph * 30)))) * Math.exp(-ph * 14) * 0.5;
      const half = ph % 0.21; hat = (((i * 7919) % 1000) / 500 - 1) * Math.exp(-half * 70) * 0.07;
      for (let n = Math.max(0, beat - 2); n <= beat; n++) {
        const d = time - 1.5 - n * 0.42, hold = n % 12 === 7 ? 0.82 : n % 12 === 11 ? 1.15 : 0.16; if (d > hold + 0.12) continue;
        const base = [262, 330, 392, 523][n % 4]; const bend = n % 12 === 11 ? 60 * (1 - Math.cos((d / 1.15) * Math.PI * 2)) * 0.18 : 0;
        const e = Math.min(1, d * 200) * (d > hold ? Math.max(0, 1 - (d - hold) / 0.12) : hold > 0.2 ? 0.9 : Math.exp(-d * 7));
        lead += (Math.sin(2 * Math.PI * base * d + bend) + 0.3 * Math.sin(4 * Math.PI * base * d + bend * 2)) * e * 0.26;
      }
    }
    const bass = Math.sin(time * Math.PI * 2 * 65.4) * 0.05;
    view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, bass + lead + kick + hat)) * 32767, true);
  }
  return new Uint8Array(buffer);
}

function bytesToDataUri(bytes: Uint8Array) {
  let binary = "";
  const chunk = 8192;
  for (let i = 0; i < bytes.length; i += chunk) binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  return `data:audio/wav;base64,${globalThis.btoa(binary)}`;
}

export async function ensureWarmupAudio() {
  const bytes = createWarmupWav();
  if (Platform.OS === "web") return bytesToDataUri(bytes);
  const directory = new Directory(Paths.document, "vocotap-audio");
  directory.create({ idempotent: true, intermediates: true });
  const file = new File(directory, "voco-warmup-2.wav");
  if (!file.exists) file.write(bytes);
  return file.uri;
}

export async function ensureHitAudio() {
  const rate = 8000; const samples = 720; const buffer = new ArrayBuffer(44 + samples * 2); const view = new DataView(buffer);
  writeString(view, 0, "RIFF"); view.setUint32(4, 36 + samples * 2, true); writeString(view, 8, "WAVEfmt "); view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); view.setUint16(22, 1, true); view.setUint32(24, rate, true); view.setUint32(28, rate * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true); writeString(view, 36, "data"); view.setUint32(40, samples * 2, true);
  for (let i = 0; i < samples; i++) { const t = i / rate; const envelope = Math.exp(-t * 48); const sample = (Math.sin(t * Math.PI * 2 * 980) * 0.5 + Math.sin(t * Math.PI * 2 * 1470) * 0.2) * envelope; view.setInt16(44 + i * 2, sample * 32767, true); }
  const bytes = new Uint8Array(buffer); if (Platform.OS === "web") return bytesToDataUri(bytes);
  const directory = new Directory(Paths.document, "vocotap-audio"); directory.create({ idempotent: true, intermediates: true }); const file = new File(directory, "hit.wav"); if (!file.exists) file.write(bytes); return file.uri;
}
