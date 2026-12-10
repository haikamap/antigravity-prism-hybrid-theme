# Antigravity Prism Hybrid Theme (Rust Edition)

> **English Summary:** A hybrid theme setup for **Google Antigravity** combining a lightweight native Rust live-wallpaper engine (`~1.5–2 MB RAM`) with full **Obsidian Prism** compatibility (`quad-minis` interactive pets, 512K Context Vial, 3D Periodic Model Picker). Includes independent **Sidebar Opacity (`0–100%`)** & **Composer Opacity (`0–100%`)** sliders, per-section **Default** reset buttons, **`Alt + Shift + T`** global shortcut, and a 1-command Windows installer (`scripts/install-hybrid-win.ps1`).

Phiên bản tùy biến giao diện kết hợp (**Hybrid Edition**) cho **Google Antigravity**, không can thiệp vào tệp cài đặt gốc (`app.asar`) của ứng dụng. Dự án kết hợp thế mạnh của 2 lớp chạy song song:

1. **Lớp nền Rust Custom Theme Engine (`~1.5–2 MB` RAM):** Quản lý hình nền tĩnh/video động (Lazy HTTP), hiệu ứng kính mờ pre-bake, Boot HUD, Sketch Reveal, câu chào tùy chỉnh, âm thanh báo hoàn thành tác vụ và bảng cài đặt Studio.
2. **Lớp tương thích [Obsidian Prism](https://github.com/RMvdesi/obsidian-prism) (cài tách biệt từ upstream):** Mang lại 4 pixel pet tương tác (`quad-minis`), bình nước 512K Context Vial, bàn phím chọn model 3D, thanh mức suy nghĩ (effort slider) và bố cục trang chủ Studio.

![Minh họa giao diện Antigravity Custom Theme](docs/demo.webp)

---

## Điểm nâng cấp nổi bật trong bản Hybrid

- **Tương thích hoàn chỉnh với Obsidian Prism & Auto-Yield không xung đột GPU:**
  - Thiết lập sẵn cấu hình `"palette": "host"` trong [`presets/obsidian-prism.hybrid.json`](presets/obsidian-prism.hybrid.json) để lớp nền của Prism không che mất hình nền ảnh/video động, đồng thời chỉ ẩn tab `ai` trùng lặp trên Prism Dock và giữ nguyên tab `wallpaper`.
  - **Auto-Yield thông minh:** Khi bạn bật hình nền hoặc **Steam Wallpaper Engine** trong Obsidian Prism (`data-ag-prism-wallpaper="on"`), Custom Theme Mod tự động ẩn lớp nền riêng và giải phóng decoder `<video>` (0 xung đột GPU/lớp nền), trong khi vẫn giữ nguyên thanh trượt **Độ đục Sidebar / Khung chat**, 4 con pet và Boot Intro.
  - Làm trong suốt các vùng chứa `[data-ag-cs-conv-seat="1"]`, `[data-ag-cs-home-sheet="1"]` và `.agy-sheet` (tránh browser hole).
  - Bổ sung `overflow: visible !important` cho khung chat (`.surface-composer`, `.surface-composer-card`) để 4 con pet phía trên khung nhập không bị cắt đầu.
- **Thanh trượt độ đục độc lập (`0–100%`) & `#root` specificity:**
  - **Độ đục Sidebar (`0–100%`)** và **Độ đục Khung chat (`0–100%`)** trong Custom Theme Studio, ghi đè sạch các rule của Obsidian Prism thông qua selector `#root`, lưu bền vững vào `localStorage` và hỗ trợ Export/Import JSON.
- **Nút `Mặc định` cho từng mục:** Cả 6 mục trong Custom Theme Studio (Hình nền, Hiệu ứng & Âm thanh, Ảnh đại diện, Bong bóng chat, Khung nhập liệu, Theme Presets) đều có nút **Mặc định** riêng.
- **Phím tắt toàn cục `Alt + Shift + T` & đa ngôn ngữ UI:** Mở/đóng nhanh Custom Theme Studio từ bất kỳ đâu; nút mở bảng cài đặt nhận diện đúng cả giao diện tiếng Anh lẫn tiếng Việt (`Appearance` / `Giao diện`).
- **Bảng điều khiển gộp 1-trong-1 (`Alt + Shift + T`):** Gộp luôn các tùy chỉnh hay dùng của **Obsidian Prism** (chọn chế độ **Pet**, **Bàn phím 3D / Bảng 2D**, **Mức chuyển động**, **Bình 512K & Quota**, **Thanh mức suy nghĩ**, **Cảnh báo RAM / DB Guard**, **Tự nén Context**, **Con trỏ mượt**) vào chung 1 bảng Custom Theme Studio — kèm tùy chọn **ẩn các nút Prism thừa trên thanh tiêu đề** để giao diện gọn gàng như 1 bộ theme duy nhất.
- **Tách riêng bật/tắt Intro & Giọng nói Intro:** Trong Custom Theme Studio (`Alt + Shift + T`), có công tắc riêng cho **Bật Intro khởi động (`Boot Intro`)** và **Giọng nói Intro (`Tawa Voice`)** để bạn bật/tắt màn hình khởi động hoặc giữ hình intro mà tắt tiếng độc lập.
- **Ẩn huy hiệu `.ag-pp-mini-keycap` (`0·1H` / `10Ne`):** Giữ thanh chọn model gọn gàng hơn.

---

## Yêu cầu hệ thống

- **Antigravity** hỗ trợ cổng gỡ lỗi CDP (`DevToolsActivePort` — trình cài đặt tự gắn `--remote-debugging-port=0` vào shortcut nếu thiếu).
- **Windows (khuyến nghị):** Rust toolchain (`cargo`) để tự biên dịch lần đầu (nếu chưa có `target/release/`), cùng `git` và `Node.js >= 22` nếu muốn script tự cài luôn Obsidian Prism (hoặc cài Obsidian Prism bằng bộ `.exe` chính thức trước rồi chạy với `-SkipPrismInstall`).
- **macOS / Linux:** Rust toolchain (`cargo`) và `Node.js >= 22` (cho Obsidian Prism).

---

## Hướng dẫn cài đặt

### Cách 1: Cài nhanh Hybrid trọn bộ trên Windows (1 lệnh)

Mở PowerShell tại thư mục gốc của repo và chạy:

```powershell
powershell -ExecutionPolicy Bypass -File ".\scripts\install-hybrid-win.ps1"
```

Script sẽ tự động thực hiện 4 bước:
1. Kiểm tra và cài đặt **Obsidian Prism** từ upstream (`RMvdesi/obsidian-prism`) nếu chưa có.
2. Sao lưu `config.json` cũ (nếu có) thành `config.json.pre-hybrid.bak` và áp dụng [`presets/obsidian-prism.hybrid.json`](presets/obsidian-prism.hybrid.json).
3. Biên dịch & khởi động daemon Rust (`scripts/install-win.ps1`), đăng ký Task Scheduler tự chạy khi đăng nhập.
4. Kiểm tra kết nối live CDP (`agy-theme.exe verify`).

> **Nếu bạn đã cài Obsidian Prism sẵn** (ví dụ qua bản `.exe` trên Releases và không cài Node.js), hãy chạy với cờ `-SkipPrismInstall`:
> ```powershell
> powershell -ExecutionPolicy Bypass -File ".\scripts\install-hybrid-win.ps1" -SkipPrismInstall
> ```

### Cách 2: Chỉ dùng Rust Custom Theme Engine (không kèm Obsidian Prism)

Chạy trực tiếp **`agy-theme.bat`** hoặc dùng PowerShell:

```powershell
.\agy-theme.bat install
```

### Cách 3: Cài thủ công trên macOS / Linux

1. Cài đặt **Obsidian Prism** theo hướng dẫn tại [RMvdesi/obsidian-prism](https://github.com/RMvdesi/obsidian-prism).
2. Hợp nhất nội dung trong [`presets/obsidian-prism.hybrid.json`](presets/obsidian-prism.hybrid.json) vào `~/.gemini/config/plugins/obsidian-prism/config.json`.
3. Biên dịch và cài daemon Rust:
   ```bash
   cargo build --release
   ./target/release/agy-theme build
   bash scripts/install-unix.sh install
   ```

---

## Phím tắt & Kiểm tra hoạt động

- **`Alt + Shift + T`** (hoặc nút **Custom theme** ở thanh bên trái): Mở Custom Theme Studio (chọn ảnh/video nền, độ tối, độ đục Sidebar/Khung chat, Boot HUD, âm thanh, hoặc bấm nhanh **Steam Wallpaper Engine**).
- **`Alt + Shift + P`** (hoặc biểu tượng **Prism Dock** góc trên phải): Mở bảng Obsidian Prism (4 con pet, Context Vial 512K, bàn phím 3D, **Wallpaper / Steam Wallpaper Engine**, hiệu ứng chuyển động).

### Dùng hình nền từ Steam Wallpaper Engine (Video & Live Scene)

Nếu máy bạn có cài **Steam Wallpaper Engine** (thư mục workshop `steamapps\workshop\content\431960`):
1. Mở **`Alt + Shift + P` → tab `Wallpaper`** (hoặc bấm nút **`Steam Wallpaper Engine`** trong bảng `Alt + Shift + T`).
2. Chọn mục **Steam / Scene**:
   - Hình nền loại **Video (`.mp4`)** dùng trực tiếp được ngay.
   - Hình nền loại **Live Scene (`.pkg` / `scene.json`)** chạy qua **Official DLC `wallpaper-scene-engine`** ngay trong tab `Wallpaper` của Obsidian Prism.
3. Khi bạn bật bất kỳ hình nền nào từ Obsidian Prism, **Custom Theme Mod tự nhường quyền hiển thị** (`Auto-Yield`) và tạm giải phóng video decoder để tiết kiệm GPU, đồng thời vẫn giữ nguyên độ trong suốt Sidebar/Khung chat. Khi tắt wallpaper bên Prism, hình nền Rust mặc định tự hoạt động lại bình thường.

Kiểm tra nhanh trạng thái daemon và live CDP trên Windows:

```powershell
.\target\release\agy-theme.exe status
.\target\release\agy-theme.exe verify
```

Kết quả đạt chuẩn của `verify` sẽ báo `PASS` với `themeActive: true`, `hasSelectorCount: 0`, `hasLiveBlurRule: false`, `settingsTriggerPresent: true` và `composerPresent: true`.

---

## Gỡ cài đặt

1. Gỡ lớp **Rust Custom Theme Engine** (dừng daemon, gỡ Task Scheduler / LaunchAgent / systemd và khôi phục DOM):
   ```powershell
   .\target\release\agy-theme.exe uninstall
   ```
2. Nếu muốn gỡ luôn **Obsidian Prism**:
   ```bash
   node ~/.gemini/config/plugins/obsidian-prism/remove.js
   ```
   (Hoặc chạy lại trình cài đặt `.exe` của Obsidian Prism để gỡ sạch.)

---

## Cập nhật phiên bản mới

- **Cập nhật 1-click ngay trong Antigravity (`Alt + Shift + T`):** Ở góc trên bên phải bảng **Custom Theme Studio**, bấm **`Kiểm tra cập nhật`**. Khi có bản mới trên GitHub, nút tự đổi thành **`Cập nhật ngay`** để kéo bản mới, đóng gói lại payload và tự tải lại giao diện.
- **Cập nhật bằng lệnh trên Windows (tự build lại Rust nếu có thay đổi lõi):**
  ```powershell
  powershell -ExecutionPolicy Bypass -File ".\scripts\update-win.ps1"
  ```
  Hoặc dùng launcher:
  ```powershell
  .\agy-theme.bat update
  ```

---

## Ghi nhận nguồn & Giấy phép (Credits & License)

- Dự án này phát hành theo giấy phép **MIT** — xem chi tiết trong tệp [LICENSE](LICENSE).
- Được phát triển và mở rộng từ mã nguồn mở [furinamikuvn/antigravity-custom-theme-mod](https://github.com/furinamikuvn/antigravity-custom-theme-mod) (giấy phép **MIT**) và [giakiet22102006/antigravity-custom-theme-skill](https://github.com/giakiet22102006/antigravity-custom-theme-skill) (giấy phép **MIT**).
- Tích hợp tương thích với [RMvdesi/obsidian-prism](https://github.com/RMvdesi/obsidian-prism) (giấy phép **GPL-3.0**). Repo này **không** đóng gói hay phân phối lại mã nguồn của Obsidian Prism; người dùng tự cài đặt Obsidian Prism trực tiếp từ upstream thông qua script thiết lập hoặc bộ cài chính thức.

---

## Cấu trúc thư mục

```text
.
├── src/                                  # Mã nguồn Rust (agy-theme CLI & agy-theme-daemon)
├── engine/
│   ├── core.js                           # Runtime UI (0 :has(), 0 live blur, opacity #root overrides, Alt+Shift+T)
│   └── studio.js                         # Lazy-loaded Custom Theme Studio modal & per-section Default buttons
├── presets/
│   └── obsidian-prism.hybrid.json        # Cấu hình tương thích chuẩn cho Obsidian Prism
├── scripts/
│   ├── apply-prism-hybrid-config.ps1     # Script merge an toàn preset Hybrid vào config của Obsidian Prism
│   ├── install-hybrid-win.ps1            # Script cài trọn bộ Hybrid 1-lệnh trên Windows
│   ├── install-win.ps1                   # Wrapper cài Rust engine trên Windows
│   └── install-unix.sh                   # Wrapper cài Rust engine trên macOS / Linux
├── themes/                               # Preset mặc định, assets và user_media mẫu
├── docs/                                 # Tài liệu và ảnh minh họa
├── tests/                                # Integration tests Rust
├── agy-theme.bat                         # Launcher tương tác trên Windows
├── Cargo.toml
└── LICENSE                               # Giấy phép MIT
```
