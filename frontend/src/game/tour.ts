// World Tour: five planets, four stages each. Every stage has a star goal; the last one on each planet is a boss.
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { BossId, ModId } from "./loadout";
import { Difficulty, Song } from "./types";

export type Stage = { id: string; world: number; index: number; name: string; difficulty: Difficulty; goal: number; reward: number; mods: ModId[]; boss: BossId | null };
export type World = { name: string; tag: string; color: string; dark: string; stages: Stage[] };

type Row = [name: string, difficulty: Difficulty, goal: number, reward: number, mods?: ModId[], boss?: BossId];
const build = (world: number, rows: Row[]): Stage[] => rows.map(([name, difficulty, goal, reward, mods = [], boss], index) => ({ id: `w${world + 1}s${index + 1}`, world, index, name, difficulty, goal, reward, mods, boss: boss ?? null }));

export const WORLDS: World[] = [
  { name: "Ember", tag: "The opening act", color: "#FF8A4C", dark: "#5A1F22", stages: build(0, [["Soundcheck", "Easy", 2, 100], ["First Light", "Easy", 3, 120], ["Crowd Warmer", "Normal", 2, 140], ["Static King", "Normal", 3, 250, [], "static"]]) },
  { name: "Glacia", tag: "Echoes in the ice", color: "#6FD8F2", dark: "#17405E", stages: build(1, [["Cold Open", "Normal", 3, 150], ["Mirror Lake", "Normal", 3, 170, ["mirror"]], ["Whiteout", "Normal", 3, 190, ["hidden"]], ["Void Diva", "Hard", 3, 300, [], "diva"]]) },
  { name: "Verdana", tag: "Bass in the jungle", color: "#9BE56B", dark: "#1F4A2C", stages: build(2, [["Deep Roots", "Hard", 3, 200], ["Fast Vines", "Normal", 3.5, 220, ["hyper"]], ["Night Bloom", "Hard", 3, 240, ["hidden"]], ["Bass Leviathan", "Hard", 3.5, 350, [], "leviathan"]]) },
  { name: "Solara", tag: "Inside the corona", color: "#FFC24B", dark: "#6A3510", stages: build(3, [["Flare Up", "Hard", 3.5, 250], ["Inversion", "Hard", 3.5, 270, ["mirror", "hyper"]], ["Blackout", "Hard", 4, 300, ["hidden"]], ["Solar Tyrant", "Expert", 3, 450, [], "tyrant"]]) },
  { name: "Singularity", tag: "The last encore", color: "#8FA8FF", dark: "#1D2A5C", stages: build(4, [["Event Horizon", "Expert", 3, 320], ["Redshift", "Expert", 3.5, 360, ["hyper"]], ["Zero Light", "Expert", 3.5, 400, ["hidden", "mirror"]], ["The Final Encore", "Expert", 4, 1000, ["hyper"], "tyrant"]]) },
];
export const STAGES = WORLDS.flatMap(w => w.stages);
export const stageById = (id: string | null | undefined) => STAGES.find(s => s.id === id) || null;

// Each stage suggests a stable song from whatever is playable; `shift` steps to another pick.
export function songForStage(stage: Stage, pool: Song[], shift = 0): Song | null {
  const playable = pool.filter(s => s.uri);
  return playable.length ? playable[(stage.world * 4 + stage.index + shift) % playable.length] : null;
}

type TourState = Record<string, number>; // stage id → best stars on a cleared run
const KEY = "vocotap_tour";
let state: TourState = {};
const listeners = new Set<(s: TourState) => void>();
const loaded = AsyncStorage.getItem(KEY).then(raw => { if (raw) state = JSON.parse(raw); listeners.forEach(l => l(state)); }).catch(() => {});

export function useTour() {
  const [s, setS] = useState(state);
  useEffect(() => { listeners.add(setS); setS(state); return () => { listeners.delete(setS); }; }, []);
  return s;
}
export const isUnlocked = (stage: Stage, s: TourState) => { const i = STAGES.indexOf(stage); return i === 0 || s[STAGES[i - 1].id] != null; };
export const nextStage = (s: TourState) => STAGES.find(x => s[x.id] == null) || null;

// Saves a finished stage. The Starlite reward pays once, on the first clear.
export async function recordStage(stage: Stage, stars: number, bossDefeated: boolean, failed: boolean) {
  await loaded;
  const cleared = !failed && stars >= stage.goal && (!stage.boss || bossDefeated);
  if (!cleared) return { cleared, reward: 0 };
  const first = state[stage.id] == null;
  state = { ...state, [stage.id]: Math.max(stars, state[stage.id] ?? 0) };
  await AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
  listeners.forEach(l => l(state));
  return { cleared, reward: first ? stage.reward : 0 };
}
