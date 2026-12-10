# Third-Party Notices & Attributions

This repository is distributed under the **GNU General Public License v3.0 (GPL-3.0)** — see [LICENSE](LICENSE).

## Upstream Components

1. **Obsidian Prism (`RMvdesi/obsidian-prism`, v1.0.9)** — GNU General Public License v3.0
   - Repository: https://github.com/RMvdesi/obsidian-prism
   - Files & Components Used:
     - Trimmed `obsidian-prism/` suite (unused `wallpaper`, `prism-dock`, `thought-translator`, `sidebar-studio`, `project-partitions`, `side-panel-vtabs`, `prompt-enhancer`, and `periodic-picker` modules removed) managed as an integrated sidecar by `agy-theme.exe` (`src/prism.rs`) and controlled via the `Obsidian Prism` tab in Custom Theme Studio (`engine/studio.js`).
     - `engine/prism-mascot-rig.js` (from `dual-mascot-rig.js`) and Mascot stage CSS rules (`.ag-cs-dual-stage`, `.ag-v2-mascot-actor`, `.ag-v2-mini-crab-canvas`) for standalone fallback when Prism is disabled.

2. **Antigravity Custom Theme Mod (`furinamikuvn/antigravity-custom-theme-mod`)** — MIT License
   - Repository: https://github.com/furinamikuvn/antigravity-custom-theme-mod
   - Core Rust daemon (`src/`), HTTP media server, Boot HUD, Sketch Reveal, and Custom Theme Studio foundation.

3. **Antigravity Custom Theme Skill (`giakiet22102006/antigravity-custom-theme-skill`)** — MIT License
   - Repository: https://github.com/giakiet22102006/antigravity-custom-theme-skill
   - Original theme & skill architecture foundation.
