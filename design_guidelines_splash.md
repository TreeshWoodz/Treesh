# Treesh Splash Screen Redesign Specification

## 1. Executive Summary & Design Vision
The boot/loading splash screen is the introductory overture to **Treesh**—a dark glassy music + creative mobile-first PWA.
The previous iteration was perceived as "thin, small and cheap" due to hollow outline strokes with an unconvincing wavy liquid filler and low-contrast caption.

The new concept—**"The Resonant Wordmark" (Kinetic Glass & Pure Monolithic Letterforms)**—transforms the word **TREESH** into a bold, sculptural typography centerpiece. Inspired by Dieter Rams precision, Apple product unveiling cinematics, and Linear/Nothing-grade micro-textures:
- **Massive Presence**: `TREESH` spans boldly across the viewport with fluid scale `clamp(54px, 15vw, 110px)`, confident tracking (`0.06em`), and optical baseline balance.
- **Atmospheric Depth**: An ambient kinetic light-well (`--sp-ac` accent bloom) glows softly behind the typographic core without harsh digital banding.
- **Precision Staggered Reveal**: Each glyph (`T-R-E-E-S-H`) rises on a subtle spring curve with gentle chromatic refraction and luminance bloom.
- **Calm Idle Breathing (Zero Gimmick)**: While waiting on slow mobile networks, the wordmark does not distract with tacky spinners or liquid waves; instead, an ultra-fine ambient shimmer sweep (a 120-degree light prism ray) breathes rhythmically across the letters every 3.2s.
- **Instant Paint & Safe-Area Aware**: Pure inline HTML + CSS with zero external network dependencies, rendering under 16ms before any JS bundles parse.

---

## 2. Brand Identity, Theme, & Color System

### 2.1 CSS Variables & Color Tokens
The splash dynamically inherits `--sp-ac` from localStorage (`treesh_accent` default `#9328ff`).

```css
:root {
  --sp-ac: #9328ff;
  --sp-ease-out: cubic-bezier(0.16, 1, 0.3, 1);
  --sp-ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
  --sp-ease-exit: cubic-bezier(0.7, 0, 0.84, 0);
}
```

### 2.2 Dark Mode (Default)
- **Background**: Solid deep obsidian void `#08080a` layered with subtle multi-stop radial ambient glows:
  - Center accent bloom: `radial-gradient(circle 380px at 50% 48%, color-mix(in srgb, var(--sp-ac) 18%, transparent) 0%, transparent 70%)`
  - Subtle overhead scrim: `radial-gradient(120% 100% at 50% 0%, rgba(255, 255, 255, 0.03) 0%, transparent 60%)`
- **Wordmark Typography**:
  - Primary face: Solid crisp white `#ffffff` with micro-specular luminance.
  - Drop shadow / Aura: `0 8px 32px color-mix(in srgb, var(--sp-ac) 24%, transparent), 0 1px 2px rgba(0, 0, 0, 0.8)`.
  - Ambient reflection: Crisp 1px glass rim highlight via text-stroke or inline mask.
- **Sub-caption ("WOODZ CREATIVE & SOUND")**:
  - Text: `rgba(255, 255, 255, 0.55)` with 0.32em tracking, crisp 10px / 11px uppercase.
  - Accent bead: A glowing 4px round indicator pulse in `var(--sp-ac)`.

### 2.3 Light Mode (`.is-light` / `html.theme-light`)
- **Background**: Pure ceramic studio white `#fbfbfc` layered with soft warm lilac-mist depth:
  - Accent bloom: `radial-gradient(circle 420px at 50% 48%, color-mix(in srgb, var(--sp-ac) 10%, transparent) 0%, transparent 75%)`
- **Wordmark Typography**:
  - Primary face: Deep obsidian graphite `#0c0c0e`.
  - Drop shadow: `0 12px 36px color-mix(in srgb, var(--sp-ac) 16%, transparent), 0 2px 8px rgba(0,0,0,0.06)`.
- **Sub-caption**:
  - Text: `rgba(15, 15, 20, 0.60)`.
  - Accent bead: Solid `var(--sp-ac)`.

---

## 3. Typography & Responsive Layout Architecture

### 3.1 Font Family Hierarchy & Fallback Resilience
1. **Primary Wordmark**: `'Special Gothic Expanded One'`, fallback to `'Syne'`, `'Cabinet Grotesk'`, `'Inter'`, `system-ui`, `sans-serif`.
   - Before Google Fonts finishes downloading (~100-300ms), fallback fonts match width via `letter-spacing: 0.06em; font-weight: 800; text-transform: uppercase;`.
