import type { LocalizedText } from './i18n';

export interface DisciplineItem {
  id: string;
  jp: string;
  en: string;
  code: string;
  accent: 'kagen' | 'highlight' | 'satsuei' | 'graphite';
  summary: LocalizedText;
}

export interface ToolchainItem {
  id: string;
  code: string;
  name: string;
  jpRole: string;
  spec: LocalizedText;
  notes: LocalizedText;
}

export interface ShowreelCue {
  id: string;
  index: string;
  label: LocalizedText;
  href: string;
  external?: boolean;
}

export interface ProductionCreditRow {
  id: string;
  project: LocalizedText;
  role: LocalizedText;
  year: string;
  studio: LocalizedText;
  verifyUrl?: string;
}

export interface StudioSpecItem {
  key: LocalizedText;
  value: LocalizedText;
}

export const ARTIST_PROFILE = {
  moniker: 'RiSH',
  fullName: 'Trần Tấn Phát',
  handle: '@Ri_Shachi',
  email: 'rikun113@gmail.com',
  role: {
    en: '2D Animator & Compositor',
    ja: '2Dアニメーター・原画マン・撮影 (LO / 一原・二原 / 動画 / 仕上げ)',
    vi: 'Diễn Hoạt 2D & Hậu Kỳ Satsuei (LO / Genga / Douga / Shiage)',
  } satisfies LocalizedText,
  roleSubJp: '原画・動画・仕上げ・撮影・レイアウト',
  availability: {
    en: 'AVAILABLE FOR STUDIO CUTS / REMOTE 2026',
    ja: '現在、LO・原画・第二原画・動画・撮影のご依頼を受け付けております',
    vi: 'SẴN SÀNG NHẬN CUT LO · GENGA · DOUGA · SATSUEI TỪ XA',
  } satisfies LocalizedText,
  availabilityShortJp: '原画・第二原画・動画・撮影 受注可',
  location: {
    en: 'Ho Chi Minh City, Vietnam · JST -2h (Remote Studio Ready)',
    ja: 'ベトナム（ホーチミン市）拠点 · 日本時間準拠 リモート作画対応',
    vi: 'TP. Hồ Chí Minh, Việt Nam · Đáp ứng múi giờ Tokyo (JST -2h)',
  } satisfies LocalizedText,
  summary: {
    en: '2D Animator & Compositor based in Vietnam specializing in end-to-end anime cuts — dynamic action timing, 3D-assisted Layout staging, disciplined Douga/Shiage clean-up, and After Effects Satsuei pipelines.',
    ja: 'ホーチミン市を拠点に、レイアウト（LO）・原画（Genga）からクリンナップ・動画（Douga）、RETAS PaintMan彩色（仕上げ）、After Effects撮影（Satsuei）まで1カットを通貫して制作。立体感と厳密なタイムシート設計を軸に作画しています。',
    vi: 'Nghệ sĩ diễn hoạt 2D & hậu kỳ (Satsuei) tại Việt Nam, thực hiện trọn vẹn quy trình 1 cut anime từ dựng 3D Layout (LO), vẽ Key (Genga), clean-up Douga, tô PaintMan (Shiage) đến xử lý ánh sáng After Effects.',
  } satisfies LocalizedText,
  dossierBio: {
    en: 'Built for Japanese commercial pipelines: zero-leak 1-bit PaintMan TGA delivery, clean XDTS exposure timing charts, disciplined on-model dessin, and OLM / F’s Plugin After Effects compositing.',
    ja: '日本の商業制作ラインに即応できる納品精度を重視。色漏れゼロの1bit動画線画・PaintMan TGA納品、XDTSタイムシート管理、立体感維持（デッサン）とOLM/F’s撮影処理を一貫して実践しています。',
    vi: 'Tối ưu cho dây chuyền gia công studio Nhật: xuất file TGA 24-bit sạch 1-bit không hở nét cho PaintMan, đọc/viết X-Sheet (.xdts) chính xác, giữ thể tích nhân vật và xử lý hậu kỳ OLM / F’s Plugins.',
  } satisfies LocalizedText,
  links: {
    portfolio: 'https://rishachi.github.io',
    keyframeStaffList: 'https://keyframe-staff-list.com/person/400619',
    github: 'https://github.com/rishachi',
    x: 'https://x.com/Ri_Shachi',
    youtubeShowreel: 'https://www.youtube.com/watch?v=dxZP3VsqWcM',
    pixiv: 'https://www.pixiv.net/en/users/26900996',
    linkedin: 'https://www.linkedin.com/in/phat-tran-720141184/',
  },
} as const;

