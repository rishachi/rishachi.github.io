import type { Lang, LocalizedText } from './i18n';

export type CutCategory = 'genga-lo' | 'douga-shiage' | 'satsuei-rd';

export type PipelineStageKey = 'layout' | 'genga' | 'douga' | 'shiage' | 'satsuei';

export interface PipelinePlate {
  stage: PipelineStageKey;
  label: LocalizedText;
  labelJp: string;
  code: string;
  image: string;
  imageHiRes?: string;
  technicalNote: LocalizedText;
}

export interface CutEntry {
  id: string;
  cutCode: string;
  displayCode: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  jpTitle: string;
  category: CutCategory;
  categoryLabel: LocalizedText;
  year: string;
  framesLabel: string;
  role: LocalizedText;
  software: string[];
  contribution: LocalizedText;
  thumbnail: string;
  secondaryMedia?: string;
  video?: string;
  loopWebp?: string;
  layoutSpan: 'wide' | 'tall' | 'square';
  summary: LocalizedText;
  frameNotes: Record<Lang, string[]>;
  layers: PipelinePlate[];
  externalLink?: {
    label: LocalizedText;
    url: string;
  };
}

export const DOUGA_FRAMES: string[] = Array.from({ length: 26 }, (_, idx) => {
  const num = String(idx + 1).padStart(2, '0');
  return `/assets/img/douga/f${num}.webp`;
});

// Authentic keyframe numbers inside the 26-frame Fubuki/turn study
export const DOUGA_KEYFRAMES = [1, 7, 13, 19, 26] as const;

export const SHARED_PIPELINE_PLATES: Record<PipelineStageKey, PipelinePlate> = {
  layout: {
    stage: 'layout',
    label: {
      en: 'Layout (LO)',
      ja: 'レイアウト (LO)',
      vi: 'Bố Cục Layout (LO)',
    },
    labelJp: 'レイアウト',
    code: 'LO // 01',
    image: '/assets/img/process-1-1400.webp',
    imageHiRes: '/assets/img/process-1-2000.webp',
    technicalNote: {
      en: 'Camera horizon tilt & perspective vanishing box blocked to match 35mm lens FOV and 100-frame safety guides.',
      ja: '35mm標準レンズ画角と100フレーム安全枠に基づき、カメラ傾き・消失点・空間深度を設計。',
      vi: 'Dựng độ nghiêng đường chân trời và hộp phối cảnh khớp góc máy 35mm kèm khung an toàn 100-Frame.',
    },
  },
  genga: {
    stage: 'genga',
    label: {
      en: 'Rough Genga',
      ja: '原画 (ラフ・一原)',
      vi: 'Phác Thảo Genga',
    },
    labelJp: '原画・ラフ',
    code: 'GENGA // 02',
    image: '/assets/img/process-1-1400.webp',
    imageHiRes: '/assets/img/process-1-2000.webp',
    technicalNote: {
      en: '1st Key (Ichigen) massing and stride arc plotted on 1s/2s Tsume charts — maximizing kinetic thrust before clean-up.',
      ja: '一原のボリューム取りとストライド軌道を1コマ・2コマツメ指示へ落とし込み、加速感を最大化。',
      vi: 'Chốt khối hình thể Key chính (Ichigen) và cung bước chạy theo bảng nhịp 1s/2s (Tsume) tạo lực bứt tốc mạnh.',
    },
  },
  douga: {
    stage: 'douga',
    label: {
      en: 'Tiedown / Douga',
      ja: '動画・色トレス',
      vi: 'Clean-up Douga',
    },
    labelJp: '動画・色トレス',
    code: 'DOUGA // 03',
    image: '/assets/img/process-2-1400.webp',
    imageHiRes: '/assets/img/process-2-2000.webp',
    technicalNote: {
      en: '1-bit crisp clean-up in CSP EX with closed Red (#DC2626), Blue (#1E40AF), and Green (#16A34A) Irosen shadow separation lines.',
      ja: 'CSP EXにて1bit二値化クリンナップを実施。赤・青・緑の閉鎖色トレスで影・ハイライト領域を厳密に分割。',
      vi: 'Đi nét sạch 1-bit trên CSP EX kèm hệ nét tách màu khép kín Đỏ (#DC2626), Xanh dương (#1E40AF) và Xanh lá (#16A34A).',
    },
  },
  shiage: {
    stage: 'shiage',
    label: {
      en: 'Shiage Paint',
      ja: '仕上げ (PaintMan)',
      vi: 'Tô Màu Shiage',
    },
    labelJp: '仕上げ',
    code: 'SHIAGE // 04',
    image: '/assets/img/process-3-1400.webp',
    imageHiRes: '/assets/img/process-3-2000.webp',
    technicalNote: {
      en: '24-bit Uncompressed TGA cel painting in RETAS PaintMan 6.6 with AutoHotkey v2 gap-close macros & Settei palette lock.',
      ja: 'RETAS PaintMan 6.6で色指定準拠の24bit非圧縮TGA彩色を実施。AHK v2マクロにより塗り漏れゼロの高速仕上を達成。',
      vi: 'Tô cel chuẩn TGA 24-bit không nén bằng RETAS PaintMan 6.6 kết hợp macro AHK v2 khóa màu Settei tuyệt đối.',
    },
  },
  satsuei: {
    stage: 'satsuei',
    label: {
      en: 'Satsuei Final',
      ja: '撮影 (Satsuei)',
      vi: 'Hậu Kỳ Satsuei',
    },
    labelJp: '撮影',
    code: 'SATSUEI // 05',
    image: '/assets/img/process-5-1400.webp',
    imageHiRes: '/assets/img/process-5-1751.webp',
    technicalNote: {
      en: 'After Effects finishing via OLM Smoother, F’s Glow diffusion, rim-light paracolor, and synchronized BG multiplane depth.',
      ja: 'After Effects上でOLM Smootherによるジャギー除去、F’s拡散発光、リムライト、BG多層視差の撮影処理を統合。',
      vi: 'Hoàn thiện trên After Effects bằng OLM Smoother, F’s Glow tán xạ ánh sáng, viền sáng và chiều sâu bối cảnh đa lớp.',
    },
  },
};

