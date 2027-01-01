import { Pressable, Pulse } from "@/src/components/motion";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { BossArt } from "@/src/game/components/BossView";
import { BOSS_STARLITES, bossById, bossForSong, modMultiplier, MODS, POWERS, setLoadout, useLoadout } from "@/src/game/loadout";
import { stageById, WORLDS } from "@/src/game/tour";
import { alpha, colors, fonts } from "@/src/game/theme";

// Pre-song choices: one free power-up, stackable modifiers and an optional boss. Tour stages lock the last two.
export function LoadoutPicker({ songId }: { songId: string }) {
  const { power, mods, boss, stageId } = useLoadout();
  const stage = stageById(stageId);
  const foe = bossById(boss ?? bossForSong(songId));
  const locked = !!stage;
  return <View testID="loadout-picker" style={{ gap: 14 }}>
    {stage && <View testID="loadout-stage" style={[styles.stage, { borderColor: WORLDS[stage.world].color }]}><Ionicons name="planet" size={24} color={WORLDS[stage.world].color} /><View style={{ flex: 1 }}><Text style={styles.name}>{stage.name}</Text><Text style={styles.copy}>Earn {stage.goal} stars{stage.boss ? ` and defeat ${foe.name}` : ""} to clear it</Text></View></View>}

    <Text style={styles.label}>Power-up</Text>
    <View style={styles.grid}>{POWERS.map((p, i) => { const on = power === p.id; return <Pressable rise={i + 3} key={p.id} testID={`power-${p.id}`} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => setLoadout({ power: on ? null : p.id })} style={[styles.card, on && { borderColor: p.color, backgroundColor: alpha(p.color, 0.16) }]}>
      <Ionicons name={p.icon} size={24} color={p.color} /><View style={{ flex: 1 }}><Text style={styles.name}>{p.name}</Text><Text style={styles.copy}>{p.copy}</Text></View>
    </Pressable>; })}</View>

    <View style={styles.head}><Text style={styles.label}>Modifiers</Text><Text testID="modifier-multiplier" style={styles.mult}>Score ×{modMultiplier(mods).toFixed(2)}</Text></View>
    <View style={styles.grid}>{MODS.map((m, i) => { const on = mods.includes(m.id); return <Pressable rise={i + 6} key={m.id} testID={`mod-${m.id}`} accessibilityRole="button" accessibilityState={{ selected: on }} disabled={locked} onPress={() => setLoadout({ mods: on ? mods.filter(x => x !== m.id) : [...mods, m.id] })} style={[styles.card, on && styles.modOn, locked && !on && { opacity: 0.4 }]}>
      <Ionicons name={m.icon} size={22} color={on ? colors.gold : colors.text} /><View style={{ flex: 1 }}><Text style={styles.name}>{m.name} <Text style={{ color: colors.gold }}>+{Math.round(m.bonus * 100)}%</Text></Text><Text style={styles.copy}>{m.copy}</Text></View>
    </Pressable>; })}</View>

    {(!locked || boss) && <Pressable rise={10} testID="boss-toggle" accessibilityRole="switch" accessibilityState={{ checked: !!boss }} disabled={locked} onPress={() => setLoadout({ boss: boss ? null : foe.id })} style={[styles.boss, boss && { borderColor: foe.color, backgroundColor: foe.dark }]}>
      <Pulse on={!!boss}><BossArt id={foe.id} size={72} /></Pulse>
      <View style={{ flex: 1 }}><Text style={[styles.bossName, { color: foe.color }]}>{foe.name}</Text><Text style={styles.copy}>{boss ? `Every hit hurts it. Every third miss hits you back. Win +${BOSS_STARLITES} Starlites.` : "Turn this song into a boss battle"}</Text></View>
      <Ionicons name={boss ? "checkmark-circle" : "add-circle-outline"} size={30} color={foe.color} />
    </Pressable>}
  </View>;
}

const styles = StyleSheet.create({
  label: { color: colors.text, fontSize: 17, fontFamily: fonts.arcade }, head: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" }, mult: { color: colors.gold, fontSize: 15, fontFamily: fonts.arcade },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  card: { width: "47%", flexGrow: 1, minHeight: 72, flexDirection: "row", alignItems: "center", gap: 10, padding: 12, borderRadius: 18, borderWidth: 2, borderColor: "transparent", backgroundColor: "rgba(18,28,46,0.9)" },
  modOn: { borderColor: colors.gold, backgroundColor: "rgba(255,194,75,0.14)" },
  name: { color: colors.text, fontSize: 14, fontFamily: fonts.heavy }, copy: { color: "rgba(224,233,247,0.76)", fontSize: 12, lineHeight: 16, fontFamily: fonts.body, marginTop: 2 },
  boss: { flexDirection: "row", alignItems: "center", gap: 14, padding: 12, borderRadius: 22, borderWidth: 2, borderColor: "transparent", backgroundColor: "rgba(18,28,46,0.9)" }, bossName: { fontSize: 19, fontFamily: fonts.display },
  stage: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderRadius: 18, borderWidth: 2, backgroundColor: "rgba(18,28,46,0.9)" },
});
