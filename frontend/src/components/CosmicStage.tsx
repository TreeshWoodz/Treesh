// The world of Vocotap 2.0: a concert under an ember planet. The scenery is one static drawing;
// the only moving parts are a few light beams run by CSS-style animations (no per-frame JavaScript).
import { LinearGradient } from "expo-linear-gradient";
import React, { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import Reanimated from "react-native-reanimated";
import Svg, { Circle, ClipPath, Defs, Ellipse, G, LinearGradient as Grad, Path, RadialGradient, Rect, Stop } from "react-native-svg";
import { alpha } from "@/src/game/theme";

function rng(seed: number) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

const BEAMS = [
  { x: 0.06, from: "-34deg", to: "-14deg", c: "#45E6E0", d: "7s" },
  { x: 0.3, from: "12deg", to: "-16deg", c: "#FFC24B", d: "9s" },
  { x: 0.7, from: "-12deg", to: "18deg", c: "#FF5A5F", d: "8s" },
  { x: 0.94, from: "34deg", to: "12deg", c: "#45E6E0", d: "10s" },
];

// A row of fans: heads and raised arms as a single silhouette path.
function crowdPath(w: number, baseY: number, size: number, seed: number) {
  const r = rng(seed); let d = "";
  for (let x = -size; x < w + size; x += size * (0.9 + r() * 0.5)) {
    const y = baseY - r() * size * 0.5; const hr = size * 0.3;
    d += `M${x - hr},${y} a${hr},${hr} 0 1,0 ${hr * 2},0 a${hr},${hr} 0 1,0 ${-hr * 2},0 `;
    d += `M${x - size * 0.55},${y + size * 3} V${y + size * 0.75} Q${x - size * 0.5},${y + size * 0.35} ${x},${y + size * 0.35} Q${x + size * 0.5},${y + size * 0.35} ${x + size * 0.55},${y + size * 0.75} V${y + size * 3} Z `;
    if (r() > 0.45) { const s = r() > 0.5 ? 1 : -1; const ax = x + s * size * 0.45; d += `M${ax - size * 0.1},${y + size * 0.7} L${ax + s * size * 0.12},${y - size * 0.9} h${size * 0.2} L${ax + size * 0.14},${y + size * 0.7} Z `; }
  }
  return d;
}

type Props = { w: number; h: number; horizon: number; crowd?: boolean; beams?: boolean; dim?: number };

export const CosmicStage = React.memo(function CosmicStage({ w, h, horizon, crowd = false, beams = true, dim = 0 }: Props) {
  const wide = w > h;
  const pr = wide ? Math.min(h * 0.34, w * 0.24) : Math.min(w * 0.46, h * 0.25);
  const cx = w / 2; const cy = horizon;
  const stars = useMemo(() => { const r = rng(19); return Array.from({ length: wide ? 120 : 70 }, () => [r() * w, r() * horizon * 1.25, 0.4 + r() * 1.2, 0.25 + r() * 0.7]); }, [w, horizon, wide]);
  const size = wide ? 34 : 24;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.root]}>
      <Svg width={w} height={h} style={StyleSheet.absoluteFill}>
        <Defs>
          <Grad id="csSky" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#03060D" /><Stop offset="0.3" stopColor="#0A1D2E" /><Stop offset="0.55" stopColor="#123345" /><Stop offset="0.8" stopColor="#0A1522" /><Stop offset="1" stopColor="#060912" /></Grad>
          <RadialGradient id="csHalo" cx="50%" cy="50%" r="50%"><Stop offset="0.35" stopColor="#FF8A4C" stopOpacity={0.55} /><Stop offset="0.65" stopColor="#FF5A5F" stopOpacity={0.16} /><Stop offset="1" stopColor="#FF5A5F" stopOpacity={0} /></RadialGradient>
          <Grad id="csPlanet" x1="0.3" y1="0" x2="0.65" y2="1"><Stop offset="0" stopColor="#FFE0A3" /><Stop offset="0.28" stopColor="#FF9A55" /><Stop offset="0.6" stopColor="#C23B4B" /><Stop offset="1" stopColor="#1A1023" /></Grad>
          <Grad id="csRing" x1="0" y1="0" x2="1" y2="0"><Stop offset="0" stopColor="#45E6E0" stopOpacity={0.05} /><Stop offset="0.3" stopColor="#BFF6F2" stopOpacity={0.9} /><Stop offset="0.7" stopColor="#FFE0A3" stopOpacity={0.9} /><Stop offset="1" stopColor="#FF8A4C" stopOpacity={0.05} /></Grad>
          <ClipPath id="csClip"><Circle cx={cx} cy={cy} r={pr} /></ClipPath>
          <Grad id="csFloor" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#060912" stopOpacity={0} /><Stop offset="1" stopColor="#060912" stopOpacity={1} /></Grad>
        </Defs>
        <Rect x={0} y={0} width={w} height={h} fill="url(#csSky)" />
        {stars.map(([x, y, r, o], i) => <Circle key={i} cx={x} cy={y} r={r} fill={i % 7 ? "#DDEBFF" : "#FFD9A0"} opacity={o} />)}
        <Circle cx={cx} cy={cy} r={pr * 2.1} fill="url(#csHalo)" />
        <G transform={`rotate(-14 ${cx} ${cy})`}><Path d={`M${cx - pr * 1.75},${cy} A${pr * 1.75},${pr * 0.36} 0 0,1 ${cx + pr * 1.75},${cy}`} stroke="url(#csRing)" strokeWidth={pr * 0.045} fill="none" /></G>
        <Circle cx={cx} cy={cy} r={pr} fill="url(#csPlanet)" />
        <G clipPath="url(#csClip)">
          {[[-0.55, 0.1, 0.2], [-0.22, 0.05, 0.16], [0.02, 0.14, 0.14], [0.36, 0.07, 0.2], [0.6, 0.12, 0.22]].map(([y, t, o], i) => <Ellipse key={i} cx={cx + pr * 0.1} cy={cy + y * pr} rx={pr * 1.2} ry={pr * t} fill="#2A0F22" opacity={o} transform={`rotate(-14 ${cx} ${cy})`} />)}
          <Circle cx={cx - pr * 0.42} cy={cy - pr * 0.2} r={pr * 0.13} fill="#FFD08A" opacity={0.25} />
        </G>
        <G transform={`rotate(-14 ${cx} ${cy})`}><Path d={`M${cx - pr * 1.75},${cy} A${pr * 1.75},${pr * 0.36} 0 0,0 ${cx + pr * 1.75},${cy}`} stroke="url(#csRing)" strokeWidth={pr * 0.06} fill="none" /></G>
        <Circle cx={w * (wide ? 0.14 : 0.13)} cy={horizon * 0.5} r={pr * 0.13} fill="#8FB4C9" /><Circle cx={w * (wide ? 0.14 : 0.13) + pr * 0.05} cy={horizon * 0.5 + pr * 0.03} r={pr * 0.12} fill="#173247" />
        <Rect x={0} y={horizon} width={w} height={Math.max(1, h - horizon)} fill="url(#csFloor)" />
      </Svg>
      {beams && BEAMS.map((b, i) => (
        <Reanimated.View key={i} style={[styles.beam, { left: w * b.x - w * 0.09, width: w * 0.18, height: h * 0.72, animationName: { from: { transform: [{ rotate: b.from }], opacity: 0.35 }, to: { transform: [{ rotate: b.to }], opacity: 0.8 } }, animationDuration: b.d, animationIterationCount: "infinite", animationDirection: "alternate", animationTimingFunction: "ease-in-out" } as any]}>
          <LinearGradient colors={[alpha(b.c, 0.3), alpha(b.c, 0.06), alpha(b.c, 0)]} style={styles.beamFill} />
        </Reanimated.View>
      ))}
      {crowd && [[3.4, 1, 5, "#0D2231", "0.52s"], [1.9, 1.25, 23, "#050A12", "0.44s"]].map(([y, k, seed, fill, d]) => (
        <Reanimated.View key={String(seed)} style={[StyleSheet.absoluteFill, beams && ({ animationName: { from: { transform: [{ translateY: 5 }] }, to: { transform: [{ translateY: -size * 0.3 }] } }, animationDuration: d, animationIterationCount: "infinite", animationDirection: "alternate", animationTimingFunction: "ease-out" } as any)]}>
          <Svg width={w} height={h + 20}><Path d={crowdPath(w, h - size * Number(y), size * Number(k), Number(seed))} fill={String(fill)} /></Svg>
        </Reanimated.View>
      ))}
      {dim > 0 && <View style={[StyleSheet.absoluteFill, { backgroundColor: `rgba(6,9,18,${dim})` }]} />}
    </View>
  );
});

const styles = StyleSheet.create({
  root: { overflow: "hidden", backgroundColor: "#060912" },
  beam: { position: "absolute", top: -30, transformOrigin: "50% 0%" },
  beamFill: { flex: 1, borderBottomLeftRadius: 90, borderBottomRightRadius: 90 },
});
