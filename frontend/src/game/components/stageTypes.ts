import type { MutableRefObject } from "react";
import type { Animated } from "react-native";
import type { SharedValue } from "react-native-reanimated";
import type { Note } from "@/src/game/types";
import type { Geo } from "./geometry";

// Everything the play field needs. The phone build draws with animated views; the browser build draws
// the same field on one canvas, reading the refs directly so no React work happens while notes fall.
export type StageFieldProps = {
  geo: Geo; w: number; h: number;
  notes: Note[]; resolved: MutableRefObject<Set<string>>; scan: MutableRefObject<number>;
  getTime: () => number; clock: SharedValue<number>; lookahead: number; beat: number;
  visibleNotes: Note[]; visibleWavy: Note[]; activeHold: Note | null;
  combo: MutableRefObject<number>; fever: boolean; feverSV: SharedValue<number>; rainbow: SharedValue<number>; charged: boolean;
  lite: boolean; fx: boolean; hidden: boolean; tint: string;
  flash: Animated.Value[]; burst: Animated.Value[];
  onHit: MutableRefObject<((lane: number, strong: boolean) => void) | null>;
};
