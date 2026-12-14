# Antigravity Custom Theme × Obsidian Prism — Unified Rust Edition

<p align="center">
  <a href="#english"><b>🇬🇧 English</b></a> &nbsp;|&nbsp; <a href="#tieng-viet"><b>🇻🇳 Tiếng Việt</b></a>
</p>

![Antigravity Custom Theme × Obsidian Prism Preview](docs/demo.webp)

---

<a id="english"></a>

## 🇬🇧 English

An **All-in-One Unified Edition (Rust + Obsidian Prism v1.0.9, GPL-3.0)** for **Google Antigravity**, with zero modifications to the core installation file (`app.asar`). All services run under a single centralized lifecycle managed by **`agy-theme.exe`**.

### Key Features

- **Direct Steam Wallpaper Engine (Zero-Config):**
  - The Rust daemon automatically scans Steam Workshop (`431960` via `libraryfolders.vdf` or common drives) and streams `.mp4` / `.webm` videos smoothly over HTTP `206 Range`.
  - Select and play directly in **`Alt + Shift + T` → `Wallpaper` tab**, with full support for **Dim**, **Sidebar / Composer Opacity (`0–100%`)**, and **Wallpaper Fit (`Cover & Center` / `Contain`)** — completely static with no mouse-parallax wobble.
- **Original Obsidian Prism 4 Pets + 3 Mini Crabs (`engine/prism-mascot-rig.js`):**
  - Includes all 4 pixel pets (**Clawd**, **Cat**, **Dragon**, **Whale**) + **3 Mini Crabs** (**Cowboy**, **Shades**, **Wizard**) running directly on the chat composer without requiring Node.js or the Obsidian Prism daemon.
  - Supports **Click** to poke, **Drag & Drop**, **Stacking**, and live reactions while typing or when AI is responding.
  - Switch modes between **4 Pets + 3 Mini Crabs / 4 Pets / 3 Mini Crabs / 1 Crab / Off** in the **`Chat & Pets`** tab.
- **GPU-Composited Chat LED Border:**
  - Smooth `conic-gradient` LED border animated around the entire chat composer via the GPU compositor (`transform: rotate`) with zero main-thread lag; supports **Prism RGB** or **Follow Theme**.
- **5-Tab Custom Theme Studio (`Alt + Shift + T`) & 4-Language UI (`en` default, `vi`, `zh-CN`, `ja`):**
  1. **`Wallpaper`:** Toggle wallpaper, Static Image / Live Video, upload custom media, `Dim`, `Blur`, `Sidebar Opacity`, `Composer Opacity`, `Wallpaper Fit`, **Steam Wallpaper Engine**, and **Theme Presets**.
  2. **`Chat & Pets`:** Configure **Pet** mode, **LED Border**, **Composer Style**, **User Chat Bubble**, and **Chat Avatars**.
  3. **`Intro & Voice`:** Toggle **Boot Intro**, **Intro Voice (Tawa Voice)**, **Sketch → Color Reveal**, **Custom Greeting**, and **Task Done Voice**.
  4. **`Obsidian Prism`:** Master and per-feature toggles for the trimmed **Obsidian Prism v1.0.9** suite (Palette, Motion, Mascot, 512K Telemetry Vial & 5h/Weekly Quota with individual `telemetryMetrics` chips, Reasoning Effort Slider, `homeLayout` stats panel, Omni File Viewer, Inline Diff, Context Guard, etc.) directly inside Studio.
  5. **`System`:** Studio UI Language (`en`, `vi`, `zh-CN`, `ja`), `Export JSON`, `Apply JSON`, and `Reset All`.
- **RAM / CPU Optimizations:**
  - Automatically pauses background video when the window loses focus (blur), applies a Node heap cap for the sidecar, uses `0 :has()` selectors, and avoids expensive live CSS blur rules.
- **1-Click Updates from GitHub:**
  - Click **`Check Updates`** / **`Update Now`** in the top-right corner of Studio, or run `.\scripts\update-win.ps1`.

