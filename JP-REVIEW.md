# JP-REVIEW — Japanese Localization Verification Log

This document lists all new and updated Japanese strings introduced in the `portfolio-fixes` branch. Each entry includes its localization key, original/updated Japanese text, English translation, and context for review by a native Japanese speaker or anime production director.

---

### 1. `hero.eyebrow`
- **Location**: Hero Section (`#top` eyebrow)
- **Key**: `hero.eyebrow`
- **JP Text**:
  ```text
  2Dアニメーター・原画マン (Key Animator)
  ```
- **EN Meaning**:
  "2D Animator & Key Animator (原画マン)"
- **Context & Intent**:
  Reflects the primary role targeting Japanese commercial anime studios as a Key Animator (原画マン), replacing the generic "2D Animator & Illustrator".

---

### 2. `hero.sub`
- **Location**: Hero Section (`#top` sub-lede paragraph)
- **Key**: `hero.sub`
- **JP Text**:
  ```text
  日本のアニメーション制作における原画（一原・二原）・レイアウト・キャラクター芝居を担当。ベトナムを拠点に東京のスタジオを目指して作画中。
  ```
- **EN Meaning**:
  "Handling key animation (1st/2nd key), layout, and character acting for Japanese anime productions. Based in Vietnam, drawing toward Tokyo studios."
- **Context & Intent**:
  Positions key anime production skills (Ichigen, Nigen, Layout, Character acting) prominently while removing illustration from the hero lead.

---

### 3. `about.p1`
- **Location**: About Section (`#about` lead biography paragraph)
- **Key**: `about.p1`
- **JP Text**:
  ```html
  ホーチミン市のアニメ制作現場において、<strong>レイアウト（LO）・原画（Genga）</strong>から<strong>クリンナップ・動画（Douga）</strong>、そして<strong>デジタルペイント（仕上げ / Shiage）</strong>に至るまで、2Dアニメーションの1カットを通貫して制作できるスキルを備えています。動きの設計から線の清書・彩色まで一貫して担える経験を活かし、立体感（デッサン）の維持と厳密なタイムシート設計に基づいた作画を実践しています。
  ```
- **EN Meaning**:
  "Working in anime production in Ho Chi Minh City, I possess the skills to handle an entire 2D animation cut end-to-end — from layout (LO) and key animation (Genga) through clean-up, in-betweening (Douga), and digital paint (Shiage). Leveraging experience that spans motion design to clean linework and painting, I execute animation grounded in disciplined volume control (dessin) and precise timesheet design."
- **Context & Intent**:
  Replaces previous phrasing regarding bypassing the douga phase. Accurately and neutrally presents comprehensive cut-handling competency across the full 2D pipeline (LO -> Genga -> Douga -> Shiage) using standard anime studio terminology.

---

### 4. `id.creditsVal`
- **Location**: About Section ID Card (`.idcard` Credits item)
- **Key**: `id.creditsVal`
- **JP Text**:
  ```text
  作画スタッフリスト（Tan Phat / ID: 400619） ↗
  ```
- **EN Meaning**:
  "Animation Staff List (Tan Phat / ID: 400619) ↗"
- **Context & Intent**:
  Matches the exact name spelling ("Tan Phat") indexed on the Keyframe Staff List database website for ID 400619.

---

### 5. `work.pixivTag`
- **Location**: Work Section (`.more-card` illustration hub tag)
- **Key**: `work.pixivTag`
- **JP Text**:
  ```text
  Pixiv アーカイブ · 50点以上の作品
  ```
- **EN Meaning**:
  "Pixiv Archive · 50+ Artworks"
- **Context & Intent**:
  Elevates the visibility of Pixiv as the primary repository for character designs and illustrations.

---

### 6. Credits Table Suite (`credits.*`)
- **Location**: About Section (`.credits-box` table)

