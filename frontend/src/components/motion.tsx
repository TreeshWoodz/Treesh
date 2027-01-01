// Shared motion + depth kit. Everything here runs as style animations/transitions (no per-frame JavaScript),
// and every moving part only changes transform/opacity so older phones stay smooth.
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useRef, useState } from "react";
import { Modal, Pressable as RNPressable, PressableProps, StyleProp, StyleSheet, Text, TextStyle, View, ViewProps, ViewStyle } from "react-native";
import Reanimated, { useReducedMotion } from "react-native-reanimated";

const AnimatedPressable = Reanimated.createAnimatedComponent(RNPressable);

const k = (opacity: number, y = 0, scale = 1, x = 0, rotate = "0deg") => ({ opacity, transform: [{ translateX: x }, { translateY: y }, { scale }, { rotate }] });
const IN = {
  rise: { "0%": k(0, 34, 0.94), "65%": k(1, -4, 1.01), "100%": k(1) },
  pop: { "0%": k(0, 0, 0.6), "60%": k(1, 0, 1.06), "100%": k(1) },
  drop: { "0%": k(0, -50), "65%": k(1, 5), "100%": k(1) },
  up: { "0%": k(0, 90), "70%": k(1, -6), "100%": k(1) },
  sheet: { "0%": k(0, 260), "75%": k(1, -8), "100%": k(1) },
  spin: { "0%": k(0, 0, 0.4, 70, "90deg"), "70%": k(1, 0, 1.05, -3, "-4deg"), "100%": k(1) },
  fade: { "0%": k(0), "100%": k(1) },
  zoom: { "0%": k(1), "100%": k(1) },
};
const OUT = {
  rise: { from: k(1), to: k(0, 20, 0.96) }, pop: { from: k(1), to: k(0, 0, 0.8) }, drop: { from: k(1), to: k(0, -50) }, up: { from: k(1), to: k(0, 90) },
  sheet: { from: k(1), to: k(0, 260) }, spin: { from: k(1), to: k(0, 0, 0.4, -70, "-90deg") }, fade: { from: k(1), to: k(0) }, zoom: { from: k(1), to: k(0, 0, 1.25) },
};
export type Motion = keyof typeof IN;
const enter = (kind: Motion, i = 0, ms = 420) => ({ animationName: IN[kind], animationDuration: `${ms}ms`, animationDelay: `${Math.min(i, 12) * 45}ms`, animationFillMode: "backwards", animationTimingFunction: "ease-out" }) as any;

// ---- Depth: a lit top edge, a shaded body and a solid lower lip, derived from each element's own colour ----
function isDark(c: unknown) {
  const s = String(c); let rgb: number[];
  if (s[0] === "#") { const h = s.length < 7 ? s.slice(1).split("").map(x => x + x).join("") : s.slice(1); rgb = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); if (h.length > 6 && parseInt(h.slice(6), 16) < 128) return true; }
  else { const m = (s.match(/[\d.]+/g) || []).map(Number); rgb = m; if ((m[3] ?? 1) < 0.5) return true; }
  return rgb[0] * 0.3 + rgb[1] * 0.59 + rgb[2] * 0.11 < 110;
}
function depthOf(f: ViewStyle): { style: ViewStyle; sheen: React.ReactNode } | null {
  if (!f.backgroundColor || f.backgroundColor === "transparent") return null;
  const dark = isDark(f.backgroundColor); const bw = Number(f.borderWidth ?? 0); const r = Number(f.borderRadius ?? 0);
  return {
    style: { borderTopWidth: Math.max(1, bw), borderTopColor: bw > 1 ? f.borderColor : dark ? "rgba(190,218,255,0.34)" : "rgba(255,255,255,0.8)", borderBottomWidth: bw + 3, borderBottomColor: dark ? "rgba(112,150,205,0.34)" : "rgba(60,20,0,0.38)" },
    sheen: <LinearGradient pointerEvents="none" colors={dark ? ["rgba(160,200,255,0.2)", "rgba(160,200,255,0.05)", "rgba(0,0,0,0.24)"] : ["rgba(255,255,255,0.5)", "rgba(255,255,255,0)", "rgba(80,20,0,0.16)"]} locations={[0, 0.45, 1]} style={[StyleSheet.absoluteFill, { borderRadius: Math.max(0, r - bw) }]} />,
  };
}

// Drop-in Pressable: sinks and springs back when pressed, has depth, and can rise in as item number `rise`.
// `still` opts out (modal backdrops); `flat` keeps the press motion but skips the depth (bare icons, rows).
type TapProps = Omit<PressableProps, "children"> & { children?: React.ReactNode; rise?: number; still?: boolean; flat?: boolean };
export function Pressable({ style, children, rise, still, flat, onPressIn, onPressOut, ...rest }: TapProps) {
  const [down, setDown] = useState(false);
  const reduced = useReducedMotion();
  const f = (StyleSheet.flatten(typeof style === "function" ? style({ pressed: false, hovered: false } as any) : style) || {}) as ViewStyle;
  if (still) return <RNPressable {...rest} style={f}>{children}</RNPressable>;
  const depth = flat ? null : depthOf(f);
  const base = Array.isArray(f.transform) ? f.transform : [];
  return <AnimatedPressable {...rest} onPressIn={e => { setDown(true); onPressIn?.(e); }} onPressOut={e => { setDown(false); onPressOut?.(e); }}
    style={[f, depth?.style, { transform: [...base, { translateY: down ? 3 : 0 }, { scale: down ? 0.95 : 1 }], transitionProperty: "transform", transitionDuration: down ? "70ms" : "220ms", transitionTimingFunction: "ease-out" } as any, rise !== undefined && !reduced && enter("rise", rise)]}>
    {depth?.sheen}{children}
  </AnimatedPressable>;
}

