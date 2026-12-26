# DESIGN.md — Phat Tran (RiSH) Portfolio (v6.0)

## Overview

**Design Concept:** **Tokyo Anime Monograph & Production Desk** — blending Japanese print-editorial discipline (`Science SARU` / `Studio Colorido` clarity), a dual-theme **Cinema Darkroom / Genga Paper Light Table** switch, authentic animation-desk metaphors (3-hole pegbar, onion-skin Light Table, `yubi-para` Flip A/B, 24fps X-sheet stepping), and `deslop-ui` restraint.

**Goals:**
- Keep the site 100% static (pure HTML/CSS/JS, zero frameworks, zero build step) for GitHub Pages.
- Immediate motion proof above the fold (auto-playing muted 24fps Showreel, reduced-motion safe) + instant hover-to-play video previews in the archive.
- Zero visual slop: no eyebrows, no zero-padded section numbers, no all-caps labels, no fake live dots, no purple gradients, no emojis, no made-up numbers, no nested bordered boxes.
- Keep **zero color cast or blur** over actual artwork (`#07080b` cinema stage / `#ffffff` animation paper).

## Colors (Dual Theme)

```yaml
cinema-dark:
  bg: "#09090b"
  bg-deep: "#050507"
  surface: "#111114"
  surface-2: "#18181c"
  border: "rgba(244, 241, 234, 0.11)"
  border-strong: "rgba(244, 241, 234, 0.22)"
  ink: "#f4f1ea"
  ink-soft: "#d5d0c6"
  ink-muted: "#9e9a90"
  accent: "#ff5738"
  accent-fill: "#d6361b" # 4.77:1 white text
  cyan: "#38bdf8"
  cyan-ink: "#bae6fd"

genga-paper:
  bg: "#f4f0e6"
  bg-deep: "#ebe5d8"
  surface: "#fbf8f1"
  surface-2: "#eee9dc"
  border: "rgba(20, 20, 22, 0.13)"
  border-strong: "rgba(20, 20, 22, 0.26)"
  ink: "#141416"
  ink-soft: "#2e2d2a"
  ink-muted: "#57544d"
  accent: "#c82e14"
  accent-fill: "#c82e14" # 5.32:1 white text
  cyan: "#0b5cad"
  cyan-ink: "#084785"
```

**Contrast & Color Rules:**
- Every body text, secondary label, interactive link, and button must meet **WCAG AA (`>= 4.5:1`)** in **both** Cinema Dark and Genga Paper modes.
- One filled primary accent CTA per view uses `accent-fill`. Active tabs, filters, clips, mode pills, and the play toggle use crisp neutral `ink` fill / `bg` text.
- `.reel-viewport` and `.lightbox__stage` always stay `#07080b`; `.compare-frame` adapts to `#ebe5d8` in Paper mode so white Genga sheets blend naturally beneath the 3-hole pegbar.

## Typography

```yaml
typography:
  sans: "Archivo, Noto Sans JP, system-ui, -apple-system, Segoe UI, sans-serif"
  jp: "Noto Sans JP, Archivo, system-ui, sans-serif"
  mono: "JetBrains Mono, ui-monospace, SFMono-Regular, Consolas, monospace"

  hero-name:
    fontSize: "clamp(2.55rem, 1.7rem + 3.4vw, 4.65rem)"
    fontWeight: 900
    lineHeight: 0.94
    letterSpacing: "-0.04em"
  section-title:
    fontSize: "clamp(1.7rem, 1.2rem + 2vw, 2.65rem)"
    fontWeight: 800
    lineHeight: 1.08
    letterSpacing: "-0.03em"
```

- Use body font (`Archivo` / `Noto Sans JP`) for all navigation, buttons, tabs, headings, and labels.
- Reserve `JetBrains Mono` (`tabular-nums`) strictly for machine/numeric values: timecodes (`00 + 01k`), frame counters (`F 001 / 084`), FPS/durations, years, email, opacity %, and live clocks.
- Vertical Japanese editorial margin rail (`作画ポートフォリオ — 24FPS`) appears quietly along the left margin only at `>= 1420px`.

## Signature Anime Studio Features

1. **Above-the-Fold 24fps Showreel Deck:** Auto-plays muted (respecting `prefers-reduced-motion`), with `,` / `.` 1/24s frame stepping, `0.5x` slow-motion toggle, X-sheet `[Sec + Koma]` readout, and zero-jump viewport height across clips.
2. **Interactive Cut Breakdown (3-Hole Pegbar + Light Table):**
   - Subtle architectural `タップ穴` (3-hole Japanese registration pegbar SVG) frames the active cut.
   - **Split Wipe** mode for classic horizontal slider comparison.
   - **Light Table (`透過 トレース台`)** mode stacks layers with a smooth `0–100%` onion-skin opacity slider.
   - **Flip A/B (`指パラ切替` / key `F`)** swaps top/bottom stages instantly to check line registration like finger-flipping paper.
3. **Editorial Asymmetric 12-Col Works Grid + Hover-to-Play:**
   - Zero-orphan `4/4/4` and `7/5` editorial spreads on desktop (`>= 960px`) with unified row heights on paired feature cards.
   - Hovering video cards spawns a muted 24fps `<video>` preview (cleaned up on leave) with subtle sibling dimming (`:has(.work-card:hover)`).
4. **Native `<dialog>` Lightbox with 24fps Transport:** Stepping `,` / `.` inside any video lightbox advances exact 1/24s frames with X-sheet timecode and `0.5x` playback toggle.
5. **Cinema Dark / Genga Paper Theme Toggle:** Persisted in `localStorage` (`rish:theme`) with pre-paint inline hydration and full WCAG AA parity.

## Layout, Shapes & Motion

- **Container:** `1320px` max width, crisp architectural corners (`radius: 4px`, `radius-sm: 3px`).
- **Elevation:** Flat solid surfaces (`var(--surface)`) for cards and decks; translucent blur reserved strictly for sticky header, lightbox dialog, and toast.
- **Motion (v6.2 — inspired by `motion`, `ola`, and `anime.js`, zero external deps):**
  - CSS `linear()` spring tokens (`--spring-snappy`, `--spring-gentle`) for tactile press feedback, sliding capsules, and arrow nudges.
  - Lightweight `createSpring` damped Hooke's-law physics engine powering Breakdown wipe/onion interpolation and magnetic primary CTAs (`<= 4.5px`, fine pointer only).
  - Shared-element `.pill-glide` sliding active capsules across language switch, reel clips, cut tabs, comparison modes, and works filters (preserved across re-renders & resizes via `ResizeObserver`).
  - Scroll-spy `.nav-glide` indicator sliding underneath active navigation links via `IntersectionObserver`.
  - Choreographed staggered entrance for Hero copy & Works cards (`.reel-deck` stays immediately visible for instant LCP) + pegbar flash/kick on `Flip A/B`.
  - Strict `prefers-reduced-motion` safety across every spring, glide, preview, and entrance animation.
