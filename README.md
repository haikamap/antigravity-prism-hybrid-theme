# Antigravity Custom Theme × Obsidian Prism — Unified Rust Edition

> **English Summary:** A unified, single-lifecycle theme & optical UI suite for **Google Antigravity** combining **Antigravity Custom Theme (Rust)** with a trimmed **Obsidian Prism v1.0.9** suite (`obsidian-prism/`, GPL-3.0) managed directly by `agy-theme.exe`. Includes native **Steam Wallpaper Engine** video streaming (`/steam_wallpapers` + HTTP 206 Range), **Obsidian Prism** (4 Pets + 3 Mini Crabs, 512K Telemetry Vial & 5h/Weekly Quota with `telemetryMetrics` toggles, Reasoning Effort Slider, Omni File Viewer, Inline Diff, and `homeLayout` toggle), GPU-composited chat **LED border**, independent **Sidebar & Composer Opacity (`0–100%`)**, RAM/CPU optimizations (video auto-pause on blur, Node heap cap), and a 5-tab **Custom Theme Studio (`Alt + Shift + T`)**.

Phiên bản **All-in-One tích hợp đầy đủ (Unified Rust + Obsidian Prism Edition)** cho **Google Antigravity**, không chỉnh sửa tệp cài đặt gốc (`app.asar`). Mọi dịch vụ đều được quản lý tập trung qua duy nhất **`agy-theme.exe`**.

![Minh họa giao diện Antigravity Custom Theme](docs/demo.webp)

---

## Tính năng nổi bật

- **Steam Wallpaper Engine tích hợp trực tiếp (Zero-Config):**
  - Rust daemon tự động dò thư mục Steam Workshop (`431960` qua `libraryfolders.vdf` hoặc các ổ đĩa phổ biến) và stream video `.mp4` / `.webm` qua HTTP `Range 206` siêu mượt.
  - Chọn phát trực tiếp ngay trong **Alt + Shift + T → Tab `Hình nền`**, hỗ trợ đầy đủ thanh **Độ tối (Dim)**, **Độ đục Sidebar / Khung chat**, **Canh tỉ lệ (`Phủ kín` / `Hiện trọn khung`)**, đứng im hoàn toàn không bị lắc theo chuột.
- **Bộ 4 Pet + 3 Cua mini gốc của Obsidian Prism (`engine/prism-mascot-rig.js`):**
  - Đầy đủ 4 bé pixel pet (**Clawd**, **Cat**, **Dragon**, **Whale**) + **3 Cua mini** (**Cowboy**, **Shades**, **Wizard**) chạy trực tiếp trên thanh chat mà không cần cài Node.js hay daemon Obsidian Prism.
  - Hỗ trợ **Click** chọc, **Kéo thả**, **Chồng lên nhau**, phản ứng khi bạn gõ phím hoặc khi AI đang trả lời.
  - Tùy chọn chế độ **4 Pet + 3 Cua mini / 4 Pet / 3 Cua mini / 1 Cua / Tắt** trong Tab **`Khung chat & Pet`**.
- **Viền LED Thanh chat thuần GPU:**
  - Dải LED `conic-gradient` quay mượt quanh toàn bộ khung nhập chat bằng GPU compositor (`transform: rotate`), không gây lag main-thread, hỗ trợ **Prism RGB** hoặc **Theo màu Theme**.
- **Bảng Custom Theme Studio 5 Tab (`Alt + Shift + T`):**
  1. **Hình nền:** Bật/tắt nền, Ảnh tĩnh / Video động, upload ảnh/video, `Dim`, `Blur`, `Độ đục Sidebar`, `Độ đục Khung chat`, `Canh tỉ lệ nền`, **Steam Wallpaper Engine**, và **Theme Presets**.
  2. **Khung chat & Pet:** Chọn chế độ **Pet**, **Viền LED**, **Composer Style**, **User Chat Bubble**, và **Chat Avatars**.
  3. **Intro & Voice:** Bật/tắt **Boot Intro**, **Giọng nói Intro (Tawa Voice)**, **Vẽ nét → Loang màu**, **Câu chào Custom**, và **Voice báo xong Task**.
  4. **Obsidian Prism:** Bật/tắt toàn bộ hoặc từng tính năng đã tinh gọn của **Obsidian Prism v1.0.9** (Palette, Motion, Mascot, Telemetry 512K & Quota 5h/Tuần kèm từng chip `telemetryMetrics`, Effort Slider, bảng thống kê `homeLayout`, Omni Viewer, Inline Diff, Context Guard...) ngay trong Studio.
  5. **Hệ thống:** `Export JSON`, `Apply JSON`, và `Reset All`.
