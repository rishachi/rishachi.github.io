export type Lang = 'en' | 'ja' | 'vi';

export type LocalizedText = Record<Lang, string>;

export interface UICopyShape {
  nav: {
    banSang: string;
    xray: string;
    koma: string;
    cuts: string;
    booking: string;
    lightboxBtn: string;
    daylightBtn: string;
  };
  hero: {
    eyebrowPrefix: string;
    openScrubber: string;
    cutArchiveBtn: string;
    staffListLabel: string;
    reelTag: string;
    reelSubtitle: string;
    reelTitle: string;
    fullReelBtn: string;
    cuesHeading: string;
    deskIndexLabel: string;
  };
  scrubber: {
    kicker: string;
    title: string;
    hintPrefix: string;
    hintSuffix: string;
    stackLabel: string;
    stackCount: string;
    onionTitle: string;
    onionActive: string;
    onionOff: string;
    ghostDensity: string;
    stageNotePrefix: string;
    dragHintDouga: string;
    dragHintStage: string;
    keyframeBadge: string;
    prevBtn: string;
    nextBtn: string;
    keyListLabel: string;
    playLabel: string;
    pauseLabel: string;
  };
  xray: {
    kicker: string;
    title: string;
    underlayLabel: string;
    splitMode: string;
    loupeMode: string;
  };
  koma: {
    kicker: string;
    title: string;
    clockMeta: string;
    arcLabel: string;
    sheetsPerSecLabel: string;
    beatMapLabel: string;
    beatLegend: string;
    newDrawing: string;
    celHold: string;
    pauseBtn: string;
    runBtn: string;
  };
  archive: {
    kicker: string;
    title: string;
    filterAll: string;
    filterGenga: string;
    filterDouga: string;
    filterSatsuei: string;
    openSheet: string;
    inspectLabel: string;
    closeModal: string;
    notesHeading: string;
    cutLabel: string;
    roleLabel: string;
    softwareLabel: string;
    contributionLabel: string;
    videoStepperBtn: string;
  };
  pipeline: {
    kicker: string;
    title: string;
    dossierHeader: string;
    remoteTag: string;
    specsTitle: string;
    creditsTitle: string;
    creditsNdaNote: string;
    colProject: string;
    colRole: string;
    colYear: string;
    colStudio: string;
  };
  footer: {
    kicker: string;
    headline: string;
    openBooking: string;
    copyEmail: string;
    copiedEmail: string;
    copyrightSuffix: string;
    colophon: string;
  };
  contactModal: {
    header: string;
    title: string;
    intro: string;
    directEmail: string;
    copyEmail: string;
    copiedEmail: string;
    copiedEmailToast: string;
    mailApp: string;
    xDm: string;
    copyHandle: string;
    copiedHandle: string;
    copiedHandleToast: string;
    staffLink: string;
  };
}