export const SHOWREEL_CUES: ShowreelCue[] = [
  {
    id: 'cue-scrubber',
    index: '01',
    href: '#scrubber',
    label: {
      en: 'Character Turn & 26F Onion-Skin Scrubber',
      ja: '振り向き芝居・動画26枚 オニオンスキン検査',
      vi: 'Diễn Xuất Quay Đầu & Soi 26 Tờ Douga',
    },
  },
  {
    id: 'cue-xray',
    index: '02',
    href: '#xray',
    label: {
      en: 'Sprint Sakuga · Satsuei X-Ray Breakdown',
      ja: 'スプリント作画・撮影（Satsuei）透過比較',
      vi: 'Cảnh Bứt Tốc & Giải Phẫu Hậu Kỳ Satsuei',
    },
  },
  {
    id: 'cue-koma',
    index: '03',
    href: '#koma-uchi',
    label: {
      en: '1s / 2s / 3s Koma-Uchi Cadence Simulator',
      ja: '1コマ / 2コマ / 3コマ打ち タイミング比較',
      vi: 'Bộ Test Nhịp Koma-Uchi (1s · 2s · 3s)',
    },
  },
  {
    id: 'cue-youtube',
    index: '04',
    href: 'https://www.youtube.com/watch?v=dxZP3VsqWcM',
    external: true,
    label: {
      en: 'YouTube Showreel 2024–2026 ↗',
      ja: 'YouTube 作画リール本編 (2024–26) ↗',
      vi: 'Xem Toàn Bộ Showreel Trên YouTube ↗',
    },
  },
];

export const DISCIPLINES: DisciplineItem[] = [
  {
    id: 'lo',
    jp: 'レイアウト',
    en: 'LAYOUT (LO)',
    code: '01 / LO',
    accent: 'kagen',
    summary: {
      en: 'Blender 3D camera blocking + 100-frame perspective staging.',
      ja: 'Blender 3Dカメラ補助＋100フレーム標準パース構成。',
      vi: 'Dựng góc máy Blender 3D & bố cục khung chuẩn 100-Frame.',
    },
  },
  {
    id: 'genga',
    jp: '原画',
    en: 'GENGA',
    code: '02 / 1・2原',
    accent: 'graphite',
    summary: {
      en: 'Rough key poses, weight transfer, and Tsume timing charts.',
      ja: '一原・二原の重心理論・ツメ指示に基づく躍動設計。',
      vi: 'Vẽ diễn hoạt chính (1st/2nd Key), dồn trọng lượng & Tsume.',
    },
  },
  {
    id: 'douga',
    jp: '動画',
    en: 'DOUGA',
    code: '03 / 動画',
    accent: 'highlight',
    summary: {
      en: '1-bit anti-aliased clean-up and closed R/G/B/K trace separation.',
      ja: '1bit二値化クリンナップ・R/G/B/K閉鎖色トレス。',
      vi: 'Clean-up khử răng cưa 1-bit & tách nét Irosen R/G/B/K kín.',
    },
  },
  {
    id: 'shiage',
    jp: '仕上げ',
    en: 'SHIAGE',
    code: '04 / 仕上げ',
    accent: 'kagen',
    summary: {
      en: 'Settei-locked 24-bit TGA cel fills in RETAS PaintMan 6.6.',
      ja: '色指定完全準拠のRETAS PaintMan 24bit TGA彩色。',
      vi: 'Tô màu Settei 24-bit TGA chuẩn xưởng trên RETAS PaintMan 6.6.',
    },
  },
  {
    id: 'satsuei',
    jp: '撮影',
    en: 'SATSUEI',
    code: '05 / 撮影',
    accent: 'satsuei',
    summary: {
      en: 'OLM / F’s plugin smoothing, lighting bloom, and AE camera rigs.',
      ja: 'OLM Smoother・F’s Plugins光処理・AEマルチプレーン撮影。',
      vi: 'Làm mịn nét OLM, xử lý ánh sáng F’s & camera AE Satsuei.',
    },
  },
];

