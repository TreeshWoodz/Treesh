// Play field for browsers: one canvas, one frame loop, pre-drawn sprites. Nothing here touches React
// state, so an older iPhone only pays for a few dozen image copies per frame.
import React, { useEffect, useRef } from "react";
import { StyleSheet, View } from "react-native";
import { alpha, laneColors } from "@/src/game/theme";
import type { Note } from "@/src/game/types";
import { Grid } from "./Highway";
import { laneFrac } from "./geometry";
import type { StageFieldProps } from "./stageTypes";

type Sprite = HTMLCanvasElement;
type Spark = { x: number; y: number; vx: number; vy: number; life: number; c: number };

function sprite(w: number, h: number, scale: number, draw: (c: CanvasRenderingContext2D) => void): Sprite {
  const el = document.createElement("canvas"); el.width = Math.ceil(w * scale); el.height = Math.ceil(h * scale);
  const c = el.getContext("2d")!; c.scale(scale, scale); draw(c); return el;
}
function pill(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}

const PAD = 16;
const GOLD = "#FFC24B";

function makeSprites(laneW: number, scale: number) {
  const nw = laneW * 0.84, nh = Math.max(22, Math.min(34, laneW * 0.3)), sw = laneW * 0.68;
  const glow = (color: string, size: number) => sprite(size, size, 1, c => { const g = c.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2); g.addColorStop(0, alpha(color, 0.75)); g.addColorStop(0.4, alpha(color, 0.25)); g.addColorStop(1, alpha(color, 0)); c.fillStyle = g; c.fillRect(0, 0, size, size); });
  const cap = (color: string) => sprite(nw + PAD * 2, nh + PAD * 2, scale, c => {
    c.fillStyle = alpha(color, 0.1); pill(c, PAD - 10, PAD - 10, nw + 20, nh + 20, nh / 2 + 10); c.fill();
    c.fillStyle = alpha(color, 0.2); pill(c, PAD - 5, PAD - 5, nw + 10, nh + 10, nh / 2 + 5); c.fill();
    c.fillStyle = "#04070E"; pill(c, PAD - 1.5, PAD - 0.5, nw + 3, nh + 4, nh / 2 + 1); c.fill();
    const g = c.createLinearGradient(0, PAD, 0, PAD + nh); g.addColorStop(0, "#FFFFFF"); g.addColorStop(0.22, color); g.addColorStop(0.7, color); g.addColorStop(1, alpha(color, 0.55));
    c.fillStyle = g; pill(c, PAD, PAD, nw, nh, nh / 2); c.fill();
    c.fillStyle = "rgba(4,7,14,0.72)"; pill(c, PAD + nw * 0.2, PAD + nh * 0.34, nw * 0.6, nh * 0.36, nh * 0.18); c.fill();
    c.fillStyle = "#FFFFFF"; pill(c, PAD + nw * 0.27, PAD + nh * 0.45, nw * 0.46, nh * 0.14, nh * 0.07); c.fill();
  });
  // Flick note: a diamond with a bold arrow.
  const flick = (color: string, rot: number) => sprite(sw + PAD * 2, sw + PAD * 2, scale, c => {
    const m = PAD + sw / 2; c.translate(m, m);
    for (const [s, fill] of [[1.2, alpha(color, 0.18)], [1.04, "#04070E"], [0.96, color]] as const) { c.save(); c.rotate(Math.PI / 4); const d = sw * 0.72 * s; c.fillStyle = fill; pill(c, -d / 2, -d / 2, d, d, d * 0.2); c.fill(); c.restore(); }
    c.rotate(rot); const a = sw * 0.24; c.strokeStyle = "#FFFFFF"; c.lineWidth = sw * 0.1; c.lineCap = "round"; c.lineJoin = "round";
    c.beginPath(); c.moveTo(0, a); c.lineTo(0, -a); c.moveTo(-a * 0.85, -a * 0.15); c.lineTo(0, -a); c.lineTo(a * 0.85, -a * 0.15); c.stroke();
  });
  // Fans: silhouette with a rim light and, for some, a glow stick.
  const fan = (v: number) => sprite(48, 84, scale, c => {
    c.fillStyle = "#1B4254"; c.beginPath(); c.arc(24, 38, 8.6, 0, 7); c.fill();
    c.fillStyle = "#0E2836"; c.beginPath(); c.arc(24, 39.4, 8, 0, 7); c.fill();
    const g = c.createLinearGradient(0, 46, 0, 84); g.addColorStop(0, "#133243"); g.addColorStop(1, "rgba(8,18,28,0)");
    c.fillStyle = g; c.beginPath(); c.moveTo(8, 84); c.lineTo(8, 60); c.quadraticCurveTo(10, 48, 24, 48); c.quadraticCurveTo(38, 48, 40, 60); c.lineTo(40, 84); c.fill();
    c.strokeStyle = "#1B4254"; c.lineWidth = 5; c.lineCap = "round";
    const arm = (x1: number, x2: number, y: number) => { c.beginPath(); c.moveTo(x1, 56); c.lineTo(x2, y); c.stroke(); };
    if (v !== 3) { arm(37, 42, 20); c.strokeStyle = laneColors[v]; c.lineWidth = 3.4; c.beginPath(); c.moveTo(42, 18); c.lineTo(44, 5); c.stroke(); c.strokeStyle = "#1B4254"; c.lineWidth = 5; }
    if (v >= 2) arm(11, 6, 20);
  });
  const fans = [0, 1, 2, 3].map(fan);
  const rot = { up: 0, left: -Math.PI / 2, right: Math.PI / 2 };
  return {
    nw, nh, sw, fans, fanFlip: fans.map(f => { const el = document.createElement("canvas"); el.width = f.width; el.height = f.height; const c = el.getContext("2d")!; c.scale(-1, 1); c.drawImage(f, -f.width, 0); return el; }),
    caps: laneColors.map(cap), goldCap: cap(GOLD),
    flicks: laneColors.map(color => ({ up: flick(color, rot.up), left: flick(color, rot.left), right: flick(color, rot.right) })),
    glows: laneColors.map(color => glow(color, 96)),
    ring: laneColors.map(color => sprite(120, 120, 1, c => { c.strokeStyle = color; c.lineWidth = 5; c.beginPath(); c.arc(60, 60, 54, 0, 7); c.stroke(); c.strokeStyle = "rgba(255,255,255,0.8)"; c.lineWidth = 1.5; c.stroke(); })),
    beam: [...laneColors, GOLD].map(color => sprite(120, 300, 1, c => { const g = c.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, alpha(color, 0.5)); g.addColorStop(1, alpha(color, 0)); c.fillStyle = g; c.beginPath(); c.moveTo(56, 0); c.lineTo(64, 0); c.lineTo(120, 300); c.lineTo(0, 300); c.fill(); })),
  };
}

