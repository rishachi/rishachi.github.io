# DESIGN.md — Phat Tran (RiSH) Portfolio (v9.0)

## Overview

**Design Concept:** **Cyber-Acid `SYSTEM` Director** — inspired by Takayuki Yoshida's `SYSTEM` motion graphic aesthetic (deep obsidian `#08090b`, electric acid-lime `#83e83c`, stark white `#ffffff`, orthogonal `1px` circuit traces, registration crosshairs `+`, chamfered polygon masks, diagonal hazard stripes, cascading hexagons, and vertical outlined `(SCROLL)`) combined with **cropped shards of Phat's own hand-drawn anime cuts**, a **3D Multi-Plane Camera Stage (Cut 230)**, and **Director's Cut Index** with floating cursor-following 24fps video preview.

**Stack:** Vite + React 19 + Tailwind CSS v4 + Radix UI (`@radix-ui/react-dialog`, `@radix-ui/react-tabs`, `shadcn/ui` pattern).

## Palette

```yaml
cyber-acid-dark-default:
  bg: "#08090b"
  bg-elevated: "#111316"
  ink: "#ffffff"
  ink-soft: "#d7dbe0"
  ink-muted: "#a1a6ae"
  acid: "#83e83c"          # #08090b ink = 13.2:1 AAA
  acid-text: "#83e83c"     # >= 12:1 on #08090b
  blue: "#60a5fa"

inverted-white:
  bg: "#f7f8f5"
  bg-elevated: "#eceee9"
  ink: "#08090b"
  ink-soft: "#26292e"
  ink-muted: "#4b5056"
  acid: "#83e83c"          # #08090b ink = 13.2:1 AAA
  acid-text: "#1f6b00"     # >= 6.2:1 on #f7f8f5
  blue: "#1d4ed8"
```

## Key Features

- **SYSTEM // 001 Kinetic Collage Hero:** Auto-playing 24fps Showreel framed in a chamfered screening plate paired with 4 clickable cropped anime cut shards (`C278`, `C230`, `C185A`, `C289`), hazard ticks, real micro-telemetry, and vertical outlined `(SCROLL)` cue.
- **002 // Z-DEPTH 3D Multi-Plane Stage (Cut 230):** Interactive 5-layer CSS 3D parallax (`BG_xa`, `Mid Pines`, `Demon A1`, `Figure B13`, `FG Grass`) with explode toggle and per-layer visibility.
- **003 // PIPELINE Cut Breakdown:** Radix Tabs, 3-hole anime pegbar (`タップ穴`), damped spring Split Wipe, Light Table onion-skin (`0–100%`), and Flip A/B (`指パラ`).
- **004 // ARCHIVE Works:** 16 cuts (`4` Layout / `6` Genga / `6` Douga & Paint) in Director's Cut Index (with floating 60fps spring-tracked live 24fps preview) + 1-click zero-orphan 12-column Grid toggle.
- **005 // CONTACT Colophon:** 1-click copy email + live ICT/JST clocks + verified KeyFrame Staff List link.
- **Accessibility:** WCAG AA/AAA contrast across both themes, keyboard navigation (`, / . / F / Escape / Arrow keys`), `prefers-reduced-motion` guardrails, zero console/network errors, zero mobile overflow.
