import { Pressable, Rise, Presence } from "@/src/components/motion";
import { Ionicons } from "@expo/vector-icons";
import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { router } from "@/src/components/transition";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScreenHeader, NeonButton, SongCover } from "@/src/components/ui";
import { useAppState } from "@/src/game/AppState";
import { analysisFor } from "@/src/game/songAnalysis";
import { colors, fonts } from "@/src/game/theme";
import { CROWN_BONUS, CROWN_COLOR, GRADE_COLOR, masteryFor } from "@/src/game/progression";
import { LoadoutPicker } from "@/src/components/LoadoutPicker";
import { useLoadout } from "@/src/game/loadout";
import { useLayout } from "@/src/hooks/useLayout";
import { Difficulty } from "@/src/game/types";

const standard: Difficulty[] = ["Easy", "Normal", "Hard", "Expert"];
const DCOL: Record<string, string> = { Easy: "#B8F36B", Normal: "#45E6E0", Hard: "#FF8A00", Expert: "#FF5A5F", Custom: "#7C9BFF" };
const meta: Record<string, { note: string; icon: keyof typeof Ionicons.glyphMap }> = {
  Easy: { note: "Relaxed", icon: "leaf" }, Normal: { note: "Balanced", icon: "musical-note" }, Hard: { note: "Fast", icon: "flame" }, Expert: { note: "Brutal", icon: "skull" }, Custom: { note: "Your chart", icon: "options" },
};

