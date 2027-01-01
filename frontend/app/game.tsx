import { Pressable, Presence, PopModal, Shine } from "@/src/components/motion";
import { Ionicons } from "@expo/vector-icons";
import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams } from "expo-router";
import { router } from "@/src/components/transition";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Animated, AppState as DeviceState, Easing, Image, Platform, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Reanimated, { Easing as RE, cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { NeonButton } from "@/src/components/ui";
import { useAppState } from "@/src/game/AppState";
import { laneColors, colors, fonts, rgba, alpha, difficultyColors, neonGlow, textGlow } from "@/src/game/theme";
import { keyboardChart, TUTORIAL_STEPS, TUTORIAL_STEPS_KEYBOARD } from "@/src/game/chartEngine";
import { hasTouchScreen } from "@/src/game/input";
import { addXp, claimCrowns, levelUpReward, skinById, useProgress, xpForRun } from "@/src/game/progression";
import { Note, ScoreResult, SwipeDir } from "@/src/game/types";
import { useStarlites } from "@/src/game/starlites";
import { computeAchievements, TIER_COLOR } from "@/src/game/achievements";
import { useTreeshIdentity } from "@/src/game/identity";
import { ensureHitAudio } from "@/src/game/synth";
import { Geo, P_NEAR, laneFrac } from "@/src/game/components/geometry";
import { wavyLaneAt } from "@/src/game/components/WavyNote";
import { StageField } from "@/src/game/components/StageField";
import { BossView } from "@/src/game/components/BossView";
import { BOSS_SCORE, BOSS_STARLITES, BOSS_STRIKE_DAMAGE, BOSS_STRIKE_EVERY, bossMaxHp, EMPTY_LOADOUT, mirrorChart, MODS, modMultiplier, POWERS, SAVER_CHARGES, SHIELD_CHARGES, useLoadout } from "@/src/game/loadout";
import { recordStage, stageById } from "@/src/game/tour";
import { Backdrop } from "@/src/game/components/Backdrop";
import { SongIntroCard } from "@/src/game/components/SongIntroCard";

type Judgment = "PERFECT" | "GREAT" | "GOOD" | "MISS";
const weights = { PERFECT: 1, GREAT: 0.75, GOOD: 0.45, MISS: 0 };
const judgeColor = (g: Judgment, plus?: boolean) => (g === "PERFECT" ? (plus ? "#B8F36B" : "#45E6E0") : g === "GREAT" ? "#FF5A5F" : g === "GOOD" ? "#7C9BFF" : "#FF0044");
const comboColor = (c: number) => (c >= 200 ? "#FF5A5F" : c >= 100 ? "#FFC24B" : c >= 50 ? "#B8F36B" : c >= 25 ? "#45E6E0" : "#FFFFFF");
// Stars from accuracy (half-star tiers) + the Starlite reward for a run.
export function starsFor(acc: number) { return acc >= 100 ? 5 : acc >= 96 ? 4.5 : acc >= 86 ? 4 : acc >= 80 ? 3.5 : acc >= 70 ? 3 : acc >= 66 ? 2.5 : acc >= 50 ? 2 : 1; }
export function starlitesFor(stars: number) { return stars >= 5 ? 300 : stars >= 4 ? 150 : stars >= 2.5 ? 100 : 50; }
const ARROW_CH: Record<SwipeDir, string> = { up: "↑", left: "←", right: "→" };
const MILESTONES = [50, 100, 200];
const MBONUS = [25, 50, 100];
const SPEEDS = [0.5, 0.75, 1];
const LIVE_ACH: { id: string; title: string; icon: keyof typeof Ionicons.glyphMap; tier: "bronze" | "silver" | "gold"; test: (combo: number, score: number) => boolean }[] = [
  { id: "vocopulse", title: "Heating Up", icon: "flash", tier: "silver", test: c => c >= 25 },
  { id: "combo50", title: "In the Groove", icon: "pulse", tier: "bronze", test: c => c >= 50 },
  { id: "combo100", title: "Unstoppable", icon: "trending-up", tier: "silver", test: c => c >= 100 },
  { id: "combo200", title: "Combo Master", icon: "flame", tier: "gold", test: c => c >= 200 },
  { id: "combo500", title: "Combo Legend", icon: "rocket", tier: "gold", test: c => c >= 500 },
  { id: "highroller", title: "High Roller", icon: "cash", tier: "gold", test: (c, s) => s >= 1000000 },
];

export default function GameScreen() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { selectedSong, selectedDifficulty, charts, settings, saveResult, testChart, setTestChart, scores, songs, updateSettings } = useAppState();
  const { gameComplete, award, stars } = useStarlites();
  const { nickname, avatar } = useTreeshIdentity();
  const params = useLocalSearchParams<{ practice?: string; tutorial?: string }>();
  const practice = params.practice === "1" && !testChart;
  const tutorial = params.tutorial === "1";
  const practiceRef = useRef(practice); useEffect(() => { practiceRef.current = practice; }, [practice]);
  const rawChart = testChart || (selectedSong ? charts[`${selectedSong.id}-${selectedDifficulty}`] : undefined);
  // No touchscreen (mouse + keyboard desktop) → flick/wavy notes make no sense; play them as taps/holds.
  const touch = useMemo(hasTouchScreen, []);
  const loadout = useLoadout();
  const solo = practice || tutorial || !!testChart; // unscored runs ignore power-ups, modifiers and bosses
  const run = solo ? EMPTY_LOADOUT : loadout;
  const mirrored = run.mods.includes("mirror");
  const oneLife = run.mods.includes("sudden");
  const chart = useMemo(() => { if (!rawChart) return rawChart; const c = mirrored ? mirrorChart(rawChart) : rawChart; return touch ? c : keyboardChart(c); }, [rawChart, touch, mirrored]);
  const scoreMul = modMultiplier(run.mods) * (run.power === "boost" ? 1.25 : 1);
  const chargeMul = tutorial ? 2.5 : run.power === "charge" ? 2 : 1;
  const bossMax = run.boss && chart ? bossMaxHp(chart.notes.length) : 0;
  const startCharges = run.power === "shield" ? SHIELD_CHARGES : run.power === "saver" ? SAVER_CHARGES : 0;
  const tutSteps = touch ? TUTORIAL_STEPS : TUTORIAL_STEPS_KEYBOARD;
  const player = useAudioPlayer(selectedSong?.uri ? { uri: selectedSong.uri } : null, { updateInterval: 500 });
  const hitPlayer = useAudioPlayer(null);
  const status = useAudioPlayerStatus(player);

  const [countdown, setCountdown] = useState(3);
  const [paused, setPaused] = useState(false);
  const [combo, setCombo] = useState(0);
  const [score, setScore] = useState(0);
  const [rock, setRock] = useState(70);
  const [accuracy, setAccuracy] = useState(100);
  const [progress, setProgress] = useState(0);
  const [pulse, setPulse] = useState(0);
  const [pulseActive, setPulseActive] = useState(false);
  const [judgment, setJudgment] = useState<{ grade: Judgment; plus: boolean; early: boolean | null; flick?: SwipeDir; x: number; y: number; key: number } | null>(null);
  const [feverPop, setFeverPop] = useState(0);
  const [goPop, setGoPop] = useState(0);
  const prog = useProgress();
  const skin = skinById(prog.skin);
  const pendingSwipe = useRef<{ note: Note; grade: Judgment; plus: boolean; early: boolean | null; lane: number; id: string; x: number; y: number; t: number } | null>(null);
  const laneBurst = useRef([0, 1, 2, 3].map(() => new Animated.Value(0))).current;
  const shake = useRef(new Animated.Value(0)).current;
  const comboAnim = useRef(new Animated.Value(0)).current;
  const feverAnim = useRef(new Animated.Value(0)).current;
  const goAnim = useRef(new Animated.Value(0)).current;
  const perfectPlusRef = useRef(0);
  const feverSV = useSharedValue(0);
  const [windowIds, setWindowIds] = useState<string[]>([]);
  const [wavyIds, setWavyIds] = useState<string[]>([]);
  const [activeHold, setActiveHold] = useState<Note | null>(null);
  const [tracePop, setTracePop] = useState<{ key: number; perfect: boolean; x: number } | null>(null);
  const [forceStart, setForceStart] = useState(false);
  const [milestone, setMilestone] = useState<{ combo: number; bonus: number; key: number } | null>(null);
  const [achToast, setAchToast] = useState<{ title: string; icon: keyof typeof Ionicons.glyphMap; tier: "bronze" | "silver" | "gold"; key: number } | null>(null);
  const achAnim = useRef(new Animated.Value(0)).current;
  const unlockedAtStart = useRef<Set<string>>(new Set());
  const achPopped = useRef<Set<string>>(new Set());
  const [rate, setRate] = useState(1);
  const [loopA, setLoopA] = useState<number | null>(null);
  const [loopB, setLoopB] = useState<number | null>(null);
  const rateRef = useRef(1);
  const loopARef = useRef<number | null>(null);
  const loopBRef = useRef<number | null>(null);
  const milestoneIdx = useRef(0);
  const milestoneBonusRef = useRef(0);
  const milestoneAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => { loopARef.current = loopA; }, [loopA]);
  useEffect(() => { loopBRef.current = loopB; }, [loopB]);

  const clock = useSharedValue(0);
  const rainbow = useSharedValue(0);
  const traceGlow = useSharedValue(0);
  const traceX = useSharedValue(0);
  // Lite visuals: forced by Performance mode, or chosen automatically when the frame rate drops.
  const [autoLite, setAutoLite] = useState(false);
  const [perfToast, setPerfToast] = useState(false);
  const lite = settings.performanceMode || (settings.autoPerformance && settings.perfLite) || autoLite;
  // The rainbow cycle only runs while notes are charged — otherwise every note's style would recompute each frame.
  const chargedFx = (pulseActive && Platform.OS !== "web") && !lite;
  useEffect(() => { if (chargedFx) rainbow.value = withRepeat(withTiming(1, { duration: 2600, easing: RE.linear }), -1, false); else cancelAnimation(rainbow); }, [chargedFx, rainbow]);
  const pulseActiveRef = useRef(false);
  const fuelRef = useRef(0);        // Overdrive energy 0..100: banked by hits, spent while active
  const chargesRef = useRef(startCharges);
  const [charges, setCharges] = useState(startCharges);
  const bossHp = useRef(bossMax);
  const bossCharge = useRef(0);
  const bossWon = useRef(false);
  const bossHit = useRef(new Animated.Value(0)).current;
  const [bossView, setBossView] = useState({ hp: bossMax, charge: 0, won: false });
  const [callout, setCallout] = useState<{ text: string; color: string; key: number } | null>(null);
  const failedRef = useRef(false);
  const running = useRef(false);
  const pausedRef = useRef(false);
  const onFieldHit = useRef<((lane: number, strong: boolean) => void) | null>(null);
  const lastPulseT = useRef(0);
  const pulseAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => { pulseActiveRef.current = pulseActive; }, [pulseActive]);
  useEffect(() => { Animated.timing(pulseAnim, { toValue: pulse, duration: 150, easing: Easing.out(Easing.quad), useNativeDriver: false }).start(); }, [pulse, pulseAnim]);
  const touchLane = useRef<Record<string, number>>({});
  const clockStart = useRef(0); const pauseAccum = useRef(0); const pauseAt = useRef(0);
  const resolved = useRef(new Set<string>());
  const counts = useRef({ PERFECT: 0, GREAT: 0, GOOD: 0, MISS: 0 });
  const comboRef = useRef(0); const maxCombo = useRef(0); const scoreRef = useRef(0); const finishing = useRef(false); const tickCount = useRef(0); const rockRef = useRef(70); const judgeRef = useRef<{ grade: Judgment; lane: number; plus?: boolean; early?: boolean | null; flick?: SwipeDir } | null>(null);
  const laneFlash = useRef([0, 1, 2, 3].map(() => new Animated.Value(0))).current;
  const pressed = useRef(new Set<number>()).current;
  const judgeAnim = useRef(new Animated.Value(0)).current;
  const traceAnim = useRef(new Animated.Value(0)).current;
  const startedRef = useRef(false);
  const countdownTimer = useRef<any>(null);

  const PAD_BOTTOM = insets.bottom + 66;
  const PAD_H = 148;
  const TOUCH_EXTRA = 130; // the tap zone reaches well above the line so early taps still count
  const geo: Geo = useMemo(() => {
    const hw = Math.min(width - 20, width >= 960 ? Math.min(640, height * 0.72) : 470);
    const bottomY = height - PAD_BOTTOM - PAD_H / 2;
    const topY = insets.top + (run.boss ? 196 : 128);
    return { cx: width / 2, hw, topY, bottomY, laneW: hw / 4, span: bottomY - topY, pn: P_NEAR };
  }, [width, height, insets.top, PAD_BOTTOM, run.boss]);

  const desktop = width >= 960;
  // Side insets that keep HUD-adjacent panels a comfortable width on wide screens.
  const panelInset = desktop ? { left: Math.max(18, (width - 620) / 2), right: Math.max(18, (width - 620) / 2) } : null;
  const laneAtX = (x: number) => Math.max(0, Math.min(3, Math.floor((x - (geo.cx - geo.hw / 2)) / geo.laneW)));
  const lookahead = 2.4 / (settings.noteSpeed * (run.mods.includes("hyper") ? 1.4 : 1));
  const duration = chart?.duration || 30;
  const sorted = useMemo(() => (chart ? [...chart.notes].sort((a, b) => a.time - b.time) : []), [chart]);
  const wavyNotes = useMemo(() => sorted.filter(n => n.type === "wavy"), [sorted]);
  const scanStart = useRef(0);

  const jsTime = useCallback(() => ((Date.now() - clockStart.current - pauseAccum.current) / 1000) * rateRef.current + settings.audioOffset / 1000, [settings.audioOffset]);
  // Time shown on the highway: frozen before the start and while paused.
  const fieldTime = useCallback(() => { if (!running.current) return 0; const now = pausedRef.current ? pauseAt.current : Date.now(); return ((now - clockStart.current - pauseAccum.current) / 1000) * rateRef.current; }, []);
  const flashLane = useCallback((lane: number) => { laneFlash[lane].setValue(1); Animated.timing(laneFlash[lane], { toValue: 0, duration: 300, easing: Easing.out(Easing.quad), useNativeDriver: true }).start(); }, [laneFlash]);
  const showJudge = useCallback((grade: Judgment, lane: number, plus = false, early: boolean | null = null, flick?: SwipeDir) => {
    const persp = P_NEAR + (1 - P_NEAR) * 0.62;
    setJudgment({ grade, plus, early, flick, x: geo.cx + laneFrac(lane) * geo.hw * persp, y: geo.topY + geo.span * 0.62, key: Date.now() });
  }, [geo]);
  const fx = !settings.reducedParticles && !lite;
  const fireBurst = useCallback((lane: number) => { laneBurst[lane].setValue(0); Animated.timing(laneBurst[lane], { toValue: 1, duration: 420, easing: Easing.out(Easing.quad), useNativeDriver: true }).start(); }, [laneBurst]);
  const doShake = useCallback((amp: number) => { if (!fx) return; shake.stopAnimation(); Animated.sequence([amp, -amp * 0.8, amp * 0.55, -amp * 0.3, 0].map(v => Animated.timing(shake, { toValue: v, duration: 45, useNativeDriver: true }))).start(); }, [shake, fx]);
  // Books one missed note: power-up charges first, then combo, energy, boss attack and One Life.
  // Returns whether this miss should cost health.
  const registerMiss = useCallback(() => {
    counts.current.MISS += 1;
    const guarded = chargesRef.current > 0; if (guarded) chargesRef.current -= 1;
    if (!(guarded && run.power === "saver")) comboRef.current = 0;
    if (!pulseActiveRef.current && fuelRef.current < 100) fuelRef.current = Math.max(0, fuelRef.current - 10);
    if (oneLife) failedRef.current = true;
    if (bossMax && !bossWon.current && ++bossCharge.current >= BOSS_STRIKE_EVERY) {
      bossCharge.current = 0; rockRef.current = Math.max(0, rockRef.current - BOSS_STRIKE_DAMAGE); doShake(12);
      setCallout({ text: "BOSS STRIKE!", color: colors.red, key: Date.now() });
    }
    return !(guarded && run.power === "shield");
  }, [run.power, oneLife, bossMax, doShake]);
  // A swipe that was grabbed but not flicked correctly (wrong way / released / too slow) counts as a miss.
  const failSwipe = useCallback(() => {
    const p = pendingSwipe.current; if (!p) return; pendingSwipe.current = null;
    if (registerMiss()) rockRef.current = Math.max(0, rockRef.current - 6);
    judgeRef.current = { grade: "MISS", lane: p.lane };
    doShake(4);
  }, [doShake, registerMiss]);
  const startClock = useCallback((from: number) => { cancelAnimation(clock); clock.value = from; clock.value = withTiming(duration, { duration: Math.max(10, ((duration - from) / rateRef.current) * 1000), easing: RE.linear }); }, [clock, duration]);
  // Overdrive: banked by hits, fired by the player (bar, Space or Enter). Doubles score while it burns.
  const fireOverdrive = useCallback(() => {
    if (fuelRef.current < 100 || pulseActiveRef.current || !running.current || pausedRef.current || finishing.current) return;
    pulseActiveRef.current = true; lastPulseT.current = Date.now(); setPulse(100); setPulseActive(true); setFeverPop(Date.now());
    feverSV.value = withTiming(1, { duration: 300 }); doShake(10);
    if (settings.haptics) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [feverSV, doShake, settings.haptics]);

  // Practice: change playback speed mid-song without a time jump, keeping the highway + audio in sync.
  const applyRate = useCallback((r: number) => {
    const off = settings.audioOffset / 1000;
    const curT = jsTime();
    rateRef.current = r; setRate(r);
    clockStart.current = Date.now() - pauseAccum.current - ((curT - off) / r) * 1000;
    try { player.setPlaybackRate(r, "high"); } catch {}
    if (countdown <= 0 && !paused) startClock(curT);
  }, [jsTime, player, settings.audioOffset, countdown, paused, startClock]);

  // Practice A/B loop jump: seek audio + highway back to `to`, and let notes from there replay.
  const jumpTo = useCallback((to: number) => {
    const off = settings.audioOffset / 1000;
    try { player.seekTo(to); } catch {}
    clockStart.current = Date.now() - pauseAccum.current - ((to - off) / rateRef.current) * 1000;
    let idx = 0; while (idx < sorted.length && sorted[idx].time < to - 0.001) idx++;
    scanStart.current = idx;
    for (const n of sorted) if (n.time >= to - 0.001) resolved.current.delete(n.id);
    comboRef.current = 0; setCombo(0); setActiveHold(null);
    startClock(to);
  }, [player, settings.audioOffset, sorted, startClock]);

  // The music is the boss: keep the note clock locked to what the player is actually hearing.
  const drift = useRef<number[]>([]); const waited = useRef(0);
  const syncToAudio = useCallback(() => {
    const heard = player.currentTime || 0; const shown = ((Date.now() - clockStart.current - pauseAccum.current) / 1000) * rateRef.current;
    if (heard < 0.02) { if (shown < 1 && waited.current < 20) { waited.current++; clockStart.current = Date.now() - pauseAccum.current; if (Platform.OS !== "web") startClock(0); } return; } // still buffering: hold the notes
    if (!player.playing || heard > duration - 0.3) { drift.current = []; return; }
    drift.current.push(heard - shown); if (drift.current.length < 3) return;
    const mid = [...drift.current].sort((a, b) => a - b)[1]; drift.current = [];
    if (Math.abs(mid) < 0.025) return;
    clockStart.current -= (mid / rateRef.current) * 1000; if (Platform.OS !== "web") startClock(shown + mid);
  }, [player, duration, startClock]);

  const finish = useCallback(async () => {
    if (!chart || !selectedSong || finishing.current) return; finishing.current = true; player.pause(); cancelAnimation(clock);
    if (tutorial) { const first = !settings.tutorialDone; updateSettings({ tutorialDone: true }); if (first) await award(200, "Tutorial complete!"); router.replace("/", () => setTestChart(null)); return; }
    if (testChart) { router.back(); return; } // testing a custom chart returns to the editor, no score saved
    if (practiceRef.current) { router.back(); return; } // practice runs aren't scored
    const total = chart.notes.length; const c = counts.current; const won = bossWon.current; const remaining = chart.notes.filter(n => !resolved.current.has(n.id)).length; if (remaining) c.MISS += remaining;
    const hits = c.PERFECT + c.GREAT + c.GOOD; // any successful hit counts fully — no misses = 100%
    const acc = total ? Math.round((hits / total) * 10000) / 100 : 0;
    const stars = starsFor(acc);
    const result: ScoreResult = { songId: selectedSong.id, title: selectedSong.title, difficulty: selectedDifficulty, score: scoreRef.current, accuracy: acc, maxCombo: maxCombo.current, stars, perfect: c.PERFECT, great: c.GREAT, good: c.GOOD, miss: c.MISS, totalNotes: total, createdAt: Date.now(), coverArt: selectedSong.coverArt, accent: selectedSong.accent };
    await gameComplete("Vocotap", 0); // count the game; reward is star-based below
    const cutShort = failedRef.current && oneLife; // One Life runs that end early pay nothing
    const earned = cutShort ? 0 : await award(starlitesFor(stars), `${stars}★ · ${selectedSong.title}`, true);
    const bossPay = won ? await award(BOSS_STARLITES, "Boss defeated", true) : 0;
    const stage = stageById(run.stageId);
    const tour = stage ? await recordStage(stage, stars, won, failedRef.current) : null;
    if (tour?.reward) await award(tour.reward, `Stage cleared · ${stage!.name}`, true);
    Object.assign(result, { failed: failedRef.current, mods: run.mods, bossId: run.boss ?? undefined, bossDefeated: won, stageId: stage?.id, stageCleared: tour?.cleared, stageReward: tour?.reward });
    const bonus = milestoneBonusRef.current;
    if (bonus > 0) await award(bonus, "Combo milestones", true);
    result.perfectPlus = perfectPlusRef.current;
    const xp = xpForRun(result); const lv = await addXp(xp);
    let lvReward = 0; for (let L = lv.levelBefore + 1; L <= lv.levelAfter; L++) lvReward += levelUpReward(L);
    if (lvReward) await award(lvReward, `Reached level ${lv.levelAfter}`, true);
    Object.assign(result, { xpGained: xp, xpBefore: lv.xpBefore, levelBefore: lv.levelBefore, levelAfter: lv.levelAfter, levelReward: lvReward });
    const cr = await claimCrowns(result);
    if (cr.bonus) await award(cr.bonus, `${cr.crown === "diamond" ? "Diamond" : "Gold"} crown · ${selectedSong.title}`, true);
    result.crownBonus = cr.bonus; result.crownNew = cr.crown;
    result.starlitesEarned = earned + bonus + lvReward + cr.bonus + bossPay + (tour?.reward ?? 0);
    await saveResult(result); router.replace("/results", () => setTestChart(null));
  }, [chart, selectedSong, selectedDifficulty, saveResult, gameComplete, award, player, clock, setTestChart, tutorial, settings.tutorialDone, updateSettings, run, oneLife]);

  // Countdown → start audio + clock. Waits until the audio is actually loaded so playback never
  // starts silent/out of sync; a 2.5s fallback guarantees the game still begins if loading stalls.
  useEffect(() => {
    if (!chart || !selectedSong?.uri || startedRef.current || !(status.isLoaded || forceStart)) return;
    startedRef.current = true;
    let v = 3; setCountdown(v);
    countdownTimer.current = setInterval(() => { v -= 1; setCountdown(v); if (v <= 0) { clearInterval(countdownTimer.current); setGoPop(Date.now()); scanStart.current = 0; clockStart.current = Date.now(); pauseAccum.current = 0; running.current = true; try { player.seekTo(0); if (rateRef.current !== 1) player.setPlaybackRate(rateRef.current, "high"); player.play(); } catch {} startClock(0); } }, 720);
  }, [chart, selectedSong?.uri, status.isLoaded, forceStart, player, startClock]);
  useEffect(() => { const t = setTimeout(() => setForceStart(true), 2500); return () => clearTimeout(t); }, []);
  useEffect(() => () => { if (countdownTimer.current) clearInterval(countdownTimer.current); try { player.pause(); } catch {} cancelAnimation(clock); }, [player, clock]);

  useEffect(() => { ensureHitAudio().then(uri => hitPlayer.replace({ uri })).catch(() => {}); }, [hitPlayer]);
  useEffect(() => { if (!judgment) return; judgeAnim.setValue(0); Animated.sequence([Animated.spring(judgeAnim, { toValue: 1, friction: 5, tension: 150, useNativeDriver: true }), Animated.delay(260), Animated.timing(judgeAnim, { toValue: 0, duration: 160, useNativeDriver: true })]).start(); }, [judgment, judgeAnim]);
  useEffect(() => { if (combo <= 2) return; comboAnim.setValue(1); Animated.spring(comboAnim, { toValue: 0, friction: 4, tension: 160, useNativeDriver: true }).start(); }, [combo, comboAnim]);
  useEffect(() => { if (!feverPop) return; feverAnim.setValue(0); Animated.sequence([Animated.spring(feverAnim, { toValue: 1, friction: 5, tension: 120, useNativeDriver: true }), Animated.delay(700), Animated.timing(feverAnim, { toValue: 0, duration: 260, useNativeDriver: true })]).start(); }, [feverPop, feverAnim]);
  useEffect(() => { if (!goPop) return; goAnim.setValue(0); Animated.sequence([Animated.spring(goAnim, { toValue: 1, friction: 5, tension: 140, useNativeDriver: true }), Animated.delay(250), Animated.timing(goAnim, { toValue: 0, duration: 260, useNativeDriver: true })]).start(); }, [goPop, goAnim]);
  useEffect(() => { if (!tracePop) return; traceAnim.setValue(0); Animated.sequence([Animated.spring(traceAnim, { toValue: 1, friction: 5, tension: 140, useNativeDriver: true }), Animated.delay(560), Animated.timing(traceAnim, { toValue: 0, duration: 240, useNativeDriver: true })]).start(); }, [tracePop, traceAnim]);
  useEffect(() => { if (!milestone) return; milestoneAnim.setValue(0); Animated.sequence([Animated.spring(milestoneAnim, { toValue: 1, friction: 5, tension: 120, useNativeDriver: true }), Animated.delay(900), Animated.timing(milestoneAnim, { toValue: 0, duration: 280, useNativeDriver: true })]).start(); }, [milestone, milestoneAnim]);
  // Capture which achievements were ALREADY unlocked when the run started, so mid-run pops only fire for NEW ones.
  useEffect(() => { const list = computeAchievements({ scores, charts, songs, points: stars.points, streak: stars.streak, games: stars.games }); unlockedAtStart.current = new Set(list.filter(a => a.unlocked).map(a => a.id)); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!achToast) return; achAnim.setValue(0); Animated.sequence([Animated.spring(achAnim, { toValue: 1, friction: 6, tension: 110, useNativeDriver: true }), Animated.delay(2200), Animated.timing(achAnim, { toValue: 0, duration: 300, useNativeDriver: true })]).start(); }, [achToast, achAnim]);

  // Auto performance: sample the frame rate during play; two slow 2s windows in a row → lite visuals (remembered).
  useEffect(() => {
    if (countdown > 0 || paused || lite || !settings.autoPerformance) return;
    let frames = 0, slow = 0, raf = 0, start = Date.now(), alive = true;
    const loop = () => {
      if (!alive) return; frames++;
      const el = Date.now() - start;
      if (el >= 2000) {
        slow = (frames * 1000) / el < 48 ? slow + 1 : 0; frames = 0; start = Date.now();
        if (slow >= 2) { setAutoLite(true); setPerfToast(true); updateSettings({ perfLite: true }); return; }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { alive = false; cancelAnimationFrame(raf); };
  }, [countdown, paused, lite, settings.autoPerformance, updateSettings]);
  useEffect(() => { if (!perfToast) return; const t = setTimeout(() => setPerfToast(false), 2800); return () => clearTimeout(t); }, [perfToast]);

  // Game loop @150ms — pointer-based scan (O(visible)), miss detection, throttled HUD sync.
  useEffect(() => {
    if (!chart || countdown > 0) return;
    const tick = setInterval(() => {
      if (paused || finishing.current) return;
      syncToAudio();
      const t = jsTime();
      if (practiceRef.current && loopBRef.current != null && loopARef.current != null && t >= loopBRef.current) { jumpTo(loopARef.current); return; }
      if (pendingSwipe.current && Date.now() - pendingSwipe.current.t > 550) failSwipe();
      let missLane = -1, hurt = false;
      // Advance the start pointer past notes that have fully passed; flag any unhit ones as misses.
      while (scanStart.current < sorted.length && t - sorted[scanStart.current].time > 0.42) {
        const n = sorted[scanStart.current];
        if (!resolved.current.has(n.id)) { resolved.current.add(n.id); if (registerMiss()) hurt = true; missLane = n.lane; }
        scanStart.current++;
      }
      if (Platform.OS !== "web") { // the browser canvas reads the chart directly and needs no mounted notes
      const ids: string[] = [];
      for (let j = scanStart.current; j < sorted.length; j++) { const n = sorted[j]; if (n.time - t > lookahead) break; if (!resolved.current.has(n.id)) ids.push(n.id); }
      setWindowIds(prev => (prev.length === ids.length && prev.every((id, i) => id === ids[i])) ? prev : ids);
      // Wavy visibility is TIME-based and independent of hit/resolved state, so tapping/tracing a wavy
      // note never makes its ribbon vanish. It stays on screen from spawn until its tail passes the receptor.
      const wids: string[] = [];
      for (const n of wavyNotes) { const d = n.duration || 0.4; if (t >= n.time - lookahead - 0.15 && t <= n.time + d + 0.35) wids.push(n.id); }
      setWavyIds(prev => (prev.length === wids.length && prev.every((id, i) => id === wids[i])) ? prev : wids);
      }
      if (missLane >= 0) { if (hurt) rockRef.current = Math.max(0, rockRef.current - 6); judgeRef.current = { grade: "MISS", lane: missLane }; doShake(4); }
      setCharges(chargesRef.current);
      if (bossMax) setBossView(v => (v.hp === bossHp.current && v.charge === bossCharge.current && v.won === bossWon.current ? v : { hp: bossHp.current, charge: bossCharge.current, won: bossWon.current }));
      // Sync HUD from refs (taps only touch refs, so this is the single place we re-render — keeps rapid tapping instant).
      setCombo(c => (c === comboRef.current ? c : comboRef.current));
      setRock(r => (r === rockRef.current ? r : rockRef.current));
      setScore(s => (s === scoreRef.current ? s : scoreRef.current));
      if (pulseActiveRef.current) {
        const now = Date.now(); fuelRef.current -= 12.5 * Math.min(0.25, (now - lastPulseT.current) / 1000); lastPulseT.current = now; // ~8 seconds
        if (fuelRef.current <= 0) { fuelRef.current = 0; setPulseActive(false); pulseActiveRef.current = false; feverSV.value = withTiming(0, { duration: 400 }); }
      }
      setPulse(p => (Math.abs(p - fuelRef.current) < 0.8 && fuelRef.current < 100 ? p : fuelRef.current));
      if (judgeRef.current) { showJudge(judgeRef.current.grade, judgeRef.current.lane, !!judgeRef.current.plus, judgeRef.current.early ?? null, judgeRef.current.flick); judgeRef.current = null; }
      if (!practiceRef.current && !testChart) {
        for (const d of LIVE_ACH) {
          if (achPopped.current.has(d.id) || unlockedAtStart.current.has(d.id)) continue;
          if (d.test(comboRef.current, scoreRef.current)) { achPopped.current.add(d.id); setAchToast({ title: d.title, icon: d.icon, tier: d.tier, key: Date.now() }); if (settings.haptics) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); break; }
        }
      }
      tickCount.current++;
      if (tickCount.current % 3 === 0) {
        const c = counts.current; const done = c.PERFECT + c.GREAT + c.GOOD + c.MISS;
        setAccuracy(done ? Math.round(((c.PERFECT + c.GREAT + c.GOOD) / done) * 1000) / 10 : 100);
        setProgress(Math.min(1, t / duration));
      }
      if (rockRef.current <= 0 && !settings.noFail) failedRef.current = true;
      if (failedRef.current) { finish(); return; }
      if (t >= duration - 0.05) finish();
    }, 150);
    return () => clearInterval(tick);
  }, [chart, countdown, paused, jsTime, lookahead, duration, finish, showJudge, sorted, wavyNotes, settings.noFail, settings.haptics, jumpTo, testChart, doShake, feverSV, failSwipe, registerMiss, bossMax, syncToAudio]);

  // Hold / wavy sustain. Holds need the start lane held; WAVY notes must be FOLLOWED across
  // lanes (the required lane changes along the path) to keep scoring. Early release grays out
  // but never breaks combo.
  useEffect(() => {
    if (!activeHold) return;
    const note = activeHold; const dur = note.duration || 0.4; const end = note.time + dur; const isWavy = note.type === "wavy";
    let litLane = isWavy ? wavyLaneAt(note, jsTime()) : note.lane;
    laneFlash[litLane].setValue(1);
    if (isWavy) traceX.value = geo.cx + laneFrac(litLane) * geo.hw;
    let followTicks = 0, totalTicks = 0;
    const timer = setInterval(() => {
      const t = jsTime();
      const reqLane = isWavy ? wavyLaneAt(note, t) : note.lane;
      if (reqLane !== litLane) { Animated.timing(laneFlash[litLane], { toValue: 0, duration: 120, useNativeDriver: true }).start(); litLane = reqLane; laneFlash[litLane].setValue(1); }
      const following = pressed.has(reqLane);
      if (isWavy) { totalTicks++; if (following) followTicks++; traceGlow.value = withTiming(following ? 1 : 0.25, { duration: 90 }); traceX.value = withTiming(geo.cx + laneFrac(reqLane) * geo.hw, { duration: 70 }); }
      if (!isWavy && !following && t < end - 0.1) { setActiveHold(null); return; } // hold released early → stop scoring
      if (following) scoreRef.current += Math.round(24 * (pulseActive ? 2 : 1) * scoreMul);
      if (t >= end) {
        setActiveHold(null);
        if (following) scoreRef.current += Math.round(400 * (pulseActive ? 2 : 1) * scoreMul);
        if (isWavy && totalTicks > 0 && followTicks / totalTicks >= 0.7) {
          const perfect = followTicks / totalTicks >= 0.9;
          scoreRef.current += Math.round((perfect ? 1200 : 500) * (pulseActive ? 2 : 1) * scoreMul);
          setTracePop({ key: Date.now(), perfect, x: geo.cx + laneFrac(wavyLaneAt(note, end)) * geo.hw });
          if (perfect) { if (fx) for (let l = 0; l < 4; l++) fireBurst(l); doShake(7); }
          if (settings.haptics) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
      }
    }, 80);
    return () => { clearInterval(timer); Animated.timing(laneFlash[litLane], { toValue: 0, duration: 200, useNativeDriver: true }).start(); traceGlow.value = withTiming(0, { duration: 150 }); };
  }, [activeHold, jsTime, laneFlash, pulseActive, pressed, traceGlow, traceX, geo, settings.haptics, fx, fireBurst, doShake, scoreMul]);

  // Glowing spark that rides the receptor line following the traced wavy lane — brighter while on-track.
  const traceSparkStyle = useAnimatedStyle(() => ({ opacity: traceGlow.value, transform: [{ translateX: traceX.value }, { translateY: geo.bottomY }, { scale: 0.7 + traceGlow.value * 0.6 }] }));

  // Taps only mutate refs + fire native-thread animations — no React state, so rapid/back-to-back tapping stays instant.
  // Scores a resolved hit. Swipe notes land here only after a correct flick (or instantly on keyboard).
  const applyHit = useCallback((target: Note, grade: Judgment, plus: boolean, early: boolean | null, lane: number, flick?: SwipeDir) => {
    if (plus) perfectPlusRef.current += 1;
    resolved.current.add(target.id); counts.current[grade] += 1;
    comboRef.current += 1; maxCombo.current = Math.max(maxCombo.current, comboRef.current);
    if (milestoneIdx.current < MILESTONES.length && comboRef.current >= MILESTONES[milestoneIdx.current]) {
      const mi = milestoneIdx.current; milestoneIdx.current += 1;
      const scored = !practiceRef.current && !testChart;
      if (scored) milestoneBonusRef.current += MBONUS[mi];
      setMilestone({ combo: MILESTONES[mi], bonus: scored ? MBONUS[mi] : 0, key: Date.now() }); doShake(8);
      if (settings.haptics) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    const od = pulseActiveRef.current;
    fuelRef.current = Math.min(100, fuelRef.current + (od ? 0.8 : 4 * chargeMul));
    const multiplier = Math.min(4, 1 + Math.floor(comboRef.current / 10)) * (od ? 2 : 1) * scoreMul;
    if (bossMax && !bossWon.current) {
      bossHp.current -= (grade === "PERFECT" ? 1.2 : grade === "GREAT" ? 1 : 0.6) * (od ? 2 : 1);
      bossHit.setValue(1); Animated.timing(bossHit, { toValue: 0, duration: 160, useNativeDriver: true }).start();
      if (bossHp.current <= 0) { bossHp.current = 0; bossWon.current = true; bossCharge.current = 0; scoreRef.current += Math.round(BOSS_SCORE * scoreMul); setCallout({ text: "BOSS DEFEATED!", color: colors.gold, key: Date.now() }); doShake(14); }
    }
    scoreRef.current += Math.round(1000 * weights[grade] * multiplier * (plus ? 1.15 : 1)) + (flick ? Math.round(300 * multiplier) : 0);
    rockRef.current = Math.min(100, rockRef.current + (grade === "PERFECT" ? 3 : 1));
    judgeRef.current = { grade, lane, plus, early, flick }; flashLane(lane); onFieldHit.current?.(lane, grade === "PERFECT"); if (fx && Platform.OS !== "web") fireBurst(lane);
    if (target.type === "hold" || target.type === "wavy") setActiveHold(target);
    // Fire SFX/haptics off the touch handler so the hit registers instantly.
    if (settings.hitSfx) setTimeout(() => { try { hitPlayer.seekTo(0); hitPlayer.play(); } catch {} }, 0);
    if (settings.haptics) Haptics.impactAsync(grade === "PERFECT" || flick ? Haptics.ImpactFeedbackStyle.Heavy : Haptics.ImpactFeedbackStyle.Light);
  }, [flashLane, settings.haptics, settings.hitSfx, hitPlayer, testChart, fx, fireBurst, doShake, scoreMul, chargeMul, bossMax, bossHit]);


  const hitLane = useCallback((lane: number, touch?: { id: string; x: number; y: number }) => {
    if (!chart || countdown > 0 || paused) return;
    const t = jsTime();
    let target: Note | undefined; let best = Infinity;
    for (let j = scanStart.current; j < sorted.length; j++) { const n = sorted[j]; if (n.time - t > 0.5) break; if (n.lane !== lane || resolved.current.has(n.id)) continue; const d = Math.abs(n.time - t); if (d < best) { best = d; target = n; } }
    if (!target || best > 0.42) { flashLane(lane); return; }
    const grade: Judgment = best <= 0.11 ? "PERFECT" : best <= 0.24 ? "GREAT" : "GOOD";
    const plus = best <= 0.045; const early = grade === "PERFECT" ? null : target.time > t;
    if (target.type === "swipe" && target.dir) {
      // Touch: grab the arrow now, score it once the finger flicks the right way. Keyboard: flick is implied.
      if (touch) { if (pendingSwipe.current) failSwipe(); resolved.current.add(target.id); pendingSwipe.current = { note: target, grade, plus, early, lane, id: touch.id, x: touch.x, y: touch.y, t: Date.now() }; flashLane(lane); return; }
      applyHit(target, grade, plus, early, lane, target.dir); return;
    }
    applyHit(target, grade, plus, early, lane);
  }, [chart, countdown, paused, jsTime, sorted, flashLane, applyHit, failSwipe]);

  const onPadsTouchStart = (e: any) => { for (const tt of e.nativeEvent.changedTouches) { const lane = laneAtX(tt.locationX ?? tt.pageX); touchLane.current[String(tt.identifier)] = lane; pressed.add(lane); hitLane(lane, { id: String(tt.identifier), x: tt.pageX, y: tt.pageY }); } };
  // Dragging a finger across lanes retargets the held lane in real time — this is how WAVY notes get TRACED (not just held).
  const onPadsTouchMove = (e: any) => { for (const tt of e.nativeEvent.changedTouches) { const key = String(tt.identifier);
    const ps = pendingSwipe.current;
    if (ps && ps.id === key) { const dx = tt.pageX - ps.x, dy = tt.pageY - ps.y; if (dx * dx + dy * dy >= 22 * 22) { const dir: SwipeDir | null = -dy > Math.abs(dx) ? "up" : Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? "left" : "right") : null; pendingSwipe.current = null; if (dir === ps.note.dir) applyHit(ps.note, ps.grade, ps.plus, ps.early, ps.lane, dir); else { pendingSwipe.current = ps; failSwipe(); } continue; } } const prev = touchLane.current[key]; if (prev === undefined) continue; const lane = laneAtX(tt.locationX ?? tt.pageX); if (lane !== prev) { pressed.delete(prev); pressed.add(lane); touchLane.current[key] = lane; flashLane(lane); } } };
  const onPadsTouchEnd = (e: any) => { for (const tt of e.nativeEvent.changedTouches) { const key = String(tt.identifier); if (pendingSwipe.current?.id === key) failSwipe(); const lane = touchLane.current[key]; if (lane !== undefined) { pressed.delete(lane); delete touchLane.current[key]; } } };

  const togglePauseRef = useRef(() => {});
  // Desktop keyboard controls: D/F/J/K (or arrow keys) drive the 4 lanes.
  useEffect(() => {
    if (Platform.OS !== "web" || typeof window === "undefined") return;
    const kb = (settings.keyBindings && settings.keyBindings.length === 4 ? settings.keyBindings : ["a", "s", "d", "f"]).map(k => (k || "").toLowerCase());
    const map: Record<string, number> = { arrowleft: 0, arrowup: 1, arrowdown: 2, arrowright: 3 };
    kb.forEach((k, i) => { if (k) map[k] = i; });
    const laneFor = (key: string) => (key ? map[key.toLowerCase()] : undefined);
    const down = (ev: any) => { if (!ev.repeat && ev.key === "Escape") { ev.preventDefault(); togglePauseRef.current(); return; } if (ev.key === " " && !pausedRef.current) { ev.preventDefault(); fireOverdrive(); return; } const lane = laneFor(ev.key); if (lane === undefined || ev.repeat) return; ev.preventDefault(); pressed.add(lane); hitLane(lane); };
    const up = (ev: any) => { const lane = laneFor(ev.key); if (lane === undefined) return; pressed.delete(lane); };
    window.addEventListener("keydown", down); window.addEventListener("keyup", up);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); };
  }, [hitLane, pressed, settings.keyBindings, fireOverdrive]);
  const togglePause = () => { if (!running.current || finishing.current) return; if (paused) { pauseAccum.current += Date.now() - pauseAt.current; player.play(); startClock(jsTime() - settings.audioOffset / 1000); } else { pauseAt.current = Date.now(); player.pause(); cancelAnimation(clock); } pausedRef.current = !paused; setPaused(!paused); };
  useEffect(() => { togglePauseRef.current = togglePause; });
  // Leaving the app or tab mid-song pauses it, so the music and notes never drift apart.
  useEffect(() => { const sub = DeviceState.addEventListener("change", st => { if (st !== "active" && !pausedRef.current) togglePauseRef.current(); }); return () => sub.remove(); }, []);
  const restart = () => { waited.current = 0; drift.current = []; player.seekTo(0); cancelAnimation(clock); clock.value = 0; scanStart.current = 0; fuelRef.current = 0; pulseActiveRef.current = false; pausedRef.current = false; failedRef.current = false; chargesRef.current = startCharges; bossHp.current = bossMax; bossCharge.current = 0; bossWon.current = false; maxCombo.current = 0; achPopped.current.clear(); setCharges(startCharges); setBossView({ hp: bossMax, charge: 0, won: false }); lastPulseT.current = 0; rockRef.current = 70; resolved.current.clear(); counts.current = { PERFECT: 0, GREAT: 0, GOOD: 0, MISS: 0 }; scoreRef.current = 0; comboRef.current = 0; perfectPlusRef.current = 0; pendingSwipe.current = null; feverSV.value = 0; milestoneIdx.current = 0; milestoneBonusRef.current = 0; setScore(0); setCombo(0); setRock(70); setAccuracy(100); setProgress(0); setPulse(0); setPulseActive(false); setPaused(false); setActiveHold(null); clockStart.current = Date.now(); pauseAccum.current = 0; try { if (rateRef.current !== 1) player.setPlaybackRate(rateRef.current, "high"); } catch {} player.play(); startClock(0); };

  const visibleNotes = useMemo(() => { if (!chart) return []; const set = new Set(windowIds); return chart.notes.filter(n => set.has(n.id)); }, [chart, windowIds]);
  const visibleWavy = useMemo(() => { const set = new Set(wavyIds); return wavyNotes.filter(n => set.has(n.id)); }, [wavyNotes, wavyIds]);
  if (!chart || !selectedSong?.uri) return <View style={styles.missing}><Text selectable={false} style={styles.missingTitle}>Chart not ready</Text><Text selectable={false} style={styles.missingCopy}>Build a chart for this track, then jump back in.</Text><NeonButton testID="game-back-to-library-button" label="Build a chart" icon="analytics" onPress={() => router.replace("/library")} /></View>;

  const pulseReady = pulse >= 100 && !pulseActive;
  const liveStars = starsFor(accuracy);
  const beat = Math.max(0.25, Math.min(1.2, 60 / (chart.bpm || 120)));
  const mult = Math.min(4, 1 + Math.floor(combo / 10)) * (pulseActive ? 2 : 1);
  const hpColor = rock < 30 ? "#FF0044" : rock < 60 ? "#FFC24B" : "#B8F36B";
  const cc = comboColor(combo);
  const jColor = judgment ? judgeColor(judgment.grade, judgment.plus) : "#fff";
  const songAccent = selectedSong.accent || skin.glow;
  const diffColor = difficultyColors[selectedDifficulty] || colors.cyan;
  const coverSrc = selectedSong.coverArt && !settings.grayscaleCovers ? (typeof selectedSong.coverArt === "number" ? selectedSong.coverArt : { uri: selectedSong.coverArt }) : null;

  return <View style={styles.root} testID="gameplay-screen">
    <Backdrop coverArt={selectedSong.coverArt} grayscale={settings.grayscaleCovers} theme={prog.theme} w={width} h={height} horizon={prog.theme === "classic" ? geo.topY : geo.topY + geo.span * 0.32} lite={lite} />
    {run.boss && countdown <= 0 && <BossView id={run.boss} hp={bossView.hp} max={bossMax} charge={bossView.charge} defeated={bossView.won} hit={bossHit} top={insets.top + 88} size={desktop ? 112 : 84} lite={lite} />}
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { transform: [{ translateX: shake }, { translateY: shake.interpolate({ inputRange: [-10, 10], outputRange: [4, -4] }) }] }]}>
    <StageField geo={geo} w={width} h={height} notes={sorted} resolved={resolved} scan={scanStart} getTime={fieldTime} clock={clock} lookahead={lookahead} beat={beat}
      visibleNotes={visibleNotes} visibleWavy={visibleWavy} activeHold={activeHold} combo={comboRef} fever={pulseActive} feverSV={feverSV} rainbow={rainbow} charged={pulseActive}
      lite={lite} fx={fx} hidden={run.mods.includes("hidden")} tint={skin.glow} flash={laneFlash} burst={laneBurst} onHit={onFieldHit} />
    {activeHold?.type === "wavy" && <Reanimated.View pointerEvents="none" style={[{ position: "absolute", left: -geo.laneW * 0.35, top: -geo.laneW * 0.35, width: geo.laneW * 0.7, height: geo.laneW * 0.7, borderRadius: geo.laneW * 0.35, backgroundColor: "rgba(255,255,255,0.9)", shadowColor: laneColors[wavyLaneAt(activeHold, 0)], shadowOpacity: 1, shadowRadius: 22, elevation: 12 }, traceSparkStyle]}>
      <View style={{ position: "absolute", top: geo.laneW * 0.16, left: geo.laneW * 0.16, right: geo.laneW * 0.16, bottom: geo.laneW * 0.16, borderRadius: geo.laneW * 0.2, backgroundColor: laneColors[activeHold.lane] }} />
    </Reanimated.View>}
    </Animated.View>

    {/* Combo */}
    <Presence visible={combo > 2} kind="pop" pointerEvents="none" style={[styles.comboWrap, { left: Math.max(12, geo.cx - geo.hw * 0.72), top: geo.topY + 14 }]}><Animated.View style={[{ alignItems: "flex-start", transform: [{ scale: comboAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.28] }) }] }]}>
      <Text selectable={false} style={[styles.combo, { color: cc, textShadowColor: cc }]}>{combo}</Text>
      <Text selectable={false} style={styles.comboLabel}>COMBO</Text>
      {mult > 1 && <View style={[styles.multChip, { borderColor: cc }]}><Text selectable={false} style={[styles.multText, { color: cc }]}>×{mult}</Text></View>}
    </Animated.View></Presence>

    {/* Judgment (per-lane, mid highway) */}
    {judgment && <Animated.View key={`j${judgment.key}`} pointerEvents="none" style={[styles.judgeWrap, { left: judgment.x - 100, top: judgment.y, opacity: judgeAnim, transform: [{ scale: judgeAnim.interpolate({ inputRange: [0, 1], outputRange: [1.7, 1] }) }] }]}>
      <Text selectable={false} testID="judgment-text" style={[styles.judgment, { color: jColor, textShadowColor: jColor }]}>{judgment.grade === "PERFECT" && judgment.plus ? "PERFECT+" : judgment.grade}</Text>
      {judgment.flick && <Text selectable={false} testID="judgment-flick" style={[styles.judgeTiming, { color: "#FFC24B", fontSize: 13 }]}>FLICK {ARROW_CH[judgment.flick]}</Text>}
      {!judgment.flick && judgment.early != null && judgment.grade !== "MISS" && <Text selectable={false} style={[styles.judgeTiming, { color: judgment.early ? "#45E6E0" : "#FF8A00" }]}>{judgment.early ? "FAST" : "SLOW"}</Text>}
    </Animated.View>}
    {feverPop > 0 && <Animated.View key={`f${feverPop}`} pointerEvents="none" style={[styles.feverPop, { top: geo.topY + geo.span * 0.24, opacity: feverAnim, transform: [{ scale: feverAnim.interpolate({ inputRange: [0, 1], outputRange: [2.2, 1] }) }] }]}>
      <Text selectable={false} style={styles.feverText}>OVERDRIVE!</Text><Text selectable={false} style={styles.feverSub}>DOUBLE SCORE</Text>
    </Animated.View>}
    {callout && <Reanimated.View key={`c${callout.key}`} testID="boss-callout" pointerEvents="none" style={[styles.feverPop, { top: geo.topY + geo.span * 0.42, animationName: { "0%": { opacity: 0, transform: [{ scale: 1.8 }] }, "15%": { opacity: 1, transform: [{ scale: 1 }] }, "75%": { opacity: 1, transform: [{ scale: 1 }] }, "100%": { opacity: 0, transform: [{ scale: 1 }] } }, animationDuration: "1.3s", animationFillMode: "forwards" } as any]}><Text selectable={false} style={[styles.feverText, { color: callout.color, fontSize: 32 }]}>{callout.text}</Text></Reanimated.View>}
    {goPop > 0 && <Animated.View key={`g${goPop}`} pointerEvents="none" style={[styles.feverPop, { top: geo.topY + geo.span * 0.3, opacity: goAnim, transform: [{ scale: goAnim.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1.1] }) }] }]}><Text selectable={false} style={styles.goText}>GO!</Text></Animated.View>}
    {tracePop?.perfect && fx && <View key={`ts${tracePop.key}`} pointerEvents="none" style={StyleSheet.absoluteFill}>{Array.from({ length: 14 }).map((_, i) => { const ang = (i / 14) * Math.PI * 2; const d = 70 + (i % 3) * 22; return <Animated.View key={i} style={{ position: "absolute", left: tracePop.x - 5, top: geo.bottomY - 40, width: 10, height: 10, borderRadius: 5, backgroundColor: i % 2 ? "#FFC24B" : "#FFFFFF", opacity: traceAnim.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 1, 0] }), transform: [{ translateX: traceAnim.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(ang) * d] }) }, { translateY: traceAnim.interpolate({ inputRange: [0, 1], outputRange: [0, Math.sin(ang) * d] }) }] }} />; })}</View>}
    {tracePop && <Animated.View key={`t${tracePop.key}`} testID={tracePop.perfect ? "perfect-trace-pop" : "trace-pop"} pointerEvents="none" style={[styles.tracePop, { top: geo.bottomY - 150, left: geo.cx - 150, opacity: traceAnim, transform: [{ translateY: traceAnim.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }, { scale: traceAnim.interpolate({ inputRange: [0, 1], outputRange: [tracePop.perfect ? 1.6 : 0.8, 1] }) }] }]}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}><Ionicons name="sparkles" size={17} color={tracePop.perfect ? "#FFC24B" : laneColors[1]} /><Text selectable={false} style={[styles.tracePopText, tracePop.perfect && styles.perfectTraceText]}>{tracePop.perfect ? "PERFECT TRACE!" : "Nice trace!"}</Text></View>
      <Text selectable={false} style={styles.traceBonus}>+{tracePop.perfect ? 1200 : 500}</Text>
    </Animated.View>}
    {milestone && <Animated.View key={`m${milestone.key}`} pointerEvents="none" style={[styles.milestone, { top: geo.topY + geo.span * 0.3, left: geo.cx - 150, opacity: milestoneAnim, transform: [{ scale: milestoneAnim.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }]}>
      <Text selectable={false} style={styles.milestoneCombo}>{milestone.combo} COMBO!</Text>
      {milestone.bonus > 0 && <View style={styles.milestoneBonus}><Ionicons name="sparkles" size={13} color={colors.gold} /><Text selectable={false} style={styles.milestoneBonusText}>+{milestone.bonus} Starlites</Text></View>}
    </Animated.View>}
    {achToast && <Animated.View key={`a${achToast.key}`} pointerEvents="none" style={[styles.achToast, { top: insets.top + 70, borderColor: TIER_COLOR[achToast.tier], opacity: achAnim, transform: [{ translateY: achAnim.interpolate({ inputRange: [0, 1], outputRange: [-40, 0] }) }, { scale: achAnim.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }] }]}>
      <View style={[styles.achToastIcon, { backgroundColor: TIER_COLOR[achToast.tier] }]}><Ionicons name={achToast.icon} size={20} color={colors.bg} /></View>
      <View style={{ flex: 1 }}><Text selectable={false} style={styles.achToastLabel}>ACHIEVEMENT UNLOCKED</Text><Text selectable={false} style={styles.achToastTitle} numberOfLines={1}>{achToast.title}</Text></View>
      <Ionicons name="trophy" size={18} color={TIER_COLOR[achToast.tier]} />
    </Animated.View>}

    {/* Top HUD — glass panel with album thumbnail */}
    <Presence visible={countdown <= 0} kind="drop" style={[styles.hud, { top: insets.top + 6 }]} pointerEvents="box-none">
      <View testID="gameplay-hud" style={styles.hudGlass}>
        <View style={styles.progTrack}><LinearGradient colors={[skin.glow, colors.pink]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.progFill, { width: `${progress * 100}%` }]} /></View>
        <View style={styles.hudRow}>
          <View testID="gameplay-cover-thumb" style={[styles.thumb, { borderColor: alpha(songAccent, 0.55) }]}>
            {coverSrc ? <Image source={coverSrc} style={styles.thumbImg} resizeMode="cover" /> : <LinearGradient colors={[songAccent, colors.purple]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.thumbImg, styles.thumbFallback]}><Ionicons name="musical-notes" size={18} color={colors.text} /></LinearGradient>}
          </View>
          <View style={styles.hudInfo}>
            <Text selectable={false} style={styles.hudTitle} numberOfLines={1}>{selectedSong.title}</Text>
            <View style={styles.hudMeta}>
              <Text selectable={false} style={[styles.hudDiff, { color: diffColor }]}>{selectedDifficulty.toUpperCase()}</Text>
              <View style={styles.liveStars}>{[0, 1, 2, 3, 4].map(n => { const full = liveStars >= n + 1; const half = !full && liveStars >= n + 0.5; return <Ionicons key={n} name={full ? "star" : half ? "star-half" : "star-outline"} size={10} color={full || half ? colors.gold : "rgba(255,255,255,0.25)"} />; })}</View>
              <Text selectable={false} style={styles.accText}>{accuracy.toFixed(1)}%</Text>
            </View>
          </View>
          <View style={styles.hudScore}>
            <Text selectable={false} style={styles.scoreLabel}>SCORE</Text>
            <Text selectable={false} testID="hud-score" style={styles.score}>{score.toLocaleString()}</Text>
          </View>
          <Pressable testID="pause-game-button" accessibilityRole="button" accessibilityLabel="Pause" onPress={togglePause} hitSlop={6} style={styles.pause}><Ionicons name="pause" size={16} color={colors.text} /></Pressable>
        </View>
        <View style={styles.hpTrack}><View testID="hud-health" style={[styles.hpFill, { width: `${rock}%`, backgroundColor: hpColor }]} /></View>
      </View>
    </Presence>

    {tutorial && countdown <= 0 && (() => { const tt = progress * duration; const st = tutSteps.find(x => tt >= x.from && tt < x.to) || tutSteps[0]; return <View testID="tutorial-banner" pointerEvents="none" style={[styles.tutBanner, { top: insets.top + 104 }, panelInset]}>
      <Text selectable={false} style={styles.tutStep}>TUTORIAL · {st.title}</Text>
      <Text selectable={false} style={styles.tutCopy}>{pulseReady ? (touch ? "Overdrive is full! Tap the glowing bar below to fire it" : "Overdrive is full! Press Space to fire it") : st.copy}</Text>
    </View>; })()}

    {/* Practice controls — speed + A/B loop (practice mode only) */}
    {practice && countdown <= 0 && <View testID="practice-bar" style={[styles.practice, { top: insets.top + 104 }, panelInset]} pointerEvents="box-none">
      <View style={styles.practiceRow}>
        <View style={styles.practiceTag}><Ionicons name="school" size={12} color={colors.cyan} /><Text selectable={false} style={styles.practiceTagText}>PRACTICE</Text></View>
        {SPEEDS.map(s => <Pressable key={s} testID={`practice-speed-${s}`} onPress={() => applyRate(s)} style={[styles.spdChip, rate === s && styles.spdChipOn]}><Text selectable={false} style={[styles.spdChipText, rate === s && styles.spdChipTextOn]}>{s}×</Text></Pressable>)}
      </View>
      <View style={styles.practiceRow}>
        <Pressable testID="practice-set-a" onPress={() => setLoopA(Math.max(0, jsTime()))} style={styles.loopBtn}><Text selectable={false} style={styles.loopBtnText}>A {loopA != null ? `· ${Math.floor(loopA / 60)}:${String(Math.floor(loopA % 60)).padStart(2, "0")}` : ""}</Text></Pressable>
        <Pressable testID="practice-set-b" onPress={() => { const b = jsTime(); if (loopA != null && b > loopA + 0.5) setLoopB(b); }} style={styles.loopBtn}><Text selectable={false} style={styles.loopBtnText}>B {loopB != null ? `· ${Math.floor(loopB / 60)}:${String(Math.floor(loopB % 60)).padStart(2, "0")}` : ""}</Text></Pressable>
        <Pressable testID="practice-clear-loop" onPress={() => { setLoopA(null); setLoopB(null); }} style={[styles.loopBtn, styles.loopClear]}><Ionicons name="close" size={13} color={colors.pink} /><Text selectable={false} style={[styles.loopBtnText, { color: colors.pink }]}>Loop</Text></Pressable>
      </View>
    </View>}

    {/* Overdrive: a raw touch handler so it fires even while another finger is holding a note */}
    <Presence visible={countdown <= 0} kind="up" testID="overdrive-bar" onTouchStart={fireOverdrive} style={[styles.voco, { bottom: PAD_BOTTOM - 60 }, panelInset, pulseReady && styles.vocoReady, pulseActive && styles.vocoOn]}>
      <Pressable flat testID="overdrive-button" accessibilityRole="button" accessibilityLabel="Fire Overdrive" disabled={!pulseReady} onPress={fireOverdrive} style={styles.vocoPress}>
        <Animated.View style={[styles.vocoFill, { width: pulseAnim.interpolate({ inputRange: [0, 100], outputRange: ["0%", "100%"] }) }]}><LinearGradient colors={pulseActive || pulseReady ? [colors.gold, colors.pink] : ["#1C5560", "#2F9C9F"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} /></Animated.View>
        <Ionicons name="flash" size={20} color={pulseReady || pulseActive ? colors.bg : colors.cyan} />
        <Text selectable={false} style={[styles.vocoLabel, (pulseReady || pulseActive) && { color: colors.bg }]}>{pulseActive ? "OVERDRIVE ×2" : pulseReady ? (touch ? "TAP FOR OVERDRIVE" : "SPACE FOR OVERDRIVE") : "OVERDRIVE"}</Text>
        {pulseReady && <Shine />}
      </Pressable>
    </Presence>
    {(run.power || run.mods.length > 0) && countdown <= 0 && <View testID="run-loadout" pointerEvents="none" style={[styles.runChips, { top: geo.topY + 14, right: Math.max(12, width - geo.cx - geo.hw * 0.72) }]}>
      {POWERS.filter(x => x.id === run.power).map(x => <View key={x.id} style={[styles.runChip, { borderColor: x.color }, startCharges > 0 && charges === 0 && { opacity: 0.35 }]}><Ionicons name={x.icon} size={15} color={x.color} />{startCharges > 0 && <Text testID="power-charges" selectable={false} style={[styles.multText, { color: x.color }]}>{charges}</Text>}</View>)}
      {MODS.filter(m => run.mods.includes(m.id)).map(m => <View key={m.id} style={styles.runChip}><Ionicons name={m.icon} size={15} color={colors.text} /></View>)}
    </View>}

    {desktop && Platform.OS === "web" && <View pointerEvents="none" style={StyleSheet.absoluteFill}>{(settings.keyBindings?.length === 4 ? settings.keyBindings : ["a", "s", "d", "f"]).map((k, l) => <View key={l} testID={`lane-key-hint-${l + 1}`} style={[styles.keyHint, { left: geo.cx - geo.hw / 2 + l * geo.laneW + geo.laneW / 2 - 15, top: geo.bottomY + 20, borderColor: alpha(laneColors[l], 0.6) }]}><Text selectable={false} style={[styles.keyHintText, { color: laneColors[l] }]}>{(k || "").toUpperCase()}</Text></View>)}</View>}
    <Presence visible={perfToast} kind="drop" testID="perf-mode-toast" pointerEvents="none" style={[styles.perfToast, { top: insets.top + 100 }]}><Ionicons name="speedometer" size={14} color={colors.lime} /><Text selectable={false} style={styles.perfToastText}>Performance mode on · smoother play</Text></Presence>
    {/* Tap pads — single multi-touch surface (supports simultaneous lanes + rapid taps) */}
    <View style={[styles.pads, { height: PAD_H + TOUCH_EXTRA, bottom: PAD_BOTTOM }]} onStartShouldSetResponder={() => true} onMoveShouldSetResponder={() => true} onTouchStart={onPadsTouchStart} onTouchMove={onPadsTouchMove} onTouchEnd={onPadsTouchEnd} onTouchCancel={onPadsTouchEnd}>
      {settings.showLanePads && laneColors.map((c, l) => <Animated.View key={l} testID={`lane-${l + 1}-hit-pad`} pointerEvents="none" style={{ position: "absolute", left: geo.cx - geo.hw / 2 + l * geo.laneW + 3, width: geo.laneW - 6, top: TOUCH_EXTRA + 4, bottom: 4, borderRadius: 16, backgroundColor: c, opacity: laneFlash[l].interpolate({ inputRange: [0, 1], outputRange: [0, 0.28] }) }} />)}
    </View>

    <Presence visible={countdown > 0} kind="zoom" pointerEvents="none" style={StyleSheet.absoluteFill}><SongIntroCard song={selectedSong} difficulty={selectedDifficulty} bpm={chart.bpm} notes={chart.notes.length} duration={duration} countdown={countdown} nickname={nickname} avatar={avatar} tags={[...(run.boss ? ["BOSS BATTLE"] : []), ...MODS.filter(m => run.mods.includes(m.id)).map(m => m.name.toUpperCase()), ...POWERS.filter(x => x.id === run.power).map(x => x.name.toUpperCase())]} mode={tutorial ? "tutorial" : practice ? "practice" : testChart ? "test" : undefined} /></Presence>

    <PopModal visible={paused}><View style={styles.modal}><View style={styles.pauseCard}><View style={styles.pauseIcon}><Ionicons name="pause" size={28} color={colors.cyan} /></View><Text selectable={false} style={styles.pauseTitle}>Paused</Text><Text selectable={false} style={styles.pauseCopy}>The stage is holding your place.</Text><NeonButton testID="resume-game-button" label="Resume" icon="play" onPress={togglePause} /><NeonButton testID="restart-game-button" label="Restart" icon="refresh" variant="secondary" onPress={restart} /><NeonButton testID="exit-game-button" label={tutorial ? "Skip tutorial" : testChart ? "Back to editor" : practice ? "Exit practice" : "Exit song"} icon="close" variant="danger" onPress={() => { player.pause(); cancelAnimation(clock); if (tutorial) { updateSettings({ tutorialDone: true }); router.replace("/", () => setTestChart(null)); } else if (testChart) { router.back(() => setTestChart(null)); } else if (practice) { router.back(); } else { router.replace(run.stageId ? "/tour" : "/library"); } }} /></View></View></PopModal>
  </View>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#060912", overflow: "hidden" },
  hud: { position: "absolute", left: 12, right: 12, alignItems: "center" },
  hudGlass: { borderTopColor: "rgba(190,218,255,0.34)", borderBottomWidth: 4, borderBottomColor: "rgba(112,150,205,0.34)", width: "100%", maxWidth: 780, borderRadius: 16, overflow: "hidden", backgroundColor: "rgba(10,15,27,0.74)", borderWidth: 1, borderColor: "rgba(255,255,255,0.08)" },
  progTrack: { height: 3, backgroundColor: "rgba(255,255,255,0.06)" }, progFill: { height: 3 },
  hudRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 10, paddingVertical: 9 },
  thumb: { width: 42, height: 42, borderRadius: 10, overflow: "hidden", borderWidth: 1, backgroundColor: colors.bg1 }, thumbImg: { width: "100%", height: "100%" }, thumbFallback: { alignItems: "center", justifyContent: "center" },
  hudInfo: { flex: 1, minWidth: 0 }, hudTitle: { color: colors.text, fontSize: 14, fontFamily: fonts.heavy },
  hudMeta: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 3 }, hudDiff: { fontSize: 9, letterSpacing: 1.6, fontFamily: fonts.arcadeBlack },
  liveStars: { flexDirection: "row", alignItems: "center", gap: 1 }, accText: { color: colors.muted, fontSize: 11, fontFamily: fonts.bold },
  hudScore: { alignItems: "flex-end" }, scoreLabel: { color: colors.muted, fontSize: 8, letterSpacing: 2.4, fontFamily: fonts.arcade },
  score: { color: colors.text, fontSize: 20, lineHeight: 25, fontFamily: fonts.arcadeBlack, fontVariant: ["tabular-nums"] },
  pause: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(255,255,255,0.06)", borderWidth: 1, borderColor: "rgba(255,255,255,0.12)" },
  hpTrack: { height: 3, backgroundColor: "rgba(255,255,255,0.06)" }, hpFill: { height: 3 },
  combo: { fontSize: 48, lineHeight: 56, fontFamily: fonts.arcadeBlack, textShadowRadius: 12, textShadowOffset: { width: 0, height: 0 } },
  perfToast: { position: "absolute", alignSelf: "center", flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 14, height: 32, borderRadius: 16, backgroundColor: "rgba(10,15,27,0.92)", borderWidth: 1, borderColor: "rgba(184,243,107,0.5)", zIndex: 40 }, perfToastText: { color: colors.text, fontSize: 12, fontFamily: fonts.heavy },
  keyHint: { position: "absolute", width: 30, height: 26, borderRadius: 7, borderWidth: 1, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(10,15,27,0.7)" }, keyHintText: { fontSize: 12, fontFamily: fonts.arcadeBlack },
  comboLabel: { color: "rgba(255,255,255,0.6)", fontSize: 10, letterSpacing: 5, fontFamily: fonts.arcade, marginTop: -2 },
  multChip: { marginTop: 6, paddingHorizontal: 9, height: 20, borderRadius: 10, borderWidth: 1, justifyContent: "center", backgroundColor: "rgba(6,9,18,0.6)" }, multText: { fontSize: 11, fontFamily: fonts.arcadeBlack, letterSpacing: 1 },
  judgment: { textAlign: "center", fontSize: 22, fontFamily: fonts.arcadeBlack, letterSpacing: 2, textShadowRadius: 10, textShadowOffset: { width: 0, height: 0 } },
  voco: { position: "absolute", left: 18, right: 18, height: 52, borderRadius: 26, overflow: "hidden", backgroundColor: "rgba(10,15,27,0.86)", borderWidth: 2, borderColor: "rgba(69,230,224,0.35)" },
  vocoPress: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 }, vocoOn: { borderColor: colors.pink },
  runChips: { position: "absolute", alignItems: "flex-end", gap: 6 }, runChip: { minWidth: 34, height: 30, paddingHorizontal: 8, borderRadius: 15, flexDirection: "row", gap: 5, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(6,9,18,0.75)", borderWidth: 1.5, borderColor: "rgba(255,255,255,0.35)" },
  vocoReady: { borderColor: "#FFFFFF" },
  vocoLabel: { color: colors.text, fontSize: 15, letterSpacing: 1.5, fontFamily: fonts.arcade }, vocoFill: { position: "absolute", left: 0, top: 0, bottom: 0 },
  comboWrap: { position: "absolute", alignItems: "flex-start" },
  judgeWrap: { position: "absolute", width: 200, alignItems: "center" },
  judgeTiming: { fontSize: 10, fontFamily: fonts.arcade, letterSpacing: 3, marginTop: 1 },
  feverPop: { position: "absolute", left: 0, right: 0, alignItems: "center" },
  feverText: { color: "#FFC24B", fontSize: 40, fontFamily: fonts.arcadeBlack, letterSpacing: 2, ...textGlow("#FF8A00", 26) }, feverSub: { color: "#FFFFFF", fontSize: 12, fontFamily: fonts.arcade, letterSpacing: 4, marginTop: 2, ...textGlow("#FF5A5F", 12) },
  goText: { color: "#B8F36B", fontSize: 96, fontFamily: fonts.arcadeBlack, ...textGlow("#B8F36B", 30) },
  tracePop: { position: "absolute", width: 300, alignItems: "center", justifyContent: "center", gap: 2 },
  perfectTraceText: { color: "#FFC24B", fontSize: 24, textShadowColor: "#FF8A00", textShadowRadius: 20 }, traceBonus: { color: "#FFFFFF", fontSize: 13, fontFamily: fonts.arcade, letterSpacing: 2 }, tracePopText: { color: "#EAF6FF", fontSize: 22, fontFamily: fonts.arcadeBlack, textShadowColor: "rgba(47,224,214,0.9)", textShadowRadius: 16 },
  milestone: { position: "absolute", width: 300, alignItems: "center", gap: 8 }, milestoneCombo: { color: colors.gold, fontSize: 36, fontFamily: fonts.arcadeBlack, textShadowColor: "rgba(245,200,66,0.85)", textShadowRadius: 20, letterSpacing: 1 }, milestoneBonus: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 14, height: 30, borderRadius: 15, backgroundColor: "rgba(245,200,66,0.16)", borderWidth: 1, borderColor: "rgba(245,200,66,0.5)" }, milestoneBonusText: { color: colors.gold, fontSize: 13, fontFamily: fonts.heavy },
  achToast: { position: "absolute", left: 24, right: 24, flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 11, paddingHorizontal: 14, borderRadius: 18, backgroundColor: "rgba(16,14,22,0.97)", borderWidth: 1.5, zIndex: 60, shadowColor: "#000", shadowOpacity: 0.5, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 16 }, achToastIcon: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" }, achToastLabel: { color: colors.muted, fontSize: 9, letterSpacing: 1.6, fontFamily: fonts.heavy }, achToastTitle: { color: colors.text, fontSize: 17, fontFamily: fonts.display, marginTop: 2 },
  tutBanner: { position: "absolute", left: 24, right: 24, alignItems: "center", paddingVertical: 10, paddingHorizontal: 14, borderRadius: 14, backgroundColor: "rgba(6,9,18,0.82)", borderWidth: 1.5, borderColor: "#B8F36B", zIndex: 30 },
  tutStep: { color: "#B8F36B", fontSize: 12, fontFamily: fonts.arcadeBlack, letterSpacing: 2 }, tutCopy: { color: "#FFFFFF", fontSize: 14, fontFamily: fonts.bold, textAlign: "center", marginTop: 3 },
  practice: { position: "absolute", left: 12, right: 12, gap: 8, zIndex: 20 }, practiceRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, flexWrap: "wrap" },
  practiceTag: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 10, height: 30, borderRadius: 15, backgroundColor: "rgba(13,230,210,0.14)", borderWidth: 1, borderColor: "rgba(13,230,210,0.4)" }, practiceTagText: { color: colors.cyan, fontSize: 10, fontFamily: fonts.heavy, letterSpacing: 1 },
  spdChip: { minWidth: 46, height: 30, paddingHorizontal: 10, borderRadius: 15, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(255,255,255,0.06)", borderWidth: 1, borderColor: "rgba(255,255,255,0.16)" }, spdChipOn: { backgroundColor: colors.cyan, borderColor: colors.cyan }, spdChipText: { color: colors.text, fontSize: 13, fontFamily: fonts.heavy }, spdChipTextOn: { color: colors.bg },
  loopBtn: { flexDirection: "row", alignItems: "center", gap: 4, minWidth: 62, height: 30, paddingHorizontal: 12, borderRadius: 15, backgroundColor: "rgba(255,255,255,0.06)", borderWidth: 1, borderColor: "rgba(255,255,255,0.16)", justifyContent: "center" }, loopClear: { borderColor: "rgba(255,92,122,0.5)" }, loopBtnText: { color: colors.text, fontSize: 12, fontFamily: fonts.heavy },
  pads: { position: "absolute", left: 0, right: 0, flexDirection: "row" }, pad: { flex: 1, margin: 3, borderRadius: 18 },
  modal: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 }, pauseCard: { borderBottomWidth: 6, width: "100%", maxWidth: 360, padding: 24, borderRadius: 20, gap: 12, backgroundColor: "#0E1422", borderWidth: 1.5, borderColor: "rgba(69,230,224,0.45)", ...neonGlow(colors.cyan, 20, 0.35) }, pauseIcon: { alignSelf: "center", width: 60, height: 60, borderRadius: 16, alignItems: "center", justifyContent: "center", backgroundColor: rgba(0.12), borderWidth: 1.5, borderColor: rgba(0.5) }, pauseTitle: { color: colors.text, textAlign: "center", fontSize: 26, fontFamily: fonts.arcadeBlack, letterSpacing: 3 }, pauseCopy: { color: colors.muted, textAlign: "center", marginBottom: 8, fontSize: 14, fontFamily: fonts.body },
  missing: { flex: 1, justifyContent: "center", padding: 28, gap: 16, backgroundColor: colors.bg }, missingTitle: { color: colors.text, fontSize: 30, fontFamily: fonts.display, textAlign: "center" }, missingCopy: { color: colors.muted, fontSize: 15, textAlign: "center", lineHeight: 22, marginBottom: 8, fontFamily: fonts.body },
});
