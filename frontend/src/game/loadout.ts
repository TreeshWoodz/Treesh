// What the player brings into a run: one power-up, any modifiers, an optional boss and an optional tour stage.
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { Chart, SwipeDir } from "./types";

type Icon = keyof typeof Ionicons.glyphMap;

export type PowerId = "shield" | "boost" | "saver" | "charge";
export const POWERS: { id: PowerId; name: string; copy: string; icon: Icon; color: string }[] = [
  { id: "shield", name: "Guard Shield", copy: "First 5 misses cost no health", icon: "shield", color: "#45E6E0" },
  { id: "boost", name: "Score Boost", copy: "Every hit scores 25% more", icon: "rocket", color: "#FFC24B" },
  { id: "saver", name: "Combo Saver", copy: "First 3 misses keep your combo", icon: "link", color: "#B8F36B" },
  { id: "charge", name: "Quick Charge", copy: "Overdrive fills twice as fast", icon: "flash", color: "#FF5A5F" },
];
export const SHIELD_CHARGES = 5;
export const SAVER_CHARGES = 3;

export type ModId = "hidden" | "mirror" | "hyper" | "sudden";
export const MODS: { id: ModId; name: string; copy: string; icon: Icon; bonus: number }[] = [
  { id: "hidden", name: "Hidden", copy: "Notes fade before the line", icon: "eye-off", bonus: 0.15 },
  { id: "mirror", name: "Mirror", copy: "Lanes are flipped", icon: "swap-horizontal", bonus: 0.05 },
  { id: "hyper", name: "Hyper", copy: "Notes fly 40% faster", icon: "speedometer", bonus: 0.1 },
  { id: "sudden", name: "One Life", copy: "One miss ends the show", icon: "skull", bonus: 0.2 },
];
export const modMultiplier = (mods: ModId[]) => 1 + MODS.reduce((sum, m) => sum + (mods.includes(m.id) ? m.bonus : 0), 0);

export type BossId = "static" | "diva" | "leviathan" | "tyrant";
export const BOSSES: { id: BossId; name: string; color: string; dark: string }[] = [
  { id: "static", name: "Static King", color: "#45E6E0", dark: "#0B3A46" },
  { id: "diva", name: "Void Diva", color: "#FF7C9C", dark: "#4A1430" },
  { id: "leviathan", name: "Bass Leviathan", color: "#B8F36B", dark: "#1E3D1E" },
  { id: "tyrant", name: "Solar Tyrant", color: "#FFC24B", dark: "#552410" },
];
export const bossById = (id: BossId) => BOSSES.find(b => b.id === id)!;
export const bossForSong = (songId: string): BossId => {
  let h = 0; for (let i = 0; i < songId.length; i++) h = (h * 31 + songId.charCodeAt(i)) >>> 0;
  return BOSSES[h % BOSSES.length].id;
};
export const BOSS_STARLITES = 100;
export const BOSS_SCORE = 50000;
export const BOSS_STRIKE_EVERY = 3; // misses needed to charge one boss attack
export const BOSS_STRIKE_DAMAGE = 12;
// Clean play beats the boss roughly two thirds of the way through a song.
export const bossMaxHp = (notes: number) => Math.max(8, Math.round(notes * 0.65));

export type Loadout = { power: PowerId | null; mods: ModId[]; boss: BossId | null; stageId: string | null };
export const EMPTY_LOADOUT: Loadout = { power: null, mods: [], boss: null, stageId: null };

let state: Loadout = EMPTY_LOADOUT;
const listeners = new Set<(l: Loadout) => void>();
export function setLoadout(next: Partial<Loadout>) { state = { ...state, ...next }; listeners.forEach(l => l(state)); }
// Picking a song by hand leaves the tour: drop the boss and any modifiers the stage had forced.
export function clearStage() { setLoadout({ boss: null, ...(state.stageId ? { stageId: null, mods: [] } : {}) }); }
export function useLoadout() {
  const [l, setL] = useState(state);
  useEffect(() => { listeners.add(setL); setL(state); return () => { listeners.delete(setL); }; }, []);
  return l;
}

const FLIP: Record<SwipeDir, SwipeDir> = { up: "up", left: "right", right: "left" };
export function mirrorChart(chart: Chart): Chart {
  return { ...chart, notes: chart.notes.map(n => ({ ...n, lane: 3 - n.lane, ...(n.dir ? { dir: FLIP[n.dir] } : {}), ...(n.path ? { path: n.path.map(p => ({ t: p.t, x: 1 - p.x })) } : {}) })) };
}
