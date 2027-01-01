// One place to get a song's analysis: cached result first, otherwise listen to the audio.
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import { analyzeAudio, analyzeAudioNative } from "./audioAnalysis";
import { AudioAnalysis } from "./beatAnalysis";
import { Song } from "./types";

// Bump when the analysis changes so old results are never reused.
const key = (id: string) => `vocotap_analysis_v3_${id}`;
const running = new Map<string, Promise<AudioAnalysis | null>>();

export function analysisFor(song: Song, durationHint = 0, onProgress?: (p: number) => void): Promise<AudioAnalysis | null> {
  const active = running.get(song.id); if (active) return active;
  const job = (async () => {
    try { const raw = await AsyncStorage.getItem(key(song.id)); if (raw) return JSON.parse(raw) as AudioAnalysis; } catch {}
    if (!song.uri) return null;
    const result = Platform.OS === "web" ? await analyzeAudio(song.uri, onProgress) : await analyzeAudioNative(song.uri, durationHint, onProgress);
    if (result) { AsyncStorage.removeItem(`vocotap_analysis_${song.id}`).catch(() => {}); AsyncStorage.setItem(key(song.id), JSON.stringify(result)).catch(() => {}); }
    return result;
  })().finally(() => running.delete(song.id));
  running.set(song.id, job); return job;
}
