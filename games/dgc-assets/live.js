'use strict';
/* DGC living characters. One WebGL puppet renderer shared by every canvas.lv: 3D relief, joints, jaw, eyes, lip-sync */
/* rig: h head [x,y,r,neckX,neckY] (hs = several), m mouth [x,y,halfW,halfH], e eyes [x1,y1,x2,y2,r], a arms / l legs [fromX,fromY,toX,toY,r], c cloth [y0,y1], s size next to the idle pose */
const RIGS = {
  sp_hush: { h: [0.46, 0.078, 0.062, 0.46, 0.14], a: [[0.14, 0.18, 0.1, 0.6, 0.05], [0.84, 0.18, 0.88, 0.6, 0.05]], l: [[0.33, 0.5, 0.26, 0.99, 0.06], [0.62, 0.5, 0.7, 0.99, 0.06]] },
  po_hush_w: { s: 0.92, h: [0.58, 0.14, 0.07, 0.55, 0.22], a: [[0.3, 0.27, 0.15, 0.05, 0.08], [0.72, 0.27, 0.85, 0.05, 0.08]] },
  po_hush_a: { s: 1.12, h: [0.41, 0.14, 0.09, 0.42, 0.24], a: [[0.62, 0.36, 0.22, 0.5, 0.13], [0.68, 0.28, 0.76, 0.52, 0.06]] },
  po_hush_h: { s: 0.94, h: [0.2, 0.085, 0.07, 0.27, 0.17], a: [[0.55, 0.22, 0.95, 0.44, 0.07]] },
  jh_hush: { m: [0.5, 0.69, 0.3, 0.14], e: [0.31, 0.34, 0.71, 0.35, 0.09], h: [0.5, 0.45, 0.4, 0.5, 0.93] },
  sp_bride: { h: [0.4, 0.085, 0.065, 0.42, 0.155], m: [0.39, 0.112, 0.05, 0.007], a: [[0.3, 0.25, 0.08, 0.52, 0.06], [0.66, 0.23, 0.92, 0.52, 0.06]], c: [0.45, 1] },
  po_bride_w: { s: 0.98, h: [0.47, 0.17, 0.08, 0.47, 0.26], a: [[0.36, 0.31, 0.02, 0.38, 0.05], [0.6, 0.31, 0.97, 0.34, 0.05]], c: [0.45, 1] },
  po_bride_a: { s: 1.06, h: [0.5, 0.13, 0.1, 0.5, 0.28], m: [0.53, 0.195, 0.055, 0.04], a: [[0.32, 0.25, 0.1, 0.32, 0.09], [0.7, 0.25, 0.88, 0.3, 0.09]], c: [0.5, 1] },
  po_bride_h: { s: 0.98, h: [0.77, 0.16, 0.1, 0.58, 0.15], c: [0.5, 1] },
  jh_bride: { m: [0.545, 0.65, 0.13, 0.13], h: [0.52, 0.45, 0.36, 0.52, 0.92] },
  sp_teacher: { h: [0.6, 0.1, 0.075, 0.48, 0.165], m: [0.6, 0.127, 0.11, 0.012], e: [0.5, 0.095, 0.67, 0.08, 0.013], a: [[0.2, 0.2, 0.08, 0.56, 0.05], [0.8, 0.23, 0.9, 0.34, 0.05]], c: [0.5, 0.8] },
  po_teacher_w: { s: 1.12, h: [0.62, 0.2, 0.075, 0.53, 0.265], m: [0.64, 0.225, 0.1, 0.012], e: [0.55, 0.195, 0.7, 0.185, 0.013], a: [[0.22, 0.29, 0.25, 0.04, 0.08]], c: [0.55, 0.82] },
  po_teacher_a: { s: 1.1, h: [0.47, 0.17, 0.1, 0.42, 0.3], m: [0.46, 0.245, 0.07, 0.04], e: [0.38, 0.17, 0.53, 0.165, 0.018], a: [[0.3, 0.34, 0.75, 0.82, 0.1]] },
  po_teacher_h: { s: 0.98, h: [0.53, 0.08, 0.07, 0.53, 0.17], c: [0.5, 0.85] },
  jh_teacher: { m: [0.5, 0.71, 0.14, 0.12], e: [0.39, 0.42, 0.61, 0.42, 0.06], h: [0.5, 0.45, 0.36, 0.5, 0.92] },
  sp_bestie: { h: [0.43, 0.15, 0.11, 0.42, 0.26], m: [0.43, 0.207, 0.13, 0.022], e: [0.34, 0.157, 0.52, 0.157, 0.014], a: [[0.12, 0.3, 0.3, 0.44, 0.06], [0.9, 0.3, 0.62, 0.3, 0.06]] },
  po_bestie_w: { s: 0.88, h: [0.45, 0.18, 0.14, 0.45, 0.32], m: [0.45, 0.255, 0.055, 0.024], e: [0.41, 0.197, 0.5, 0.197, 0.016], a: [[0.7, 0.35, 0.96, 0.45, 0.08]] },
  po_bestie_a: { s: 1, h: [0.49, 0.2, 0.17, 0.49, 0.38], m: [0.49, 0.29, 0.055, 0.04], e: [0.45, 0.215, 0.54, 0.215, 0.02], a: [[0.35, 0.36, 0.08, 0.45, 0.12], [0.65, 0.36, 0.92, 0.45, 0.12]] },
  po_bestie_h: { s: 0.98, h: [0.42, 0.14, 0.12, 0.42, 0.25], a: [[0.78, 0.3, 0.66, 0.41, 0.07]] },
  jh_bestie: { m: [0.51, 0.79, 0.16, 0.12], e: [0.41, 0.39, 0.63, 0.39, 0.05], h: [0.5, 0.5, 0.42, 0.51, 0.98] },
  baby_sprite: { s: 0.66, h: [0.5, 0.22, 0.2, 0.5, 0.41], m: [0.49, 0.335, 0.09, 0.012], e: [0.38, 0.245, 0.6, 0.245, 0.03], a: [[0.16, 0.48, 0.22, 0.78, 0.09], [0.84, 0.48, 0.78, 0.78, 0.09]], l: [[0.25, 0.8, 0.2, 0.98, 0.09], [0.75, 0.8, 0.8, 0.98, 0.09]] },
  po_baby_w: { s: 0.8, h: [0.5, 0.22, 0.15, 0.5, 0.36], e: [0.41, 0.25, 0.58, 0.25, 0.022], a: [[0.26, 0.4, 0.2, 0.04, 0.12], [0.8, 0.4, 0.9, 0.22, 0.09]], l: [[0.32, 0.74, 0.3, 0.99, 0.09], [0.66, 0.74, 0.7, 0.99, 0.09]] },
  po_baby_a: { s: 0.86, h: [0.5, 0.23, 0.19, 0.5, 0.43], m: [0.51, 0.375, 0.07, 0.04], e: [0.42, 0.275, 0.59, 0.275, 0.026], a: [[0.28, 0.5, 0.1, 0.4, 0.12], [0.72, 0.5, 0.9, 0.4, 0.12]] },
  po_baby_h: { s: 0.7, h: [0.5, 0.22, 0.18, 0.5, 0.41], m: [0.5, 0.355, 0.07, 0.022], a: [[0.22, 0.42, 0.11, 0.18, 0.09], [0.78, 0.42, 0.88, 0.18, 0.09]] },
  jh_baby: { m: [0.5, 0.66, 0.19, 0.19], e: [0.38, 0.325, 0.66, 0.325, 0.07], h: [0.5, 0.45, 0.4, 0.5, 0.9] },
  bba_crawl_0: { s: 0.5, h: [0.76, 0.27, 0.27, 0.66, 0.42], e: [0.7, 0.29, 0.85, 0.24, 0.04], a: [[0.72, 0.52, 0.95, 0.62, 0.12], [0.58, 0.55, 0.65, 0.94, 0.13]] },
  bba_crawl_1: { s: 0.5, h: [0.76, 0.27, 0.27, 0.66, 0.42], e: [0.7, 0.29, 0.85, 0.24, 0.04], a: [[0.58, 0.55, 0.65, 0.94, 0.13]] },
  sp_thane: { h: [0.6, 0.095, 0.075, 0.6, 0.17], m: [0.6, 0.148, 0.05, 0.007], e: [0.55, 0.107, 0.65, 0.107, 0.01], a: [[0.4, 0.3, 0.2, 0.2, 0.1], [0.84, 0.22, 0.92, 0.5, 0.06]], c: [0.42, 0.74] },
  po_thane_w: { s: 0.97, h: [0.49, 0.12, 0.075, 0.49, 0.21], e: [0.46, 0.135, 0.53, 0.135, 0.012], a: [[0.36, 0.26, 0.1, 0.13, 0.09], [0.64, 0.26, 0.88, 0.13, 0.09]], c: [0.4, 0.68] },
  po_thane_a: { s: 1.08, h: [0.54, 0.12, 0.08, 0.53, 0.21], e: [0.51, 0.14, 0.58, 0.14, 0.013], a: [[0.47, 0.3, 0.32, 0.22, 0.17], [0.72, 0.28, 0.96, 0.38, 0.06]], c: [0.42, 0.75] },
  po_thane_h: { s: 1, h: [0.08, 0.2, 0.08, 0.17, 0.28], a: [[0.2, 0.33, 0.3, 0.17, 0.06]] },
  jh_thane: { m: [0.53, 0.66, 0.16, 0.2], e: [0.4, 0.24, 0.62, 0.24, 0.05], h: [0.5, 0.4, 0.34, 0.52, 0.92] },
  sp_lash: { s: 1.05, h: [0.5, 0.14, 0.09, 0.5, 0.235], m: [0.52, 0.195, 0.065, 0.026], e: [0.44, 0.137, 0.57, 0.137, 0.014], a: [[0.36, 0.31, 0.12, 0.33, 0.09], [0.68, 0.31, 0.9, 0.22, 0.07]], l: [[0.42, 0.52, 0.35, 0.82, 0.07], [0.56, 0.52, 0.55, 0.99, 0.06]] },
  po_lash_i: { h: [0.52, 0.13, 0.085, 0.52, 0.21], m: [0.53, 0.165, 0.075, 0.008], e: [0.45, 0.127, 0.6, 0.127, 0.013], a: [[0.74, 0.29, 0.92, 0.23, 0.06]], l: [[0.4, 0.5, 0.52, 0.99, 0.06], [0.64, 0.5, 0.6, 0.99, 0.06]] },
  po_lash_w: { h: [0.42, 0.13, 0.085, 0.43, 0.225], m: [0.43, 0.175, 0.055, 0.012], e: [0.37, 0.137, 0.49, 0.137, 0.013], a: [[0.66, 0.29, 0.86, 0.05, 0.08]] },
  po_lash_h: { h: [0.5, 0.11, 0.085, 0.5, 0.225], m: [0.5, 0.172, 0.05, 0.02] },
  jh_lash: { m: [0.5, 0.69, 0.14, 0.18], e: [0.35, 0.32, 0.66, 0.32, 0.075], h: [0.5, 0.48, 0.4, 0.5, 0.95] },
  g_lacy: { h: [0.42, 0.21, 0.16, 0.45, 0.4], m: [0.34, 0.305, 0.055, 0.01], e: [0.29, 0.255, 0.42, 0.245, 0.016], a: [[0.76, 0.76, 0.73, 0.55, 0.09]] },
  g_tea: { h: [0.47, 0.19, 0.17, 0.48, 0.37], m: [0.46, 0.255, 0.065, 0.01], e: [0.38, 0.187, 0.52, 0.177, 0.018], a: [[0.22, 0.52, 0.15, 0.4, 0.08]] },
  g_nyx: { h: [0.42, 0.16, 0.14, 0.42, 0.31], m: [0.41, 0.275, 0.065, 0.026], a: [[0.5, 0.48, 0.75, 0.41, 0.1]] },
  hush_back: { h: [0.5, 0.25, 0.07, 0.5, 0.34] }, hush_turn: { h: [0.44, 0.24, 0.07, 0.48, 0.34] }, hush_front: { h: [0.5, 0.24, 0.07, 0.5, 0.33] }, hush_scare: { h: [0.52, 0.5, 0.4, 0.5, 0.95], m: [0.5, 0.74, 0.2, 0.05] },
  bride_far: { h: [0.52, 0.31, 0.055, 0.52, 0.38] }, bride_close: { h: [0.46, 0.21, 0.1, 0.47, 0.35] }, bride_scare: { h: [0.5, 0.45, 0.32, 0.5, 0.95], m: [0.53, 0.67, 0.13, 0.13] },
  teacher_face: {}, teacher_b0: { h: [0.48, 0.38, 0.06, 0.5, 0.44] }, teacher_bw0: { h: [0.48, 0.38, 0.06, 0.5, 0.44] }, teacher_b2: { h: [0.48, 0.38, 0.06, 0.5, 0.44] }, teacher_bw2: { h: [0.48, 0.38, 0.06, 0.5, 0.44] }, teacher_b4: { h: [0.48, 0.38, 0.06, 0.5, 0.44] }, teacher_bw4: { h: [0.48, 0.38, 0.06, 0.5, 0.44] },
  teacher_p0: { h: [0.5, 0.37, 0.06, 0.5, 0.44] }, teacher_p2: { h: [0.5, 0.37, 0.06, 0.5, 0.44] }, teacher_p4: { h: [0.5, 0.37, 0.06, 0.5, 0.44] }, teacher_f0: { h: [0.52, 0.39, 0.06, 0.52, 0.46] }, teacher_f1: { h: [0.52, 0.39, 0.06, 0.52, 0.46] }, teacher_f2: { h: [0.52, 0.39, 0.06, 0.52, 0.46] }, teacher_f3: { h: [0.52, 0.38, 0.06, 0.52, 0.46] }, teacher_f4: { h: [0.51, 0.36, 0.07, 0.51, 0.45] },
  teacher_scare: { h: [0.42, 0.5, 0.2, 0.42, 0.78], e: [0.365, 0.495, 0.465, 0.495, 0.03] },
  be_idle: { h: [0.5, 0.27, 0.12, 0.5, 0.42] }, be_twerk: { h: [0.51, 0.23, 0.12, 0.51, 0.38] }, be_rage: { h: [0.5, 0.24, 0.12, 0.5, 0.4] }, be_rage2: { h: [0.46, 0.22, 0.14, 0.46, 0.42] }, be_hex: { h: [0.5, 0.27, 0.12, 0.5, 0.42] }, be_money: { h: [0.5, 0.27, 0.12, 0.5, 0.42] }, be_gun: { h: [0.5, 0.27, 0.12, 0.5, 0.42] }, be_cover: { h: [0.48, 0.28, 0.1, 0.48, 0.4] },
  be_face: { h: [0.45, 0.5, 0.42, 0.5, 1], m: [0.42, 0.74, 0.17, 0.09], e: [0.29, 0.43, 0.67, 0.44, 0.1] }, be_blink: { h: [0.45, 0.5, 0.42, 0.5, 1], m: [0.42, 0.74, 0.17, 0.09] }, be_scare: { h: [0.52, 0.5, 0.42, 0.5, 1], m: [0.52, 0.72, 0.15, 0.18], e: [0.36, 0.3, 0.67, 0.31, 0.09] },
  bestie_art: { h: [0.5, 0.36, 0.17, 0.5, 0.56], m: [0.5, 0.46, 0.13, 0.03], e: [0.42, 0.35, 0.6, 0.35, 0.02] },
  bestie_face: { h: [0.5, 0.5, 0.42, 0.5, 1], m: [0.53, 0.72, 0.16, 0.06], e: [0.36, 0.37, 0.66, 0.37, 0.05] },
  thane_idle: { h: [0.5, 0.2, 0.08, 0.5, 0.31] }, thane_idle1: { h: [0.5, 0.2, 0.08, 0.5, 0.31] }, thane_cast: { h: [0.5, 0.2, 0.09, 0.5, 0.33] }, thane_cast1: { h: [0.5, 0.2, 0.09, 0.5, 0.33] }, thane_m1: { h: [0.46, 0.2, 0.12, 0.45, 0.4] }, thane_m1b: { h: [0.46, 0.2, 0.12, 0.45, 0.4] }, thane_m2: { h: [0.48, 0.18, 0.13, 0.48, 0.4] },
  thane_face: { h: [0.48, 0.5, 0.4, 0.5, 1], e: [0.33, 0.4, 0.61, 0.4, 0.05], m: [0.48, 0.74, 0.12, 0.03] }, thane_scare: { h: [0.5, 0.45, 0.4, 0.5, 1], m: [0.53, 0.63, 0.15, 0.18], e: [0.38, 0.24, 0.68, 0.24, 0.05] },
  bb_parents_w0: { hs: [[0.47, 0.37, 0.06, 0.47, 0.45], [0.58, 0.41, 0.055, 0.58, 0.48]] }, bb_parents_w1: { hs: [[0.47, 0.37, 0.06, 0.47, 0.45], [0.58, 0.41, 0.055, 0.58, 0.48]] },
  st_n4: { h: [0.74, 0.14, 0.09, 0.74, 0.28] }, st_s1: { h: [0.52, 0.28, 0.11, 0.52, 0.43] }, st_s3: { h: [0.5, 0.4, 0.2, 0.5, 0.75] }, st_s4: { hs: [[0.51, 0.28, 0.13, 0.55, 0.48], [0.3, 0.62, 0.12, 0.32, 0.8]] }, st_l1: { h: [0.42, 0.32, 0.14, 0.42, 0.5] }, st_l2: { h: [0.5, 0.22, 0.17, 0.5, 0.45] }, st_d2: { h: [0.49, 0.35, 0.13, 0.48, 0.52] }, st_y2: { h: [0.5, 0.5, 0.11, 0.5, 0.64] }, st_y4: { h: [0.55, 0.45, 0.1, 0.55, 0.58] },
  st_i1: { h: [0.46, 0.35, 0.11, 0.48, 0.5] }, st_i3: { h: [0.5, 0.33, 0.12, 0.5, 0.48] }, st_i4: { h: [0.51, 0.24, 0.11, 0.51, 0.4] }, st_b2: { h: [0.58, 0.45, 0.14, 0.58, 0.65] }, mv_host: { h: [0.52, 0.27, 0.1, 0.52, 0.4] }, mv_car: { h: [0.65, 0.42, 0.1, 0.65, 0.56] }, closet_look: { h: [0.51, 0.47, 0.1, 0.51, 0.62] }, key_art: { h: [0.5, 0.33, 0.06, 0.5, 0.41] }, bed_awake: { h: [0.49, 0.32, 0.09, 0.49, 0.47] },
  mv_table2: { hs: [[0.19, 0.38, 0.08, 0.19, 0.5], [0.3, 0.38, 0.07, 0.3, 0.48], [0.39, 0.36, 0.06, 0.39, 0.44], [0.51, 0.3, 0.07, 0.51, 0.4], [0.61, 0.33, 0.07, 0.61, 0.43], [0.72, 0.38, 0.07, 0.72, 0.47], [0.87, 0.28, 0.08, 0.86, 0.4]] },
  baby_face: { h: [0.5, 0.5, 0.4, 0.5, 1] }, baby_scare_parents: { hs: [[0.32, 0.6, 0.13, 0.32, 0.78], [0.72, 0.65, 0.13, 0.72, 0.8]] }, teacher_face0: {}
};
const EASE = { lin: u => u, in: u => u * u * u, out: u => 1 - Math.pow(1 - u, 3), io: u => u * u * (3 - 2 * u), back: u => { const c = 2.2, v = u - 1; return 1 + (c + 1) * v * v * v + c * v * v; }, snap: u => Math.min(1, u * 3) };
const hsh = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; }, sst = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a || 1e-6))); return t * t * (3 - 2 * t); };
const wob = (t, s) => Math.sin(t * 1.3 + s) * 0.5 + Math.sin(t * 2.17 + s * 2.3) * 0.3 + Math.sin(t * 3.71 + s * 1.7) * 0.2;