export const CUTS: CutEntry[] = [
  {
    id: 'commercial-production',
    cutCode: 'CUT 01 // NDA STUDIO EPISODE',
    displayCode: 'CUT 01',
    title: {
      en: 'Commercial Anime Production Cuts',
      ja: '商業アニメ制作カット（動画・仕上げ / 水面反射・透コンブ）',
      vi: 'Cắt Cảnh Anime Thương Mại (Sản Xuất Thực Tế · NDA)',
    },
    subtitle: {
      en: 'Broadcast Douga & Shiage Episode Contribution',
      ja: 'TV・配信アニメ本編カット 動画/仕上げ量産・特殊マスク対応',
      vi: 'Đóng Góp Khối Lượng Lớn Douga & Shiage Cho Tập Phim Thương Mại',
    },
    jpTitle: '商業アニメ制作カット（動画・仕上げ / 水面反射・透コンブ）',
    category: 'douga-shiage',
    categoryLabel: {
      en: 'DOUGA / SHIAGE',
      ja: '動画・仕上げ',
      vi: 'DOUGA / SHIAGE',
    },
    year: '2025—2026',
    framesLabel: '~50% EP SHARE',
    role: {
      en: 'Key Douga & Digital Shiage',
      ja: '動画・デジタル仕上げ（PaintMan）',
      vi: 'Vẽ Trung Gian (Douga) & Tô Màu (Shiage)',
    },
    software: ['Clip Studio Paint EX', 'RETAS PaintMan 6.6', 'AHK v2 Macros'],
    contribution: {
      en: '~50% episode share including complex reflection & water sukonbu (透コンブ) cuts',
      ja: '1話約50%規模のカット数を担当（水面反射・透コンブ処理含む）',
      vi: 'Đảm nhiệm ~50% khối lượng cut/tập bao gồm cảnh phản chiếu mặt nước & tách lớp sukonbu',
    },
    thumbnail: '/assets/img/process-4-1400.webp',
    secondaryMedia: '/assets/img/process-3-1400.webp',
    layoutSpan: 'wide',
    summary: {
      en: 'Broadcast-grade clean-up (Douga) and digital cel coloring (Shiage) delivered under studio X-Sheet deadlines, handling roughly half of full-episode cut quotas alongside intricate water-reflection and translucent sukonbu masking passes.',
      ja: '商業アニメ制作ラインの厳密なスケジュール下で、1話あたり約50%規模の動画クリンナップおよびPaintManデジタル仕上げを担当。人物と背景が複雑に重なる水面反射・透コンブ（透過マスク）カットも正確に仕上げています。',
      vi: 'Thực hiện công đoạn clean-up (Douga) và tô màu cel (Shiage) chuẩn phát sóng theo đúng X-Sheet studio — gánh vác xấp xỉ 50% số lượng cut của cả tập phim cùng các cảnh đặc thù đòi hỏi độ chính xác cao như phản chiếu mặt nước và tách lớp sukonbu.',
    },
    frameNotes: {
      en: [
        'Maintained strict 1-bit closed contour integrity across fast camera pans so PaintMan bucket fills executed cleanly without paint leaks.',
        'Executed multi-layer sukonbu (透コンブ) reflection mattes isolating submerged silhouettes, specular highlights, and cel shadow steps.',
        'Deployed custom AutoHotkey v2 PaintMan workflows for rapid trace-color switching and zero-gap QC before studio check-in.',
      ],
      ja: [
        '高速カメラワーク下でも1bit二値線の閉鎖状態を徹底維持し、PaintManバケツ塗りで塗り漏れゼロの精度を担保。',
        '水面反射・透コンブ（透過処理）カットにおいて、水中シルエット・ハイライト・多段影のマスク分けを色指定通り正確に処理。',
        '自作AutoHotkey v2マクロで色トレス切替と隙間検査を自動化し、高ボリュームのカット納品期限を厳守。',
      ],
      vi: [
        'Đảm bảo nét 1-bit khép kín tuyệt đối xuyên suốt các cú lia máy nhanh giúp PaintMan đổ màu hàng loạt không phát sinh điểm tràn.',
        'Xử lý tách lớp sukonbu (lớp trong suốt) cho cảnh phản chiếu mặt nước, phân vùng chính xác bóng đổ, vùng chìm và điểm sáng.',
        'Áp dụng bộ macro AutoHotkey v2 tùy biến giúp tăng tốc chuyển màu nét trace và kiểm lỗi khép kín trước khi giao file cho studio.',
      ],
    },
    layers: [
      SHARED_PIPELINE_PLATES.douga,
      SHARED_PIPELINE_PLATES.shiage,
      {
        stage: 'satsuei',
        label: {
          en: 'BG + Cel Composite',
          ja: '背景・セル仮合成',
          vi: 'Ghép BG & Cel Trung Gian',
        },
        labelJp: '背景・セル仮合成',
        code: 'COMP // 04B',
        image: '/assets/img/process-4-1400.webp',
        imageHiRes: '/assets/img/process-4-2000.webp',
        technicalNote: {
          en: 'Multi-pass reflection and sukonbu cel integration check prior to broadcast photography (Satsuei).',
          ja: '撮影工程（Satsuei）へ回す前のセル・BG色味バランスおよび透過レイヤー結合チェック。',
          vi: 'Kiểm tra độ khớp màu giữa cel đã tô và nền BG trước khi chuyển sang bước Satsuei hoàn thiện.',
        },
      },
      {
        stage: 'layout',
        label: {
          en: 'Full Sheet Breakdown',
          ja: '全工程比較シート',
          vi: 'Bảng Đối Chiếu 4 Tầng',
        },
        labelJp: '工程一覧シート',
        code: 'SHEET // 05',
        image: '/assets/img/process-breakdown-1400.webp',
        imageHiRes: '/assets/img/process-breakdown-2000.webp',
        technicalNote: {
          en: 'Side-by-side pipeline audit verifying on-model proportion and palette fidelity against Settei.',
          ja: 'ラフから完成までのプロポーション維持（デッサン）と設定色一致度を一覧検証。',
          vi: 'Bảng tổng hợp 4 công đoạn giúp Sakkan kiểm tra độ giữ khối nhân vật và màu Settei trên cùng một khung hình.',
        },
      },
    ],
    externalLink: {
      label: {
        en: 'Keyframe Staff List Verification (ID #400619)',
        ja: '作画スタッフリストで確認（Tan Phat / ID: 400619）',
        vi: 'Xem Hồ Sơ Keyframe Staff List (ID #400619)',
      },
      url: 'https://keyframe-staff-list.com/person/400619',
    },
  },
  {
    id: 'fubuki-mv',
    cutCode: 'CUT 02 // SINO STUDIO TEST',
    displayCode: 'CUT 02',
    title: {
      en: 'Shirakami Fubuki MV Cut (Sino Studio Test)',
      ja: '白上フブキMV テストカット（原画・芝居 / 26枚）',
      vi: 'Cut MV Shirakami Fubuki (Sino Studio Test · 26 Tờ)',
    },
    subtitle: {
      en: 'Character Acting, Hair Follow-Through & Wind Turn',
      ja: 'キャラクター芝居・髪のフォロースルー・夕景撮影仕上げ',
      vi: 'Diễn Xuất Nhân Vật, Độ Rủ Tóc Theo Gió & Ánh Sáng Hoàng Hôn',
    },
    jpTitle: '白上フブキMV テストカット（原画・芝居 / 26枚）',
    category: 'genga-lo',
    categoryLabel: {
      en: 'GENGA / ACTING',
      ja: '原画・芝居',
      vi: 'GENGA / DIỄN XUẤT',
    },
    year: '2025',
    framesLabel: '01 + 02k (26F)',
    role: {
      en: 'Key Animation (Genga) & Motion Test',
      ja: '原画（作画テスト）・動画26枚・撮影処理',
      vi: 'Key Animation (Genga) & Kiểm Thử Chuyển Động',
    },
    software: ['Clip Studio Paint EX', 'RETAS PaintMan 6.6', 'After Effects'],
    contribution: {
      en: 'Solo Key Animation, 26-Frame Clean-up & Satsuei Composite Test',
      ja: '原画・動画26枚フルクリーンアップ・撮影コンポジット一貫担当',
      vi: 'Thực hiện độc lập 100%: Key Genga, 26 tờ Douga & Hậu kỳ Satsuei',
    },
    thumbnail: '/assets/img/douga/poster-final.webp',
    secondaryMedia: '/assets/img/douga/loop.webp',
    video: '/assets/video/shinkai-cut-1.mp4',
    loopWebp: '/assets/img/douga/loop.webp',
    layoutSpan: 'tall',
    summary: {
      en: 'Solo Genga and character acting study created for the Sino Studio test brief: a wind-swept head turn balanced with subtle overlapping hair arcs, uniform collar drag, and atmospheric sunset Satsuei compositing.',
      ja: 'Sino Studioのテスト案件向けに制作したキャラクター芝居・原画カット。風に揺れながら振り向く頭部の軌道に対し、後追いする毛束の波打ち、セーラー襟の遅れ芝居、新海誠風の夕景透過光を全26枚で精密に構成しました。',
      vi: 'Cut diễn xuất nhân vật thực hiện cho bài test của Sino Studio: động tác quay đầu đón gió kết hợp độ trễ uyển chuyển của từng lọn tóc, cổ áo thủy thủ và lớp ánh sáng hoàng hôn Shinkai rực rỡ xuyên suốt 26 tờ vẽ.',
    },
    frameNotes: {
      en: [
        'Deliberate ease-in across frames F01–F06 followed by rapid whip turn on F09–F14 before settling softly into silhouette hold.',
        'All 26 sequential drawings exported at 1280×905 so Sakkan reviewers can scrub every single in-between displacement.',
        'Color trace lines split into highlight red, shadow blue, and boundary green prior to warm golden-hour rim lighting in AE.',
      ],
      ja: [
        'F01〜F06でタメを作った後、F09〜F14で一気に振り向き、終盤で髪のフォロースルーを余韻として残す緩急ツメ設計。',
        '作画監督・演出確認用に全26枚の動画原寸データ（1280×905）を書き出し、各フレームの軌道差を直接検証可能。',
        '赤（ハイライト）・青（影）・緑（境界）の色トレス分離後にAfter Effectsで逆光ボケ・色温度調整を実施。',
      ],
      vi: [
        'Giữ nhịp nén chậm (ease-in) ở F01–F06 rồi vung nhanh góc quay tại F09–F14 trước khi tóc thả rủ êm ở điểm dừng.',
        'Xuất trọn vẹn 26 tờ vẽ gốc (1280×905) để Đạo diễn / Sakkan soi trực tiếp khoảng cách từng frame trung gian trên Bàn Sáng.',
        'Phân tách nét màu Irosen (Đỏ/Xanh dương/Xanh lá) trước khi đưa vào AE đánh ánh sáng viền ngược và hạt bokeh.',
      ],
    },
    layers: [
      {
        stage: 'douga',
        label: {
          en: '26F Lineart Loop',
          ja: '動画・色トレス (26枚ループ)',
          vi: 'Vòng Lặp 26 Tờ Lineart',
        },
        labelJp: '動画・色トレス (26枚)',
        code: 'LINE // 26F',
        image: '/assets/img/douga/loop.webp',
        technicalNote: {
          en: 'Full 26-frame animated clean-up loop displaying crisp closed lineart and progressive Tsume easing.',
          ja: '1bit清書済み26枚の動画ループ。振り向きの重心安定と毛先のアーク変化を確認できます。',
          vi: 'Toàn bộ 26 tờ Douga sạch nét chạy lặp liên tục thể hiện độ mượt của đường nét khép kín và quỹ đạo tóc.',
        },
      },
      {
        stage: 'genga',
        label: {
          en: 'Key Poster Frame',
          ja: '原画キーフレーム F01',
          vi: 'Khung Key Chính F01',
        },
        labelJp: '原画キーフレーム',
        code: 'KEY // F01',
        image: '/assets/img/douga/poster.jpg',
        technicalNote: {
          en: 'Lead pose balance establishment — shoulders anchored while head and hair strands resolve on delayed waves.',
          ja: '肩の軸を固定しつつ、首のひねりと遅れて動く毛束のタイミングを設計した原画第1番。',
          vi: 'Khung Key mở đầu khóa trục vai vững trước khi đầu xoay và các lọn tóc chuyển động trễ nhịp theo sóng gió.',
        },
      },
      {
        stage: 'satsuei',
        label: {
          en: 'Final Satsuei Comp',
          ja: '撮影完成プレート',
          vi: 'Bản Hoàn Thiện Satsuei',
        },
        labelJp: '撮影完成',
        code: 'FINAL // AE',
        image: '/assets/img/douga/poster-final.webp',
        technicalNote: {
          en: 'After Effects sunset backlight pass, depth bokeh, and subtle optical diffusion for broadcast atmosphere.',
          ja: 'AE撮影による夕景バックライト・玉ボケ・透過光ディフュージョンを重ねた最終画面。',
          vi: 'Kết quả sau khi xử lý ánh sáng hoàng hôn, độ mờ ống kính (bokeh) và khuếch tán sáng trên After Effects.',
        },
      },
    ],
  },
  {
    id: 'chang-duong-chay',
    cutCode: 'CUT 03 // GET_SET RUN',
    displayCode: 'CUT 03',
    title: {
      en: 'Chặng Đường Chạy (Graduation Short Film)',
      ja: '卒業制作『Chặng Đường Chạy (GET_SET RUN)』',
      vi: 'Chặng Đường Chạy — Phim Ngắn Tốt Nghiệp (GET_SET RUN)',
    },
    subtitle: {
      en: 'Co-Director · Lead Key Animation · Satsuei Finishing',
      ja: '共同監督・リード原画・レイアウト・撮影仕上げ',
      vi: 'Đồng Đạo Diễn · Lead Key Animator · Hậu Kỳ Satsuei',
    },
    jpTitle: '卒業制作『Chặng Đường Chạy (GET_SET RUN)』',
    category: 'genga-lo',
    categoryLabel: {
      en: 'DIRECTING / GENGA',
      ja: '監督・原画',
      vi: 'ĐẠO DIỄN / GENGA',
    },
    year: '2025',
    framesLabel: '06 + 00k (144F)',
    role: {
      en: 'Co-Director · Key Animation (Genga) · Compositing',
      ja: '共同監督・原画・レイアウト・撮影仕上げ',
      vi: 'Đồng Đạo Diễn · Diễn Hoạt Genga · Hậu Kỳ Satsuei',
    },
    software: ['Clip Studio Paint EX', 'RETAS PaintMan 6.6', 'Blender', 'After Effects'],
    contribution: {
      en: 'Co-Direction, Layout Staging, Sprint Sakuga & Full Final Compositing',
      ja: 'ビジュアル設計・3Dレイアウト・スプリント原画・最終撮影を一貫統括',
      vi: 'Chỉ đạo hình ảnh, dựng Layout 3D, vẽ Sakuga bứt tốc & hoàn thiện Satsuei',
    },
    thumbnail: '/assets/img/gsr-poster-1000.webp',
    secondaryMedia: '/assets/img/gsr-standee-965.webp',
    layoutSpan: 'tall',
    summary: {
      en: 'Original sports graduation short film produced with Shiguma Dakkusu (FPT University). Spearheaded co-direction, 3D-assisted track Layouts, and high-velocity sprint cuts balancing biomechanical weight against explosive Trigger-inspired perspective.',
      ja: 'FPT大学のチーム「Shiguma Dakkusu」と制作したオリジナル短編スポーツアニメ。共同監督およびリード原画として、Blenderによるトラック3Dレイアウト設計と、Trigger風の大胆なパース変化を取り入れた全力疾走カットを統括しました。',
      vi: 'Phim ngắn thể thao nguyên tác thực hiện cùng nhóm Shiguma Dakkusu (Đại học FPT). Đảm nhận đồng đạo diễn và Lead Key Animator, kết hợp camera phối cảnh 3D từ Blender với trường đoạn sakuga bứt tốc giàu động lượng và ánh sáng sân vận động.',
    },
    frameNotes: {
      en: [
        'Alternated between tight 1s (24fps) leg-drive bursts and brief 2s impact anticipation frames to maximize kinetic contrast.',
        'Constructed wide-angle lens foreshortening guides in Blender before translating camera pans onto CSP EX X-Sheets.',
        'Oversaw final Satsuei look-dev unifying hand-painted cel shadows with stadium lens flares and atmospheric dust.',
      ],
      ja: [
        '脚部の力強い踏み込みを1コマ（24fps）の爆発的加速と2コマのタメ対比で描き分け、スピード感と重量感を両立。',
        'Blender上で広角レンズの激しいパース変化を設計し、CSP EXのタイムシートへ連動カメラパン指示として落とし込み。',
        'RETAS PaintMan彩色のセル影とAE撮影の太陽光・塵パーティクルを統合したルック開発を主導。',
      ],
      vi: [
        'Phối hợp xen kẽ nhịp 1コマ (24fps) ở pha đạp chân bùng nổ và nhịp giữ 2コマ tại điểm nén lực để tạo độ giật thể chất rõ rệt.',
        'Dựng phối cảnh ống kính góc rộng trong Blender làm thước đo phóng to/thu nhỏ trước khi diễn họa trên X-Sheet CSP EX.',
        'Chỉ đạo phần Satsuei cuối kết hợp cel tô PaintMan với lóe sáng ống kính và bụi tốc độ trong After Effects.',
      ],
    },
    layers: [
      SHARED_PIPELINE_PLATES.layout,
      SHARED_PIPELINE_PLATES.douga,
      SHARED_PIPELINE_PLATES.shiage,
      {
        stage: 'satsuei',
        label: {
          en: 'Production Breakdown',
          ja: '5工程総覧シート',
          vi: 'Bảng Phân Tích 5 Công Đoạn',
        },
        labelJp: '総工程シート',
        code: 'SHEET // FULL',
        image: '/assets/img/process-breakdown-1400.webp',
        imageHiRes: '/assets/img/process-breakdown-2000.webp',
        technicalNote: {
          en: 'Complete 5-step visual progression from rough pencil LO to PaintMan cel fill and final AE composite.',
          ja: 'ラフLOから色トレス動画、PaintMan仕上げ、最終撮影までの全工程比較一覧シート。',
          vi: 'Toàn bộ tiến trình 5 bước từ phác thảo LO chì đến clean nét Douga, tô PaintMan và hậu kỳ After Effects.',
        },
      },
    ],
    externalLink: {
      label: {
        en: 'Watch Showreel on YouTube',
        ja: 'YouTube 作画リールを見る',
        vi: 'Xem Showreel Trên YouTube',
      },
      url: 'https://www.youtube.com/watch?v=dxZP3VsqWcM',
    },
  },
  {
    id: 'sakuga-satsuei-rd',
    cutCode: 'CUT 04 // R&D & SATSUEI LAB',
    displayCode: 'CUT 04',
    title: {
      en: 'Personal Sakuga & Satsuei R&D Cuts',
      ja: '個人作画・撮影 R&D (エフェクト・設定・OLM/F’s撮影実験)',
      vi: 'Nghiên Cứu Sakuga, Settei & Hậu Kỳ OLM / F’s',
    },
    subtitle: {
      en: 'Effects Timing, Perspective LO & AE OLM/F’s Compositing',
      ja: 'エフェクトタイミング・設定三面図・AE撮影ルック開発',
      vi: 'Hiệu Ứng FX 2D, Thiết Kế Nhân Vật & Xử Lý AE OLM/F’s',
    },
    jpTitle: '個人作画・撮影 R&D (エフェクト・OLM/F’s撮影実験)',
    category: 'satsuei-rd',
    categoryLabel: {
      en: 'SATSUEI / R&D',
      ja: '撮影・R&D',
      vi: 'SATSUEI / R&D',
    },
    year: '2026',
    framesLabel: '03 + 12k (84F)',
    role: {
      en: 'FX Sakuga · 3D Camera LO · Satsuei Look-Dev',
      ja: 'エフェクト作画・三面図設定・AE撮影開発',
      vi: 'Hiệu Ứng FX · Dựng Camera 3D LO · Satsuei Look-Dev',
    },
    software: ['After Effects', 'OLM Smoother', 'F’s Plugins', 'Clip Studio Paint EX'],
    contribution: {
      en: 'Frame-by-Frame Effects Animation, Turnaround Settei & AE Plugin Look-Dev',
      ja: '手描きFX作画・オリジナル設定画・OLM/F’s撮影パイプライン検証',
      vi: 'Diễn hoạt hiệu ứng FX từng frame, thiết kế Settei Aoi & tối ưu Satsuei AE',
    },
    thumbnail: '/assets/img/process-5-1400.webp',
    secondaryMedia: '/assets/img/fern-1920.webp',
    layoutSpan: 'wide',
    summary: {
      en: 'Independent technical R&D library testing hand-drawn sparks/motion blur, dynamic 3D-to-2D reflection staging, model-sheet consistency, and Japanese studio After Effects Satsuei pipelines built around OLM Smoother and F’s Plugins.',
      ja: '商業アニメスタジオ基準に近づけるための個人R&Dアーカイブ。手描きエフェクトのタイミング検証、オリジナルキャラクター「葵（Aoi）」の設定三面図、OLM Smoother / F’s Pluginsを用いた撮影質感を体系的に検証しています。',
      vi: 'Kho nghiên cứu kỹ thuật cá nhân mô phỏng chuẩn xưởng Nhật: kiểm thử nhịp hiệu ứng FX vẽ tay, bảng xoay nhân vật Aoi Settei chống lệch tỷ lệ (off-model), và quy trình hậu kỳ After Effects dùng OLM Smoother & F’s Plugins.',
    },
    frameNotes: {
      en: [
        'Strips harsh digital edges using OLM Smoother before applying additive F’s Glow diffusion and subtle chromatic fringe.',
        'Validates character volume across 3-view turnarounds (Aoi Settei) to prevent off-model drift in extreme foreshortened cuts.',
        'Benchmarks render pipeline fidelity across lighting & color balance studies (Fern & Frieren light-diffusion plate).',
      ],
      ja: [
        '1bitセル線にOLM Smootherを適用した上でF’s Glow・透過光ディフュージョンを重ね、フィルム的な質感を再現。',
        'オリジナルキャラ『葵』の正面・側面・背面三面図を設計し、激しいカメラ回転時でも作画崩壊を防ぐ立体基準を確立。',
        '暖色光・色収差テスト（フェルン＆フリーレン彩色習作）を通じ、セル明暗階調と発光処理の最適バランスを検証。',
      ],
      vi: [
        'Làm mềm biên nét 1-bit bằng OLM Smoother trước khi chồng lớp khuếch tán sáng F’s Glow và viền tán sắc nhẹ.',
        'Xây dựng bảng xoay 3 góc (chính diện – nghiêng – sau lưng) cho nhân vật Aoi giúp giữ chuẩn tỷ lệ khi diễn góc khó.',
        'Thử nghiệm cân bằng giá trị sáng tối cel và ánh sáng ấm trên tranh Fern & Frieren nhằm chuẩn hóa thông số Satsuei.',
      ],
    },
    layers: [
      SHARED_PIPELINE_PLATES.satsuei,
      {
        stage: 'layout',
        label: {
          en: 'Perspective & LO Breakdown',
          ja: 'パース・LO工程分解',
          vi: 'Phân Tích Phối Cảnh & LO',
        },
        labelJp: 'レイアウト分解',
        code: 'LO // R&D',
        image: '/assets/img/process-breakdown-1400.webp',
        imageHiRes: '/assets/img/process-breakdown-2000.webp',
        technicalNote: {
          en: 'Comparative breakdown auditing perspective grid fidelity across rough LO, trace lineart, and composited plate.',
          ja: 'ラフLO・動画・仕上げ・撮影の4段階を並置し、カメラパースとシルエットの整合性を検証。',
          vi: 'So sánh đối chiếu sự đồng bộ của lưới phối cảnh và đường nét giữa bản LO phác thảo, bản nét sạch và bản ghép cuối.',
        },
      },
      {
        stage: 'shiage',
        label: {
          en: 'Lighting & Color Study',
          ja: '色彩設計・透過光習作',
          vi: 'Nghiên Cứu Màu & Ánh Sáng',
        },
        labelJp: '色彩・発光研究',
        code: 'COLOR // BLOOM',
        image: '/assets/img/fern-1920.webp',
        technicalNote: {
          en: 'Atmospheric warm light study testing cel value compression, edge softness, and subtle optical chromatic bloom.',
          ja: 'フェルン＆フリーレンの彩色習作を通じた暖色透過光とレンズ色収差の撮影バランス研究。',
          vi: 'Nghiên cứu hòa sắc ấm, độ mềm chuyển sắc và tán xạ ánh sáng trên tác phẩm Fern & Frieren.',
        },
      },
      {
        stage: 'douga',
        label: {
          en: 'Character Settei Turnaround',
          ja: '三面図設定（葵 Aoi）',
          vi: 'Bảng Settei Nhân Vật (Aoi)',
        },
        labelJp: '三面図設定 (Aoi)',
        code: 'SETTEI // AOI',
        image: '/assets/img/aoi-2000.webp',
        technicalNote: {
          en: 'Front, profile, and back turnaround construction engineered for consistent volume across multi-cut production.',
          ja: '複数カット間での作画統一（作監修正基準）を想定して設計した正面・側面・背面設定図。',
          vi: 'Bản thiết kế 3 góc xoay chiều nhân vật Aoi đảm bảo giữ khối ổn định xuyên suốt nhiều cut diễn hoạt liên hoàn.',
        },
      },
    ],
    externalLink: {
      label: {
        en: 'GitHub Studio Tooling & Pixiv Archive',
        ja: 'GitHub 制作補助ツール / Pixiv アーカイブ',
        vi: 'GitHub Công Cụ Studio & Pixiv',
      },
      url: 'https://www.pixiv.net/en/users/26900996',
    },
  },
];