export default function AnalysisScreen() {
  const { selectedSong, selectedDifficulty, setDifficulty, charts, generateFor, scores } = useAppState();
  const { stageId } = useLoadout();
  const { desktop } = useLayout();
  const player = useAudioPlayer(selectedSong?.uri ? { uri: selectedSong.uri } : null);
  const status = useAudioPlayerStatus(player);
  const [phase, setPhase] = useState<"pick" | "building" | "analyzing" | "error">("pick");
  const [progress, setProgress] = useState(0);
  const hasCustom = selectedSong ? !!charts[`${selectedSong.id}-Custom`] : false;
  const available = [...standard, ...(hasCustom ? ["Custom" as Difficulty] : [])];

  // Kick off audio analysis in the background as soon as the screen opens (web only; native analyses on Play).
  useEffect(() => { if (Platform.OS === "web" && selectedSong?.uri) analysisFor(selectedSong).catch(() => null); }, [selectedSong]);
  useEffect(() => { if (selectedDifficulty === "Custom" && !hasCustom) setDifficulty("Normal"); }, [selectedDifficulty, hasCustom, setDifficulty]);

  if (!selectedSong) return <SafeAreaView style={styles.safe}><ScreenHeader title="Song" /><View style={styles.center}><Text style={styles.title}>Choose a song first</Text><NeonButton testID="analysis-library-button" label="Open library" icon="library" onPress={() => router.replace("/library")} /></View></SafeAreaView>;

  const play = async (isPractice = false) => {
    const target = isPractice ? { pathname: "/game" as const, params: { practice: "1" } } : ("/game" as const);
    if (selectedDifficulty === "Custom") { router.replace(target); return; }
    if (!selectedSong.uri) { setPhase("error"); return; } // no playable audio (e.g. CORS-blocked) → offer retry/back/edit
    try {
      const durHint = status.duration && status.duration > 1 ? status.duration : selectedSong.duration || 180;
      setPhase("analyzing"); setProgress(0);
      const analysis = await analysisFor(selectedSong, durHint, setProgress);
      if (!analysis) throw new Error("unreadable-audio"); // never invent notes for a song we couldn't hear
      setPhase("building");
      const chart = await generateFor(selectedSong, selectedDifficulty, analysis);
      if (!chart.notes.length) throw new Error("empty-chart");
      router.replace(target);
    } catch { setPhase("error"); }
  };
  const retry = () => { setPhase("pick"); play(); };

  return <SafeAreaView style={styles.safe} edges={["top", "bottom"]}><ScreenHeader title={stageId ? "Tour Stage" : "Get Ready"} />
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Rise kind="drop" style={styles.hero}>
        <View style={styles.cover}>
          <SongCover coverArt={selectedSong.coverArt} accent={selectedSong.accent} seed={selectedSong.id} label={selectedSong.title} iconSize={54} style={StyleSheet.absoluteFill} />
        </View>
        <View style={{ flex: 1 }}><Text style={styles.title} numberOfLines={2}>{selectedSong.title}</Text>
        <Text style={styles.artist}>{selectedSong.artist}{selectedSong.genre ? `  ·  ${selectedSong.genre}` : ""}</Text></View>
      </Rise>

      {phase === "building" ? <View style={styles.building}><ActivityIndicator color={colors.purple} /><Text style={styles.buildingText}>Building your {selectedDifficulty} chart…</Text><Text style={styles.buildingSub}>Matching notes to the beat</Text></View>
        : phase === "analyzing" ? <View style={styles.building}>
          <Ionicons name="pulse" size={40} color={colors.cyan} />
          <Text style={styles.buildingText}>Listening to the beat…</Text>
          <Text style={styles.buildingSub}>Reading the track to chart it to the music (one time per song)</Text>
          <View testID="analyze-progress-track" style={styles.progOuter}><View style={[styles.progInner, { width: `${Math.round(progress * 100)}%` }]} /></View>
          <Text style={styles.progPct}>{Math.round(progress * 100)}%</Text>
        </View>
        : phase === "error" ? <View style={styles.building}><Ionicons name="alert-circle" size={42} color={colors.pink} /><Text style={styles.buildingText}>Couldn&apos;t hear this track clearly enough to chart it.</Text><Text style={styles.buildingSub}>Check your connection and try again, or chart it yourself in the editor.</Text>
          <NeonButton testID="analysis-retry-button" label="Try again" icon="refresh" onPress={retry} />
          <NeonButton testID="analysis-edit-button" label="Make your own chart" icon="options" variant="secondary" onPress={() => router.push("/editor")} />
          <NeonButton testID="analysis-back-button" label="Back to library" icon="library" variant="secondary" onPress={() => router.replace("/library")} />
        </View>
        : <View style={desktop ? styles.cols : styles.stack}><View style={desktop ? styles.col : styles.stack}>
          <Text style={styles.label}>Difficulty</Text>
          <View style={styles.grid}>
            {available.map((d, i) => { const active = selectedDifficulty === d; const c = DCOL[d]; const m = masteryFor(scores, selectedSong.id, d); return <Pressable rise={i + 1} key={d} disabled={!!stageId} testID={`difficulty-${d.toLowerCase()}-chip`} onPress={() => setDifficulty(d)} style={[styles.diff, { borderColor: active ? c : "transparent" }, !!stageId && !active && { opacity: 0.35 }, active && { backgroundColor: `${c}22`}]}>
              <View style={styles.diffTop}>
                <View style={[styles.diffIcon, { borderColor: c, backgroundColor: active ? c : "transparent" }]}><Ionicons name={meta[d].icon} size={18} color={active ? "#001018" : c} /></View>
                {m.grade && <View style={styles.diffBest}><Text style={[styles.diffGrade, { color: GRADE_COLOR[m.grade] }]}>{m.grade}</Text><Ionicons name="ribbon" size={12} color={CROWN_COLOR[m.crown]} /></View>}
              </View>
              <Text style={[styles.diffName, { color: active ? c : colors.text }]}>{d}</Text>
              <Text style={styles.diffNote}>{m.best ? `Best ${m.best.score.toLocaleString()}` : meta[d].note}</Text>
            </Pressable>; })}
          </View>
          {selectedDifficulty !== "Custom" && (() => { const c = masteryFor(scores, selectedSong.id, selectedDifficulty).crown; const gold = c === "gold" || c === "diamond"; const dia = c === "diamond"; return <View testID="crown-goals" style={styles.goals}>
            <Text style={styles.goalsTitle}>Crown challenges</Text>
            {[["gold", "Gold crown", "Full Combo — no misses", CROWN_BONUS.gold, gold], ["diamond", "Diamond crown", "All Perfect — every hit Perfect", CROWN_BONUS.diamond, dia]].map(([k, name, req, bonus, done]) => <View key={String(k)} testID={`crown-goal-${k}`} style={styles.goalRow}>
              <Ionicons name={done ? "checkmark-circle" : "ribbon"} size={22} color={CROWN_COLOR[k as "gold" | "diamond"]} />
              <View style={{ flex: 1 }}><Text style={styles.goalName}>{String(name)}</Text><Text style={styles.goalReq}>{String(req)}</Text></View>
              <Text style={[styles.goalBonus, done && { color: colors.muted, textDecorationLine: "line-through" }]}>+{String(bonus)}</Text>
            </View>)}
          </View>; })()}
          <View style={styles.extras}>
            <Pressable testID="practice-mode-button" accessibilityRole="button" onPress={() => play(true)} style={styles.extra}><Ionicons name="school" size={18} color={colors.cyan} /><Text style={styles.extraText}>Practice slowly</Text></Pressable>
            <Pressable testID="edit-generated-chart-button" accessibilityRole="button" onPress={() => router.push("/editor")} style={styles.extra}><Ionicons name="construct" size={18} color={colors.cyan} /><Text style={styles.extraText}>{hasCustom ? "Edit custom chart" : "Create a chart"}</Text></Pressable>
          </View>
          </View><View style={desktop ? styles.col : styles.stack}><LoadoutPicker songId={selectedSong.id} /></View>
        </View>}
    </ScrollView>
    <Presence visible={phase === "pick"} kind="up" style={styles.dock}><NeonButton testID="play-generated-chart-button" label={`Play ${selectedDifficulty}`} icon="play" onPress={() => play(false)} /></Presence>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "transparent" }, content: { padding: 20, gap: 16, paddingBottom: 40 }, center: { flex: 1, justifyContent: "center", padding: 24, gap: 20 },
  hero: { flexDirection: "row", alignItems: "center", gap: 16 }, cover: { width: 92, height: 92, borderRadius: 46, overflow: "hidden", backgroundColor: colors.panel, borderWidth: 3, borderColor: colors.gold },
  title: { color: colors.text, fontSize: 23, fontFamily: fonts.arcadeBlack }, artist: { color: "rgba(224,233,247,0.76)", marginTop: 4, fontFamily: fonts.bold, fontSize: 14 },
  building: { alignItems: "center", gap: 12, paddingVertical: 34 }, buildingText: { color: colors.text, fontFamily: fonts.bold, fontSize: 15, textAlign: "center" }, buildingSub: { color: colors.muted, fontFamily: fonts.body, fontSize: 12, marginTop: -4, textAlign: "center", maxWidth: 280 },
  progOuter: { width: "80%", maxWidth: 300, height: 8, borderRadius: 4, backgroundColor: "rgba(255,255,255,0.1)", overflow: "hidden", marginTop: 8 }, progInner: { height: 8, borderRadius: 4, backgroundColor: colors.cyan }, progPct: { color: colors.cyan, fontFamily: fonts.heavy, fontSize: 13 },
  goals: { padding: 14, borderRadius: 14, gap: 10, backgroundColor: "rgba(14,20,34,0.82)", borderWidth: 1, borderColor: "rgba(255,194,75,0.35)" },
  goalsTitle: { color: colors.gold, fontSize: 15, fontFamily: fonts.arcade },
  goalRow: { flexDirection: "row", alignItems: "center", gap: 12 }, goalName: { color: colors.text, fontSize: 14, fontFamily: fonts.heavy }, goalReq: { color: colors.muted, fontSize: 11, fontFamily: fonts.body, marginTop: 1 },
  goalBonus: { color: colors.gold, fontSize: 14, fontFamily: fonts.arcadeBlack },
  label: { color: colors.text, fontSize: 17, fontFamily: fonts.arcade },
  stack: { gap: 16 }, cols: { flexDirection: "row", gap: 28, alignItems: "flex-start" }, col: { flex: 1, minWidth: 0, gap: 16 },
  extras: { flexDirection: "row", gap: 8 }, extra: { flex: 1, minHeight: 48, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 24, backgroundColor: "rgba(18,28,46,0.9)" }, extraText: { color: colors.text, fontSize: 13, fontFamily: fonts.heavy },
  dock: { width: "100%", maxWidth: 480, alignSelf: "center", paddingHorizontal: 20, paddingVertical: 10 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 }, diff: { width: "47%", flexGrow: 1, padding: 14, borderRadius: 18, backgroundColor: "rgba(18,28,46,0.9)", borderWidth: 2, gap: 8 }, diffTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" }, diffBest: { flexDirection: "row", alignItems: "center", gap: 4 }, diffGrade: { fontSize: 16, fontFamily: fonts.arcadeBlack }, diffIcon: { width: 40, height: 40, borderRadius: 10, borderWidth: 1.5, alignItems: "center", justifyContent: "center" }, diffName: { fontSize: 15, fontFamily: fonts.arcadeBlack, letterSpacing: 1 }, diffNote: { color: colors.muted, fontSize: 12, fontFamily: fonts.bold },
});
