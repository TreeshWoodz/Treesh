import { Pressable, Rise, Presence, PopModal, Shine, Pulse, CountUp } from "@/src/components/motion";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "@/src/components/transition";
import React, { useEffect, useMemo, useState } from "react";
import { Image, Platform, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Reanimated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Avatar } from "@/src/components/Avatar";
import { InstallAppModal } from "@/src/components/InstallAppModal";
import { ProfileModal } from "@/src/components/ProfileModal";
import { StarlitesModal } from "@/src/components/StarlitesModal";
import { SongCover } from "@/src/components/ui";
import { useAppState } from "@/src/game/AppState";
import { computeStreak, dailyPool, dailyStreakBonus, getDailyHistory, isDailyClaimed, pickDaily } from "@/src/game/dailyChallenge";
import { useTreeshIdentity } from "@/src/game/identity";
import { GRADE_COLOR, levelInfo, levelTitle, masteryFor, useProgress } from "@/src/game/progression";
import { useStarlites } from "@/src/game/starlites";
import { colors, fonts } from "@/src/game/theme";
import { nextStage, STAGES, useTour, WORLDS } from "@/src/game/tour";
import { useStartTutorial } from "@/src/game/tutorial";
import { Song } from "@/src/game/types";
import { DESKTOP_MIN } from "@/src/hooks/useLayout";
import { useInstallApp } from "@/src/pwa/install";

type Icon = keyof typeof Ionicons.glyphMap;