- **Cập nhật 1-click từ GitHub:** Nút **`Kiểm tra cập nhật`** / **`Cập nhật ngay`** ở góc trên phải bảng Studio, hoặc chạy `.\scripts\update-win.ps1`.

---

## Yêu cầu hệ thống

- **Antigravity** hỗ trợ cổng gỡ lỗi CDP (`--remote-debugging-port=0` — trình cài đặt tự cấu hình nếu thiếu).
- **Node.js (>= 22):** Dùng để chạy sidecar **Obsidian Prism** tích hợp trong `obsidian-prism/` (nếu tắt Obsidian Prism, phần lõi Rust + hình nền/LED/Pet vẫn chạy độc lập).
- **Windows / macOS / Linux:** Rust toolchain (`cargo`) nếu tự biên dịch từ mã nguồn.

---

## Hướng dẫn cài đặt (1 bước)

### Windows

- **Cách 1 (Khuyên dùng — không cần cài Rust):** Tải file **`antigravity-custom-theme-v2.0.0-win-x64.zip`** tại [GitHub Releases](https://github.com/haikamap/antigravity-prism-hybrid-theme/releases), giải nén, mở PowerShell tại thư mục vừa giải nén và chạy:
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

### macOS / Linux
```bash
cargo build --release
./target/release/agy-theme build
bash scripts/install-unix.sh install
```

---

## Phím tắt & Kiểm tra hoạt động

- **`Alt + Shift + T`** (hoặc nút **Custom theme** ở thanh bên trái): Mở/đóng **Custom Theme Studio**.

Kiểm tra nhanh trạng thái daemon và live CDP trên Windows:

```powershell
.\target\release\agy-theme.exe status
.\target\release\agy-theme.exe verify
```

Kết quả đạt chuẩn của `verify` sẽ báo `PASS` với `themeActive: true`, `hasSelectorCount: 0`, `hasLiveBlurRule: false`, `settingsTriggerPresent: true` và `composerPresent: true`.

---

## Cập nhật phiên bản mới

- **Cập nhật 1-click trong Antigravity (`Alt + Shift + T`):** Bấm **`Kiểm tra cập nhật`** ở góc trên phải → **`Cập nhật ngay`**.
- **Cập nhật bằng lệnh trên Windows:**
  ```powershell
  powershell -ExecutionPolicy Bypass -File ".\scripts\update-win.ps1"
  ```
  Hoặc:
  ```powershell
  .\agy-theme.bat update
  ```

---

## Gỡ cài đặt

Dừng daemon, gỡ Task Scheduler / LaunchAgent / systemd và khôi phục DOM sạch sẽ:
```powershell
.\target\release\agy-theme.exe uninstall
```

---

## Ghi nhận nguồn & Giấy phép (Credits & License)

- Dự án này phát hành theo giấy phép **GNU GPL-3.0** — xem chi tiết trong [LICENSE](LICENSE) và [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
- Tích hợp module **4 Pets + 3 Mini Crabs** (`engine/prism-mascot-rig.js`) từ [RMvdesi/obsidian-prism](https://github.com/RMvdesi/obsidian-prism) (giấy phép **GPL-3.0**).
- Lõi Rust daemon, Media Server, Boot HUD, Sketch Reveal và Custom Theme Studio được phát triển từ [furinamikuvn/antigravity-custom-theme-mod](https://github.com/furinamikuvn/antigravity-custom-theme-mod) (giấy phép **MIT**) và [giakiet22102006/antigravity-custom-theme-skill](https://github.com/giakiet22102006/antigravity-custom-theme-skill) (giấy phép **MIT**).

---

## Cấu trúc thư mục

```text
.
├── src/                                  # Mã nguồn Rust (agy-theme CLI, daemon, HTTP 206, Steam scanner)
├── engine/
│   ├── core.js                           # Runtime UI (0 :has(), 0 live blur, GPU LED, Alt+Shift+T)
│   ├── studio.js                         # Lazy-loaded Custom Theme Studio (4 tab + Steam picker)
│   ├── pets.js                           # Bridge gắn bộ Pet gốc lên thanh chat
│   ├── prism-mascot-rig.js               # Bộ 4 Pet + 3 Cua mini từ Obsidian Prism (GPL-3.0)
│   ├── boot.js                           # Lazy-loaded Boot HUD intro
│   └── reveal.js                         # Lazy-loaded Sketch Reveal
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