| Key | Japanese Text | English Meaning | Notes |
| :--- | :--- | :--- | :--- |
| `credits.title` | `参加作品クレジット (Production Credits)` | Production Credits | Header for credits box |
| `credits.thProject` | `作品名` | Project Title | Table column: Project |
| `credits.thRole` | `担当役職` | Assigned Role | Table column: Role |
| `credits.thYear` | `制作年` | Production Year | Table column: Year |
| `credits.thStudio` | `制作スタジオ / チーム` | Studio / Team | Table column: Studio |
| `credits.commercial` | `商業アニメ作品クレジット（TV/劇場版）：秘密保持契約（NDA）に基づき、ご要望に応じて開示いたします。` | Commercial anime credits (TV/Theatrical): Disclosed upon request in compliance with Non-Disclosure Agreements (NDA). | Footer note for unlisted studio titles |

---

### 7. `alt.reelPoster`
- **Location**: Showreel Poster (`.reel__poster img`)
- **Key**: `alt.reelPoster`
- **JP Text**:
  ```text
  ファット・トラン（RiSH）アニメーション作画リール 2024-2026 ポスター
  ```
- **EN Meaning**:
  "Phat Tran (RiSH) Animation Showreel 2024-2026 Poster"
- **Context & Intent**:
  Accessible alt description for the dedicated YouTube showreel video poster.


---

### 8. Awwwards "Sakuga Atelier" Interactive Controls (`atelier.*`, `hero.*`, `reel.cue*`, `process.stack3d`, `work.*`, `douga.tabSplit`)
- **Location**: Header Control Deck, Hero WebGL Stage, Showreel Shot Breakdown, Process 3D Stack, Work Toolbar, and Douga Split Mode

| Key | Japanese Text | English Meaning | Notes |
| :--- | :--- | :--- | :--- |
| `atelier.modeLight` | `作画机（明）` | Animation Desk (Light) | Light-table paper theme toggle label |
| `atelier.modeDark` | `撮影室（暗）` | Photography / Satsuei Room (Dark) | Darkroom theme toggle label |
| `atelier.sfx` | `効果音` | Sound Effects (SFX) | Tactile Web Audio synthesizer toggle |
| `hero.onionGlsl` | `オニオンスキン [GLSL]` | Onion-Skin [GLSL] | Real-time Sobel edge-detection shader toggle |
| `hero.stageLabel` | `透過レイヤー:` | X-Ray / Loupe Layer: | Label for 5-stage hero pipeline bar |
| `reel.cue1` | `スプリント作画・インパクトカット` | Sprint Sakuga & Impact Cuts | Showreel cue 00:04 |
| `reel.cue2` | `キャラクター芝居・感情表現` | Character Acting & Emotional Expression | Showreel cue 00:18 |
| `reel.cue3` | `レイアウト（LO）・カメラワーク` | Layout (LO) & Camera Work | Showreel cue 00:34 |
| `reel.cue4` | `2Dエフェクト・髪/布・撮影処理` | 2D Effects, Hair/Cloth & Satsuei Compositing | Showreel cue 00:49 |
| `process.stack3d` | `3Dレイヤー分解表示` | 3D Exploded Layer View | Isometric 5-layer cel stack toggle |
| `work.filterAll` | `全カット (05)` | All Cuts (05) | Cut-bag filter: all works |
| `work.filterAnim` | `作画・原画・動画 (03)` | Sakuga / Genga / Douga (03) | Cut-bag filter: animation works |
| `work.filterIllust` | `キャラ設定・イラスト (02)` | Character Design & Illustration (02) | Cut-bag filter: illustration works |
| `work.viewEditorial` | `詳細シート表示` | Detailed Cut-Sheet View | Editorial layout view button |
| `work.viewGrid` | `カット袋一覧グリッド` | Cut-Bag Index Grid | Compact 2-column bento grid button |
| `douga.tabSplit` | `50/50 比較` | 50/50 Split Comparison | Side-by-side Final Cut vs Douga Line Art wipe |

---

### 9. Phase 2 — Sakuga 24fps Theatre Player & Interactive Cut Breakdown (`theatre.*`, `cbd.*`)
- **Location**: Section `01 — Showreel` Sakuga 24fps Theatre Player (`[data-sakuga-theatre]`) and Section `03.1 — GET_SET RUN` Interactive Pipeline Breakdown Console (`[data-cut-breakdown]`)

