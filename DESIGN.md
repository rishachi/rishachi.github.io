# DESIGN.md — Phat Tran (RiSH) Portfolio

## Overview

**Design Concept:** **Atmospheric Studio Glass** — fusing Google Labs' *Atmospheric Glass* translucency and depth hierarchy with the precision of a Japanese 2D Anime Production Desk (`Layout / Genga / Douga & Shiage`).

**Goals:**
- Keep the site 100% static (pure HTML/CSS/JS, zero frameworks, zero build step) for GitHub Pages.
- Give the UI chrome luminous midnight depth (translucent frosted glass shells, 1px specular top-edge hairlines, calm cyan/genga atmospheric light pools) while guaranteeing **zero color cast or blur** over actual artwork.
- Lock typography, contrast ratios, motion physics, and responsive rules so every future edit stays visually cohesive across English and Japanese.

## Colors

```yaml
colors:
  bg: "#0a0d14"
  bg-deep: "#070a10"
  glass: "rgba(17, 22, 34, 0.68)"
  glass-strong: "rgba(13, 17, 27, 0.84)"
  glass-hover: "rgba(26, 33, 50, 0.78)"
  surface: "#121724"
  surface-2: "#192031"
  surface-hover: "#212a3f"
  border: "rgba(243, 240, 234, 0.11)"
  border-strong: "rgba(243, 240, 234, 0.22)"
  specular: "rgba(255, 255, 255, 0.10)"

  ink: "#f4f1eb"
  ink-soft: "#d9d5cc"
  ink-muted: "#a3adc0"

  accent: "#ff5738"
  accent-fill: "#d6361b"
  accent-fill-hover: "#e34226"
  accent-soft: "rgba(255, 87, 56, 0.14)"

  cyan: "#38bdf8"
  cyan-soft: "rgba(56, 189, 248, 0.14)"
  ok: "#22c55e"
  ok-soft: "rgba(34, 197, 94, 0.14)"

  stage-dark: "#07080b"
  paper-white: "#ffffff"
```

**Contrast & Interpolation Rules:**
- Body text, secondary labels, and buttons must meet **WCAG AA (`>= 4.5:1`)**; large headings (`>= 24px` or `>= 18.66px` bold) and UI focus rings must meet **`>= 3:1`**.
- Use `accent-fill` (`#d6361b`, hover `#e34226`) for filled buttons/badges carrying white `#ffffff` text (~`4.96:1` contrast). Reserve bright `accent` (`#ff5738`) for text, eyebrows, aliases, active borders, and glows on dark backgrounds (`> 6:1`).
- Specify explicit `in oklab` (neutral blends and radial pools) or `in oklch` (vivid accent gradients) with progressive fallback tokens (`--in-oklab`, `--in-oklch`).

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
  email-link:
    fontSize: "clamp(0.95rem, 0.82rem + 0.5vw, 1.15rem)"
    fontFamily: "mono"
    fontWeight: 700
```

**Typography Rules:**
- Fluid `clamp()` scales combine font-relative (`rem`) and viewport (`vw`) units with `max <= 2.5 * min` so browser zoom up to 200% works cleanly (WCAG 1.4.4).
- Japanese mode (`html[lang="ja"]`) enforces `line-break: strict; word-break: auto-phrase; overflow-wrap: break-word;` and `word-break: keep-all` on compact navigation/tab pills to prevent awkward Kanji/Kana splits.
- All timecodes (`00 + 01k`), frame counters (`F 001 / 084 · 24fps`), technical metadata, and tool labels use `JetBrains Mono`.

## Layout & Spacing

```yaml
layout:
  container-max: "1220px"
  gutter: "clamp(1rem, 3.2vw, 2.5rem)"
  header-height: "4rem"
  section-padding-y: "clamp(3.5rem, 7vw, 5.5rem)"
  grid-pattern-size: "64px"
  blocks:
    - "01 · Hero & Instant 24fps Showreel Deck"
    - "02 · Interactive Cut Breakdown Viewer (Before/After)"
    - "03 · Selected Works Archive (All / Layout / Genga / Douga-Paint)"
    - "04 · Contact, ICT/JST Clocks, Quick Spec & Credits"
