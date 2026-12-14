window.__AGY_LAZY_STUDIO__ = function(ctx) {
  const {
    THEMES,
    THEME_KEYS,
    DEFAULT_THEME_KEY,
    STORAGE_THEME,
    STORAGE_BUBBLE,
    STORAGE_INPUT,
    STORAGE_DIMMING,
    STORAGE_WP_ENABLED,
    STORAGE_WP_MODE,
    STORAGE_CUSTOM_WP,
    STORAGE_CUSTOM_VIDEO,
    STORAGE_TASK_VOICE_ENABLED,
    STORAGE_TASK_VOICE_VOL,
    STORAGE_CUSTOM_GREETINGS,
    STORAGE_USER_AVATAR,
    STORAGE_AGENT_AVATAR,
    STORAGE_GLASS_BLUR,
    STORAGE_SIDEBAR_OPACITY,
    STORAGE_COMPOSER_OPACITY,
    STORAGE_AVATAR_SIZE,
    STORAGE_AVATAR_RADIUS,
    STORAGE_BOOT_INTRO,
    STORAGE_BOOT_VOICE,
    STORAGE_HIDE_PRISM_BTNS,
    STORAGE_PRISM_WP_FIT,
    STORAGE_PRISM_WP_PARALLAX,
    STORAGE_PRESET_ENABLED,
    STORAGE_HIDE_BOTTOM_AURA,
    STORAGE_COMPOSER_LED_MODE,
    STORAGE_COMPOSER_LED_COLOR,
    STORAGE_PETS_MODE,
    STORAGE_WP_FIT,
    STORAGE_UI_LANG,
    STORAGE_SKETCH_REVEAL,
    STORAGE_TAWA_GREETING,
    CHECK_SVG,
    INPUT_STYLES,
    escapeHtml,
    canonicalMediaKey,
    isSameMediaUrl,
    deriveMediaName,
    getMediaLibrary,
    upsertSavedMedia,
    removeSavedMediaFromStore,
    normalizeGreetingLines,
    getState,
    resolveMediaUrl,
    sanitizeCssUrl,
    applyTheme,
    syncEmptyGreeting,
    playOneShotTaskAudio,
    playRandomTaskVoice,
    mountBootSequence,
    triggerSketchBloomReveal,
    isPrismWallpaperActive,
  } = ctx;

  const STUDIO_I18N = {
    en: {
      studioTitle: 'Custom Theme Studio',
      checkUpdates: 'Check Updates',
      updateNow: 'Update Now ({from} → {to})',
      downloadRelease: 'Download {to}',
      releaseOpened: 'Opened GitHub Releases ({to})',
      daemonOutdated: 'Daemon outdated ({commit}) — run .\\scripts\\update-win.ps1 or .\\agy-theme.bat install',
      updateAvailable: 'Update available!',
      upToDate: 'Up to date ({commit})',
      noMediaServer: 'Media Server unavailable',
      checking: 'Checking...',
      checkErr: 'Update check failed',
      updating: 'Updating...',
      downloading: 'Downloading update...',
      updatedRebuild: 'Updated ({commit}). Run .\\scripts\\update-win.ps1 to rebuild Rust daemon.',
      updatedLaunching: 'Updated ({commit}) — PowerShell updater opened to rebuild daemon.',
      updatedReload: 'Updated ({commit}) — reloading!',
      updateFail: 'Update failed',
      tabWallpaper: 'Wallpaper',
      tabChat: 'Chat & Pets',
      tabEffects: 'Intro & Voice',
      tabPrism: 'Obsidian Prism',
      tabSystem: 'System',
      wpCardTitle: 'Wallpaper & Transparency',
      wpCardDesc: 'Adjust background dim, glass blur, aspect fit, and Sidebar / Composer opacity.',
      btnDefault: 'Default',
      wpEnable: 'Enable Wallpaper',
      wpModeImage: 'Static Image',
      wpModeVideo: 'Live Video',
      wpUpload: 'Choose Image / Video',
      wpDim: 'Background Dim',
      wpBlur: 'Glass Blur',
      wpSidebarOp: 'Sidebar Opacity',
      wpComposerOp: 'Composer Opacity',
      wpFitLabel: 'Background Fit',
      wpFitCover: 'Cover & Center (Recommended)',
      wpFitContain: 'Contain (No cropping)',
      steamTitle: 'Steam Wallpaper Engine (Direct)',
      steamScanning: 'Scanning Workshop 431960 folder...',
      steamRescan: 'Rescan',
      steamNoServer: 'Local Media Server not found.',
      steamNotFound: 'Steam Wallpaper Engine folder (431960) not found on this PC.',
      steamFound: 'Found {n} Steam video(s) ready to play',
      steamFoundPkg: ' ({sc} .pkg scene items)',
      steamNone: 'No .mp4/.webm videos found in Workshop',
      steamErr: 'Failed to read Steam Wallpaper Engine list.',
      steamActive: 'Active',
      steamUse: 'Use Video',
      steamWorkshopLabel: 'Workshop Video #{id}',
      petsTitle: 'Interactive Chat Pets',
      petsDesc: 'Original Obsidian Prism pixel pets — click, drag, stack, and react as you type or AI streams.',
      petsModeLabel: 'Pet Display Mode',
      petsQuadMinis: '4 Pets + 3 Mini Crabs (Full)',
      petsQuad: '4 Pets (Clawd, Cat, Dragon, Whale)',
      petsMinis: '3 Mini Crabs',
      petsCrab: '1 Classic Crab',
      petsOff: 'Disable Pets',
      petsPrismNote: 'Obsidian Prism is active and manages Mascots (changes above sync directly to Prism).',
      petsJumpPrism: 'Open Prism Tab',
      ledTitle: 'Chat LED Border',
      ledDesc: 'Smooth GPU-composited LED strip running around the entire chat composer.',
      ledModeLabel: 'LED Border Mode',
      ledPerimeter: 'Full Composer Perimeter LED',
      ledOff: 'Disable LED Border',
      ledColorLabel: 'LED Color',
      ledPrism: 'Prism RGB (Rainbow)',
      ledTheme: 'Follow Theme Color',
      composerTitle: 'Composer Style',
      composerDesc: 'Customize the chat input frame without affecting keyboard shortcuts or attachments.',
      composerPlaceholder: 'Ask anything, @ to mention...',
      composerSend: 'Send →',
      bubbleTitle: 'User Chat Bubble',
      bubbleDesc: 'Mix and match bubble frame & ornament independently from the active wallpaper.',
      avatarTitle: 'Chat Avatars (User & AI Agent)',
      avatarDesc: 'Profile badges rendered beside chat messages (auto-compressed WebP).',
      avatarUser: 'User',
      avatarAgent: 'Agent',
      avatarOff: 'Off',
      avatarSize: 'Size',
      avatarRadius: 'Corner Radius',
      fxTitle: 'Boot & Background Effects',
      fxDesc: 'Customize boot intro screen, sketch reveal effect, greeting, and task completion voice.',
      fxReplayIntro: 'Replay Intro',
      fxReplayReveal: 'Replay Reveal',
      fxBootIntro: 'Enable Boot Intro',
      fxBootVoice: 'Intro Voice (Tawa Voice)',
      fxSketch: 'Sketch → Color Reveal',
      fxGreeting: 'Custom Greeting',
      fxTaskVoice: 'Task Completion Voice',
      vgTitle: 'Voice & Greeting Settings',
      vgDesc: 'Manage task completion audio files and New Conversation greeting lines.',
      tvTitle: 'Task Completion Voice (Random)',
      tvTestTitle: 'Play random voice',
      tvTestBtn: '🎲 Test',
      tvAddBtn: 'Add Voice',
      tvVol: 'Volume',
      tvNote: 'Audio is created only when a task finishes and disposed right after (0 MB idle RAM).',
      tvEmpty: 'No voice files yet. Click "Add Voice" to load .mp3/.wav/.ogg/.m4a files.',
      tvPlayTitle: 'Preview',
      tvDelTitle: 'Remove voice',
      tvUploading: 'Loading {n} voice(s)...',
      tvAdded: 'Added {n} voice(s) ({total} total)!',
      grTitle: 'Custom Greetings (1 line per greeting)',
      grPlaceholder: 'Enter your custom greeting lines (one per line)...',
      grClear: 'Clear All',
      grSave: 'Save Greetings',
      grSaved: 'Saved ({n} line(s))',
      grClearedCustom: 'Cleared custom greetings',
      grClearedList: 'Cleared greeting list',
      delVideo: 'Removed video from library!',
      delAudio: 'Removed voice from list!',
      delImage: 'Removed image from library!',
      delBtnTitle: 'Remove from library',
      savedVidLabel: 'Saved Video',
      savedImgLabel: 'Saved Image',
      badgeImg: 'IMAGE',
      badgeVid: 'VIDEO',
      presetsVideoTitle: 'Theme Presets — Live Video ({n})',
      presetsImageTitle: 'Theme Presets — Static Image ({n})',
      presetsVideoDesc: 'Default live wallpapers & all background videos you have selected.',
      presetsImageDesc: 'Default static presets & all background images you have selected.',
      presetsOff: 'Disable',
      presetsOn: 'Disabled · Enable',
      prismTitle: 'Obsidian Prism Suite (All-in-One)',
      prismDesc: 'Manage Obsidian Prism v1.0.9 features directly here. Toggle any module on or off anytime.',
      prismChecking: 'Checking...',
      prismNoDaemon: 'Cannot connect to daemon',
      prismNoStatus: 'Unable to read status',
      prismNotBundled: 'Not bundled',
      prismStopped: 'Stopped',
      prismNoNode: 'Node.js missing',
      prismRunning: 'Running (PID {pid})',
      prismEnable: 'Enable Obsidian Prism',
      prismDisable: 'Disable Obsidian Prism',
      prismRestart: 'Restart',
      prismReset: 'Reset Defaults',
      prismSaving: 'Saving & applying...',
      prismSaved: 'Saved! Obsidian Prism is updating automatically.',
      prismErrCfg: 'Failed to update Prism config',
      prismErrConn: 'Daemon connection error',
      prismActionBusy: 'Running: {label}...',
      prismActionDone: 'Done: {label}.',
      prismActionErr: 'Error during: {label}',
      prismMetricsTitle: 'Chat Bar Indicators',
      prismMetricsDesc: 'Click to toggle individual chips (5h, tok/s, Cache, Context %...). Keep at least 1.',
      prismMetricsMinOne: 'Keep at least 1 Telemetry indicator.',
      prismConflictNote: 'Obsidian Prism is already bundled here. If you installed standalone Obsidian Prism before, remove it to prevent flickering and chat UI glitches.',
      prismConflictFound: 'Conflicting standalone Obsidian Prism detected ({count} item(s)) — remove it and restart Antigravity.',
      prismCleanBtn: 'Remove Standalone Prism',
      prismCleaning: 'Removing standalone Prism...',
      prismCleanedOk: 'Removed {count} conflicting item(s). Restart Antigravity completely.',
      prismCleanNone: 'No conflicting standalone Prism found.',
      prismCleanErr: 'Failed to remove standalone Prism',
      prismCleanNeedRebuild: 'Your Rust daemon is outdated. Run .\\scripts\\update-win.ps1 (or download the latest .zip and run .\\agy-theme.bat install) first.',
      sysBackupTitle: 'Backup & Restore JSON',
      sysBackupDesc: 'Export current config to clipboard or paste JSON to restore quickly.',
      sysExport: 'Export JSON',
      sysCopied: 'Copied ✓',
      sysApply: 'Apply JSON',
      sysInvalidJson: 'Invalid JSON: ',
      sysResetTitle: 'Reset to Defaults',
      sysResetDesc: 'Restore all Custom Theme visual settings to factory defaults.',
      sysResetBtn: 'Reset All',
      sysInstallTitle: 'Installation Folder & Daemon',
      sysInstallDesc: 'Open where this theme is installed, copy its path, or launch the PowerShell updater directly.',
      sysOpenFolder: 'Open Folder',
      sysCopyPath: 'Copy Path',
      sysRunUpdater: 'Run Updater',
      sysOpenedFolder: 'Opened folder in Explorer.',
      sysUpdaterLaunched: 'Opened PowerShell updater — wait for it to finish, then restart Antigravity if needed.',
      sysNeedDaemonUpdate: 'Current daemon is outdated — run .\\scripts\\update-win.ps1 or .\\agy-theme.bat install once.',
      sysPathUnavailable: 'Path unavailable (daemon outdated or offline)',
      pg1Title: '1. Appearance & Colors',
      pg1Desc: 'Adjust background palette, corner radius, composer and sidebar styling.',
      pg2Title: '2. Motion & Effects',
      pg2Desc: 'Spring physics, smooth caret, and home/conversation ripples.',
      pg3Title: '3. Pets & Mascot',
      pg3Desc: 'Manage interactive pixel companions above the chat composer.',
      pg4Title: '4. Telemetry & Reasoning Effort',
      pg4Desc: '512K context vial, reasoning effort slider, and telemetry indicators.',
      pg5Title: '5. Context Guard & Drafts',
      pg5Desc: 'Auto-compact context shield and unsent composer draft recovery.',
      pg6Title: '6. Workbench & Utilities',
      pg6Desc: 'Side-pane file viewer, inline diffs, context menu, and host optimizations.',
      pk_palette: 'Background Palette',
      pk_themeOverride: 'Light / Dark Mode',
      pk_darkAura: 'Dark Aura Intensity',
      pk_cornerStyle: 'Corner Style',
      pk_accentTone: 'Accent Tone',
      pk_composerRestyle: 'Restyle Composer',
      pk_sidebarRestyle: 'Restyle Sidebar',
      pk_motionLevel: 'Motion Level',
      pk_performanceMode: 'Performance Mode',
      pk_convRipple: 'Conversation Ripple',
      pk_smoothCaret: 'Smooth Typing Caret',
      pk_homeRipple: 'Home Ripple',
      pk_homeGlow: 'Home Ambient Glow',
      pk_mascot: 'Mascot Mode',
      pk_homeLayout: 'Home Dashboard (Overview/Quotas)',
      pk_telemetryModule: 'Telemetry & Quota Vial',
      pk_telemetryQuotaMode: 'Quota Display Mode',
      pk_effortSliderModule: 'Reasoning Effort Slider',
      pk_telemetrySpeedCard: 'Telemetry Speed Card',
      pk_contextGuard: 'Context Guard (/compact)',
      pk_composerDrafts: 'Save Composer Drafts',
      pk_omniModule: 'Omni File Viewer & Browser',
      pk_inlineDiff: 'Inline Diff Preview',
      pk_contextMenu: 'Context Menu (/btw, copy)',
      pk_storageGuard: 'Memory & DB Guard',
      pk_hostPerf: 'Host Performance Accelerator',
      pk_strictInputFocus: 'Strict Input Focus Guard',
      pk_batterySaver: 'Battery Saver',
      pm_auto: 'Smart Quota',
      pm_five: '5h Quota',
      pm_week: 'Weekly Quota',
      pm_speed: 'Speed tok/s',
      pm_ttft: 'First Token TTFT',
      pm_cache: 'Cache %',
      pm_tokens: 'Tokens',
      pm_context: 'Context %',
      po_host: 'host (Keep Custom Theme wallpaper)',
      po_obsidian: 'obsidian (Prism Dark)',
      po_warm: 'warm (Warm Charcoal)',
      po_claude: 'claude (Classic)',
      po_autoSys: 'auto (Follow system)',
      po_dark: 'dark (Dark)',
      po_light: 'light (Light)',
      po_subtle: 'subtle (Subtle)',
      po_balanced: 'balanced (Balanced)',
      po_vivid: 'vivid (Vivid)',
      po_sharp: 'sharp (Sharp)',
      po_soft: 'soft (Soft)',
      po_follow: 'follow (Follow Model)',
      po_cobalt: 'cobalt (Cobalt Blue)',
      po_iris: 'iris (Iris Purple)',
      po_amber: 'amber (Amber Gold)',
      po_mono: 'mono (Monochrome)',
      po_off: 'off (Off)',
      po_on: 'on (On)',
      po_auto: 'auto (Auto)',
      po_standard: 'standard (Standard)',
      po_ultra: 'ultra (Ultra Smooth)',
      po_perf: 'performance (Save GPU)',
      po_quality: 'quality (High Quality)',
      po_medium: 'medium (Medium)',
      po_full: 'full (Full)',
      po_compact: 'compact (Compact)',
      po_both: 'both (Show 5h & Weekly)',
      po_hlStudio: 'studio (Show Dashboard)',
      po_hlClassic: 'classic (Compact Home)',
      po_hlOff: 'off (Stock Home)'
    },
    vi: {
      studioTitle: 'Custom Theme Studio',
      checkUpdates: 'Kiểm tra cập nhật',
      updateNow: 'Cập nhật ngay ({from} → {to})',
      downloadRelease: 'Tải bản {to}',
      releaseOpened: 'Đã mở trang tải {to}',
      daemonOutdated: 'Daemon cũ ({commit}) — chạy .\\scripts\\update-win.ps1 hoặc .\\agy-theme.bat install',
      updateAvailable: 'Có bản mới!',
      upToDate: 'Đã mới nhất ({commit})',
      noMediaServer: 'Không tìm thấy Media Server',
      checking: 'Đang kiểm tra...',
      checkErr: 'Lỗi kiểm tra cập nhật',
      updating: 'Đang cập nhật...',
      downloading: 'Đang tải bản mới...',
      updatedRebuild: 'Đã cập nhật ({commit}). Chạy .\\scripts\\update-win.ps1 để build lại Rust daemon.',
      updatedLaunching: 'Đã tải ({commit}) — đã mở PowerShell tự cập nhật Rust daemon.',
      updatedReload: 'Đã cập nhật ({commit}) — đang tự tải lại!',
      updateFail: 'Cập nhật thất bại',
      tabWallpaper: 'Hình nền',
      tabChat: 'Khung chat & Pet',
      tabEffects: 'Intro & Voice',
      tabPrism: 'Obsidian Prism',
      tabSystem: 'Hệ thống',
      wpCardTitle: 'Điều khiển Hình nền & Độ trong suốt',
      wpCardDesc: 'Cân chỉnh độ tối, độ mờ kính, tỉ lệ khung và độ đục cho Sidebar / Khung chat.',
      btnDefault: 'Mặc định',
      wpEnable: 'Bật hình nền',
      wpModeImage: 'Ảnh tĩnh',
      wpModeVideo: 'Video động',
      wpUpload: 'Chọn Ảnh / Video',
      wpDim: 'Độ tối nền (Dim)',
      wpBlur: 'Độ mờ kính (Blur)',
      wpSidebarOp: 'Độ đục Sidebar',
      wpComposerOp: 'Độ đục Khung chat',
      wpFitLabel: 'Canh tỉ lệ nền',
      wpFitCover: 'Phủ kín & căn giữa (Khuyên dùng)',
      wpFitContain: 'Hiện trọn khung (không cắt viền)',
      steamTitle: 'Steam Wallpaper Engine (Trực tiếp)',
      steamScanning: 'Đang quét thư mục Workshop 431960 trên máy...',
      steamRescan: 'Quét lại',
      steamNoServer: 'Không tìm thấy Media Server cục bộ.',
      steamNotFound: 'Chưa tìm thấy thư mục Steam Wallpaper Engine (431960) trên máy.',
      steamFound: 'Tìm thấy {n} video Steam sẵn sàng phát',
      steamFoundPkg: ' ({sc} mục .pkg scene)',
      steamNone: 'Không có video .mp4/.webm nào trong Workshop',
      steamErr: 'Lỗi khi đọc danh sách Steam Wallpaper Engine.',
      steamActive: 'Đang dùng',
      steamUse: 'Phát trực tiếp',
      steamWorkshopLabel: 'Video Workshop #{id}',
      petsTitle: 'Pet tương tác trên thanh chat',
      petsDesc: 'Bộ Pet gốc từ Obsidian Prism — click chọc, kéo thả, chồng lên nhau và phản ứng khi bạn gõ / AI chạy.',
      petsModeLabel: 'Chế độ hiển thị Pet',
      petsQuadMinis: '4 Pet + 3 Cua mini (Đầy đủ)',
      petsQuad: '4 Pet (Clawd, Cat, Dragon, Whale)',
      petsMinis: '3 Cua mini',
      petsCrab: '1 Cua cổ điển',
      petsOff: 'Tắt Pet',
      petsPrismNote: 'Obsidian Prism đang bật và tự quản lý Mascot (thay đổi ở trên sẽ đồng bộ trực tiếp sang Prism).',
      petsJumpPrism: 'Mở tab Prism',
      ledTitle: 'Viền LED Thanh chat',
      ledDesc: 'Dải LED chạy mượt quanh toàn bộ khung nhập chat (thuần GPU compositor).',
      ledModeLabel: 'Chế độ viền LED',
      ledPerimeter: 'Chạy LED toàn thanh chat',
      ledOff: 'Tắt viền LED',
      ledColorLabel: 'Màu sắc LED',
      ledPrism: 'Prism RGB (Đa sắc)',
      ledTheme: 'Theo màu Theme',
      composerTitle: 'Kiểu Khung nhập (Composer)',
      composerDesc: 'Tùy biến khung nhập chat mà không ảnh hưởng phím tắt hay đính kèm.',
      composerPlaceholder: 'Hỏi bất cứ điều gì, @ để nhắc...',
      composerSend: 'Gửi →',
      bubbleTitle: 'Bong bóng chat (User)',
      bubbleDesc: 'Phối khung & sticker bong bóng độc lập với hình nền hiện tại.',
      avatarTitle: 'Ảnh đại diện Chat (User & AI Agent)',
      avatarDesc: 'Avatar hiển thị cạnh tin nhắn (tự nén WebP nhẹ).',
      avatarUser: 'User',
      avatarAgent: 'Agent',
      avatarOff: 'Tắt',
      avatarSize: 'Kích thước',
      avatarRadius: 'Bo góc',
      fxTitle: 'Khởi động & Hiệu ứng nền',
      fxDesc: 'Tùy chỉnh màn hình Intro, hiệu ứng vẽ nền, câu chào và âm thanh báo xong task.',
      fxReplayIntro: 'Xem lại Intro',
      fxReplayReveal: 'Xem lại Vẽ nền',
      fxBootIntro: 'Bật Intro khởi động',
      fxBootVoice: 'Giọng nói Intro (Tawa Voice)',
      fxSketch: 'Vẽ nét → Loang màu',
      fxGreeting: 'Câu chào Custom',
      fxTaskVoice: 'Voice xong Task',
      vgTitle: 'Tùy chỉnh Voice & Câu chào',
      vgDesc: 'Quản lý danh sách file âm thanh báo xong task và câu chào trang New Conversation.',
      tvTitle: 'Voice báo xong Task (Ngẫu nhiên)',
      tvTestTitle: 'Nghe thử ngẫu nhiên',
      tvTestBtn: '🎲 Test',
      tvAddBtn: 'Thêm Voice',
      tvVol: 'Âm lượng',
      tvNote: 'Chỉ tạo Audio khi tác vụ vừa xong rồi tự hủy (0 MB RAM khi rảnh).',
      tvEmpty: 'Chưa có file voice nào. Bấm "Thêm Voice" để nạp 1 hoặc nhiều file .mp3/.wav/.ogg/.m4a.',
      tvPlayTitle: 'Nghe thử',
      tvDelTitle: 'Xóa voice',
      tvUploading: 'Đang nạp {n} voice...',
      tvAdded: 'Đã thêm {n} voice ({total} tổng)!',
      grTitle: 'Câu chào Custom (mỗi dòng 1 câu)',
      grPlaceholder: 'Nhập câu chào riêng của bạn (mỗi dòng 1 câu)...',
      grClear: 'Xóa hết',
      grSave: 'Lưu câu chào',
      grSaved: 'Đã lưu ({n} câu)',
      grClearedCustom: 'Đã xóa câu chào custom',
      grClearedList: 'Đã xóa danh sách câu chào',
      delVideo: 'Đã xóa video khỏi thư viện!',
      delAudio: 'Đã xóa voice khỏi danh sách!',
      delImage: 'Đã xóa ảnh khỏi thư viện!',
      delBtnTitle: 'Xóa khỏi thư viện',
      savedVidLabel: 'Video đã lưu',
      savedImgLabel: 'Ảnh tĩnh đã lưu',
      badgeImg: 'ẢNH',
      badgeVid: 'VIDEO',
      presetsVideoTitle: 'Theme Presets — Video động ({n})',
      presetsImageTitle: 'Theme Presets — Ảnh tĩnh ({n})',
      presetsVideoDesc: 'Live wallpaper mặc định & toàn bộ video nền bạn đã từng chọn.',
      presetsImageDesc: 'Preset tĩnh mặc định & toàn bộ ảnh nền bạn đã từng chọn.',
      presetsOff: 'Tắt',
      presetsOn: 'Đã tắt · Bật lại',
      prismTitle: 'Obsidian Prism Suite (All-in-One)',
      prismDesc: 'Toàn bộ tính năng Obsidian Prism v1.0.9 được quản lý trực tiếp từ đây. Bạn có thể bật/tắt từng mục.',
      prismChecking: 'Đang kiểm tra...',
      prismNoDaemon: 'Không kết nối được daemon',
      prismNoStatus: 'Không đọc được trạng thái',
      prismNotBundled: 'Chưa đóng gói',
      prismStopped: 'Đã dừng',
      prismNoNode: 'Thiếu Node.js',
      prismRunning: 'Đang chạy (PID {pid})',
      prismEnable: 'Bật Obsidian Prism',
      prismDisable: 'Tắt Obsidian Prism',
      prismRestart: 'Khởi động lại',
      prismReset: 'Reset mặc định',
      prismSaving: 'Đang lưu & áp dụng...',
      prismSaved: 'Đã lưu! Obsidian Prism đang tự cập nhật giao diện.',
      prismErrCfg: 'Lỗi cập nhật cấu hình Prism',
      prismErrConn: 'Lỗi kết nối daemon',
      prismActionBusy: 'Đang {label}...',
      prismActionDone: 'Hoàn tất: {label}.',
      prismActionErr: 'Lỗi khi {label}',
      prismMetricsTitle: 'Chỉ số hiển thị trên thanh chat',
      prismMetricsDesc: 'Bấm để bật/tắt từng chỉ số (5h, tok/s, Cache, Context %...). Giữ tối thiểu 1 mục.',
      prismMetricsMinOne: 'Cần giữ lại ít nhất 1 chỉ số Telemetry.',
      prismConflictNote: 'Obsidian Prism đã được tích hợp sẵn. Nếu máy từng cài Obsidian Prism bản rời, hãy xóa đi để tránh chớp tắt và lỗi khung chat.',
      prismConflictFound: 'Phát hiện Obsidian Prism bản rời gây xung đột ({count} mục) — hãy xóa và khởi động lại Antigravity.',
      prismCleanBtn: 'Xóa Prism độc lập',
      prismCleaning: 'Đang gỡ Prism độc lập...',
      prismCleanedOk: 'Đã xóa {count} mục xung đột. Hãy tắt hẳn và mở lại Antigravity.',
      prismCleanNone: 'Không phát hiện Prism độc lập nào bị xung đột.',
      prismCleanErr: 'Lỗi khi gỡ Prism độc lập',
      prismCleanNeedRebuild: 'Lõi Rust daemon đang ở bản cũ. Hãy chạy .\\scripts\\update-win.ps1 (hoặc tải file .zip mới và chạy .\\agy-theme.bat install) trước.',
      sysBackupTitle: 'Sao lưu & Khôi phục JSON',
      sysBackupDesc: 'Xuất cấu hình hiện tại ra clipboard hoặc dán JSON để khôi phục nhanh.',
      sysExport: 'Export JSON',
      sysCopied: 'Đã chép ✓',
      sysApply: 'Apply JSON',
      sysInvalidJson: 'JSON không hợp lệ: ',
      sysResetTitle: 'Khôi phục mặc định',
      sysResetDesc: 'Đưa toàn bộ cài đặt giao diện Custom Theme về trạng thái ban đầu.',
      sysResetBtn: 'Reset All',
      sysInstallTitle: 'Thư mục cài đặt & Daemon',
      sysInstallDesc: 'Mở nhanh thư mục đang cài theme, sao chép đường dẫn hoặc chạy thẳng PowerShell cập nhật daemon.',
      sysOpenFolder: 'Mở thư mục',
      sysCopyPath: 'Chép đường dẫn',
      sysRunUpdater: 'Chạy Updater',
      sysOpenedFolder: 'Đã mở thư mục trong File Explorer.',
      sysUpdaterLaunched: 'Đã mở cửa sổ PowerShell cập nhật — chờ chạy xong rồi mở lại Antigravity nếu cần.',
      sysNeedDaemonUpdate: 'Daemon hiện tại đang ở bản cũ — chạy .\\scripts\\update-win.ps1 hoặc .\\agy-theme.bat install 1 lần.',
      sysPathUnavailable: 'Chưa lấy được đường dẫn (daemon bản cũ hoặc đã tắt)',
      pg1Title: '1. Giao diện & Màu sắc',
      pg1Desc: 'Chỉnh bảng màu, bo góc, độ nổi khối khung chat và thanh bên.',
      pg2Title: '2. Hiệu ứng & Chuyển động',
      pg2Desc: 'Vật lý lò xo, con trỏ mượt và gợn sóng trang chủ / hội thoại.',
      pg3Title: '3. Pets & Mascot',
      pg3Desc: 'Quản lý các bé pet pixel tương tác phía trên khung chat.',
      pg4Title: '4. Telemetry & Mức suy luận',
      pg4Desc: 'Ống đo Context 512K, thanh chọn mức suy luận và các chỉ số Telemetry.',
      pg5Title: '5. Bảo vệ ngữ cảnh & Nháp',
      pg5Desc: 'Tự động nén ngữ cảnh khi đầy và lưu nháp khung chat.',
      pg6Title: '6. Workbench & Tiện ích',
      pg6Desc: 'Trình duyệt/xem file bên phải, diff nội dòng, menu chuột phải và tối ưu máy.',
      pk_palette: 'Bảng màu nền (Palette)',
      pk_themeOverride: 'Chế độ Sáng / Tối',
      pk_darkAura: 'Quầng sáng tối (Dark Aura)',
      pk_cornerStyle: 'Độ bo góc',
      pk_accentTone: 'Tông màu nhấn',
      pk_composerRestyle: 'Làm đẹp Khung chat',
      pk_sidebarRestyle: 'Làm đẹp Sidebar',
      pk_motionLevel: 'Mức chuyển động',
      pk_performanceMode: 'Chế độ hiệu năng',
      pk_convRipple: 'Gợn sóng hội thoại',
      pk_smoothCaret: 'Con trỏ gõ mượt',
      pk_homeRipple: 'Gợn sóng trang chủ',
      pk_homeGlow: 'Phát sáng trang chủ',
      pk_mascot: 'Chế độ Mascot',
      pk_homeLayout: 'Bảng thống kê trang chủ (Overview/Quotas)',
      pk_telemetryModule: 'Ống đo Telemetry & Quota',
      pk_telemetryQuotaMode: 'Kiểu hiển thị Quota',
      pk_effortSliderModule: 'Thanh mức suy luận (Effort)',
      pk_telemetrySpeedCard: 'Thẻ tốc độ Telemetry',
      pk_contextGuard: 'Bảo vệ Context (/compact)',
      pk_composerDrafts: 'Lưu nháp khung chat',
      pk_omniModule: 'Omni File Viewer & Browser',
      pk_inlineDiff: 'Xem Diff trực tiếp trong chat',
      pk_contextMenu: 'Menu chuột phải (/btw, copy)',
      pk_storageGuard: 'Cảnh báo bộ nhớ & DB',
      pk_hostPerf: 'Tăng tốc Host Workbench',
      pk_strictInputFocus: 'Chống mất focus ô nhập',
      pk_batterySaver: 'Tiết kiệm pin',
      pm_auto: 'Quota thông minh',
      pm_five: 'Quota 5h',
      pm_week: 'Quota tuần',
      pm_speed: 'Tốc độ tok/s',
      pm_ttft: 'Token đầu TTFT',
      pm_cache: 'Cache %',
      pm_tokens: 'Số token',
      pm_context: 'Context %',
      po_host: 'host (Giữ nguyên hình nền Custom Theme)',
      po_obsidian: 'obsidian (Tối chuẩn Prism)',
      po_warm: 'warm (Than ấm)',
      po_claude: 'claude (Cổ điển)',
      po_autoSys: 'auto (Theo hệ thống)',
      po_dark: 'dark (Tối)',
      po_light: 'light (Sáng)',
      po_subtle: 'subtle (Nhẹ)',
      po_balanced: 'balanced (Vừa)',
      po_vivid: 'vivid (Rực rỡ)',
      po_sharp: 'sharp (Vuông)',
      po_soft: 'soft (Mềm)',
      po_follow: 'follow (Theo model)',
      po_cobalt: 'cobalt (Xanh dương)',
      po_iris: 'iris (Tím)',
      po_amber: 'amber (Vàng hổ phách)',
      po_mono: 'mono (Đơn sắc)',
      po_off: 'off (Tắt)',
      po_on: 'on (Bật)',
      po_auto: 'auto (Tự động)',
      po_standard: 'standard (Chuẩn)',
      po_ultra: 'ultra (Mượt tối đa)',
      po_perf: 'performance (Tiết kiệm GPU)',
      po_quality: 'quality (Chất lượng cao)',
      po_medium: 'medium (Vừa)',
      po_full: 'full (Đầy đủ)',
      po_compact: 'compact (Gọn)',
      po_both: 'both (Hiện cả 5h & Tuần)',
      po_hlStudio: 'studio (Bật bảng thống kê)',
      po_hlClassic: 'classic (Ẩn bảng, giữ gọn)',
      po_hlOff: 'off (Tắt hẳn, dùng gốc)'
    },
    'zh-CN': {
      studioTitle: 'Custom Theme Studio',
      checkUpdates: '检查更新',
      updateNow: '立即更新 ({from} → {to})',
      downloadRelease: '下载 {to}',
      releaseOpened: '已打开发布页 ({to})',
      daemonOutdated: '守护进程过旧 ({commit}) — 请运行 .\\scripts\\update-win.ps1 或 .\\agy-theme.bat install',
      updateAvailable: '有新版本！',
      upToDate: '已是最新 ({commit})',
      noMediaServer: '未连接到媒体服务器',
      checking: '检查中...',
      checkErr: '检查更新失败',
      updating: '更新中...',
      downloading: '正在拉取更新...',
      updatedRebuild: '已更新 ({commit})。请运行 .\\scripts\\update-win.ps1 重新编译 Rust 守护进程。',
      updatedLaunching: '已下载 ({commit}) — 已打开 PowerShell 自动重建守护进程。',
      updatedReload: '已更新 ({commit}) — 正在自动重载！',
      updateFail: '更新失败',
      tabWallpaper: '壁纸背景',
      tabChat: '输入框与萌宠',
      tabEffects: '启动与语音',
      tabPrism: 'Obsidian Prism',
      tabSystem: '系统设置',
      wpCardTitle: '壁纸与透明度控制',
      wpCardDesc: '调节背景暗度、毛玻璃模糊、画面比例及侧边栏/输入框不透明度。',
      btnDefault: '恢复默认',
      wpEnable: '启用壁纸',
      wpModeImage: '静态图片',
      wpModeVideo: '动态视频',
      wpUpload: '选择图片 / 视频',
      wpDim: '背景暗度 (Dim)',
      wpBlur: '毛玻璃模糊 (Blur)',
      wpSidebarOp: '侧边栏不透明度',
      wpComposerOp: '输入框不透明度',
      wpFitLabel: '画面适配方式',
      wpFitCover: '铺满居中（推荐）',
      wpFitContain: '完整显示（不裁剪）',
      steamTitle: 'Steam Wallpaper Engine（直连）',
      steamScanning: '正在扫描本机 Workshop 431960 目录...',
      steamRescan: '重新扫描',
      steamNoServer: '未检测到本地媒体服务器。',
      steamNotFound: '未在本机找到 Steam Wallpaper Engine (431960) 目录。',
      steamFound: '找到 {n} 个可播放的 Steam 视频',
      steamFoundPkg: '（另有 {sc} 个 .pkg 场景）',
      steamNone: 'Workshop 中未找到 .mp4/.webm 视频',
      steamErr: '读取 Steam 壁纸列表失败。',
      steamActive: '使用中',
      steamUse: '立即播放',
      steamWorkshopLabel: '创意工坊视频 #{id}',
      petsTitle: '输入框互动萌宠',
      petsDesc: 'Obsidian Prism 原版像素萌宠 — 点击、拖拽、叠罗汉，并随输入与 AI 生成做出反应。',
      petsModeLabel: '萌宠显示模式',
      petsQuadMinis: '4 只萌宠 + 3 只迷你蟹（完整）',
      petsQuad: '4 只萌宠（Clawd / Cat / Dragon / Whale）',
      petsMinis: '3 只迷你蟹',
      petsCrab: '1 只经典螃蟹',
      petsOff: '关闭萌宠',
      petsPrismNote: 'Obsidian Prism 已启用并托管萌宠（上方修改会同步至 Prism）。',
      petsJumpPrism: '打开 Prism 标签',
      ledTitle: '输入框流光 LED 边框',
      ledDesc: '纯 GPU 合成的环绕式流光灯带。',
      ledModeLabel: 'LED 边框模式',
      ledPerimeter: '环绕整个输入框',
      ledOff: '关闭 LED 边框',
      ledColorLabel: 'LED 配色',
      ledPrism: 'Prism RGB（炫彩）',
      ledTheme: '跟随主题色',
      composerTitle: '输入框样式',
      composerDesc: '自定义聊天输入框外观，不影响快捷键与附件功能。',
      composerPlaceholder: '输入问题，@ 提及...',
      composerSend: '发送 →',
      bubbleTitle: '用户聊天气泡',
      bubbleDesc: '可独立于当前壁纸自由搭配气泡边框与挂件。',
      avatarTitle: '聊天头像（用户与 AI）',
      avatarDesc: '显示在消息旁的头像徽章（自动压缩为 WebP）。',
      avatarUser: '用户',
      avatarAgent: 'AI',
      avatarOff: '关闭',
      avatarSize: '大小',
      avatarRadius: '圆角',
      fxTitle: '启动与背景特效',
      fxDesc: '自定义启动动画、线稿渲染效果、欢迎语和任务完成提示音。',
      fxReplayIntro: '重播启动动画',
      fxReplayReveal: '重播线稿特效',
      fxBootIntro: '启用启动动画',
      fxBootVoice: '启动语音 (Tawa Voice)',
      fxSketch: '线稿 → 晕染显现',
      fxGreeting: '自定义欢迎语',
      fxTaskVoice: '任务完成语音',
      vgTitle: '语音与欢迎语设置',
      vgDesc: '管理任务完成提示音与新建对话页面的欢迎语列表。',
      tvTitle: '任务完成语音（随机播放）',
      tvTestTitle: '随机试听',
      tvTestBtn: '🎲 试听',
      tvAddBtn: '添加语音',
      tvVol: '音量',
      tvNote: '仅在任务完成时创建音频并随即销毁（空闲 0 MB 内存）。',
      tvEmpty: '暂无语音文件。点击“添加语音”导入 .mp3/.wav/.ogg/.m4a。',
      tvPlayTitle: '试听',
      tvDelTitle: '删除语音',
      tvUploading: '正在导入 {n} 个语音...',
      tvAdded: '已添加 {n} 个语音（共 {total} 个）！',
      grTitle: '自定义欢迎语（每行一条）',
      grPlaceholder: '输入您的自定义欢迎语（每行一条）...',
      grClear: '清空',
      grSave: '保存欢迎语',
      grSaved: '已保存（{n} 条）',
      grClearedCustom: '已清除自定义欢迎语',
      grClearedList: '已清空欢迎语列表',
      delVideo: '已从库中删除视频！',
      delAudio: '已从列表中删除语音！',
      delImage: '已从库中删除图片！',
      delBtnTitle: '从库中删除',
      savedVidLabel: '已保存视频',
      savedImgLabel: '已保存图片',
      badgeImg: '图片',
      badgeVid: '视频',
      presetsVideoTitle: '主题预设 — 动态视频 ({n})',
      presetsImageTitle: '主题预设 — 静态图片 ({n})',
      presetsVideoDesc: '内置动态壁纸与您保存的全部背景视频。',
      presetsImageDesc: '内置静态预设与您保存的全部背景图片。',
      presetsOff: '停用',
      presetsOn: '已停用 · 启用',
      prismTitle: 'Obsidian Prism 套件 (All-in-One)',
      prismDesc: '在此直接管理 Obsidian Prism v1.0.9 各功能模块的开关。',
      prismChecking: '检查中...',
      prismNoDaemon: '无法连接守护进程',
      prismNoStatus: '无法读取状态',
      prismNotBundled: '未打包',
      prismStopped: '已停止',
      prismNoNode: '缺少 Node.js',
      prismRunning: '运行中 (PID {pid})',
      prismEnable: '启用 Obsidian Prism',
      prismDisable: '停用 Obsidian Prism',
      prismRestart: '重启',
      prismReset: '恢复默认',
      prismSaving: '正在保存并应用...',
      prismSaved: '已保存！Obsidian Prism 正在自动刷新界面。',
      prismErrCfg: '更新 Prism 配置失败',
      prismErrConn: '守护进程连接失败',
      prismActionBusy: '正在{label}...',
      prismActionDone: '完成：{label}。',
      prismActionErr: '{label}失败',
      prismMetricsTitle: '底部状态栏指标',
      prismMetricsDesc: '点击切换显示项（5h、tok/s、Cache、Context % 等），至少保留 1 项。',
      prismMetricsMinOne: '至少需要保留 1 个遥测指标。',
      prismConflictNote: '此处已内置 Obsidian Prism。如之前单独安装过独立版 Obsidian Prism，请移除以避免闪烁和聊天框异常。',
      prismConflictFound: '检测到冲突的独立版 Obsidian Prism（{count} 项）— 请移除并重启 Antigravity。',
      prismCleanBtn: '移除独立版 Prism',
      prismCleaning: '正在移除独立版 Prism...',
      prismCleanedOk: '已移除 {count} 个冲突项，请完全重启 Antigravity。',
      prismCleanNone: '未发现冲突的独立版 Prism。',
      prismCleanErr: '移除独立版 Prism 失败',
      prismCleanNeedRebuild: 'Rust 守护进程版本过旧，请先运行 .\\scripts\\update-win.ps1（或下载最新 .zip 并运行 .\\agy-theme.bat install）。',
      sysBackupTitle: 'JSON 备份与恢复',
      sysBackupDesc: '导出当前配置到剪贴板，或粘贴 JSON 快速恢复。',
      sysExport: '导出 JSON',
      sysCopied: '已复制 ✓',
      sysApply: '应用 JSON',
      sysInvalidJson: '无效的 JSON：',
      sysResetTitle: '恢复出厂设置',
      sysResetDesc: '将全部 Custom Theme 外观设置恢复为初始默认值。',
      sysResetBtn: '全部重置',
      sysInstallTitle: '安装目录与守护进程',
      sysInstallDesc: '快速打开当前安装目录、复制路径，或直接启动 PowerShell 更新守护进程。',
      sysOpenFolder: '打开目录',
      sysCopyPath: '复制路径',
      sysRunUpdater: '运行更新脚本',
      sysOpenedFolder: '已在资源管理器中打开目录。',
      sysUpdaterLaunched: '已打开 PowerShell 更新窗口 — 等待完成后按需重启 Antigravity。',
      sysNeedDaemonUpdate: '当前守护进程过旧 — 请先运行一次 .\\scripts\\update-win.ps1 或 .\\agy-theme.bat install。',
      sysPathUnavailable: '无法获取路径（守护进程过旧或未运行）',
      pg1Title: '1. 外观与配色',
      pg1Desc: '调整背景色板、圆角、输入框和侧边栏样式。',
      pg2Title: '2. 动效与物理反馈',
      pg2Desc: '弹簧动效、平滑光标与主页/对话水波纹。',
      pg3Title: '3. 萌宠与挂件',
      pg3Desc: '管理输入框上方的像素互动萌宠。',
      pg4Title: '4. 遥测与推理强度',
      pg4Desc: '512K 上下文液位瓶、推理强度滑块与状态指标。',
      pg5Title: '5. 上下文保护与草稿',
      pg5Desc: '接近上限自动压缩及未发送草稿保护。',
      pg6Title: '6. 工作台与实用工具',
      pg6Desc: '侧边文件预览、行内 Diff、右键菜单与主机性能优化。',
      pk_palette: '背景色板 (Palette)',
      pk_themeOverride: '明暗模式',
      pk_darkAura: '暗色光晕强度',
      pk_cornerStyle: '圆角风格',
      pk_accentTone: '强调色',
      pk_composerRestyle: '美化输入框',
      pk_sidebarRestyle: '美化侧边栏',
      pk_motionLevel: '动画等级',
      pk_performanceMode: '性能模式',
      pk_convRipple: '对话水波纹',
      pk_smoothCaret: '平滑输入光标',
      pk_homeRipple: '主页水波纹',
      pk_homeGlow: '主页环境光',
      pk_mascot: '萌宠模式',
      pk_homeLayout: '主页统计面板 (Overview/Quotas)',
      pk_telemetryModule: '遥测与配额液位瓶',
      pk_telemetryQuotaMode: '配额显示模式',
      pk_effortSliderModule: '推理强度滑块 (Effort)',
      pk_telemetrySpeedCard: '悬浮速率卡片',
      pk_contextGuard: '上下文保护 (/compact)',
      pk_composerDrafts: '保存输入框草稿',
      pk_omniModule: 'Omni 文件预览与浏览器',
      pk_inlineDiff: '对话内联 Diff 预览',
      pk_contextMenu: '右键菜单 (/btw, 复制)',
      pk_storageGuard: '内存与数据库守护',
      pk_hostPerf: '宿主性能优化器',
      pk_strictInputFocus: '防输入框失焦',
      pk_batterySaver: '省电模式',
      pm_auto: '智能配额',
      pm_five: '5h 配额',
      pm_week: '周配额',
      pm_speed: '速率 tok/s',
      pm_ttft: '首字延迟 TTFT',
      pm_cache: '缓存命中率',
      pm_tokens: 'Token 数',
      pm_context: '上下文 %',
      po_host: 'host（保留 Custom Theme 壁纸）',
      po_obsidian: 'obsidian（Prism 深邃黑）',
      po_warm: 'warm（暖炭灰）',
      po_claude: 'claude（经典）',
      po_autoSys: 'auto（跟随系统）',
      po_dark: 'dark（深色）',
      po_light: 'light（浅色）',
      po_subtle: 'subtle（柔和）',
      po_balanced: 'balanced（均衡）',
      po_vivid: 'vivid（鲜明）',
      po_sharp: 'sharp（直角）',
      po_soft: 'soft（柔和圆角）',
      po_follow: 'follow（跟随模型）',
      po_cobalt: 'cobalt（钴蓝）',
      po_iris: 'iris（鸢尾紫）',
      po_amber: 'amber（琥珀金）',
      po_mono: 'mono（单色）',
      po_off: 'off（关闭）',
      po_on: 'on（开启）',
      po_auto: 'auto（自动）',
      po_standard: 'standard（标准）',
      po_ultra: 'ultra（极致流畅）',
      po_perf: 'performance（省 GPU）',
      po_quality: 'quality（高画质）',
      po_medium: 'medium（中等）',
      po_full: 'full（完整）',
      po_compact: 'compact（紧凑）',
      po_both: 'both（同时显示 5h 与周）',
      po_hlStudio: 'studio（显示统计面板）',
      po_hlClassic: 'classic（隐藏面板，精简主页）',
      po_hlOff: 'off（完全关闭，使用原生主页）'
    },
    ja: {
      studioTitle: 'Custom Theme Studio',
      checkUpdates: 'アップデート確認',
      updateNow: '今すぐ更新 ({from} → {to})',
      downloadRelease: '{to} をダウンロード',
      releaseOpened: 'リリースページを開きました ({to})',
      daemonOutdated: 'デーモンが古いです ({commit}) — .\\scripts\\update-win.ps1 または .\\agy-theme.bat install を実行',
      updateAvailable: '新しいバージョンがあります！',
      upToDate: '最新です ({commit})',
      noMediaServer: 'メディアサーバー未接続',
      checking: '確認中...',
      checkErr: '更新確認エラー',
      updating: '更新中...',
      downloading: '最新版を取得中...',
      updatedRebuild: '更新完了 ({commit})。Rust デーモン再ビルドには .\\scripts\\update-win.ps1 を実行してください。',
      updatedLaunching: '更新を取得 ({commit}) — PowerShell でデーモンを再ビルド中。',
      updatedReload: '更新完了 ({commit}) — 自動再読み込み中！',
      updateFail: '更新に失敗しました',
      tabWallpaper: '壁紙・透過',
      tabChat: 'チャット＆ペット',
      tabEffects: '起動＆音声',
      tabPrism: 'Obsidian Prism',
      tabSystem: 'システム',
      wpCardTitle: '壁紙と透過設定',
      wpCardDesc: '背景の暗さ、ガラスぼかし、比率、サイドバー/入力欄の不透明度を調整します。',
      btnDefault: 'デフォルト',
      wpEnable: '壁紙を有効化',
      wpModeImage: '静止画',
      wpModeVideo: 'ライブ動画',
      wpUpload: '画像 / 動画を選択',
      wpDim: '背景の暗さ (Dim)',
      wpBlur: 'ガラスぼかし (Blur)',
      wpSidebarOp: 'サイドバー不透明度',
      wpComposerOp: '入力欄不透明度',
      wpFitLabel: '背景フィット',
      wpFitCover: '画面に合わせる（推奨）',
      wpFitContain: '全体を表示（切り抜きなし）',
      steamTitle: 'Steam Wallpaper Engine（直接再生）',
      steamScanning: 'Workshop 431960 フォルダをスキャン中...',
      steamRescan: '再スキャン',
      steamNoServer: 'ローカルメディアサーバーが見つかりません。',
      steamNotFound: 'Steam Wallpaper Engine (431960) フォルダが見つかりません。',
      steamFound: '再生可能な Steam 動画を {n} 件検出',
      steamFoundPkg: '（{sc} 件の .pkg シーン）',
      steamNone: 'Workshop に .mp4/.webm 動画が見つかりません',
      steamErr: 'Steam 壁紙リストの読み込みに失敗しました。',
      steamActive: '使用中',
      steamUse: '再生する',
      steamWorkshopLabel: 'Workshop 動画 #{id}',
      petsTitle: 'インタラクティブ・チャットペット',
      petsDesc: 'Obsidian Prism オリジナルのドット絵ペット — クリックやドラッグ、入力・AI 応答に反応します。',
      petsModeLabel: 'ペット表示モード',
      petsQuadMinis: '4匹 + ミニカニ3匹（フル）',
      petsQuad: '4匹（Clawd, Cat, Dragon, Whale）',
      petsMinis: 'ミニカニ3匹',
      petsCrab: 'クラシックカニ1匹',
      petsOff: 'ペットをオフ',
      petsPrismNote: 'Obsidian Prism がペットを管理中です（上の変更は Prism に直接同期されます）。',
      petsJumpPrism: 'Prism タブを開く',
      ledTitle: '入力欄 LED ボーダー',
      ledDesc: 'チャット入力欄の周囲を滑らかに回る GPU コンポジット LED ライン。',
      ledModeLabel: 'LED モード',
      ledPerimeter: '入力欄全周 LED',
      ledOff: 'LED をオフ',
      ledColorLabel: 'LED カラー',
      ledPrism: 'Prism RGB（レインボー）',
      ledTheme: 'テーマカラーに連動',
      composerTitle: '入力欄スタイル',
      composerDesc: 'ショートカットや添付機能に影響せず入力欄の枠をカスタマイズします。',
      composerPlaceholder: '何でも質問してください、@ でメンション...',
      composerSend: '送信 →',
      bubbleTitle: 'ユーザーチャット吹き出し',
      bubbleDesc: '壁紙とは独立して吹き出しの枠と装飾を組み合わせられます。',
      avatarTitle: 'チャットアバター（ユーザー & AI）',
      avatarDesc: 'メッセージ横に表示されるアイコン（WebP に自動圧縮）。',
      avatarUser: 'ユーザー',
      avatarAgent: 'AI',
      avatarOff: 'オフ',
      avatarSize: 'サイズ',
      avatarRadius: '角丸',
      fxTitle: '起動 & 背景エフェクト',
      fxDesc: '起動イントロ、スケッチ描画エフェクト、挨拶文、タスク完了音声を設定します。',
      fxReplayIntro: 'イントロ再生',
      fxReplayReveal: '描画再生',
      fxBootIntro: '起動イントロを有効化',
      fxBootVoice: '起動ボイス (Tawa Voice)',
      fxSketch: 'スケッチ → カラー表示',
      fxGreeting: 'カスタム挨拶',
      fxTaskVoice: 'タスク完了ボイス',
      vgTitle: 'ボイス & 挨拶設定',
      vgDesc: 'タスク完了時の効果音と新規チャット画面の挨拶文を管理します。',
      tvTitle: 'タスク完了ボイス（ランダム）',
      tvTestTitle: 'ランダム試聴',
      tvTestBtn: '🎲 試聴',
      tvAddBtn: 'ボイス追加',
      tvVol: '音量',
      tvNote: 'タスク完了時のみ Audio を生成し即破棄します（待機時 0 MB RAM）。',
      tvEmpty: 'ボイスがありません。「ボイス追加」から .mp3/.wav/.ogg/.m4a を追加できます。',
      tvPlayTitle: '再生',
      tvDelTitle: '削除',
      tvUploading: '{n} 件のボイスを読み込み中...',
      tvAdded: '{n} 件追加しました（合計 {total} 件）！',
      grTitle: 'カスタム挨拶（1行に1メッセージ）',
      grPlaceholder: 'オリジナルの挨拶文を入力してください（1行につき1つ）...',
      grClear: 'すべて削除',
      grSave: '挨拶を保存',
      grSaved: '保存しました（{n} 行）',
      grClearedCustom: 'カスタム挨拶を削除しました',
      grClearedList: '挨拶リストを空にしました',
      delVideo: 'ライブラリから動画を削除しました！',
      delAudio: 'リストからボイスを削除しました！',
      delImage: 'ライブラリから画像を削除しました！',
      delBtnTitle: 'ライブラリから削除',
      savedVidLabel: '保存済み動画',
      savedImgLabel: '保存済み画像',
      badgeImg: '画像',
      badgeVid: '動画',
      presetsVideoTitle: 'テーマプリセット — ライブ動画 ({n})',
      presetsImageTitle: 'テーマプリセット — 静止画 ({n})',
      presetsVideoDesc: 'デフォルトのライブ壁紙と保存済みの動画一覧です。',
      presetsImageDesc: 'デフォルトの静止画プリセットと保存済みの画像一覧です。',
      presetsOff: 'オフにする',
      presetsOn: 'オフ中 · 有効化',
      prismTitle: 'Obsidian Prism スイート (All-in-One)',
      prismDesc: 'Obsidian Prism v1.0.9 の各機能をここから直接オン/オフできます。',
      prismChecking: '確認中...',
      prismNoDaemon: 'デーモンに接続できません',
      prismNoStatus: '状態を取得できません',
      prismNotBundled: '未同梱',
      prismStopped: '停止中',
      prismNoNode: 'Node.js がありません',
      prismRunning: '稼働中 (PID {pid})',
      prismEnable: 'Obsidian Prism を有効化',
      prismDisable: 'Obsidian Prism を無効化',
      prismRestart: '再起動',
      prismReset: 'デフォルトに戻す',
      prismSaving: '保存して適用中...',
      prismSaved: '保存しました！Obsidian Prism が自動更新します。',
      prismErrCfg: 'Prism 設定の更新に失敗',
      prismErrConn: 'デーモン接続エラー',
      prismActionBusy: '{label} 実行中...',
      prismActionDone: '完了: {label}',
      prismActionErr: '{label} エラー',
      prismMetricsTitle: 'ステータスバー表示項目',
      prismMetricsDesc: 'クリックで表示項目（5h、tok/s、Cache、Context % など）を切替。最低1つ維持。',
      prismMetricsMinOne: '少なくとも 1 つの指標を残してください。',
      prismConflictNote: 'Obsidian Prism はすでに同梱されています。以前スタンドアロン版をインストールした場合は、ちらつきやチャット欄の不具合を防ぐため削除してください。',
      prismConflictFound: '競合するスタンドアロン版 Obsidian Prism を検出しました（{count} 件）— 削除して Antigravity を再起動してください。',
      prismCleanBtn: '独立版 Prism を削除',
      prismCleaning: '独立版 Prism を削除中...',
      prismCleanedOk: '{count} 件の競合項目を削除しました。Antigravity を完全に再起動してください。',
      prismCleanNone: '競合する独立版 Prism は見つかりませんでした。',
      prismCleanErr: '独立版 Prism の削除に失敗しました',
      prismCleanNeedRebuild: 'Rust デーモンが古いです。先に .\\scripts\\update-win.ps1（または最新 .zip で .\\agy-theme.bat install）を実行してください。',
      sysBackupTitle: 'JSON バックアップ & 復元',
      sysBackupDesc: '現在の設定をクリップボードへコピー、または JSON を貼り付けて復元します。',
      sysExport: 'JSON エクスポート',
      sysCopied: 'コピー完了 ✓',
      sysApply: 'JSON を適用',
      sysInvalidJson: '無効な JSON: ',
      sysResetTitle: '初期設定に戻す',
      sysResetDesc: 'Custom Theme のすべての見た目設定を初期状態に戻します。',
      sysResetBtn: 'すべてリセット',
      sysInstallTitle: 'インストール先フォルダとデーモン',
      sysInstallDesc: 'インストール先フォルダを開く、パスをコピーする、または PowerShell アップデータを直接起動します。',
      sysOpenFolder: 'フォルダを開く',
      sysCopyPath: 'パスをコピー',
      sysRunUpdater: 'アップデータ実行',
      sysOpenedFolder: 'エクスプローラーでフォルダを開きました。',
      sysUpdaterLaunched: 'PowerShell アップデータを起動しました — 完了後、必要に応じて Antigravity を再起動してください。',
      sysNeedDaemonUpdate: '現在のデーモンが古いです — 先に .\\scripts\\update-win.ps1 または .\\agy-theme.bat install を1回実行してください。',
      sysPathUnavailable: 'パスを取得できません（デーモンが古いか停止中）',
      pg1Title: '1. 外観とカラー',
      pg1Desc: '背景パレット、角丸、入力欄・サイドバーの装飾を調整します。',
      pg2Title: '2. モーション & エフェクト',
      pg2Desc: 'スプリング物理、滑らかカーソル、波紋エフェクト。',
      pg3Title: '3. ペット & マスコット',
      pg3Desc: '入力欄上のピクセルペットを管理します。',
      pg4Title: '4. テレメトリ & 推論強度',
      pg4Desc: '512K コンテキストボトル、推論スライダー、各種指標。',
      pg5Title: '5. コンテキスト保護 & 下書き',
      pg5Desc: '自動圧縮シールドと未送信下書きの保護。',
      pg6Title: '6. ワークベンチ & ユーティリティ',
      pg6Desc: '右パネルビューア、インライン差分、右クリックメニュー、最適化。',
      pk_palette: '背景パレット',
      pk_themeOverride: 'ライト / ダーク',
      pk_darkAura: 'ダークオーラ強度',
      pk_cornerStyle: '角丸スタイル',
      pk_accentTone: 'アクセントカラー',
      pk_composerRestyle: '入力欄を装飾',
      pk_sidebarRestyle: 'サイドバーを装飾',
      pk_motionLevel: 'モーションレベル',
      pk_performanceMode: 'パフォーマンスモード',
      pk_convRipple: '会話波紋エフェクト',
      pk_smoothCaret: '滑らか入力カーソル',
      pk_homeRipple: 'ホーム波紋',
      pk_homeGlow: 'ホームアンビエント光',
      pk_mascot: 'マスコットモード',
      pk_homeLayout: 'ホーム統計パネル (Overview/Quotas)',
      pk_telemetryModule: 'テレメトリ & クォータ表示',
      pk_telemetryQuotaMode: 'クォータ表示モード',
      pk_effortSliderModule: '推論強度スライダー',
      pk_telemetrySpeedCard: '速度フローティングカード',
      pk_contextGuard: 'コンテキスト保護 (/compact)',
      pk_composerDrafts: '入力下書きを保存',
      pk_omniModule: 'Omni ファイルビューア',
      pk_inlineDiff: 'インライン Diff プレビュー',
      pk_contextMenu: '右クリックメニュー (/btw 等)',
      pk_storageGuard: 'メモリ & DB ガード',
      pk_hostPerf: 'ホスト高速化',
      pk_strictInputFocus: '入力フォーカス保護',
      pk_batterySaver: '省電力モード',
      pm_auto: 'スマートクォータ',
      pm_five: '5時間クォータ',
      pm_week: '週間クォータ',
      pm_speed: '速度 tok/s',
      pm_ttft: '初回トークン TTFT',
      pm_cache: 'キャッシュ %',
      pm_tokens: 'トークン数',
      pm_context: 'コンテキスト %',
      po_host: 'host (Custom Theme の壁紙を維持)',
      po_obsidian: 'obsidian (Prism ダーク)',
      po_warm: 'warm (ウォームチャコール)',
      po_claude: 'claude (クラシック)',
      po_autoSys: 'auto (システムに従う)',
      po_dark: 'dark (ダーク)',
      po_light: 'light (ライト)',
      po_subtle: 'subtle (控えめ)',
      po_balanced: 'balanced (バランス)',
      po_vivid: 'vivid (鮮やか)',
      po_sharp: 'sharp (シャープ)',
      po_soft: 'soft (ソフト)',
      po_follow: 'follow (モデルに連動)',
      po_cobalt: 'cobalt (コバルトブルー)',
      po_iris: 'iris (アイリスパープル)',
      po_amber: 'amber (アンバーゴールド)',
      po_mono: 'mono (モノクロ)',
      po_off: 'off (オフ)',
      po_on: 'on (オン)',
      po_auto: 'auto (自動)',
      po_standard: 'standard (標準)',
      po_ultra: 'ultra (最高滑らか)',
      po_perf: 'performance (GPU 節約)',
      po_quality: 'quality (高画質)',
      po_medium: 'medium (中)',
      po_full: 'full (フル)',
      po_compact: 'compact (コンパクト)',
      po_both: 'both (5h と週間を両方表示)',
      po_hlStudio: 'studio (統計パネル表示)',
      po_hlClassic: 'classic (パネル非表示・簡潔)',
      po_hlOff: 'off (完全オフ・純正ホーム)'
    }
  };

  function getUiLang() {
    const l = getState().uiLang;
    return STUDIO_I18N[l] ? l : 'en';
  }
  function t(key, vars) {
    const lang = getUiLang();
    let str = (STUDIO_I18N[lang] && STUDIO_I18N[lang][key] !== undefined)
      ? STUDIO_I18N[lang][key]
      : (STUDIO_I18N.en[key] !== undefined ? STUDIO_I18N.en[key] : key);
    if (vars && typeof vars === 'object') {
      for (const [k, v] of Object.entries(vars)) {
        str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
      }
    }
    return str;
  }
  function compressAvatarFile(file, callback) {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        try {
          const size = 192;
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          const natW = img.naturalWidth || size;
          const natH = img.naturalHeight || size;
          const side = Math.min(natW, natH);
          const sx = Math.max(0, Math.floor((natW - side) / 2));
          const sy = Math.max(0, Math.floor((natH - side) / 2));
          ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
          const out = canvas.toDataURL('image/webp', 0.88);
          callback(out && out.startsWith('data:image/webp') ? out : canvas.toDataURL('image/png'));
        } catch (e) {
          callback(String(reader.result || ''));
        }
      };
      img.onerror = () => callback(String(reader.result || ''));
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  }

  const STUDIO_STYLE_ID = 'agy-studio-ui-css';
  const NAV_ICONS = {
    wallpaper: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>',
    chat: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    effects: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18"/><path d="M8 8v8"/><path d="M16 6v12"/><path d="M4 11v2"/><path d="M20 10v4"/></svg>',
    prism: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2"/><line x1="12" y1="22" x2="12" y2="12"/><line x1="22" y1="8.5" x2="12" y2="12"/><line x1="2" y1="8.5" x2="12" y2="12"/></svg>',
    system: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>'
  };
  const RESET_ICON_SVG = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>';
  const CLOSE_ICON_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';
  const CHEVRON_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>';

  function renderSwitchHtml(id, checked, extraAttrs = '', cls = '') {
    const idAttr = id ? `id="${id}"` : '';
    const clsAttr = cls ? `class="${cls}"` : '';
    return `<label class="agy-st-switch"><input type="checkbox" ${idAttr} ${clsAttr} ${checked ? 'checked' : ''} ${extraAttrs} /><span class="agy-st-switch-track"><span class="agy-st-switch-thumb"></span></span></label>`;
  }

  function ensureStudioStyles() {
    const css = `
      #agy-custom-theme-modal-backdrop {
        --st-bg: #111214;
        --st-sidebar: #0c0d0f;
        --st-surface: #17181c;
        --st-surface-2: #22242a;
        --st-hover: rgba(255, 255, 255, 0.055);
        --st-border: rgba(255, 255, 255, 0.08);
        --st-border-strong: rgba(255, 255, 255, 0.16);
        --st-text: #f2f3f5;
        --st-text-sub: #9ea3b0;
        --st-muted: #6e7380;
        --st-accent: #f4f4f5;
        --st-green: #22c55e;
        --st-red: #ef4444;
        position: fixed;
        inset: 0;
        z-index: 99999;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 24px;
        background: rgba(0, 0, 0, 0.62);
        font-family: Inter, "Segoe UI Variable", "Segoe UI", system-ui, -apple-system, sans-serif;
        color: var(--st-text);
      }
      #agy-custom-theme-modal-dialog {
        width: 100%;
        max-width: 920px;
        height: 84vh;
        max-height: 780px;
        background: var(--st-bg);
        border: 1px solid var(--st-border-strong);
        border-radius: 14px;
        box-shadow: 0 24px 64px rgba(0, 0, 0, 0.65);
        display: flex;
        overflow: hidden;
      }
      .agy-st-sidebar {
        width: 214px;
        flex-shrink: 0;
        background: var(--st-sidebar);
        border-right: 1px solid var(--st-border);
        display: flex;
        flex-direction: column;
      }
      .agy-st-brand {
        height: 52px;
        padding: 0 16px;
        display: flex;
        align-items: center;
        font-size: 13.5px;
        font-weight: 600;
        color: var(--st-text);
        letter-spacing: -0.01em;
        border-bottom: 1px solid var(--st-border);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .agy-st-nav {
        padding: 10px 8px;
        display: flex;
        flex-direction: column;
        gap: 2px;
        overflow-y: auto;
      }
      .agy-studio-tab-btn {
        height: 34px;
        padding: 0 10px;
        border-radius: 8px;
        border: 1px solid transparent;
        background: transparent;
        color: var(--st-text-sub);
        font-size: 13px;
        font-weight: 500;
        display: flex;
        align-items: center;
        gap: 9px;
        cursor: pointer;
        text-align: left;
        transition: background 140ms ease, color 140ms ease;
        white-space: nowrap;
      }
      .agy-studio-tab-btn:hover {
        background: var(--st-hover);
        color: var(--st-text);
      }
      .agy-studio-tab-btn.is-active {
        background: var(--st-surface-2);
        color: #ffffff;
      }
      .agy-studio-tab-btn svg { flex-shrink: 0; opacity: 0.82; }
      .agy-studio-tab-btn.is-active svg { opacity: 1; }
      .agy-st-sidebar-foot {
        margin-top: auto;
        padding: 12px;
        border-top: 1px solid var(--st-border);
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .agy-st-main {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        background: var(--st-bg);
      }
      .agy-st-topbar {
        height: 52px;
        flex-shrink: 0;
        padding: 0 24px;
        border-bottom: 1px solid var(--st-border);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }
      .agy-st-pane-title {
        margin: 0;
        font-size: 15px;
        font-weight: 600;
        color: var(--st-text);
        letter-spacing: -0.01em;
      }
      .agy-st-body {
        flex: 1;
        overflow-y: auto;
        padding: 22px 28px 40px;
      }
      .agy-st-scroll {
        max-width: 640px;
        margin: 0 auto;
      }
      .agy-st-section {
        margin-bottom: 28px;
      }
      .agy-st-sec-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 10px;
      }
      .agy-st-sec-title {
        font-size: 13px;
        font-weight: 600;
        color: var(--st-text);
      }
      .agy-st-sec-sub {
        font-size: 12px;
        color: var(--st-text-sub);
        margin-top: 2px;
        line-height: 1.4;
      }
      .agy-st-list {
        border-top: 1px solid var(--st-border);
        border-bottom: 1px solid var(--st-border);
      }
      .agy-st-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        min-height: 44px;
        padding: 9px 0;
        border-bottom: 1px solid var(--st-border);
      }
      .agy-st-row:last-child { border-bottom: none; }
      .agy-st-row-info {
        min-width: 0;
        flex: 1;
      }
      .agy-st-row-label {
        font-size: 13px;
        color: var(--st-text);
        line-height: 1.35;
      }
      .agy-st-row-sub {
        font-size: 11.5px;
        color: var(--st-muted);
        margin-top: 2px;
      }
      .agy-st-row-ctrl {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-shrink: 0;
      }
      .agy-st-switch {
        position: relative;
        display: inline-flex;
        align-items: center;
        width: 34px;
        height: 19px;
        flex-shrink: 0;
        cursor: pointer;
      }
      .agy-st-switch input {
        position: absolute;
        inset: 0;
        opacity: 0;
        margin: 0;
        cursor: pointer;
      }
      .agy-st-switch-track {
        width: 100%;
        height: 100%;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.16);
        border: 1px solid rgba(255, 255, 255, 0.08);
        padding: 2px;
        box-sizing: border-box;
        display: flex;
        align-items: center;
        transition: background 150ms ease, border-color 150ms ease;
      }
      .agy-st-switch-thumb {
        width: 13px;
        height: 13px;
        border-radius: 999px;
        background: #d4d4d8;
        transform: translateX(0);
        transition: transform 150ms ease, background 150ms ease;
      }
      .agy-st-switch input:checked + .agy-st-switch-track {
        background: var(--st-accent);
        border-color: var(--st-accent);
      }
      .agy-st-switch input:checked + .agy-st-switch-track .agy-st-switch-thumb {
        background: #111214;
        transform: translateX(15px);
      }
      .agy-st-switch input:focus-visible + .agy-st-switch-track,
      .agy-st-btn:focus-visible,
      .agy-st-icon-btn:focus-visible,
      .agy-st-select:focus-visible,
      .agy-st-seg-btn:focus-visible,
      .agy-studio-tab-btn:focus-visible {
        outline: 2px solid var(--st-accent);
        outline-offset: 2px;
      }
      .agy-st-range {
        -webkit-appearance: none;
        appearance: none;
        width: 138px;
        height: 4px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.16);
        outline: none;
        cursor: pointer;
      }
      .agy-st-range::-webkit-slider-thumb {
        -webkit-appearance: none;
        appearance: none;
        width: 14px;
        height: 14px;
        border-radius: 999px;
        background: #ffffff;
        border: 1px solid rgba(0, 0, 0, 0.35);
        cursor: pointer;
      }
      .agy-st-val {
        font-size: 12px;
        color: var(--st-text-sub);
        font-variant-numeric: tabular-nums;
        min-width: 38px;
        text-align: right;
      }
      .agy-st-seg {
        display: inline-flex;
        padding: 2px;
        gap: 2px;
        border-radius: 8px;
        background: var(--st-surface);
        border: 1px solid var(--st-border);
      }
      .agy-st-seg-btn {
        height: 26px;
        padding: 0 10px;
        border-radius: 6px;
        border: none;
        background: transparent;
        color: var(--st-text-sub);
        font-size: 12px;
        font-weight: 500;
        cursor: pointer;
        white-space: nowrap;
        transition: background 140ms ease, color 140ms ease;
      }
      .agy-st-seg-btn:hover { color: var(--st-text); }
      .agy-st-seg-btn.is-active {
        background: var(--st-surface-2);
        color: #ffffff;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.35);
      }
      .agy-st-select {
        height: 30px;
        padding: 0 10px;
        border-radius: 7px;
        background: var(--st-surface);
        border: 1px solid var(--st-border);
        color: var(--st-text);
        font-size: 12.5px;
        cursor: pointer;
        max-width: 240px;
      }
      .agy-st-select option {
        background: #17181c;
        color: #f2f3f5;
      }
      .agy-st-btn {
        height: 30px;
        padding: 0 12px;
        border-radius: 7px;
        border: 1px solid var(--st-border-strong);
        background: var(--st-surface);
        color: var(--st-text);
        font-size: 12px;
        font-weight: 500;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        white-space: nowrap;
        transition: background 140ms ease, border-color 140ms ease, color 140ms ease;
      }
      .agy-st-btn:hover { background: var(--st-surface-2); }
      .agy-st-btn:disabled { opacity: 0.45; cursor: not-allowed; }
      .agy-st-btn-primary {
        background: var(--st-accent);
        border-color: var(--st-accent);
        color: #111214;
        font-weight: 600;
      }
      .agy-st-btn-primary:hover { background: #e4e4e7; border-color: #e4e4e7; }
      .agy-st-btn-danger {
        background: rgba(239, 68, 68, 0.12);
        border-color: rgba(239, 68, 68, 0.35);
        color: #fca5a5;
      }
      .agy-st-btn-danger:hover {
        background: rgba(239, 68, 68, 0.22);
        border-color: rgba(239, 68, 68, 0.55);
      }
      .agy-st-btn-ready {
        background: rgba(34, 197, 94, 0.15);
        border-color: rgba(34, 197, 94, 0.42);
        color: #86efac;
      }
      .agy-st-btn-ready:hover { background: rgba(34, 197, 94, 0.24); }
      .agy-st-icon-btn {
        width: 28px;
        height: 28px;
        padding: 0;
        border-radius: 7px;
        border: 1px solid transparent;
        background: transparent;
        color: var(--st-text-sub);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: background 140ms ease, color 140ms ease;
      }
      .agy-st-icon-btn:hover {
        background: var(--st-hover);
        color: var(--st-text);
      }
      .agy-st-note {
        padding: 10px 12px;
        border-radius: 8px;
        background: var(--st-surface);
        border: 1px solid var(--st-border);
        font-size: 12px;
        color: var(--st-text-sub);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-top: 10px;
      }
      .agy-st-media-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
      }
      .agy-st-card {
        border-radius: 10px;
        border: 1px solid var(--st-border);
        background: var(--st-surface);
        overflow: hidden;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        transition: border-color 140ms ease, background 140ms ease;
      }
      .agy-st-card:hover { border-color: var(--st-border-strong); }
      .agy-st-card.is-selected {
        border-color: var(--st-accent);
        background: var(--st-surface-2);
      }
      .agy-st-input-card {
        border-radius: 10px;
        border: 1px solid var(--st-border);
        background: var(--st-surface);
        padding: 14px;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        gap: 10px;
        transition: border-color 140ms ease, background 140ms ease;
      }
      .agy-st-input-card:hover { border-color: var(--st-border-strong); }
      .agy-st-input-card.is-selected {
        border-color: var(--st-accent);
        background: var(--st-surface-2);
      }
      .agy-st-bubble-card {
        position: relative;
        border-radius: 10px;
        border: 1px solid var(--st-border);
        background: var(--st-surface);
        padding: 20px 14px 12px;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        min-height: 104px;
        transition: border-color 140ms ease, background 140ms ease;
      }
      .agy-st-bubble-card:hover { border-color: var(--st-border-strong); }
      .agy-st-bubble-card.is-selected {
        border-color: var(--st-accent);
        background: var(--st-surface-2);
      }
      .agy-st-accordion {
        border: 1px solid var(--st-border);
        border-radius: 10px;
        background: var(--st-surface);
        margin-bottom: 10px;
        overflow: hidden;
      }
      .agy-st-accordion > summary {
        list-style: none;
        padding: 12px 14px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        cursor: pointer;
        user-select: none;
      }
      .agy-st-accordion > summary::-webkit-details-marker { display: none; }
      .agy-st-accordion > summary:hover { background: var(--st-hover); }
      .agy-st-acc-chev {
        color: var(--st-muted);
        transition: transform 150ms ease;
        flex-shrink: 0;
      }
      .agy-st-accordion[open] > summary .agy-st-acc-chev {
        transform: rotate(90deg);
        color: var(--st-text);
      }
      .agy-st-acc-body {
        padding: 0 14px 6px;
        border-top: 1px solid var(--st-border);
      }
      .agy-st-chips {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        padding-top: 8px;
      }
      .agy-st-chip {
        height: 26px;
        padding: 0 10px;
        border-radius: 999px;
        border: 1px solid var(--st-border);
        background: transparent;
        color: var(--st-text-sub);
        font-size: 12px;
        cursor: pointer;
        transition: border-color 120ms ease, background 120ms ease, color 120ms ease;
      }
      .agy-st-chip:hover { border-color: var(--st-border-strong); color: var(--st-text); }
      .agy-st-chip.is-active {
        border-color: var(--st-accent);
        background: rgba(255, 255, 255, 0.12);
        color: #ffffff;
        font-weight: 500;
      }
      .agy-st-textarea {
        width: 100%;
        box-sizing: border-box;
        background: var(--st-surface);
        color: var(--st-text);
        border: 1px solid var(--st-border);
        border-radius: 8px;
        padding: 9px 11px;
        font-size: 12.5px;
        line-height: 1.45;
        resize: vertical;
        outline: none;
      }
      .agy-st-textarea:focus { border-color: var(--st-border-strong); }
      .agy-st-badge {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 11.5px;
        padding: 3px 9px;
        border-radius: 999px;
        background: var(--st-surface-2);
        border: 1px solid var(--st-border);
        color: var(--st-text-sub);
      }
      @media (max-width: 720px) {
        #agy-custom-theme-modal-dialog { flex-direction: column; height: 90vh; }
        .agy-st-sidebar { width: 100%; border-right: none; border-bottom: 1px solid var(--st-border); }
        .agy-st-nav { flex-direction: row; overflow-x: auto; padding: 8px; }
        .agy-st-sidebar-foot { flex-direction: row; align-items: center; flex-wrap: wrap; }
        .agy-st-media-grid { grid-template-columns: 1fr; }
      }
      @media (prefers-reduced-motion: reduce) {
        #agy-custom-theme-modal-backdrop * { transition: none !important; }
      }
    `;
    let styleEl = document.getElementById(STUDIO_STYLE_ID);
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = STUDIO_STYLE_ID;
      (document.head || document.documentElement).appendChild(styleEl);
    }
    if (styleEl.textContent !== css) styleEl.textContent = css;
  }

  function openCustomThemeModal() {
    ensureStudioStyles();
    const TABS = [
      { id: 'wallpaper', key: 'tabWallpaper' },
      { id: 'chat', key: 'tabChat' },
      { id: 'effects', key: 'tabEffects' },
      { id: 'prism', key: 'tabPrism' },
      { id: 'system', key: 'tabSystem' }
    ];
    const getActiveTab = () => (TABS.some((item) => item.id === window.__AGY_STUDIO_TAB__) ? window.__AGY_STUDIO_TAB__ : 'wallpaper');
    let backdrop = document.getElementById('agy-custom-theme-modal-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'agy-custom-theme-modal-backdrop';
      const curTab = getActiveTab();
      const curTabMeta = TABS.find((item) => item.id === curTab) || TABS[0];

      backdrop.innerHTML = `
        <div id="agy-custom-theme-modal-dialog" role="dialog" aria-modal="true" aria-labelledby="agy-studio-pane-title">
          <aside class="agy-st-sidebar">
            <div id="agy-studio-brand-title" class="agy-st-brand">${t('studioTitle')}</div>
            <nav class="agy-st-nav" aria-label="Settings sections">
              ${TABS.map((item) => `
                <button type="button" class="agy-studio-tab-btn${item.id === curTab ? ' is-active' : ''}" data-tab="${item.id}">
                  ${NAV_ICONS[item.id] || ''}
                  <span class="agy-st-nav-label">${t(item.key)}</span>
                </button>
              `).join('')}
            </nav>
            <div class="agy-st-sidebar-foot">
              <select id="agy-lang-select" class="agy-st-select" aria-label="Language" style="width: 100%; max-width: none;">
                <option value="en">English</option>
                <option value="vi">Tiếng Việt</option>
                <option value="zh-CN">中文</option>
                <option value="ja">日本語</option>
              </select>
              <button id="agy-update-btn" type="button" class="agy-st-btn" style="width: 100%;">${t('checkUpdates')}</button>
              <div id="agy-update-status" style="font-size: 11px; color: var(--st-muted); text-align: center; min-height: 14px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;"></div>
            </div>
          </aside>
          <div class="agy-st-main">
            <div id="agy-custom-theme-modal-header" class="agy-st-topbar">
              <h2 id="agy-studio-pane-title" class="agy-st-pane-title">${t(curTabMeta.key)}</h2>
              <button id="agy-theme-modal-close-btn" type="button" class="agy-st-icon-btn" aria-label="Close">${CLOSE_ICON_SVG}</button>
            </div>
            <div id="agy-theme-modal-body" class="agy-st-body"></div>
          </div>
        </div>
      `;

      document.body.appendChild(backdrop);

      const updBtn = backdrop.querySelector('#agy-update-btn');
      const updStatus = backdrop.querySelector('#agy-update-status');
      const langSel = backdrop.querySelector('#agy-lang-select');
      const getMediaBase = () => (window.__AGY_MEDIA_BASE_URL__ ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '') : '');
      const syncSidebarChrome = () => {
        const brandEl = backdrop.querySelector('#agy-studio-brand-title');
        if (brandEl) brandEl.textContent = t('studioTitle');
        TABS.forEach((item) => {
          const btn = backdrop.querySelector(`.agy-studio-tab-btn[data-tab="${item.id}"]`);
          const lbl = btn && btn.querySelector('.agy-st-nav-label');
          if (lbl) lbl.textContent = t(item.key);
        });
        const activeMeta = TABS.find((item) => item.id === getActiveTab()) || TABS[0];
        const titleEl = backdrop.querySelector('#agy-studio-pane-title');
        if (titleEl) titleEl.textContent = t(activeMeta.key);
      };
      backdrop.__agySyncSidebarChrome = syncSidebarChrome;

      if (langSel) {
        langSel.value = getUiLang();
        langSel.addEventListener('change', (e) => {
          const nextLang = e.target.value;
          applyTheme({ uiLang: nextLang });
          const base = getMediaBase();
          if (base && window.__AGY_PRISM_AVAILABLE__ && window.__AGY_PRISM_ENABLED__) {
            fetch(`${base}/prism_config`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ language: nextLang === 'vi' ? 'en' : nextLang })
            }).catch(() => {});
          }
          syncSidebarChrome();
          if (window.__AGY_UPD_CACHE__?.data) {
            paintUpdateState(window.__AGY_UPD_CACHE__.data);
          } else if (updBtn) {
            updBtn.textContent = t('checkUpdates');
            if (updStatus) updStatus.textContent = '';
          }
          const bodyEl = backdrop.querySelector('#agy-theme-modal-body');
          if (bodyEl) renderThemePanels(bodyEl);
        });
      }
      const paintUpdateState = (data, fromError = false) => {
        if (!updBtn || !updStatus) return;
        updBtn.disabled = false;
        if (fromError || !data || !data.ok) {
          updBtn.dataset.mode = 'check';
          updBtn.textContent = t('checkUpdates');
          updBtn.className = 'agy-st-btn';
          if (data && data.error) updStatus.textContent = String(data.error);
          return;
        }
        if (data.updateAvailable) {
          if (data.canAutoUpdate === false) {
            updBtn.dataset.mode = 'release';
            const cleanRepo = String(data.repoUrl || 'https://github.com/haikamap/antigravity-prism-hybrid-theme').replace(/\/+$/, '');
            updBtn.dataset.url = `${cleanRepo}/releases/latest`;
            updBtn.dataset.to = data.remoteVersion || data.remoteCommit || '';
            updBtn.textContent = t('downloadRelease', { to: updBtn.dataset.to });
            updBtn.className = 'agy-st-btn agy-st-btn-ready';
            updStatus.textContent = `${data.localVersion || ''} · ${t('updateAvailable')}`;
          } else {
            updBtn.dataset.mode = 'apply';
            updBtn.textContent = t('updateNow', { from: data.localVersion || data.localCommit, to: data.remoteVersion || data.remoteCommit });
            updBtn.className = 'agy-st-btn agy-st-btn-ready';
            updStatus.textContent = t('updateAvailable');
          }
        } else if (data.canAutoUpdate === undefined) {
          updBtn.dataset.mode = 'check';
          updBtn.textContent = t('checkUpdates');
          updBtn.className = 'agy-st-btn';
          updStatus.textContent = t('daemonOutdated', { commit: data.localVersion || data.localCommit });
          updStatus.style.color = '#fcd34d';
          updStatus.title = updStatus.textContent;
        } else {
          updBtn.dataset.mode = 'check';
          updBtn.textContent = t('checkUpdates');
          updBtn.className = 'agy-st-btn';
          updStatus.textContent = t('upToDate', { commit: data.localVersion || data.localCommit });
          updStatus.style.color = 'var(--st-muted)';
          updStatus.title = updStatus.textContent;
        }
      };
      const checkForUpdates = async (silent = false) => {
        const base = getMediaBase();
        if (!base) {
          if (!silent && updStatus) updStatus.textContent = t('noMediaServer');
          return;
        }
        const now = Date.now();
        if (silent && window.__AGY_UPD_CACHE__ && (now - window.__AGY_UPD_CACHE__.ts) < 300000) {
          paintUpdateState(window.__AGY_UPD_CACHE__.data);
          return;
        }
        if (!silent && updStatus && updBtn) {
          updBtn.disabled = true;
          updStatus.textContent = t('checking');
        }
        try {
          const resp = await fetch(`${base}/update_check`);
          const data = await resp.json();
          if (data && data.ok) {
            window.__AGY_UPD_CACHE__ = { ts: Date.now(), data };
            paintUpdateState(data);
          } else if (!silent) {
            paintUpdateState(data, true);
          }
        } catch (err) {
          if (!silent) paintUpdateState({ error: t('checkErr') }, true);
        } finally {
          if (updBtn) updBtn.disabled = false;
        }
      };
      const applyUpdate = async () => {
        const base = getMediaBase();
        if (!base || !updBtn || !updStatus) return;
        updBtn.disabled = true;
        updBtn.textContent = t('updating');
        updStatus.textContent = t('downloading');
        try {
          const resp = await fetch(`${base}/update_apply`, { method: 'POST' });
          const data = await resp.json();
          if (data && data.ok) {
            window.__AGY_UPD_CACHE__ = null;
            updBtn.dataset.mode = 'check';
            updBtn.textContent = t('checkUpdates');
            updBtn.className = 'agy-st-btn';
            updStatus.textContent = data.needsRebuild
              ? (data.updaterLaunched
                  ? t('updatedLaunching', { commit: data.toVersion || data.toCommit })
                  : t('updatedRebuild', { commit: data.toVersion || data.toCommit }))
              : t('updatedReload', { commit: data.toVersion || data.toCommit });
            updStatus.title = updStatus.textContent;
            if (data.needsRebuild && data.updaterLaunched) {
              updStatus.style.color = '#86efac';
            }
            if (!data.needsRebuild && data.updated) {
              setTimeout(() => {
                const bd = document.getElementById('agy-custom-theme-modal-backdrop');
                if (bd) bd.remove();
              }, 1500);
            }
          } else {
            paintUpdateState(data, true);
          }
        } catch (err) {
          paintUpdateState({ error: t('updateFail') }, true);
        } finally {
          if (updBtn) updBtn.disabled = false;
        }
      };
      if (updBtn) {
        updBtn.addEventListener('click', () => {
          if (updBtn.dataset.mode === 'apply') {
            applyUpdate();
          } else if (updBtn.dataset.mode === 'release' && updBtn.dataset.url) {
            try { window.open(updBtn.dataset.url, '_blank', 'noopener'); } catch (e) {}
            if (updStatus) updStatus.textContent = t('releaseOpened', { to: updBtn.dataset.to || '' });
          } else {
            checkForUpdates(false);
          }
        });
      }
      backdrop.__agyCheckForUpdates = checkForUpdates;

      function releaseMediaAndClear(target) {
        if (!target) return;
        target.querySelectorAll('video').forEach((v) => {
          try { v.pause(); } catch (e) {}
          try { v.removeAttribute('src'); v.load(); } catch (e) {}
        });
        target.innerHTML = '';
      }
      function closeModal() {
        const bodyEl = backdrop.querySelector('#agy-theme-modal-body');
        releaseMediaAndClear(bodyEl);
        backdrop.style.display = 'none';
      }
      backdrop.__agyCloseModal = closeModal;
      backdrop.__agyReleaseMedia = releaseMediaAndClear;

      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeModal();
      });
      backdrop.querySelector('#agy-theme-modal-close-btn').addEventListener('click', closeModal);
      if (window.__AGY_MODAL_AC__) {
        try { window.__AGY_MODAL_AC__.abort(); } catch (e) {}
      }
      window.__AGY_MODAL_AC__ = new AbortController();
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && backdrop.style.display !== 'none') {
          closeModal();
        }
      }, { signal: window.__AGY_MODAL_AC__.signal });
    }

    backdrop.style.display = 'flex';
    const body = backdrop.querySelector('#agy-theme-modal-body');
    renderThemePanels(body);
    if (typeof backdrop.__agyCheckForUpdates === 'function') {
      backdrop.__agyCheckForUpdates(true);
    }
  }

  function renderThemePanels(container) {
    const bd = document.getElementById('agy-custom-theme-modal-backdrop');
    if (bd && typeof bd.__agyReleaseMedia === 'function') {
      bd.__agyReleaseMedia(container);
    }
    const st = getState();
    const mainTheme = THEMES[st.themeName] || THEMES[DEFAULT_THEME_KEY];
    const effUserAv = st.userAvatar === 'none' ? '' : (st.userAvatar || mainTheme.userAvatar || '');
    const effAgentAv = st.agentAvatar === 'none' ? '' : (st.agentAvatar || mainTheme.agentAvatar || '');

    const TABS = [
      { id: 'wallpaper', label: t('tabWallpaper') },
      { id: 'chat', label: t('tabChat') },
      { id: 'effects', label: t('tabEffects') },
      { id: 'prism', label: t('tabPrism') },
      { id: 'system', label: t('tabSystem') }
    ];
    let activeTab = TABS.some((item) => item.id === window.__AGY_STUDIO_TAB__) ? window.__AGY_STUDIO_TAB__ : 'wallpaper';
    window.__AGY_STUDIO_TAB__ = activeTab;

    container.innerHTML = `
      <div id="agy-theme-scroll-container" class="agy-st-scroll">
        <div class="agy-studio-pane" data-pane="wallpaper" style="display: ${activeTab === 'wallpaper' ? 'block' : 'none'};">
          <div class="agy-st-section">
            <div class="agy-st-sec-head">
              <div>
                <div class="agy-st-sec-title">${t('wpCardTitle')}</div>
                <div class="agy-st-sec-sub">${t('wpCardDesc')}</div>
              </div>
              <button id="agy-default-wp-btn" type="button" class="agy-st-icon-btn" title="${t('btnDefault')}" aria-label="${t('btnDefault')}">${RESET_ICON_SVG}</button>
            </div>
            <div class="agy-st-list">
              <div class="agy-st-row">
                <div class="agy-st-row-info"><div class="agy-st-row-label">${t('wpEnable')}</div></div>
                <div class="agy-st-row-ctrl">${renderSwitchHtml('agy-wp-toggle', st.wpEnabled)}</div>
              </div>
              <div class="agy-st-row">
                <div class="agy-st-row-info"><div class="agy-st-row-label">${t('wpModeImage')} / ${t('wpModeVideo')}</div></div>
                <div class="agy-st-row-ctrl">
                  <div class="agy-st-seg">
                    <button id="agy-mode-image" type="button" class="agy-st-seg-btn${st.wpMode === 'image' ? ' is-active' : ''}">${t('wpModeImage')}</button>
                    <button id="agy-mode-video" type="button" class="agy-st-seg-btn${st.wpMode === 'video' ? ' is-active' : ''}">${t('wpModeVideo')}</button>
                  </div>
                </div>
              </div>
              <div class="agy-st-row">
                <div class="agy-st-row-info">
                  <div class="agy-st-row-label">${t('wpUpload')}</div>
                  <div id="agy-upload-status" class="agy-st-row-sub" style="color: #93c5fd;"></div>
                </div>
                <div class="agy-st-row-ctrl">
                  <label class="agy-st-btn" style="cursor: pointer;">
                    ${t('wpUpload')}
                    <input id="agy-wp-upload" type="file" accept="image/*,video/mp4,video/webm,video/quicktime,video/*" style="display: none;" />
                  </label>
                </div>
              </div>
              <div class="agy-st-row">
                <div class="agy-st-row-info"><div class="agy-st-row-label">${t('wpFitLabel')}</div></div>
                <div class="agy-st-row-ctrl">
                  <select id="agy-wp-fit" class="agy-st-select">
                    <option value="cover" ${st.wpFit === 'cover' ? 'selected' : ''}>${t('wpFitCover')}</option>
                    <option value="contain" ${st.wpFit === 'contain' ? 'selected' : ''}>${t('wpFitContain')}</option>
                  </select>
                </div>
              </div>
              <div class="agy-st-row">
                <div class="agy-st-row-info"><div class="agy-st-row-label">${t('wpDim')}</div></div>
                <div class="agy-st-row-ctrl">
                  <input id="agy-dim-slider" class="agy-st-range" type="range" min="0" max="92" value="${st.dimming}" />
                  <span id="agy-dim-val" class="agy-st-val">${st.dimming}%</span>
                </div>
              </div>
              <div class="agy-st-row">
                <div class="agy-st-row-info"><div class="agy-st-row-label">${t('wpBlur')}</div></div>
                <div class="agy-st-row-ctrl">
                  <input id="agy-blur-slider" class="agy-st-range" type="range" min="0" max="16" value="${st.glassBlur}" />
                  <span id="agy-blur-val" class="agy-st-val">${st.glassBlur}px</span>
                </div>
              </div>
              <div class="agy-st-row">
                <div class="agy-st-row-info"><div class="agy-st-row-label">${t('wpSidebarOp')}</div></div>
                <div class="agy-st-row-ctrl">
                  <input id="agy-sidebar-opacity-slider" class="agy-st-range" type="range" min="0" max="100" value="${st.sidebarOpacity}" />
                  <span id="agy-sidebar-opacity-val" class="agy-st-val">${st.sidebarOpacity}%</span>
                </div>
              </div>
              <div class="agy-st-row">
                <div class="agy-st-row-info"><div class="agy-st-row-label">${t('wpComposerOp')}</div></div>
                <div class="agy-st-row-ctrl">
                  <input id="agy-composer-opacity-slider" class="agy-st-range" type="range" min="0" max="100" value="${st.composerOpacity}" />
                  <span id="agy-composer-opacity-val" class="agy-st-val">${st.composerOpacity}%</span>
                </div>
              </div>
            </div>
          </div>

          <div id="agy-steam-wp-section" class="agy-st-section">
            <div class="agy-st-sec-head">
              <div>
                <div class="agy-st-sec-title">${t('steamTitle')}</div>
                <div id="agy-steam-wp-subtitle" class="agy-st-sec-sub">${t('steamScanning')}</div>
              </div>
              <button id="agy-steam-rescan-btn" type="button" class="agy-st-btn">${t('steamRescan')}</button>
            </div>
            <div id="agy-steam-wp-grid" class="agy-st-media-grid"></div>
          </div>

          <div id="agy-presets-section" class="agy-st-section"></div>
        </div>

        <div class="agy-studio-pane" data-pane="chat" style="display: ${activeTab === 'chat' ? 'block' : 'none'};">
          <div class="agy-st-section">
            <div class="agy-st-sec-head">
              <div>
                <div class="agy-st-sec-title">${t('petsTitle')}</div>
                <div class="agy-st-sec-sub">${t('petsDesc')}</div>
              </div>
              <button id="agy-default-pets-btn" type="button" class="agy-st-icon-btn" title="${t('btnDefault')}" aria-label="${t('btnDefault')}">${RESET_ICON_SVG}</button>
            </div>
            <div class="agy-st-list">
              <div class="agy-st-row">
                <div class="agy-st-row-info"><div class="agy-st-row-label">${t('petsModeLabel')}</div></div>
                <div class="agy-st-row-ctrl">
                  <select id="agy-pets-mode" class="agy-st-select">
                    <option value="quad-minis" ${st.petsMode === 'quad-minis' ? 'selected' : ''}>${t('petsQuadMinis')}</option>
                    <option value="quad" ${st.petsMode === 'quad' ? 'selected' : ''}>${t('petsQuad')}</option>
                    <option value="minis" ${st.petsMode === 'minis' ? 'selected' : ''}>${t('petsMinis')}</option>
                    <option value="crab" ${st.petsMode === 'crab' ? 'selected' : ''}>${t('petsCrab')}</option>
                    <option value="off" ${st.petsMode === 'off' ? 'selected' : ''}>${t('petsOff')}</option>
                  </select>
                </div>
              </div>
            </div>
            <div id="agy-pets-prism-note" class="agy-st-note" style="display: none;">
              <span>${t('petsPrismNote')}</span>
              <button type="button" id="agy-jump-prism-tab" class="agy-st-btn">${t('petsJumpPrism')}</button>
            </div>
          </div>

          <div class="agy-st-section">
            <div class="agy-st-sec-head">
              <div>
                <div class="agy-st-sec-title">${t('ledTitle')}</div>
                <div class="agy-st-sec-sub">${t('ledDesc')}</div>
              </div>
              <button id="agy-default-led-btn" type="button" class="agy-st-icon-btn" title="${t('btnDefault')}" aria-label="${t('btnDefault')}">${RESET_ICON_SVG}</button>
            </div>
            <div class="agy-st-list">
              <div class="agy-st-row">
                <div class="agy-st-row-info"><div class="agy-st-row-label">${t('ledModeLabel')}</div></div>
                <div class="agy-st-row-ctrl">
                  <select id="agy-composer-led-mode" class="agy-st-select">
                    <option value="perimeter" ${st.composerLedMode === 'perimeter' ? 'selected' : ''}>${t('ledPerimeter')}</option>
                    <option value="off" ${st.composerLedMode === 'off' ? 'selected' : ''}>${t('ledOff')}</option>
                  </select>
                </div>
              </div>
              <div id="agy-composer-led-color-wrap" class="agy-st-row" style="opacity: ${st.composerLedMode === 'perimeter' ? '1' : '0.45'};">
                <div class="agy-st-row-info"><div class="agy-st-row-label">${t('ledColorLabel')}</div></div>
                <div class="agy-st-row-ctrl">
                  <select id="agy-composer-led-color" class="agy-st-select" ${st.composerLedMode === 'perimeter' ? '' : 'disabled'}>
                    <option value="prism" ${st.composerLedColor === 'prism' ? 'selected' : ''}>${t('ledPrism')}</option>
                    <option value="theme" ${st.composerLedColor === 'theme' ? 'selected' : ''}>${t('ledTheme')}</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div class="agy-st-section">
            <div class="agy-st-sec-head">
              <div>
                <div class="agy-st-sec-title">${t('composerTitle')}</div>
                <div class="agy-st-sec-sub">${t('composerDesc')}</div>
              </div>
              <button id="agy-default-composer-btn" type="button" class="agy-st-icon-btn" title="${t('btnDefault')}" aria-label="${t('btnDefault')}">${RESET_ICON_SVG}</button>
            </div>
            <div class="agy-st-media-grid">
              ${Object.entries(INPUT_STYLES).map(([key, item]) => {
                const isSelected = key === st.inputStyle;
                const activeBubbleTh = THEMES[st.bubbleName] || mainTheme;
                const previewStickerStyle = activeBubbleTh.isOrnament
                  ? 'top: -12px; right: 10px; width: 72px; height: 22px; background-position: center;'
                  : 'top: -22px; right: 10px; width: 32px; height: 28px; background-position: bottom center;';
                const previewInnerBg = key === 'glass'
                  ? (activeBubbleTh.inputGlassBg || 'rgba(20, 15, 13, 0.45)')
                  : (activeBubbleTh.inputCardBg || 'rgba(26, 18, 15, 0.92)');
                return `
                  <div class="agy-input-card agy-st-input-card${isSelected ? ' is-selected' : ''}" data-style="${key}">
                    <div class="agy-input-preview-outer" style="position: relative; margin-top: 6px; padding: 1.5px; border-radius: 9px; background: ${key === 'double_gold' ? 'linear-gradient(135deg, #f59e0b, #fbbf24)' : activeBubbleTh.frameBg};">
                      <div class="agy-input-preview-sticker" style="position: absolute; ${previewStickerStyle} background-image: url('${activeBubbleTh.sticker || ''}'); background-size: contain; background-repeat: no-repeat; display: ${key !== 'minimal' && activeBubbleTh.sticker ? 'block' : 'none'}; pointer-events: none;"></div>
                      <div class="agy-input-preview-inner" style="background: ${previewInnerBg}; border-radius: 8px; padding: 7px 11px; font-size: 12px; color: var(--st-text-sub); display: flex; justify-content: space-between; align-items: center;">
                        <span>${t('composerPlaceholder')}</span>
                        <span class="agy-input-preview-turbo" style="color: ${activeBubbleTh.primary}; font-size: 11px;">${t('composerSend')}</span>
                      </div>
                    </div>
                    <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px;">
                      <div>
                        <div style="font-size: 13px; font-weight: 500; color: var(--st-text);">${item.label}</div>
                        <div style="font-size: 11.5px; color: var(--st-text-sub);">${item.desc}</div>
                      </div>
                      <div class="agy-card-check-slot">${isSelected ? CHECK_SVG : ''}</div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <div class="agy-st-section">
            <div class="agy-st-sec-head">
              <div>
                <div class="agy-st-sec-title">${t('bubbleTitle')}</div>
                <div class="agy-st-sec-sub">${t('bubbleDesc')}</div>
              </div>
              <button id="agy-default-bubble-btn" type="button" class="agy-st-icon-btn" title="${t('btnDefault')}" aria-label="${t('btnDefault')}">${RESET_ICON_SVG}</button>
            </div>
            <div class="agy-st-media-grid">
              ${THEME_KEYS.map(name => {
                const th = THEMES[name];
                const isSelected = name === st.bubbleName;
                const stickerTop = th.isOrnament ? Math.round((th.stickerTop || 0) * 0.85) : Math.round((th.stickerTop || 0) * 0.74);
                const stickerW = Math.round((th.stickerW || 0) * 0.78);
                const stickerH = th.isOrnament ? Math.round((th.stickerH || 0) * 0.8) : Math.round((th.stickerH || 0) * 0.78);
                return `
                  <div class="agy-bubble-card agy-st-bubble-card${isSelected ? ' is-selected' : ''}" data-name="${name}">
                    <div style="display: flex; justify-content: center; align-items: center; width: 100%; margin-top: 4px; margin-bottom: 10px;">
                      <div style="position: relative; width: 184px; height: 42px; padding: 1.2px; border-radius: ${th.isScroll ? '6px' : '11px'}; background: ${th.frameBg}; box-shadow: 0 4px 12px rgba(0,0,0,0.4);">
                        <div style="position: relative; width: 100%; height: 100%; background: ${th.bg}; border: ${th.innerBorder || '1px solid ' + th.borderColor}; border-radius: ${th.isScroll ? '4px' : '10px'}; display: flex; align-items: center; padding: 0 14px;">
                          ${th.sticker ? `<div style="position: absolute; top: ${stickerTop}px; right: 8px; width: ${stickerW}px; height: ${stickerH}px; background-image: url('${th.sticker}'); background-size: contain; background-position: ${th.isOrnament ? 'center' : 'bottom center'}; background-repeat: no-repeat; pointer-events: none;"></div>` : ''}
                          <span style="font-size: 13px; font-weight: 500; color: ${th.textColor};">Hello</span>
                        </div>
                      </div>
                    </div>
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                      <span style="font-size: 13px; font-weight: 500; color: var(--st-text);">${name}</span>
                      <div class="agy-card-check-slot">${isSelected ? CHECK_SVG : ''}</div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <div class="agy-st-section">
            <div class="agy-st-sec-head">
              <div>
                <div class="agy-st-sec-title">${t('avatarTitle')}</div>
                <div class="agy-st-sec-sub">${t('avatarDesc')}</div>
              </div>
              <button id="agy-default-avatar-btn" type="button" class="agy-st-icon-btn" title="${t('btnDefault')}" aria-label="${t('btnDefault')}">${RESET_ICON_SVG}</button>
            </div>
            <div class="agy-st-list">
              <div class="agy-st-row">
                <div class="agy-st-row-info" style="display: flex; align-items: center; gap: 10px;">
                  <div id="agy-user-av-preview" style="width: 30px; height: 30px; border-radius: ${st.avatarRadius}%; border: 1px solid var(--st-border-strong); background: var(--st-surface) ${effUserAv ? `url('${effUserAv}') center/cover no-repeat` : ''}; display: flex; align-items: center; justify-content: center; font-size: 11px; color: var(--st-text-sub); flex-shrink: 0;">${effUserAv ? '' : 'U'}</div>
                  <div class="agy-st-row-label">${t('avatarUser')}</div>
                </div>
                <div class="agy-st-row-ctrl">
                  <label class="agy-st-btn" style="cursor: pointer;">
                    ${t('avatarUser')}
                    <input id="agy-user-av-upload" type="file" accept="image/*" style="display: none;" />
                  </label>
                  <button id="agy-user-av-clear" type="button" class="agy-st-btn">${t('avatarOff')}</button>
                </div>
              </div>
              <div class="agy-st-row">
                <div class="agy-st-row-info" style="display: flex; align-items: center; gap: 10px;">
                  <div id="agy-agent-av-preview" style="width: 30px; height: 30px; border-radius: ${st.avatarRadius}%; border: 1px solid var(--st-border-strong); background: var(--st-surface) ${effAgentAv ? `url('${effAgentAv}') center/cover no-repeat` : ''}; display: flex; align-items: center; justify-content: center; font-size: 11px; color: var(--st-text-sub); flex-shrink: 0;">${effAgentAv ? '' : 'AI'}</div>
                  <div class="agy-st-row-label">${t('avatarAgent')}</div>
                </div>
                <div class="agy-st-row-ctrl">
                  <label class="agy-st-btn" style="cursor: pointer;">
                    ${t('avatarAgent')}
                    <input id="agy-agent-av-upload" type="file" accept="image/*" style="display: none;" />
                  </label>
                  <button id="agy-agent-av-clear" type="button" class="agy-st-btn">${t('avatarOff')}</button>
                </div>
              </div>
              <div class="agy-st-row">
                <div class="agy-st-row-info"><div class="agy-st-row-label">${t('avatarSize')}</div></div>
                <div class="agy-st-row-ctrl">
                  <input id="agy-av-size" class="agy-st-range" type="range" min="22" max="52" value="${st.avatarSize}" />
                  <span id="agy-av-size-val" class="agy-st-val">${st.avatarSize}px</span>
                </div>
              </div>
              <div class="agy-st-row">
                <div class="agy-st-row-info"><div class="agy-st-row-label">${t('avatarRadius')}</div></div>
                <div class="agy-st-row-ctrl">
                  <input id="agy-av-rad" class="agy-st-range" type="range" min="0" max="50" value="${st.avatarRadius}" />
                  <span id="agy-av-rad-val" class="agy-st-val">${st.avatarRadius}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="agy-studio-pane" data-pane="effects" style="display: ${activeTab === 'effects' ? 'block' : 'none'};">
          <div class="agy-st-section">
            <div class="agy-st-sec-head">
              <div>
                <div class="agy-st-sec-title">${t('fxTitle')}</div>
                <div class="agy-st-sec-sub">${t('fxDesc')}</div>
              </div>
              <div style="display: flex; align-items: center; gap: 6px;">
                <button id="agy-replay-boot-btn" type="button" class="agy-st-btn">${t('fxReplayIntro')}</button>
                <button id="agy-replay-reveal-btn" type="button" class="agy-st-btn">${t('fxReplayReveal')}</button>
                <button id="agy-default-fx-btn" type="button" class="agy-st-icon-btn" title="${t('btnDefault')}" aria-label="${t('btnDefault')}">${RESET_ICON_SVG}</button>
              </div>
            </div>
            <div class="agy-st-list">
              <div class="agy-st-row">
                <div class="agy-st-row-info"><div class="agy-st-row-label">${t('fxBootIntro')}</div></div>
                <div class="agy-st-row-ctrl">${renderSwitchHtml('agy-boot-toggle', st.bootIntro)}</div>
              </div>
              <div id="agy-boot-voice-label" class="agy-st-row" style="opacity: ${st.bootIntro ? '1' : '0.45'};">
                <div class="agy-st-row-info"><div class="agy-st-row-label">${t('fxBootVoice')}</div></div>
                <div class="agy-st-row-ctrl">${renderSwitchHtml('agy-boot-voice-toggle', st.bootVoice, st.bootIntro ? '' : 'disabled')}</div>
              </div>
              <div class="agy-st-row">
                <div class="agy-st-row-info"><div class="agy-st-row-label">${t('fxSketch')}</div></div>
                <div class="agy-st-row-ctrl">${renderSwitchHtml('agy-sketch-toggle', st.sketchReveal)}</div>
              </div>
              <div class="agy-st-row">
                <div class="agy-st-row-info"><div class="agy-st-row-label">${t('fxGreeting')}</div></div>
                <div class="agy-st-row-ctrl">${renderSwitchHtml('agy-greeting-toggle', st.tawaGreeting)}</div>
              </div>
              <div class="agy-st-row">
                <div class="agy-st-row-info"><div class="agy-st-row-label">${t('fxTaskVoice')}</div></div>
                <div class="agy-st-row-ctrl">${renderSwitchHtml('agy-task-voice-toggle', st.taskVoiceEnabled)}</div>
              </div>
            </div>
          </div>

          <div class="agy-st-section">
            <div class="agy-st-sec-head">
              <div>
                <div class="agy-st-sec-title">${t('tvTitle')}</div>
                <div class="agy-st-sec-sub">${t('tvNote')}</div>
              </div>
              <div style="display: flex; align-items: center; gap: 6px;">
                <button id="agy-task-voice-test" type="button" title="${t('tvTestTitle')}" class="agy-st-btn">${t('tvTestBtn')}</button>
                <label class="agy-st-btn" style="cursor: pointer;">
                  ${t('tvAddBtn')}
                  <input id="agy-task-voice-upload" type="file" multiple accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac,.flac" style="display: none;" />
                </label>
              </div>
            </div>
            <div class="agy-st-list" style="margin-bottom: 10px;">
              <div class="agy-st-row">
                <div class="agy-st-row-info"><div class="agy-st-row-label">${t('tvVol')}</div></div>
                <div class="agy-st-row-ctrl">
                  <input id="agy-task-voice-vol" class="agy-st-range" type="range" min="0" max="100" value="${st.taskVoiceVol}" />
                  <span id="agy-task-voice-vol-val" class="agy-st-val">${st.taskVoiceVol}%</span>
                </div>
              </div>
            </div>
            <div id="agy-task-voice-list" style="display: flex; flex-direction: column; gap: 6px; max-height: 150px; overflow-y: auto;"></div>
          </div>

          <div class="agy-st-section">
            <div class="agy-st-sec-head">
              <div>
                <div class="agy-st-sec-title">${t('grTitle')}</div>
                <div class="agy-st-sec-sub">${t('vgDesc')}</div>
              </div>
              <span id="agy-greeting-msg" style="font-size: 11.5px; color: #93c5fd;"></span>
            </div>
            <textarea id="agy-greeting-lines" class="agy-st-textarea" rows="4" placeholder="${t('grPlaceholder')}">${escapeHtml((st.customGreetings || []).join('\n'))}</textarea>
            <div style="display: flex; justify-content: flex-end; gap: 8px; margin-top: 8px;">
              <button id="agy-greeting-reset" type="button" class="agy-st-btn">${t('grClear')}</button>
              <button id="agy-greeting-save" type="button" class="agy-st-btn agy-st-btn-primary">${t('grSave')}</button>
            </div>
          </div>
        </div>

        <div class="agy-studio-pane" data-pane="system" style="display: ${activeTab === 'system' ? 'block' : 'none'};">
          <div class="agy-st-section">
            <div class="agy-st-sec-head">
              <div>
                <div class="agy-st-sec-title">${t('sysInstallTitle')}</div>
                <div class="agy-st-sec-sub">${t('sysInstallDesc')}</div>
              </div>
            </div>
            <div id="agy-install-path" style="padding: 8px 10px; border-radius: 8px; background: var(--st-surface); border: 1px solid var(--st-border); font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 11.5px; color: var(--st-text-sub); user-select: all; word-break: break-all;">${t('sysPathUnavailable')}</div>
            <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 10px;">
              <button id="agy-open-dir-btn" type="button" class="agy-st-btn">${t('sysOpenFolder')}</button>
              <button id="agy-copy-dir-btn" type="button" class="agy-st-btn">${t('sysCopyPath')}</button>
              <button id="agy-run-updater-btn" type="button" class="agy-st-btn agy-st-btn-ready" style="display: none;">${t('sysRunUpdater')}</button>
              <span id="agy-install-dir-msg" style="font-size: 12px; color: var(--st-muted);"></span>
            </div>
          </div>

          <div class="agy-st-section">
            <div class="agy-st-sec-head">
              <div>
                <div class="agy-st-sec-title">${t('sysBackupTitle')}</div>
                <div class="agy-st-sec-sub">${t('sysBackupDesc')}</div>
              </div>
              <button id="agy-export-btn" type="button" class="agy-st-btn">${t('sysExport')}</button>
            </div>
            <textarea id="agy-import-text" class="agy-st-textarea" rows="5" placeholder='{"themeName":"WLOP Cosmic","dimming":45}' style="font-family: ui-monospace, SFMono-Regular, Consolas, monospace;"></textarea>
            <div style="display: flex; justify-content: flex-end; align-items: center; gap: 8px; margin-top: 8px;">
              <span id="agy-import-msg" style="font-size: 12px; color: #fca5a5;"></span>
              <button id="agy-import-apply" type="button" class="agy-st-btn agy-st-btn-primary">${t('sysApply')}</button>
            </div>
          </div>

          <div class="agy-st-section">
            <div class="agy-st-list">
              <div class="agy-st-row">
                <div class="agy-st-row-info">
                  <div class="agy-st-row-label">${t('sysResetTitle')}</div>
                  <div class="agy-st-row-sub">${t('sysResetDesc')}</div>
                </div>
                <div class="agy-st-row-ctrl">
                  <button id="agy-reset-btn" type="button" class="agy-st-btn agy-st-btn-danger">${t('sysResetBtn')}</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="agy-studio-pane" data-pane="prism" style="display: ${activeTab === 'prism' ? 'block' : 'none'};">
          <div class="agy-st-section">
            <div class="agy-st-sec-head">
              <div>
                <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                  <span class="agy-st-sec-title">${t('prismTitle')}</span>
                  <span id="agy-prism-status-badge" class="agy-st-badge">${t('prismChecking')}</span>
                </div>
                <div class="agy-st-sec-sub">${t('prismDesc')}</div>
              </div>
              <div style="display: flex; align-items: center; gap: 6px;">
                <button id="agy-prism-toggle-btn" type="button" class="agy-st-btn">${t('prismDisable')}</button>
                <button id="agy-prism-restart-btn" type="button" class="agy-st-btn">${t('prismRestart')}</button>
                <button id="agy-prism-reset-btn" type="button" class="agy-st-btn agy-st-btn-danger">${t('prismReset')}</button>
              </div>
            </div>
            <div id="agy-prism-msg" style="font-size: 11.5px; color: #93c5fd; min-height: 16px;"></div>
            <div id="agy-prism-conflict-box" style="margin-top: 8px; padding: 10px 12px; border-radius: 6px; border: 1px solid var(--st-border); background: var(--st-surface-2); display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;">
              <div id="agy-prism-conflict-text" style="font-size: 11.5px; line-height: 1.45; color: var(--st-muted); flex: 1; min-width: 220px;">${t('prismConflictNote')}</div>
              <button id="agy-prism-clean-btn" type="button" class="agy-st-btn">${t('prismCleanBtn')}</button>
            </div>
          </div>
          <div id="agy-prism-groups"></div>
        </div>
      </div>
    `;

    const tabBtns = bd ? bd.querySelectorAll('.agy-studio-tab-btn') : [];
    const tabPanes = container.querySelectorAll('.agy-studio-pane');
    const paneTitleEl = bd ? bd.querySelector('#agy-studio-pane-title') : null;
    function switchStudioTab(nextTab) {
      activeTab = nextTab;
      window.__AGY_STUDIO_TAB__ = nextTab;
      tabBtns.forEach((b) => {
        b.classList.toggle('is-active', b.dataset.tab === nextTab);
      });
      const nextMeta = TABS.find((item) => item.id === nextTab);
      if (paneTitleEl && nextMeta) paneTitleEl.textContent = nextMeta.label;
      tabPanes.forEach((p) => {
        p.style.display = p.dataset.pane === nextTab ? 'block' : 'none';
      });
      container.scrollTop = 0;
    }
    tabBtns.forEach((btn) => {
      btn.onclick = () => {
        switchStudioTab(btn.dataset.tab || 'wallpaper');
      };
    });

    function updateInputPreviews(bName) {
      const activeTh = THEMES[bName] || THEMES[DEFAULT_THEME_KEY];
      container.querySelectorAll('.agy-input-card').forEach(card => {
        const key = card.dataset.style;
        const outer = card.querySelector('.agy-input-preview-outer');
        if (outer) {
          outer.style.background = key === 'double_gold'
            ? 'linear-gradient(135deg, #f59e0b, #fbbf24)'
            : activeTh.frameBg;
        }
        const inner = card.querySelector('.agy-input-preview-inner');
        if (inner) {
          inner.style.background = key === 'glass'
            ? (activeTh.inputGlassBg || 'rgba(20, 15, 13, 0.45)')
            : (activeTh.inputCardBg || 'rgba(26, 18, 15, 0.92)');
        }
        const sticker = card.querySelector('.agy-input-preview-sticker');
        if (sticker) {
          if (key !== 'minimal' && activeTh.sticker) {
            sticker.style.display = 'block';
            sticker.style.backgroundImage = `url('${activeTh.sticker}')`;
            if (activeTh.isOrnament) {
              sticker.style.top = '-12px';
              sticker.style.width = '72px';
              sticker.style.height = '22px';
              sticker.style.backgroundPosition = 'center';
            } else {
              sticker.style.top = '-22px';
              sticker.style.width = '32px';
              sticker.style.height = '28px';
              sticker.style.backgroundPosition = 'bottom center';
            }
          } else {
            sticker.style.display = 'none';
          }
        }
        const turbo = card.querySelector('.agy-input-preview-turbo');
        if (turbo) {
          turbo.style.color = activeTh.primary;
        }
      });
    }

    const slider = container.querySelector('#agy-dim-slider');
    const valLabel = container.querySelector('#agy-dim-val');
    slider.addEventListener('input', (e) => {
      const v = parseInt(e.target.value, 10);
      valLabel.textContent = v + '%';
      applyTheme({ dimming: v }, { debounceSave: true });
    });

    const wpToggle = container.querySelector('#agy-wp-toggle');
    wpToggle.addEventListener('change', (e) => {
      applyTheme({ wpEnabled: e.target.checked });
    });

    const modeImgBtn = container.querySelector('#agy-mode-image');
    const modeVidBtn = container.querySelector('#agy-mode-video');
    const uploadStatus = container.querySelector('#agy-upload-status');
    function syncModeButtons(activeMode) {
      if (modeImgBtn) modeImgBtn.classList.toggle('is-active', activeMode === 'image');
      if (modeVidBtn) modeVidBtn.classList.toggle('is-active', activeMode === 'video');
    }
    if (modeImgBtn) {
      modeImgBtn.addEventListener('click', () => {
        applyTheme({ wpMode: 'image', wpEnabled: true });
        syncModeButtons('image');
        if (wpToggle) wpToggle.checked = true;
        if (uploadStatus) uploadStatus.textContent = '';
        renderPresetsSection();
      });
    }
    if (modeVidBtn) {
      modeVidBtn.addEventListener('click', () => {
        const curSt = getState();
        const curTh = THEMES[curSt.themeName] || {};
        const hasVid = Boolean(curSt.customVideo || curTh.wallpaperVideo);
        applyTheme({ wpMode: 'video', wpEnabled: true });
        syncModeButtons('video');
        if (wpToggle) wpToggle.checked = true;
        if (uploadStatus) {
          uploadStatus.textContent = hasVid ? '' : 'Hãy chọn Furina Live hoặc một Video đã lưu bên dưới';
        }
        renderPresetsSection();
      });
    }

    const wpFitSel = container.querySelector('#agy-wp-fit');
    if (wpFitSel) {
      wpFitSel.addEventListener('change', (e) => applyTheme({ wpFit: e.target.value }));
    }
    const petsModeSel = container.querySelector('#agy-pets-mode');
    if (petsModeSel) {
      petsModeSel.addEventListener('change', (e) => {
        const val = e.target.value;
        applyTheme({ petsMode: val });
        if (window.__AGY_PRISM_AVAILABLE__ && window.__AGY_PRISM_ENABLED__) {
          const base = window.__AGY_MEDIA_BASE_URL__ ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '') : '';
          if (base) {
            fetch(`${base}/prism_config`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ mascot: val })
            }).catch(() => {});
          }
        }
      });
    }
    const defPetsBtn = container.querySelector('#agy-default-pets-btn');
    if (defPetsBtn) {
      defPetsBtn.addEventListener('click', () => {
        localStorage.removeItem(STORAGE_PETS_MODE);
        applyTheme({ petsMode: 'quad-minis' });
        if (window.__AGY_PRISM_AVAILABLE__ && window.__AGY_PRISM_ENABLED__) {
          const base = window.__AGY_MEDIA_BASE_URL__ ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '') : '';
          if (base) {
            fetch(`${base}/prism_config`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ mascot: 'quad-minis' })
            }).catch(() => {});
          }
        }
        renderThemePanels(container);
      });
    }
    const jumpPrismBtn = container.querySelector('#agy-jump-prism-tab');
    if (jumpPrismBtn) {
      jumpPrismBtn.addEventListener('click', () => switchStudioTab('prism'));
    }
    const composerLedModeSel = container.querySelector('#agy-composer-led-mode');
    const composerLedColorSel = container.querySelector('#agy-composer-led-color');
    const composerLedColorWrap = container.querySelector('#agy-composer-led-color-wrap');
    if (composerLedModeSel) {
      composerLedModeSel.addEventListener('change', (e) => {
        const mode = e.target.value;
        applyTheme({ composerLedMode: mode });
        if (composerLedColorSel) composerLedColorSel.disabled = mode !== 'perimeter';
        if (composerLedColorWrap) composerLedColorWrap.style.opacity = mode === 'perimeter' ? '1' : '0.45';
      });
    }
    if (composerLedColorSel) {
      composerLedColorSel.addEventListener('change', (e) => {
        applyTheme({ composerLedColor: e.target.value });
      });
    }
    const defLedBtn = container.querySelector('#agy-default-led-btn');
    if (defLedBtn) {
      defLedBtn.addEventListener('click', () => {
        localStorage.removeItem(STORAGE_COMPOSER_LED_MODE);
        localStorage.removeItem(STORAGE_COMPOSER_LED_COLOR);
        applyTheme({ composerLedMode: 'perimeter', composerLedColor: 'prism' });
        renderThemePanels(container);
      });
    }

    const steamSection = container.querySelector('#agy-steam-wp-section');
    const steamGrid = container.querySelector('#agy-steam-wp-grid');
    const steamSub = container.querySelector('#agy-steam-wp-subtitle');
    const steamRescanBtn = container.querySelector('#agy-steam-rescan-btn');
    let steamItemsCache = [];

    function renderSteamCards() {
      if (!steamGrid) return;
      const curSt = getState();
      const presetsOn = curSt.presetEnabled !== false;
      if (!steamItemsCache.length) {
        steamGrid.innerHTML = '';
        return;
      }
      steamGrid.innerHTML = steamItemsCache.map((item) => {
        const isSel = presetsOn && curSt.wpMode === 'video' && isSameMediaUrl(curSt.customVideo, item.videoUrl);
        const prevUrl = item.previewUrl ? resolveMediaUrl(item.previewUrl) : '';
        return `
          <div class="agy-steam-card agy-st-card${isSel ? ' is-selected' : ''}" data-url="${escapeHtml(item.videoUrl)}">
            <div style="height: 72px; width: 100%; position: relative; display: flex; align-items: flex-end; padding: 8px 12px; background: var(--st-bg);">
              ${prevUrl ? `<div style="position: absolute; inset: 0; background-image: linear-gradient(180deg, rgba(0,0,0,0.1), rgba(14,15,18,0.88)), url('${sanitizeCssUrl(prevUrl)}'); background-size: cover; background-position: center; pointer-events: none;"></div>` : ''}
              <span style="position: absolute; top: 8px; left: 10px; z-index: 3; font-size: 10px; font-weight: 600; padding: 2px 6px; border-radius: 9999px; background: rgba(12, 13, 15, 0.78); border: 1px solid var(--st-border); color: var(--st-text-sub);">${item.sizeMb} MB</span>
              <span style="position: relative; z-index: 3; font-size: 12.5px; font-weight: 600; color: #fff; text-shadow: 0 1px 4px rgba(0,0,0,0.85); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 100%;">${escapeHtml(item.title)}</span>
            </div>
            <div style="padding: 8px 12px; display: flex; justify-content: space-between; align-items: center;">
              <span style="font-size: 11.5px; color: var(--st-text-sub);">${t('steamWorkshopLabel', { id: escapeHtml(item.id) })}</span>
              <div class="agy-card-check-slot">${isSel ? CHECK_SVG : ''}</div>
            </div>
          </div>
        `;
      }).join('');

      steamGrid.querySelectorAll('.agy-steam-card').forEach((card) => {
        card.addEventListener('click', () => {
          const url = card.dataset.url || '';
          if (!url) return;
          applyTheme({ wpMode: 'video', customVideo: url, wpEnabled: true, presetEnabled: true });
          syncModeButtons('video');
          if (wpToggle) wpToggle.checked = true;
          if (uploadStatus) uploadStatus.textContent = '';
          renderSteamCards();
          renderPresetsSection();
          triggerRevealOnReady('video');
        });
      });
    }

    async function loadSteamWallpapers() {
      if (!steamSection || !steamSub) return;
      const base = window.__AGY_MEDIA_BASE_URL__ ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '') : '';
      if (!base) {
        steamSub.textContent = t('steamNoServer');
        return;
      }
      steamSub.textContent = t('steamScanning');
      try {
        const resp = await fetch(`${base}/steam_wallpapers`);
        const info = await resp.json();
        if (!info || !info.ok || !info.found) {
          steamItemsCache = [];
          steamSub.textContent = t('steamNotFound');
          renderSteamCards();
          return;
        }
        steamItemsCache = Array.isArray(info.videos) ? info.videos : [];
        const sc = Number(info.sceneCount || 0);
        steamSub.textContent = steamItemsCache.length > 0
          ? t('steamFound', { n: steamItemsCache.length }) + (sc > 0 ? t('steamFoundPkg', { sc }) : '') + '.'
          : t('steamNone') + (sc > 0 ? t('steamFoundPkg', { sc }) : '') + '.';
        renderSteamCards();
      } catch (err) {
        steamSub.textContent = t('steamErr');
      }
    }
    if (steamRescanBtn) {
      steamRescanBtn.addEventListener('click', loadSteamWallpapers);
    }
    loadSteamWallpapers();

    const bootToggle = container.querySelector('#agy-boot-toggle');
    const bootVoiceToggle = container.querySelector('#agy-boot-voice-toggle');
    const bootVoiceLabel = container.querySelector('#agy-boot-voice-label');
    if (bootToggle) {
      bootToggle.addEventListener('change', (e) => {
        const enabled = e.target.checked;
        applyTheme({ bootIntro: enabled });
        if (bootVoiceToggle) bootVoiceToggle.disabled = !enabled;
        if (bootVoiceLabel) bootVoiceLabel.style.opacity = enabled ? '1' : '0.45';
      });
    }
    if (bootVoiceToggle) {
      bootVoiceToggle.addEventListener('change', (e) => {
        applyTheme({ bootVoice: e.target.checked });
      });
    }
    const sketchToggle = container.querySelector('#agy-sketch-toggle');
    if (sketchToggle) {
      sketchToggle.addEventListener('change', (e) => {
        applyTheme({ sketchReveal: e.target.checked });
      });
    }
    const greetingToggle = container.querySelector('#agy-greeting-toggle');
    if (greetingToggle) {
      greetingToggle.addEventListener('change', (e) => {
        applyTheme({ tawaGreeting: e.target.checked });
      });
    }
    function closeHostModalsForPreview() {
      const bd = document.getElementById('agy-custom-theme-modal-backdrop');
      if (bd) bd.style.display = 'none';
      const settingsBox = document.querySelector('.settings-modal-container');
      if (settingsBox) {
        const sr = settingsBox.getBoundingClientRect();
        const closeBtn = Array.from(settingsBox.querySelectorAll('button')).find((b) => {
          const r = b.getBoundingClientRect();
          return r.width > 0 && r.height > 0 && (r.top - sr.top) < 64 && (sr.right - r.right) < 64;
        });
        if (closeBtn) {
          closeBtn.click();
        } else {
          document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, bubbles: true, cancelable: true }));
        }
      }
    }
    const replayBootBtn = container.querySelector('#agy-replay-boot-btn');
    if (replayBootBtn) {
      replayBootBtn.addEventListener('click', () => {
        closeHostModalsForPreview();
        mountBootSequence(true);
      });
    }
    const replayRevealBtn = container.querySelector('#agy-replay-reveal-btn');
    if (replayRevealBtn) {
      replayRevealBtn.addEventListener('click', () => {
        closeHostModalsForPreview();
        setTimeout(() => triggerSketchBloomReveal(false), 120);
      });
    }

    function compressWallpaperImageFile(file, maxDim = 2560) {
      if (!file || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
        return Promise.resolve(file);
      }
      const lowerName = String(file.name || '').toLowerCase();
      const lowerType = String(file.type || '').toLowerCase();
      if (lowerType === 'image/gif' || lowerType === 'image/svg+xml' || /\.(gif|svg)$/i.test(lowerName)) {
        return Promise.resolve(file);
      }
      return new Promise((resolve) => {
        const objUrl = URL.createObjectURL(file);
        const img = new Image();
        const cleanup = () => { try { URL.revokeObjectURL(objUrl); } catch (e) {} };
        img.onload = () => {
          try {
            const natW = img.naturalWidth || 0;
            const natH = img.naturalHeight || 0;
            const longest = Math.max(natW, natH);
            if (!longest || (longest <= maxDim && file.size <= 1.5 * 1024 * 1024)) {
              cleanup();
              resolve(file);
              return;
            }
            const scale = longest > maxDim ? (maxDim / longest) : 1;
            const targetW = Math.max(1, Math.round(natW * scale));
            const targetH = Math.max(1, Math.round(natH * scale));
            const canvas = document.createElement('canvas');
            canvas.width = targetW;
            canvas.height = targetH;
            const ctx = canvas.getContext('2d');
            if (!ctx) {
              cleanup();
              resolve(file);
              return;
            }
            ctx.drawImage(img, 0, 0, targetW, targetH);
            cleanup();
            if (typeof canvas.toBlob === 'function') {
              canvas.toBlob((blob) => {
                canvas.width = 0;
                canvas.height = 0;
                if (blob && blob.size > 0 && (longest > maxDim || blob.size < file.size)) {
                  const base = String(file.name || 'wallpaper').replace(/\.[^.]+$/, '');
                  resolve(new File([blob], `${base}.webp`, { type: 'image/webp' }));
                } else {
                  resolve(file);
                }
              }, 'image/webp', 0.88);
            } else {
              canvas.width = 0;
              canvas.height = 0;
              resolve(file);
            }
          } catch (e) {
            cleanup();
            resolve(file);
          }
        };
        img.onerror = () => {
          cleanup();
          resolve(file);
        };
        img.src = objUrl;
      });
    }

    async function uploadMediaToServer(file, fallbackName) {
      const base = window.__AGY_MEDIA_BASE_URL__ ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '') : '';
      if (!base) return null;
      try {
        const resp = await fetch(`${base}/upload?name=${encodeURIComponent(file.name || fallbackName)}`, {
          method: 'POST',
          headers: { 'Content-Type': file.type || 'application/octet-stream' },
          body: file
        });
        if (resp.ok) {
          const info = await resp.json();
          if (info && info.url) return info;
        }
      } catch (err) {}
      return null;
    }

    function triggerRevealOnReady(kind) {
      if (!getState().sketchReveal) return;
      if (kind === 'video') {
        const vidEl = document.getElementById('agy-live-bg-video');
        if (vidEl) {
          const onReady = () => triggerSketchBloomReveal(false);
          if (vidEl.readyState >= 2) onReady();
          else vidEl.addEventListener('loadeddata', onReady, { once: true });
        }
      } else {
        const imgEl = document.getElementById('agy-live-bg-img');
        if (imgEl) {
          const onReady = () => triggerSketchBloomReveal(false);
          if (imgEl.complete) onReady();
          else imgEl.addEventListener('load', onReady, { once: true });
        }
      }
    }

    const wpUpload = container.querySelector('#agy-wp-upload');
    wpUpload.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const isVideo = (file.type && file.type.startsWith('video/')) || /\.(mp4|webm|mov|m4v)$/i.test(file.name || '');
      const kind = isVideo ? 'video' : 'image';
      if (uploadStatus) uploadStatus.textContent = isVideo ? 'Đang nạp video...' : 'Đang tối ưu & nạp ảnh nền...';

      const preparedFile = isVideo ? file : await compressWallpaperImageFile(file, 2560);
      const uploaded = await uploadMediaToServer(preparedFile, isVideo ? 'custom.mp4' : 'custom.webp');
      let mediaUrl = uploaded && uploaded.url ? uploaded.url : '';
      const displayName = (uploaded && uploaded.name) || preparedFile.name || (isVideo ? 'Custom Video' : 'Custom Image');

      if (!mediaUrl) {
        if (isVideo) {
          mediaUrl = URL.createObjectURL(preparedFile);
        } else {
          mediaUrl = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result || ''));
            reader.onerror = () => resolve('');
            reader.readAsDataURL(preparedFile);
          });
        }
      }

      wpUpload.value = '';
      if (!mediaUrl) {
        if (uploadStatus) uploadStatus.textContent = 'Không đọc được tệp đã chọn!';
        return;
      }

      const nextList = upsertSavedMedia(kind, {
        url: mediaUrl,
        name: displayName,
        addedAt: Date.now()
      });

      if (isVideo) {
        applyTheme({ wpMode: 'video', customVideo: mediaUrl, savedVideos: nextList, wpEnabled: true, presetEnabled: true });
        syncModeButtons('video');
        if (uploadStatus) uploadStatus.textContent = uploaded && uploaded.duplicate ? 'Đã chọn lại video đã lưu!' : 'Đã lưu & cập nhật video nền!';
      } else {
        applyTheme({ wpMode: 'image', customWp: mediaUrl, savedImages: nextList, wpEnabled: true, presetEnabled: true });
        syncModeButtons('image');
        if (uploadStatus) uploadStatus.textContent = uploaded && uploaded.duplicate ? 'Đã chọn lại ảnh đã lưu!' : 'Đã lưu & cập nhật ảnh nền!';
      }
      if (wpToggle) wpToggle.checked = true;
      renderPresetsSection();
      triggerRevealOnReady(kind);
    });

    const userAvUpload = container.querySelector('#agy-user-av-upload');
    const userAvPreview = container.querySelector('#agy-user-av-preview');
    const userAvClear = container.querySelector('#agy-user-av-clear');
    const agentAvUpload = container.querySelector('#agy-agent-av-upload');
    const agentAvPreview = container.querySelector('#agy-agent-av-preview');
    const agentAvClear = container.querySelector('#agy-agent-av-clear');

    function syncAvPreview(el, url, fallbackText) {
      if (!el) return;
      if (url) {
        el.style.backgroundImage = `url("${url}")`;
        el.style.backgroundSize = 'cover';
        el.style.backgroundPosition = 'center';
        el.textContent = '';
      } else {
        el.style.backgroundImage = 'none';
        el.textContent = fallbackText;
      }
    }

    if (userAvUpload) {
      userAvUpload.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        compressAvatarFile(file, (dataUrl) => {
          applyTheme({ userAvatar: dataUrl });
          syncAvPreview(userAvPreview, dataUrl, 'U');
        });
      });
    }
    if (userAvClear) {
      userAvClear.addEventListener('click', () => {
        applyTheme({ userAvatar: 'none' });
        syncAvPreview(userAvPreview, '', 'U');
      });
    }
    if (agentAvUpload) {
      agentAvUpload.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        compressAvatarFile(file, (dataUrl) => {
          applyTheme({ agentAvatar: dataUrl });
          syncAvPreview(agentAvPreview, dataUrl, 'AI');
        });
      });
    }
    if (agentAvClear) {
      agentAvClear.addEventListener('click', () => {
        applyTheme({ agentAvatar: 'none' });
        syncAvPreview(agentAvPreview, '', 'AI');
      });
    }

    const blurSlider = container.querySelector('#agy-blur-slider');
    const blurLabel = container.querySelector('#agy-blur-val');
    if (blurSlider) {
      blurSlider.addEventListener('input', (e) => {
        const v = parseInt(e.target.value, 10);
        if (blurLabel) blurLabel.textContent = v + 'px';
        applyTheme({ glassBlur: v }, { debounceSave: true });
      });
    }

    const sidebarOpSlider = container.querySelector('#agy-sidebar-opacity-slider');
    const sidebarOpVal = container.querySelector('#agy-sidebar-opacity-val');
    if (sidebarOpSlider) {
      sidebarOpSlider.addEventListener('input', (e) => {
        const v = parseInt(e.target.value, 10);
        if (sidebarOpVal) sidebarOpVal.textContent = v + '%';
        applyTheme({ sidebarOpacity: v }, { debounceSave: true });
      });
    }

    const composerOpSlider = container.querySelector('#agy-composer-opacity-slider');
    const composerOpVal = container.querySelector('#agy-composer-opacity-val');
    if (composerOpSlider) {
      composerOpSlider.addEventListener('input', (e) => {
        const v = parseInt(e.target.value, 10);
        if (composerOpVal) composerOpVal.textContent = v + '%';
        applyTheme({ composerOpacity: v }, { debounceSave: true });
      });
    }

    const avSizeSlider = container.querySelector('#agy-av-size');
    const avSizeVal = container.querySelector('#agy-av-size-val');
    if (avSizeSlider) {
      avSizeSlider.addEventListener('input', (e) => {
        const v = parseInt(e.target.value, 10);
        if (avSizeVal) avSizeVal.textContent = v + 'px';
        applyTheme({ avatarSize: v }, { debounceSave: true });
      });
    }

    const avRadSlider = container.querySelector('#agy-av-rad');
    const avRadVal = container.querySelector('#agy-av-rad-val');
    if (avRadSlider) {
      avRadSlider.addEventListener('input', (e) => {
        const v = parseInt(e.target.value, 10);
        if (avRadVal) avRadVal.textContent = v + '%';
        if (userAvPreview) userAvPreview.style.borderRadius = v + '%';
        if (agentAvPreview) agentAvPreview.style.borderRadius = v + '%';
        applyTheme({ avatarRadius: v }, { debounceSave: true });
      });
    }

    const installPathEl = container.querySelector('#agy-install-path');
    const openDirBtn = container.querySelector('#agy-open-dir-btn');
    const copyDirBtn = container.querySelector('#agy-copy-dir-btn');
    const runUpdaterBtn = container.querySelector('#agy-run-updater-btn');
    const installDirMsg = container.querySelector('#agy-install-dir-msg');
    const mediaBaseForSys = window.__AGY_MEDIA_BASE_URL__ ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '') : '';
    let resolvedInstallDir = '';

    const applyInstallInfo = (info) => {
      if (!info || !info.ok) return;
      if (info.installDir) {
        resolvedInstallDir = String(info.installDir);
        if (installPathEl) installPathEl.textContent = resolvedInstallDir;
      }
      if (runUpdaterBtn) {
        const isGitMode = info.installMode === 'git' || info.canAutoUpdate === true;
        runUpdaterBtn.style.display = isGitMode ? 'inline-flex' : 'none';
      }
    };

    if (window.__AGY_UPD_CACHE__ && window.__AGY_UPD_CACHE__.data) {
      applyInstallInfo(window.__AGY_UPD_CACHE__.data);
    } else if (mediaBaseForSys) {
      fetch(`${mediaBaseForSys}/update_check`)
        .then((r) => r.json())
        .then((d) => {
          if (d && d.ok) {
            window.__AGY_UPD_CACHE__ = { ts: Date.now(), data: d };
            if (document.body.contains(container)) applyInstallInfo(d);
          }
        })
        .catch(() => {});
    }

    if (openDirBtn) {
      openDirBtn.addEventListener('click', async () => {
        if (!mediaBaseForSys) {
          if (installDirMsg) {
            installDirMsg.style.color = '#fca5a5';
            installDirMsg.textContent = t('noMediaServer');
          }
          return;
        }
        try {
          const resp = await fetch(`${mediaBaseForSys}/open_install_dir`, { method: 'POST' });
          if (!resp.ok) throw new Error('HTTP ' + resp.status);
          const data = await resp.json();
          if (data && data.ok) {
            if (data.path && installPathEl) {
              resolvedInstallDir = String(data.path);
              installPathEl.textContent = resolvedInstallDir;
            }
            if (installDirMsg) {
              installDirMsg.style.color = '#86efac';
              installDirMsg.textContent = t('sysOpenedFolder');
            }
          } else if (installDirMsg) {
            installDirMsg.style.color = '#fca5a5';
            installDirMsg.textContent = (data && data.error) || t('sysNeedDaemonUpdate');
          }
        } catch (err) {
          if (installDirMsg) {
            installDirMsg.style.color = '#fcd34d';
            installDirMsg.textContent = t('sysNeedDaemonUpdate');
          }
        }
      });
    }

    if (copyDirBtn) {
      copyDirBtn.addEventListener('click', () => {
        const pathVal = resolvedInstallDir || (installPathEl && installPathEl.textContent) || '';
        if (!pathVal || pathVal === t('sysPathUnavailable')) {
          if (installDirMsg) {
            installDirMsg.style.color = '#fcd34d';
            installDirMsg.textContent = t('sysNeedDaemonUpdate');
          }
          return;
        }
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard.writeText(pathVal).then(() => {
            copyDirBtn.textContent = t('sysCopied');
            setTimeout(() => { copyDirBtn.textContent = t('sysCopyPath'); }, 1500);
          }).catch(() => {});
        }
      });
    }

    if (runUpdaterBtn) {
      runUpdaterBtn.addEventListener('click', async () => {
        if (!mediaBaseForSys) {
          if (installDirMsg) {
            installDirMsg.style.color = '#fca5a5';
            installDirMsg.textContent = t('noMediaServer');
          }
          return;
        }
        runUpdaterBtn.disabled = true;
        try {
          const resp = await fetch(`${mediaBaseForSys}/update_rebuild`, { method: 'POST' });
          if (!resp.ok) throw new Error('HTTP ' + resp.status);
          const data = await resp.json();
          if (data && data.ok) {
            if (installDirMsg) {
              installDirMsg.style.color = '#86efac';
              installDirMsg.textContent = t('sysUpdaterLaunched');
            }
          } else if (installDirMsg) {
            installDirMsg.style.color = '#fca5a5';
            installDirMsg.textContent = (data && data.error) || t('sysNeedDaemonUpdate');
          }
        } catch (err) {
          if (installDirMsg) {
            installDirMsg.style.color = '#fcd34d';
            installDirMsg.textContent = t('sysNeedDaemonUpdate');
          }
        } finally {
          setTimeout(() => { runUpdaterBtn.disabled = false; }, 1500);
        }
      });
    }

    const exportBtn = container.querySelector('#agy-export-btn');
    const importText = container.querySelector('#agy-import-text');
    const importApply = container.querySelector('#agy-import-apply');
    const importMsg = container.querySelector('#agy-import-msg');

    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        const json = JSON.stringify(getState(), null, 2);
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard.writeText(json).then(() => {
            exportBtn.textContent = t('sysCopied');
            setTimeout(() => { exportBtn.textContent = t('sysExport'); }, 1500);
          }).catch(() => {
            if (importText) {
              importText.value = json;
              importText.select();
            }
          });
        } else if (importText) {
          importText.value = json;
          importText.select();
        }
      });
    }
    if (importApply && importText) {
      importApply.addEventListener('click', () => {
        try {
          const parsed = JSON.parse(importText.value.trim());
          if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
            throw new Error('Config must be a JSON object');
          }
          const allowed = {};
          const keys = ['themeName', 'bubbleName', 'inputStyle', 'dimming', 'wpEnabled', 'wpMode', 'customWp', 'customVideo', 'savedImages', 'savedVideos', 'taskVoices', 'taskVoiceEnabled', 'taskVoiceVol', 'customGreetings', 'userAvatar', 'agentAvatar', 'glassBlur', 'sidebarOpacity', 'composerOpacity', 'avatarSize', 'avatarRadius', 'bootIntro', 'bootVoice', 'hidePrismButtons', 'prismWpFit', 'prismWpParallax', 'presetEnabled', 'hideBottomAura', 'composerLedMode', 'composerLedColor', 'petsMode', 'wpFit', 'uiLang', 'sketchReveal', 'tawaGreeting'];
          keys.forEach((k) => {
            if (parsed[k] !== undefined) allowed[k] = parsed[k];
          });
          applyTheme(allowed);
          const langSelEl = document.getElementById('agy-lang-select');
          if (langSelEl) langSelEl.value = getUiLang();
          renderThemePanels(container);
        } catch (err) {
          if (importMsg) importMsg.textContent = t('sysInvalidJson') + err.message;
        }
      });
    }

    const resetBtn = container.querySelector('#agy-reset-btn');
    resetBtn.addEventListener('click', () => {
      localStorage.removeItem(STORAGE_CUSTOM_WP);
      localStorage.removeItem(STORAGE_CUSTOM_VIDEO);
      localStorage.removeItem(STORAGE_WP_MODE);
      localStorage.removeItem(STORAGE_USER_AVATAR);
      localStorage.removeItem(STORAGE_AGENT_AVATAR);
      localStorage.removeItem(STORAGE_GLASS_BLUR);
      localStorage.removeItem(STORAGE_SIDEBAR_OPACITY);
      localStorage.removeItem(STORAGE_COMPOSER_OPACITY);
      localStorage.removeItem(STORAGE_AVATAR_SIZE);
      localStorage.removeItem(STORAGE_AVATAR_RADIUS);
      localStorage.removeItem(STORAGE_THEME);
      localStorage.removeItem(STORAGE_BUBBLE);
      localStorage.removeItem(STORAGE_INPUT);
      localStorage.removeItem(STORAGE_DIMMING);
      localStorage.removeItem(STORAGE_WP_ENABLED);
      localStorage.removeItem(STORAGE_BOOT_INTRO);
      localStorage.removeItem(STORAGE_BOOT_VOICE);
      localStorage.removeItem(STORAGE_HIDE_PRISM_BTNS);
      localStorage.removeItem(STORAGE_PRISM_WP_FIT);
      localStorage.removeItem(STORAGE_PRISM_WP_PARALLAX);
      localStorage.removeItem(STORAGE_PRESET_ENABLED);
      localStorage.removeItem(STORAGE_HIDE_BOTTOM_AURA);
      localStorage.removeItem(STORAGE_COMPOSER_LED_MODE);
      localStorage.removeItem(STORAGE_COMPOSER_LED_COLOR);
      localStorage.removeItem(STORAGE_PETS_MODE);
      localStorage.removeItem(STORAGE_WP_FIT);
      localStorage.removeItem(STORAGE_SKETCH_REVEAL);
      localStorage.removeItem(STORAGE_TAWA_GREETING);
      localStorage.removeItem(STORAGE_TASK_VOICE_ENABLED);
      localStorage.removeItem(STORAGE_TASK_VOICE_VOL);
      localStorage.removeItem(STORAGE_CUSTOM_GREETINGS);
      const defTh = THEMES[DEFAULT_THEME_KEY] || {};
      const defMode = defTh.wallpaperVideo ? 'video' : 'image';
      applyTheme({
        themeName: DEFAULT_THEME_KEY,
        bubbleName: DEFAULT_THEME_KEY,
        inputStyle: 'sync',
        dimming: 69,
        wpEnabled: true,
        wpMode: defMode,
        customWp: '',
        customVideo: '',
        taskVoiceEnabled: true,
        taskVoiceVol: 85,
        customGreetings: [],
        userAvatar: '',
        agentAvatar: '',
        glassBlur: 3,
        sidebarOpacity: 65,
        composerOpacity: 75,
        avatarSize: 32,
        avatarRadius: 50,
        bootIntro: true,
        bootVoice: true,
        hidePrismButtons: true,
        prismWpFit: 'cover',
        prismWpParallax: false,
        presetEnabled: true,
        hideBottomAura: true,
        composerLedMode: 'perimeter',
        composerLedColor: 'prism',
        petsMode: 'quad-minis',
        wpFit: 'cover',
        sketchReveal: true,
        tawaGreeting: true
      });
      syncModeButtons(defMode);
      if (bootToggle) bootToggle.checked = true;
      if (bootVoiceToggle) {
        bootVoiceToggle.checked = true;
        bootVoiceToggle.disabled = false;
      }
      if (bootVoiceLabel) bootVoiceLabel.style.opacity = '1';
      if (sketchToggle) sketchToggle.checked = true;
      if (greetingToggle) greetingToggle.checked = true;
      if (taskVoiceToggle) taskVoiceToggle.checked = true;
      if (taskVoiceVolSlider) taskVoiceVolSlider.value = 85;
      if (taskVoiceVolVal) taskVoiceVolVal.textContent = '85%';
      if (greetingLinesEl) greetingLinesEl.value = '';
      renderTaskVoiceList();
      window.__AGY_GREETING_NEED_FRESH__ = true;
      syncEmptyGreeting();
      if (uploadStatus) uploadStatus.textContent = '';
      syncAvPreview(userAvPreview, defTh.userAvatar || '', 'U');
      syncAvPreview(agentAvPreview, defTh.agentAvatar || '', 'AI');
      if (userAvPreview) userAvPreview.style.borderRadius = '50%';
      if (agentAvPreview) agentAvPreview.style.borderRadius = '50%';
      if (slider) slider.value = 69;
      if (valLabel) valLabel.textContent = '69%';
      if (blurSlider) blurSlider.value = 3;
      if (blurLabel) blurLabel.textContent = '3px';
      if (avSizeSlider) avSizeSlider.value = 32;
      if (avSizeVal) avSizeVal.textContent = '32px';
      if (avRadSlider) avRadSlider.value = 50;
      if (avRadVal) avRadVal.textContent = '50%';
      if (wpToggle) wpToggle.checked = true;

      renderPresetsSection();
      container.querySelectorAll('.agy-bubble-card').forEach(b => {
        const isSel = b.dataset.name === DEFAULT_THEME_KEY;
        b.classList.toggle('is-selected', isSel);
        const slot = b.querySelector('.agy-card-check-slot');
        if (slot) slot.innerHTML = isSel ? CHECK_SVG : '';
      });
      container.querySelectorAll('.agy-input-card').forEach(c => {
        const isSel = c.dataset.style === 'sync';
        c.classList.toggle('is-selected', isSel);
        const slot = c.querySelector('.agy-card-check-slot');
        if (slot) slot.innerHTML = isSel ? CHECK_SVG : '';
      });
      updateInputPreviews(DEFAULT_THEME_KEY);
      if (sidebarOpSlider) sidebarOpSlider.value = 65;
      if (sidebarOpVal) sidebarOpVal.textContent = '65%';
      if (composerOpSlider) composerOpSlider.value = 75;
      if (composerOpVal) composerOpVal.textContent = '75%';
    });

    const defWpBtn = container.querySelector('#agy-default-wp-btn');
    if (defWpBtn) {
      defWpBtn.addEventListener('click', () => {
        localStorage.removeItem(STORAGE_WP_ENABLED);
        localStorage.removeItem(STORAGE_DIMMING);
        localStorage.removeItem(STORAGE_GLASS_BLUR);
        localStorage.removeItem(STORAGE_SIDEBAR_OPACITY);
        localStorage.removeItem(STORAGE_COMPOSER_OPACITY);
        localStorage.removeItem(STORAGE_WP_MODE);
        localStorage.removeItem(STORAGE_CUSTOM_WP);
        localStorage.removeItem(STORAGE_CUSTOM_VIDEO);
        localStorage.removeItem(STORAGE_WP_FIT);
        const defTh = THEMES[DEFAULT_THEME_KEY] || {};
        const defMode = defTh.wallpaperVideo ? 'video' : 'image';
        applyTheme({
          wpEnabled: true,
          dimming: 69,
          glassBlur: 3,
          sidebarOpacity: 65,
          composerOpacity: 75,
          wpMode: defMode,
          customWp: '',
          customVideo: '',
          wpFit: 'cover'
        });
        renderThemePanels(container);
      });
    }

    const defFxBtn = container.querySelector('#agy-default-fx-btn');
    if (defFxBtn) {
      defFxBtn.addEventListener('click', () => {
        localStorage.removeItem(STORAGE_BOOT_INTRO);
        localStorage.removeItem(STORAGE_BOOT_VOICE);
        localStorage.removeItem(STORAGE_SKETCH_REVEAL);
        localStorage.removeItem(STORAGE_TAWA_GREETING);
        localStorage.removeItem(STORAGE_TASK_VOICE_ENABLED);
        localStorage.removeItem(STORAGE_TASK_VOICE_VOL);
        localStorage.removeItem(STORAGE_CUSTOM_GREETINGS);
        applyTheme({
          bootIntro: true,
          bootVoice: true,
          sketchReveal: true,
          tawaGreeting: true,
          taskVoiceEnabled: true,
          taskVoiceVol: 85,
          customGreetings: []
        });
        window.__AGY_GREETING_NEED_FRESH__ = true;
        syncEmptyGreeting();
        renderThemePanels(container);
      });
    }

    const defAvatarBtn = container.querySelector('#agy-default-avatar-btn');
    if (defAvatarBtn) {
      defAvatarBtn.addEventListener('click', () => {
        localStorage.removeItem(STORAGE_USER_AVATAR);
        localStorage.removeItem(STORAGE_AGENT_AVATAR);
        localStorage.removeItem(STORAGE_AVATAR_SIZE);
        localStorage.removeItem(STORAGE_AVATAR_RADIUS);
        applyTheme({
          userAvatar: '',
          agentAvatar: '',
          avatarSize: 32,
          avatarRadius: 50
        });
        renderThemePanels(container);
      });
    }

    const defBubbleBtn = container.querySelector('#agy-default-bubble-btn');
    if (defBubbleBtn) {
      defBubbleBtn.addEventListener('click', () => {
        localStorage.removeItem(STORAGE_BUBBLE);
        applyTheme({ bubbleName: DEFAULT_THEME_KEY });
        renderThemePanels(container);
      });
    }

    const defComposerBtn = container.querySelector('#agy-default-composer-btn');
    if (defComposerBtn) {
      defComposerBtn.addEventListener('click', () => {
        localStorage.removeItem(STORAGE_INPUT);
        localStorage.removeItem(STORAGE_COMPOSER_OPACITY);
        applyTheme({ inputStyle: 'sync', composerOpacity: 75 });
        renderThemePanels(container);
      });
    }

    const taskVoiceToggle = container.querySelector('#agy-task-voice-toggle');
    const customVgToggle = container.querySelector('#agy-custom-vg-toggle');
    const customVgBox = container.querySelector('#agy-custom-vg-box');
    const taskVoiceUpload = container.querySelector('#agy-task-voice-upload');
    const taskVoiceTestBtn = container.querySelector('#agy-task-voice-test');
    const taskVoiceVolSlider = container.querySelector('#agy-task-voice-vol');
    const taskVoiceVolVal = container.querySelector('#agy-task-voice-vol-val');
    const taskVoiceListEl = container.querySelector('#agy-task-voice-list');
    const greetingLinesEl = container.querySelector('#agy-greeting-lines');
    const greetingSaveBtn = container.querySelector('#agy-greeting-save');
    const greetingResetBtn = container.querySelector('#agy-greeting-reset');
    const greetingMsgEl = container.querySelector('#agy-greeting-msg');

    function renderTaskVoiceList() {
      if (!taskVoiceListEl) return;
      const voices = getMediaLibrary('audio');
      if (voices.length === 0) {
        taskVoiceListEl.innerHTML = `<div style="font-size: 11.5px; color: #71717a; padding: 6px 2px;">${t('tvEmpty')}</div>`;
        return;
      }
      taskVoiceListEl.innerHTML = voices.map((v, idx) => `
        <div style="display: flex; align-items: center; gap: 8px; padding: 6px 10px; border-radius: 8px; border: 1px solid var(--st-border); background: var(--st-surface);">
          <span style="font-size: 11px; color: var(--st-muted); font-variant-numeric: tabular-nums; min-width: 18px;">${idx + 1}.</span>
          <span style="flex: 1; font-size: 12.5px; color: var(--st-text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${escapeHtml(v.name)}">${escapeHtml(v.name)}</span>
          <button type="button" class="agy-tv-play-btn agy-st-btn" data-url="${escapeHtml(v.url)}" title="${t('tvPlayTitle')}" style="height: 24px; padding: 0 8px; font-size: 11px;">▶</button>
          <button type="button" class="agy-tv-del-btn agy-st-btn agy-st-btn-danger" data-url="${escapeHtml(v.url)}" title="${t('tvDelTitle')}" style="height: 24px; padding: 0 8px; font-size: 11px;">✕</button>
        </div>
      `).join('');

      taskVoiceListEl.querySelectorAll('.agy-tv-play-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const url = btn.dataset.url || '';
          if (url) playOneShotTaskAudio(url, getState().taskVoiceVol);
        });
      });
      taskVoiceListEl.querySelectorAll('.agy-tv-del-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const url = btn.dataset.url || '';
          if (url) deleteSavedMediaItem('audio', url);
        });
      });
    }

    if (taskVoiceToggle) {
      taskVoiceToggle.addEventListener('change', (e) => {
        applyTheme({ taskVoiceEnabled: e.target.checked });
      });
    }
    if (taskVoiceVolSlider) {
      taskVoiceVolSlider.addEventListener('input', (e) => {
        const v = parseInt(e.target.value, 10);
        if (taskVoiceVolVal) taskVoiceVolVal.textContent = v + '%';
        applyTheme({ taskVoiceVol: v }, { debounceSave: true });
      });
    }
    if (taskVoiceTestBtn) {
      taskVoiceTestBtn.addEventListener('click', () => {
        playRandomTaskVoice(true);
      });
    }
    if (taskVoiceUpload) {
      taskVoiceUpload.addEventListener('change', async (e) => {
        const files = Array.from((e.target && e.target.files) || []);
        if (files.length === 0) return;
        if (uploadStatus) uploadStatus.textContent = t('tvUploading', { n: files.length });
        let nextVoices = getMediaLibrary('audio');
        for (const file of files) {
          const uploaded = await uploadMediaToServer(file, 'task_voice.mp3');
          let mediaUrl = uploaded && uploaded.url ? uploaded.url : '';
          const displayName = (uploaded && uploaded.name) || file.name || 'Task Voice';
          if (!mediaUrl) {
            mediaUrl = await new Promise((resolve) => {
              const reader = new FileReader();
              reader.onload = () => resolve(String(reader.result || ''));
              reader.onerror = () => resolve('');
              reader.readAsDataURL(file);
            });
          }
          if (mediaUrl) {
            nextVoices = upsertSavedMedia('audio', { url: mediaUrl, name: displayName, addedAt: Date.now() });
          }
        }
        taskVoiceUpload.value = '';
        applyTheme({ taskVoices: nextVoices, taskVoiceEnabled: true });
        if (taskVoiceToggle) taskVoiceToggle.checked = true;
        if (uploadStatus) uploadStatus.textContent = t('tvAdded', { n: files.length, total: nextVoices.length });
        renderTaskVoiceList();
      });
    }

    if (customVgToggle && customVgBox) {
      customVgToggle.addEventListener('click', () => {
        const isHidden = customVgBox.style.display === 'none';
        customVgBox.style.display = isHidden ? 'grid' : 'none';
        customVgToggle.textContent = isHidden ? 'Tùy chỉnh Voice & Câu chào ▴' : 'Tùy chỉnh Voice & Câu chào ▾';
      });
    }
    if (greetingSaveBtn && greetingLinesEl) {
      greetingSaveBtn.addEventListener('click', () => {
        const lines = normalizeGreetingLines(greetingLinesEl.value.split(/\r?\n/));
        applyTheme({ customGreetings: lines, tawaGreeting: true });
        if (greetingToggle) greetingToggle.checked = true;
        window.__AGY_GREETING_NEED_FRESH__ = true;
        syncEmptyGreeting();
        if (greetingMsgEl) {
          greetingMsgEl.textContent = lines.length > 0 ? t('grSaved', { n: lines.length }) : t('grClearedCustom');
          setTimeout(() => { if (greetingMsgEl) greetingMsgEl.textContent = ''; }, 2000);
        }
      });
    }
    if (greetingResetBtn && greetingLinesEl) {
      greetingResetBtn.addEventListener('click', () => {
        greetingLinesEl.value = '';
        applyTheme({ customGreetings: [] });
        window.__AGY_GREETING_NEED_FRESH__ = true;
        syncEmptyGreeting();
        if (greetingMsgEl) {
          greetingMsgEl.textContent = t('grClearedList');
          setTimeout(() => { if (greetingMsgEl) greetingMsgEl.textContent = ''; }, 2000);
        }
      });
    }

    async function deleteSavedMediaItem(kind, targetUrl) {
      const isVideo = kind === 'video';
      const isAudio = kind === 'audio';
      const base = window.__AGY_MEDIA_BASE_URL__ ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '') : '';
      if (base && canonicalMediaKey(targetUrl).startsWith('user_media/')) {
        try {
          const resp = await fetch(`${base}/delete_media`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url: targetUrl })
          });
          if (resp.ok) {
            const info = await resp.json();
            if (info && info.media) {
              window.__AGY_USER_MEDIA__ = info.media;
            }
          }
        } catch (err) {}
      }

      const nextList = removeSavedMediaFromStore(kind, targetUrl);
      const curSt = getState();
      const patch = isVideo ? { savedVideos: nextList } : (isAudio ? { taskVoices: nextList } : { savedImages: nextList });
      if (isVideo && isSameMediaUrl(curSt.customVideo, targetUrl)) {
        patch.customVideo = '';
      } else if (!isVideo && !isAudio && isSameMediaUrl(curSt.customWp, targetUrl)) {
        patch.customWp = '';
      }
      applyTheme(patch);
      if (uploadStatus) {
        uploadStatus.textContent = isVideo ? t('delVideo') : (isAudio ? t('delAudio') : t('delImage'));
      }
      if (isAudio) {
        renderTaskVoiceList();
      } else {
        renderPresetsSection();
      }
    }

    function renderPresetsSection() {
      const host = container.querySelector('#agy-presets-section');
      if (!host) return;
      const curSt = getState();
      const isVideoTab = curSt.wpMode === 'video';
      const builtInKeys = THEME_KEYS.filter((name) => {
        const th = THEMES[name] || {};
        const isLive = Boolean(th.wallpaperVideo || th.mediaType === 'video');
        return isVideoTab ? isLive : !isLive;
      });
      const savedItems = getMediaLibrary(isVideoTab ? 'video' : 'image');
      const totalCount = builtInKeys.length + savedItems.length;
      const presetsOn = curSt.presetEnabled !== false;

      const headerBadge = document.getElementById('agy-custom-theme-badge');
      if (headerBadge) {
        headerBadge.textContent = `${totalCount} ${isVideoTab ? 'Video' : 'Ảnh'}`;
      }

      const builtInHtml = builtInKeys.map((name) => {
        const th = THEMES[name];
        const activeCustom = isVideoTab ? curSt.customVideo : curSt.customWp;
        const isSelected = presetsOn && name === curSt.themeName && !activeCustom;
        const wpThumb = resolveMediaUrl(th.wallpaper);
        const thumbBg = wpThumb
          ? `linear-gradient(180deg, rgba(0,0,0,0.12), rgba(14,15,18,0.86)), url('${sanitizeCssUrl(wpThumb)}')`
          : (th.pureBg || th.bg);
        const thumbOrnamentStyle = th.isOrnament
          ? 'right: 10px; bottom: 8px; width: 76px; height: 24px; background-position: center;'
          : 'right: 12px; bottom: 4px; width: 42px; height: 38px; background-position: bottom center;';
        return `
          <div class="agy-preset-card agy-st-card${isSelected ? ' is-selected' : ''}" data-name="${escapeHtml(name)}">
            <div style="height: 68px; width: 100%; background-image: ${thumbBg}; background-size: cover; background-position: ${th.bgPosition || 'center'}; position: relative; display: flex; align-items: flex-end; padding: 8px 12px;">
              ${th.sticker ? `<div style="position: absolute; ${thumbOrnamentStyle} background-image: url('${th.sticker}'); background-size: contain; background-repeat: no-repeat; pointer-events: none;"></div>` : ''}
              <span style="font-size: 13px; font-weight: 600; color: #fff; text-shadow: 0 1px 4px rgba(0,0,0,0.7);">${escapeHtml(name)}</span>
            </div>
            <div style="padding: 9px 12px; display: flex; justify-content: space-between; align-items: center;">
              <span style="font-size: 11.5px; color: var(--st-text-sub);">${escapeHtml(th.concept || '')}</span>
              <div class="agy-card-check-slot">${isSelected ? CHECK_SVG : ''}</div>
            </div>
          </div>
        `;
      }).join('');

      const savedHtml = savedItems.map((item) => {
        const resolvedUrl = resolveMediaUrl(item.url);
        const isSelected = presetsOn && (isVideoTab
          ? isSameMediaUrl(curSt.customVideo, item.url)
          : isSameMediaUrl(curSt.customWp, item.url));
        const displayName = item.name || deriveMediaName(item.url, isVideoTab ? 'Saved Video' : 'Saved Image');
        const deleteBtnHtml = `
          <button type="button" class="agy-saved-delete-btn" data-url="${escapeHtml(item.url)}" title="${t('delBtnTitle')}" style="position: absolute; top: 8px; right: 8px; z-index: 4; width: 24px; height: 24px; border-radius: 9999px; border: 1px solid rgba(255, 255, 255, 0.22); background: rgba(10, 12, 18, 0.72); color: #fca5a5; display: flex; align-items: center; justify-content: center; cursor: pointer; padding: 0; transition: background-color 0.15s ease, border-color 0.15s ease;">
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>
          </button>
        `;
        const previewInner = isVideoTab
          ? `
            <video class="agy-saved-vid-thumb" src="${escapeHtml(resolvedUrl)}#t=0.5" muted loop playsinline preload="metadata" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; pointer-events: none;"></video>
            <div style="position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0,0,0,0.12), rgba(14,15,18,0.86)); pointer-events: none;"></div>
            <span style="position: absolute; top: 8px; left: 10px; z-index: 3; font-size: 10px; font-weight: 600; padding: 2px 6px; border-radius: 9999px; background: rgba(12, 13, 15, 0.78); border: 1px solid var(--st-border); color: var(--st-text-sub);">${t('badgeVid')}</span>
          `
          : `
            <div style="position: absolute; inset: 0; background-image: linear-gradient(180deg, rgba(0,0,0,0.12), rgba(14,15,18,0.86)), url('${sanitizeCssUrl(resolvedUrl)}'); background-size: cover; background-position: center; pointer-events: none;"></div>
            <span style="position: absolute; top: 8px; left: 10px; z-index: 3; font-size: 10px; font-weight: 600; padding: 2px 6px; border-radius: 9999px; background: rgba(12, 13, 15, 0.78); border: 1px solid var(--st-border); color: var(--st-text-sub);">${t('badgeImg')}</span>
          `;

        return `
          <div class="agy-saved-media-card agy-st-card${isSelected ? ' is-selected' : ''}" data-url="${escapeHtml(item.url)}" data-kind="${isVideoTab ? 'video' : 'image'}">
            <div style="height: 68px; width: 100%; position: relative; display: flex; align-items: flex-end; padding: 8px 12px; background: var(--st-bg);">
              ${previewInner}
              ${deleteBtnHtml}
              <span style="position: relative; z-index: 3; font-size: 13px; font-weight: 600; color: #fff; text-shadow: 0 1px 4px rgba(0,0,0,0.85); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 100%;">${escapeHtml(displayName)}</span>
            </div>
            <div style="padding: 9px 12px; display: flex; justify-content: space-between; align-items: center;">
              <span style="font-size: 11.5px; color: var(--st-text-sub);">${isVideoTab ? t('savedVidLabel') : t('savedImgLabel')}</span>
              <div class="agy-card-check-slot">${isSelected ? CHECK_SVG : ''}</div>
            </div>
          </div>
        `;
      }).join('');

      host.innerHTML = `
        <div class="agy-st-sec-head">
          <div>
            <div class="agy-st-sec-title">${isVideoTab ? t('presetsVideoTitle', { n: totalCount }) : t('presetsImageTitle', { n: totalCount })}</div>
            <div class="agy-st-sec-sub">${isVideoTab ? t('presetsVideoDesc') : t('presetsImageDesc')}</div>
          </div>
          <div style="display: flex; align-items: center; gap: 6px;">
            <button id="agy-toggle-presets-btn" type="button" class="agy-st-btn">${presetsOn ? t('presetsOff') : t('presetsOn')}</button>
            <button id="agy-default-presets-btn" type="button" class="agy-st-icon-btn" title="${t('btnDefault')}" aria-label="${t('btnDefault')}">${RESET_ICON_SVG}</button>
          </div>
        </div>
        <div class="agy-st-media-grid" style="opacity: ${presetsOn ? '1' : '0.45'}; transition: opacity 0.15s ease;">
          ${builtInHtml}
          ${savedHtml}
        </div>
      `;

      const togglePresetsBtn = host.querySelector('#agy-toggle-presets-btn');
      if (togglePresetsBtn) {
        togglePresetsBtn.addEventListener('click', () => {
          applyTheme({ presetEnabled: !presetsOn });
          renderPresetsSection();
        });
      }

      const defPresetsBtn = host.querySelector('#agy-default-presets-btn');
      if (defPresetsBtn) {
        defPresetsBtn.addEventListener('click', () => {
          localStorage.removeItem(STORAGE_THEME);
          localStorage.removeItem(STORAGE_WP_MODE);
          localStorage.removeItem(STORAGE_CUSTOM_WP);
          localStorage.removeItem(STORAGE_CUSTOM_VIDEO);
          localStorage.removeItem(STORAGE_PRESET_ENABLED);
          const defTh = THEMES[DEFAULT_THEME_KEY] || {};
          const defMode = defTh.wallpaperVideo ? 'video' : 'image';
          applyTheme({
            themeName: DEFAULT_THEME_KEY,
            wpMode: defMode,
            customWp: '',
            customVideo: '',
            presetEnabled: true
          });
          renderThemePanels(container);
        });
      }

      host.querySelectorAll('.agy-preset-card').forEach((card) => {
        card.addEventListener('click', () => {
          const name = card.dataset.name;
          if (isVideoTab) {
            applyTheme({ themeName: name, bubbleName: name, customVideo: '', wpMode: 'video', wpEnabled: true, presetEnabled: true });
          } else {
            applyTheme({ themeName: name, bubbleName: name, customWp: '', wpMode: 'image', wpEnabled: true, presetEnabled: true });
          }
          if (wpToggle) wpToggle.checked = true;
          if (uploadStatus) uploadStatus.textContent = '';

          container.querySelectorAll('.agy-bubble-card').forEach((b) => {
            const isSel = b.dataset.name === name;
            b.classList.toggle('is-selected', isSel);
            const slot = b.querySelector('.agy-card-check-slot');
            if (slot) slot.innerHTML = isSel ? CHECK_SVG : '';
          });

          updateInputPreviews(name);
          renderPresetsSection();
        });
      });

      host.querySelectorAll('.agy-saved-media-card').forEach((card) => {
        const vidThumb = card.querySelector('.agy-saved-vid-thumb');
        if (vidThumb) {
          card.addEventListener('mouseenter', () => {
            vidThumb.play().catch(() => {});
          });
          card.addEventListener('mouseleave', () => {
            vidThumb.pause();
          });
        }
        card.addEventListener('click', () => {
          const url = card.dataset.url || '';
          const kind = card.dataset.kind || 'image';
          if (!url) return;
          if (kind === 'video') {
            applyTheme({ wpMode: 'video', customVideo: url, wpEnabled: true, presetEnabled: true });
            syncModeButtons('video');
            if (uploadStatus) uploadStatus.textContent = '';
          } else {
            applyTheme({ wpMode: 'image', customWp: url, wpEnabled: true, presetEnabled: true });
            syncModeButtons('image');
            if (uploadStatus) uploadStatus.textContent = '';
          }
          if (wpToggle) wpToggle.checked = true;
          renderPresetsSection();
          triggerRevealOnReady(kind);
        });
      });

      host.querySelectorAll('.agy-saved-delete-btn').forEach((btn) => {
        btn.addEventListener('mouseenter', () => {
          btn.style.background = 'rgba(220, 38, 38, 0.85)';
          btn.style.borderColor = 'rgba(248, 113, 113, 0.9)';
          btn.style.color = '#ffffff';
        });
        btn.addEventListener('mouseleave', () => {
          btn.style.background = 'rgba(10, 12, 18, 0.72)';
          btn.style.borderColor = 'rgba(255, 255, 255, 0.22)';
          btn.style.color = '#fca5a5';
        });
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          e.preventDefault();
          const url = btn.dataset.url || '';
          if (!url) return;
          deleteSavedMediaItem(isVideoTab ? 'video' : 'image', url);
        });
      });
    }

    renderPresetsSection();
    renderTaskVoiceList();

    (async () => {
      const base = window.__AGY_MEDIA_BASE_URL__ ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '') : '';
      if (!base) return;
      try {
        const resp = await fetch(`${base}/user_media_list`);
        if (!resp.ok) return;
        const info = await resp.json();
        if (info && info.ok) {
          window.__AGY_USER_MEDIA__ = {
            images: Array.isArray(info.images) ? info.images : [],
            videos: Array.isArray(info.videos) ? info.videos : [],
            audios: Array.isArray(info.audios) ? info.audios : []
          };
          if (document.body.contains(container)) {
            renderPresetsSection();
            renderTaskVoiceList();
          }
        }
      } catch (err) {}
    })();

    container.querySelectorAll('.agy-bubble-card').forEach(card => {
      card.addEventListener('click', () => {
        const name = card.dataset.name;
        applyTheme({ bubbleName: name });

        container.querySelectorAll('.agy-bubble-card').forEach(b => {
          const isSel = b.dataset.name === name;
          b.classList.toggle('is-selected', isSel);
          const slot = b.querySelector('.agy-card-check-slot');
          if (slot) slot.innerHTML = isSel ? CHECK_SVG : '';
        });

        updateInputPreviews(name);
      });
    });

    container.querySelectorAll('.agy-input-card').forEach(card => {
      card.addEventListener('click', () => {
        const styleKey = card.dataset.style;
        applyTheme({ inputStyle: styleKey });

        container.querySelectorAll('.agy-input-card').forEach(c => {
          const isSel = c.dataset.style === styleKey;
          c.classList.toggle('is-selected', isSel);
          const slot = c.querySelector('.agy-card-check-slot');
          if (slot) slot.innerHTML = isSel ? CHECK_SVG : '';
        });
      });
    });

    (function initPrismTab() {
      const base = window.__AGY_MEDIA_BASE_URL__ ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '') : '';
      const statusBadge = container.querySelector('#agy-prism-status-badge');
      const msgEl = container.querySelector('#agy-prism-msg');
      const conflictBox = container.querySelector('#agy-prism-conflict-box');
      const conflictText = container.querySelector('#agy-prism-conflict-text');
      const cleanBtn = container.querySelector('#agy-prism-clean-btn');
      const groupsEl = container.querySelector('#agy-prism-groups');
      const toggleBtn = container.querySelector('#agy-prism-toggle-btn');
      const restartBtn = container.querySelector('#agy-prism-restart-btn');
      const resetBtn = container.querySelector('#agy-prism-reset-btn');
      const petsNote = container.querySelector('#agy-pets-prism-note');

      function renderConflictState(conflict) {
        if (!conflictBox || !conflictText) return;
        const found = Boolean(conflict && conflict.found);
        const items = Array.isArray(conflict && conflict.items) ? conflict.items : [];
        const prismTabBtn = document.querySelector('.agy-studio-tab-btn[data-tab="prism"]');
        if (prismTabBtn) {
          let dot = prismTabBtn.querySelector('.agy-prism-conflict-dot');
          if (found && !dot) {
            dot = document.createElement('span');
            dot.className = 'agy-prism-conflict-dot';
            dot.style.cssText = 'width:7px;height:7px;border-radius:999px;background:#f59e0b;margin-left:auto;flex-shrink:0;';
            prismTabBtn.appendChild(dot);
          } else if (!found && dot) {
            dot.remove();
          }
        }
        if (found) {
          conflictBox.style.borderColor = 'rgba(245, 158, 11, 0.45)';
          conflictBox.style.background = 'rgba(245, 158, 11, 0.08)';
          conflictText.style.color = '#fcd34d';
          const detail = items.length ? ` (${items.slice(0, 2).join(', ')}${items.length > 2 ? '…' : ''})` : '';
          conflictText.textContent = t('prismConflictFound', { count: items.length || 1 }) + detail;
          if (cleanBtn) cleanBtn.className = 'agy-st-btn agy-st-btn-danger';
        } else {
          conflictBox.style.borderColor = 'var(--st-border)';
          conflictBox.style.background = 'var(--st-surface-2)';
          conflictText.style.color = 'var(--st-muted)';
          conflictText.textContent = t('prismConflictNote');
          if (cleanBtn) cleanBtn.className = 'agy-st-btn';
        }
      }

      if (!groupsEl || !base) {
        if (statusBadge) statusBadge.textContent = t('prismNoDaemon');
        return;
      }

      const PRISM_GROUPS = [
        {
          title: t('pg1Title'),
          desc: t('pg1Desc'),
          items: [
            { key: 'palette', label: t('pk_palette'), type: 'select', options: [['host', t('po_host')], ['obsidian', t('po_obsidian')], ['warm', t('po_warm')], ['claude', t('po_claude')]] },
            { key: 'themeOverride', label: t('pk_themeOverride'), type: 'select', options: [['auto', t('po_autoSys')], ['dark', t('po_dark')], ['light', t('po_light')]] },
            { key: 'darkAura', label: t('pk_darkAura'), type: 'select', options: [['subtle', t('po_subtle')], ['balanced', t('po_balanced')], ['vivid', t('po_vivid')]] },
            { key: 'cornerStyle', label: t('pk_cornerStyle'), type: 'select', options: [['sharp', t('po_sharp')], ['balanced', t('po_balanced')], ['soft', t('po_soft')]] },
            { key: 'accentTone', label: t('pk_accentTone'), type: 'select', options: [['follow', t('po_follow')], ['cobalt', t('po_cobalt')], ['iris', t('po_iris')], ['amber', t('po_amber')], ['mono', t('po_mono')]] },
            { key: 'composerRestyle', label: t('pk_composerRestyle'), type: 'bool' },
            { key: 'sidebarRestyle', label: t('pk_sidebarRestyle'), type: 'bool' }
          ]
        },
        {
          title: t('pg2Title'),
          desc: t('pg2Desc'),
          items: [
            { key: 'motionLevel', label: t('pk_motionLevel'), type: 'select', options: [['off', t('po_off')], ['subtle', t('po_subtle')], ['standard', t('po_standard')], ['ultra', t('po_ultra')]] },
            { key: 'performanceMode', label: t('pk_performanceMode'), type: 'select', options: [['balanced', t('po_balanced')], ['performance', t('po_perf')], ['quality', t('po_quality')]] },
            { key: 'convRipple', label: t('pk_convRipple'), type: 'select', options: [['off', t('po_off')], ['subtle', t('po_subtle')], ['medium', t('po_medium')], ['full', t('po_full')]] },
            { key: 'smoothCaret', label: t('pk_smoothCaret'), type: 'bool' },
            { key: 'homeRipple', label: t('pk_homeRipple'), type: 'bool' },
            { key: 'homeGlow', label: t('pk_homeGlow'), type: 'bool' }
          ]
        },
        {
          title: t('pg3Title'),
          desc: t('pg3Desc'),
          items: [
            { key: 'mascot', label: t('pk_mascot'), type: 'select', options: [['quad-minis', t('petsQuadMinis')], ['quad', t('petsQuad')], ['minis', t('petsMinis')], ['crab', t('petsCrab')], ['off', t('po_off')]] }
          ]
        },
        {
          title: t('pg4Title'),
          desc: t('pg4Desc'),
          hasTelemetryMetrics: true,
          items: [
            { key: 'homeLayout', label: t('pk_homeLayout'), type: 'select', options: [['studio', t('po_hlStudio')], ['classic', t('po_hlClassic')], ['off', t('po_hlOff')]] },
            { key: 'telemetryModule', label: t('pk_telemetryModule'), type: 'select', options: [['auto', t('po_auto')], ['on', t('po_on')], ['off', t('po_off')]] },
            { key: 'telemetryQuotaMode', label: t('pk_telemetryQuotaMode'), type: 'select', options: [['compact', t('po_compact')], ['both', t('po_both')]] },
            { key: 'effortSliderModule', label: t('pk_effortSliderModule'), type: 'select', options: [['auto', t('po_auto')], ['on', t('po_on')], ['off', t('po_off')]] },
            { key: 'telemetrySpeedCard', label: t('pk_telemetrySpeedCard'), type: 'bool' }
          ]
        },
        {
          title: t('pg5Title'),
          desc: t('pg5Desc'),
          items: [
            { key: 'contextGuard', label: t('pk_contextGuard'), type: 'onoff' },
            { key: 'composerDrafts', label: t('pk_composerDrafts'), type: 'onoff' }
          ]
        },
        {
          title: t('pg6Title'),
          desc: t('pg6Desc'),
          items: [
            { key: 'omniModule', label: t('pk_omniModule'), type: 'onoff' },
            { key: 'inlineDiff', label: t('pk_inlineDiff'), type: 'onoff' },
            { key: 'contextMenu', label: t('pk_contextMenu'), type: 'bool' },
            { key: 'storageGuard', label: t('pk_storageGuard'), type: 'onoff' },
            { key: 'hostPerf', label: t('pk_hostPerf'), type: 'onoff' },
            { key: 'strictInputFocus', label: t('pk_strictInputFocus'), type: 'onoff' },
            { key: 'batterySaver', label: t('pk_batterySaver'), type: 'onoff' }
          ]
        }
      ];

      let currentStatus = null;

      function setMsg(text, isErr) {
        if (!msgEl) return;
        msgEl.style.color = isErr ? '#fca5a5' : '#93c5fd';
        msgEl.textContent = text || '';
      }

      async function patchPrism(patch) {
        setMsg(t('prismSaving'));
        try {
          const resp = await fetch(`${base}/prism_config`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(patch)
          });
          const data = await resp.json();
          if (!resp.ok || !data.ok) {
            setMsg(data.error || t('prismErrCfg'), true);
            return;
          }
          if (currentStatus) currentStatus.config = data.config;
          try { window.__agPrismTelemetry?.sync?.(data.config); } catch (e) {}
          try { window.__agCsPulseBridgeInst?.sync?.(); } catch (e) {}
          setMsg(t('prismSaved'));
        } catch (err) {
          setMsg(t('prismErrConn'), true);
        }
      }

      function renderPrismState(stInfo) {
        currentStatus = stInfo;
        renderConflictState(stInfo && stInfo.standaloneConflict);
        window.__AGY_PRISM_AVAILABLE__ = Boolean(stInfo.available);
        window.__AGY_PRISM_ENABLED__ = Boolean(stInfo.enabled);
        if (petsNote) {
          petsNote.style.display = (stInfo.available && stInfo.enabled && stInfo.running) ? 'flex' : 'none';
        }
        if (statusBadge) {
          if (!stInfo.available) {
            statusBadge.textContent = t('prismNotBundled');
            statusBadge.style.color = '#fca5a5';
          } else if (!stInfo.enabled) {
            statusBadge.textContent = t('prismStopped');
            statusBadge.style.color = '#fbbf24';
          } else if (stInfo.running) {
            statusBadge.textContent = t('prismRunning', { pid: stInfo.pid });
            statusBadge.style.color = '#86efac';
          } else {
            statusBadge.textContent = stInfo.nodeFound ? t('prismStopped') : t('prismNoNode');
            statusBadge.style.color = '#fca5a5';
          }
        }
        if (toggleBtn) {
          if (stInfo.enabled) {
            toggleBtn.textContent = t('prismDisable');
            toggleBtn.className = 'agy-st-btn agy-st-btn-danger';
          } else {
            toggleBtn.textContent = t('prismEnable');
            toggleBtn.className = 'agy-st-btn agy-st-btn-ready';
          }
        }

        const cfg = (stInfo && stInfo.config) || {};
        const METRIC_DEFS = [
          ['auto', t('pm_auto')],
          ['five', t('pm_five')],
          ['week', t('pm_week')],
          ['speed', t('pm_speed')],
          ['ttft', t('pm_ttft')],
          ['cache', t('pm_cache')],
          ['tokens', t('pm_tokens')],
          ['context', t('pm_context')]
        ];
        const METRIC_ORDER = METRIC_DEFS.map(([k]) => k);
        const getDefaultMetrics = (qMode) => (qMode === 'both' ? ['five', 'week', 'speed', 'cache', 'context'] : ['auto', 'speed', 'cache', 'context']);
        const parseMetrics = (raw, qMode) => {
          const tokens = String(raw || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
          const picked = METRIC_ORDER.filter((k) => tokens.includes(k));
          return picked.length ? picked : getDefaultMetrics(qMode);
        };
        let activeMetrics = parseMetrics(cfg.telemetryMetrics, cfg.telemetryQuotaMode);

        groupsEl.innerHTML = PRISM_GROUPS.map((grp, grpIdx) => `
          <details class="agy-st-accordion" ${grpIdx === 0 ? 'open' : ''}>
            <summary>
              <div>
                <div class="agy-st-sec-title">${escapeHtml(String(grp.title || '').replace(/^\d+\.\s*/, ''))}</div>
                <div class="agy-st-sec-sub">${escapeHtml(grp.desc)}</div>
              </div>
              <span class="agy-st-acc-chev">${CHEVRON_SVG}</span>
            </summary>
            <div class="agy-st-acc-body">
              <div class="agy-st-list" style="border-top: none; ${grp.hasTelemetryMetrics ? '' : 'border-bottom: none;'}">
                ${grp.items.map((item) => {
                  const rawVal = cfg[item.key];
                  if (item.type === 'bool' || item.type === 'onoff') {
                    const checked = item.type === 'bool'
                      ? (rawVal === true || rawVal === 'on')
                      : (rawVal === 'on' || rawVal === true);
                    return `
                      <div class="agy-st-row">
                        <div class="agy-st-row-info"><div class="agy-st-row-label">${escapeHtml(item.label)}</div></div>
                        <div class="agy-st-row-ctrl">${renderSwitchHtml('', checked, `data-key="${escapeHtml(item.key)}" data-kind="${item.type}"`, 'agy-prism-ctrl')}</div>
                      </div>
                    `;
                  }
                  return `
                    <div class="agy-st-row">
                      <div class="agy-st-row-info"><div class="agy-st-row-label">${escapeHtml(item.label)}</div></div>
                      <div class="agy-st-row-ctrl">
                        <select class="agy-prism-ctrl agy-st-select" data-key="${escapeHtml(item.key)}" data-kind="select">
                          ${item.options.map(([optVal, optLabel]) => `<option value="${escapeHtml(optVal)}" ${String(rawVal) === optVal ? 'selected' : ''}>${escapeHtml(optLabel)}</option>`).join('')}
                        </select>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
              ${grp.hasTelemetryMetrics ? `
                <div style="padding: 10px 0 8px;">
                  <div class="agy-st-sec-head" style="margin-bottom: 4px;">
                    <div>
                      <div class="agy-st-row-label">${t('prismMetricsTitle')}</div>
                      <div class="agy-st-row-sub">${t('prismMetricsDesc')}</div>
                    </div>
                    <button type="button" id="agy-prism-metrics-reset" class="agy-st-icon-btn" title="${t('btnDefault')}" aria-label="${t('btnDefault')}">${RESET_ICON_SVG}</button>
                  </div>
                  <div id="agy-prism-metrics-pills" class="agy-st-chips">
                    ${METRIC_DEFS.map(([mKey, mLabel]) => {
                      const isOn = activeMetrics.includes(mKey);
                      return `<button type="button" class="agy-prism-metric-chip agy-st-chip${isOn ? ' is-active' : ''}" data-metric="${mKey}" aria-pressed="${isOn ? 'true' : 'false'}">${escapeHtml(mLabel)}</button>`;
                    }).join('')}
                  </div>
                </div>
              ` : ''}
            </div>
          </details>
        `).join('');

        const syncMetricChipsUi = () => {
          groupsEl.querySelectorAll('.agy-prism-metric-chip').forEach((chip) => {
            const isOn = activeMetrics.includes(chip.dataset.metric);
            chip.setAttribute('aria-pressed', isOn ? 'true' : 'false');
            chip.classList.toggle('is-active', isOn);
          });
        };

        groupsEl.querySelectorAll('.agy-prism-metric-chip').forEach((chip) => {
          chip.addEventListener('click', () => {
            const mKey = chip.dataset.metric;
            if (!mKey) return;
            const set = new Set(activeMetrics);
            if (set.has(mKey)) {
              if (set.size <= 1) {
                setMsg(t('prismMetricsMinOne'), true);
                return;
              }
              set.delete(mKey);
            } else {
              set.add(mKey);
            }
            activeMetrics = METRIC_ORDER.filter((k) => set.has(k));
            const defs = getDefaultMetrics(currentStatus?.config?.telemetryQuotaMode);
            const isDefault = activeMetrics.length === defs.length && activeMetrics.every((k, idx) => k === defs[idx]);
            syncMetricChipsUi();
            patchPrism({ telemetryMetrics: isDefault ? '' : activeMetrics.join(',') });
          });
        });

        const metricsResetBtn = groupsEl.querySelector('#agy-prism-metrics-reset');
        if (metricsResetBtn) {
          metricsResetBtn.addEventListener('click', () => {
            activeMetrics = getDefaultMetrics(currentStatus?.config?.telemetryQuotaMode);
            syncMetricChipsUi();
            patchPrism({ telemetryMetrics: '' });
          });
        }

        groupsEl.querySelectorAll('.agy-prism-ctrl').forEach((ctrl) => {
          ctrl.addEventListener('change', () => {
            const key = ctrl.dataset.key;
            const kind = ctrl.dataset.kind;
            if (!key) return;
            let val;
            if (kind === 'bool') val = Boolean(ctrl.checked);
            else if (kind === 'onoff') val = ctrl.checked ? 'on' : 'off';
            else val = ctrl.value;
            patchPrism({ [key]: val });
          });
        });
      }

      async function loadPrismStatus() {
        try {
          const resp = await fetch(`${base}/prism_status`);
          if (!resp.ok) throw new Error('HTTP ' + resp.status);
          const data = await resp.json();
          if (document.body.contains(container)) {
            renderPrismState(data);
          }
        } catch (err) {
          if (statusBadge) statusBadge.textContent = t('prismNoStatus');
        }
      }

      async function sendPrismControl(action, label) {
        setMsg(t('prismActionBusy', { label }));
        try {
          const resp = await fetch(`${base}/prism_control`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action })
          });
          const data = await resp.json();
          if (!resp.ok || !data.ok) {
            setMsg(data.error || t('prismActionErr', { label }), true);
            return;
          }
          renderPrismState(data);
          setMsg(t('prismActionDone', { label }));
        } catch (err) {
          setMsg(t('prismErrConn'), true);
        }
      }

      if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
          const action = (currentStatus && currentStatus.enabled) ? 'disable' : 'enable';
          sendPrismControl(action, action === 'enable' ? t('prismEnable') : t('prismDisable'));
        });
      }
      if (restartBtn) {
        restartBtn.addEventListener('click', () => sendPrismControl('restart', t('prismRestart')));
      }
      if (resetBtn) {
        resetBtn.addEventListener('click', () => sendPrismControl('reset', t('prismReset')));
      }
      if (cleanBtn) {
        cleanBtn.addEventListener('click', async () => {
          cleanBtn.disabled = true;
          setMsg(t('prismCleaning'));
          try {
            const resp = await fetch(`${base}/prism_control`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ action: 'clean_standalone' })
            });
            const data = await resp.json();
            if (!resp.ok || !data.ok) {
              const errStr = String(data.error || '');
              setMsg(errStr.toLowerCase().includes('invalid action') ? t('prismCleanNeedRebuild') : (errStr || t('prismCleanErr')), true);
              return;
            }
            if (data.status) renderPrismState(data.status);
            const removed = Array.isArray(data.cleanup && data.cleanup.removed) ? data.cleanup.removed : [];
            setMsg(removed.length ? t('prismCleanedOk', { count: removed.length }) : t('prismCleanNone'));
          } catch (err) {
            setMsg(t('prismErrConn'), true);
          } finally {
            cleanBtn.disabled = false;
          }
        });
      }

      loadPrismStatus();
    })();
  }

  return openCustomThemeModal();
};
