import { Pressable, Rise, Shine, CountUp } from "@/src/components/motion";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { router } from "@/src/components/transition";
import React from "react";
import { ActivityIndicator, Image, ImageStyle, StyleProp, StyleSheet, Text, useWindowDimensions, View, ViewStyle } from "react-native";
import { CosmicStage } from "@/src/components/CosmicStage";
import { useAppState } from "@/src/game/AppState";
import { alpha, colors, fonts, neonGlow, textGlow } from "@/src/game/theme";
import { useStarlites } from "@/src/game/starlites";
import { levelInfo, useProgress } from "@/src/game/progression";

const GLOSS = ["rgba(255,255,255,0.28)", "rgba(255,255,255,0.06)", "transparent"] as const;

// Deterministic neon palette per song so every placeholder looks like distinct album art.
const PALETTES = [["#FF5A5F", "#6F8CFF"], ["#45E6E0", "#3A6FF0"], ["#FFC24B", "#FF8A00"], ["#7C9BFF", "#45E6E0"], ["#FF5A5F", "#FFB020"], ["#39FF14", "#45E6E0"], ["#7C9BFF", "#FF5A5F"], ["#FF8A00", "#7C9BFF"]];
function seededPalette(seed: string) {
  let h = 0; for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return PALETTES[h % PALETTES.length];
}

// App-wide backdrop: the concert stage, full strength in the lobby and dimmed behind menus.
export function NeonBackground({ lobby = false }: { lobby?: boolean }) {
  const { width: w, height: h } = useWindowDimensions();
  const { settings } = useAppState();
  const lite = settings.performanceMode || (settings.autoPerformance && settings.perfLite);
  return <CosmicStage w={w} h={h} horizon={h * 0.36} crowd={lobby} beams={lobby && !lite} dim={lobby ? 0 : 0.62} />;
}

export function ScreenHeader({ title, back = true, right }: { title: string; back?: boolean; right?: React.ReactNode }) {
  const { stars } = useStarlites();
  const { width } = useWindowDimensions();
  return <Rise kind="drop" style={[styles.header, width >= 960 && styles.headerWide]} testID="screen-header">
    <View style={styles.headerLeft}>{back && <Pressable testID="header-back-button" accessibilityRole="button" accessibilityLabel="Back" onPress={() => router.back()} style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}><Ionicons name="chevron-back" size={22} color={colors.cyan} /></Pressable>}</View>
    <Text style={styles.headerTitle} numberOfLines={1}>{title.toUpperCase()}</Text>
    <View style={styles.headerRight}>{right || <View style={styles.stars}><Ionicons name="sparkles" size={14} color={colors.gold} /><CountUp style={styles.starText} testID="starlites-balance" value={stars.points} /></View>}</View>
    <LinearGradient pointerEvents="none" colors={["transparent", colors.cyan, colors.pink, "transparent"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.headerLine} />
  </Rise>;
}

export function GlassCard({ children, style, testID, tint = colors.cyan }: { children: React.ReactNode; style?: ViewStyle | ViewStyle[]; testID?: string; tint?: string }) {
  return <Rise depth testID={testID} style={[styles.card, { borderColor: alpha(tint, 0.3) }, style]}>
    <LinearGradient pointerEvents="none" colors={[alpha(tint, 0.12), "transparent"]} locations={[0, 0.6]} style={StyleSheet.absoluteFill} />
    <View pointerEvents="none" style={[styles.cardEdge, { backgroundColor: alpha(tint, 0.7) }]} />
    {children}
  </Rise>;
}

// Player level chip with a mini XP bar (Home/Profile).
export function LevelBadge({ testID = "level-badge", onPress }: { testID?: string; onPress?: () => void }) {
  const p = useProgress(); const info = levelInfo(p.xp);
  return <Pressable testID={testID} onPress={onPress} style={styles.lvl}>
    <View style={styles.lvlHex}><Text style={styles.lvlNum}>{info.level}</Text></View>
    <View style={{ gap: 4 }}>
      <Text style={styles.lvlLabel}>LEVEL {info.level}</Text>
      <View style={styles.lvlTrack}><LinearGradient colors={[colors.cyan, colors.lime]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ width: `${Math.max(4, info.frac * 100)}%`, height: "100%" }} /></View>
    </View>
  </Pressable>;
}