### System Requirements

- **Antigravity** with CDP debugging port support (`--remote-debugging-port=0` — configured automatically by the installer if missing).
- **Node.js (>= 22):** Used to run the integrated **Obsidian Prism** sidecar in `obsidian-prism/` (if Obsidian Prism is disabled, the Rust core + wallpaper/LED/Pets continue running independently).
- **Windows / macOS / Linux:** Rust toolchain (`cargo`) if building from source.

### Quick Install (1 Step)

#### Windows

> [!WARNING]
> **Already installed standalone Obsidian Prism?** This Unified Edition already bundles Obsidian Prism inside `obsidian-prism/`. Running both at the same time causes screen flickering and chat box glitches. `.\agy-theme.bat install` now cleans up conflicting standalone Obsidian Prism automatically — or run `.\agy-theme.bat clean-prism` (or **Studio → `Obsidian Prism` → Remove Standalone Prism**), then **restart Antigravity completely**.

- **Option 1 (Recommended — no Rust required):** Download **`antigravity-custom-theme-vX.Y.Z-win-x64.zip`** (latest release) from [GitHub Releases](https://github.com/haikamap/antigravity-prism-hybrid-theme/releases), extract it, open PowerShell in the extracted folder, and run:
  ```powershell
  .\agy-theme.bat install
  ```
- **Option 2 (Clone from source — requires Rust `cargo`):**
  ```powershell
  git clone https://github.com/haikamap/antigravity-prism-hybrid-theme.git
  cd antigravity-prism-hybrid-theme
  .\agy-theme.bat install
  ```
  *(Or run `powershell -ExecutionPolicy Bypass -File ".\scripts\install-win.ps1"`)*

#### macOS / Linux

```bash
cargo build --release
./target/release/agy-theme build
bash scripts/install-unix.sh install
```

### Shortcuts & Verification

- **`Alt + Shift + T`** (or the **Custom theme** button on the left sidebar): Open/close **Custom Theme Studio**.

Check daemon status and live CDP verification on Windows:

```powershell
.\target\release\agy-theme.exe status
.\target\release\agy-theme.exe verify
```

A healthy `verify` run reports `PASS` with `themeActive: true`, `hasSelectorCount: 0`, `hasLiveBlurRule: false`, `settingsTriggerPresent: true`, and `composerPresent: true`.

### Updating

- **1-Click Update inside Antigravity (`Alt + Shift + T`):** Click **`Check Updates`** in the top-right corner → **`Update Now`**.
- **Update via CLI on Windows:**
  ```powershell
  powershell -ExecutionPolicy Bypass -File ".\scripts\update-win.ps1"
  ```
  Or:
  ```powershell
  .\agy-theme.bat update
  ```

### Uninstalling

Stop the daemon, remove Task Scheduler / LaunchAgent / systemd entries, and restore a clean DOM:

```powershell
.\target\release\agy-theme.exe uninstall
```

### Credits & License

- Released under **GNU GPL-3.0** — see [LICENSE](LICENSE) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for full details.
- Integrates the **4 Pets + 3 Mini Crabs** module (`engine/prism-mascot-rig.js`) and trimmed **Obsidian Prism v1.0.9** suite (`obsidian-prism/`) from [RMvdesi/obsidian-prism](https://github.com/RMvdesi/obsidian-prism) (**GPL-3.0**).
- Rust daemon core, Media Server, Boot HUD, Sketch Reveal, and Custom Theme Studio are built upon [furinamikuvn/antigravity-custom-theme-mod](https://github.com/furinamikuvn/antigravity-custom-theme-mod) (**MIT**) and [giakiet22102006/antigravity-custom-theme-skill](https://github.com/giakiet22102006/antigravity-custom-theme-skill) (**MIT**).

### Project Structure

```text
.
├── src/                                  # Rust source (agy-theme CLI, daemon, HTTP 206, Steam scanner)
├── engine/
│   ├── core.js                           # Runtime UI (0 :has(), 0 live blur, GPU LED, Alt+Shift+T)
│   ├── studio.js                         # Lazy-loaded Custom Theme Studio (5 tabs + 4-language i18n + Steam picker)
│   ├── pets.js                           # Bridge attaching the mascot rig to the chat composer
│   ├── prism-mascot-rig.js               # Original 4 Pets + 3 Mini Crabs from Obsidian Prism (GPL-3.0)
│   ├── boot.js                           # Lazy-loaded Boot HUD intro
│   └── reveal.js                         # Lazy-loaded Sketch Reveal
├── obsidian-prism/                       # Trimmed Obsidian Prism v1.0.9 sidecar (GPL-3.0)
├── scripts/
│   ├── install-win.ps1                   # Windows Rust engine installer wrapper
│   ├── update-win.ps1                    # Windows updater & daemon rebuild script
│   └── install-unix.sh                   # macOS / Linux Rust engine installer wrapper
├── themes/                               # Default presets, assets, and user_media
├── docs/                                 # Documentation and preview assets
├── tests/                                # Rust integration tests
├── agy-theme.bat                         # Interactive Windows launcher
├── Cargo.toml
└── LICENSE                               # GNU GPL-3.0 license
```

---

<a id="tieng-viet"></a>

## 🇻🇳 Tiếng Việt

> [🇬🇧 Read in English](#english)

Phiên bản **All-in-One tích hợp đầy đủ (Unified Rust + Obsidian Prism v1.0.9 Edition, GPL-3.0)** cho **Google Antigravity**, không chỉnh sửa tệp cài đặt gốc (`app.asar`). Mọi dịch vụ đều được quản lý tập trung qua duy nhất **`agy-theme.exe`**.

### Tính năng nổi bật

- **Steam Wallpaper Engine tích hợp trực tiếp (Zero-Config):**
  - Rust daemon tự động dò thư mục Steam Workshop (`431960` qua `libraryfolders.vdf` hoặc các ổ đĩa phổ biến) và stream video `.mp4` / `.webm` qua HTTP `206 Range` siêu mượt.
  - Chọn phát trực tiếp ngay trong **`Alt + Shift + T` → Tab `Hình nền`**, hỗ trợ đầy đủ thanh **Độ tối (Dim)**, **Độ đục Sidebar / Khung chat (`0–100%`)**, **Canh tỉ lệ (`Phủ kín & căn giữa` / `Hiện trọn khung`)**, đứng im hoàn toàn không bị lắc theo chuột.
- **Bộ 4 Pet + 3 Cua mini gốc của Obsidian Prism (`engine/prism-mascot-rig.js`):**
  - Đầy đủ 4 bé pixel pet (**Clawd**, **Cat**, **Dragon**, **Whale**) + **3 Cua mini** (**Cowboy**, **Shades**, **Wizard**) chạy trực tiếp trên thanh chat mà không cần cài Node.js hay daemon Obsidian Prism.
  - Hỗ trợ **Click** chọc, **Kéo thả**, **Chồng lên nhau**, phản ứng khi bạn gõ phím hoặc khi AI đang trả lời.
  - Tùy chọn chế độ **4 Pet + 3 Cua mini / 4 Pet / 3 Cua mini / 1 Cua / Tắt** trong Tab **`Khung chat & Pet`**.
- **Viền LED Thanh chat thuần GPU:**
  - Dải LED `conic-gradient` quay mượt quanh toàn bộ khung nhập chat bằng GPU compositor (`transform: rotate`), không gây lag main-thread, hỗ trợ **Prism RGB** hoặc **Theo màu Theme**.
- **Bảng Custom Theme Studio 5 Tab (`Alt + Shift + T`) & Giao diện 4 ngôn ngữ (`en` mặc định, `vi`, `zh-CN`, `ja`):**
  1. **`Hình nền`:** Bật/tắt nền, Ảnh tĩnh / Video động, upload ảnh/video, `Dim`, `Blur`, `Độ đục Sidebar`, `Độ đục Khung chat`, `Canh tỉ lệ nền`, **Steam Wallpaper Engine**, và **Theme Presets**.
  2. **`Khung chat & Pet`:** Chọn chế độ **Pet**, **Viền LED**, **Composer Style**, **User Chat Bubble**, và **Chat Avatars**.
  3. **`Intro & Voice`:** Bật/tắt **Boot Intro**, **Giọng nói Intro (Tawa Voice)**, **Vẽ nét → Loang màu**, **Câu chào Custom**, và **Voice báo xong Task**.
  4. **`Obsidian Prism`:** Bật/tắt toàn bộ hoặc từng tính năng đã tinh gọn của **Obsidian Prism v1.0.9** (Palette, Motion, Mascot, Telemetry 512K & Quota 5h/Tuần kèm từng chip `telemetryMetrics`, Effort Slider, bảng thống kê `homeLayout`, Omni Viewer, Inline Diff, Context Guard...) ngay trong Studio.
  5. **`Hệ thống`:** Ngôn ngữ giao diện Studio (`en`, `vi`, `zh-CN`, `ja`), `Export JSON`, `Apply JSON`, và `Reset All`.
- **Tối ưu RAM / CPU:**
  - Tự động tạm dừng video nền khi cửa sổ mất tiêu điểm (blur), giới hạn Node heap cho sidecar, `0 :has()` selector và không dùng live CSS blur.
- **Cập nhật 1-click từ GitHub:**
  - Nút **`Kiểm tra cập nhật`** / **`Cập nhật ngay`** ở góc trên phải bảng Studio, hoặc chạy `.\scripts\update-win.ps1`.

### Yêu cầu hệ thống

- **Antigravity** hỗ trợ cổng gỡ lỗi CDP (`--remote-debugging-port=0` — trình cài đặt tự cấu hình nếu thiếu).
- **Node.js (>= 22):** Dùng để chạy sidecar **Obsidian Prism** tích hợp trong `obsidian-prism/` (nếu tắt Obsidian Prism, phần lõi Rust + hình nền/LED/Pet vẫn chạy độc lập).
- **Windows / macOS / Linux:** Rust toolchain (`cargo`) nếu tự biên dịch từ mã nguồn.

### Hướng dẫn cài đặt (1 bước)

#### Windows

> [!WARNING]
> **Máy đã từng cài Obsidian Prism bản rời?** Bản Unified này đã tích hợp sẵn Obsidian Prism bên trong. Nếu chạy song song 2 bản sẽ gây chớp tắt màn hình và lỗi khung chat. Lệnh `.\agy-theme.bat install` sẽ tự động gỡ bản Prism rời bị xung đột — hoặc bạn có thể chạy `.\agy-theme.bat clean-prism` (hay bấm **Xóa Prism độc lập** trong **Studio → tab `Obsidian Prism`**), rồi **tắt hẳn và mở lại Antigravity**.

- **Cách 1 (Khuyên dùng — không cần cài Rust):** Tải file **`antigravity-custom-theme-vX.Y.Z-win-x64.zip`** (bản mới nhất) tại [GitHub Releases](https://github.com/haikamap/antigravity-prism-hybrid-theme/releases), giải nén, mở PowerShell tại thư mục vừa giải nén và chạy:
  ```powershell
  .\agy-theme.bat install
  ```
- **Cách 2 (Clone từ mã nguồn — cần Rust `cargo`):**
  ```powershell
  git clone https://github.com/haikamap/antigravity-prism-hybrid-theme.git
  cd antigravity-prism-hybrid-theme
  .\agy-theme.bat install
  ```
  *(Hoặc `powershell -ExecutionPolicy Bypass -File ".\scripts\install-win.ps1"`)*

#### macOS / Linux

```bash
cargo build --release
./target/release/agy-theme build
bash scripts/install-unix.sh install
```

### Phím tắt & Kiểm tra hoạt động

- **`Alt + Shift + T`** (hoặc nút **Custom theme** ở thanh bên trái): Mở/đóng **Custom Theme Studio**.

Kiểm tra nhanh trạng thái daemon và live CDP trên Windows:

```powershell
.\target\release\agy-theme.exe status
.\target\release\agy-theme.exe verify
```

Kết quả đạt chuẩn của `verify` sẽ báo `PASS` với `themeActive: true`, `hasSelectorCount: 0`, `hasLiveBlurRule: false`, `settingsTriggerPresent: true` và `composerPresent: true`.

### Cập nhật phiên bản mới

- **Cập nhật 1-click trong Antigravity (`Alt + Shift + T`):** Bấm **`Kiểm tra cập nhật`** ở góc trên phải → **`Cập nhật ngay`**.
- **Cập nhật bằng lệnh trên Windows:**
  ```powershell
  powershell -ExecutionPolicy Bypass -File ".\scripts\update-win.ps1"
  ```
  Hoặc:
  ```powershell
  .\agy-theme.bat update
  ```

### Gỡ cài đặt

Dừng daemon, gỡ Task Scheduler / LaunchAgent / systemd và khôi phục DOM sạch sẽ:

```powershell
.\target\release\agy-theme.exe uninstall
```

### Ghi nhận nguồn & Giấy phép

- Dự án này phát hành theo giấy phép **GNU GPL-3.0** — xem chi tiết trong [LICENSE](LICENSE) và [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
- Tích hợp module **4 Pets + 3 Mini Crabs** (`engine/prism-mascot-rig.js`) và bộ **Obsidian Prism v1.0.9** đã tinh gọn (`obsidian-prism/`) từ [RMvdesi/obsidian-prism](https://github.com/RMvdesi/obsidian-prism) (giấy phép **GPL-3.0**).
- Lõi Rust daemon, Media Server, Boot HUD, Sketch Reveal và Custom Theme Studio được phát triển từ [furinamikuvn/antigravity-custom-theme-mod](https://github.com/furinamikuvn/antigravity-custom-theme-mod) (giấy phép **MIT**) và [giakiet22102006/antigravity-custom-theme-skill](https://github.com/giakiet22102006/antigravity-custom-theme-skill) (giấy phép **MIT**).

### Cấu trúc thư mục

```text
.
├── src/                                  # Mã nguồn Rust (agy-theme CLI, daemon, HTTP 206, Steam scanner)
├── engine/
│   ├── core.js                           # Runtime UI (0 :has(), 0 live blur, GPU LED, Alt+Shift+T)
│   ├── studio.js                         # Lazy-loaded Custom Theme Studio (5 tab + 4 ngôn ngữ + Steam picker)
│   ├── pets.js                           # Bridge gắn bộ Pet gốc lên thanh chat
│   ├── prism-mascot-rig.js               # Bộ 4 Pet + 3 Cua mini từ Obsidian Prism (GPL-3.0)
│   ├── boot.js                           # Lazy-loaded Boot HUD intro
│   └── reveal.js                         # Lazy-loaded Sketch Reveal
├── obsidian-prism/                       # Sidecar Obsidian Prism v1.0.9 đã tinh gọn (GPL-3.0)
├── scripts/
│   ├── install-win.ps1                   # Wrapper cài Rust engine trên Windows
│   ├── update-win.ps1                    # Script cập nhật & build lại daemon trên Windows
│   └── install-unix.sh                   # Wrapper cài Rust engine trên macOS / Linux
├── themes/                               # Preset mặc định, assets và user_media
├── docs/                                 # Tài liệu và ảnh minh họa
├── tests/                                # Integration tests Rust
├── agy-theme.bat                         # Launcher tương tác trên Windows
├── Cargo.toml
└── LICENSE                               # Giấy phép GNU GPL-3.0
```
