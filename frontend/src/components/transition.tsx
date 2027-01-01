// Screen changes: stage curtains sweep shut, the screen swaps behind them, then they sweep open.
// Use this `router` instead of expo-router's so every navigation gets the same in and out.
import { Href, router as base } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import { Image, StyleSheet, useWindowDimensions, View } from "react-native";
import Reanimated, { Easing, SharedValue, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from "react-native-reanimated";

const CLOSE_MS = 240;
const OPEN_MS = 340;
let sweep: ((swap: () => void) => void) | null = null;
const through = (swap: () => void) => (sweep ? sweep(swap) : swap());

// `onCovered` runs while the screen is hidden: clear state there so the old screen never flickers.
export const router = {
  push: (href: Href) => through(() => base.push(href)),
  replace: (href: Href, onCovered?: () => void) => through(() => { base.replace(href); onCovered?.(); }),
  back: (onCovered?: () => void) => through(() => { if (base.canGoBack()) base.back(); else base.replace("/"); onCovered?.(); }),
};

const PANELS = [{ c: "#FFC24B", s: 1.05 }, { c: "#FF5A5F", s: 1.2 }, { c: "#0B1626", s: 1.4 }];

function Panel({ p, color, speed, w, h }: { p: SharedValue<number>; color: string; speed: number; w: number; h: number }) {
  const width = w + h * 0.35; const unit = w + h * 0.3;
  const st = useAnimatedStyle(() => ({ transform: [{ translateX: (p.value - 1) * unit * speed }, { skewX: "-14deg" }] }));
  return <Reanimated.View style={[{ position: "absolute", top: 0, bottom: 0, left: (w - width) / 2, width, backgroundColor: color }, st]} />;
}

export function Curtain() {
  const { width, height } = useWindowDimensions();
  const reduced = useReducedMotion();
  const p = useSharedValue(0);
  const busy = useRef(false);
  const [on, setOn] = useState(false);
  useEffect(() => {
    sweep = swap => {
      if (busy.current) return; // a second tap mid-sweep must not open a second screen
      if (reduced) { swap(); return; }
      busy.current = true; setOn(true); p.value = 0;
      p.value = withTiming(1, { duration: CLOSE_MS, easing: Easing.out(Easing.cubic) });
      setTimeout(() => {
        swap();
        setTimeout(() => { p.value = withTiming(2, { duration: OPEN_MS, easing: Easing.inOut(Easing.cubic) }); busy.current = false; setTimeout(() => { if (!busy.current) setOn(false); }, OPEN_MS + 30); }, 90);
      }, CLOSE_MS + 20);
    };
    return () => { sweep = null; };
  }, [p, reduced]);
  const logo = useAnimatedStyle(() => { const d = Math.abs(p.value - 1); return { opacity: Math.max(0, 1 - d * 2.4), transform: [{ translateX: (p.value - 1) * 120 }, { scale: 1 - d * 0.3 }] }; });
  return <View testID="curtain" pointerEvents={on ? "auto" : "none"} style={[StyleSheet.absoluteFill, styles.root, { opacity: on ? 1 : 0 }]}>
    {PANELS.map(x => <Panel key={x.c} p={p} color={x.c} speed={x.s} w={width} h={height} />)}
    <Reanimated.View style={[StyleSheet.absoluteFill, styles.center, logo]}><Image source={require("../../assets/images/vocotap-logo-v2.png")} resizeMode="contain" style={{ width: 240, height: 114 }} /></Reanimated.View>
  </View>;
}

const styles = StyleSheet.create({ root: { overflow: "hidden", zIndex: 500 }, center: { alignItems: "center", justifyContent: "center" } });