2. **Sub-caption / Meta**: `'Manrope'`, fallback to `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`.

### 3.2 Responsive Sizing Table
| Viewport Breakpoint | Container Padding | Wordmark Font Size (`clamp`) | Letter Spacing | Subtitle Size | Subtitle Spacing |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Mobile S** (320px–375px) | `16px` | `clamp(46px, 14vw, 56px)` | `0.04em` | `9.5px` | `0.28em` |
| **Mobile Standard** (390px–430px) | `24px` | `clamp(54px, 15vw, 68px)` | `0.05em` | `10.5px` | `0.32em` |
| **Tablet** (768px–1024px) | `32px` | `clamp(72px, 12vw, 92px)` | `0.06em` | `11.5px` | `0.36em` |
| **Desktop / Wide** (1280px–1920px+) | `40px` | `clamp(88px, 9vw, 116px)` | `0.07em` | `12px` | `0.40em` |

### 3.3 Safe Area Insets & Center Offset
- Mobile PWAs feature status bars (top) and home indicator bars (bottom).
- The splash container uses `env(safe-area-inset-top)` and `env(safe-area-inset-bottom)`.
- Optical center rule: The typographic inner cluster is lifted `-2.5%` translateY (`transform: translateY(-2.5%)`) to hit the human eye's natural golden focal point.

---

## 4. Animation Choreography & Keyframes

The lifecycle is divided into 3 distinct, robust phases:

### Phase 1: Intro Reveal (0ms to 650ms)
- Each letter of `T - R - E - E - S - H` emerges independently via a staggered upward slide (`translateY(24px) -> translateY(0)`) + opacity fade (`0 -> 1`) + slight unblur (`blur(8px) -> blur(0px)`).
- **Stagger intervals**:
  - `T`: delay `0.04s`
  - `R`: delay `0.09s`
  - `E1`: delay `0.14s`
  - `E2`: delay `0.19s`
  - `S`: delay `0.24s`
  - `H`: delay `0.29s`
- Sub-badge fades in at `420ms` with subtle letter tracking expansion (`0.24em -> 0.32em`).

### Phase 2: Idle State (650ms onwards)
- **Monolithic Solid Elegance**: The wordmark remains completely crisp and legible.
- **Ambient Prismatic Ray**: A subtle linear gradient shimmer sweeps across the wordmark every `3.4s` (`-120%` to `220%` background position), creating a liquid mercury/glass reflection feel without any cheesy cartoon water waves.
- **Soft Ambient Aura Pulse**: The background radial halo breathes gently (`scale(0.96) opacity(0.7)` <-> `scale(1.04) opacity(1.0)`) over a `4s` infinite loop.

### Phase 3: Outro / Exit (Triggered via `window.__splashDone`)
- When the app is ready, JS signals completion.
- The wordmark accelerates forward gracefully (`scale(1.04)` + `letter-spacing: +0.02em`), while opacity smoothly transitions to `0` over `420ms` with `cubic-bezier(0.4, 0, 0.2, 1)`.
- Container background fades out over `480ms`, revealing the loaded glassy music UI without visual hitch or FOUC.

### Reduced Motion Mode (`prefers-reduced-motion: reduce`)
- All transforms, blurs, and infinite sheen sweeps are disabled.
- Pure opacity cross-fades (`opacity 0.2s ease`).

---

## 5. Implementable HTML & CSS Blueprint

### 5.1 Clean HTML Structure
```html
<div id="app-splash" role="status" aria-live="polite" aria-label="Loading Treesh" data-testid="app-splash">
  <div class="splash-ambient-glow" aria-hidden="true"></div>
  <div class="splash-inner">
    <div class="splash-mark" aria-hidden="true">
      <svg class="splash-star" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M20 2L23.2 15.6L36 12L25.6 20.8L32 32L20 24.8L8 32L14.4 20.8L4 12L16.8 15.6L20 2Z" fill="url(#spStarGrad)" />
        <defs>
          <linearGradient id="spStarGrad" x1="4" y1="2" x2="36" y2="32" gradientUnits="userSpaceOnUse">
            <stop stop-color="#FFFFFF" stop-opacity="0.95" />
            <stop offset="0.5" stop-color="var(--sp-ac, #9328ff)" />
            <stop offset="1" stop-color="#FFFFFF" stop-opacity="0.4" />
          </linearGradient>
        </defs>
      </svg>
    </div>
    
    <h1 class="splash-word" data-testid="splash-word" aria-label="Treesh">
      <span class="sp-char" style="--i:0">T</span>
      <span class="sp-char" style="--i:1">R</span>
      <span class="sp-char" style="--i:2">E</span>
      <span class="sp-char" style="--i:3">E</span>
      <span class="sp-char" style="--i:4">S</span>
      <span class="sp-char" style="--i:5">H</span>
      <span class="sp-sheen" aria-hidden="true"></span>
    </h1>
    
    <div class="splash-meta" aria-hidden="true">
      <span class="splash-dot"></span>
      <span class="splash-caption">WOODZ CREATIVE &amp; SOUND</span>
    </div>
  </div>
</div>
```

