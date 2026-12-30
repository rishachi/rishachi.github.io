# RiSH Portfolio — Master Design System (`ui-ux-pro-max` + ECHO v11.1)

Generated with `ui-ux-pro-max` (`Scroll-Triggered Storytelling` + `Brutalism`) and reconciled with the approved **ECHO // Cobalt X-Sheet Kinetic Collage** visual identity.

## Tokens
- **Cobalt Paper (Default Light):** `--bg: #f8f9fd`, `--bg-elevated: #ffffff`, `--ink: #06070b`, `--ink-muted: #474e66`, `--signal: #0d25f5` (`#ffffff` ink, `8.08:1`), `--crimson: #c91616`.
- **Cobalt Noir (Toggle Dark, `data-theme="noir"`):** `--bg: #060812`, `--bg-elevated: #0d1124`, `--ink: #f8f9fd`, `--ink-muted: #98a4cc`, `--signal: #2448f5` (`#ffffff` ink, `6.32:1`), `--signal-text: #82a6ff`, `--crimson: #ff4d4d`.
- **Timing Tokens:** `--dur-micro: 120ms`, `--dur-exit: 150ms`, `--dur-ui: 220ms`, `--dur-panel: 300ms`, `--dur-stage: 580ms`.
- **Guide / Scrim Tokens:** `--guide-action: #82a6ff`, `--guide-title: #ff6b6b`, `--cinema-scrim: rgba(6, 7, 11, 0.92)`.

## Key Rules Applied
1. **Accessibility (CRITICAL):** WCAG AA `>= 4.5:1` in both themes, `aria-current="location"` on active nav links, `focus-visible` outlines, `aria-live="polite"` announcements, `prefers-reduced-motion` safety.
2. **Touch & Mobile (CRITICAL):** Safe-area 4-item `[data-mobile-nav]` (`>= 50px` height), no hover-only duotone trap on touch (`@media (hover: hover) and (pointer: fine)`).
3. **Icons & Discipline:** Unified inline SVG icons (`src/components/ui/Icons.jsx`), zero emojis, zero middots.
4. **Performance & Motion:** GPU-composited `transform`/`opacity` only (`scaleX` split gauge, `translate3d` Z-stack staircase), `React.memo` on `GridCard`, `WebP/WebM` media with explicit dimensions.