```

**Responsive & Container Rules:**
- Use dynamic viewport units (`dvh` with `svh` fallback) on dialogs and media stages so mobile browser bars never clip controls.
- Use CSS `@container` queries on `.breakdown-shell` (`max-width: 680px`) and `.panel` (`max-width: 420px`) so internal grids adapt to their own box width rather than only viewport breakpoints.
- Keep `.reel-clips` horizontally scrollable on small mobile screens (`<= 640px`) so the Showreel viewport stays higher above the fold.

## Elevation & Depth

```yaml
elevation:
  level-0-canvas: "Midnight #0a0d14 + masked 64px registration grid + oklab radial light pools (cyan, genga, subtle indigo)"
  level-1-glass: "rgba(17, 22, 34, 0.68) + blur(18px) saturate(140%) + inset 0 1px 0 rgba(255,255,255,0.10) + multi-layer drop shadow"
  level-2-header-hover: "Sticky header blur(20px) saturate(150%); card hover translateY(-4px) + cyan halo hairline + stronger specular edge"
  level-3-top-layer: "Native <dialog> modal lightbox with dark blurred ::backdrop and overscroll-behavior: contain"
```

## Shapes & Motion

```yaml
shapes:
  radius: "10px"
  radius-sm: "6px"
  radius-pill: "999px"

motion:
  ease: "cubic-bezier(0.22, 1, 0.36, 1)"
  scroll-progress: "CSS scroll(root block) transform: scaleX(0 -> 1) + rAF scroll listener fallback"
  scroll-reveal: "CSS view() entry 0% entry 16% on section heads & breakdown shell (compositor transform + opacity)"
  view-transitions: "Same-document startViewTransition() for Selected Works filter & Breakdown cut swaps (180ms)"
  dialog-top-layer: "@starting-style + transition-behavior: allow-discrete + overlay + data-closing exit fallback"
```

**Motion Guardrails:**
- Animate only compositor-friendly properties (`transform`, `opacity`).
- Wrap non-essential motion in `@media (prefers-reduced-motion: no-preference)` and short-circuit JS transitions when `prefers-reduced-motion: reduce` is active.
- Never hide critical bottom-of-page panels (such as `#contact .panel`) behind scroll-reveal opacity states that could stall on tall viewports.

## Accessibility & Guardrails

- **Artwork Fidelity Rule (Non-negotiable):** `.reel-viewport`, `.compare-stage`, `.work-card__media`, and `.lightbox__stage` MUST remain **100% opaque** (`#07080b` for video/cinema stages, `#ffffff` for lineart/white-paper sheets) with **zero glass tint or backdrop blur** layered on top of drawings.
- **Target Sizes (WCAG 2.5.8):** All interactive controls maintain `min-block-size: 32px` (buttons `36px`) on desktop, bumping to `44px` on `@media (pointer: coarse)`.
- **ARIA & Keyboard Integrity:**
  - Every `[role="tab"]` sits directly inside a `[role="tablist"]` with full `ArrowLeft`, `ArrowRight`, `Home`, and `End` keyboard navigation.
  - Bilingual fragments (`hero.roleSub`) carry accurate `lang` attributes (`ja` when page is `en`, `en` when page is `ja`).
  - Data tables include semantic `<caption>` and `<th scope="col">`.
  - Skip link targets `<main id="main" tabindex="-1">`.
  - High-visibility `:focus-visible` ring (`2px solid var(--cyan)`, `outline-offset: 3px`) with `forced-colors: active` support.
- **Content Integrity:** Strictly genuine hand-drawn artwork and verified credits only — zero AI-generated sheets, zero fabricated credits, zero exposed placeholders.

### Anti-Slop Rules (`@gkurttech` Part 1)
Lock these 10 craft guardrails on every future edit (paired with a strict `4 / 8 / 16 / 24px` spacing rhythm):
1. **No colored left borders:** Never put decorative colored accent bars/dashes beside eyebrows, cards, or list rows.
2. **Delete extra text:** If tabs, headings, or visuals already explain a section, omit the redundant sub-paragraph.
3. **Never nest modals:** Keep at most one top-layer `<dialog>` open at a time (no dialog launched from inside another dialog).
4. **Write plain copy:** Short, concrete studio language — zero hype or filler buzzwords.
5. **Critique it, then delete more:** Strip chrome that repeats nearby labels (e.g., redundant `24FPS` header tag, hero tool chip boxes).
6. **Badges are for exceptions:** Only flag playable `▶ 24fps` video cuts (and the single availability status pill); leave static images completely unobstructed.
7. **No layout shift:** Reserve intrinsic dimensions (`aspect-ratio`, `width`/`height`, `min-block-size`) for media, async tab bars, and grids.
8. **Make the full row clickable:** External credit links and row actions (`.credits-link`, `.email-box`) span the full interactive row.
9. **Study real apps:** Prefer subtle solid hairlines over decorative dashed borders or nested cards-inside-cards.
10. **Use one skeleton:** Show a single unified surface skeleton while async data loads (`aria-busy="true"`), never noisy per-field shimmers.