/* each killer moves in their own way */
const IDLE = {
  hush(p, t, a) { const c = t * 0.42 + a.seed, q = Math.floor(c), f = c - q, k = sst(0, 0.05, f), A = hsh(q - 1), B = hsh(q); p.head += (A + (B - A) * k) * 0.34; p.turn += (hsh(q + 40) + (hsh(q + 41) - hsh(q + 40)) * k) * 0.55; if (f < 0.14) p.head += hsh(t * 60) * 0.07; p.arm[0] += Math.sin(t * 0.7) * 0.03 + (hsh(Math.floor(t * 14)) > 0.86 ? 0.05 : 0); p.arm[1] -= Math.sin(t * 0.6) * 0.03; p.br *= 0.6; p.lean += Math.sin(t * 0.5) * 0.012; },
  bride(p, t) { p.fy += Math.sin(t * 1.1) * 0.014; p.head += Math.sin(t * 0.72) * 0.24 + Math.sin(t * 1.9) * 0.05; p.turn += Math.sin(t * 0.5) * 0.4; p.arm[0] += Math.sin(t * 0.9) * 0.16; p.arm[1] += Math.sin(t * 0.9 + 1.2) * 0.16; p.cl *= 2; p.sway += Math.sin(t * 0.8) * 0.02; p.lean += Math.sin(t * 0.6) * 0.02; },
  teacher(p, t, a) { const c = t * 0.5 + a.seed, q = Math.floor(c), f = c - q; p.head += hsh(q) * 0.2 * sst(0, 0.2, f) + hsh(q - 1) * 0.2 * (1 - sst(0, 0.2, f)); p.turn += Math.sin(t * 0.7) * 0.35; const tk = (t * 1.1) % 1; p.arm[1] += tk < 0.16 ? Math.sin(tk / 0.16 * Math.PI) * 0.28 : 0; p.arm[0] += Math.sin(t * 1.3) * 0.04; if (hsh(Math.floor(t * 9)) > 0.93) { p.head += hsh(t * 70) * 0.3; p.jx += hsh(t * 50) * 0.01; } p.open += 0.25 * Math.max(0, Math.sin(t * 0.9)); },
  bestie(p, t) { const b = Math.sin(t * 5.2), e = Math.max(0, Math.sin(t * 0.9)); p.sq += Math.abs(b) * 0.018; p.head += b * 0.08 + Math.sin(t * 1.1) * 0.12; p.turn += Math.sin(t * 1.3) * 0.4; p.open += e * Math.abs(Math.sin(t * 15)) * 0.7; p.arm[0] += Math.sin(t * 9) * 0.05; p.arm[1] += Math.sin(t * 3.1) * 0.12; p.jy += e * hsh(Math.floor(t * 30)) * 0.004; },
  baby(p, t, a) { const c = t * 0.34 + a.seed, q = Math.floor(c), f = c - q; p.head += Math.sin(t * 1.4) * 0.1 + hsh(q) * 0.3 * sst(0, 0.08, f) * (1 - sst(0.8, 1, f)); p.turn += Math.sin(t * 0.8) * 0.5; p.arm[0] += Math.sin(t * 3.2) * 0.16; p.arm[1] += Math.sin(t * 2.7 + 1) * 0.16; p.leg[0] += Math.sin(t * 2.6) * 0.08; p.leg[1] += Math.sin(t * 2.2 + 2) * 0.08; p.sq += Math.sin(t * 2) * 0.012; },
  thane(p, t) { p.lean += Math.sin(t * 0.6) * 0.03; p.head += Math.sin(t * 0.5) * 0.08; p.turn += Math.sin(t * 0.43) * 0.45; p.arm[0] += Math.sin(t * 1.3) * 0.12; p.arm[1] += Math.sin(t * 0.8) * 0.05; p.cl *= 1.5; p.fy += Math.max(0, Math.sin(t * 0.7)) * 0.008; },
  lash(p, t) { const w = t * 6.9, b = Math.sin(w / 2); p.sway += b * 0.032; p.sq += Math.abs(Math.sin(w / 2)) * 0.016; p.head += Math.sin(w / 2 + 0.7) * 0.11; p.turn += Math.sin(w / 4) * 0.4; p.arm[0] += Math.sin(w / 2 + 1) * 0.12; p.arm[1] += Math.sin(w / 2) * 0.16; p.leg[0] += b * 0.03; p.open += 0.3 * Math.max(0, Math.sin(t * 1.7)); },
  guest(p, t, a) { const w = t * 5 + a.seed * 6; p.sway += Math.sin(w / 2) * 0.016; p.head += Math.sin(w / 2 + 0.6) * 0.09; p.turn += Math.sin(t * 0.9 + a.seed) * 0.4; p.arm[0] += Math.sin(t * 1.7 + a.seed) * 0.1; p.sq += Math.abs(Math.sin(w / 2)) * 0.01; p.open += Math.max(0, Math.sin(t * 11)) * Math.max(0, Math.sin(t * 1.1 + a.seed)) * 0.8; },
  hand(p, t, a) { p.lean += wob(t * 2.4, a.seed * 9) * 0.04; p.sway += wob(t * 3, a.seed * 5) * 0.02; p.jx += hsh(Math.floor(t * 24) + a.seed) * 0.003; },
  face(p, t, a) { p.head += wob(t * 1.6, a.seed * 7) * 0.09; p.turn += wob(t * 1.1, a.seed * 3) * 0.55; p.nod += wob(t * 1.4, a.seed) * 0.3; p.open += Math.sin(t * 2.1) * 0.12; },
  scene(p, t, a) { p.head += wob(t * 0.9, a.seed * 8) * 0.12; p.turn += wob(t * 0.7, a.seed * 4) * 0.4; p.nod += wob(t * 0.8, a.seed) * 0.12; p.open += Math.max(0, wob(t * 1.2, a.seed)) * 0.18; },
  thing(p, t, a) { p.sq += Math.sin(t * 2.2 + a.seed) * 0.014; p.lean += Math.sin(t * 1.1 + a.seed) * 0.03; p.wig += 0.6; }
};
/* one-shot and looping moves, layered on top of the idle */
const MOVES = {
  walk(p, u, m) { const w = m.t * 6.4 * (m.v || 1), s = Math.sin(w); p.leg[0] += s * 0.12; p.leg[1] -= s * 0.12; p.lift[0] += Math.max(0, s) * 0.05; p.lift[1] += Math.max(0, -s) * 0.05; p.fy += Math.abs(Math.cos(w)) * 0.014; p.lean += s * 0.03; p.arm[0] += s * 0.14; p.arm[1] += s * 0.14; p.head -= s * 0.05; },
  crawl(p, u, m) { const w = m.t * 13; p.arm[0] += Math.sin(w) * 0.34; p.arm[1] -= Math.sin(w) * 0.3; p.fy += Math.abs(Math.sin(w)) * 0.03; p.head += Math.sin(w / 2) * 0.12; p.roll += Math.sin(w) * 0.05; },
  scream(p, u, m) { const e = sst(0, 0.12, u) * (1 - sst(0.85, 1, u)); p.open += e * (0.55 + Math.abs(Math.sin(m.t * 31)) * 0.3); p.head += e * Math.sin(m.t * 47) * 0.1; p.jx += e * hsh(m.t * 91) * 0.012; p.jy += e * hsh(m.t * 77) * 0.012; p.turn += e * Math.sin(m.t * 37) * 0.35; },
  laugh(p, u, m) { const e = Math.sin(u * Math.PI); p.open += e * Math.abs(Math.sin(m.t * 14)) * 0.9; p.fy += e * Math.abs(Math.sin(m.t * 14)) * 0.012; p.nod -= e * 0.35; p.head += e * Math.sin(m.t * 7) * 0.12; },
  recoil(p, u) { const e = Math.sin(Math.min(1, u * 1.15) * Math.PI) * (1 - u * 0.4); p.lean += e * 0.16; p.sq += e * 0.06; p.head -= e * 0.4; p.arm[0] += e * 0.4; p.arm[1] -= e * 0.4; },
  slam(p, u) { const up = sst(0, 0.45, u) * (1 - sst(0.5, 0.6, u)), dn = sst(0.5, 0.6, u) * (1 - sst(0.75, 1, u)); p.arm[0] += up * 0.5 - dn * 0.5; p.arm[1] -= up * 0.5 - dn * 0.5; p.sq += dn * 0.1 - up * 0.04; p.nod += dn * 0.5; },
  shudder(p, u, m) { const e = 1 - u; p.jx += e * hsh(m.t * 83) * 0.018; p.head += e * hsh(m.t * 61) * 0.14; p.arm[0] += e * hsh(m.t * 57) * 0.12; p.arm[1] += e * hsh(m.t * 53) * 0.12; },
  snap(p, u, m) { p.head += (m.v || 0.7) * sst(0, 0.08, u) * (1 - sst(0.86, 1, u)) + (u < 0.2 ? hsh(m.t * 70) * 0.1 : 0); },
  stare(p, u, m) { const e = sst(0, 0.1, u) * (1 - sst(0.92, 1, u)); p.nod += e * 0.1; p.lean += e * Math.sin(m.t * 0.9) * 0.05; p.head += e * (Math.floor(m.t * 1.4) % 2 ? 0.42 : -0.42) * sst(0, 0.1, (m.t * 1.4) % 1); },
  reach(p, u, m) { const e = Math.sin(u * Math.PI); p.arm[0] += e * 0.6; p.arm[1] -= e * 0.6; p.lean += e * 0.03 * Math.sin(m.t * 5); p.nod += e * 0.25; }
};