| Key | Japanese Text | English Meaning | Notes |
| :--- | :--- | :--- | :--- |
| `theatre.tabInspector` | `作画24fpsインスペクター (Cut 008)` | Sakuga 24fps Inspector (Cut 008) | Deck selector tab for native 24fps frame-stepping player |
| `theatre.tabYoutube` | `YouTube 作画リール本編 (2024–26)` | Full YouTube Showreel (2024–26) | Deck selector tab for YouTube showreel facade |
| `theatre.loopCut` | `ループ再生` | Loop Playback (Loop Cut) | Toggle button for seamless cut looping |
| `theatre.gridGuide` | `100フレーム枠・安全フレーム` | 100-Frame Field & Safe Frame Guide | Toggle button for 100-Frame Anime Camera Framing Grid SVG overlay |
| `theatre.hintKeys` | `キー操作: [,] 1コマ戻る · [.] 1コマ進む (1/24秒) · [G] カメラ枠ガイド` | Key controls: [,] Step back 1 koma · [.] Step forward 1 koma (1/24s) · [G] Camera frame guide | Instruction hint for animators & directors |
| `cbd.title` | `インタラクティブ工程比較 · カット008 パイプライン` | Interactive Pipeline Breakdown · Cut 008 Pipeline | Header title for interactive cut breakdown console |
| `cbd.s1` | `3D LO・ラフ原画` | 3D Layout & Rough Genga | Stage 01 button label |
| `cbd.s2` | `原画・影付け設計` | Genga & Shadow Design | Stage 02 button label |
| `cbd.s3` | `動画・仕上げ (CSP EX)` | Douga & Digital Paint (CSP EX) | Stage 03 button label |
| `cbd.s4` | `最終撮影 (After Effects)` | Final Satsuei Compositing (After Effects) | Stage 04 button label |
| `cbd.wipeBtn` | `A/B ワイプ比較` | A/B Wipe Compare | Toggle button for interactive wipe slider against Final Satsuei |
| `cbd.fullSheet` | `4工程シート拡大 ↗` | Enlarge 4-Stage Sheet ↗ | Button opening the full 2000px composite breakdown sheet in lightbox |

---

### 10. Phase 4 — Seisaku Direct (制作進行直通) Terminology & Quick-Copy Toast (`status`, `hero.eyebrow`, `id.roleVal`, `seisaku.*`, `toast.*`)
- **Location**: Header Webgen Status Pill, Hero Eyebrow, About ID Card Role, Hero Seisaku Direct Bar, and Contact Quick-Copy Toast

| Key | Japanese Text | English Meaning | Notes |
| :--- | :--- | :--- | :--- |
| `status` | `🟢 現在、LO・原画・第二原画・動画のご依頼を受け付けております (Available for Webgen Work)` | Currently accepting LO, 1st Key, 2nd Key, and Douga requests (Available for Webgen Work) | Prominent Header availability status pill |
| `hero.eyebrow` / `id.roleVal` | `アニメーター / 演出志望 (2D Digital Paint / 動画 / 第二原画・原画 / 3Dレイアウト / 撮影)` | Animator / Aspiring Episode Director (2D Digital Paint / Douga / 2nd & 1st Key / 3D Layout / Satsuei) | Standard Japanese anime studio pipeline role specification |
| `seisaku.label` | `制作進行直通 (SEISAKU DIRECT):` | Seisaku Shinkou Direct Contact: | Label for 1-click copy dispatch bar |
| `seisaku.copyX` | `X (@Ri_Shachi) をコピー` | Copy X (@Ri_Shachi) | 1-click copy button for X handle |
| `seisaku.copyXShort` | `X IDをコピー` | Copy X ID | Compact copy button in Contact section |
| `seisaku.copyMail` | `メールをコピー (rikun113@gmail.com)` | Copy Email (rikun113@gmail.com) | 1-click copy button for email |
| `toast.copiedX` | `✓ @Ri_Shachi をコピーしました（制作進行DM用）` | ✓ Copied @Ri_Shachi (for Production Assistant DM) | Toast confirmation when copying X handle |
| `toast.copiedMail` | `✓ rikun113@gmail.com をクリップボードにコピーしました` | ✓ Copied rikun113@gmail.com to clipboard | Toast confirmation when copying email |