export const StageField = React.memo(function StageField(props: StageFieldProps) {
  const host = useRef<any>(null);
  const latest = useRef(props);
  useEffect(() => { latest.current = props; }, [props]);
  const { geo, w, h, lite } = props;
  const skinKey = laneColors.join();

  useEffect(() => {
    const root = host.current as HTMLElement | null; if (!root) return;
    const canvas = document.createElement("canvas");
    const budget = lite ? 0.9e6 : 2.1e6; // pixels drawn per frame
    const dpr = Math.min(window.devicePixelRatio || 1, lite ? 1.5 : 2, Math.sqrt(budget / (w * h)));
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    canvas.style.cssText = `position:absolute;left:0;top:0;width:${w}px;height:${h}px;pointer-events:none`;
    root.appendChild(canvas);
    const c = canvas.getContext("2d")!;
    const S = makeSprites(geo.laneW, Math.min(2, Math.max(1, dpr)));
    const { cx, hw, topY, bottomY, span, laneW, pn } = geo;
    const persp = (p: number) => pn + (1 - pn) * p;
    const sparks: Spark[] = []; const rings = [9, 9, 9, 9];
    const fanSides = Math.min(5, Math.max(1, Math.round((w - hw) / 2 / 46)));
    let raf = 0, last = performance.now(), energy = 0, feverMix = 0;

    latest.current.onHit.current = (lane, strong) => {
      rings[lane] = 0;
      if (!latest.current.fx) return;
      const n = strong ? 12 : 7;
      for (let i = 0; i < n && sparks.length < 90; i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.1, v = 160 + Math.random() * 320; sparks.push({ x: cx + laneFrac(lane) * hw, y: bottomY, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, c: lane }); }
    };

    const quad = (x1: number, w1: number, y1: number, x2: number, w2: number, y2: number) => { c.beginPath(); c.moveTo(x1 - w1, y1); c.lineTo(x1 + w1, y1); c.lineTo(x2 + w2, y2); c.lineTo(x2 - w2, y2); c.closePath(); };
    const tail = (n: Note, head: number, end: number, live: boolean) => {
      const a = Math.min(1, Math.max(0, head)), b = Math.min(1, Math.max(0, end)); if (a <= b) return;
      const f = laneFrac(n.lane) * hw, pa = persp(a), pb = persp(b), tw = laneW * 0.19;
      c.fillStyle = alpha(laneColors[n.lane], live ? 0.85 : 0.38); quad(cx + f * pb, tw * pb, topY + span * b, cx + f * pa, tw * pa, topY + span * a); c.fill();
      c.fillStyle = live ? "rgba(255,255,255,0.8)" : "rgba(255,255,255,0.35)"; quad(cx + f * pb, tw * 0.28 * pb, topY + span * b, cx + f * pa, tw * 0.28 * pa, topY + span * a); c.fill();
    };
    const wave = (n: Note, t: number, la: number) => {
      const pts = n.path; if (!pts || pts.length < 2) return;
      const first = pts[0].t, dur = pts[pts.length - 1].t - first; const steps = lite ? 18 : 34;
      const xy: number[][] = []; let k = 0;
      for (let i = 0; i <= steps; i++) {
        const tt = first + (dur * i) / steps; const p = 1 - (tt - t) / la; if (p > 1.01 || p < 0) continue;
        while (k < pts.length - 2 && pts[k + 1].t < tt) k++;
        const f = Math.min(1, Math.max(0, (tt - pts[k].t) / Math.max(1e-4, pts[k + 1].t - pts[k].t))); const x = Math.max(0.04, Math.min(0.96, pts[k].x + (pts[k + 1].x - pts[k].x) * f));
        const s = persp(p); xy.push([cx + (x - 0.5) * hw * s, topY + span * p, s]);
      }
      if (xy.length < 2) return;
      const ribbon = (half: number, fill: string) => { c.beginPath(); xy.forEach(([x, y, s], i) => (i ? c.lineTo(x - half * s, y) : c.moveTo(x - half * s, y))); for (let i = xy.length - 1; i >= 0; i--) c.lineTo(xy[i][0] + half * xy[i][2], xy[i][1]); c.closePath(); c.fillStyle = fill; c.fill(); };
      const color = laneColors[n.lane];
      ribbon(laneW * 0.25, alpha(color, 0.22)); ribbon(laneW * 0.17, color); ribbon(laneW * 0.05, "#FFFFFF");
      const [x, y, s] = xy[0]; const r = laneW * 0.27 * s;
      if (t < n.time + 0.05) { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = "#FFFFFF"; c.beginPath(); c.arc(x, y, r * 0.6, 0, 7); c.fill(); }
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const P = latest.current; const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const t = P.getTime(), la = P.lookahead, beat = P.beat;
      energy += (Math.min(1, P.combo.current / 60) - energy) * dt * 3; feverMix += ((P.fever ? 1 : 0) - feverMix) * dt * 5;
      const phase = t / beat; const pulse = t > 0 ? Math.pow(1 - (phase - Math.floor(phase)), 2) : 0;
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);

      // Stage lamps sweep with the music and open up as the combo grows.
      if (!lite) {
        for (let i = 0; i < 6; i++) {
          const side = i % 2 ? 1 : -1; const x = cx + side * (w * 0.12 + Math.floor(i / 2) * w * 0.17);
          c.save(); c.translate(x, -20); c.rotate(-side * (0.1 + 0.28 * Math.sin(phase * 0.39 + i * 1.7)));
          c.globalAlpha = (0.16 + energy * 0.34 + feverMix * 0.3) * (0.7 + pulse * 0.3); const L = h * 0.75; c.drawImage(S.beam[P.fever ? 4 : i % 4], -w * 0.13, 0, w * 0.26, L); c.restore();
        }
        if (feverMix > 0.05) { // Overdrive: warp streaks rush out from the planet
          c.strokeStyle = GOLD; c.lineWidth = 1.5; c.globalAlpha = feverMix * 0.5; c.beginPath();
          for (let i = 0; i < 26; i++) { const a = i * 2.39996, d = ((i * 0.137 + t * 0.9) % 1) * Math.max(w, h) * 0.8 + 30, l = 12 + d * 0.14; const ca = Math.cos(a), sa = Math.sin(a); c.moveTo(cx + ca * d, topY + sa * d); c.lineTo(cx + ca * (d + l), topY + sa * (d + l)); }
          c.stroke();
        }
        c.globalAlpha = 1;
      }

      // The crowd rushes past both sides of the highway.
      const gap = lite ? beat : beat / 2; const firstRow = Math.ceil(t / gap);
      for (let k = Math.min(16, Math.floor(la / gap)); k >= 0; k--) {
        const idx = firstRow + k; const p = 1 - (idx * gap - t) / la; if (p < 0.08 || p > 1) continue;
        const s = persp(p), y = topY + span * p; c.globalAlpha = Math.min(1, (p - 0.08) * 6);
        for (let side = -1; side <= 1; side += 2) for (let j = 0; j < (lite ? 1 : fanSides); j++) {
          const v = (((idx * 7 + j * 5 + (side > 0 ? 2 : 0)) % 4) + 4) % 4; const fw = 46 * s * (w > 900 ? 1.6 : 1.15), fh = fw * 1.75;
          const x = cx + side * (hw * 0.5 * s + fw * (0.55 + j * 0.92)); if (x < -fw || x > w + fw) continue;
          const hop = Math.abs(Math.sin(phase * Math.PI + v)) * fh * (0.05 + energy * 0.2);
          c.drawImage((side > 0 ? S.fans : S.fanFlip)[v], x - fw / 2, y - fh * 0.62 - hop, fw, fh);
        }
      }
      c.globalAlpha = 1;

      // Beat lines
      const fb = Math.ceil(t / beat);
      for (let k = 0; k <= la / beat; k++) { const p = 1 - ((fb + k) * beat - t) / la; if (p < 0 || p > 1) continue; const half = (hw * persp(p)) / 2; c.fillStyle = `rgba(255,255,255,${((fb + k) % 4 === 0 ? 0.3 : 0.09) * Math.min(1, p * 4)})`; c.fillRect(cx - half, topY + span * p, half * 2, (fb + k) % 4 === 0 ? 2 : 1); }

      // Receptors
      for (let l = 0; l < 4; l++) {
        const v = (P.flash[l] as any).__getValue() as number; const x = cx + laneFrac(l) * hw; const col = laneColors[l];
        if (v > 0.02) { c.globalAlpha = v * 0.3; c.fillStyle = col; quad(cx + laneFrac(l) * hw * persp(0.35), laneW * 0.46 * persp(0.35), topY + span * 0.35, x, laneW * 0.48, bottomY); c.fill(); c.globalAlpha = 1; }
        const rw = laneW * (0.84 + v * 0.07), rh = S.nh + 4 + v * 4;
        c.fillStyle = "rgba(4,7,14,0.72)"; pill(c, x - rw / 2, bottomY - rh / 2, rw, rh, rh / 2); c.fill();
        if (v > 0.02) { c.globalAlpha = v * 0.8; c.fillStyle = col; c.fill(); c.globalAlpha = 1; }
        c.strokeStyle = col; c.lineWidth = 2 + pulse * 1.5; c.stroke();
      }

      // Notes, far to near
      const N = P.notes, from = P.scan.current; let end = from; while (end < N.length && N[end].time - t <= la) end++;
      for (let i = Math.max(0, from - 12); i < end; i++) { const n = N[i]; if (n.type === "wavy" && t <= n.time + (n.duration || 0.4) + 0.05) wave(n, t, la); }
      if (P.activeHold && P.activeHold.type !== "wavy") { const n = P.activeHold; tail(n, 1, 1 - (n.time + (n.duration || 0.4) - t) / la, true); }
      for (let i = end - 1; i >= from; i--) {
        const n = N[i]; if (n.type === "wavy" || P.resolved.current.has(n.id)) continue;
        const p = 1 - (n.time - t) / la; if (p > 1.16) continue;
        const s = persp(Math.min(1.1, p)), x = cx + laneFrac(n.lane) * hw * s, y = topY + span * Math.min(1.1, p);
        let o = p < 0.06 ? p / 0.06 : p > 1 ? 1 - (p - 1) / 0.16 : 1; if (P.hidden) o *= Math.max(0, Math.min(1, (0.78 - p) / 0.2));
        if (n.type === "hold") tail(n, p, 1 - (n.time + (n.duration || 0.4) - t) / la, false);
        if (o <= 0) continue; c.globalAlpha = o;
        if (n.type === "swipe" && n.dir) { const d = (S.sw + PAD * 2) * s; c.drawImage(S.flicks[n.lane][n.dir], x - d / 2, y - d / 2, d, d); }
        else { const dw = (S.nw + PAD * 2) * s, dh = (S.nh + PAD * 2) * s; c.drawImage(P.fever ? S.goldCap : S.caps[n.lane], x - dw / 2, y - dh / 2, dw, dh); }
        c.globalAlpha = 1;
      }

      // Hits: glow, shock ring, sparks
      c.globalCompositeOperation = "lighter";
      for (let l = 0; l < 4; l++) { if (rings[l] > 1) continue; rings[l] += dt * 2.8; const r = Math.min(1, rings[l]), x = cx + laneFrac(l) * hw; c.globalAlpha = 1 - r; const d = laneW * (0.7 + r * 1.3); c.drawImage(S.ring[l], x - d / 2, bottomY - d * 0.22, d, d * 0.44); const g = laneW * 1.9; c.drawImage(S.glows[l], x - g / 2, bottomY - g / 2, g, g); }
      for (let i = sparks.length - 1; i >= 0; i--) { const q = sparks[i]; q.life -= dt * 2; if (q.life <= 0) { sparks[i] = sparks[sparks.length - 1]; sparks.pop(); continue; } q.vy += 620 * dt; q.x += q.vx * dt; q.y += q.vy * dt; c.globalAlpha = q.life; c.fillStyle = i % 3 ? laneColors[q.c] : "#FFFFFF"; const z = 2 + q.life * 3; c.fillRect(q.x - z / 2, q.y - z / 2, z, z); }
      c.globalCompositeOperation = "source-over"; c.globalAlpha = 1;
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); canvas.remove(); };
  }, [geo, w, h, lite, skinKey]);

  return <View pointerEvents="none" style={StyleSheet.absoluteFill}>
    <Grid geo={geo} w={w} h={h} tint={props.tint} fever={props.fever} />
    <View ref={host} testID="stage-canvas" style={StyleSheet.absoluteFill} />
  </View>;
});