export const TOOLCHAIN: ToolchainItem[] = [
  {
    id: 'csp',
    code: 'SYS // 01',
    name: 'Clip Studio Paint EX',
    jpRole: 'LO・原画・動画',
    spec: {
      en: '35mm Peg Registration · XDTS Export · Yubi-para Flip',
      ja: 'タップ位置合わせ · XDTS書出 · 指パラ検収環境',
      vi: 'Khớp Peg 35mm · Xuất XDTS · Lật giấy Yubi-para',
    },
    notes: {
      en: 'Primary drawing desk for Blender-matched LO, rough/clean Genga (2nd Key), Tsume timing charts, and closed R/G/B/K Irosen trace separation.',
      ja: 'Blender連動レイアウト、第一・第二原画、ツメ指示タイムシート設計、R/G/B/K閉鎖色トレスの主力作画環境。',
      vi: 'Công cụ chủ lực từ dựng Layout khớp Blender, phác thảo/clean Genga (Nigen), kẻ bảng nhịp Tsume đến tách nét Irosen R/G/B/K khép kín.',
    },
  },
  {
    id: 'retas',
    code: 'SYS // 02',
    name: 'RETAS PaintMan 6.6 + AHK v2',
    jpRole: '仕上げ・色トレス検収',
    spec: {
      en: '24-Bit Uncompressed TGA · Custom AutoHotkey v2 Macros',
      ja: '非圧縮24bit TGA · 自作AHK v2色トレス補助マクロ',
      vi: 'TGA 24-bit không nén · Macro AutoHotkey v2 tăng tốc tô',
    },
    notes: {
      en: 'Rapid batch cel painting accelerated by custom AutoHotkey v2 trace-switching/gap-close macros and strict Settei palette QC.',
      ja: '自作AutoHotkey v2マクロで色トレス切替・隙間閉じ・バケツ塗りを高速化し、設定色パレットへの厳密な色ロック検収を実施。',
      vi: 'Tô cel hàng loạt siêu tốc với bộ macro AutoHotkey v2 chuyên dụng đóng lỗ hở nét, xoay màu Irosen và kiểm lỗi tràn màu theo bảng Settei.',
    },
  },
  {
    id: 'ae',
    code: 'SYS // 03',
    name: 'Adobe After Effects',
    jpRole: '撮影 (Satsuei)',
    spec: {
      en: 'OLM Smoother · F’s Plugins · Multiplane Camera',
      ja: 'OLM Smoother · F’s Plugins · 3D多層カメラワーク',
      vi: 'OLM Smoother · F’s Plugins · Camera đa lớp (Multiplane)',
    },
    notes: {
      en: 'Strips harsh binary aliasing via OLM Smoother before compositing optical F’s diffusion, chromatic lens falloff, and rim lighting.',
      ja: 'OLM Smootherで1bitセルのジャギーを滑らかに処理し、F’s拡散光・パラカラー・色収差・被写界深度を組み合わせた撮影仕上げを構築。',
      vi: 'Khử răng cưa nét cel bằng OLM Smoother kết hợp hiệu ứng tán xạ ánh sáng F’s Glow, viền sáng hoàng hôn và chiều sâu camera.',
    },
  },
  {
    id: 'blender',
    code: 'SYS // 04',
    name: 'Blender 3D Layout',
    jpRole: '3Dレイアウト補助',
    spec: {
      en: 'Lens Matching · Perspective Guides · BG Blockouts',
      ja: '広角/望遠レンズ一致 · 3Dパース下敷 · BG連動',
      vi: 'Khớp tiêu cự ống kính · Lưới phối cảnh · Dựng BG khối',
    },
    notes: {
      en: 'Constructs dynamic low/high-angle camera choreography and foreground/midground parallax guides exported cleanly into 2D LO.',
      ja: '激しいアオリ・フカンや回り込みカメラの空間ガイドをBlenderで設計し、違和感のない2Dアニメーションレイアウトへ変換。',
      vi: 'Dựng góc máy thấp/cao và chuyển động xoay camera phức tạp trong không gian 3D làm lưới tham chiếu chuẩn xác cho bản vẽ LO 2D.',
    },
  },
];

export const STUDIO_SPECS: StudioSpecItem[] = [
  {
    key: {
      en: 'DELIVERY FORMATS',
      ja: '納品ファイル形式',
      vi: 'ĐỊNH DẠNG BÀN GIAO',
    },
    value: {
      en: '.clip / .xdts / 24-bit Uncompressed TGA / .aep / 24fps MP4',
      ja: '.clip / .xdts / 非圧縮24bit TGA / .aep / 24fps MP4',
      vi: '.clip / .xdts / TGA 24-bit không nén / .aep / MP4 24fps',
    },
  },
  {
    key: {
      en: 'QUALITY CONTROL',
      ja: '品質・線画管理',
      vi: 'KIỂM SOÁT CHẤT LƯỢNG',
    },
    value: {
      en: '1-Bit Anti-Alias Free · Closed R/G/B/K Trace · Zero Paint Leaks',
      ja: '1bit二値線画 · R/G/B/K閉鎖色トレス · 塗り漏れゼロ検収',
      vi: 'Khử răng cưa 1-bit · Nét Irosen R/G/B/K kín 100% · Không tràn màu',
    },
  },
  {
    key: {
      en: 'WORKING HOURS',
      ja: '稼働時間帯',
      vi: 'KHUNG GIỜ LÀM VIỆC',
    },
    value: {
      en: 'ICT (UTC+7) synced cleanly with Tokyo Studio Desk (JST UTC+9)',
      ja: 'ベトナム時間 (UTC+7) · 東京スタジオ稼働時間 (JST) 同期対応',
      vi: 'Giờ Việt Nam (UTC+7) — đồng bộ lịch làm việc & duyệt file theo giờ Nhật (JST)',
    },
  },
];