---

### 11. Studio v4 (2026-12-23) — `data/i18n.json` Japanese Localization Log
- **Location**: `data/i18n.json` (`ja` locale) & `data/projects.json`

| Key | Japanese Text | English Meaning | Notes |
| :--- | :--- | :--- | :--- |
| `header.status` | `フリーランス・リモート案件受付中` | Available for Freelance / Remote | Header status pill aligned with Career Radar remote hiring |
| `hero.role` | `レイアウト・原画・動画仕上げ` | Layout / Genga / Douga & Shiage | Bilingual role headline |
| `hero.statusBadge` | `フリーランス・リモート案件受付中（単価・トライアル相談可）` | Available for Freelance / Remote (Per-cut / trial negotiable) | Hero availability summary |
| `hero.summary` | `タイムシート設計に基づいたリズム、閉じた正確な線画、Clip Studio Paint EX・RETAS PaintMan準拠のデジタル作画フローで1カットを通貫対応。有償トライアル、カット／枚単価でのリモートご依頼、日本のスタジオ様との協業に対応しております。` | End-to-end 2D cuts built on X-sheet rhythm, closed linework, and CSP EX / PaintMan workflow; ready for paid trials and per-cut / per-drawing remote work. | Market-fit positioning for Tokyo & global studios |
| `player.title` | `24fps ショーリール再生デッキ` | 24fps Showreel Deck | Lightweight `<video>` player label |
| `breakdown.stage.*` | `レイアウト (LO)` / `原画 (Genga)` / `仕上げ (Paint)` / `撮影 (Comp)` | Layout (LO) / Genga / Paint / Comp | 4-stage dual selector labels |
| `works.filter.*` | `すべて` / `レイアウト` / `原画` / `動画 / 仕上げ` / `制作ツール` | All / Layout / Genga / Douga / Paint / Workflow Tools | Archive category tabs |
| `spec.workVal` | `フリーランス / リモート · 有償トライアル可 · カット／枚単価相談可` | Freelance / Remote · Paid trial · Per-cut or per-drawing quote | Quick Spec panel |
| `spec.langVal` | `英語（ビジネス流暢）・ベトナム語（母語）・日本語（中級 / JLPT N2取得目標）` | English (Fluent) · Vietnamese (Native) · Japanese (Intermediate, targeting JLPT N2) | Language readiness |
| `contact.tzOverlap` | `時差2時間・東京の営業時間帯とリアルタイム連携可` | 2h offset — full Tokyo business-hours overlap | ICT / JST overlap note |
| `contact.cvPrint` | `経歴シートを印刷 / PDF保存` | Print / Save Spec Sheet (PDF) | Shown cleanly until `assets/cv/PhatTran_CV.pdf` is added |

---

### 12. Art Curation & Authorship Audit (2026-12-23) — `data/projects.json`
- **Location**: `data/projects.json` (`showreel.clips`, `breakdowns`, `works`)

| ID | Japanese Text | English Meaning | Notes |
| :--- | :--- | :--- | :--- |
| `c278-genga` | `カット278 — アクション原画` / `Sino Linh — カット278 二人アクション原画` | Cut 278 — Two-Character Action Genga | Verified `TANPHAT` cut; added to Hero Showreel Deck & Genga tab |
| `c224-lo` | `Sino Linh — カット224 マルチセルLO` | Cut 224 Multi-Cel Layout (LO) | Verified `TANPHAT` layout with `C① / A① / AB②` & Tsume |
| `c223-lo` | `Sino Linh — カット223 ボス構図レイアウト` | Cut 223 Boss Layout & Douga | Joint credit: `LO: TANPHAT` / `動画: HOANGNHI` |
| `c288-genga` | `Sino Linh — カット288 原画＆3コマツメ指示` | Cut 288 Genga & 3-Koma Timing Chart | Verified `TANPHAT` cut with hand-drawn `1..9` Tsume |
| `c185a-genga` | `Sino Linh — カット185a アクション原画` | Cut 185a Action Fist Genga (hand-drawn) | Replaced AI-generated sheet with genuine `C185a_GE_TANPHAT_PHT0.mp4` |
| `oc-red-pencil` | `オリジナルキャラクター — 赤鉛筆ラフ設定` | Original Character — Red-Pencil Design Sheet | Hand-drawn full body + 2 expression busts (`OCOCOCOC.jpg`) |
| `c140-shiage` | `Sino Linh — カット140 動画・仕上げ彩色` | Cut 140 Douga & Digital Paint | Verified `TANPHAT` Douga & Shiage |
| `sinolinh-c135` | `チーム制作のLOを基に担当した第二原画・影指定（C135_GE_TanPhat）の工程比較。` | 2nd Key / Genga with Kage-nuri built over team production layout | Transparent authorship disclosure |
| `foreshortening-ink` | `パース・高コントラスト影設計習作` | Foreshortening & High-Contrast Ink Study | Trigger-aligned dessin & contrast piece |

