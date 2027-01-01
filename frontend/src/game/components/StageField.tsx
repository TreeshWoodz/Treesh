// Play field for iOS/Android: UI-thread animated views. See StageField.web.tsx for the browser version.
import React from "react";
import { StyleSheet, View } from "react-native";
import Reanimated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import { laneColors } from "@/src/game/theme";
import { ActiveHoldBar, NotesLayer } from "./FallingNote";
import { BeatLines, Grid, LaneBursts, Receptors, StrikePulse } from "./Highway";
import { WavyLayer } from "./WavyNote";
import { Geo } from "./geometry";
import type { StageFieldProps } from "./stageTypes";

// Fans lining both sides of the highway, hopping on the beat. Two drawings move, not forty.
const CrowdBank = React.memo(function CrowdBank({ geo, w, clock, beat, offset }: { geo: Geo; w: number; clock: SharedValue<number>; beat: number; offset: number }) {
  const st = useAnimatedStyle(() => ({ transform: [{ translateY: -7 * Math.abs(Math.sin((clock.value / beat) * Math.PI + offset * 1.57)) }] }));
  const fans: React.ReactNode[] = [];
  for (let i = offset; i < 14; i += 2) for (const side of [-1, 1]) {
    const p = 0.16 + (i / 14) * 0.8; const persp = geo.pn + (1 - geo.pn) * p; const s = 20 * persp + 4;
    const x = geo.cx + side * (geo.hw / 2 * persp + s * 1.2); const y = geo.topY + geo.span * p;
    if (x < -s || x > w + s) continue;
    fans.push(<React.Fragment key={`${i}${side}`}><Circle cx={x} cy={y - s} r={s * 0.34} fill="#16384A" /><Path d={`M${x - s * 0.6},${y + s} V${y - s * 0.2} Q${x},${y - s * 0.95} ${x + s * 0.6},${y - s * 0.2} V${y + s} Z`} fill="#0D2432" /><Path d={`M${x + side * s * 0.5},${y} L${x + side * s * 0.75},${y - s * 1.9}`} stroke="#16384A" strokeWidth={s * 0.22} strokeLinecap="round" /><Circle cx={x + side * s * 0.75} cy={y - s * 2} r={s * 0.16} fill={laneColors[i % 4]} /></React.Fragment>);
  }
  return <Reanimated.View style={[StyleSheet.absoluteFill, st]}><Svg width={w} height={geo.bottomY + 80}>{fans}</Svg></Reanimated.View>;
});

export const StageField = React.memo(function StageField(p: StageFieldProps) {
  const { geo, w, h, clock, lookahead, beat, lite, fx } = p;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {!lite && <><CrowdBank geo={geo} w={w} clock={clock} beat={beat} offset={0} /><CrowdBank geo={geo} w={w} clock={clock} beat={beat} offset={1} /></>}
      <Grid geo={geo} w={w} h={h} tint={p.tint} fever={p.fever} />
      {!lite && <BeatLines beat={beat} clock={clock} lookahead={lookahead} geo={geo} fever={p.feverSV} max={10} />}
      {fx && <StrikePulse beat={beat} clock={clock} geo={geo} color={p.tint} />}
      <WavyLayer notes={p.visibleWavy} clock={clock} lookahead={lookahead} geo={geo} lite={lite} />
      <NotesLayer notes={p.visibleNotes} clock={clock} lookahead={lookahead} geo={geo} special={p.charged} rainbow={p.rainbow} hidden={p.hidden} />
      {p.activeHold && <ActiveHoldBar note={p.activeHold} clock={clock} lookahead={lookahead} geo={geo} />}
      <Receptors geo={geo} flash={p.flash} />
      <LaneBursts geo={geo} burst={p.burst} sparks={fx} />
    </View>
  );
});