// The lobby: you stand in the crowd, the featured record spins in front of the planet, and PLAY is one tap away.
export default function LobbyScreen() {
  const { songs, treeshSongs, mineSongs, selectSong, setDifficulty, scores, ready, settings } = useAppState();
  const { stars } = useStarlites();
  const { nickname, avatar } = useTreeshIdentity();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const startTutorial = useStartTutorial();
  const install = useInstallApp();
  const lv = levelInfo(useProgress().xp);
  const tour = useTour();
  const stage = nextStage(tour);
  const world = WORLDS[stage?.world ?? WORLDS.length - 1];
  const desktop = width >= DESKTOP_MIN;
  const lite = settings.performanceMode || (settings.autoPerformance && settings.perfLite);
  const [open, setOpen] = useState<"stars" | "profile" | "install" | "more" | null>(null);
  const close = () => setOpen(null);

  // Featured reel: the player's own imports mixed with Treesh tracks, last played song first.
  const reel = useMemo(() => {
    const all = dailyPool(songs, treeshSongs, mineSongs);
    const last = scores[0] && all.find(s => s.id === scores[0].songId);
    const own = all.filter(s => s.source !== "treesh"), treesh = all.filter(s => s.source === "treesh"); const out: Song[] = last ? [last] : [];
    for (let i = 0; i < Math.max(own.length, treesh.length); i++) for (const s of [own[i], treesh[i]]) if (s && s !== last) out.push(s);
    return out.slice(0, 20);
  }, [songs, treeshSongs, mineSongs, scores]);
  const [at, setAt] = useState(0);
  const song = reel[at % Math.max(1, reel.length)];
  const [swapping, setSwapping] = useState(false);
  const step = (d: number) => { if (swapping) return; setSwapping(true); setTimeout(() => { setAt(i => (i + d + reel.length) % reel.length); setSwapping(false); }, 190); };
  const play = (s?: Song) => { if (!s) return; selectSong(s); setDifficulty("Normal"); router.push("/analysis"); };
  const grade = song ? masteryFor(scores, song.id).grade : null;

  const daily = useMemo(() => pickDaily(dailyPool(songs, treeshSongs, mineSongs)), [songs, treeshSongs, mineSongs]);
  const [dailyState, setDailyState] = useState({ claimed: false, streak: 0 });
  useEffect(() => { Promise.all([isDailyClaimed(), getDailyHistory()]).then(([claimed, h]) => setDailyState({ claimed, streak: computeStreak(h) })); }, [scores]);

  const disc = Math.min(width * 0.52, height * 0.25);
  const discTop = height * 0.36 - disc / 2;
  const logoTop = insets.top + 62;
  const logoH = Math.max(50, Math.min(desktop ? 170 : 130, discTop - logoTop - 4));

  const cards: { key: string; testID: string; icon: Icon; tint: string; title: string; copy: string; onPress: () => void }[] = [
    ...(ready && !settings.tutorialDone ? [{ key: "tut", testID: "home-tutorial-card", icon: "school" as Icon, tint: colors.lime, title: "Learn to play", copy: "26 seconds, +200 Starlites", onPress: startTutorial }] : []),
    { key: "tour", testID: "home-tour-card", icon: "planet", tint: world.color, title: stage ? stage.name : "Tour complete", copy: stage ? `Tour stage ${STAGES.indexOf(stage) + 1} of ${STAGES.length}` : "Replay any stage", onPress: () => router.push("/tour") },
    ...(daily ? [{ key: "daily", testID: "daily-challenge-card", icon: (dailyState.claimed ? "checkmark-circle" : "flame") as Icon, tint: colors.gold, title: dailyState.claimed ? "Daily done" : "Daily challenge", copy: dailyState.claimed ? `${dailyState.streak}-day streak` : `${daily.song.title}, +${dailyStreakBonus(dailyState.streak + 1)}`, onPress: () => play(daily.song) }] : []),
  ];
  const nav: { testID: string; icon: Icon; label: string; onPress: () => void }[] = [
    { testID: "browse-library-button", icon: "musical-notes", label: "Songs", onPress: () => router.push("/library") },
    { testID: "home-tour-button", icon: "planet", label: "Tour", onPress: () => router.push("/tour") },
    { testID: "home-shop-button", icon: "color-palette", label: "Shop", onPress: () => router.push("/shop") },
    { testID: "home-leaderboards-button", icon: "trophy", label: "Ranks", onPress: () => router.push("/leaderboards") },
    { testID: "home-more-button", icon: "menu", label: "More", onPress: () => setOpen("more") },
  ];
  const go = (path: "/editor" | "/settings" | "/guide") => () => { close(); router.push(path); };
  const more: { testID: string; icon: Icon; label: string; copy: string; onPress: () => void }[] = [
    { testID: "open-editor-button", icon: "construct", label: "Chart editor", copy: "Build your own note charts", onPress: go("/editor") },
    { testID: "open-calibration-button", icon: "options", label: "Settings", copy: "Timing, keys and performance", onPress: go("/settings") },
    { testID: "open-guide-button", icon: "compass", label: "How to play", copy: "Notes, Overdrive, bosses and more", onPress: go("/guide") },
    ...(install.available ? [{ testID: "home-install-app", icon: "download" as Icon, label: "Install app", copy: "Play full screen from your home screen", onPress: () => setOpen("install") }] : []),
  ];

  return <View testID="lobby-screen" style={styles.root}>
    <Rise kind="drop" style={[styles.top, { paddingTop: insets.top + 8 }]}>
      <Pressable testID="home-profile-button" accessibilityRole="button" onPress={() => setOpen("profile")} style={styles.player}>
        <Avatar avatar={avatar} nickname={nickname} size={44} />
        <View style={{ flexShrink: 1 }}><Text style={styles.name} numberOfLines={1}>{nickname}</Text><View style={styles.levelRow}><Text testID="home-level-badge" style={styles.level}>Level {lv.level} {levelTitle(lv.level).toLowerCase()}</Text></View><View style={styles.xp}><View style={{ width: `${Math.max(4, lv.frac * 100)}%`, height: "100%", backgroundColor: colors.cyan }} /></View></View>
      </Pressable>
      <Pressable testID="home-starlites-button" accessibilityRole="button" onPress={() => setOpen("stars")} style={styles.stars}><Ionicons name="sparkles" size={16} color={colors.gold} /><CountUp style={styles.starsText} value={stars.points} /></Pressable>
    </Rise>

    <Rise kind="pop" i={3} style={{ position: "absolute", top: logoTop, alignSelf: "center" }}><Image source={require("../assets/images/vocotap-logo-v2.png")} resizeMode="contain" accessibilityLabel="Vocotap" style={{ width: logoH * 2.1, height: logoH }} /></Rise>

    {song && <View style={[styles.discRow, { top: discTop, height: disc }]}>
      <Pressable testID="quick-play-prev" accessibilityRole="button" accessibilityLabel="Previous song" onPress={() => step(-1)} style={styles.arrow}><Ionicons name="chevron-back" size={26} color={colors.text} /></Pressable>
      <Presence visible={!swapping} kind="spin"><Pressable testID="home-featured-disc" accessibilityRole="button" accessibilityLabel={`Play ${song.title}`} onPress={() => play(song)} style={{ width: disc, height: disc }}>
        <Reanimated.View style={[styles.disc, { borderRadius: disc / 2 }, !lite && ({ animationName: { from: { transform: [{ rotate: "0deg" }] }, to: { transform: [{ rotate: "360deg" }] } }, animationDuration: "18s", animationIterationCount: "infinite", animationTimingFunction: "linear" } as any)]}>
          <View style={[styles.groove, { borderRadius: disc / 2 }]} /><View style={[styles.art, { borderRadius: disc / 2 }]}><SongCover coverArt={song.coverArt} accent={song.accent} seed={song.id} label={song.title} iconSize={disc * 0.24} style={{ width: "100%", height: "100%" }} /></View>
        </Reanimated.View>
        <View pointerEvents="none" style={styles.hole} />
        {grade && <View style={[styles.grade, { backgroundColor: GRADE_COLOR[grade] }]}><Text style={styles.gradeText}>{grade}</Text></View>}
      </Pressable></Presence>
      <Pressable testID="quick-play-next" accessibilityRole="button" accessibilityLabel="Next song" onPress={() => step(1)} style={styles.arrow}><Ionicons name="chevron-forward" size={26} color={colors.text} /></Pressable>
    </View>}

    <View style={[styles.bottom, { paddingBottom: insets.bottom + 10 }]}>
      <Presence visible={!swapping} kind="rise" style={styles.songInfo}><Text testID="home-featured-title" style={[styles.title, desktop && { fontSize: 32 }]} numberOfLines={1}>{song?.title ?? "Loading songs"}</Text><Text style={styles.artist} numberOfLines={1}>{song?.artist ?? ""}</Text></Presence>
      <Pulse on={!lite}><Pressable rise={4} testID="quick-play-button" accessibilityRole="button" disabled={!ready || !song} onPress={() => play(song)} flat style={styles.play}>
        <LinearGradient colors={["#FFD987", colors.gold, "#FF8F4F"]} style={styles.playFill}><Ionicons name="play" size={30} color={colors.bg} /><Text style={styles.playText}>PLAY</Text><Shine /></LinearGradient>
      </Pressable></Pulse>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.cardsWrap} contentContainerStyle={[styles.cards, desktop && styles.cardsWide]}>
        {cards.map((c, i) => <Pressable rise={i + 6} key={c.key} testID={c.testID} accessibilityRole="button" onPress={c.onPress} style={[styles.card, desktop && { width: 260 }]}>
          <View style={[styles.cardIcon, { backgroundColor: c.tint }]}><Ionicons name={c.icon} size={22} color={colors.bg} /></View>
          <View style={{ flex: 1 }}><Text style={styles.cardTitle} numberOfLines={1}>{c.title}</Text><Text style={styles.cardCopy} numberOfLines={1}>{c.copy}</Text></View>
        </Pressable>)}
      </ScrollView>
      <Rise depth kind="up" i={6} testID="home-nav" style={styles.nav}>{nav.map((n, i) => <Pressable flat rise={i + 8} key={n.testID} testID={n.testID} accessibilityRole="button" onPress={n.onPress} style={styles.navItem}><Ionicons name={n.icon} size={23} color={colors.text} /><Text style={styles.navText}>{n.label}</Text></Pressable>)}</Rise>
    </View>

    <PopModal kind={desktop ? "pop" : "sheet"} visible={open === "more"} onRequestClose={close}>
      <View style={[styles.sheetWrap, desktop && { justifyContent: "center" }]}>
        <Pressable still testID="home-more-backdrop" style={StyleSheet.absoluteFill} onPress={close} />
        <View testID="home-more-menu" style={[styles.sheet, { marginBottom: insets.bottom }]}>
          {more.map((m, i) => <Pressable flat rise={i + 2} key={m.testID} testID={m.testID} accessibilityRole="button" onPress={m.onPress} style={styles.moreRow}><Ionicons name={m.icon} size={24} color={colors.gold} /><View style={{ flex: 1 }}><Text style={styles.moreTitle}>{m.label}</Text><Text style={styles.cardCopy}>{m.copy}</Text></View><Ionicons name="chevron-forward" size={18} color={colors.muted} /></Pressable>)}
          <Pressable testID="home-more-close" accessibilityRole="button" onPress={close} style={styles.moreClose}><Text style={styles.moreTitle}>Close</Text></Pressable>
        </View>
      </View>
    </PopModal>
    <InstallAppModal visible={open === "install"} onClose={close} />
    <StarlitesModal visible={open === "stars"} onClose={close} />
    <ProfileModal visible={open === "profile"} onClose={close} />
  </View>;
}

