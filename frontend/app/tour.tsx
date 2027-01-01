import { Pressable, Rise, PopModal, Pulse } from "@/src/components/motion";
import { Ionicons } from "@expo/vector-icons";
import { router } from "@/src/components/transition";
import React, { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle, Defs, Ellipse, Path, RadialGradient, Stop } from "react-native-svg";
import { NeonButton, ScreenHeader, SongCover } from "@/src/components/ui";
import { useAppState } from "@/src/game/AppState";
import { BossArt } from "@/src/game/components/BossView";
import { dailyPool } from "@/src/game/dailyChallenge";
import { bossById, MODS, setLoadout } from "@/src/game/loadout";
import { alpha, colors, difficultyColors, fonts } from "@/src/game/theme";
import { isUnlocked, nextStage, songForStage, Stage, STAGES, useTour, World, WORLDS } from "@/src/game/tour";

const ROW = 118;
// Stage positions as fractions of the planet panel width, so the path winds down the map.
const XS = [0.24, 0.62, 0.34, 0.7];

function WorldMap({ world, index, width, onPick }: { world: World; index: number; width: number; onPick: (s: Stage) => void }) {
  const tour = useTour();
  const current = nextStage(tour);
  const pts = world.stages.map((_, i) => ({ x: width * XS[i], y: 128 + i * ROW }));
  const path = pts.map((p, i) => (i ? `C${pts[i - 1].x},${pts[i - 1].y + ROW * 0.6} ${p.x},${p.y - ROW * 0.6} ${p.x},${p.y}` : `M${p.x},${p.y}`)).join(" ");
  const stars = world.stages.reduce((n, s) => n + (tour[s.id] ?? 0), 0);
  const right = index % 2 === 0;
  const px = right ? width * 0.98 : width * 0.02;
  return <Rise i={index + 1} testID={`tour-world-${index + 1}`} style={[styles.world, { width, height: 128 + ROW * 4 - 20, borderColor: alpha(world.color, 0.35) }]}>
    <Svg width={width} height={128 + ROW * 4} style={StyleSheet.absoluteFill}>
      <Defs><RadialGradient id={`wp${index}`} cx="40%" cy="30%" r="75%"><Stop offset="0" stopColor={world.color} /><Stop offset="0.6" stopColor={world.dark} /><Stop offset="1" stopColor="#060912" /></RadialGradient></Defs>
      <Circle cx={px} cy={330} r={170} fill={`url(#wp${index})`} opacity={0.75} />
      <Ellipse cx={px} cy={330} rx={250} ry={44} stroke={world.color} strokeOpacity={0.45} strokeWidth={4} fill="none" transform={`rotate(-16 ${px} 330)`} />
      <Path d={path} stroke="#060912" strokeWidth={12} fill="none" strokeLinecap="round" />
      <Path d={path} stroke={world.color} strokeOpacity={0.8} strokeWidth={4} strokeDasharray="2 12" fill="none" strokeLinecap="round" />
    </Svg>
    <View style={styles.worldHead}><View style={{ flex: 1 }}><Text style={[styles.worldName, { color: world.color }]}>{world.name}</Text><Text style={styles.worldTag}>{world.tag}</Text></View><View style={styles.worldStars}><Ionicons name="star" size={15} color={colors.gold} /><Text style={styles.worldStarText}>{stars}/20</Text></View></View>
    {world.stages.map((s, i) => {
      const open = isUnlocked(s, tour); const best = tour[s.id]; const isNext = current?.id === s.id; const size = s.boss ? 84 : 66;
      return <Pressable rise={index * 2 + i + 3} key={s.id} testID={`tour-stage-${s.id}`} accessibilityRole="button" disabled={!open} onPress={() => onPick(s)} style={({ pressed }) => [styles.node, { left: pts[i].x - 75, top: pts[i].y - size / 2 }, pressed && { transform: [{ scale: 0.95 }] }]}>
        <Pulse on={isNext}><View style={[styles.disc, { width: size, height: size, borderRadius: size / 2, borderColor: open ? world.color : "#3A475C", backgroundColor: best != null ? world.dark : "#0B1220" }, isNext && styles.discNext]}>
          {!open ? <Ionicons name="lock-closed" size={22} color="#6C7C95" /> : s.boss ? <BossArt id={s.boss} size={66} /> : <Text style={styles.num}>{i + 1}</Text>}
        </View></Pulse>
        <Text style={[styles.nodeName, !open && { color: "#A9B7CE" }]} numberOfLines={1}>{s.name}</Text>
        {best != null ? <View style={styles.row}>{[1, 2, 3, 4, 5].map(n => <Ionicons key={n} name={best >= n ? "star" : best >= n - 0.5 ? "star-half" : "star-outline"} size={11} color={colors.gold} />)}</View>
          : open ? <Text style={styles.goal}>Needs {s.goal} stars</Text> : null}
      </Pressable>;
    })}
  </Rise>;
}