### 5.2 Standalone Inline CSS
```css
/* ==========================================================================
   TREESH REFINED BOOT SPLASH SCREEN
   Pure inline CSS, 0 layout shifts, GPU accelerated (opacity + transform)
   ========================================================================== */
#app-splash {
  --sp-ac: #9328ff;
  position: fixed;
  inset: 0;
  z-index: 99999;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #08080a;
  overflow: hidden;
  user-select: none;
  -webkit-user-select: none;
  padding: env(safe-area-inset-top, 20px) env(safe-area-inset-right, 20px) env(safe-area-inset-bottom, 20px) env(safe-area-inset-left, 20px);
  transition: opacity 0.48s cubic-bezier(0.4, 0, 0.2, 1), visibility 0.48s cubic-bezier(0.4, 0, 0.2, 1);
}

#app-splash.splash-hide {
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
}

/* Atmospheric Glow Background */
#app-splash .splash-ambient-glow {
  position: absolute;
  width: 580px;
  height: 580px;
  border-radius: 50%;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -52%);
  background: radial-gradient(circle, color-mix(in srgb, var(--sp-ac) 24%, transparent) 0%, color-mix(in srgb, var(--sp-ac) 8%, transparent) 45%, transparent 70%);
  filter: blur(54px);
  pointer-events: none;
  animation: spGlowBreath 4.4s ease-in-out infinite alternate;
}

@keyframes spGlowBreath {
  0% { transform: translate(-50%, -52%) scale(0.92); opacity: 0.65; }
  100% { transform: translate(-50%, -52%) scale(1.08); opacity: 1; }
}

/* Inner Centering Wrapper */
#app-splash .splash-inner {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 20px;
  transform: translateY(-2.5%);
}

/* Top Subtle Star/Blade Crest */
#app-splash .splash-mark {
  opacity: 0;
  transform: scale(0.85) translateY(8px);
  animation: spFadeUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.08s forwards;
}

#app-splash .splash-star {
  width: 28px;
  height: 28px;
  filter: drop-shadow(0 0 12px color-mix(in srgb, var(--sp-ac) 60%, transparent));
}

/* Monolithic Wordmark */
#app-splash .splash-word {
  margin: 0;
  position: relative;
  display: flex;
  align-items: baseline;
  justify-content: center;
  font-family: 'Special Gothic Expanded One', 'Manrope', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: clamp(52px, 14.5vw, 108px);
  font-weight: 400;
  line-height: 0.95;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: #ffffff;
  text-shadow: 0 4px 28px color-mix(in srgb, var(--sp-ac) 35%, transparent),
               0 1px 3px rgba(0, 0, 0, 0.9);
}

/* Staggered Glyphs */
#app-splash .sp-char {
  display: inline-block;
  opacity: 0;
  transform: translateY(26px) scale(0.95);
  filter: blur(8px);
  animation: spGlyphReveal 0.65s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  animation-delay: calc(0.06s + (var(--i) * 0.05s));
}

@keyframes spGlyphReveal {
  0% {
    opacity: 0;
    transform: translateY(26px) scale(0.95);
    filter: blur(8px);
  }
  100% {
    opacity: 1;
    transform: translateY(0) scale(1);
    filter: blur(0px);
  }
}

/* Specular Sheen Ribbon (Idle Elegance) */
#app-splash .sp-sheen {
  position: absolute;
  inset: -10% -15%;
  pointer-events: none;
  background: linear-gradient(
    115deg,
    transparent 25%,
    rgba(255, 255, 255, 0.03) 42%,
    rgba(255, 255, 255, 0.5) 50%,
    rgba(255, 255, 255, 0.05) 58%,
    transparent 75%
  );
  background-size: 250% 100%;
  background-repeat: no-repeat;
  mix-blend-mode: overlay;
  opacity: 0;
  animation: spSheenPass 3.6s ease-in-out infinite 0.75s;
}

@keyframes spSheenPass {
  0% { background-position: 180% 0; opacity: 0; }
  10% { opacity: 0.85; }
  45% { background-position: -60% 0; opacity: 0.85; }
  55%, 100% { background-position: -60% 0; opacity: 0; }
}

/* Subtitle & Pulse Indicator */
#app-splash .splash-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  opacity: 0;
  transform: translateY(10px);
  animation: spFadeUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.44s forwards;
}

#app-splash .splash-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background-color: var(--sp-ac);
  box-shadow: 0 0 10px var(--sp-ac);
  animation: spDotBlink 2.2s ease-in-out infinite;
}

@keyframes spDotBlink {
  0%, 100% { opacity: 0.4; transform: scale(0.85); }
  50% { opacity: 1; transform: scale(1.15); box-shadow: 0 0 14px var(--sp-ac); }
}

#app-splash .splash-caption {
  font-family: 'Manrope', -apple-system, sans-serif;
  font-size: clamp(10px, 2.5vw, 12px);
  font-weight: 700;
  letter-spacing: 0.34em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.55);
}

@keyframes spFadeUp {
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

/* Outro Resolution Trigger */
#app-splash.sp-done .splash-inner {
  transition: transform 0.42s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.38s ease-in;
  transform: translateY(-2.5%) scale(1.035);
  opacity: 0;
}

/* ==========================================================================
   LIGHT MODE OVERRIDES (.is-light or html.theme-light)
   ========================================================================== */
#app-splash.is-light,
html.theme-light #app-splash {
  background-color: #fcfcfd;
}

#app-splash.is-light .splash-ambient-glow,
html.theme-light #app-splash .splash-ambient-glow {
  background: radial-gradient(circle, color-mix(in srgb, var(--sp-ac) 15%, transparent) 0%, transparent 68%);
}

#app-splash.is-light .splash-word,
html.theme-light #app-splash .splash-word {
  color: #121216;
  text-shadow: 0 6px 30px color-mix(in srgb, var(--sp-ac) 20%, transparent),
               0 1px 2px rgba(0, 0, 0, 0.08);
}

#app-splash.is-light .splash-caption,
html.theme-light #app-splash .splash-caption {
  color: rgba(18, 18, 22, 0.62);
}

#app-splash.is-light .sp-sheen,
html.theme-light #app-splash .sp-sheen {
  mix-blend-mode: color-dodge;
}

/* ==========================================================================
   ACCESSIBILITY: PREFERS-REDUCED-MOTION
   ========================================================================== */
@media (prefers-reduced-motion: reduce) {
  #app-splash .splash-ambient-glow {
    animation: none;
    transform: translate(-50%, -52%);
  }
  #app-splash .sp-char {
    animation: none;
    opacity: 1;
    transform: none;
    filter: none;
  }
  #app-splash .splash-mark,
  #app-splash .splash-meta {
    animation: none;
    opacity: 1;
    transform: none;
  }
  #app-splash .sp-sheen {
    display: none;
  }
  #app-splash.sp-done .splash-inner {
    transform: translateY(-2.5%);
    opacity: 0;
  }
}
```