---

### 13. Remove Cut 129 & Pipeline Tools, Update Cut 59 Comp (2026-12-23)
- **Location**: `data/i18n.json`, `data/projects.json`

| Key / ID | Japanese Text | English Meaning | Notes |
| :--- | :--- | :--- | :--- |
| `nav.works` | `作品` | Works | Removed `・ツール` after retiring Pipeline Tools section |
| `works.eyebrow` | `03 · 作品アーカイブ` | 03 · Production Archive | Removed `& 制作ツール` |
| `works.title` | `選定作品` | Selected Works | Removed `・パイプラインツール` |
| `works.desc` | `レイアウト・タイムシート、原画・設定画、動画・仕上げ・撮影の工程別に選定カットを分類しています。` | Filtered by production role — Layout & X-Sheets, Key Animation (Genga / Settei), and Douga, Digital Paint & Satsuei. | Removed pipeline tools clause |
| `c059-comp` | `Sino Linh — カット59 撮影完パケ（木漏れ日）` / `森の木漏れ日・笠越しのリムライト・被写界深度ボケ・質感テクスチャを合成したアップカットの撮影完パケ。` / `24fps · 撮影完パケ` | Final Satsuei close-up composited with dappled forest sunlight (komorebi), warm hat-brim rim lighting, soft depth-of-field bokeh, and textured cel integration. | Replaced `cut 59_textured.mp4` with `final 59.mp4` |

---

### 14. UI Unslop Copy Refinement (2026-12-25)
- **Location**: `data/i18n.json` (`ja`)

| Key | Japanese Text | English Meaning | Notes |
| :--- | :--- | :--- | :--- |
| `hero.summary` | `CSP EX・RETAS PaintManでLO・原画・動画・仕上げに対応。有償トライアルやリモート単発カットのご相談が可能です。` | Layout, Genga, Douga, and Paint in CSP EX & RETAS PaintMan. Open for paid trials and remote cuts. | Tightened to plain studio phrasing |
| `hero.ctaContact` | `連絡先` | Contact | Shorter primary nav/CTA label |
| `player.title` | `ショーリール · 24fps` | Showreel · 24fps | Concise player title |
| `player.hint` | `Space 再生 · , / . コマ送り` | Space play · , / . step frame | Compact shortcut hint |
| `breakdown.eyebrow` / `title` / `desc` | `02 · 工程比較` / `カット工程比較` / `スライダーで2工程を比較できます。` | 02 · Breakdown / Cut Breakdown / Drag to compare any two production stages. | Plain copy without filler |
| `works.eyebrow` / `openHint` / `videoBadge` | `03 · 作品` / `開く` / `▶ 24fps` | 03 · Works / Open / ▶ 24fps | Removed redundant `works.desc` & `works.imageBadge` |
| `contact.eyebrow` / `title` / `desc` | `04 · 連絡先` / `お問い合わせ` / `スタジオ・制作進行・チーム様からの直接のご連絡はこちら。` | 04 · Contact / Get in touch / Direct channels for studios and indie teams. | Concise direct inquiry copy |
| `spec.heading` / `credits.heading` / `footer.copy` | `制作スペック` / `クレジット` / `© 2026 Phat Tran (RiSH)` | Quick Spec / Credits / © 2026 Phat Tran (RiSH) | Removed unnecessary adjectives & footer fluff |