export const UI_COPY: Record<Lang, UICopyShape> = {
  en: {
    nav: {
      banSang: '01 LIGHTBOX',
      xray: '02 X-RAY',
      koma: '03 KOMA',
      cuts: '04 CUTS',
      booking: 'BOOKING',
      lightboxBtn: 'LIGHTBOX',
      daylightBtn: 'DAYLIGHT',
    },
    hero: {
      eyebrowPrefix: '2D ANIME PRODUCTION DESK',
      openScrubber: 'OPEN BÀN SÁNG SCRUBBER',
      cutArchiveBtn: 'CUT ARCHIVE [04]',
      staffListLabel: 'Keyframe Staff List',
      reelTag: 'REEL PLATE // 24FPS',
      reelSubtitle: 'PIPELINE: 3D LO → GENGA → DOUGA → AE SATSUEI',
      reelTitle: 'Sakuga & Compositing Showreel',
      fullReelBtn: 'FULL REEL',
      cuesHeading: 'REEL BREAKDOWN CUES',
      deskIndexLabel: 'DESK INDEX',
    },
    scrubber: {
      kicker: '01 // BÀN SÁNG LIGHTBOX DESK — 透かし (ONION SKIN)',
      title: 'Interactive Frame Scrubber & Onion Skin',
      hintPrefix: 'Drag horizontally, scroll sideways, or press',
      hintSuffix: 'to flip sheets and toggle 透かし (Onion Skin).',
      stackLabel: 'PIPELINE STAGE STACK',
      stackCount: '5 PASSES',
      onionTitle: 'ONION SKIN (透かし)',
      onionActive: 'ACTIVE [O]',
      onionOff: 'OFF [O]',
      ghostDensity: 'Ghost Density',
      stageNotePrefix: 'STAGE NOTE',
      dragHintDouga: 'DRAG STAGE OR PRESS [ , / . ] TO FLIP',
      dragHintStage: 'COMPARE ADJACENT PIPELINE PLATES',
      keyframeBadge: '● KEYFRAME',
      prevBtn: '-1F [,]',
      nextBtn: '[.] +1F',
      keyListLabel: 'KEY FRAMES: 01 · 07 · 13 · 19 · 26',
      playLabel: 'PLAY',
      pauseLabel: 'PAUSE',
    },
    xray: {
      kicker: '02 // SATSUEI X-RAY LOUPE — 撮影透過ルーペ',
      title: 'Compositing Breakdown Optical Lens',
      underlayLabel: 'UNDERLAY:',
      splitMode: '50/50 SPLIT',
      loupeMode: 'LOUPE MODE',
    },
    koma: {
      kicker: '03 // GLOBAL "KOMA-UCHI" TIMING SIMULATOR — コマ打ち検証機',
      title: '1s / 2s / 3s Frame-Cadence Toggle',
      clockMeta: 'CLOCK: 24FPS MASTER · REAL DURATION PRESERVED',
      arcLabel: 'IN-BETWEEN SPACING ARC (中割り密度)',
      sheetsPerSecLabel: 'SHEETS / SEC',
      beatMapLabel: '1-SECOND X-SHEET BEAT MAP (24K)',
      beatLegend: '● = DRAWING · │ = HOLD',
      newDrawing: '● NEW DRAWING',
      celHold: '│ CEL HOLD',
      pauseBtn: 'PAUSE SIMULATOR',
      runBtn: 'RUN SIMULATOR',
    },
    archive: {
      kicker: '04 // KINETIC CUT ARCHIVE — カット袋アーカイブ',
      title: 'Selected Cuts & Production Credits',
      filterAll: 'ALL CUTS [04]',
      filterGenga: 'GENGA / LO',
      filterDouga: 'DOUGA / SHIAGE',
      filterSatsuei: 'SATSUEI / R&D',
      openSheet: 'OPEN SHEET',
      inspectLabel: 'INSPECT',
      closeModal: 'ESC / CLOSE',
      notesHeading: 'DIRECTOR / SAKKAN FRAME NOTES (作画ノート)',
      cutLabel: 'CUT / DURATION',
      roleLabel: 'ROLE',
      softwareLabel: 'SOFTWARE CHAIN',
      contributionLabel: 'CONTRIBUTION',
      videoStepperBtn: '● 24FPS VIDEO STEPPER',
    },
    pipeline: {
      kicker: '05 // STUDIO PIPELINE, DELIVERY SPECS & PRODUCTION CREDITS',
      title: 'Built for Studio Speed & PaintMan Precision',
      dossierHeader: 'DOSSIER',
      remoteTag: 'JST -2H REMOTE',
      specsTitle: 'REMOTE STUDIO DELIVERY STANDARDS (納品仕様)',
      creditsTitle: 'VERIFIED PRODUCTION CREDITS (参加作品クレジット)',
      creditsNdaNote:
        'Commercial TV / Theatrical Anime Credits: Protected under NDA — full studio title & episode breakdown disclosed directly upon request.',
      colProject: 'PROJECT / PRODUCTION',
      colRole: 'ASSIGNED ROLE',
      colYear: 'YEAR',
      colStudio: 'STUDIO / VERIFICATION',
    },
    footer: {
      kicker: '06 // SEISAKU SHINKOU & SAKKAN DIRECT CONTACT',
      headline: 'Ready for Cut Sheets, Douga & Satsuei Bookings.',
      openBooking: 'OPEN BOOKING DESK',
      copyEmail: 'COPY',
      copiedEmail: 'COPIED',
      copyrightSuffix: 'rishachi.github.io',
      colophon: '24FPS X-SHEET PRODUCTION DESK — ANALOG LIGHTBOX MEETS SWISS EDITORIAL',
    },
    contactModal: {
      header: 'SEISAKU SHINKOU // BOOKING DISPATCH',
      title: 'Direct Studio Booking & Cut Inquiry',
      intro:
        'Available for remote LO / Genga (1st & 2nd Key), clean-up Douga, RETAS PaintMan Shiage, and After Effects Satsuei cuts. Replies within 24–48 hours across JST / ICT hours.',
      directEmail: 'DIRECT EMAIL',
      copyEmail: 'COPY EMAIL',
      copiedEmail: 'COPIED EMAIL',
      copiedEmailToast: '✓ Copied rikun113@gmail.com to clipboard',
      mailApp: 'MAIL APP',
      xDm: 'X / TWITTER DM',
      copyHandle: 'COPY HANDLE',
      copiedHandle: 'COPIED @Ri_Shachi',
      copiedHandleToast: '✓ Copied @Ri_Shachi for Seisaku DM',
      staffLink: 'KEYFRAME STAFF LIST #400619 ↗',
    },
  },
  ja: {
    nav: {
      banSang: '01 作画机',
      xray: '02 透過検証',
      koma: '03 コマ打ち',
      cuts: '04 カット袋',
      booking: '制作連絡',
      lightboxBtn: '透過光モード',
      daylightBtn: '標準用紙',
    },
    hero: {
      eyebrowPrefix: '2Dアニメ作画・撮影デスク',
      openScrubber: '作画机スクラバーを開く',
      cutArchiveBtn: '担当カット一覧 [04]',
      staffListLabel: '作画スタッフリスト（Tan Phat / ID: 400619）',
      reelTag: 'REEL PLATE // 24FPS',
      reelSubtitle: '工程: 3D LO → 原画 → 動画 → AE撮影',
      reelTitle: '作画・撮影デモリール',
      fullReelBtn: '本編リール',
      cuesHeading: 'セクション別・工程インデックス',
      deskIndexLabel: '制作工程メニュー',
    },
    scrubber: {
      kicker: '01 // 透過光ライトテーブル — 透かし（オニオンスキン）検証',
      title: 'コマ送り検査・オニオンスキン卓',
      hintPrefix: '横ドラッグ・横スクロール・CSP準拠キー',
      hintSuffix: 'で1コマ送り、および「透かし」を切り替えられます。',
      stackLabel: '制作工程レイヤー',
      stackCount: '全5工程',
      onionTitle: '透かし（オニオンスキン）',
      onionActive: '表示中 [O]',
      onionOff: '非表示 [O]',
      ghostDensity: '透かし濃度',
      stageNotePrefix: '工程メモ',
      dragHintDouga: 'ドラッグまたは [ , / . ] で1コマ送り',
      dragHintStage: '前後工程の透かし比較に対応',
      keyframeBadge: '● 原画キー',
      prevBtn: '-1コマ [,]',
      nextBtn: '[.] +1コマ',
      keyListLabel: '原画ポイント: 01 · 07 · 13 · 19 · 26',
      playLabel: '再生',
      pauseLabel: '一時停止',
    },
    xray: {
      kicker: '02 // 撮影X線ルーペ — 完成画・線画透過比較',
      title: '撮影処理（Satsuei）分解光学ルーペ',
      underlayLabel: '下層レイヤー:',
      splitMode: '50/50 分割比較',
      loupeMode: '光学ルーペ',
    },
    koma: {
      kicker: '03 // グローバル「コマ打ち」タイミング検証機',
      title: '1コマ・2コマ・3コマ打ち切替テスト',
      clockMeta: '24FPS基準クロック · 実時間（秒数）固定で質感比較',
      arcLabel: '中割り密度アーク（軌道分布）',
      sheetsPerSecLabel: '枚 / 秒',
      beatMapLabel: '1秒タイムシート打点マップ (24コマ)',
      beatLegend: '● = 新規作画 · │ = コマ止め',
      newDrawing: '● 差し替え作画',
      celHold: '│ セル止め',
      pauseBtn: 'シミュレーター停止',
      runBtn: 'シミュレーター再生',
    },
    archive: {
      kicker: '04 // カット袋アーカイブ — KINETIC ARCHIVE',
      title: '担当カット・制作クレジット一覧',
      filterAll: '全カット [04]',
      filterGenga: '原画・LO',
      filterDouga: '動画・仕上げ',
      filterSatsuei: '撮影・R&D',
      openSheet: 'シート展開',
      inspectLabel: '詳細検収',
      closeModal: 'ESC / 閉じる',
      notesHeading: '作監・演出チェック用 作画ノート',
      cutLabel: 'カット番号・尺',
      roleLabel: '担当パート',
      softwareLabel: '使用ツール',
      contributionLabel: '担当範囲・寄与',
      videoStepperBtn: '● 24FPS 動画コマ送り検査',
    },
    pipeline: {
      kicker: '05 // 制作パイプライン・納品仕様・参加作品クレジット',
      title: 'RETAS / CSP EX 厳密基準の遠隔納品体制',
      dossierHeader: '制作プロフィール',
      remoteTag: '日本時間対応 (JST -2h)',
      specsTitle: 'スタジオ別・標準納品データ仕様',
      creditsTitle: '参加作品クレジット (Production Credits)',
      creditsNdaNote:
        '商業アニメ作品クレジット（TV/劇場版）：秘密保持契約（NDA）に基づき、制作進行様・プロデューサー様からのご要望に応じて詳細を開示いたします。',
      colProject: '作品名 / 案件区分',
      colRole: '担当役職',
      colYear: '制作年',
      colStudio: '制作スタジオ / 確認先',
    },
    footer: {
      kicker: '06 // 制作進行・作画監督様 直通窓口',
      headline: 'LO・原画・動画・撮影のご相談を常時受け付けております。',
      openBooking: '制作進行窓口を開く',
      copyEmail: 'コピー',
      copiedEmail: 'コピー済',
      copyrightSuffix: 'rishachi.github.io',
      colophon: '24FPS X-SHEET PRODUCTION DESK — 日本商業アニメ作画工程準拠',
    },
    contactModal: {
      header: '制作進行直通 // BOOKING DISPATCH',
      title: '作画・撮影のご依頼・お打ち合わせ',
      intro:
        'レイアウト（LO）・第一/第二原画・クリンナップ動画・RETAS PaintMan仕上げ・After Effects撮影までリモート対応可能です。日本時間に合わせて24〜48時間以内に返信いたします。',
      directEmail: '直通メールアドレス',
      copyEmail: 'メールをコピー',
      copiedEmail: 'コピー完了',
      copiedEmailToast: '✓ rikun113@gmail.com をクリップボードにコピーしました',
      mailApp: 'メーラー起動',
      xDm: 'X / Twitter DM',
      copyHandle: 'X IDをコピー',
      copiedHandle: 'コピー完了 (@Ri_Shachi)',
      copiedHandleToast: '✓ @Ri_Shachi をコピーしました（制作進行DM用）',
      staffLink: '作画スタッフリスト（Tan Phat / ID: 400619） ↗',
    },
  },
  vi: {
    nav: {
      banSang: '01 BÀN SÁNG',
      xray: '02 SOI X-RAY',
      koma: '03 KOMA',
      cuts: '04 TÚI CUT',
      booking: 'LIÊN HỆ',
      lightboxBtn: 'ĐÈN BÀN SÁNG',
      daylightBtn: 'GIẤY SÁNG',
    },
    hero: {
      eyebrowPrefix: 'BÀN SÁNG DIỄN HOẠT 2D',
      openScrubber: 'MỞ BÀN SÁNG SOI FRAME',
      cutArchiveBtn: 'KHO CUT ĐÃ LÀM [04]',
      staffListLabel: 'Keyframe Staff List (ID: 400619)',
      reelTag: 'REEL PLATE // 24FPS',
      reelSubtitle: 'QUY TRÌNH: 3D LO → GENGA → DOUGA → AE SATSUEI',
      reelTitle: 'Showreel Diễn Hoạt & Hậu Kỳ Satsuei',
      fullReelBtn: 'XEM REEL GỐC',
      cuesHeading: 'CHUYỂN NHANH THEO CÔNG ĐOẠN',
      deskIndexLabel: 'CHUỖI CÔNG ĐOẠN',
    },
    scrubber: {
      kicker: '01 // BÀN SÁNG LIGHTBOX — 透かし (ONION SKIN)',
      title: 'Thanh Soi Từng Frame & Lớp Bóng Mờ Onion Skin',
      hintPrefix: 'Kéo ngang, cuộn chuột ngang, hoặc bấm phím',
      hintSuffix: 'chuẩn Clip Studio để lật giấy và bật/tắt 透かし.',
      stackLabel: 'CHỒNG LỚP PIPELINE',
      stackCount: '5 TẦNG',
      onionTitle: 'ONION SKIN (LỚP BÓNG MỜ)',
      onionActive: 'ĐANG BẬT [O]',
      onionOff: 'ĐANG TẮT [O]',
      ghostDensity: 'Độ đậm nét mờ',
      stageNotePrefix: 'GHI CHÚ CÔNG ĐOẠN',
      dragHintDouga: 'KÉO BÀN SÁNG HOẶC BẤM [ , / . ] ĐỂ LẬT TỜ',
      dragHintStage: 'ĐỐI CHIẾU GIỮA CÁC LỚP PIPELINE',
      keyframeBadge: '● KEYFRAME',
      prevBtn: '-1F [,]',
      nextBtn: '[.] +1F',
      keyListLabel: 'TỜ CHÍNH: 01 · 07 · 13 · 19 · 26',
      playLabel: 'PHÁT',
      pauseLabel: 'DỪNG',
    },
    xray: {
      kicker: '02 // KÍNH LÚP X-RAY SATSUEI — SOI NÉT DƯỚI LỚP COMPOSITE',
      title: 'Kính Lúp Giải Phẫu Hậu Kỳ Satsuei',
      underlayLabel: 'LỚP SOI DƯỚI:',
      splitMode: 'SO SÁNH 50/50',
      loupeMode: 'KÍNH LÚP TRÒN',
    },
    koma: {
      kicker: '03 // BỘ MÔ PHỎNG NHỊP "KOMA-UCHI" (1s / 2s / 3s)',
      title: 'So Sánh Nhịp Giữ Hình 1s · 2s · 3s',
      clockMeta: 'XUNG NHỊP CHUẨN 24FPS · GIỮ NGUYÊN THỜI LƯỢNG THỰC',
      arcLabel: 'MẬT ĐỘ PHÂN BỔ TRUNG GIAN (TSUME ARC)',
      sheetsPerSecLabel: 'TỜ / GIÂY',
      beatMapLabel: 'BẢNG X-SHEET 1 GIÂY (24 Ô)',
      beatLegend: '● = VẼ TỜ MỚI · │ = GIỮ CEL',
      newDrawing: '● TỜ VẼ MỚI',
      celHold: '│ GIỮ KHUNG',
      pauseBtn: 'TẠM DỪNG',
      runBtn: 'CHẠY MÔ PHỎNG',
    },
    archive: {
      kicker: '04 // TÚI CUT TÁC PHẨM — KINETIC ARCHIVE',
      title: 'Dự Án Trọng Điểm & Credits Sản Xuất',
      filterAll: 'TẤT CẢ CUT [04]',
      filterGenga: 'GENGA / LO',
      filterDouga: 'DOUGA / SHIAGE',
      filterSatsuei: 'SATSUEI / R&D',
      openSheet: 'MỞ TÚI CUT',
      inspectLabel: 'KIỂM TRA',
      closeModal: 'ESC / ĐÓNG',
      notesHeading: 'GHI CHÚ KỸ THUẬT CHO SAKKAN / ĐẠO DIỄN',
      cutLabel: 'MÃ CUT / THỜI LƯỢNG',
      roleLabel: 'VAI TRÒ',
      softwareLabel: 'PHẦN MỀM',
      contributionLabel: 'MỨC ĐỘ ĐÓNG GÓP',
      videoStepperBtn: '● SOI VIDEO 24FPS',
    },
    pipeline: {
      kicker: '05 // QUY TRÌNH STUDIO, CHUẨN BÀN GIAO & PRODUCTION CREDITS',
      title: 'Tối Ưu Tốc Độ Studio & Độ Chính Xác PaintMan',
      dossierHeader: 'HỒ SƠ',
      remoteTag: 'LÀM VIỆC THEO GIỜ NHẬT (JST -2H)',
      specsTitle: 'TIÊU CHUẨN BÀN GIAO FILE TỪ XA',
      creditsTitle: 'BẢNG THAM GIA SẢN XUẤT (PRODUCTION CREDITS)',
      creditsNdaNote:
        'Credits Anime Thương Mại (TV Series / Điện ảnh): Tuân thủ NDA bảo mật — sẵn sàng cung cấp danh sách tập phim và số cut chi tiết khi trao đổi trực tiếp với Production Assistant / Sakkan.',
      colProject: 'DỰ ÁN / PHIM',
      colRole: 'VAI TRÒ ĐẢM NHẬN',
      colYear: 'NĂM',
      colStudio: 'STUDIO / XÁC MINH',
    },
    footer: {
      kicker: '06 // LIÊN HỆ TRỰC TIẾP SEISAKU SHINKOU & STUDIO',
      headline: 'Sẵn Sàng Nhận Cut LO, Genga, Douga & Satsuei.',
      openBooking: 'MỞ HỘP ĐẶT LỊCH',
      copyEmail: 'SAO CHÉP',
      copiedEmail: 'ĐÃ SAO CHÉP',
      copyrightSuffix: 'rishachi.github.io',
      colophon: 'BÀN SÁNG SẢN XUẤT 24FPS — ANALOG LIGHTBOX MEETS SWISS EDITORIAL',
    },
    contactModal: {
      header: 'TRẠM ĐIỀU PHỐI // BOOKING DISPATCH',
      title: 'Đặt Lịch Nhận Cut & Hợp Tác Studio',
      intro:
        'Nhận làm việc từ xa (remote) các khâu LO / Genga (Ichigen & Nigen), clean-up Douga, tô màu RETAS PaintMan (Shiage) và hậu kỳ After Effects (Satsuei). Phản hồi trong vòng 24–48 giờ theo múi giờ Nhật Bản.',
      directEmail: 'EMAIL TRỰC TIẾP',
      copyEmail: 'SAO CHÉP EMAIL',
      copiedEmail: 'ĐÃ SAO CHÉP',
      copiedEmailToast: '✓ Đã sao chép rikun113@gmail.com vào clipboard',
      mailApp: 'MỞ APP MAIL',
      xDm: 'NHẮN TIN X / TWITTER',
      copyHandle: 'SAO CHÉP @Ri_Shachi',
      copiedHandle: 'ĐÃ SAO CHÉP @Ri_Shachi',
      copiedHandleToast: '✓ Đã sao chép @Ri_Shachi cho tin nhắn Seisaku',
      staffLink: 'HỒ SƠ KEYFRAME STAFF LIST #400619 ↗',
    },
  },
};