export const PRODUCTION_CREDITS: ProductionCreditRow[] = [
  {
    id: 'nda-commercial',
    project: {
      en: 'Commercial Anime Productions (NDA)',
      ja: '商業アニメーション作品（TV/配信 · NDA）',
      vi: 'Các Dự Án Anime Thương Mại (NDA)',
    },
    role: {
      en: 'Key Douga & Digital Shiage (~50% EP quota · reflection & sukonbu cuts)',
      ja: '動画・デジタル仕上げ（1話約50%規模のカット数・水面反射/透コンブ処理担当）',
      vi: 'Douga & Shiage (~50% khối lượng 1 tập · cảnh phản chiếu mặt nước / sukonbu)',
    },
    year: '2025—2026',
    studio: {
      en: 'Studio Partner (NDA) · Verified ID #400619 ↗',
      ja: '制作協力スタジオ (NDA) · 作画スタッフリスト #400619 ↗',
      vi: 'Studio Đối Tác (NDA) · Xác minh ID #400619 ↗',
    },
    verifyUrl: 'https://keyframe-staff-list.com/person/400619',
  },
  {
    id: 'fubuki-mv-credit',
    project: {
      en: 'Shirakami Fubuki MV Cut (Sino Studio Test)',
      ja: '白上フブキ MVカットテスト (Sino Studio)',
      vi: 'Cut MV Shirakami Fubuki (Sino Studio Test)',
    },
    role: {
      en: 'Key Animation (Genga) · 26-Frame Wind Turn & Satsuei Test',
      ja: '原画（作画テスト）・動画26枚・新海風撮影テスト',
      vi: 'Diễn hoạt Genga · 26 tờ Douga quay đầu & Hậu kỳ Satsuei',
    },
    year: '2025',
    studio: {
      en: 'Sino Studio Test Brief',
      ja: 'Sino Studio 作画テスト案件',
      vi: 'Sino Studio Test Brief',
    },
  },
  {
    id: 'gsr-credit',
    project: {
      en: 'Chặng Đường Chạy (GET_SET RUN)',
      ja: '卒業制作『Chặng Đường Chạy (GET_SET RUN)』',
      vi: 'Phim Ngắn Tốt Nghiệp “Chặng Đường Chạy” (GET_SET RUN)',
    },
    role: {
      en: 'Co-Director · Lead Key Animator (LO / Genga) · Satsuei Compositor',
      ja: '共同監督・リード原画（LO/一原）・キービジュアル・撮影仕上げ',
      vi: 'Đồng Đạo Diễn · Lead Key Animator (LO/Genga) · Hậu Kỳ Satsuei',
    },
    year: '2025',
    studio: {
      en: 'Shiguma Dakkusu (FPT University) · Showreel ↗',
      ja: 'Shiguma Dakkusu (FPT大学) · 本編リール ↗',
      vi: 'Shiguma Dakkusu (ĐH FPT) · Xem Reel ↗',
    },
    verifyUrl: 'https://www.youtube.com/watch?v=dxZP3VsqWcM',
  },
  {
    id: 'rd-lab-credit',
    project: {
      en: 'Personal Sakuga, Settei & Satsuei Look-Dev',
      ja: '個人作画・キャラクター設定・撮影処理R&D',
      vi: 'Nghiên Cứu Sakuga Cá Nhân, Settei & Hậu Kỳ Satsuei',
    },
    role: {
      en: 'FX Sakuga · 3-View Turnaround Settei · AE OLM / F’s Look-Dev',
      ja: 'エフェクト作画・三面図設定（葵）・OLM/F’s撮影検証',
      vi: 'Hiệu ứng FX 2D · Thiết kế Turnaround Aoi · Look-Dev AE OLM / F’s',
    },
    year: '2024—2026',
    studio: {
      en: 'Independent Archive (Pixiv 50+ Works) ↗',
      ja: '個人アーカイブ（Pixiv 50作品以上公開中） ↗',
      vi: 'Lưu Trữ Cá Nhân (50+ Tác Phẩm Trên Pixiv) ↗',
    },
    verifyUrl: 'https://www.pixiv.net/en/users/26900996',
  },
];
