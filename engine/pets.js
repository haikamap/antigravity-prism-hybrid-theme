window.__AGY_LAZY_PETS__ = function (ctx) {
  'use strict';

  const STYLE_ID = 'agy-pets-style';
  const STAGE_SEL = '[data-agy-standalone-pet="1"]';
  const VALID_MODES = ['quad-minis', 'quad', 'minis', 'crab', 'off'];

  function isPrismActive() {
    return Boolean(
      document.getElementById('ag-prism-css') ||
      document.getElementById('ag-claude-style-css') ||
      window.__agPrismRuntime
    );
  }

  function ensureStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .surface-composer-card[data-ag-cs-crab-anchor] {
        position: relative !important;
        overflow: visible !important;
      }
      .ag-cs-crab {
        position: absolute;
        right: 6px;
        bottom: 100%;
        z-index: 8;
        width: 104px;
        height: 72px;
        pointer-events: none;
        user-select: none;
        transition: opacity 0.15s ease;
      }
      .ag-cs-dual-stage {
        position: absolute !important;
        inset-inline: 0 !important;
        width: auto !important;
        bottom: calc(100% - 9px) !important;
        height: 84px !important;
        z-index: 22 !important;
        visibility: visible !important;
        pointer-events: none !important;
        user-select: none !important;
        overflow: visible !important;
      }
      .ag-cs-dual-stage .ag-v2-mascot-actor {
        position: absolute !important;
        inset: auto auto 0 0 !important;
        width: 96px !important;
        height: 84px !important;
        pointer-events: auto !important;
        cursor: grab !important;
        touch-action: none !important;
        transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
        outline: 0 !important;
      }
      .ag-cs-dual-stage .ag-v2-mascot-actor:focus,
      .ag-cs-dual-stage .ag-v2-mascot-actor:focus-visible {
        outline: none !important;
        box-shadow: none !important;
      }
      .ag-cs-dual-stage .ag-v2-mascot-actor::after {
        content: "";
        position: absolute;
        left: 50%;
        bottom: 5px;
        width: 44px;
        height: 8px;
        transform: translateX(-50%);
        border-radius: 999px;
        background: radial-gradient(50% 50% at 50% 50%, #0000006B, #00000029 58%, #0000);
        pointer-events: none;
        z-index: 0;
      }
      .ag-cs-dual-stage .ag-v2-mascot-canvas {
        position: relative !important;
        z-index: 1 !important;
        width: 96px !important;
        height: 84px !important;
        display: block !important;
        image-rendering: pixelated !important;
        pointer-events: none !important;
      }
      .ag-cs-dual-stage .ag-v2-mini-pile {
        position: absolute !important;
        left: 12px !important;
        bottom: 1px !important;
        height: 32px !important;
        display: none;
        align-items: flex-end !important;
        pointer-events: none !important;
        z-index: 20;
      }
      .ag-cs-dual-stage .ag-v2-mini-crab-canvas {
        position: absolute !important;
        inset: auto auto 0 0 !important;
        width: 40px !important;
        height: 32px !important;
        image-rendering: pixelated !important;
        pointer-events: auto;
        transition: transform 0.1s linear;
      }
      .ag-cs-dual-stage .ag-v2-mascot-actor:active,
      .ag-cs-dual-stage .ag-v2-mascot-actor[data-direct="1"],
      .ag-cs-dual-stage .ag-v2-mini-crab-canvas:active,
      .ag-cs-dual-stage .ag-v2-mini-crab-canvas[data-direct="1"] {
        transition: none !important;
        will-change: transform;
      }
      .ag-cs-dual-stage .ag-v2-mascot-actor:active,
      .ag-cs-dual-stage .ag-v2-mascot-actor[data-dragging="1"],
      .ag-cs-dual-stage .ag-v2-mini-crab-canvas:active,
      .ag-cs-dual-stage .ag-v2-mini-crab-canvas[data-dragging="1"] {
        cursor: grabbing !important;
      }
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  function loadPrismRig() {
    if (window.__agDualMascotRig && typeof window.__agDualMascotRig.mountDualMascotStage === 'function') {
      return Promise.resolve(window.__agDualMascotRig);
    }
    if (window.__AGY_PRISM_RIG_PROMISE__) {
      return window.__AGY_PRISM_RIG_PROMISE__;
    }
    const base = window.__AGY_MEDIA_BASE_URL__
      ? String(window.__AGY_MEDIA_BASE_URL__).replace(/\/+$/, '')
      : '';
    if (!base) {
      return Promise.reject(new Error('Media server base unavailable for prism-mascot-rig'));
    }
    const ver = window.__AGY_MOD_VER__ || 'dev';
    window.__AGY_PRISM_RIG_PROMISE__ = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = `${base}/engine/prism-mascot-rig.js?v=${encodeURIComponent(ver)}`;
      s.async = true;
      s.onload = () => {
        s.remove();
        if (window.__agDualMascotRig) {
          resolve(window.__agDualMascotRig);
        } else {
          window.__AGY_PRISM_RIG_PROMISE__ = null;
          reject(new Error('prism-mascot-rig did not register __agDualMascotRig'));
        }
      };
      s.onerror = () => {
        s.remove();
        window.__AGY_PRISM_RIG_PROMISE__ = null;
        reject(new Error('Failed to load prism-mascot-rig.js'));
      };
      (document.head || document.documentElement).appendChild(s);
    });
    return window.__AGY_PRISM_RIG_PROMISE__;
  }

  function buildState(mode) {
    return {
      camp: 'gemini',
      mascot: mode,
      streaming: Boolean(document.querySelector('[data-testid="input-cancel-button"]')),
      streamTier: 3,
      hasError: false,
      yieldMode: 'none',
      leapOffsetY: 0,
      popoverRightWidth: 0,
      leftReserveWidth: 0,
      rightReserveWidth: 0,
      miniPileEnabled: mode === 'quad-minis' || mode === 'minis',
      orchestrator: true,
      reducedMotion: false,
      winter: false
    };
  }

  function destroyPets() {
    const rt = window.__AGY_PETS_RT__;
    if (rt) {
      if (rt.timer) {
        clearInterval(rt.timer);
        rt.timer = 0;
      }
      if (rt.keyAc) {
        try { rt.keyAc.abort(); } catch (e) {}
        rt.keyAc = null;
      }
      if (rt.rig && typeof rt.rig.dispose === 'function') {
        try { rt.rig.dispose(); } catch (e) {}
      }
      if (rt.card && !rt.card.querySelector('.ag-cs-dual-stage:not([data-agy-standalone-pet="1"])') && rt.card.getAttribute('data-ag-cs-crab-anchor')) {
        rt.card.removeAttribute('data-ag-cs-crab-anchor');
      }
      rt.rig = null;
      rt.stage = null;
      rt.card = null;
      rt.mode = '';
    }
    document.querySelectorAll(STAGE_SEL).forEach((el) => el.remove());
    const styleEl = document.getElementById(STYLE_ID);
    if (styleEl) styleEl.remove();
  }

  function mountOrUpdate(rigMod, mode) {
    if (isPrismActive()) {
      destroyPets();
      return;
    }
    const card = document.querySelector('.surface-composer-card');
    if (!card || !rigMod || typeof rigMod.mountDualMascotStage !== 'function') return;

    const rt = window.__AGY_PETS_RT__ || (window.__AGY_PETS_RT__ = {
      mode: '',
      card: null,
      stage: null,
      rig: null,
      timer: 0,
      keyAc: null,
      lastTypeAt: 0
    });

    const nextState = buildState(mode);
    if (rt.rig && rt.card === card && rt.stage && rt.stage.isConnected) {
      rt.mode = mode;
      try { rt.rig.setState(nextState); } catch (e) {}
      return;
    }

    destroyPets();
    ensureStyle();
    rt.mode = mode;
    rt.card = card;
    card.setAttribute('data-ag-cs-crab-anchor', 'composer');

    const stage = document.createElement('div');
    stage.className = 'ag-cs-crab ag-cs-dual-stage';
    stage.dataset.agyStandalonePet = '1';
    stage.setAttribute('data-ag-no-i18n', '');
    stage.style.cssText = 'position:absolute;left:0;right:0;bottom:calc(100% - 9px);height:84px;z-index:22;pointer-events:none;user-select:none;overflow:visible;';
    card.appendChild(stage);
    rt.stage = stage;

    try {
      rt.rig = rigMod.mountDualMascotStage(stage, nextState);
    } catch (e) {
      destroyPets();
      return;
    }

    rt.keyAc = new AbortController();
    document.addEventListener('input', (e) => {
      if (!rt.rig || typeof rt.rig.onUserType !== 'function') return;
      const target = e.target;
      if (!target || typeof target.closest !== 'function') return;
      if (!target.closest('[data-lexical-editor="true"]')) return;
      const now = Date.now();
      if (now - rt.lastTypeAt < 120) return;
      rt.lastTypeAt = now;
      try { rt.rig.onUserType(); } catch (err) {}
    }, { capture: true, passive: true, signal: rt.keyAc.signal });

    rt.timer = setInterval(() => {
      if (document.hidden) return;
      if (isPrismActive()) {
        destroyPets();
        return;
      }
      if (!document.getElementById(STYLE_ID)) ensureStyle();
      const curCard = document.querySelector('.surface-composer-card');
      if (!curCard) return;
      if (rt.card !== curCard || !rt.stage || !rt.stage.isConnected) {
        mountOrUpdate(rigMod, rt.mode || mode);
        return;
      }
      if (rt.rig && typeof rt.rig.setState === 'function') {
        try { rt.rig.setState(buildState(rt.mode || mode)); } catch (e) {}
      }
    }, 600);
  }

  function syncPets(modeRaw) {
    const mode = VALID_MODES.includes(modeRaw) ? modeRaw : 'quad-minis';
    if (mode === 'off' || isPrismActive()) {
      destroyPets();
      return;
    }
    ensureStyle();
    loadPrismRig()
      .then((rigMod) => {
        const curMode = (ctx && typeof ctx.getState === 'function') ? ctx.getState().petsMode : mode;
        if (curMode === 'off' || isPrismActive()) {
          destroyPets();
          return;
        }
        mountOrUpdate(rigMod, VALID_MODES.includes(curMode) ? curMode : mode);
      })
      .catch(() => {});
  }

  window.__AGY_PETS_SYNC__ = syncPets;
  window.__AGY_PETS_DESTROY__ = destroyPets;
};
