import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Image, Platform, StyleSheet, View } from "react-native";
import { CosmicStage } from "@/src/components/CosmicStage";
import { HighwayScene } from "@/src/components/HighwayScene";
import { colors } from "@/src/game/theme";

// Studio-style backdrop: the song's cover art as a soft, statically blurred wash behind the highway,
// darkened by a vertical scrim + side vignette so notes always stay legible. No spinning disc.
export const Backdrop = React.memo(function Backdrop({ coverArt, grayscale, theme, w, h, horizon, lite }: { lite: boolean; coverArt?: string | number; grayscale: boolean; theme: string; w: number; h: number; horizon: number }) {
  const scene = theme !== "classic";
  const src = coverArt ? (typeof coverArt === "number" ? coverArt : { uri: coverArt }) : null;
  return (
    <View testID={`gameplay-theme-${theme}`} style={[StyleSheet.absoluteFill, { backgroundColor: colors.bg }]}>
      {scene && <HighwayScene theme={theme} w={w} h={h} horizon={horizon} />}
      {!scene && <CosmicStage w={w} h={h} horizon={horizon} beams={!lite && Platform.OS !== "web"} />}
      {src && !lite && <Image testID="gameplay-cover-backdrop" source={src} blurRadius={scene ? 28 : 22} style={[styles.cover, { opacity: grayscale ? 0.1 : 0.16 }]} resizeMode="cover" />}
      <LinearGradient pointerEvents="none" colors={scene ? ["rgba(6,9,18,0.05)", "rgba(6,9,18,0.35)", "rgba(6,9,18,0.88)", colors.bg] : ["rgba(6,9,18,0)", "rgba(6,9,18,0.1)", "rgba(6,9,18,0.5)", colors.bg]} locations={[0, 0.42, 0.8, 1]} style={StyleSheet.absoluteFill} />
      <LinearGradient pointerEvents="none" start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} colors={["rgba(6,9,18,0.45)", "rgba(6,9,18,0)", "rgba(6,9,18,0)", "rgba(6,9,18,0.45)"]} locations={[0, 0.2, 0.8, 1]} style={StyleSheet.absoluteFill} />
    </View>
  );
});

const styles = StyleSheet.create({
  cover: { ...StyleSheet.absoluteFillObject, width: "100%", height: "100%", transform: [{ scale: 1.18 }] },
});
