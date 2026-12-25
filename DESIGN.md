# DESIGN.md — Phat Tran (RiSH) Portfolio

## Overview

**Design Concept:** **Quiet Studio Glass** — pairing restrained translucent desk surfaces with the discipline of `deslop-ui` and a Japanese 2D Anime Production Desk (`Layout / Genga / Douga & Shiage`).

**Goals:**
- Keep the site 100% static (pure HTML/CSS/JS, zero frameworks, zero build step) for GitHub Pages.
- Zero visual slop: no eyebrows, no zero-padded section numbers, no all-caps labels, no decorative glows/gradients/pulsing dots, no nested bordered boxes, and no repeated facts across sections.
- Keep **zero color cast or blur** over actual artwork (`#07080b` cinema stage / `#ffffff` animation paper).

## Colors

```yaml
colors:
  bg: "#0b0e14"
  bg-deep: "#070a10"
  glass: "rgba(17, 22, 34, 0.68)"
  glass-strong: "rgba(13, 17, 27, 0.84)"
  glass-hover: "rgba(26, 33, 50, 0.78)"
  surface: "#121724"
  surface-2: "#192031"
  surface-hover: "#212a3f"
  border: "rgba(243, 240, 234, 0.11)"
  border-strong: "rgba(243, 240, 234, 0.22)"
  specular: "rgba(255, 255, 255, 0.08)"

  ink: "#f4f1eb"
  ink-soft: "#d9d5cc"
  ink-muted: "#a3adc0"

  accent: "#ff5738"
  accent-fill: "#d6361b"
  accent-fill-hover: "#e34226"
  cyan: "#38bdf8"

  stage-dark: "#07080b"
  paper-white: "#ffffff"
```

**Contrast & Color Rules:**
- Body text, secondary labels, and buttons must meet **WCAG AA (`>= 4.5:1`)**; large headings and UI focus rings must meet **`>= 3:1`**.
- One filled primary accent CTA per view uses `accent-fill` (`#d6361b`, white text `4.77:1`). Active tabs, filters, clips, and the play toggle use crisp high-contrast neutral ivory (`ink` fill / `bg` text, `> 16:1`).
- Flat midnight `#0b0e14` canvas — zero radial glow blobs or multi-color gradients on UI chrome.

## Typography

```yaml
typography:
  sans: "Archivo, Noto Sans JP, system-ui, -apple-system, Segoe UI, sans-serif"
  jp: "Noto Sans JP, Archivo, system-ui, sans-serif"
  mono: "JetBrains Mono, ui-monospace, SFMono-Regular, Consolas, monospace"

  hero-name:
    fontSize: "clamp(2.25rem, 1.5rem + 3.1vw, 4.1rem)"
    fontWeight: 900
    lineHeight: 0.98
    letterSpacing: "-0.035em"
  section-title:
    fontSize: "clamp(1.6rem, 1.15rem + 1.8vw, 2.4rem)"
    fontWeight: 800
    lineHeight: 1.12
    letterSpacing: "-0.025em"
  hero-role:
    fontSize: "clamp(1.05rem, 0.9rem + 0.65vw, 1.35rem)"
    fontWeight: 700
    lineHeight: 1.35
```

**Typography Rules:**
- Use body font (`Archivo` / `Noto Sans JP`) for all navigation, buttons, tabs, headings, and labels.
- Reserve `JetBrains Mono` (`tabular-nums`) strictly for literal machine/numeric values: timecodes (`00 + 01k`), frame counters (`F 001 / 084`), FPS/durations, years, email, and live clocks.
- Zero `text-transform: uppercase` anywhere in the UI.
- Zero middot (`·`) or pipe (`|`) separator chains in prose or metadata lists.
- Japanese mode enforces `line-break: strict; word-break: auto-phrase; overflow-wrap: break-word;`.

## Layout & Spacing

```yaml
layout:
  container-max: "1220px"
  gutter: "clamp(1rem, 3.2vw, 2.5rem)"
  header-height: "4rem"
  spacing-scale: "4 / 8 / 16 / 24px rhythm"
  blocks:
    - "Hero & 24fps Showreel"
    - "Cut Breakdown"
    - "Selected Works (URL-synced ?filter= and ?cut=)"
    - "Contact & Quick Spec"
```

**Responsive & Container Rules:**
- Use `dvh` (with `svh` fallback) on dialogs and media stages.
- Use CSS `@container` queries on `.breakdown-shell` and `.contact-col`.
- Keep `.reel-clips` horizontally scrollable on small mobile screens (`<= 640px`).
- Never nest bordered boxes: `.contact-col` is borderless so direct-email, social tiles, clocks, and credits sit on a single visual plane.

## Elevation & Depth

```yaml
elevation:
  level-0-canvas: "Flat midnight #0b0e14 + masked 64px architectural desk grid"
  level-1-glass: "Translucent surface rgba(17,22,34,0.68) + blur(18px) saturate(130%) + subtle 1px hairline border"
  level-2-header: "Sticky header rgba(11,14,20,0.82) + blur(20px)"
  level-3-top-layer: "Native <dialog> lightbox with dark blurred ::backdrop and overscroll-behavior: contain"
```

## Shapes & Motion

```yaml
shapes:
  radius: "10px"
  radius-sm: "6px"
  radius-pill: "999px"

motion:
  ease: "cubic-bezier(0.22, 1, 0.36, 1)"
  scroll-progress: "Solid 2px accent bar via CSS scroll(root block) transform: scaleX(0 -> 1) + rAF fallback"
  scroll-reveal: "CSS view() entry 0% entry 16% on section heads & breakdown shell"
  view-transitions: "Same-document startViewTransition() for Works filter & Breakdown cut swaps (:root excluded so clicks stay live)"
  dialog-top-layer: "@starting-style + transition-behavior: allow-discrete + overlay + data-closing exit fallback"
```

## Accessibility & Guardrails

- **Artwork Fidelity Rule:** `.reel-viewport`, `.compare-stage`, `.work-card__media`, and `.lightbox__stage` stay 100% opaque (`#07080b` or `#ffffff`) with zero tint, corner brackets, or blur over drawings.
- **Target Sizes (WCAG 2.5.8):** `min-block-size: 32px` (buttons `36px`) desktop, `44px` on `@media (pointer: coarse)`.
- **ARIA & Keyboard Integrity:** Proper `role="tablist"` ownership with arrow/Home/End navigation, dynamic `lang` on bilingual subtitle, semantic table `<caption>`, `<main tabindex="-1">`, and high-contrast `:focus-visible`.
- **Content Integrity:** Strictly genuine hand-drawn artwork and verified credits only.
- **Deslop UI Discipline:** Plain literal copy, one fact per page, zero fake live dots, zero decorative status pills, zero purple gradients, zero emoji icons, zero made-up numbers, neutral non-interactive headings (cyan reserved for interactive links & machine timecode), exception-only badge (`▶ 24fps` on playable videos), single unified loading skeleton, full-row clickable actions, URL-synced tabs/filters, zero nested modals, zero zombie code.