---

### 15. Deslop UI Pass (2026-12-25)
- **Location**: `data/i18n.json` (`ja`), `data/projects.json`

| Key / Field | Japanese Text | English Meaning | Notes |
| :--- | :--- | :--- | :--- |
| `hero.summary` | `Clip Studio Paint EX・RETAS PaintManで2D作画に対応。有償トライアル・リモート案件相談可。` | 2D anime cuts in Clip Studio Paint EX and RETAS PaintMan. Open for paid trials and remote work. | Removed repeated role terms |
| `player.title` | `ショーリール` | Showreel | Removed redundant `· 24fps` suffix |
| `player.hint` | `Spaceで再生、コンマ・ピリオドでコマ送り` | Space plays, comma and period step frames | Plain sentence, no middot separator |
| `contact.cvPrint` | `経歴シートを印刷 (PDF)` | Print spec sheet (PDF) | Concise action label |
| `contact.tzOverlap` | `時差2時間、東京の営業時間帯と連携可` | 2h offset, full Tokyo business-hours overlap | Replaced `·` with comma |
| `spec.*Val` / `projects.json` | Replaced `·` separators with `、` / commas | Natural comma-separated lists | Aligned with `deslop-ui` text rules |

---

### 16. Editorial Monograph — Dual Theme & Light Table Controls (2026-12-25)
- **Location**: `data/i18n.json` (`ja` locale)

| Key | Japanese Text | English Meaning | Notes |
| :--- | :--- | :--- | :--- |
| `header.themePaper` | `用紙` | Paper | Switch to Genga paper light-table theme |
| `header.themeDark` | `暗室` | Dark | Switch back to cinema darkroom theme |
| `header.themeAria` | `背景テーマを切替` | Switch color theme | Accessible label for theme toggle |
| `breakdown.modeWipe` | `分割比較` | Split Wipe | Standard horizontal wipe slider mode |
| `breakdown.modeOnion` | `透過 (トレース台)` | Light Table | Translucent onion-skin overlay mode inspired by anime trace desks |
| `breakdown.flip` | `指パラ切替` | Flip A/B | Rapidly flips top/bottom stages like finger-flipping paper (`yubi-para`) |
| `breakdown.opacityLabel` | `透過率` | Layer Opacity | Opacity range label for Light Table mode |
| `breakdown.opacityAria` | `上レイヤーの透過率` | Top layer opacity | Accessible label for onion-skin range slider |

---

### 17. Add Sino Linh Cut 230 Satsuei Comp (2026-12-25)
- **Location**: `data/projects.json` (`works`)

| ID | Japanese Text | English Meaning | Notes |
| :--- | :--- | :--- | :--- |
| `c230-comp` | `Sino Linh — カット230 撮影完パケ（多層森林・雨）` | Sino Linh — Cut 230 Multi-Plane Storm Comp | Final After Effects multi-plane Satsuei render (`2026-12-25`) |
| `c230-comp.summary` | `遠景の曇天・中景の松林・前景の草むらによる多層パララックス、雨エフェクト、被写界深度ボケ、空気遠近のライティングを合成した対峙カットの撮影完パケ。` | Multi-plane Satsuei compositing pass combining distant storm sky, midground pine forest, foreground grass parallax, rain, depth-of-field blur, and atmospheric lighting on the demon confrontation cut. | Accurate to actual AE layers (`BG_xa`, `cay_trung_canh`, `co_tien_canh`) |
| `c230-comp.spec` | `24fps、多層撮影完パケ` | 24fps, Multi-Plane Satsuei Comp | No middots |

---

### 18. Add Sino Linh Cut 289 Layout & Kage-nuri Timing (2026-12-25)
- **Location**: `data/projects.json` (`works`)

