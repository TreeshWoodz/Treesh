{
  "design_system_name": "Neon Arcade UI Overhaul (Canvas Game CSS Override)",
  "brand_attributes": ["arcade-electric", "high-clarity", "tactile", "fast", "friendly-chaos"],
  "constraints": {
    "do_not_break": "Do not rename/remove existing ids/classes; only add an override layer (new classes/attributes ok).",
    "performance": "Avoid backdrop-filter blur over live canvas; prefer solid scrims + subtle borders/glows.",
    "tech": "Vanilla JS + CSS (single override stylesheet).",
    "testing": "All interactive + key informational elements MUST include data-testid (kebab-case)."
  },
  "tokens": {
    "colors": {
      "bg": {
        "midnight": "#05060f",
        "deep": "#0c0c22",
        "panel": "rgba(12,12,34,0.92)",
        "panel2": "rgba(5,6,15,0.88)",
        "scrim": "rgba(0,0,0,0.62)",
        "scrimStrong": "rgba(0,0,0,0.78)"
      },
      "neon_identity_keep": {
        "pink": "#ff3db5",
        "cyan": "#2de2ff",
        "violet": "#9b6bff",
        "lime": "#c6ff3d",
        "gold": "#ffd23d"
      },
      "text": {
        "primary": "rgba(255,255,255,0.92)",
        "secondary": "rgba(255,255,255,0.72)",
        "muted": "rgba(255,255,255,0.56)",
        "disabled": "rgba(255,255,255,0.38)"
      },
      "stroke": {
        "hairline": "rgba(255,255,255,0.10)",
        "outline": "rgba(255,255,255,0.16)",
        "focus": "rgba(45,226,255,0.85)"
      },
      "state": {
        "success": "#c6ff3d",
        "warning": "#ffd23d",
        "danger": "#ff4d6d",
        "info": "#2de2ff"
      }
    },
    "radius": {
      "xs": "8px",
      "sm": "12px",
      "md": "16px",
      "lg": "20px",
      "pill": "999px"
    },
    "spacing": {
      "2": "8px",
      "3": "12px",
      "4": "16px",
      "5": "20px",
      "6": "24px",
      "8": "32px",
      "10": "40px"
    },
    "type": {
      "font_title": "Baloo 2, Baloo, system-ui, sans-serif",
      "font_label": "Rajdhani, Orbitron, system-ui, sans-serif",
      "font_numbers": "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
      "scale": {
        "title_xl": "clamp(28px, 3.2vw, 44px)",
        "title_l": "clamp(22px, 2.4vw, 32px)",
        "h": "18px",
        "body": "14px",
        "small": "12px",
        "micro": "11px"
      },
      "tracking": {
        "labels": "0.08em",
        "numbers": "0.02em"
      }
    },
    "shadow": {
      "panel": "0 18px 50px rgba(0,0,0,0.55)",
      "lift": "0 10px 24px rgba(0,0,0,0.45)",
      "inset": "inset 0 1px 0 rgba(255,255,255,0.08)",
      "glow_cyan": "0 0 0 1px rgba(45,226,255,0.22), 0 0 18px rgba(45,226,255,0.18)",
      "glow_pink": "0 0 0 1px rgba(255,61,181,0.22), 0 0 18px rgba(255,61,181,0.16)",
      "glow_lime": "0 0 0 1px rgba(198,255,61,0.20), 0 0 16px rgba(198,255,61,0.14)"
    },
    "z_index": {
      "hud": 50,
      "toast": 80,
      "scrim": 90,
      "modal": 100,
      "tooltip": 110
    }
  },
  "css_scaffold": {
    "instructions": "Add these as CSS variables + utility classes in the override stylesheet. Do NOT use backdrop-filter blur.",
    "snippet": ":root{--bg-0:#05060f;--bg-1:#0c0c22;--pink:#ff3db5;--cyan:#2de2ff;--violet:#9b6bff;--lime:#c6ff3d;--gold:#ffd23d;--txt:rgba(255,255,255,.92);--txt2:rgba(255,255,255,.72);--stroke:rgba(255,255,255,.16);--r-md:16px;--s4:16px;--shadow-panel:0 18px 50px rgba(0,0,0,.55);}\n.ui-panel{background:rgba(12,12,34,.92);border:1px solid rgba(255,255,255,.12);border-radius:var(--r-md);box-shadow:var(--shadow-panel),inset 0 1px 0 rgba(255,255,255,.08);}\n.ui-noise:before{content:'';position:absolute;inset:0;pointer-events:none;opacity:.06;background-image:url('data:image/svg+xml,%3Csvg xmlns=\"http://www.w3.org/2000/svg\" width=\"120\" height=\"120\"%3E%3Cfilter id=\"n\"%3E%3CfeTurbulence type=\"fractalNoise\" baseFrequency=\"0.9\" numOctaves=\"2\" stitchTiles=\"stitch\"/%3E%3C/filter%3E%3Crect width=\"120\" height=\"120\" filter=\"url(%23n)\" opacity=\"0.35\"/%3E%3C/svg%3E');mix-blend-mode:overlay;}"
  },
  "layout": {
    "grid": {
      "desktop_safe_margins": "24px from edges (HUD), 32px for modals",
      "mobile_safe_margins": "16px portrait, 12px landscape",
      "lobby_modes_grid": {
        "desktop": "19 modes: 5 columns x 4 rows (last row 4), gap 16px, card min 180x120",
        "tablet": "4 columns, gap 14px",
        "mobile_portrait": "2 columns, gap 12px, card min 156x104",
        "mobile_landscape": "3 columns, gap 12px"
      }
    }
  },
  "modal_system": {
    "anatomy": {
      "header": "48px min height; left: icon+title; right: close button. Title uses title_l; subtitle uses small/muted.",
      "body": "Scrollable region; 16–20px padding; section dividers 1px hairline.",
      "footer": "Action row; primary on right, secondary on left; 12px gap; sticky footer on mobile sheets."
    },
    "desktop_dialog": {
      "position": "Centered",
      "size": "width: min(720px, calc(100vw - 64px)); max-height: min(720px, calc(100vh - 96px))",
      "surface": "panel bg + 1px outline + subtle inner highlight; optional neon corner ticks (2px)",
      "scrim": "rgba(0,0,0,0.62) (no blur)",
      "close": "44x44 hit area; icon 20px; hover glow cyan"
    },
    "mobile_bottom_sheet": {
      "trigger": "<900px OR portrait",
      "size": "height: min(78vh, 680px); width: 100vw; border-radius: 20px 20px 0 0",
      "handle": "Top handle 36x4, radius pill, color rgba(255,255,255,0.22)",
      "scrim": "rgba(0,0,0,0.78)",
      "gesture": "Drag-to-close; snap points 40% and 78%"
    },
    "modal_types": {
      "settings_help": "Tabbed body (Settings / Controls / Accessibility / Credits).",
      "per_mode_settings": "Left column (or top on mobile): toggles/sliders; right: preview card.",
      "party_setup": "Roster list + invite code row with copy button.",
      "shop": "Category chips row + item grid; sticky cart summary footer.",
      "character_studio": "3-step wizard: Base / Colors / Emotes; big preview area.",
      "profile_trophies": "Header with avatar + stats; trophy grid with filters.",
      "pause": "Compact sheet with Resume primary; Settings secondary; Quit destructive.",
      "round_victory_results": "Hero stat card + timeline feed; CTA: Play Again primary."
    }
  },
  "hud": {
    "common_rules": {
      "hit_targets": "Min 44x44 for touch; add invisible padding via :before if needed.",
      "readability": "HUD panels use solid/semi-solid fills; no gradients behind text.",
      "numbers": "Use monospace for score/timer; align right; tabular-nums if available."
    },
    "desktop_ge_900": {
      "top_bar": {
        "height": "56px",
        "left_cluster": "Mode pill (max 220px) + goal meter (240px)",
        "center": "Timer (min 120px) + round indicator",
        "right_cluster": "Scoreboard button + Pause button"
      },
      "bottom_right": "Ability button 64x64 + power-up chips row (3–5 chips, 40x28 each) above it",
      "bottom_left": "Emote button 56x56 + quick chat (optional)",
      "right_edge": "Event feed: 320px wide, max 40vh, anchored top-right under top bar"
    },
    "mobile_portrait_390x844": {
      "top_bar": {
        "height": "52px",
        "layout": "Left: mode pill (160px). Center: timer (96px). Right: pause (44px)."
      },
      "goal_meter": "Below top bar full width card: 358x44 (16px side margins)",
      "bottom_controls": {
        "safe_zone": "Bottom inset 16px",
        "left": "Copycat control pad: 132x132",
        "right": "Ability 72x72 above; emote 56x56 below; spacing 12px"
      },
      "powerups": "Chips row above controls: 3 chips visible, horizontal scroll, chip 44x28"
    },
    "mobile_landscape_844x390": {
      "top_left": "Mode pill 160x36 + timer 96x36 inline",
      "top_right": "Pause 44x44 + scoreboard 44x44",
      "bottom_left": "Control pad 120x120",
      "bottom_right": "Ability 64x64 + emote 52x52",
      "event_feed": "Collapsed to icon; expands overlay panel 280px wide"
    }
  },
  "buttons": {
    "hierarchy": {
      "primary": "Neon fill (cyan OR pink depending on context) with dark text; used for Resume/Play/Confirm.",
      "secondary": "Outlined (1px) with subtle glow on hover; used for Back/Settings.",
      "ghost": "Text-only with underline-on-hover; used for Learn more.",
      "destructive": "Solid danger (#ff4d6d) with dark text; confirm requires hold-to-confirm on mobile."
    },
    "sizes": {
      "sm": "36px height, 12px horizontal padding",
      "md": "44px height, 16px padding",
      "lg": "56px height, 20px padding"
    },
    "states": {
      "hover": "Increase border alpha + single glow (no multiple glows).",
      "pressed": "Scale 0.98 + inset shadow; reduce glow.",
      "focus": "2px cyan ring (outline) + 2px offset.",
      "disabled": "Opacity 0.45; remove glow; cursor not-allowed."
    }
  },
  "cover_art": {
    "goal": "Make mode covers feel like the actual game: flea characters + arena + readable title.",
    "format": {
      "aspect": "16:9-ish crop (recommended 960x540 export; also 480x270)",
      "safe_area": "Keep key character faces inside 8% inset; title block bottom-left 28% width"
    },
    "composition_rules": [
      "Use 1 hero flea (60–70% height) + 1 secondary flea (30–40%) OR a single hero + prop.",
      "Background must be a real arena silhouette/texture from the game (no random abstract art).",
      "Add a single action cue: motion streaks, impact ring, or pickup glow (one only).",
      "Title plate bottom-left: solid panel2 with 1px outline; small neon corner tick; no gradients.",
      "Mode icon top-right in a 40px badge; color-coded by mode category (cyan/pink/violet/lime/gold).",
      "Keep palette limited: 1 dominant neon + 1 supporting neon + neutrals."
    ],
    "mode_category_color_map": {
      "party": "#ff3db5",
      "skill": "#2de2ff",
      "chaos": "#9b6bff",
      "zen": "#c6ff3d",
      "special": "#ffd23d"
    }
  },
  "motion": {
    "principles": [
      "Fast UI: 120–180ms for hover/press; 220–280ms for modal transitions.",
      "Use transform+opacity only (GPU-friendly).",
      "No universal transition: never transition: all."
    ],
    "modal": {
      "desktop_in": "opacity 0→1 + translateY(8px→0) + scale(0.98→1)",
      "sheet_in": "translateY(24px→0) + opacity 0→1",
      "easing": "cubic-bezier(0.2, 0.9, 0.2, 1)"
    },
    "hud": {
      "chip_pickup": "Pop: scale 0.9→1.05→1 (160ms)",
      "goal_meter": "Fill anim 240ms linear; pulse glow once on milestone"
    }
  },
  "accessibility": {
    "contrast": "Critical HUD text >= 4.5:1 against panel fills; avoid neon text on neon glow.",
    "focus": "Keyboard focus visible on all buttons/inputs; cyan ring.",
    "reduced_motion": "Respect prefers-reduced-motion: disable scale pops; keep opacity fades.",
    "touch": "Min 44px targets; avoid tiny close buttons; add padding hit slop."
  },
  "data_testid_convention": {
    "rule": "kebab-case describing role",
    "examples": [
      "data-testid=\"pause-menu-resume-button\"",
      "data-testid=\"settings-modal-close-button\"",
      "data-testid=\"hud-timer\"",
      "data-testid=\"lobby-mode-card-zen\"",
      "data-testid=\"shop-item-buy-button\""
    ]
  },
  "image_urls": {
    "note": "Cover art must be composed from in-game vectors/arenas; no external stock images.",
    "categories": [
      {"category": "noise_overlay", "description": "Inline SVG noise (see css_scaffold) for panels only", "urls": ["data:image/svg+xml,...(embedded)"]}
    ]
  },
  "component_path": {
    "note": "Not using shadcn (React) in this project; reference only for interaction patterns.",
    "references": [
      "Modal patterns: shadcn Dialog/Drawer anatomy",
      "Tabs/Chips patterns: shadcn Tabs/ToggleGroup"
    ]
  },
  "instructions_to_main_agent": [
    "Implement as a CSS override layer: add tokens as :root vars; create .ui-panel/.ui-btn variants; do not touch existing ids/classes (only extend selectors).",
    "Convert all modals: desktop uses centered dialog; mobile uses bottom sheet; keep header/body/footer anatomy consistent.",
    "Rebuild lobby mode cards with real in-game cover compositions per rules; ensure each card has data-testid.",
    "HUD: implement three layout maps (desktop>=900, portrait 390x844, landscape 844x390) with exact sizes above; ensure timer/score/controls have data-testid.",
    "Avoid backdrop blur; use scrim + borders + single glow per state; keep neon accents to trims, not large fills."
  ]
}