// Renders cover art, or a vibrant deterministic gradient placeholder (unique per song) when a song has none.
export function SongCover({ coverArt, accent, style, iconSize = 34, testID, seed, label }: { coverArt?: string | number; accent: string; style?: StyleProp<ViewStyle>; iconSize?: number; testID?: string; seed?: string; label?: string }) {
  if (coverArt) return <Image testID={testID} source={typeof coverArt === "number" ? coverArt : { uri: coverArt }} style={style as StyleProp<ImageStyle>} resizeMode="cover" />;
  const [a, b] = seededPalette(seed || label || accent);
  const initial = (label || "").trim().charAt(0).toUpperCase();
  return <View testID={testID} style={[style, styles.coverPh]}>
    <LinearGradient colors={[a, b, "#0B0912"]} start={{ x: 0.1, y: 0 }} end={{ x: 0.95, y: 1 }} style={StyleSheet.absoluteFill} />
    <LinearGradient pointerEvents="none" colors={GLOSS} locations={[0, 0.5, 1]} style={StyleSheet.absoluteFill} />
    {initial ? <Text style={{ fontSize: iconSize * 1.8, lineHeight: iconSize * 2.1, fontFamily: fonts.arcadeBlack, color: "rgba(255,255,255,0.94)", textShadowColor: "rgba(0,0,0,0.35)", textShadowRadius: 8 }}>{initial}</Text> : <Ionicons name="musical-notes" size={iconSize} color="rgba(255,255,255,0.9)" />}
    <Ionicons name="musical-note" size={iconSize * 0.5} color="rgba(255,255,255,0.55)" style={{ position: "absolute", right: iconSize * 0.35, bottom: iconSize * 0.3 }} />
  </View>;
}

export function NeonButton({ label, onPress, icon = "play", variant = "primary", disabled, loading, testID }: { label: string; onPress: () => void; icon?: keyof typeof Ionicons.glyphMap; variant?: "primary" | "secondary" | "danger"; disabled?: boolean; loading?: boolean; testID: string }) {
  const handle = () => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onPress(); };
  const tint = variant === "danger" ? colors.pink : colors.cyan;
  const primary = variant === "primary";
  return <Pressable testID={testID} accessibilityRole="button" disabled={disabled || loading} onPress={handle} style={({ pressed }) => [styles.button, primary ? { backgroundColor: colors.gold } : { borderColor: alpha(tint, 0.65), backgroundColor: alpha(tint, 0.07) }, (disabled || loading) && styles.disabled, pressed && styles.buttonPressed]}>
    {primary && <LinearGradient pointerEvents="none" colors={[colors.gold, "#FF9A55"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[StyleSheet.absoluteFill, { borderRadius: 27 }]} />}
    {primary && !disabled && <Shine />}
    {loading ? <ActivityIndicator color={primary ? "#000" : colors.text} /> : <><Ionicons name={icon} size={18} color={primary ? "#00121A" : tint} /><Text style={[styles.buttonText, { color: primary ? "#00121A" : tint }]}>{label}</Text></>}
  </Pressable>;
}

const styles = StyleSheet.create({
  header: { height: 60, paddingHorizontal: 12, flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "rgba(6,9,18,0.82)" },
  headerWide: { backgroundColor: "transparent" },
  headerLine: { position: "absolute", left: 0, right: 0, bottom: 0, height: 1.5, opacity: 0.8 },
  headerLeft: { minWidth: 44, flexShrink: 0, flexDirection: "row", alignItems: "center" }, headerRight: { flexShrink: 0, flexDirection: "row", alignItems: "center", justifyContent: "flex-end" },
  headerTitle: { color: colors.text, fontSize: 19, fontFamily: fonts.arcadeBlack, letterSpacing: 1, flex: 1, textAlign: "center", marginHorizontal: 8 },
  iconButton: { width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center", backgroundColor: "#16263C", borderWidth: 1, borderColor: "rgba(69,230,224,0.4)" }, pressed: { opacity: 0.6 },
  stars: { minHeight: 34, paddingHorizontal: 11, flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 10, backgroundColor: "rgba(255,194,75,0.1)", borderWidth: 1, borderColor: "rgba(255,194,75,0.4)" }, starText: { color: colors.gold, fontSize: 12, fontFamily: fonts.arcade },
  card: { backgroundColor: colors.panel, borderWidth: 1, borderRadius: 16, padding: 16, overflow: "hidden" },
  cardEdge: { position: "absolute", top: 0, left: 18, right: 18, height: 1.5, borderRadius: 1 },
  coverPh: { alignItems: "center", justifyContent: "center", overflow: "hidden" },
  button: { minHeight: 58, overflow: "hidden", borderRadius: 27, paddingHorizontal: 22, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, borderWidth: 1.5, borderColor: "rgba(255,255,255,0.35)" },
  buttonText: { fontSize: 15, fontFamily: fonts.arcadeBlack, letterSpacing: 1 }, buttonPressed: { transform: [{ scale: 0.97 }], opacity: 0.9 }, disabled: { opacity: 0.4 },
  lvl: { flexDirection: "row", alignItems: "center", gap: 9 },
  lvlHex: { width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(69,230,224,0.12)", borderWidth: 1.5, borderColor: colors.cyan, transform: [{ rotate: "45deg" }], ...neonGlow(colors.cyan, 10, 0.6) },
  lvlNum: { color: colors.text, fontFamily: fonts.arcadeBlack, fontSize: 15, transform: [{ rotate: "-45deg" }] },
  lvlLabel: { color: colors.cyan, fontFamily: fonts.arcadeBlack, fontSize: 10, letterSpacing: 1.5 },
  lvlTrack: { width: 86, height: 5, borderRadius: 3, backgroundColor: "rgba(255,255,255,0.1)", overflow: "hidden" },
});