| ID | Japanese Text | English Meaning | Notes |
| :--- | :--- | :--- | :--- |
| `c289-lo` | `Sino Linh — カット289 レイアウト＆影指定ツメ` | Sino Linh — Cut 289 Layout & Kage-nuri Timing | `C289_LO_TANPHAT_PHT0.gif` (`2026-12-18`) |
| `c289-lo.summary` | `丸原画A①・中割り指示A△5/A△12・10〜14のツメ指示・色分け影指定（影塗り）まで組み込んだアップカットのレイアウト（C289_LO_TANPHAT）。` | Close-up character layout and breakdown sequence (C289_LO_TANPHAT) featuring circled key A①, triangle breakdowns A△5/A△12, a 10–14 Tsume chart, and full color-coded Kage-nuri shadow separation. | Accurate to verified frames (`A①`, `A△5`, `A△12`, `10–14`) |
| `c289-lo.spec` | `24fps、ツメ10〜14＆影指定` | 24fps, Tsume 10–14 + Kage-nuri | No middots |

---

### 19. Brutalist Director v8.0 & Cut 230 Multi-Plane Camera (2026-12-27)
- **Location**: `data/i18n.json` (`ja` locale)

| Key | Japanese Text | English Meaning | Notes |
| :--- | :--- | :--- | :--- |
| `header.themePaper` / `themeDark` | `反転 (白)` / `反転 (黒)` | White / Black | Stark film-negative invert toggle |
| `works.viewIndex` / `viewGrid` | `リスト` / `グリッド` | Index / Grid | Switch between Director's Cut Index & 12-col Grid |
| `multiplane.title` | `マルチプレーン撮影` | Multi-Plane Camera | Authentic Japanese animation multi-plane camera term |
| `multiplane.subtitle` | `Sino Linh — カット230（実制作5レイヤー分解）` | Sino Linh — Cut 230 (5 Real Production Layers) | Uses actual BG/MID/A-Cel/B-Cel/FG assets |
| `multiplane.explode` / `flatten` | `3Dレイヤー展開` / `平面カメラに戻す` | Explode 3D / Flatten Camera | Isometric 3D layer inspection toggle |
| `multiplane.hint` | `カーソルで視差移動・各レイヤー表示切替・3D展開` | Move cursor for 2.5D parallax depth, toggle layers or explode in 3D | Interactive cue |

---

### 20. v10.0 SYSTEM // Kinetic Anime Dossier × Cobalt Collage (2026-12-30)
- **Location**: `data/i18n.json` (`ja` locale)

| Key | Japanese Text | English Meaning | Notes |
| :--- | :--- | :--- | :--- |
| `header.themePaper` / `header.themeDark` | `コバルト (白)` / `アシッド (黒)` | Cobalt / Acid | Dual-theme toggle between Acid Dark (SYSTEM) and Cobalt Collage |
| `hero.detailLabel` | `ディテールカット` | DETAIL SHOT | Label for the 3-vertical-crop real cut close-up strip |
| `player.gridToggle` | `フレームガイド` | Frame Guide | Toggle button for 100-frame anime safe-area and thirds crosshair SVG overlay |
| `multiplane.scrollHint` | `スクロール・カーソルで視差移動、各レイヤー切替・3D展開` | Scroll or move cursor for 2.5D depth, toggle layers or explode in 3D | Scroll-linked parallax guidance |

---

### 21. v11.0 ECHO // Cobalt X-Sheet Kinetic Collage (2026-12-30)
- **Location**: `data/i18n.json` (`ja` locale)

| Key | Japanese Text | English Meaning | Notes |
| :--- | :--- | :--- | :--- |
| `header.themePaper` / `header.themeDark` | `白紙 (青)` / `暗室 (藍)` | Paper / Noir | Default Cobalt Paper (light) vs Cobalt Noir (dark) theme switcher |
| `hero.manifesto` | `24FPS デジタル作画 / 手描きカット集` | 24FPS DIGITAL PIPELINE / HAND-DRAWN CUTS | Editorial pitch-black ribbon statement above hero summary |
| `breakdown.ratioLabel` | `比較比率` | SPLIT RATIO | Live synchronized split-wipe / onion-skin percentage gauge in spec sidebar |
| `multiplane.depthRail` | `Z深度構成` | Z-STACK | Synchronized vertical 5-plane depth indicator rail |