---

<General UI UX Design Guidelines>  
    - You must **not** apply universal transition. Eg: `transition: all`. This results in breaking transforms. Always add transitions for specific interactive elements like button, input excluding transforms
    - You must **not** center align the app container, ie do not add `.App { text-align: center; }` in the css file. This disrupts the human natural reading flow of text
   - NEVER: use AI assistant Emoji characters like`🤖🧠💭💡🔮🎯📚🎭🎬🎪🎉🎊🎁🎀🎂🍰🎈🎨🎰💰💵💳🏦💎🪙💸🤑📊📈📉💹🔢🏆🥇 etc for icons. Always use **FontAwesome cdn** or **lucid-react** library already installed in the package.json

 **GRADIENT RESTRICTION RULE**
NEVER use dark/saturated gradient combos (e.g., purple/pink) on any UI element.  Prohibited gradients: blue-500 to purple 600, purple 500 to pink-500, green-500 to blue-500, red to pink etc
NEVER use dark gradients for logo, testimonial, footer etc
NEVER let gradients cover more than 20% of the viewport.
NEVER apply gradients to text-heavy content or reading areas.
NEVER use gradients on small UI elements (<100px width).
NEVER stack multiple gradient layers in the same viewport.

**ENFORCEMENT RULE:**
    • Id gradient area exceeds 20% of viewport OR affects readability, **THEN** use solid colors

**How and where to use:**
   • Section backgrounds (not content backgrounds)
   • Hero section header content. Eg: dark to light to dark color
   • Decorative overlays and accent elements only
   • Hero section with 2-3 mild color
   • Gradients creation can be done for any angle say horizontal, vertical or diagonal

- For AI chat, voice application, **do not use purple color. Use color like light green, ocean blue, peach orange etc**

</Font Guidelines>

- Every interaction needs micro-animations - hover states, transitions, parallax effects, and entrance animations. Static = dead. 
   
- Use 2-3x more spacing than feels comfortable. Cramped designs look cheap.

- Subtle grain textures, noise overlays, custom cursors, selection states, and loading animations: separates good from extraordinary.
   
- Before generating UI, infer the visual style from the problem statement (palette, contrast, mood, motion) and immediately instantiate it by setting global design tokens (primary, secondary/accent, background, foreground, ring, state colors), rather than relying on any library defaults. Don't make the background dark as a default step, always understand problem first and define colors accordingly
    Eg: - if it implies playful/energetic, choose a colorful scheme
           - if it implies monochrome/minimal, choose a black–white/neutral scheme

**Component Reuse:**
	- Prioritize using pre-existing components from src/components/ui when applicable
	- Create new components that match the style and conventions of existing components when needed
	- Examine existing components to understand the project's component patterns before creating new ones

**IMPORTANT**: Do not use HTML based component like dropdown, calendar, toast etc. You **MUST** always use `/app/frontend/src/components/ui/ ` only as a primary components as these are modern and stylish component

**Best Practices:**
	- Use Shadcn/UI as the primary component library for consistency and accessibility
	- Import path: ./components/[component-name]

**Export Conventions:**
	- Components MUST use named exports (export const ComponentName = ...)
	- Pages MUST use default exports (export default function PageName() {...})

**Toasts:**
  - Use `sonner` for toasts"
  - Sonner component are located in `/app/src/components/ui/sonner.tsx`

Use 2–4 color gradients, subtle textures/noise overlays, or CSS-based noise to avoid flat visuals.
</General UI UX Design Guidelines>
