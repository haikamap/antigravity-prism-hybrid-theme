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

  function openCustomThemeModal() {
    let backdrop = document.getElementById('agy-custom-theme-modal-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'agy-custom-theme-modal-backdrop';
      backdrop.style.cssText = `
        position: fixed;
        inset: 0;
        z-index: 99999;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 32px;
        background: rgba(0, 0, 0, 0.72);
      `;

      backdrop.innerHTML = `
        <div id="agy-custom-theme-modal-dialog" style="background: rgba(16, 12, 11, 0.97); border: 1.2px solid rgba(212, 148, 106, 0.35); border-radius: 18px; width: 100%; max-width: 900px; height: 86vh; max-height: 860px; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 24px 64px rgba(0, 0, 0, 0.9), 0 0 32px rgba(224, 142, 85, 0.25); font-family: system-ui, -apple-system, sans-serif;">
          <div id="agy-custom-theme-modal-header" style="display: flex; justify-content: space-between; align-items: center; padding: 18px 26px; border-bottom: 1px solid rgba(255, 255, 255, 0.08); background: rgba(22, 16, 14, 0.85);">
            <div style="display: flex; align-items: center; gap: 10px;">
              <span style="font-size: 17px; font-weight: 600; color: #f4f4f5; letter-spacing: -0.2px;">Custom Theme Studio</span>
              <span id="agy-custom-theme-badge" style="font-size: 11.5px; padding: 2.5px 9px; border-radius: 9999px; background: rgba(224, 142, 85, 0.2); color: #e08e55; font-weight: 500; border: 1px solid rgba(224, 142, 85, 0.3);">${THEME_KEYS.length} Preset${THEME_KEYS.length > 1 ? 's' : ''}</span>
            </div>
            <div style="display: flex; align-items: center; gap: 8px;">
              <span id="agy-update-status" style="font-size: 11.5px; color: #a1a1aa; white-space: nowrap;"></span>
              <button id="agy-update-btn" type="button" style="padding: 5px 11px; border-radius: 8px; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.16); color: #e4e4e7; font-size: 12px; font-weight: 500; cursor: pointer; white-space: nowrap; transition: all 0.15s ease;">Kiểm tra cập nhật</button>
              <button id="agy-theme-modal-close-btn" type="button" style="background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(255, 255, 255, 0.1); color: #d4d4d8; cursor: pointer; width: 30px; height: 30px; border-radius: 8px; font-size: 15px; display: flex; align-items: center; justify-content: center; transition: all 0.15s ease;">✕</button>
            </div>
          </div>
          <div id="agy-theme-modal-body" style="flex: 1; overflow-y: auto; height: 100%;"></div>
        </div>
      `;

      document.body.appendChild(backdrop);

      const updBtn = backdrop.querySelector('#agy-update-btn');
      const updStatus = backdrop.querySelector('#agy-update-status');
      const getMediaBase = () => (window.__AGY_MEDIA_BASE_URL__ ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '') : '');
      const paintUpdateState = (data, fromError = false) => {
        if (!updBtn || !updStatus) return;
        updBtn.disabled = false;
        if (fromError || !data || !data.ok) {
          updBtn.dataset.mode = 'check';
          updBtn.textContent = 'Kiểm tra cập nhật';
          updBtn.style.background = 'rgba(255,255,255,0.08)';
          updBtn.style.borderColor = 'rgba(255,255,255,0.16)';
          updBtn.style.color = '#e4e4e7';
          if (data && data.error) updStatus.textContent = String(data.error);
          return;
        }
        if (data.updateAvailable) {
          updBtn.dataset.mode = 'apply';
          updBtn.textContent = `Cập nhật ngay (${data.localCommit} → ${data.remoteCommit})`;
          updBtn.style.background = 'rgba(34, 197, 94, 0.18)';
          updBtn.style.borderColor = 'rgba(74, 222, 128, 0.45)';
          updBtn.style.color = '#86efac';
          updStatus.textContent = 'Có bản mới!';
        } else {
          updBtn.dataset.mode = 'check';
          updBtn.textContent = 'Kiểm tra cập nhật';
          updBtn.style.background = 'rgba(255,255,255,0.08)';
          updBtn.style.borderColor = 'rgba(255,255,255,0.16)';
          updBtn.style.color = '#e4e4e7';
          updStatus.textContent = `Đã mới nhất (${data.localCommit})`;
        }
      };
      const checkForUpdates = async (silent = false) => {
        const base = getMediaBase();
        if (!base) {
          if (!silent && updStatus) updStatus.textContent = 'Không tìm thấy Media Server';
          return;
        }
        const now = Date.now();
        if (silent && window.__AGY_UPD_CACHE__ && (now - window.__AGY_UPD_CACHE__.ts) < 300000) {
          paintUpdateState(window.__AGY_UPD_CACHE__.data);
          return;
        }
        if (!silent && updStatus && updBtn) {
          updBtn.disabled = true;
          updStatus.textContent = 'Đang kiểm tra...';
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
          if (!silent) paintUpdateState({ error: 'Lỗi kiểm tra cập nhật' }, true);
        } finally {
          if (updBtn) updBtn.disabled = false;
        }
      };
      const applyUpdate = async () => {
        const base = getMediaBase();
        if (!base || !updBtn || !updStatus) return;
        updBtn.disabled = true;
        updBtn.textContent = 'Đang cập nhật...';
        updStatus.textContent = 'Đang tải bản mới...';
        try {
          const resp = await fetch(`${base}/update_apply`, { method: 'POST' });
          const data = await resp.json();
          if (data && data.ok) {
            window.__AGY_UPD_CACHE__ = null;
            updBtn.dataset.mode = 'check';
            updBtn.textContent = 'Kiểm tra cập nhật';
            updBtn.style.background = 'rgba(255,255,255,0.08)';
            updBtn.style.borderColor = 'rgba(255,255,255,0.16)';
            updBtn.style.color = '#e4e4e7';
            updStatus.textContent = data.needsRebuild
              ? `Đã cập nhật (${data.toCommit}). Chạy .\\scripts\\update-win.ps1 để build lại Rust daemon.`
              : `Đã cập nhật (${data.toCommit}) — đang tự tải lại!`;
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
          paintUpdateState({ error: 'Cập nhật thất bại' }, true);
        } finally {
          if (updBtn) updBtn.disabled = false;
        }
      };
      if (updBtn) {
        updBtn.addEventListener('click', () => {
          if (updBtn.dataset.mode === 'apply') {
            applyUpdate();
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
      { id: 'wallpaper', label: 'Hình nền' },
      { id: 'chat', label: 'Khung chat & Pet' },
      { id: 'effects', label: 'Intro & Voice' },
      { id: 'prism', label: 'Obsidian Prism' },
      { id: 'system', label: 'Hệ thống' }
    ];
    let activeTab = TABS.some((t) => t.id === window.__AGY_STUDIO_TAB__) ? window.__AGY_STUDIO_TAB__ : 'wallpaper';
    window.__AGY_STUDIO_TAB__ = activeTab;

    const cardStyle = `border: 1px solid ${mainTheme.borderColor}; background: ${mainTheme.cardBg || 'rgba(22, 16, 14, 0.72)'}; border-radius: 12px; padding: 16px 20px; margin-bottom: 16px; display: flex; flex-direction: column; gap: 14px;`;
    const toggleItemStyle = 'display: flex; align-items: center; gap: 8px; padding: 8px 10px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.08); background: rgba(0,0,0,0.22); font-size: 12px; color: #d4d4d8; cursor: pointer;';
    const sliderItemStyle = 'display: flex; flex-direction: column; gap: 6px; padding: 9px 11px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.08); background: rgba(0,0,0,0.22); font-size: 12px; color: #d4d4d8;';

    container.innerHTML = `
      <div id="agy-studio-tabs" style="position: sticky; top: 0; z-index: 20; display: flex; align-items: center; gap: 6px; padding: 10px 26px; border-bottom: 1px solid rgba(255,255,255,0.08); background: ${mainTheme.modalHeaderBg || 'rgba(18, 14, 13, 0.96)'}; overflow-x: auto;">
        ${TABS.map((t) => {
          const isAct = t.id === activeTab;
          return `<button type="button" class="agy-studio-tab-btn" data-tab="${t.id}" style="padding: 6px 14px; border-radius: 8px; font-size: 12.5px; font-weight: ${isAct ? '600' : '500'}; cursor: pointer; white-space: nowrap; transition: all 0.15s ease; border: 1px solid ${isAct ? mainTheme.primary : 'rgba(255,255,255,0.12)'}; background: ${isAct ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.04)'}; color: ${isAct ? '#ffffff' : '#a1a1aa'};">${t.label}</button>`;
        }).join('')}
      </div>
      <div id="agy-theme-scroll-container" style="padding: 20px 28px 44px 28px; max-width: 860px; margin: 0 auto; color: #f4f4f5;">
        <div class="agy-studio-pane" data-pane="wallpaper" style="display: ${activeTab === 'wallpaper' ? 'block' : 'none'};">
          <div style="${cardStyle}">
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
              <div>
                <div style="font-size: 14.5px; font-weight: 600; color: #f4f4f5; margin-bottom: 2px;">Điều khiển Hình nền &amp; Độ trong suốt</div>
                <div style="font-size: 12px; color: #a1a1aa;">Cân chỉnh độ tối, độ mờ kính, tỉ lệ khung và độ đục cho Sidebar / Khung chat.</div>
              </div>
              <button id="agy-default-wp-btn" type="button" style="padding: 5px 10px; border-radius: 8px; background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.16); color: #e4e4e7; font-size: 12px; cursor: pointer; white-space: nowrap;">Mặc định</button>
            </div>
            <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
              <label style="display: flex; align-items: center; gap: 6px; font-size: 12.5px; color: #d4d4d8; cursor: pointer; padding: 5px 10px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.1); background: rgba(0,0,0,0.22);">
                <input id="agy-wp-toggle" type="checkbox" ${st.wpEnabled ? 'checked' : ''} style="accent-color: ${mainTheme.primary}; cursor: pointer;" />
                Bật hình nền
              </label>
              <div style="display: inline-flex; border-radius: 8px; overflow: hidden; border: 1px solid ${mainTheme.borderColor}; background: rgba(0,0,0,0.28);">
                <button id="agy-mode-image" type="button" style="padding: 5px 11px; font-size: 12px; cursor: pointer; border: none; background: ${st.wpMode === 'image' ? 'rgba(255,255,255,0.18)' : 'transparent'}; color: ${st.wpMode === 'image' ? '#ffffff' : '#a1a1aa'}; font-weight: ${st.wpMode === 'image' ? '600' : '400'};">Ảnh tĩnh</button>
                <button id="agy-mode-video" type="button" style="padding: 5px 11px; font-size: 12px; cursor: pointer; border: none; border-left: 1px solid ${mainTheme.borderColor}; background: ${st.wpMode === 'video' ? 'rgba(255,255,255,0.18)' : 'transparent'}; color: ${st.wpMode === 'video' ? '#ffffff' : '#a1a1aa'}; font-weight: ${st.wpMode === 'video' ? '600' : '400'};">Video động</button>
              </div>
              <label style="padding: 5px 11px; border-radius: 8px; background: rgba(255, 255, 255, 0.08); border: 1px solid ${mainTheme.borderColor}; color: #f4f4f5; font-size: 12px; cursor: pointer; white-space: nowrap;">
                Chọn Ảnh / Video
                <input id="agy-wp-upload" type="file" accept="image/*,video/mp4,video/webm,video/quicktime,video/*" style="display: none;" />
              </label>
              <span id="agy-upload-status" style="font-size: 11.5px; color: #93c5fd;"></span>
            </div>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 10px;">
              <label style="${sliderItemStyle}">
                <div style="display: flex; justify-content: space-between;"><span>Độ tối nền (Dim)</span><span id="agy-dim-val" style="color: #a1a1aa;">${st.dimming}%</span></div>
                <input id="agy-dim-slider" type="range" min="0" max="92" value="${st.dimming}" style="width: 100%; cursor: pointer; accent-color: #ffffff; height: 5px;" />
              </label>
              <label style="${sliderItemStyle}">
                <div style="display: flex; justify-content: space-between;"><span>Độ mờ kính (Blur)</span><span id="agy-blur-val" style="color: #a1a1aa;">${st.glassBlur}px</span></div>
                <input id="agy-blur-slider" type="range" min="0" max="16" value="${st.glassBlur}" style="width: 100%; cursor: pointer; accent-color: ${mainTheme.primary}; height: 5px;" />
              </label>
              <label style="${sliderItemStyle}">
                <div style="display: flex; justify-content: space-between;"><span>Độ đục Sidebar</span><span id="agy-sidebar-opacity-val" style="color: #a1a1aa;">${st.sidebarOpacity}%</span></div>
                <input id="agy-sidebar-opacity-slider" type="range" min="0" max="100" value="${st.sidebarOpacity}" style="width: 100%; cursor: pointer; accent-color: ${mainTheme.primary}; height: 5px;" />
              </label>
              <label style="${sliderItemStyle}">
                <div style="display: flex; justify-content: space-between;"><span>Độ đục Khung chat</span><span id="agy-composer-opacity-val" style="color: #a1a1aa;">${st.composerOpacity}%</span></div>
                <input id="agy-composer-opacity-slider" type="range" min="0" max="100" value="${st.composerOpacity}" style="width: 100%; cursor: pointer; accent-color: ${mainTheme.primary}; height: 5px;" />
              </label>
              <label style="${sliderItemStyle}">
                <span>Canh tỉ lệ nền</span>
                <select id="agy-wp-fit" style="background: rgba(0,0,0,0.45); color: #f4f4f5; border: 1px solid ${mainTheme.borderColor}; border-radius: 7px; padding: 6px 8px; font-size: 12px; cursor: pointer;">
                  <option value="cover" ${st.wpFit === 'cover' ? 'selected' : ''}>Phủ kín &amp; căn giữa (Khuyên dùng)</option>
                  <option value="contain" ${st.wpFit === 'contain' ? 'selected' : ''}>Hiện trọn khung (không cắt viền)</option>
                </select>
              </label>
            </div>
          </div>

          <div id="agy-steam-wp-section" style="${cardStyle}">
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
              <div>
                <div style="font-size: 14.5px; font-weight: 600; color: #f4f4f5; margin-bottom: 2px;">Steam Wallpaper Engine (Trực tiếp)</div>
                <div id="agy-steam-wp-subtitle" style="font-size: 12px; color: #a1a1aa;">Đang quét thư mục Workshop 431960 trên máy...</div>
              </div>
              <button id="agy-steam-rescan-btn" type="button" style="padding: 4px 10px; border-radius: 7px; background: rgba(99, 102, 241, 0.16); border: 1px solid rgba(129, 140, 248, 0.4); color: #c7d2fe; font-size: 11.5px; cursor: pointer; white-space: nowrap;">Quét lại</button>
            </div>
            <div id="agy-steam-wp-grid" style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px;"></div>
          </div>

          <div id="agy-presets-section"></div>
        </div>

        <div class="agy-studio-pane" data-pane="chat" style="display: ${activeTab === 'chat' ? 'block' : 'none'};">
          <div style="${cardStyle}">
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
              <div>
                <div style="font-size: 14.5px; font-weight: 600; color: #f4f4f5; margin-bottom: 2px;">Pet tương tác trên thanh chat</div>
                <div style="font-size: 12px; color: #a1a1aa;">Bộ Pet gốc từ Obsidian Prism — click chọc, kéo thả, chồng lên nhau và phản ứng khi bạn gõ / AI chạy.</div>
              </div>
              <button id="agy-default-pets-btn" type="button" style="padding: 4px 10px; border-radius: 7px; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.16); color: #e4e4e7; font-size: 11.5px; cursor: pointer; white-space: nowrap;">Mặc định</button>
            </div>
            <label style="display: flex; flex-direction: column; gap: 5px; font-size: 12px; color: #d4d4d8; max-width: 360px;">
              Chế độ hiển thị Pet
              <select id="agy-pets-mode" style="background: rgba(0,0,0,0.45); color: #f4f4f5; border: 1px solid ${mainTheme.borderColor}; border-radius: 7px; padding: 6px 8px; font-size: 12px; cursor: pointer;">
                <option value="quad-minis" ${st.petsMode === 'quad-minis' ? 'selected' : ''}>4 Pet + 3 Cua mini (Đầy đủ)</option>
                <option value="quad" ${st.petsMode === 'quad' ? 'selected' : ''}>4 Pet (Clawd, Cat, Dragon, Whale)</option>
                <option value="minis" ${st.petsMode === 'minis' ? 'selected' : ''}>3 Cua mini</option>
                <option value="crab" ${st.petsMode === 'crab' ? 'selected' : ''}>1 Cua cổ điển</option>
                <option value="off" ${st.petsMode === 'off' ? 'selected' : ''}>Tắt Pet</option>
              </select>
            </label>
            <div id="agy-pets-prism-note" style="display: none; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 11px; border-radius: 8px; border: 1px solid rgba(129, 140, 248, 0.35); background: rgba(99, 102, 241, 0.12); font-size: 11.5px; color: #c7d2fe;">
              <span>Obsidian Prism đang bật và tự quản lý Mascot (thay đổi ở trên sẽ đồng bộ trực tiếp sang Prism).</span>
              <button type="button" id="agy-jump-prism-tab" style="padding: 4px 10px; border-radius: 6px; border: 1px solid rgba(129, 140, 248, 0.45); background: rgba(99, 102, 241, 0.22); color: #e0e7ff; font-size: 11.5px; cursor: pointer; white-space: nowrap;">Mở tab Prism</button>
            </div>
          </div>

          <div style="${cardStyle}">
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
              <div>
                <div style="font-size: 14.5px; font-weight: 600; color: #f4f4f5; margin-bottom: 2px;">Viền LED Thanh chat</div>
                <div style="font-size: 12px; color: #a1a1aa;">Dải LED chạy mượt quanh toàn bộ khung nhập chat (thuần GPU compositor).</div>
              </div>
              <button id="agy-default-led-btn" type="button" style="padding: 4px 10px; border-radius: 7px; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.16); color: #e4e4e7; font-size: 11.5px; cursor: pointer; white-space: nowrap;">Mặc định</button>
            </div>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px;">
              <label style="display: flex; flex-direction: column; gap: 5px; font-size: 12px; color: #d4d4d8;">
                Chế độ viền LED
                <select id="agy-composer-led-mode" style="background: rgba(0,0,0,0.45); color: #f4f4f5; border: 1px solid ${mainTheme.borderColor}; border-radius: 7px; padding: 6px 8px; font-size: 12px; cursor: pointer;">
                  <option value="perimeter" ${st.composerLedMode === 'perimeter' ? 'selected' : ''}>Chạy LED toàn thanh chat</option>
                  <option value="off" ${st.composerLedMode === 'off' ? 'selected' : ''}>Tắt viền LED</option>
                </select>
              </label>
              <label id="agy-composer-led-color-wrap" style="display: flex; flex-direction: column; gap: 5px; font-size: 12px; color: #d4d4d8; opacity: ${st.composerLedMode === 'perimeter' ? '1' : '0.45'};">
                Màu sắc LED
                <select id="agy-composer-led-color" ${st.composerLedMode === 'perimeter' ? '' : 'disabled'} style="background: rgba(0,0,0,0.45); color: #f4f4f5; border: 1px solid ${mainTheme.borderColor}; border-radius: 7px; padding: 6px 8px; font-size: 12px; cursor: pointer;">
                  <option value="prism" ${st.composerLedColor === 'prism' ? 'selected' : ''}>Prism RGB (Đa sắc)</option>
                  <option value="theme" ${st.composerLedColor === 'theme' ? 'selected' : ''}>Theo màu Theme</option>
                </select>
              </label>
            </div>
          </div>

          <div style="${cardStyle}">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 12px;">
              <div>
                <div style="font-size: 14.5px; font-weight: 600; color: #ffffff; margin-bottom: 2px;">Composer Style</div>
                <div style="font-size: 12px; color: #a1a1aa;">Customize the chat input frame without affecting keyboard shortcuts or attachments.</div>
              </div>
              <button id="agy-default-composer-btn" type="button" style="padding: 4px 10px; border-radius: 7px; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.16); color: #e4e4e7; font-size: 11.5px; cursor: pointer; white-space: nowrap;">Mặc định</button>
            </div>
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px;">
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
                  <div class="agy-input-card" data-style="${key}" style="border-radius: 12px; border: ${isSelected ? '1.5px solid #f4f4f5' : '1px solid rgba(255, 255, 255, 0.12)'}; background: ${isSelected ? 'rgba(42, 34, 30, 0.68)' : 'rgba(14, 12, 12, 0.78)'}; padding: 16px 18px; cursor: pointer; display: flex; flex-direction: column; gap: 12px; transition: border-color 0.15s ease, background-color 0.15s ease;">
                    <div class="agy-input-preview-outer" style="position: relative; margin-top: 8px; padding: 1.5px; border-radius: 10px; background: ${key === 'double_gold' ? 'linear-gradient(135deg, #f59e0b, #fbbf24)' : activeBubbleTh.frameBg};">
                      <div class="agy-input-preview-sticker" style="position: absolute; ${previewStickerStyle} background-image: url('${activeBubbleTh.sticker || ''}'); background-size: contain; background-repeat: no-repeat; display: ${key !== 'minimal' && activeBubbleTh.sticker ? 'block' : 'none'}; pointer-events: none;"></div>
                      <div class="agy-input-preview-inner" style="background: ${previewInnerBg}; border-radius: 9px; padding: 8px 12px; font-size: 12px; color: #a1a1aa; display: flex; justify-content: space-between; align-items: center;">
                        <span>Ask anything, @ to mention...</span>
                        <span class="agy-input-preview-turbo" style="color: ${activeBubbleTh.primary}; font-size: 11px;">Send →</span>
                      </div>
                    </div>
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                      <div>
                        <div style="font-size: 13.5px; font-weight: 500; color: #e4e4e7;">${item.label}</div>
                        <div style="font-size: 11.5px; color: #a1a1aa;">${item.desc}</div>
                      </div>
                      <div class="agy-card-check-slot">${isSelected ? CHECK_SVG : ''}</div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <div style="${cardStyle}">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 12px;">
              <div>
                <div style="font-size: 14.5px; font-weight: 600; color: #ffffff; margin-bottom: 2px;">User Chat Bubble</div>
                <div style="font-size: 12px; color: #a1a1aa;">Mix and match bubble frame & ornament independently from the active wallpaper.</div>
              </div>
              <button id="agy-default-bubble-btn" type="button" style="padding: 4px 10px; border-radius: 7px; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.16); color: #e4e4e7; font-size: 11.5px; cursor: pointer; white-space: nowrap;">Mặc định</button>
            </div>
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px;">
              ${THEME_KEYS.map(name => {
                const th = THEMES[name];
                const isSelected = name === st.bubbleName;
                const stickerTop = th.isOrnament ? Math.round((th.stickerTop || 0) * 0.85) : Math.round((th.stickerTop || 0) * 0.74);
                const stickerW = Math.round((th.stickerW || 0) * 0.78);
                const stickerH = th.isOrnament ? Math.round((th.stickerH || 0) * 0.8) : Math.round((th.stickerH || 0) * 0.78);
                return `
                  <div class="agy-bubble-card" data-name="${name}" style="position: relative; border-radius: 12px; border: ${isSelected ? '1.5px solid #f4f4f5' : '1px solid rgba(255, 255, 255, 0.12)'}; background: ${isSelected ? 'rgba(42, 34, 30, 0.68)' : 'rgba(14, 12, 12, 0.78)'}; padding: 24px 18px 14px 18px; cursor: pointer; display: flex; flex-direction: column; justify-content: space-between; min-height: 112px; transition: border-color 0.15s ease, background-color 0.15s ease;">
                    <div style="display: flex; justify-content: center; align-items: center; width: 100%; margin-top: 6px; margin-bottom: 10px;">
                      <div style="position: relative; width: 192px; height: 46px; padding: 1.2px; border-radius: ${th.isScroll ? '6px' : '12px'}; background: ${th.frameBg}; box-shadow: 0 4px 14px rgba(0,0,0,0.45), 0 0 10px ${th.glow};">
                        <div style="position: relative; width: 100%; height: 100%; background: ${th.bg}; border: ${th.innerBorder || '1px solid ' + th.borderColor}; border-radius: ${th.isScroll ? '4px' : '11px'}; display: flex; align-items: center; padding: 0 16px;">
                          ${th.sticker ? `<div style="position: absolute; top: ${stickerTop}px; right: 8px; width: ${stickerW}px; height: ${stickerH}px; background-image: url('${th.sticker}'); background-size: contain; background-position: ${th.isOrnament ? 'center' : 'bottom center'}; background-repeat: no-repeat; pointer-events: none;"></div>` : ''}
                          <span style="font-size: 13.5px; font-weight: 500; color: ${th.textColor};">Hello ✨</span>
                        </div>
                      </div>
                    </div>
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                      <span style="font-size: 13.5px; font-weight: 500; color: #e4e4e7;">${name}</span>
                      <div class="agy-card-check-slot">${isSelected ? CHECK_SVG : ''}</div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <div style="${cardStyle}">
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;">
              <div>
                <div style="font-size: 14.5px; font-weight: 600; color: #f4f4f5; margin-bottom: 2px;">Chat Avatars (User &amp; AI Agent)</div>
                <div style="font-size: 12px; color: #a1a1aa;">Profile badges rendered beside chat messages (auto-compressed WebP).</div>
              </div>
              <div style="display: flex; align-items: center; gap: 16px; flex-wrap: wrap;">
                <div style="display: flex; align-items: center; gap: 8px;">
                  <div id="agy-user-av-preview" style="width: 30px; height: 30px; border-radius: ${st.avatarRadius}%; border: 1.5px solid ${mainTheme.primary}; background: rgba(255,255,255,0.06) ${effUserAv ? `url('${effUserAv}') center/cover no-repeat` : ''}; display: flex; align-items: center; justify-content: center; font-size: 11px; color: #a1a1aa;">${effUserAv ? '' : 'U'}</div>
                  <label style="padding: 4px 10px; border-radius: 7px; background: rgba(255, 255, 255, 0.08); border: 1px solid ${mainTheme.borderColor}; color: #f4f4f5; font-size: 12px; cursor: pointer; white-space: nowrap;">
                    User
                    <input id="agy-user-av-upload" type="file" accept="image/*" style="display: none;" />
                  </label>
                  <button id="agy-user-av-clear" type="button" style="padding: 4px 8px; border-radius: 7px; background: transparent; border: 1px solid rgba(255, 255, 255, 0.14); color: #a1a1aa; font-size: 11.5px; cursor: pointer;">Off</button>
                </div>
                <div style="display: flex; align-items: center; gap: 8px;">
                  <div id="agy-agent-av-preview" style="width: 30px; height: 30px; border-radius: ${st.avatarRadius}%; border: 1.5px solid ${mainTheme.secondary || mainTheme.primary}; background: rgba(255,255,255,0.06) ${effAgentAv ? `url('${effAgentAv}') center/cover no-repeat` : ''}; display: flex; align-items: center; justify-content: center; font-size: 11px; color: #a1a1aa;">${effAgentAv ? '' : 'AI'}</div>
                  <label style="padding: 4px 10px; border-radius: 7px; background: rgba(255, 255, 255, 0.08); border: 1px solid ${mainTheme.borderColor}; color: #f4f4f5; font-size: 12px; cursor: pointer; white-space: nowrap;">
                    Agent
                    <input id="agy-agent-av-upload" type="file" accept="image/*" style="display: none;" />
                  </label>
                  <button id="agy-agent-av-clear" type="button" style="padding: 4px 8px; border-radius: 7px; background: transparent; border: 1px solid rgba(255, 255, 255, 0.14); color: #a1a1aa; font-size: 11.5px; cursor: pointer;">Off</button>
                </div>
                <button id="agy-default-avatar-btn" type="button" style="padding: 4px 10px; border-radius: 7px; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.16); color: #e4e4e7; font-size: 11.5px; cursor: pointer;">Mặc định</button>
              </div>
            </div>
            <div style="display: flex; align-items: center; gap: 20px; flex-wrap: wrap; padding-top: 8px; border-top: 1px solid rgba(255,255,255,0.07);">
              <label style="display: flex; align-items: center; gap: 8px; font-size: 12px; color: #a1a1aa;">
                Size
                <input id="agy-av-size" type="range" min="22" max="52" value="${st.avatarSize}" style="width: 100px; cursor: pointer; accent-color: ${mainTheme.primary}; height: 5px;" />
                <span id="agy-av-size-val" style="min-width: 34px;">${st.avatarSize}px</span>
              </label>
              <label style="display: flex; align-items: center; gap: 8px; font-size: 12px; color: #a1a1aa;">
                Corner Radius
                <input id="agy-av-rad" type="range" min="0" max="50" value="${st.avatarRadius}" style="width: 100px; cursor: pointer; accent-color: ${mainTheme.primary}; height: 5px;" />
                <span id="agy-av-rad-val" style="min-width: 34px;">${st.avatarRadius}%</span>
              </label>
            </div>
          </div>
        </div>

        <div class="agy-studio-pane" data-pane="effects" style="display: ${activeTab === 'effects' ? 'block' : 'none'};">
          <div style="${cardStyle}">
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
              <div>
                <div style="font-size: 14.5px; font-weight: 600; color: #f4f4f5; margin-bottom: 2px;">Khởi động &amp; Hiệu ứng nền</div>
                <div style="font-size: 12px; color: #a1a1aa;">Tùy chỉnh màn hình Intro, hiệu ứng vẽ nền, câu chào và âm thanh báo xong task.</div>
              </div>
              <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                <button id="agy-replay-boot-btn" type="button" style="padding: 4px 10px; border-radius: 7px; background: rgba(255,255,255,0.08); border: 1px solid ${mainTheme.borderColor}; color: #e4e4e7; font-size: 11.5px; cursor: pointer;">Replay Intro</button>
                <button id="agy-replay-reveal-btn" type="button" style="padding: 4px 10px; border-radius: 7px; background: rgba(255,255,255,0.08); border: 1px solid ${mainTheme.borderColor}; color: #e4e4e7; font-size: 11.5px; cursor: pointer;">Replay Vẽ Nền</button>
                <button id="agy-default-fx-btn" type="button" style="padding: 4px 10px; border-radius: 7px; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.16); color: #e4e4e7; font-size: 11.5px; cursor: pointer;">Mặc định</button>
              </div>
            </div>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 8px;">
              <label style="${toggleItemStyle}">
                <input id="agy-boot-toggle" type="checkbox" ${st.bootIntro ? 'checked' : ''} style="accent-color: ${mainTheme.primary}; cursor: pointer;" />
                Bật Intro khởi động
              </label>
              <label id="agy-boot-voice-label" style="${toggleItemStyle} opacity: ${st.bootIntro ? '1' : '0.45'};">
                <input id="agy-boot-voice-toggle" type="checkbox" ${st.bootVoice ? 'checked' : ''} ${st.bootIntro ? '' : 'disabled'} style="accent-color: ${mainTheme.primary}; cursor: pointer;" />
                Giọng nói Intro (Tawa Voice)
              </label>
              <label style="${toggleItemStyle}">
                <input id="agy-sketch-toggle" type="checkbox" ${st.sketchReveal ? 'checked' : ''} style="accent-color: ${mainTheme.primary}; cursor: pointer;" />
                Vẽ nét → Loang màu
              </label>
              <label style="${toggleItemStyle}">
                <input id="agy-greeting-toggle" type="checkbox" ${st.tawaGreeting ? 'checked' : ''} style="accent-color: ${mainTheme.primary}; cursor: pointer;" />
                Câu chào Custom
              </label>
              <label style="${toggleItemStyle}">
                <input id="agy-task-voice-toggle" type="checkbox" ${st.taskVoiceEnabled ? 'checked' : ''} style="accent-color: ${mainTheme.primary}; cursor: pointer;" />
                Voice xong Task
              </label>
            </div>
          </div>

          <div style="${cardStyle}">
            <div>
              <div style="font-size: 14.5px; font-weight: 600; color: #f4f4f5; margin-bottom: 2px;">Tùy chỉnh Voice &amp; Câu chào</div>
              <div style="font-size: 12px; color: #a1a1aa;">Quản lý danh sách file âm thanh báo xong task và câu chào trang New Conversation.</div>
            </div>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 14px;">
              <div style="display: flex; flex-direction: column; gap: 8px; background: rgba(0,0,0,0.25); border: 1px solid rgba(255,255,255,0.08); border-radius: 10px; padding: 12px;">
                <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;">
                  <span style="font-size: 12.5px; font-weight: 600; color: #f4f4f5;">Voice báo xong Task (Random)</span>
                  <div style="display: flex; align-items: center; gap: 6px;">
                    <button id="agy-task-voice-test" type="button" title="Nghe thử ngẫu nhiên" style="padding: 4px 8px; border-radius: 7px; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.14); color: #e4e4e7; font-size: 11.5px; cursor: pointer;">🎲 Test</button>
                    <label style="padding: 4px 9px; border-radius: 7px; background: rgba(255, 255, 255, 0.08); border: 1px solid ${mainTheme.borderColor}; color: #f4f4f5; font-size: 11.5px; cursor: pointer; white-space: nowrap;">
                      Thêm Voice
                      <input id="agy-task-voice-upload" type="file" multiple accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac,.flac" style="display: none;" />
                    </label>
                  </div>
                </div>
                <div style="display: flex; align-items: center; gap: 8px;">
                  <span style="font-size: 11.5px; color: #a1a1aa;">Âm lượng</span>
                  <input id="agy-task-voice-vol" type="range" min="0" max="100" value="${st.taskVoiceVol}" style="flex: 1; cursor: pointer; accent-color: ${mainTheme.primary}; height: 5px;" />
                  <span id="agy-task-voice-vol-val" style="min-width: 34px; text-align: right; font-size: 11.5px; color: #d4d4d8;">${st.taskVoiceVol}%</span>
                </div>
                <div id="agy-task-voice-list" style="display: flex; flex-direction: column; gap: 5px; max-height: 140px; overflow-y: auto;"></div>
                <div style="font-size: 11px; color: #71717a;">Chỉ tạo Audio khi tác vụ vừa xong rồi tự hủy (0 MB RAM khi rảnh).</div>
              </div>
              <div style="display: flex; flex-direction: column; gap: 8px; background: rgba(0,0,0,0.25); border: 1px solid rgba(255,255,255,0.08); border-radius: 10px; padding: 12px;">
                <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px;">
                  <span style="font-size: 12.5px; font-weight: 600; color: #f4f4f5;">Câu chào Custom (mỗi dòng 1 câu)</span>
                  <span id="agy-greeting-msg" style="font-size: 11px; color: #93c5fd;"></span>
                </div>
                <textarea id="agy-greeting-lines" rows="5" placeholder="Nhập câu chào riêng của bạn (mỗi dòng 1 câu)..." style="width: 100%; box-sizing: border-box; background: rgba(0,0,0,0.38); color: #f4f4f5; border: 1px solid ${mainTheme.borderColor}; border-radius: 7px; padding: 7px 9px; font-size: 12px; resize: vertical; line-height: 1.45;">${escapeHtml((st.customGreetings || []).join('\n'))}</textarea>
                <div style="display: flex; justify-content: flex-end; gap: 8px;">
                  <button id="agy-greeting-reset" type="button" style="padding: 4px 10px; border-radius: 7px; background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.14); color: #d4d4d8; font-size: 11.5px; cursor: pointer;">Xóa hết</button>
                  <button id="agy-greeting-save" type="button" style="padding: 4px 12px; border-radius: 7px; background: ${mainTheme.primary}; color: #090d16; font-weight: 600; font-size: 11.5px; border: none; cursor: pointer;">Lưu câu chào</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="agy-studio-pane" data-pane="system" style="display: ${activeTab === 'system' ? 'block' : 'none'};">
          <div style="${cardStyle}">
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
              <div>
                <div style="font-size: 14.5px; font-weight: 600; color: #f4f4f5; margin-bottom: 2px;">Sao lưu &amp; Khôi phục JSON</div>
                <div style="font-size: 12px; color: #a1a1aa;">Xuất cấu hình hiện tại ra clipboard hoặc dán JSON để khôi phục nhanh.</div>
              </div>
              <button id="agy-export-btn" type="button" style="padding: 5px 12px; border-radius: 8px; background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.16); color: #f4f4f5; font-size: 12px; cursor: pointer; white-space: nowrap;">Export JSON</button>
            </div>
            <textarea id="agy-import-text" rows="5" placeholder='Paste exported theme config JSON here (e.g. {"themeName":"WLOP Cosmic","dimming":45,...})' style="width: 100%; box-sizing: border-box; background: rgba(0,0,0,0.35); color: #f4f4f5; border: 1px solid ${mainTheme.borderColor}; border-radius: 8px; padding: 9px 11px; font-family: monospace; font-size: 12px; resize: vertical;"></textarea>
            <div style="display: flex; justify-content: flex-end; align-items: center; gap: 8px;">
              <span id="agy-import-msg" style="font-size: 12px; color: #fca5a5;"></span>
              <button id="agy-import-apply" type="button" style="padding: 6px 14px; border-radius: 7px; background: ${mainTheme.primary}; color: #090d16; font-weight: 600; font-size: 12px; border: none; cursor: pointer;">Apply JSON</button>
            </div>
          </div>

          <div style="${cardStyle}">
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
              <div>
                <div style="font-size: 14.5px; font-weight: 600; color: #f4f4f5; margin-bottom: 2px;">Khôi phục mặc định</div>
                <div style="font-size: 12px; color: #a1a1aa;">Đưa toàn bộ cài đặt giao diện Custom Theme về trạng thái ban đầu.</div>
              </div>
              <button id="agy-reset-btn" type="button" style="padding: 6px 14px; border-radius: 8px; background: rgba(239, 68, 68, 0.16); border: 1px solid rgba(239, 68, 68, 0.4); color: #fca5a5; font-size: 12px; font-weight: 600; cursor: pointer; white-space: nowrap;">Reset All</button>
            </div>
          </div>
        </div>

        <div class="agy-studio-pane" data-pane="prism" style="display: ${activeTab === 'prism' ? 'block' : 'none'};">
          <div style="${cardStyle}">
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
              <div>
                <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                  <span style="font-size: 14.5px; font-weight: 600; color: #f4f4f5;">Obsidian Prism Suite (All-in-One)</span>
                  <span id="agy-prism-status-badge" style="font-size: 11px; padding: 2px 8px; border-radius: 9999px; background: rgba(255,255,255,0.08); color: #d4d4d8; border: 1px solid rgba(255,255,255,0.14);">Đang kiểm tra...</span>
                </div>
                <div style="font-size: 12px; color: #a1a1aa; margin-top: 3px;">Toàn bộ tính năng Obsidian Prism v1.0.9 được quản lý trực tiếp từ đây. Bạn có thể bật/tắt từng mục hoặc báo tôi xóa hẳn mục nào không dùng.</div>
              </div>
              <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                <button id="agy-prism-toggle-btn" type="button" style="padding: 5px 11px; border-radius: 7px; background: rgba(34, 197, 94, 0.16); border: 1px solid rgba(34, 197, 94, 0.4); color: #86efac; font-size: 12px; font-weight: 600; cursor: pointer; white-space: nowrap;">Bật / Tắt Prism</button>
                <button id="agy-prism-restart-btn" type="button" style="padding: 5px 10px; border-radius: 7px; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.16); color: #e4e4e7; font-size: 12px; cursor: pointer; white-space: nowrap;">Khởi động lại</button>
                <button id="agy-prism-reset-btn" type="button" style="padding: 5px 10px; border-radius: 7px; background: rgba(239,68,68,0.14); border: 1px solid rgba(239,68,68,0.35); color: #fca5a5; font-size: 12px; cursor: pointer; white-space: nowrap;">Reset mặc định</button>
              </div>
            </div>
            <div id="agy-prism-msg" style="font-size: 11.5px; color: #93c5fd; min-height: 16px;"></div>
          </div>
          <div id="agy-prism-groups"></div>
        </div>
      </div>
    `;

    const tabBtns = container.querySelectorAll('.agy-studio-tab-btn');
    const tabPanes = container.querySelectorAll('.agy-studio-pane');
    function switchStudioTab(nextTab) {
      activeTab = nextTab;
      window.__AGY_STUDIO_TAB__ = nextTab;
      tabBtns.forEach((b) => {
        const isAct = b.dataset.tab === nextTab;
        b.style.borderColor = isAct ? mainTheme.primary : 'rgba(255,255,255,0.12)';
        b.style.background = isAct ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.04)';
        b.style.color = isAct ? '#ffffff' : '#a1a1aa';
        b.style.fontWeight = isAct ? '600' : '500';
      });
      tabPanes.forEach((p) => {
        p.style.display = p.dataset.pane === nextTab ? 'block' : 'none';
      });
      container.scrollTop = 0;
    }
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        switchStudioTab(btn.dataset.tab || 'wallpaper');
      });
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
      if (modeImgBtn) {
        modeImgBtn.style.background = activeMode === 'image' ? 'rgba(255,255,255,0.18)' : 'transparent';
        modeImgBtn.style.color = activeMode === 'image' ? '#ffffff' : '#a1a1aa';
        modeImgBtn.style.fontWeight = activeMode === 'image' ? '600' : '400';
      }
      if (modeVidBtn) {
        modeVidBtn.style.background = activeMode === 'video' ? 'rgba(255,255,255,0.18)' : 'transparent';
        modeVidBtn.style.color = activeMode === 'video' ? '#ffffff' : '#a1a1aa';
        modeVidBtn.style.fontWeight = activeMode === 'video' ? '600' : '400';
      }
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
          <div class="agy-steam-card" data-url="${escapeHtml(item.videoUrl)}" style="border-radius: 12px; border: ${isSel ? '1.5px solid #f4f4f5' : '1px solid rgba(255, 255, 255, 0.12)'}; background: rgba(14, 12, 12, 0.82); overflow: hidden; cursor: pointer; display: flex; flex-direction: column; transition: border-color 0.15s ease;">
            <div style="height: 72px; width: 100%; position: relative; display: flex; align-items: flex-end; padding: 8px 12px; background: rgba(18, 20, 28, 0.9);">
              ${prevUrl ? `<div style="position: absolute; inset: 0; background-image: linear-gradient(180deg, rgba(0,0,0,0.1), rgba(14,12,12,0.88)), url('${sanitizeCssUrl(prevUrl)}'); background-size: cover; background-position: center; pointer-events: none;"></div>` : ''}
              <span style="position: absolute; top: 8px; left: 10px; z-index: 3; font-size: 10px; font-weight: 600; padding: 2px 6px; border-radius: 9999px; background: rgba(15, 23, 42, 0.78); border: 1px solid rgba(129, 140, 248, 0.4); color: #c7d2fe;">STEAM · ${item.sizeMb} MB</span>
              <span style="position: relative; z-index: 3; font-size: 12.5px; font-weight: 600; color: #fff; text-shadow: 0 1px 4px rgba(0,0,0,0.85); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 100%;">${escapeHtml(item.title)}</span>
            </div>
            <div style="padding: 8px 12px; display: flex; justify-content: space-between; align-items: center;">
              <span style="font-size: 11.5px; color: #a1a1aa;">Video Workshop #${escapeHtml(item.id)}</span>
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
        steamSub.textContent = 'Không tìm thấy Media Server cục bộ.';
        return;
      }
      steamSub.textContent = 'Đang quét thư mục Steam Workshop 431960...';
      try {
        const resp = await fetch(`${base}/steam_wallpapers`);
        const info = await resp.json();
        if (!info || !info.ok || !info.found) {
          steamItemsCache = [];
          steamSub.textContent = 'Chưa tìm thấy thư mục Steam Wallpaper Engine (431960) trên máy.';
          renderSteamCards();
          return;
        }
        steamItemsCache = Array.isArray(info.videos) ? info.videos : [];
        const sc = Number(info.sceneCount || 0);
        steamSub.textContent = steamItemsCache.length > 0
          ? `Tìm thấy ${steamItemsCache.length} video Steam sẵn sàng phát${sc > 0 ? ` (${sc} mục .pkg scene không hỗ trợ trực tiếp)` : ''}.`
          : `Không có video .mp4/.webm nào trong Workshop${sc > 0 ? ` (${sc} mục là .pkg scene)` : ''}.`;
        renderSteamCards();
      } catch (err) {
        steamSub.textContent = 'Lỗi khi đọc danh sách Steam Wallpaper Engine.';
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

    const exportBtn = container.querySelector('#agy-export-btn');
    const importText = container.querySelector('#agy-import-text');
    const importApply = container.querySelector('#agy-import-apply');
    const importMsg = container.querySelector('#agy-import-msg');

    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        const json = JSON.stringify(getState(), null, 2);
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard.writeText(json).then(() => {
            exportBtn.textContent = 'Copied ✓';
            setTimeout(() => { exportBtn.textContent = 'Export JSON'; }, 1500);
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
          const keys = ['themeName', 'bubbleName', 'inputStyle', 'dimming', 'wpEnabled', 'wpMode', 'customWp', 'customVideo', 'savedImages', 'savedVideos', 'taskVoices', 'taskVoiceEnabled', 'taskVoiceVol', 'customGreetings', 'userAvatar', 'agentAvatar', 'glassBlur', 'sidebarOpacity', 'composerOpacity', 'avatarSize', 'avatarRadius', 'bootIntro', 'bootVoice', 'hidePrismButtons', 'prismWpFit', 'prismWpParallax', 'presetEnabled', 'hideBottomAura', 'composerLedMode', 'composerLedColor', 'petsMode', 'wpFit', 'sketchReveal', 'tawaGreeting'];
          keys.forEach((k) => {
            if (parsed[k] !== undefined) allowed[k] = parsed[k];
          });
          applyTheme(allowed);
          renderThemePanels(container);
        } catch (err) {
          if (importMsg) importMsg.textContent = 'Invalid JSON: ' + err.message;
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
        b.style.border = isSel ? '1.5px solid #f4f4f5' : '1px solid rgba(255, 255, 255, 0.12)';
        b.style.background = isSel ? 'rgba(42, 34, 30, 0.68)' : 'rgba(14, 12, 12, 0.78)';
        const slot = b.querySelector('.agy-card-check-slot');
        if (slot) slot.innerHTML = isSel ? CHECK_SVG : '';
      });
      container.querySelectorAll('.agy-input-card').forEach(c => {
        const isSel = c.dataset.style === 'sync';
        c.style.border = isSel ? '1.5px solid #f4f4f5' : '1px solid rgba(255, 255, 255, 0.12)';
        c.style.background = isSel ? 'rgba(42, 34, 30, 0.68)' : 'rgba(14, 12, 12, 0.78)';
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
        taskVoiceListEl.innerHTML = `<div style="font-size: 11.5px; color: #71717a; padding: 6px 2px;">Chưa có file voice nào. Bấm "Thêm Voice" để nạp 1 hoặc nhiều file .mp3/.wav/.ogg/.m4a.</div>`;
        return;
      }
      taskVoiceListEl.innerHTML = voices.map((v, idx) => `
        <div style="display: flex; align-items: center; gap: 6px; padding: 4px 8px; border-radius: 7px; border: 1px solid rgba(255,255,255,0.10); background: rgba(255,255,255,0.03);">
          <span style="font-size: 10.5px; color: #93c5fd; min-width: 16px;">#${idx + 1}</span>
          <span style="flex: 1; font-size: 11.5px; color: #e4e4e7; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${escapeHtml(v.name)}">${escapeHtml(v.name)}</span>
          <button type="button" class="agy-tv-play-btn" data-url="${escapeHtml(v.url)}" title="Nghe thử" style="padding: 2px 6px; border-radius: 5px; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.14); color: #e4e4e7; font-size: 10.5px; cursor: pointer;">▶</button>
          <button type="button" class="agy-tv-del-btn" data-url="${escapeHtml(v.url)}" title="Xóa voice" style="padding: 2px 6px; border-radius: 5px; background: rgba(239,68,68,0.12); border: 1px solid rgba(239,68,68,0.28); color: #fca5a5; font-size: 10.5px; cursor: pointer;">✕</button>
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
        if (uploadStatus) uploadStatus.textContent = `Đang nạp ${files.length} voice...`;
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
        if (uploadStatus) uploadStatus.textContent = `Đã thêm ${files.length} voice (${nextVoices.length} tổng)!`;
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
          greetingMsgEl.textContent = lines.length > 0 ? `Đã lưu (${lines.length} câu)` : 'Đã xóa câu chào custom';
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
          greetingMsgEl.textContent = 'Đã xóa danh sách câu chào';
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
        uploadStatus.textContent = isVideo ? 'Đã xóa video khỏi thư viện!' : (isAudio ? 'Đã xóa voice khỏi danh sách!' : 'Đã xóa ảnh khỏi thư viện!');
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
          ? `linear-gradient(180deg, rgba(0,0,0,0.15), rgba(14,12,12,0.85)), url('${sanitizeCssUrl(wpThumb)}')`
          : (th.pureBg || th.bg);
        const thumbOrnamentStyle = th.isOrnament
          ? 'right: 10px; bottom: 8px; width: 76px; height: 24px; background-position: center;'
          : 'right: 12px; bottom: 4px; width: 42px; height: 38px; background-position: bottom center;';
        return `
          <div class="agy-preset-card" data-name="${escapeHtml(name)}" style="border-radius: 12px; border: ${isSelected ? '1.5px solid #f4f4f5' : '1px solid rgba(255, 255, 255, 0.12)'}; background: rgba(14, 12, 12, 0.82); overflow: hidden; cursor: pointer; display: flex; flex-direction: column; transition: border-color 0.15s ease;">
            <div style="height: 68px; width: 100%; background-image: ${thumbBg}; background-size: cover; background-position: ${th.bgPosition || 'center'}; position: relative; display: flex; align-items: flex-end; padding: 8px 14px;">
              ${th.sticker ? `<div style="position: absolute; ${thumbOrnamentStyle} background-image: url('${th.sticker}'); background-size: contain; background-repeat: no-repeat; pointer-events: none;"></div>` : ''}
              <span style="font-size: 13.5px; font-weight: 600; color: #fff; text-shadow: 0 1px 4px rgba(0,0,0,0.7);">${escapeHtml(name)}</span>
            </div>
            <div style="padding: 10px 14px; display: flex; justify-content: space-between; align-items: center;">
              <span style="font-size: 12px; color: #a1a1aa;">${escapeHtml(th.concept || '')}</span>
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
          <button type="button" class="agy-saved-delete-btn" data-url="${escapeHtml(item.url)}" title="Xóa khỏi thư viện" style="position: absolute; top: 8px; right: 8px; z-index: 4; width: 24px; height: 24px; border-radius: 9999px; border: 1px solid rgba(255, 255, 255, 0.22); background: rgba(10, 12, 18, 0.72); color: #fca5a5; display: flex; align-items: center; justify-content: center; cursor: pointer; padding: 0; transition: background-color 0.15s ease, border-color 0.15s ease;">
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>
          </button>
        `;
        const previewInner = isVideoTab
          ? `
            <video class="agy-saved-vid-thumb" src="${escapeHtml(resolvedUrl)}#t=0.5" muted loop playsinline preload="metadata" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; pointer-events: none;"></video>
            <div style="position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0,0,0,0.12), rgba(14,12,12,0.86)); pointer-events: none;"></div>
            <span style="position: absolute; top: 8px; left: 10px; z-index: 3; font-size: 10px; font-weight: 600; letter-spacing: 0.4px; padding: 2px 6px; border-radius: 9999px; background: rgba(15, 23, 42, 0.75); border: 1px solid rgba(56, 189, 248, 0.35); color: #bae6fd;">VIDEO</span>
          `
          : `
            <div style="position: absolute; inset: 0; background-image: linear-gradient(180deg, rgba(0,0,0,0.12), rgba(14,12,12,0.86)), url('${sanitizeCssUrl(resolvedUrl)}'); background-size: cover; background-position: center; pointer-events: none;"></div>
            <span style="position: absolute; top: 8px; left: 10px; z-index: 3; font-size: 10px; font-weight: 600; letter-spacing: 0.4px; padding: 2px 6px; border-radius: 9999px; background: rgba(15, 23, 42, 0.75); border: 1px solid rgba(251, 191, 36, 0.35); color: #fde68a;">ẢNH</span>
          `;

        return `
          <div class="agy-saved-media-card" data-url="${escapeHtml(item.url)}" data-kind="${isVideoTab ? 'video' : 'image'}" style="border-radius: 12px; border: ${isSelected ? '1.5px solid #f4f4f5' : '1px solid rgba(255, 255, 255, 0.12)'}; background: rgba(14, 12, 12, 0.82); overflow: hidden; cursor: pointer; display: flex; flex-direction: column; transition: border-color 0.15s ease;">
            <div style="height: 68px; width: 100%; position: relative; display: flex; align-items: flex-end; padding: 8px 14px; background: rgba(18, 20, 28, 0.9);">
              ${previewInner}
              ${deleteBtnHtml}
              <span style="position: relative; z-index: 3; font-size: 13px; font-weight: 600; color: #fff; text-shadow: 0 1px 4px rgba(0,0,0,0.85); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 100%;">${escapeHtml(displayName)}</span>
            </div>
            <div style="padding: 10px 14px; display: flex; justify-content: space-between; align-items: center;">
              <span style="font-size: 12px; color: #a1a1aa;">${isVideoTab ? 'Video đã lưu' : 'Ảnh tĩnh đã lưu'}</span>
              <div class="agy-card-check-slot">${isSelected ? CHECK_SVG : ''}</div>
            </div>
          </div>
        `;
      }).join('');

      host.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; margin-bottom: 14px;">
          <div>
            <div style="font-size: 15px; font-weight: 600; color: #ffffff; margin-bottom: 4px;">Theme Presets — ${isVideoTab ? 'Video động' : 'Ảnh tĩnh'} (${totalCount})</div>
            <div style="font-size: 12.5px; color: #a1a1aa;">${isVideoTab ? 'Live wallpaper mặc định & toàn bộ video nền bạn đã từng chọn.' : 'Preset tĩnh mặc định & toàn bộ ảnh nền bạn đã từng chọn.'}</div>
          </div>
          <div style="display: flex; align-items: center; gap: 8px;">
            <button id="agy-toggle-presets-btn" type="button" style="padding: 4px 10px; border-radius: 7px; background: ${presetsOn ? 'rgba(239, 68, 68, 0.14)' : 'rgba(34, 197, 94, 0.16)'}; border: 1px solid ${presetsOn ? 'rgba(239, 68, 68, 0.35)' : 'rgba(74, 222, 128, 0.4)'}; color: ${presetsOn ? '#fca5a5' : '#86efac'}; font-size: 11.5px; cursor: pointer; white-space: nowrap;">${presetsOn ? 'Tắt' : 'Đã tắt · Bật lại'}</button>
            <button id="agy-default-presets-btn" type="button" style="padding: 4px 10px; border-radius: 7px; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.16); color: #e4e4e7; font-size: 11.5px; cursor: pointer; white-space: nowrap;">Mặc định</button>
          </div>
        </div>
        <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; opacity: ${presetsOn ? '1' : '0.45'}; transition: opacity 0.15s ease;">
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
            b.style.border = isSel ? '1.5px solid #f4f4f5' : '1px solid rgba(255, 255, 255, 0.12)';
            b.style.background = isSel ? 'rgba(42, 34, 30, 0.68)' : 'rgba(14, 12, 12, 0.78)';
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
          b.style.border = isSel ? '1.5px solid #f4f4f5' : '1px solid rgba(255, 255, 255, 0.12)';
          b.style.background = isSel ? 'rgba(42, 34, 30, 0.68)' : 'rgba(14, 12, 12, 0.78)';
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
          c.style.border = isSel ? '1.5px solid #f4f4f5' : '1px solid rgba(255, 255, 255, 0.12)';
          c.style.background = isSel ? 'rgba(42, 34, 30, 0.68)' : 'rgba(14, 12, 12, 0.78)';
          const slot = c.querySelector('.agy-card-check-slot');
          if (slot) slot.innerHTML = isSel ? CHECK_SVG : '';
        });
      });
    });

    (function initPrismTab() {
      const base = window.__AGY_MEDIA_BASE_URL__ ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '') : '';
      const statusBadge = container.querySelector('#agy-prism-status-badge');
      const msgEl = container.querySelector('#agy-prism-msg');
      const groupsEl = container.querySelector('#agy-prism-groups');
      const toggleBtn = container.querySelector('#agy-prism-toggle-btn');
      const restartBtn = container.querySelector('#agy-prism-restart-btn');
      const resetBtn = container.querySelector('#agy-prism-reset-btn');
      const petsNote = container.querySelector('#agy-pets-prism-note');

      if (!groupsEl || !base) {
        if (statusBadge) statusBadge.textContent = 'Không kết nối được daemon';
        return;
      }

      const PRISM_GROUPS = [
        {
          title: '1. Giao diện & Màu sắc',
          desc: 'Chỉnh bảng màu, bo góc, độ nổi khối khung chat và thanh bên.',
          items: [
            { key: 'palette', label: 'Bảng màu nền (Palette)', type: 'select', options: [['host', 'host (Giữ nguyên hình nền Custom Theme)'], ['obsidian', 'obsidian (Tối chuẩn Prism)'], ['warm', 'warm (Than ấm)'], ['claude', 'claude (Cổ điển)']] },
            { key: 'themeOverride', label: 'Chế độ Sáng / Tối', type: 'select', options: [['auto', 'auto (Theo hệ thống)'], ['dark', 'dark (Tối)'], ['light', 'light (Sáng)']] },
            { key: 'darkAura', label: 'Quầng sáng tối (Dark Aura)', type: 'select', options: [['subtle', 'subtle (Nhẹ)'], ['balanced', 'balanced (Vừa)'], ['vivid', 'vivid (Rực rỡ)']] },
            { key: 'cornerStyle', label: 'Độ bo góc', type: 'select', options: [['sharp', 'sharp (Vuông)'], ['balanced', 'balanced (Cân đối)'], ['soft', 'soft (Mềm)']] },
            { key: 'accentTone', label: 'Tông màu nhấn', type: 'select', options: [['follow', 'follow (Theo model)'], ['cobalt', 'cobalt (Xanh dương)'], ['iris', 'iris (Tím)'], ['amber', 'amber (Vàng hổ phách)'], ['mono', 'mono (Đơn sắc)']] },
            { key: 'composerRestyle', label: 'Làm đẹp Khung chat', type: 'bool' },
            { key: 'sidebarRestyle', label: 'Làm đẹp Sidebar', type: 'bool' }
          ]
        },
        {
          title: '2. Hiệu ứng & Chuyển động',
          desc: 'Vật lý lò xo, con trỏ mượt và gợn sóng trang chủ / hội thoại.',
          items: [
            { key: 'motionLevel', label: 'Mức chuyển động', type: 'select', options: [['off', 'off (Tắt)'], ['subtle', 'subtle (Nhẹ)'], ['standard', 'standard (Chuẩn)'], ['ultra', 'ultra (Mượt tối đa)']] },
            { key: 'performanceMode', label: 'Chế độ hiệu năng', type: 'select', options: [['balanced', 'balanced (Cân bằng)'], ['performance', 'performance (Tiết kiệm GPU)'], ['quality', 'quality (Chất lượng cao)']] },
            { key: 'convRipple', label: 'Gợn sóng hội thoại', type: 'select', options: [['off', 'off (Tắt)'], ['subtle', 'subtle (Nhẹ)'], ['medium', 'medium (Vừa)'], ['full', 'full (Đầy đủ)']] },
            { key: 'smoothCaret', label: 'Con trỏ gõ mượt', type: 'bool' },
            { key: 'homeRipple', label: 'Gợn sóng trang chủ', type: 'bool' },
            { key: 'homeGlow', label: 'Phát sáng trang chủ', type: 'bool' }
          ]
        },
        {
          title: '3. Pets & Mascot',
          desc: 'Quản lý các bé pet pixel tương tác phía trên khung chat.',
          items: [
            { key: 'mascot', label: 'Chế độ Mascot', type: 'select', options: [['quad-minis', 'quad-minis (4 Pet + 3 Cua mini)'], ['quad', 'quad (4 Pet)'], ['minis', 'minis (3 Cua mini)'], ['crab', 'crab (1 Cua cổ điển)'], ['off', 'off (Tắt)']] }
          ]
        },
        {
          title: '4. Telemetry & Mức suy luận',
          desc: 'Ống đo Context 512K, thanh chọn mức suy luận và các chỉ số Telemetry.',
          hasTelemetryMetrics: true,
          items: [
            { key: 'homeLayout', label: 'Bảng thống kê trang chủ (Overview/Quotas)', type: 'select', options: [['studio', 'studio (Bật bảng thống kê)'], ['classic', 'classic (Ẩn bảng, giữ trang chủ gọn)'], ['off', 'off (Tắt hẳn, dùng trang chủ gốc)']] },
            { key: 'telemetryModule', label: 'Ống đo Telemetry & Quota', type: 'select', options: [['auto', 'auto (Tự động)'], ['on', 'on (Bật)'], ['off', 'off (Tắt)']] },
            { key: 'telemetryQuotaMode', label: 'Kiểu hiển thị Quota', type: 'select', options: [['compact', 'compact (Gọn)'], ['both', 'both (Hiện cả 5h & Tuần)']] },
            { key: 'effortSliderModule', label: 'Thanh mức suy luận (Effort)', type: 'select', options: [['auto', 'auto (Tự động)'], ['on', 'on (Bật)'], ['off', 'off (Tắt)']] },
            { key: 'telemetrySpeedCard', label: 'Thẻ tốc độ Telemetry', type: 'bool' }
          ]
        },
        {
          title: '5. AI & Dịch thuật',
          desc: 'Dịch luồng suy nghĩ (Thinking), tối ưu prompt và bảo vệ nháp/ngữ cảnh.',
          items: [
            { key: 'thoughtTranslate', label: 'Dịch luồng suy nghĩ', type: 'select', options: [['off', 'off (Tắt)'], ['machine', 'machine (Dịch máy miễn phí)'], ['ai', 'ai (Dịch bằng AI)']] },
            { key: 'promptEnhancer', label: 'Tối ưu Prompt', type: 'onoff' },
            { key: 'contextGuard', label: 'Bảo vệ Context (/compact)', type: 'onoff' },
            { key: 'composerDrafts', label: 'Lưu nháp khung chat', type: 'onoff' }
          ]
        },
        {
          title: '6. Workbench & Tiện ích',
          desc: 'Trình duyệt/xem file bên phải, diff nội dòng, menu chuột phải và tối ưu máy.',
          items: [
            { key: 'omniModule', label: 'Omni File Viewer & Browser', type: 'onoff' },
            { key: 'inlineDiff', label: 'Xem Diff trực tiếp trong chat', type: 'onoff' },
            { key: 'prismDock', label: 'Bảng Prism Dock bên phải', type: 'onoff' },
            { key: 'sidebarStudio', label: 'Chế độ Chat Studio (Sidebar)', type: 'onoff' },
            { key: 'projectPartitions', label: 'Phân vùng Project', type: 'onoff' },
            { key: 'sidePanelVerticalTabs', label: 'Tab dọc bảng bên phải', type: 'onoff' },
            { key: 'contextMenu', label: 'Menu chuột phải (/btw, copy)', type: 'bool' },
            { key: 'storageGuard', label: 'Cảnh báo bộ nhớ & DB', type: 'onoff' },
            { key: 'hostPerf', label: 'Tăng tốc Host Workbench', type: 'onoff' },
            { key: 'strictInputFocus', label: 'Chống mất focus ô nhập', type: 'onoff' },
            { key: 'batterySaver', label: 'Tiết kiệm pin', type: 'onoff' }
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
        setMsg('Đang lưu & áp dụng...');
        try {
          const resp = await fetch(`${base}/prism_config`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(patch)
          });
          const data = await resp.json();
          if (!resp.ok || !data.ok) {
            setMsg(data.error || 'Lỗi cập nhật cấu hình Prism', true);
            return;
          }
          if (currentStatus) currentStatus.config = data.config;
          try { window.__agPrismTelemetry?.sync?.(data.config); } catch (e) {}
          try { window.__agCsPulseBridgeInst?.sync?.(); } catch (e) {}
          setMsg('Đã lưu! Obsidian Prism đang tự cập nhật giao diện.');
        } catch (err) {
          setMsg('Lỗi kết nối daemon', true);
        }
      }

      function renderPrismState(stInfo) {
        currentStatus = stInfo;
        window.__AGY_PRISM_AVAILABLE__ = Boolean(stInfo.available);
        window.__AGY_PRISM_ENABLED__ = Boolean(stInfo.enabled);
        if (petsNote) {
          petsNote.style.display = (stInfo.available && stInfo.enabled && stInfo.running) ? 'flex' : 'none';
        }
        if (statusBadge) {
          if (!stInfo.available) {
            statusBadge.textContent = 'Chưa đóng gói';
            statusBadge.style.color = '#fca5a5';
          } else if (!stInfo.enabled) {
            statusBadge.textContent = 'Đang tắt';
            statusBadge.style.color = '#fbbf24';
          } else if (stInfo.running) {
            statusBadge.textContent = `Đang chạy (PID ${stInfo.pid})`;
            statusBadge.style.color = '#86efac';
          } else {
            statusBadge.textContent = stInfo.nodeFound ? 'Đã dừng' : 'Thiếu Node.js';
            statusBadge.style.color = '#fca5a5';
          }
        }
        if (toggleBtn) {
          if (stInfo.enabled) {
            toggleBtn.textContent = 'Tắt Obsidian Prism';
            toggleBtn.style.background = 'rgba(239, 68, 68, 0.16)';
            toggleBtn.style.borderColor = 'rgba(239, 68, 68, 0.4)';
            toggleBtn.style.color = '#fca5a5';
          } else {
            toggleBtn.textContent = 'Bật Obsidian Prism';
            toggleBtn.style.background = 'rgba(34, 197, 94, 0.16)';
            toggleBtn.style.borderColor = 'rgba(34, 197, 94, 0.4)';
            toggleBtn.style.color = '#86efac';
          }
        }

        const cfg = (stInfo && stInfo.config) || {};
        const METRIC_DEFS = [
          ['auto', 'Quota thông minh'],
          ['five', 'Quota 5h'],
          ['week', 'Quota tuần'],
          ['speed', 'Tốc độ tok/s'],
          ['ttft', 'Token đầu TTFT'],
          ['cache', 'Cache %'],
          ['tokens', 'Số token'],
          ['context', 'Context %']
        ];
        const METRIC_ORDER = METRIC_DEFS.map(([k]) => k);
        const getDefaultMetrics = (qMode) => (qMode === 'both' ? ['five', 'week', 'speed', 'cache', 'context'] : ['auto', 'speed', 'cache', 'context']);
        const parseMetrics = (raw, qMode) => {
          const tokens = String(raw || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
          const picked = METRIC_ORDER.filter((k) => tokens.includes(k));
          return picked.length ? picked : getDefaultMetrics(qMode);
        };
        let activeMetrics = parseMetrics(cfg.telemetryMetrics, cfg.telemetryQuotaMode);

        groupsEl.innerHTML = PRISM_GROUPS.map((grp) => `
          <div style="${cardStyle}">
            <div>
              <div style="font-size: 14px; font-weight: 600; color: #f4f4f5; margin-bottom: 2px;">${escapeHtml(grp.title)}</div>
              <div style="font-size: 11.5px; color: #a1a1aa;">${escapeHtml(grp.desc)}</div>
            </div>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 10px;">
              ${grp.items.map((item) => {
                const rawVal = cfg[item.key];
                if (item.type === 'bool' || item.type === 'onoff') {
                  const checked = item.type === 'bool'
                    ? (rawVal === true || rawVal === 'on')
                    : (rawVal === 'on' || rawVal === true);
                  return `
                    <label style="display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 8px 11px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.08); background: rgba(0,0,0,0.22); cursor: pointer;">
                      <div style="display: flex; flex-direction: column; gap: 1px;">
                        <span style="font-size: 12px; color: #e4e4e7;">${escapeHtml(item.label)}</span>
                        <span style="font-size: 10px; color: #71717a; font-family: monospace;">${escapeHtml(item.key)}</span>
                      </div>
                      <input type="checkbox" class="agy-prism-ctrl" data-key="${escapeHtml(item.key)}" data-kind="${item.type}" ${checked ? 'checked' : ''} style="accent-color: ${mainTheme.primary}; cursor: pointer;" />
                    </label>
                  `;
                }
                return `
                  <label style="display: flex; flex-direction: column; gap: 5px; padding: 8px 11px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.08); background: rgba(0,0,0,0.22);">
                    <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 6px;">
                      <span style="font-size: 12px; color: #e4e4e7;">${escapeHtml(item.label)}</span>
                      <span style="font-size: 10px; color: #71717a; font-family: monospace;">${escapeHtml(item.key)}</span>
                    </div>
                    <select class="agy-prism-ctrl" data-key="${escapeHtml(item.key)}" data-kind="select" style="background: rgba(0,0,0,0.45); color: #f4f4f5; border: 1px solid ${mainTheme.borderColor}; border-radius: 7px; padding: 5px 8px; font-size: 11.5px; cursor: pointer;">
                      ${item.options.map(([optVal, optLabel]) => `<option value="${escapeHtml(optVal)}" ${String(rawVal) === optVal ? 'selected' : ''}>${escapeHtml(optLabel)}</option>`).join('')}
                    </select>
                  </label>
                `;
              }).join('')}
            </div>
            ${grp.hasTelemetryMetrics ? `
              <div style="padding: 10px 12px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.08); background: rgba(0,0,0,0.22); display: flex; flex-direction: column; gap: 8px;">
                <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;">
                  <div>
                    <div style="font-size: 12px; color: #e4e4e7;">Chỉ số hiển thị trên thanh chat <span style="font-size: 10px; color: #71717a; font-family: monospace;">telemetryMetrics</span></div>
                    <div style="font-size: 11px; color: #a1a1aa;">Bấm để bật/tắt từng chỉ số (5h, tok/s, Cache, Context %...). Giữ tối thiểu 1 mục.</div>
                  </div>
                  <button type="button" id="agy-prism-metrics-reset" style="padding: 3px 9px; border-radius: 6px; border: 1px solid rgba(255,255,255,0.16); background: rgba(255,255,255,0.07); color: #e4e4e7; font-size: 11px; cursor: pointer;">Mặc định</button>
                </div>
                <div id="agy-prism-metrics-pills" style="display: flex; flex-wrap: wrap; gap: 7px;">
                  ${METRIC_DEFS.map(([mKey, mLabel]) => {
                    const isOn = activeMetrics.includes(mKey);
                    return `<button type="button" class="agy-prism-metric-chip" data-metric="${mKey}" aria-pressed="${isOn ? 'true' : 'false'}" style="padding: 5px 10px; border-radius: 9999px; font-size: 11.5px; cursor: pointer; transition: all 0.12s ease; border: 1px solid ${isOn ? mainTheme.primary : 'rgba(255,255,255,0.14)'}; background: ${isOn ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.04)'}; color: ${isOn ? '#ffffff' : '#a1a1aa'}; font-weight: ${isOn ? '600' : '400'};">${escapeHtml(mLabel)} <span style="opacity:0.65;font-family:monospace;font-size:10px;">(${mKey})</span></button>`;
                  }).join('')}
                </div>
              </div>
            ` : ''}
          </div>
        `).join('');

        const syncMetricChipsUi = () => {
          groupsEl.querySelectorAll('.agy-prism-metric-chip').forEach((chip) => {
            const isOn = activeMetrics.includes(chip.dataset.metric);
            chip.setAttribute('aria-pressed', isOn ? 'true' : 'false');
            chip.style.borderColor = isOn ? mainTheme.primary : 'rgba(255,255,255,0.14)';
            chip.style.background = isOn ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.04)';
            chip.style.color = isOn ? '#ffffff' : '#a1a1aa';
            chip.style.fontWeight = isOn ? '600' : '400';
          });
        };

        groupsEl.querySelectorAll('.agy-prism-metric-chip').forEach((chip) => {
          chip.addEventListener('click', () => {
            const mKey = chip.dataset.metric;
            if (!mKey) return;
            const set = new Set(activeMetrics);
            if (set.has(mKey)) {
              if (set.size <= 1) {
                setMsg('Cần giữ lại ít nhất 1 chỉ số Telemetry.', true);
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
          if (statusBadge) statusBadge.textContent = 'Không đọc được trạng thái';
        }
      }

      async function sendPrismControl(action, label) {
        setMsg(`Đang ${label}...`);
        try {
          const resp = await fetch(`${base}/prism_control`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action })
          });
          const data = await resp.json();
          if (!resp.ok || !data.ok) {
            setMsg(data.error || `Lỗi khi ${label}`, true);
            return;
          }
          renderPrismState(data);
          setMsg(`Hoàn tất: ${label}.`);
        } catch (err) {
          setMsg('Lỗi kết nối daemon', true);
        }
      }

      if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
          const action = (currentStatus && currentStatus.enabled) ? 'disable' : 'enable';
          sendPrismControl(action, action === 'enable' ? 'bật Obsidian Prism' : 'tắt Obsidian Prism');
        });
      }
      if (restartBtn) {
        restartBtn.addEventListener('click', () => sendPrismControl('restart', 'khởi động lại Prism'));
      }
      if (resetBtn) {
        resetBtn.addEventListener('click', () => sendPrismControl('reset', 'khôi phục mặc định Prism'));
      }

      loadPrismStatus();
    })();
  }

  return openCustomThemeModal();
};
