import { Presence, Rise } from "@/src/components/motion";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import Reanimated from "react-native-reanimated";
import Svg, { Circle, Defs, Ellipse, G, Path, RadialGradient, Stop } from "react-native-svg";
import { alpha, colors, fonts } from "@/src/game/theme";
import { BOSS_STRIKE_EVERY, BossId, bossById } from "@/src/game/loadout";

const CREST: Record<BossId, string> = {
  static: "M30,44 L24,8 L46,30 L60,2 L74,30 L96,8 L90,44 Z",
  diva: "M28,52 C6,40 10,10 30,6 C26,24 40,30 60,26 C80,30 94,24 90,6 C110,10 114,40 92,52 Z",
  leviathan: "M26,54 L2,30 L30,34 L34,8 L52,30 L60,10 L68,30 L86,8 L90,34 L118,30 L94,54 Z",
  tyrant: "M60,0 L70,22 L92,10 L90,32 L116,34 L98,52 L22,52 L4,34 L30,32 L28,10 L50,22 Z",
};

export const BossArt = React.memo(function BossArt({ id, size }: { id: BossId; size: number }) {
  const b = bossById(id);
  return <Svg width={size} height={size} viewBox="0 0 120 120">
    <Defs><RadialGradient id={`boss-${id}`} cx="50%" cy="35%" r="65%"><Stop offset="0" stopColor={b.color} /><Stop offset="0.55" stopColor={b.dark} /><Stop offset="1" stopColor="#060912" /></RadialGradient></Defs>
    <Path d={CREST[id]} fill={b.dark} stroke={b.color} strokeWidth={2.5} strokeLinejoin="round" />
    <Path d="M20,62 C20,36 38,28 60,28 C82,28 100,36 100,62 C100,92 84,112 60,114 C36,112 20,92 20,62 Z" fill={`url(#boss-${id})`} stroke={b.color} strokeWidth={2.5} />
    <G><Path d="M31,54 L54,64 L50,73 L36,70 Z" fill="#FFFFFF" /><Path d="M89,54 L66,64 L70,73 L84,70 Z" fill="#FFFFFF" /><Circle cx={45} cy={66} r={3.4} fill="#060912" /><Circle cx={75} cy={66} r={3.4} fill="#060912" /></G>
    <Ellipse cx={60} cy={91} rx={19} ry={12} fill="#060912" stroke={b.color} strokeWidth={2} /><Ellipse cx={60} cy={91} rx={10} ry={6} fill={b.dark} /><Circle cx={60} cy={91} r={2.6} fill={b.color} />
  </Svg>;
});

// Boss hovering over the far end of the highway, with its health bar and attack charge.
export const BossView = React.memo(function BossView({ id, hp, max, charge, defeated, hit, top, size, lite }: { id: BossId; hp: number; max: number; charge: number; defeated: boolean; hit: Animated.Value; top: number; size: number; lite: boolean }) {
  const b = bossById(id);
  return <Rise kind="drop" testID="boss-view" pointerEvents="none" style={[styles.wrap, { top }]}>
    <View style={styles.bar}>
      <Text selectable={false} style={[styles.name, { color: b.color }]} numberOfLines={1}>{b.name.toUpperCase()}</Text>
      {defeated ? <Text testID="boss-defeated" selectable={false} style={styles.ko}>DEFEATED</Text> : <View style={styles.charge}>{Array.from({ length: BOSS_STRIKE_EVERY }, (_, i) => <Ionicons key={i} name="flash" size={12} color={i < charge ? colors.red : "rgba(255,255,255,0.22)"} />)}</View>}
      <View style={[styles.track, { borderColor: alpha(b.color, 0.5) }]}><View testID="boss-health" style={{ height: "100%", width: `${Math.max(0, (hp / max) * 100)}%`, backgroundColor: b.color }} /></View>
    </View>
    <Presence visible={!defeated} kind="zoom"><Animated.View style={{ transform: [{ translateY: hit.interpolate({ inputRange: [0, 1], outputRange: [0, -7] }) }, { scale: hit.interpolate({ inputRange: [0, 1], outputRange: [1, 1.1] }) }] }}>
      <Reanimated.View style={lite ? undefined : ({ animationName: { from: { transform: [{ translateY: -4 }, { rotate: "-3deg" }] }, to: { transform: [{ translateY: 4 }, { rotate: "3deg" }] } }, animationDuration: "1.4s", animationIterationCount: "infinite", animationDirection: "alternate", animationTimingFunction: "ease-in-out" } as any)}>
        <BossArt id={id} size={size} />
      </Reanimated.View>
    </Animated.View></Presence>
  </Rise>;
});

const styles = StyleSheet.create({
  wrap: { position: "absolute", left: 0, right: 0, alignItems: "center", gap: 4 },
  bar: { width: 250, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 14, backgroundColor: "rgba(6,9,18,0.86)", borderWidth: 1, borderBottomWidth: 3, borderColor: "rgba(160,200,255,0.25)", flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", rowGap: 4 },
  name: { fontSize: 11, letterSpacing: 1.5, fontFamily: fonts.arcade }, charge: { flexDirection: "row" }, ko: { color: colors.lime, fontSize: 11, letterSpacing: 1.5, fontFamily: fonts.arcade },
  track: { width: "100%", height: 8, borderRadius: 4, borderWidth: 1, overflow: "hidden", backgroundColor: "rgba(6,9,18,0.8)" },
});