### 5.3 Micro Inline JS Driver
```javascript
(function() {
  var sp = document.getElementById('app-splash');
  if (!sp) return;
  
  // Theme & Accent Retrieval
  try {
    var ac = JSON.parse(localStorage.getItem('treesh_accent') || 'null');
    if (typeof ac === 'string' && /^#[0-9a-f]{6}$/i.test(ac)) {
      sp.style.setProperty('--sp-ac', ac);
      document.documentElement.style.setProperty('--treesh-purple', ac);
    }
    var th = JSON.parse(localStorage.getItem('treesh_theme') || 'null');
    var isLight = th === 'light' || (th === 'auto' && window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches);
    if (isLight) sp.classList.add('is-light');
  } catch(e) {}

  // App Ready Callback Protocol
  var done = false;
  window.__splashDone = function(callback) {
    if (done) return;
    done = true;
    sp.classList.add('sp-done');
    setTimeout(function() {
      if (typeof callback === 'function') callback();
    }, 280);
  };
})();
```

---

## 6. Verification Checklist & Success Metrics
1. **Immediate Zero-Latency First Paint**: Background color and typography render synchronously with HTML parse.
2. **No Layout Shift (CLS 0.0)**: Fixed overlay spans `inset: 0` with explicit baseline styling.
3. **Contrast Compliance**: APCA / WCAG AA compliant on both Obsidian (#08080a) and Porcelain (#fcfcfd).
4. **Smooth Exit Transition**: Seamless handoff to the loaded PWA without flashes, stutters, or remaining DOM clutter.
