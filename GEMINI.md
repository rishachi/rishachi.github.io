# GEMINI.md — Art Director & Engineering Rules (`rishachi.github.io`)

## 1. Identity
- **Creator:** **Trần Tấn Phát (RiSH)**
- **Disciplines:** 2D Animator specializing in **Layout (LO)**, **Key Animation (Genga / 原画)**, **Clean-up / In-between (Douga / 動画)**, and **Digital Coloring (Shiage / 仕上げ)** using **Clip Studio Paint EX** & **RETAS PaintMan**.
- **Portfolio Purpose:** Flagship online cut-bag & showreel for `rishachi.github.io`.

## 2. Target Audience
- International **Animation Directors (Sakkan / 作監)** and **Production Assistants (Seisaku Shinkou / 制作進行)**.
- Every interaction, typographic label, and visual specimen must communicate authentic studio production discipline cleanly across EN / JP / VI without fluff or invented credits.

## 3. Aesthetic Direction
- **Core Visual Language:** High-contrast **Editorial Swiss Grid** meets **Japanese Anime Production X-Sheet (Timesheet)** brutalism.
- **Hard Prohibitions:**
  - Strictly **NO** generic purple/blue AI SaaS gradients.
  - Strictly **NO** centered Bootstrap-style card grids, generic glassmorphism pills, or decorative filler copy.
  - Typography, hairlines, registration marks (tap holes / peg bars), frame counters (`koma`), and cut numbers lead the composition.

## 4. Official Color Palette
| Token | Role | Hex |
| :--- | :--- | :--- |
| Deep Ink Black | Primary ink / Darkroom surface / Hairline borders | `#0A0A0C` |
| Raw Animation Paper Off-White | Primary light-table paper ground / Light ink | `#F4F3EF` |
| Genga Blue Pencil Accent | Layout guides, Genga roughness & interactive focus | `#2B6CB0` |
| Shadow Markup Red | Kage (shadow) tracing, active cues & X-Sheet accents | `#E53E3E` |

## 5. Performance & Technical Budget (Locked 60fps on GTX 1650)
- **Target Frame Rate:** Must run locked at **60fps** on mid-range GPUs (NVIDIA GTX 1650 class).
- **Preferred Rendering Primitives:**
  - Hardware-accelerated CSS transforms (`transform`, `opacity` only for motion — avoid layout thrashing on `top/left/width/height`).
  - Lightweight **HTML5 Canvas** (2D / focused shaders) and **GSAP ScrollTrigger** + **Lenis** smooth scrolling.
  - Strictly **avoid** heavy, unoptimized 3D models, large multi-pass post-processing pipelines, or unthrottled scroll listeners.
- **Asset & Tooling Discipline:**
  - Keep `*.mp4`, `*.webm`, `*.mov`, `*.tga`, `*.clip`, `*.psd`, `node_modules/`, `dist/`, and `_references/` ignored in `.agentignore` so context remains small and fast.
  - Reference upstream patterns locally from `_references/lenis` and `_references/codrops-typo`, verify live APIs via **Context7 MCP**, and audit runtime FPS, console errors, and responsive layouts via **Playwright MCP**.