export default function TourScreen() {
  const { width } = useWindowDimensions();
  const { songs, treeshSongs, mineSongs, selectSong, setDifficulty } = useAppState();
  const tour = useTour();
  const [stage, setStage] = useState<Stage | null>(null);
  const [shift, setShift] = useState(0);
  const pool = useMemo(() => dailyPool(songs, treeshSongs, mineSongs).filter(s => s.uri), [songs, treeshSongs, mineSongs]);
  const song = stage ? songForStage(stage, pool, shift) : null;
  const frame = Math.min(width, 980);
  const wide = width >= 960;
  const mapW = wide ? (frame - 32 - 20) / 2 : frame - 32;
  const cleared = STAGES.filter(s => tour[s.id] != null).length;
  const start = () => {
    if (!stage || !song) return;
    selectSong(song); setDifficulty(stage.difficulty);
    setLoadout({ stageId: stage.id, mods: stage.mods, boss: stage.boss });
    setStage(null); router.push("/analysis");
  };
  return <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
    <ScreenHeader title="World Tour" />
    <ScrollView testID="tour-screen" contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.progress}><Text style={styles.progressText}>{cleared} of {STAGES.length} stages cleared</Text><View style={styles.track}><View style={{ width: `${(cleared / STAGES.length) * 100}%`, height: "100%", backgroundColor: colors.gold }} /></View></View>
      {WORLDS.map((w, i) => <WorldMap key={w.name} world={w} index={i} width={mapW} onPick={s => { setShift(0); setStage(s); }} />)}
    </ScrollView>
    <PopModal visible={!!stage} onRequestClose={() => setStage(null)}>
      <View style={styles.overlay}>
        <Pressable still testID="tour-sheet-backdrop" style={StyleSheet.absoluteFill} onPress={() => setStage(null)} />
        {stage && <View testID="tour-stage-sheet" style={[styles.sheet, { borderColor: WORLDS[stage.world].color }]}>
          <View style={styles.sheetHead}><View style={{ flex: 1 }}><Text style={styles.sheetTitle}>{stage.name}</Text><Text style={styles.sheetSub}>{WORLDS[stage.world].name}, stage {stage.index + 1}</Text></View><Pressable testID="tour-sheet-close" accessibilityRole="button" accessibilityLabel="Close" onPress={() => setStage(null)} style={styles.close}><Ionicons name="close" size={20} color={colors.text} /></Pressable></View>
          <View style={styles.facts}>
            <Text style={[styles.fact, { color: difficultyColors[stage.difficulty] }]}>{stage.difficulty}</Text>
            <Text style={styles.fact}>{stage.goal} stars to clear</Text>
            {stage.mods.map(m => <Text key={m} style={styles.fact}>{MODS.find(x => x.id === m)!.name}</Text>)}
            {stage.boss && <Text style={[styles.fact, { color: bossById(stage.boss).color }]}>Defeat {bossById(stage.boss).name}</Text>}
            {tour[stage.id] == null && <Text style={[styles.fact, { color: colors.gold }]}>+{stage.reward} Starlites</Text>}
          </View>
          {song ? <View style={styles.song}>
            <View style={styles.cover}><SongCover coverArt={song.coverArt} accent={song.accent} seed={song.id} label={song.title} iconSize={20} style={StyleSheet.absoluteFill} /></View>
            <View style={{ flex: 1 }}><Text testID="tour-song-title" style={styles.songTitle} numberOfLines={1}>{song.title}</Text><Text style={styles.sheetSub} numberOfLines={1}>{song.artist}</Text></View>
            {pool.length > 1 && <Pressable testID="tour-change-song" accessibilityRole="button" onPress={() => setShift(n => n + 1)} style={styles.swap}><Ionicons name="shuffle" size={18} color={colors.cyan} /><Text style={styles.swapText}>Swap</Text></Pressable>}
          </View> : <Text style={styles.sheetSub}>Add a song to your library first.</Text>}
          <NeonButton testID="tour-play-stage" label="Get ready" icon="play" disabled={!song} onPress={start} />
        </View>}
      </View>
    </PopModal>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 20, paddingBottom: 40, flexDirection: "row", flexWrap: "wrap" },
  progress: { width: "100%", gap: 8 }, progressText: { color: colors.text, fontSize: 15, fontFamily: fonts.heavy }, track: { height: 8, borderRadius: 4, overflow: "hidden", backgroundColor: "rgba(255,255,255,0.12)" },
  world: { borderRadius: 28, borderWidth: 1.5, overflow: "hidden", backgroundColor: "#0A111E" },
  worldHead: { flexDirection: "row", alignItems: "center", paddingHorizontal: 20, paddingTop: 16 }, worldName: { fontSize: 28, fontFamily: fonts.display }, worldTag: { color: colors.text, fontSize: 13, fontFamily: fonts.bold },
  worldStars: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 12, height: 32, borderRadius: 16, backgroundColor: "rgba(6,9,18,0.8)" }, worldStarText: { color: colors.text, fontSize: 13, fontFamily: fonts.heavy },
  node: { position: "absolute", width: 150, alignItems: "center", gap: 3 }, disc: { borderWidth: 3, borderBottomWidth: 7, alignItems: "center", justifyContent: "center" }, discNext: { borderColor: "#FFFFFF", borderWidth: 5 },
  num: { color: colors.text, fontSize: 26, fontFamily: fonts.display }, nodeName: { color: colors.text, fontSize: 13, fontFamily: fonts.heavy, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10, overflow: "hidden", backgroundColor: "rgba(6,9,18,0.82)" }, goal: { color: colors.gold, fontSize: 11, fontFamily: fonts.bold }, row: { flexDirection: "row" },
  overlay: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20, },
  sheet: { borderBottomWidth: 6, width: "100%", maxWidth: 440, borderRadius: 26, borderWidth: 2, padding: 20, gap: 16, backgroundColor: "#0E1626" },
  sheetHead: { flexDirection: "row", alignItems: "center" }, sheetTitle: { color: colors.text, fontSize: 25, fontFamily: fonts.display }, sheetSub: { color: colors.muted, fontSize: 13, fontFamily: fonts.bold, marginTop: 2 },
  close: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(255,255,255,0.08)" },
  facts: { flexDirection: "row", flexWrap: "wrap", gap: 8 }, fact: { color: colors.text, fontSize: 13, fontFamily: fonts.heavy, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 16, overflow: "hidden", backgroundColor: "rgba(255,255,255,0.08)" },
  song: { flexDirection: "row", alignItems: "center", gap: 12, padding: 10, borderRadius: 18, backgroundColor: "rgba(6,9,18,0.7)" }, cover: { width: 54, height: 54, borderRadius: 12, overflow: "hidden" }, songTitle: { color: colors.text, fontSize: 16, fontFamily: fonts.heavy },
  swap: { height: 44, paddingHorizontal: 12, borderRadius: 22, flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "rgba(69,230,224,0.12)" }, swapText: { color: colors.cyan, fontSize: 13, fontFamily: fonts.heavy },
});