const shadow = Platform.OS === "android" ? { elevation: 8 } : { shadowColor: "#000", shadowOpacity: 0.4, shadowRadius: 12, shadowOffset: { width: 0, height: 6 } };
const panel = "rgba(20,34,56,0.96)";
const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: "space-between", overflow: "hidden" },
  top: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12, paddingHorizontal: 16, zIndex: 2 },
  player: { flexDirection: "row", alignItems: "center", gap: 10, flexShrink: 1, minHeight: 48 }, name: { color: colors.text, fontSize: 15, fontFamily: fonts.heavy, maxWidth: 180 },
  levelRow: { flexDirection: "row" }, level: { color: "rgba(224,233,247,0.85)", fontSize: 12, fontFamily: fonts.bold }, xp: { width: 110, height: 5, borderRadius: 3, marginTop: 3, overflow: "hidden", backgroundColor: "rgba(255,255,255,0.16)" },
  stars: { height: 44, flexDirection: "row", alignItems: "center", gap: 7, paddingHorizontal: 16, borderRadius: 22, backgroundColor: panel }, starsText: { color: colors.gold, fontSize: 16, fontFamily: fonts.display },
  discRow: { position: "absolute", left: 0, right: 0, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 14 },
  arrow: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center", backgroundColor: panel },
  disc: { width: "100%", height: "100%", backgroundColor: "#05080F", borderWidth: 2, borderColor: "rgba(255,255,255,0.22)", alignItems: "center", justifyContent: "center" }, groove: { position: "absolute", width: "91%", height: "91%", borderWidth: 1, borderColor: "rgba(255,255,255,0.14)" }, art: { width: "82%", height: "82%", overflow: "hidden" },
  hole: { position: "absolute", left: "50%", top: "50%", width: 22, height: 22, marginLeft: -11, marginTop: -11, borderRadius: 11, backgroundColor: "#05080F", borderWidth: 4, borderColor: "rgba(255,255,255,0.75)" },
  grade: { position: "absolute", right: 2, bottom: 6, minWidth: 42, height: 42, paddingHorizontal: 6, borderRadius: 21, alignItems: "center", justifyContent: "center" }, gradeText: { color: colors.bg, fontSize: 20, fontFamily: fonts.display },
  bottom: { alignItems: "center", gap: 12 }, songInfo: { alignItems: "center", paddingHorizontal: 24, maxWidth: 640 },
  title: { color: colors.text, fontSize: 25, fontFamily: fonts.display, textAlign: "center", textShadowColor: "#060912", textShadowRadius: 10 }, artist: { color: "rgba(224,233,247,0.9)", fontSize: 14, fontFamily: fonts.bold, marginTop: 2, textShadowColor: "#060912", textShadowRadius: 8 },
  play: { width: 268, height: 78, borderRadius: 39, paddingBottom: 7, backgroundColor: "#A8481F", ...shadow }, playFill: { flex: 1, overflow: "hidden", borderRadius: 35, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, borderWidth: 3, borderColor: "#FFF1CC" }, playText: { color: colors.bg, fontSize: 32, fontFamily: fonts.display, letterSpacing: 2 },
  cardsWrap: { flexGrow: 0, width: "100%" }, cards: { paddingVertical: 4, gap: 10, paddingHorizontal: 16 }, cardsWide: { flexGrow: 1, justifyContent: "center" },
  card: { width: 218, height: 66, borderRadius: 33, paddingHorizontal: 10, flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: panel }, cardIcon: { width: 46, height: 46, borderRadius: 23, alignItems: "center", justifyContent: "center" },
  cardTitle: { color: colors.text, fontSize: 15, fontFamily: fonts.heavy }, cardCopy: { color: "rgba(224,233,247,0.78)", fontSize: 12, fontFamily: fonts.bold, marginTop: 1 },
  nav: { width: "92%", maxWidth: 560, height: 64, borderRadius: 32, flexDirection: "row", paddingHorizontal: 8, backgroundColor: panel }, navItem: { flex: 1, alignItems: "center", justifyContent: "center", gap: 2 }, navText: { color: colors.text, fontSize: 11, fontFamily: fonts.heavy },
  sheetWrap: { flex: 1, justifyContent: "flex-end", alignItems: "center", padding: 12, }, sheet: { width: "100%", maxWidth: 440, borderRadius: 28, padding: 12, backgroundColor: "#0E1626" },
  moreRow: { flexDirection: "row", alignItems: "center", gap: 16, minHeight: 64, paddingHorizontal: 12 }, moreTitle: { color: colors.text, fontSize: 16, fontFamily: fonts.heavy }, moreClose: { minHeight: 50, alignItems: "center", justifyContent: "center", borderRadius: 25, marginTop: 6, backgroundColor: "rgba(255,255,255,0.08)" },
});