// A panel that animates in once. `depth` gives it the same lit surface as buttons.
export function Rise({ i = 0, kind = "rise", depth, style, children, ...rest }: ViewProps & { i?: number; kind?: Motion; depth?: boolean }) {
  const reduced = useReducedMotion();
  const d = depth ? depthOf((StyleSheet.flatten(style) || {}) as ViewStyle) : null;
  return <Reanimated.View {...rest} style={[style, d?.style, !reduced && enter(kind, i)]}>{d?.sheen}{children}</Reanimated.View>;
}

const EXIT_MS = 200;
// Keeps its content on screen long enough to animate out, showing what it last held.
export function Presence({ visible, kind = "pop", style, children, ...rest }: ViewProps & { visible: boolean; kind?: Motion }) {
  const [mounted, setMounted] = useState(visible);
  const held = useRef(children);
  if (visible) held.current = children;
  useEffect(() => { if (visible) { setMounted(true); return; } const t = setTimeout(() => setMounted(false), EXIT_MS); return () => clearTimeout(t); }, [visible]);
  if (!visible && !mounted) return null;
  const anim = visible ? enter(kind, 0, 360) : { animationName: OUT[kind], animationDuration: `${EXIT_MS}ms`, animationDelay: "0ms", animationFillMode: "both", animationTimingFunction: "ease-in" };
  return <Reanimated.View {...rest} pointerEvents={visible ? rest.pointerEvents : "none"} style={[style, anim as any]}>{held.current}</Reanimated.View>;
}

// Modal with a fading backdrop and content that pops (or slides) both in and out.
export function PopModal({ visible, kind = "pop", onRequestClose, children }: { visible: boolean; kind?: Motion; onRequestClose?: () => void; children: React.ReactNode }) {
  const [mounted, setMounted] = useState(visible);
  useEffect(() => { if (visible) { setMounted(true); return; } const t = setTimeout(() => setMounted(false), EXIT_MS + 20); return () => clearTimeout(t); }, [visible]);
  return <Modal visible={visible || mounted} transparent animationType="none" onRequestClose={onRequestClose}>
    <Presence visible={visible} kind="fade" style={[StyleSheet.absoluteFill, styles.backdrop]}><View /></Presence>
    <Presence visible={visible} kind={kind} style={StyleSheet.absoluteFill}>{children}</Presence>
  </Modal>;
}

// A band of light that crosses its parent every few seconds. The parent needs overflow: hidden.
export function Shine() {
  return <Reanimated.View pointerEvents="none" style={[styles.shine, { animationName: { "0%": { left: "-30%" }, "35%": { left: "130%" }, "100%": { left: "130%" } }, animationDuration: "3.6s", animationIterationCount: "infinite", animationTimingFunction: "ease-in-out" } as any]} />;
}

// Gentle endless pulse for the one thing on screen that wants attention.
export function Pulse({ on = true, style, children }: { on?: boolean; style?: StyleProp<ViewStyle>; children: React.ReactNode }) {
  return <Reanimated.View style={[style, on && ({ animationName: { from: { transform: [{ scale: 1 }] }, to: { transform: [{ scale: 1.05 }] } }, animationDuration: "0.7s", animationIterationCount: "infinite", animationDirection: "alternate", animationTimingFunction: "ease-in-out" } as any)]}>{children}</Reanimated.View>;
}

// Number that rolls to its new value.
export function CountUp({ value, style, testID }: { value: number; style?: StyleProp<TextStyle>; testID?: string }) {
  const [shown, setShown] = useState(value); const from = useRef(value);
  useEffect(() => {
    const a = from.current; if (a === value) return; const t0 = Date.now();
    const id = setInterval(() => { const p = Math.min(1, (Date.now() - t0) / 700); const v = Math.round(a + (value - a) * (1 - Math.pow(1 - p, 3))); from.current = v; setShown(v); if (p >= 1) clearInterval(id); }, 33);
    return () => clearInterval(id);
  }, [value]);
  return <Text testID={testID} style={style}>{shown.toLocaleString()}</Text>;
}

const styles = StyleSheet.create({
  backdrop: { backgroundColor: "rgba(3,6,13,0.8)" },
  shine: { position: "absolute", top: -20, bottom: -20, width: 34, backgroundColor: "rgba(255,255,255,0.45)", transform: [{ rotate: "18deg" }] },
});