const Live = (() => {
  const D = 1.6, lvs = document.getElementsByClassName('lv'), ST = new WeakMap(), TX = new Map(), ptr = { x: 0, y: 0, tx: 0, ty: 0 }; let gl = null, glc = null, pr, L = {}, dyn, frame = 0, last = 0, qual = 1, slow = 0, voice = null, VB = new Float32Array(9000);
  const VS = 'attribute vec3 p;attribute vec2 u;attribute vec3 n;uniform vec4 uC;uniform vec2 uV;uniform float uYaw;varying vec2 vU;varying vec3 vN,vP;void main(){vec2 q=p.xy-uC.xy;float c=cos(uC.w),s=sin(uC.w);q=vec2(q.x*c-q.y*s,q.x*s+q.y*c);float d=1.6-uC.z-p.z;float cy=cos(uYaw),sy=sin(uYaw);vN=vec3(n.x*cy+n.z*sy,n.y,n.z*cy-n.x*sy);vP=p;vU=u;gl_Position=vec4(q.x*3.2/uV.x,q.y*3.2,0.,d);}';
  const FS = 'precision mediump float;varying vec2 vU;varying vec3 vN,vP;uniform sampler2D T;uniform vec4 uE,uL,uA,uB;uniform vec3 uG,uTi;uniform vec2 uX;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}void main(){vec2 u=vU;float t=uB.w;if(uB.x>0.){float b=floor(u.y*34.);float r=h(vec2(b,floor(t*22.)));if(r>1.-uB.x*.55)u.x+=(r-.5)*.3*uB.x;}vec4 c=texture2D(T,u);if(uB.y>0.){c.r=texture2D(T,u+vec2(uB.y,0.)).r;c.b=texture2D(T,u-vec2(uB.y,0.)).b;}vec3 l=uL.xyz-vP;float at=1./(1.+dot(l,l)*.55);float df=max(0.,dot(normalize(vN),normalize(l)));vec3 o=c.rgb*(uA.y+uL.w*df*at)*uTi;o=mix(o,vec3(c.a),uA.z);if(uA.w>0.){vec2 k=vec2(uX.x,1.);float d=min(length((u-uE.xy)*k),length((u-uE.zw)*k))/uX.y;float g=exp(-d*d*3.)+exp(-d*1.6)*.35;o+=uG*g*uA.w*c.a;o+=vec3(1.)*smoothstep(.42,.1,d)*uA.w*.7*c.a;}float a=uA.x;if(uB.z>0.){float m=h(floor(u*90.))*.55+h(floor(u*24.))*.45;float e=m-uB.z*1.08;if(e<0.)discard;if(e<.07)o+=uG*c.a*(1.-e/.07);}gl_FragColor=vec4(o,c.a)*a;}';
  function boot() {
    glc = document.createElement('canvas'); glc.width = 1024; glc.height = 900; const o = { alpha: true, premultipliedAlpha: true, antialias: true, depth: false }; gl = glc.getContext('webgl2', o) || glc.getContext('webgl', o); if (!gl) return;
    glc.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; TX.clear(); }); glc.addEventListener('webglcontextrestored', () => { gl = glc.getContext('webgl2', o) || glc.getContext('webgl', o); setup(); }); setup();
  }
  function setup() {
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(x)); return x; };
    pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); ['p', 'u', 'n'].forEach((a, i) => gl.bindAttribLocation(pr, i, a)); gl.linkProgram(pr); gl.useProgram(pr); ['uC', 'uV', 'uYaw', 'T', 'uE', 'uL', 'uA', 'uB', 'uG', 'uTi', 'uX'].forEach(k => { L[k] = gl.getUniformLocation(pr, k); });
    dyn = gl.createBuffer(); [0, 1, 2].forEach(i => gl.enableVertexAttribArray(i)); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }
  const get = n => { let r = TX.get(n); if (r) { r.used = frame; return r; } r = { n, ok: false, used: frame }; TX.set(n, r); const im = r.im = new Image(); im.onload = () => build(r, im); im.src = img(n); return r; };
  const evict = () => { if (TX.size < 46) return; [...TX.values()].filter(r => r.ok && frame - r.used > 400).sort((a, b) => a.used - b.used).slice(0, 12).forEach(r => { if (gl && r.tex) { gl.deleteTexture(r.tex); gl.deleteBuffer(r.st); gl.deleteBuffer(r.ix); } TX.delete(r.n); }); };
  function build(r, im) {
    const R = r.R = RIGS[r.n] || {}, asp = r.asp = im.naturalWidth / im.naturalHeight, cut = r.cut = /^(sp_|po_|jh_|hn_|g_|bba_|baby_sprite)/.test(r.n), ny = cut ? 38 : 28, nx = clamp(Math.round(ny * asp), 12, 44), N = r.N = (nx + 1) * (ny + 1), A = () => new Float32Array(N); r.kind = /^jh_/.test(r.n) ? 'face' : /^hn_/.test(r.n) ? 'hand' : cut ? 'body' : 'scene';
    const X = r.X = A(), Y = r.Y = A(), Z = r.Z = A(), st = new Float32Array(N * 5), hs = R.hs || (R.h ? [R.h] : []); let al = A().fill(1);
    if (cut) { const c = document.createElement('canvas'); c.width = nx + 1; c.height = ny + 1; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, nx + 1, ny + 1); const d = x.getImageData(0, 0, nx + 1, ny + 1).data; for (let i = 0; i < N; i++) al[i] = d[i * 4 + 3] / 255; let b = al.slice(); for (let k = 0; k < 7; k++) { const q = b.slice(); for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const g = (a, e) => (a < 0 || e < 0 || a > nx || e > ny) ? 0 : b[e * (nx + 1) + a], w = j * (nx + 1) + i; q[w] = Math.min(al[w], (g(i - 1, j) + g(i + 1, j) + g(i, j - 1) + g(i, j + 1) + g(i, j)) / 5); } b = q; } al = b; }
    const thick = r.kind === 'face' ? 0.34 : Math.min(0.2, asp * 0.32); for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const k = j * (nx + 1) + i; X[k] = (i / nx - 0.5) * asp; Y[k] = j / ny; Z[k] = cut ? Math.sqrt(al[k]) * thick : 0; }
    const each = f => { for (let i = 0; i < N; i++) f(i, X[i], Y[i]); }, fx = x => (x - 0.5) * asp;
    r.H = hs.map(h => { const cx = fx(h[0]), cy = h[1], q = h[2], qx = fx(h[3]), qy = h[4], ux = cx - qx, uy = cy - qy, l = Math.hypot(ux, uy) || 0.01, o = { cx, cy, qx, qy, r: q, w: A(), z: A() }, r1 = cut ? 2.5 : 1.15, r2 = cut ? 3.7 : 2; each((i, x, y) => { const al2 = ((x - qx) * ux + (y - qy) * uy) / l, d = Math.hypot(x - cx, y - cy); o.w[i] = r.kind === 'face' ? sst(1.02, 0.7, y) : sst(-0.25 * q, 0.75 * l, al2) * (1 - sst(q * r1, q * r2, d)); o.z[i] = Math.sqrt(Math.max(0, 1 - d * d / (q * q * 2.2))) * q; if (!cut) Z[i] += Math.exp(-d * d / (q * q * 1.6)) * q * 0.7; }); return o; });
    if (r.kind === 'face') each((i, x, y) => { const h = r.H[0]; if (h) Z[i] = Math.max(Z[i] * 0.6, h.z[i] * 0.9) + Math.exp(-(x * x) / 0.006 - (y - 0.48) * (y - 0.48) / 0.02) * 0.06; });
    if (R.m) { const mx = fx(R.m[0]), hw = R.m[2] * asp, H = R.m[3] * 2, yT = R.m[1] - R.m[3], yB = R.m[1] + R.m[3]; r.mo = A(); each((i, x, y) => { const f = 1 - sst(hw * 0.95, hw * 2.6, Math.abs(x - mx)), dn = y > yB ? (r.kind === 'face' ? 1 - sst(0.1, 0.9, (y - yB) / (1 - yB + 0.01)) * 0.6 : 1 - sst(H * 0.4, H * 0.4 + 0.07, y - yB)) : 1; r.mo[i] = H * clamp((y - yT) / H, 0, 1) * f * dn - (y < yT ? H * 0.16 * f * (1 - sst(0, H * 0.9, yT - y)) : 0); }); }
    if (R.e) { const q = R.e[4]; r.ey = A(); r.eg = A(); each((i, x, y) => { [[0, 1], [2, 3]].forEach(([a, b]) => { const d = Math.hypot(x - fx(R.e[a]), y - R.e[b]) / q, w = 1 - sst(0.5, 1.9, d); r.ey[i] += (R.e[b] - y) * w * 0.9; r.eg[i] += 1 - sst(0.15, 1.1, d); }); }); }
    const limb = s => { const x1 = fx(s[0]), y1 = s[1], x2 = fx(s[2]), y2 = s[3], dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy, w = A(); each((i, x, y) => { const t = ((x - x1) * dx + (y - y1) * dy) / l2, k = clamp(t, 0, 1), d = Math.hypot(x - x1 - dx * k, y - y1 - dy * k); w[i] = (1 - sst(s[4] * 0.75, s[4] * 1.7, d)) * sst(0.02, 0.5, t); }); return { x: x1, y: y1, w }; }; r.A = (R.a || []).map(limb); r.L = (R.l || []).map(limb);
    if (R.c) { r.c = A(); each((i, x, y) => { r.c[i] = sst(R.c[0], R.c[1], y); }); }
    r.b = A(); const bx = r.H[0] ? r.H[0].qx : 0, by = r.H[0] ? r.H[0].qy + 0.1 : 0.35; each((i, x, y) => { r.b[i] = Math.exp(-Math.pow((y - by) / 0.12, 2)); }); r.bx = bx;
    if (r.kind !== 'scene') each((i, x, y) => { if (r.H[0] && r.kind === 'body') Z[i] += r.H[0].z[i] * 0.55 * r.H[0].w[i]; });
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const k = j * (nx + 1) + i, zx = Z[j * (nx + 1) + Math.min(nx, i + 1)] - Z[j * (nx + 1) + Math.max(0, i - 1)], zy = Z[Math.min(ny, j + 1) * (nx + 1) + i] - Z[Math.max(0, j - 1) * (nx + 1) + i], a = -zx * nx / asp / 2, b = zy * ny / 2, l = Math.hypot(a, b, 1); st.set([i / nx, j / ny, a / l, b / l, 1 / l], k * 5); }
    if (gl) {
      const ix = new Uint16Array(nx * ny * 6); let q = 0; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; ix.set([a, b, a + 1, a + 1, b, b + 1], q); q += 6; } r.ni = q; r.st = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, r.st); gl.bufferData(gl.ARRAY_BUFFER, st, gl.STATIC_DRAW); r.ix = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, r.ix); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
      r.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, r.tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); const v2 = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext; if (v2) gl.generateMipmap(gl.TEXTURE_2D); [[gl.TEXTURE_MIN_FILTER, v2 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
    }
    r.ok = true; evict();
  }
  const kindOf = n => { const m = n.match(/^(?:sp|po)_([a-z]+)/); if (m) return m[1]; if (/^g_/.test(n)) return 'guest'; if (/^hn_/.test(n)) return 'hand'; if (/^jh_/.test(n)) return 'face'; if (/^(baby_sprite|bba_crawl)/.test(n)) return 'baby'; if (/^bba_/.test(n)) return 'thing'; return 'scene'; };
  const whoOf = n => { const m = n.match(/^(?:sp|po|jh|hn)_([a-z]+)/); return m ? m[1] : /^g_/.test(n) ? 'guest' : /^(baby|bba)/.test(n) ? 'baby' : /^be_/.test(n) ? 'lash' : (n.match(/^(hush|bride|teacher|bestie|thane)/) || [])[1] || ''; };
  const EYES = { hush: [1, 0.2, 0.15], bride: [0.6, 0.85, 1], teacher: [1, 0.1, 0.08], bestie: [1, 0.25, 0.15], baby: [1, 0.12, 0.1], thane: [0.72, 0.3, 1], lash: [1, 0.2, 0.6] };
  const actor = (n, o = {}) => Object.assign({ n, pn: null, pf: 0, x: 0, y: -0.5, z: 0, s: 1, yaw: 0, pitch: 0, roll: 0, flip: 1, al: 1, lit: 1, hit: 0, glow: 0, gli: 0, chr: 0, dis: 0, open: null, idle: 1, seed: Math.random() * 6, t: Math.random() * 9, mv: [], tw: [], bl: 1 + Math.random() * 3, spd: 1, tint: null, gc: null }, o);
  const to = (a, p, d = 0.4, e = 'io', w = 0) => { a.tw.push({ p, d, e: EASE[e] || EASE.io, t: -w, f: null }); return a; };
  const act = (a, k, d = 1, v) => { a.mv = a.mv.filter(m => m.k !== k); if (MOVES[k]) a.mv.push({ k, d, t: 0, v }); return a; }, stop = (a, k) => { a.mv = a.mv.filter(m => m.k !== k); return a; };
  const set = (a, n, soft) => { if (a.n === n) return a; get(n); a.pn = a.n; a.n = n; a.pf = 1; a.pd = soft || 0.09; return a; };
  const P = { arm: [0, 0], leg: [0, 0], lift: [0, 0] };
  function step(a, dt, r) {
    for (let i = 0; i < a.tw.length; i++) { const w = a.tw[i]; w.t += dt; if (w.t < 0) continue; if (!w.f) { w.f = {}; for (const k in w.p) w.f[k] = a[k]; } const u = w.d ? clamp(w.t / w.d, 0, 1) : 1, e = w.e(u); for (const k in w.p) a[k] = w.f[k] + (w.p[k] - w.f[k]) * e; if (u >= 1) a.tw.splice(i--, 1); }
    a.t += dt * a.spd; if (a.pf > 0) a.pf = Math.max(0, a.pf - dt / (a.pd || 0.09)); if (a.hit > 0) a.hit = Math.max(0, a.hit - dt * 5);
    const p = P; p.head = p.turn = p.nod = p.hx = p.hy = p.blink = p.gx = p.gy = p.lean = p.sway = p.sq = p.fy = p.jx = p.jy = p.wig = p.roll = 0; p.arm[0] = p.arm[1] = p.leg[0] = p.leg[1] = p.lift[0] = p.lift[1] = 0; p.open = a.open != null ? a.open : 1; p.br = Math.sin(a.t * 1.9) * 0.5 + 0.5; p.cl = 1;
    const kd = kindOf(a.n); if (a.idle) { const s = a.idle, q = IDLE[kd] || IDLE.thing; q(p, a.t, a); if (s !== 1) ['head', 'turn', 'nod', 'lean', 'sway', 'sq', 'fy'].forEach(k => { p[k] *= s; }); }
    a.mv = a.mv.filter(m => { m.t += dt; const u = m.d ? m.t / m.d : 0; if (m.d && u >= 1) return false; MOVES[m.k](p, u, m); return true; });
    a.bl -= dt; if (a.bl < 0) a.bl = 1.6 + Math.random() * 4; if (r.ey && a.bl < 0.15 && kd !== 'face') p.blink = Math.sin((0.15 - a.bl) / 0.15 * Math.PI);
    p.turn += ptr.x * (r.kind === 'scene' ? 0.25 : 0.4); p.nod += ptr.y * 0.22; p.gx = ptr.x * 0.006; p.gy = -ptr.y * 0.003; if (a.look) { p.turn += a.look[0]; p.nod += a.look[1]; }
    if (voice && voice.v > 0.01) { const w = whoOf(a.n); if (w && w === voice.k) { p.open += voice.v * (r.kind === 'face' ? 0.5 : 2.2); p.head += Math.sin(a.t * 9) * voice.v * 0.12; p.nod += voice.v * 0.25; if (!r.mo) p.fy += voice.v * 0.008; } }
    p.open = Math.max(0.12, p.open); return p;
  }
  function mesh(a, r, p, sc, va, sq) {
    const N = r.N, X = r.X, Y = r.Y, Z = r.Z, V = VB, S = a.s * (r.R.s || 1), cy = Math.cos(a.yaw), sy = Math.sin(a.yaw), ro = a.roll + p.roll, cr = Math.cos(ro), sr = Math.sin(ro), cp = Math.cos(a.pitch), sp = Math.sin(a.pitch), pv = r.kind === 'face' ? 0.45 : 0, t = a.t, bg = a.bg, op = p.open - 1, sqz = p.sq + sq;
    let cov = 1, foc = 0, rel = a.rel; if (bg) { cov = Math.max(1, va / r.asp) * (a.over || 1.14); const f = a.fx != null ? a.fx : r.H[0] && r.H.length < 3 ? r.R.h ? r.R.h[0] : 0.5 : 0.5, half = va / 2 / cov * (a.over || 1.14) / r.asp; foc = (clamp(f, Math.min(0.5, half), Math.max(0.5, 1 - half)) - 0.5) * r.asp; }
    for (let i = 0, o = 0; i < N; i++, o += 3) {
      let x = X[i], y = Y[i], z = Z[i]; const x0 = x, y0 = y;
      if (r.mo) y += op * r.mo[i]; if (r.ey) { y += p.blink * r.ey[i]; x += p.gx * r.eg[i]; y += p.gy * r.eg[i]; }
      for (let k = 0; k < r.H.length; k++) { const h = r.H[k], w = h.w[i]; if (w < 0.004) continue; const m = k ? (k % 2 ? -0.8 : 0.7) : 1, sn = Math.sin(p.turn * m) * w, zs = h.z[i]; x += zs * sn - (x - h.cx) * (1 - Math.cos(p.turn * m)) * w * 0.7; y += zs * p.nod * 0.5 * w; z -= (x0 - h.cx) * sn; const g = p.head * m * w, c = Math.cos(g), s = Math.sin(g), dx = x - h.qx, dy = y - h.qy; x = h.qx + dx * c - dy * s + p.hx * w; y = h.qy + dx * s + dy * c + p.hy * w; }
      for (let k = 0; k < r.A.length; k++) { const l = r.A[k], w = l.w[i]; if (w < 0.004) continue; const g = p.arm[k] * w, c = Math.cos(g), s = Math.sin(g), dx = x - l.x, dy = y - l.y; x = l.x + dx * c - dy * s; y = l.y + dx * s + dy * c; }
      for (let k = 0; k < r.L.length; k++) { const l = r.L[k], w = l.w[i]; if (w < 0.004) continue; const g = p.leg[k] * w * 0.5, c = Math.cos(g), s = Math.sin(g), dx = x - l.x, dy = y - l.y; x = l.x + dx * c - dy * s; y = l.y + dx * s + dy * c - p.lift[k] * w; z += p.lift[k] * w * 2; }
      const b = r.b[i] * p.br; if (!bg) { x += (x0 - r.bx) * b * 0.022; y -= b * 0.004; z += b * 0.012; if (r.c) { const w = r.c[i]; x += w * Math.sin(t * 2.1 + y0 * 9 + x0 * 5) * 0.016 * p.cl; z += w * Math.sin(t * 1.7 + x0 * 14) * 0.03 * p.cl; y += w * Math.sin(t * 2.6 + x0 * 11) * 0.005 * p.cl; } if (p.wig) { x += Math.sin(t * 2.4 + y0 * 6) * 0.008 * p.wig; } const v = 1 - y; x += p.lean * v * v + p.sway * Math.sin(v * 3.4); y = 1 - v * (1 - sqz); x *= 1 + sqz * 0.6; }
      if (bg) { const qx = (x - foc) * cov, qy = (0.5 - y) * cov; let zo = z * 1.2; if (rel === 'hall') { const m = Math.max(Math.abs(qx) / (va * 0.5 * 1.1), Math.abs(qy) / 0.56); zo -= Math.pow(1 - Math.min(1, m), 1.15) * 2.1; } else if (rel !== 'flat') { const m = Math.min(1, Math.hypot(qx / va, qy) * 1.7); zo -= (1 - m * m) * 0.35; } const k = (D - zo) / D; V[o] = qx * k + a.x; V[o + 1] = qy * k + a.y + 0.5; V[o + 2] = zo + a.z; continue; }
      x = x * a.flip; let yy = 1 - y - pv; let xx = x * cy + z * sy, zz = z * cy - x * sy; const y2 = yy * cp - zz * sp; zz = yy * sp + zz * cp; yy = y2; V[o] = a.x + ((xx * cr - yy * sr) + p.jx) * S; V[o + 1] = a.y + ((xx * sr + yy * cr) + pv + p.fy + p.jy) * S; V[o + 2] = a.z + zz * S;
    }
  }
  function draw(sc, w, h, dt) {
    const va = w / h, C = sc.cam, sh = C.sh || 0; if (sh > 0) C.sh = Math.max(0, sh - dt * (C.dk || 1.6)); const T = sc.t, cx = C.x + hsh(T * 61) * sh * 0.05, cy = C.y + hsh(T * 53 + 4) * sh * 0.05, cr = C.r + hsh(T * 47 + 9) * sh * 0.06;
    if (gl) { gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(pr); gl.uniform4f(L.uC, cx, cy, C.z, cr); gl.uniform2f(L.uV, va, 1); gl.uniform1i(L.T, 0); }
    let ready = true; const ls = sc.L.filter(a => a.al > 0.004).sort((a, b) => (b.bg ? 1 : 0) - (a.bg ? 1 : 0) || a.z - b.z);
    ls.forEach(a => { [a.pf > 0.02 ? a.pn : null, a.n].forEach((n, k) => { if (!n) return; const r = get(n); if (!r.ok) { if (k) ready = false; return; } const prev = !k; let p = step(a, prev ? 0 : dt, r); mesh(a, r, p, sc, va, (prev ? a.pf - 1 : -a.pf) * (a.bg ? 0 : 0.1)); if (gl) one(a, r, sc, prev ? a.pf : 1 - (a.bg ? a.pf : a.pf * 0.5), va); else sc.flat = (sc.flat || []).concat([[a, r]]); }); }); return ready;
  }
  function one(a, r, sc, f, va) {
    gl.bindTexture(gl.TEXTURE_2D, r.tex); gl.bindBuffer(gl.ARRAY_BUFFER, dyn); gl.bufferData(gl.ARRAY_BUFFER, VB.subarray(0, r.N * 3), gl.DYNAMIC_DRAW); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, r.st); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(2, 3, gl.FLOAT, false, 20, 8); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, r.ix);
    const e = r.R.e, l = sc.light, tl = a.tint || [1, 1, 1], g = a.gc || EYES[whoOf(a.n)] || [1, 0.2, 0.2], lv = sc.lum * a.lit; gl.uniform1f(L.uYaw, a.yaw * a.flip); gl.uniform4f(L.uL, l[0], l[1], l[2], a.bg ? l[3] * 0.35 * lv : l[3] * lv); gl.uniform4f(L.uA, a.al * f, (a.bg ? Math.max(sc.amb, 0.78) : sc.amb) * lv, a.hit, e ? a.glow : 0); gl.uniform4f(L.uB, a.gli, a.chr, a.dis, sc.t + a.seed); gl.uniform3f(L.uG, g[0], g[1], g[2]); gl.uniform3f(L.uTi, tl[0], tl[1], tl[2]); gl.uniform4f(L.uE, e ? e[0] : 0, e ? e[1] : 0, e ? e[2] : 0, e ? e[3] : 0); gl.uniform2f(L.uX, r.asp, e ? e[4] : 1); gl.drawElements(gl.TRIANGLES, r.ni, gl.UNSIGNED_SHORT, 0);
  }
  const scene = (o = {}) => Object.assign({ L: [], cam: { x: 0, y: 0, z: 0, r: 0, sh: 0 }, light: [-0.35, 0.45, 1.3, 0.75], amb: 0.62, lum: 1, t: 0, parts: [], tl: [], q: 1 }, o);
  const add = (sc, n, o) => { const a = actor(n, o); get(n); if (a.bg) { a.y = o.y || -0.5; a.rel = a.rel || 'soft'; } sc.L.push(a); return a; };
  const burst = (sc, n, x, y, o = {}) => { for (let i = 0; i < n; i++) { const g = Math.random() * 6.28, v = (o.v || 0.5) * (0.3 + Math.random()); sc.parts.push({ x, y, vx: Math.cos(g) * v, vy: Math.sin(g) * v - (o.up || 0), g: o.g == null ? 0.9 : o.g, r: (o.r || 0.006) * (0.5 + Math.random()), c: Array.isArray(o.c) ? o.c[i % o.c.length] : o.c || '#ffb066', t: 0, d: (o.d || 0.9) * (0.5 + Math.random()), k: o.k }); } };
  function paint(cv, s, dt) {
    const sc = s.sc; sc.t += dt; for (let i = 0; i < sc.tl.length; i++) if (sc.t >= sc.tl[i][0]) { const f = sc.tl.splice(i--, 1)[0][1]; f(sc); } if (sc.on) sc.on(dt, sc);
    const w = cv.width, h = cv.height; if (glc && (glc.width < w || glc.height < h)) { glc.width = Math.max(glc.width, w); glc.height = Math.max(glc.height, h); } const ok = draw(sc, w, h, dt), c = s.c || (s.c = cv.getContext('2d'));
    if (!ok && !s.warm) return; c.globalCompositeOperation = 'copy'; c.globalAlpha = 1; if (gl) c.drawImage(glc, 0, glc.height - h, w, h, 0, 0, w, h); else flat(c, sc, w, h); c.globalCompositeOperation = 'source-over';
    if (sc.parts.length) { sc.parts = sc.parts.filter(p => { p.t += dt; if (p.t > p.d) return false; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; c.globalAlpha = 1 - p.t / p.d; c.fillStyle = p.c; const r = p.r * h, X = w / 2 + p.x * h, Y = h / 2 + p.y * h; if (p.k === 'chip') { c.save(); c.translate(X, Y); c.rotate(p.t * 9 + p.r * 900); c.fillRect(-r, -r * 0.7, r * 2, r * 1.4); c.restore(); } else { c.beginPath(); c.arc(X, Y, r, 0, 6.3); c.fill(); } return true; }); c.globalAlpha = 1; }
    if (sc.over) sc.over(c, w, h, dt); if (ok && !s.warm) { s.warm = true; cv.classList.add('ok'); }
  }
  function flat(c, sc, w, h) { c.clearRect(0, 0, w, h); c.globalCompositeOperation = 'source-over'; (sc.flat || []).forEach(([a, r]) => { const S = a.bg ? Math.max(1, w / h / r.asp) : a.s * (r.R.s || 1) * D / Math.max(0.2, D - a.z - sc.cam.z), H = S * h, W2 = H * r.asp; c.globalAlpha = a.al; c.drawImage(r.im, w / 2 + (a.bg ? 0 : a.x * h) - W2 / 2, h / 2 - (a.y + S) * h, W2, H); }); sc.flat = []; c.globalAlpha = 1; }
  function init(cv) {
    const s = { ph: frame % 8, vis: true, warm: false, sc: null, n: '' }; ST.set(cv, s); if (cv.live) { s.sc = cv.live; s.own = true; } return s;
  }
  function solo(cv, s) {
    const n = cv.dataset.sp; if (!n) return false; const r = get(n), cover = cv.dataset.fit === 'cover'; if (s.n !== n) { if (!s.sc) { s.sc = scene(cover ? { amb: 0.95, light: [0, 0.4, 1.4, 0.3] } : cv.dataset.lum ? { lum: +cv.dataset.lum } : {}); s.a = add(s.sc, n, cover ? { bg: true, rel: cv.dataset.rel || 'soft', over: 1.06, fx: cv.dataset.fx ? +cv.dataset.fx : null } : { y: -0.485, s: 0.9 }); s.a.idle = +(cv.dataset.idle || 1); } else set(s.a, n, 0.14); s.n = n; s.asp = 0; }
    if (!r.ok) return s.warm; if (!cover) { s.a.s = 0.9 / (r.R.s || 1); s.asp = r.asp * 0.9 * 1.34; } return true;
  }
  function size(cv, s) {
    const W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return !!s.asp || false; const dpr = Math.min(window.devicePixelRatio || 1, 1.6) * qual * (s.sc && s.sc.q || 1); let h = Math.min(H * dpr, 860), w = s.asp ? h * s.asp : h * W / H; const k = Math.min(1, Math.sqrt(1300000 / (w * h))); w = Math.max(8, Math.round(w * k)); h = Math.max(8, Math.round(h * k)); if (Math.abs(cv.width - w) > 3 || Math.abs(cv.height - h) > 3) { cv.width = w; cv.height = h; } return true;
  }
  function tick(now) {
    requestAnimationFrame(tick); const raw = (now - last) / 1000, dt = Math.min(0.05, raw); last = now; if (document.hidden) return; frame++; slow = slow * 0.97 + (raw > 0.034 ? 0.03 : 0); if (slow > 0.72 && qual > 0.5 && frame % 60 === 0) { qual -= 0.2; slow = 0.3; }
    ptr.x += (ptr.tx - ptr.x) * 0.07; ptr.y += (ptr.ty - ptr.y) * 0.07; if (voice) { voice.an.getByteTimeDomainData(voice.d); let m = 0; for (let i = 0; i < voice.d.length; i += 4) m += Math.abs(voice.d[i] - 128); m = Math.min(1, m / (voice.d.length / 4) / 26); voice.v += (m - voice.v) * 0.45; if (now > voice.end) voice = null; }
    if (!lvs.length) return; if (!glc) boot(); const paused = typeof Run !== 'undefined' && Run.paused; for (let i = 0; i < lvs.length; i++) {
      const cv = lvs[i], s = ST.get(cv) || init(cv); if (cv.live && s.sc !== cv.live) { s.sc = cv.live; s.own = true; } if (!s.own && !solo(cv, s)) continue; if (frame % 8 === s.ph || !s.warm) { s.vis = cv.clientWidth > 0 && +getComputedStyle(cv).opacity > 0.01; if (s.vis && !s.own) { const b = cv.getBoundingClientRect(); s.vis = b.bottom > 0 && b.right > 0 && b.top < innerHeight && b.left < innerWidth; } } if (!s.vis && (s.warm || !cv.clientWidth)) continue; if (paused && s.warm && cv.closest('#scr-game')) continue; if (cv.dataset.rate && s.warm && (frame + i) % +cv.dataset.rate) continue; if (!size(cv, s)) continue; paint(cv, s, dt * (cv.dataset.rate ? +cv.dataset.rate : 1));
    }
  }
  window.addEventListener('pointermove', e => { ptr.tx = e.clientX / innerWidth * 2 - 1; ptr.ty = e.clientY / innerHeight * 2 - 1; }, { passive: true }); window.addEventListener('pointerdown', e => { ptr.tx = e.clientX / innerWidth * 2 - 1; ptr.ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  requestAnimationFrame(t => { last = t; tick(t); });
  return {
    scene, add, actor, to, act, stop, set, burst, get, ptr, hear(k, src, dur) { const ac = Sfx.ac, an = ac.createAnalyser(); an.fftSize = 512; src.connect(an); voice = { k, an, d: new Uint8Array(512), v: 0, end: performance.now() + dur * 1000 + 200 }; }, talk: k => voice && voice.k === k ? voice.v : 0,
    canvas: (cls, attrs = '') => `<canvas class="lv ${cls}" ${attrs}></canvas>`, mount(cv, sc) { cv.live = sc; return sc; },
    sprite(n, h = 200) { const cv = document.createElement('canvas'), s = { sc: null, n: '', warm: false }; cv.dataset.sp = n; cv.width = 8; cv.height = h; cv.a = null; cv.frame = dt => { if (!glc) boot(); if (!solo(cv, s)) return; cv.a = s.a; const w = Math.round(h * s.asp); if (cv.width !== w) cv.width = w; paint(cv, s, dt); cv.ready = s.warm; }; return cv; },
    get gl() { return !!gl; }, get q() { return qual; }, at: cv => { const s = ST.get(cv); return s && s.a; }
  };
})();
/* existing code swaps pictures with el.src = '...webp': let canvases accept the same thing */
Object.defineProperty(HTMLCanvasElement.prototype, 'src', { configurable: true, get() { return this.dataset.sp || ''; }, set(v) { this.dataset.sp = String(v).split('/').pop().replace(/\.webp.*$/, ''); } });
const lvImg = (n, cls = '', attrs = '') => `<canvas class="lv ${cls}" data-sp="${n}" ${attrs}></canvas>`;
const lvBg = (n, cls = '', attrs = '') => `<canvas class="lv ${cls}" data-sp="${n}" data-fit="cover" ${attrs}></canvas>`;
