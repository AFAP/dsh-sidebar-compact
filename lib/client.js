/**
 * 侧栏图标网格 · Client 半。
 *
 * 左侧栏「插件 / 自动化任务 / API-HUB / … / 更多」原来是每行一个图标+名称，
 * 7 个入口就占 266px。这里不碰宿主代码，只做三件事：
 *
 *   1. 在 `sidebar.panellist` 注册一个「侧栏网格」入口，点开是可视化设置页；
 *   2. 给 <nav class="…_panelList"> 打上 data-dsh-grid，用一段作用域很窄的
 *      CSS 把它排成图标网格（列数 / 格子高度 / 图标大小由设置页控制）；
 *   3. 鼠标悬停 / 键盘聚焦时，在侧栏右侧空白处浮出一个名称气泡
 *      （沿用 --dsw-alias-tooltip-bg 等宿主 token，深浅色自动跟随）。
 *
 * 设置存 localStorage，改完即时生效；侧栏收起成 56px 竖条时不生效——
 * 那套竖排布局本来就是图标+官方 Tooltip。所有选择器都用 class 片段
 * （_panelList/_panelRow/…），不依赖构建哈希；插件卸载时全部撤掉。
 */
window.__ModuleLoader__.load({
  id: 'dsh-sidebar-compact',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const STYLE_ID = 'sidebar-compact-grid-css';
    const NAV_SELECTOR = 'nav[class*="_panelList"]';
    const GRID_ATTR = 'data-dsh-grid';
    const STORAGE_KEY = 'dsh-sidebar-compact:settings:v1';
    const NS = 'sidebar-compact';
    const PANEL_ID = 'sidebar-compact';
    const DEFAULTS = { columns: 4, cell: 44, icon: 20 };
    const clamp = (value, min, max, fallback) => {
      const number = Math.round(Number(value));
      return Number.isFinite(number) ? Math.min(max, Math.max(min, number)) : fallback;
    };
    const normalize = (raw) => ({
      columns: clamp(raw?.columns, 2, 8, DEFAULTS.columns),
      cell: clamp(raw?.cell, 36, 56, DEFAULTS.cell),
      icon: clamp(raw?.icon, 14, 24, DEFAULTS.icon),
    });

    let settings = (() => {
      try {
        return normalize(JSON.parse(window.localStorage.getItem(STORAGE_KEY) || 'null'));
      } catch {
        return { ...DEFAULTS };
      }
    })();
    const listeners = new Set();

    const getSettings = () => settings;

    const applyToNav = (next = settings) => {
      const nav = document.querySelector(NAV_SELECTOR);
      if (!nav) return;
      nav.style.setProperty('--sc-columns', String(next.columns));
      nav.style.setProperty('--sc-cell', `${next.cell}px`);
      nav.style.setProperty('--sc-icon', `${next.icon}px`);
    };

    const updateSettings = (patch) => {
      settings = normalize({ ...settings, ...patch });
      applyToNav(settings);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      } catch {
        /* 隐私模式 / 禁用存储时只影响持久化，不影响本次生效 */
      }
      for (const listener of listeners) listener(settings);
    };

    const subscribe = (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    };

    const HIDDEN_KEY = 'dsh-sidebar-compact:hidden:v1';
    let hidden = (() => {
      try {
        const raw = JSON.parse(window.localStorage.getItem(HIDDEN_KEY) || '[]');
        return new Set(Array.isArray(raw) ? raw.filter((label) => typeof label === 'string') : []);
      } catch {
        return new Set();
      }
    })();
    const hiddenListeners = new Set();
    let ownLabel = '侧栏网格';

    const persistHidden = () => {
      try {
        window.localStorage.setItem(HIDDEN_KEY, JSON.stringify([...hidden]));
      } catch {
        /* 隐私模式 / 禁用存储时只影响持久化 */
      }
    };

    /** 只把入口从网格里收起，不删除宿主注册；本设置入口与「插件」始终保留。 */
    const applyHidden = (nav = document.querySelector(NAV_SELECTOR)) => {
      if (!nav) return;
      const first = nav.querySelector('[class*="_panelEntry"]');
      for (const entry of nav.querySelectorAll('[class*="_panelEntry"]')) {
        const label = entry.querySelector('button[aria-label]')?.getAttribute('aria-label');
        const locked = entry === first || label === ownLabel;
        entry.toggleAttribute('data-sc-hidden', Boolean(label && hidden.has(label) && !locked));
      }
    };

    const setPanelVisible = (label, visible) => {
      if (label === ownLabel) return;
      if (visible) hidden.delete(label);
      else hidden.add(label);
      persistHidden();
      applyHidden();
      for (const listener of hiddenListeners) listener();
    };

    const subscribeHidden = (listener) => {
      hiddenListeners.add(listener);
      return () => hiddenListeners.delete(listener);
    };

    const readPanels = () => {
      const nav = document.querySelector(NAV_SELECTOR);
      if (!nav) return [];
      const first = nav.querySelector('[class*="_panelEntry"]');
      return [...nav.querySelectorAll('[class*="_panelEntry"]')]
        .map((entry) => {
          const label = entry.querySelector('button[aria-label]')?.getAttribute('aria-label') ?? '';
          const locked = entry === first || label === ownLabel;
          return { label, hidden: hidden.has(label), locked };
        })
        .filter((panel) => panel.label !== '');
    };

    const CSS = `
nav[${GRID_ATTR}]{--sc-columns:4;--sc-cell:44px;--sc-icon:20px;display:grid;grid-template-columns:repeat(var(--sc-columns),minmax(0,1fr));gap:4px;margin-bottom:10px}
nav[${GRID_ATTR}]>div[class*="_panelEntry"]{width:100%;min-width:0;border-inline:0;border-radius:var(--dsw-radius-md)}
nav[${GRID_ATTR}]>div[class*="_panelEntry"]>button[class*="_panelRow"],nav[${GRID_ATTR}]>span[class*="_moreAnchor"]>button[class*="_panelRow"]{width:100%;min-height:var(--sc-cell);height:auto;margin:0;padding:0;justify-content:center;gap:0;border-inline:0 solid transparent;border-radius:var(--dsw-radius-md)}
nav[${GRID_ATTR}]>span[class*="_moreAnchor"]{display:block;width:100%;min-width:0}
nav[${GRID_ATTR}]>span[class*="_moreAnchor"]>button[class*="_panelRow"]{width:100%}
nav[${GRID_ATTR}] [class*="_panelTitle"]{display:none}
nav[${GRID_ATTR}] [class*="_panelTrailing"]{display:none!important}
nav[${GRID_ATTR}] [class*="_panelGlyph"] svg{width:var(--sc-icon);height:var(--sc-icon)}
nav[${GRID_ATTR}] [class*="_panelUnpin"]{display:none!important}
nav[class*="_panelList"]>[data-sc-hidden]{display:none}
.dsh-sidebar-tip{position:fixed;z-index:1200;display:inline-flex;align-items:center;max-width:280px;padding:3px 7px;border-radius:var(--dsw-radius-sm);background:var(--dsw-alias-tooltip-bg);color:var(--dsw-static-neutral-bluish-00);font-family:var(--dsw-font-family,inherit);font-size:13px;line-height:20px;white-space:nowrap;pointer-events:none;opacity:0;transform:translateX(-2px);transition:opacity .12s ease,transform .12s ease}
.dsh-sidebar-tip[data-show="true"]{opacity:1;transform:none}
@media (prefers-reduced-motion:reduce){nav[${GRID_ATTR}]{transition:none}.dsh-sidebar-tip{transition:none}}

.sc-page{height:100%;overflow-y:auto;overflow-x:hidden;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-family:var(--dsw-font-family,inherit);-webkit-font-smoothing:antialiased}
.sc-page *,.sc-page *::before,.sc-page *::after{box-sizing:border-box}
.sc-inner{width:100%;max-width:900px;margin:0 auto;padding:48px 40px 64px}
.sc-kicker{display:flex;align-items:center;gap:9px;font-family:var(--dsw-font-family-brand,inherit);font-size:10px;font-weight:500;letter-spacing:.2em;text-transform:uppercase;color:var(--dsw-alias-label-caption)}
.sc-kicker::before{content:"";width:3px;height:3px;border-radius:50%;background:currentColor;opacity:.6}
.sc-title{margin:14px 0 0;font-size:30px;line-height:1.18;font-weight:600;letter-spacing:-.022em}
.sc-intro{margin:12px 0 0;max-width:52ch;font-size:13px;line-height:1.82;color:var(--dsw-alias-label-secondary)}
.sc-body{display:grid;grid-template-columns:320px minmax(0,1fr);gap:34px;margin-top:30px;align-items:start}
@media (max-width:780px){.sc-body{grid-template-columns:minmax(0,1fr)}}
.sc-preview{border:1px solid var(--dsw-alias-border-l1);border-radius:14px;background:var(--dsw-alias-bg-layer-1);padding:16px}
.sc-cardhead{display:flex;align-items:baseline;justify-content:space-between;gap:12px;font-size:12px;font-weight:600;color:var(--dsw-alias-label-secondary)}
.sc-num{font-family:var(--ds-font-family-code,ui-monospace,Consolas,monospace);font-size:10.5px;font-weight:400;color:var(--dsw-alias-label-caption);white-space:nowrap}
.sc-demo{width:280px;max-width:100%;margin:14px auto 2px;padding:12px 8px;border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-specific-sidebar-fill)}
.sc-demo-new{height:38px;border:.5px solid var(--dsw-alias-border-l3);border-radius:12px;display:flex;align-items:center;justify-content:center;gap:6px;font-size:13px;font-weight:500;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-button-elevated-fill)}
.sc-demo-plus{font-size:15px;color:var(--dsw-alias-label-secondary);line-height:1}
.sc-demo-grid{display:grid;grid-template-columns:repeat(var(--sc-columns),minmax(0,1fr));gap:4px;margin-top:10px}
.sc-demo-tile{height:var(--sc-cell);display:flex;align-items:center;justify-content:center;border-radius:var(--dsw-radius-md);color:var(--dsw-alias-label-primary)}
.sc-demo-tile.is-on{background:var(--dsw-alias-interactive-bg-hover)}
.sc-demo-tile svg{width:var(--sc-icon);height:var(--sc-icon)}
.sc-demo-note{margin:10px 2px 0;font-size:10.5px;line-height:1.6;color:var(--dsw-alias-label-caption)}
.sc-controls{display:flex;flex-direction:column;gap:26px;padding-top:2px}
.sc-fieldtop{display:flex;align-items:baseline;justify-content:space-between;gap:16px;margin-bottom:10px}
.sc-label{font-size:13px;font-weight:600}
.sc-badge{font-family:var(--ds-font-family-code,ui-monospace,Consolas,monospace);font-size:11px;color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-2);border-radius:6px;padding:1px 7px;font-variant-numeric:tabular-nums}
.sc-segments{display:flex;gap:6px;flex-wrap:wrap}
.sc-seg{width:42px;height:32px;border-radius:8px;border:1px solid var(--dsw-alias-border-l1);background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;cursor:pointer;transition:background-color .12s ease,color .12s ease,border-color .12s ease}
.sc-seg:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.sc-seg[data-on="true"]{background:var(--dsw-alias-brand-primary);border-color:transparent;color:#fff;font-weight:600}
.sc-range{display:block;width:100%;height:22px;margin:0;background:transparent;cursor:pointer;-webkit-appearance:none;appearance:none}
.sc-range::-webkit-slider-runnable-track{height:4px;border-radius:999px;background:linear-gradient(to right,var(--dsw-alias-label-primary) 0 var(--sc-fill,50%),var(--dsw-alias-border-l2) var(--sc-fill,50%) 100%)}
.sc-range::-webkit-slider-thumb{-webkit-appearance:none;width:14px;height:14px;margin-top:-5px;border-radius:50%;background:var(--dsw-alias-label-primary);border:2px solid var(--dsw-alias-bg-base);box-shadow:0 0 0 1px var(--dsw-alias-border-l2)}
.sc-range::-moz-range-track{height:4px;border-radius:999px;background:linear-gradient(to right,var(--dsw-alias-label-primary) 0 var(--sc-fill,50%),var(--dsw-alias-border-l2) var(--sc-fill,50%) 100%)}
.sc-range::-moz-range-thumb{width:14px;height:14px;border-radius:50%;background:var(--dsw-alias-label-primary);border:2px solid var(--dsw-alias-bg-base);box-shadow:0 0 0 1px var(--dsw-alias-border-l2)}
.sc-hint{margin:9px 0 0;font-size:11px;line-height:1.7;color:var(--dsw-alias-label-caption)}
.sc-panels{margin-top:30px;padding-top:20px;border-top:1px solid var(--dsw-alias-border-l1)}
.sc-panels-head{display:flex;align-items:flex-start;justify-content:space-between;gap:20px}
.sc-panels-head .sc-hint{max-width:52ch}
.sc-link{border:0;background:none;padding:0;font:inherit;font-size:11px;color:var(--dsw-alias-label-caption);cursor:pointer;text-decoration:underline;text-underline-offset:3px;white-space:nowrap}
.sc-link:hover{color:var(--dsw-alias-label-primary)}
.sc-panel-list{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0 26px;margin-top:12px}
@media (max-width:820px){.sc-panel-list{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:560px){.sc-panel-list{grid-template-columns:minmax(0,1fr)}}
.sc-panel-item{display:flex;align-items:center;justify-content:space-between;gap:18px;min-width:0;padding:9px 0;border-bottom:1px solid var(--dsw-alias-border-l1)}
.sc-panel-meta{display:flex;flex-direction:column;gap:1px;min-width:0}
.sc-panel-name{font-size:12.5px;line-height:1.5;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sc-panel-state{font-size:10.5px;line-height:1.5;color:var(--dsw-alias-label-caption)}
.sc-switch{position:relative;flex:none;width:36px;height:20px;padding:0;border:0;border-radius:999px;background:var(--dsw-alias-border-l2);cursor:pointer;transition:background-color .12s ease}
.sc-switch[aria-checked="true"]{background:var(--dsw-alias-brand-primary)}
.sc-switch:disabled{opacity:.35;cursor:default}
.sc-switch-knob{position:absolute;top:3px;left:3px;width:14px;height:14px;border-radius:50%;background:#fff;box-shadow:0 1px 2px #0002;transition:transform .12s ease}
.sc-switch[aria-checked="true"] .sc-switch-knob{transform:translateX(16px)}
.sc-switch:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-alias-brand-primary);outline-offset:2px}
.sc-foot{display:flex;align-items:center;justify-content:space-between;gap:20px;margin-top:26px;padding-top:16px;border-top:1px solid var(--dsw-alias-border-l1)}
.sc-reset{border:1px solid var(--dsw-alias-border-l1);background:transparent;border-radius:8px;padding:6px 13px;font:inherit;font-size:12px;color:var(--dsw-alias-label-secondary);cursor:pointer;transition:background-color .12s ease,color .12s ease}
.sc-reset:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.sc-footnote{font-size:11px;line-height:1.7;color:var(--dsw-alias-label-caption);text-align:right}
.sc-reset:focus-visible,.sc-seg:focus-visible,.sc-range:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-alias-brand-primary);outline-offset:2px}
`;

    const isCollapsed = (root) =>
      [...root.classList].some((name) => name.endsWith('_collapsed'));

    function mount(nav) {
      const root = nav.closest('[class*="_root"]') || nav.parentElement;
      const controller = new AbortController();
      const signal = controller.signal;
      document.querySelectorAll('.dsh-sidebar-tip').forEach((node) => node.remove());
      const tip = document.createElement('div');
      tip.className = 'dsh-sidebar-tip';
      tip.setAttribute('role', 'tooltip');
      tip.setAttribute('aria-hidden', 'true');
      document.body.appendChild(tip);

      let timer = 0;
      let current = null;

      const hide = () => {
        window.clearTimeout(timer);
        current = null;
        tip.dataset.show = 'false';
      };

      const show = (button) => {
        if (!nav.hasAttribute(GRID_ATTR)) return;
        const label = button.getAttribute('aria-label') ||
          button.querySelector('[class*="_panelTitle"]')?.textContent?.trim() ||
          '';
        if (!label) return;
        const rect = button.getBoundingClientRect();
        const rootRect = root.getBoundingClientRect();
        tip.textContent = label;
        tip.style.left = '0px';
        tip.style.top = '0px';
        tip.dataset.show = 'true';
        const width = tip.offsetWidth;
        const height = tip.offsetHeight;
        let left = rootRect.right + 8;
        if (left + width > window.innerWidth - 8) left = Math.max(8, rootRect.left - width - 8);
        let top = rect.top + rect.height / 2 - height / 2;
        top = Math.min(Math.max(8, top), window.innerHeight - height - 8);
        tip.style.left = `${Math.round(left)}px`;
        tip.style.top = `${Math.round(top)}px`;
      };

      const schedule = (button, delay) => {
        if (current === button) return;
        hide();
        current = button;
        timer = window.setTimeout(() => show(button), delay);
      };

      const onPointerOver = (event) => {
        if (!nav.hasAttribute(GRID_ATTR)) return;
        const button = event.target.closest('button');
        if (!button || !nav.contains(button)) return;
        schedule(button, 320);
      };
      const onPointerOut = (event) => {
        if (event.relatedTarget && nav.contains(event.relatedTarget)) return;
        hide();
      };
      const onFocusIn = (event) => {
        const button = event.target.closest('button');
        if (button && nav.contains(button)) schedule(button, 0);
      };

      const sync = () => {
        if (isCollapsed(root)) {
          nav.removeAttribute(GRID_ATTR);
          hide();
        } else {
          nav.setAttribute(GRID_ATTR, '');
        }
        applyToNav();
        applyHidden(nav);
      };

      const observer = new MutationObserver(sync);
      observer.observe(root, { attributes: true, attributeFilter: ['class'] });
      const panelObserver = new MutationObserver(() => applyHidden(nav));
      panelObserver.observe(nav, { childList: true });
      nav.addEventListener('pointerover', onPointerOver, { signal });
      nav.addEventListener('pointerout', onPointerOut, { signal });
      nav.addEventListener('focusin', onFocusIn, { signal });
      nav.addEventListener('focusout', hide, { signal });
      nav.addEventListener('pointerdown', hide, { capture: true, signal });
      nav.addEventListener('click', hide, { capture: true, signal });
      window.addEventListener('scroll', hide, { capture: true, signal });
      window.addEventListener('resize', hide, { signal });
      sync();

      return () => {
        observer.disconnect();
        panelObserver.disconnect();
        controller.abort();
        hide();
        tip.remove();
        nav.removeAttribute(GRID_ATTR);
        for (const entry of nav.querySelectorAll('[data-sc-hidden]')) {
          entry.removeAttribute('data-sc-hidden');
        }
      };
    }

    /** 侧栏入口图标：默认线性风格的“滑杆/调节”图标，和「更多」的网格加号区分开。 */
    function GridSettingsIcon({ size = 16 }) {
      const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' };
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': 'true' },
        h('path', { d: 'M4 6.6h16M4 12h16M4 17.4h16', ...stroke }),
        h('circle', { cx: 9, cy: 6.6, r: 2.1, ...stroke }),
        h('circle', { cx: 15.4, cy: 12, r: 2.1, ...stroke }),
        h('circle', { cx: 11, cy: 17.4, r: 2.1, ...stroke })
      );
    }

    const demoStroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' };
    const demoIcons = [
      () => [
        h('rect', { key: 1, x: 3.5, y: 3.5, width: 7, height: 7, rx: 1.8, ...demoStroke }),
        h('rect', { key: 2, x: 13.5, y: 3.5, width: 7, height: 7, rx: 1.8, ...demoStroke }),
        h('rect', { key: 3, x: 3.5, y: 13.5, width: 7, height: 7, rx: 1.8, ...demoStroke }),
        h('rect', { key: 4, x: 13.5, y: 13.5, width: 7, height: 7, rx: 1.8, ...demoStroke }),
      ],
      () => [
        h('circle', { key: 1, cx: 12, cy: 12, r: 8.2, ...demoStroke }),
        h('path', { key: 2, d: 'M12 7.6V12l3 1.8', ...demoStroke }),
      ],
      () => [
        h('path', { key: 1, d: 'M9 3.4v3.6M15 3.4v3.6', ...demoStroke }),
        h('path', { key: 2, d: 'M7 7h10v3.5a5 5 0 0 1-10 0V7Z', ...demoStroke }),
        h('path', { key: 3, d: 'M12 15.5V20.6M9.6 20.6h4.8', ...demoStroke }),
      ],
      () => [
        h('path', { key: 1, d: 'M5 5.4v13.2', ...demoStroke }),
        h('path', { key: 2, d: 'M9.2 7h9.3M9.2 12h6M9.2 17h8', ...demoStroke }),
      ],
      () => [
        h('rect', { key: 1, x: 5, y: 3.5, width: 13.5, height: 17, rx: 2.2, ...demoStroke }),
        h('path', { key: 2, d: 'M8.6 8h6.3M8.6 11.6h6.3M8.6 15.2h3.6', ...demoStroke }),
      ],
      () => [
        h('rect', { key: 1, x: 6.5, y: 5.5, width: 11, height: 14, rx: 1.8, ...demoStroke }),
        h('path', { key: 2, d: 'M4.5 8.2v9.4a2 2 0 0 0 2 2h7', ...demoStroke }),
      ],
      () => [
        h('rect', { key: 1, x: 3.5, y: 3.5, width: 7, height: 7, rx: 1.6, ...demoStroke }),
        h('rect', { key: 2, x: 13.5, y: 3.5, width: 7, height: 7, rx: 1.6, ...demoStroke }),
        h('rect', { key: 3, x: 3.5, y: 13.5, width: 7, height: 7, rx: 1.6, ...demoStroke }),
        h('path', { key: 4, d: 'M14 17h6M17 14v6', ...demoStroke }),
      ],
      () => [
        h('path', { key: 1, d: 'M4 7.5h16M4 12h16M4 16.5h16', ...demoStroke }),
        h('circle', { key: 2, cx: 9, cy: 7.5, r: 1.5, fill: 'currentColor' }),
        h('circle', { key: 3, cx: 15.5, cy: 12, r: 1.5, fill: 'currentColor' }),
        h('circle', { key: 4, cx: 7.5, cy: 16.5, r: 1.5, fill: 'currentColor' }),
      ],
      () => [
        h('path', { key: 1, d: 'M4.2 9.2 19.2 6.6l1 5.2L5.2 14.4Z', ...demoStroke }),
        h('rect', { key: 2, x: 5.2, y: 14.4, width: 14, height: 5.2, rx: 1.8, ...demoStroke }),
        h('path', { key: 3, d: 'M7.2 7.8l1.8 2.4M11 7.1l1.8 2.4M14.8 6.5l1.8 2.4', ...demoStroke }),
      ],
    ];

    function DemoIcon({ index, size }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': 'true' }, demoIcons[index]());
    }

    /** 预览按真实侧栏的 9 个入口排，全部用默认线性图标。 */
    const previewItems = [
      { kind: 'line', index: 0 },
      { kind: 'line', index: 1 },
      { kind: 'line', index: 2 },
      { kind: 'line', index: 3 },
      { kind: 'line', index: 5 },
      { kind: 'line', index: 8 },
      { kind: 'line', index: 4 },
      { kind: 'line', index: 7 },
      { kind: 'line', index: 6 },
    ];

    function RangeField({ label, value, min, max, unit, hint, onChange }) {
      const percent = Math.round(((value - min) / (max - min)) * 100);
      return h('div', { className: 'sc-field' },
        h('div', { className: 'sc-fieldtop' },
          h('span', { className: 'sc-label' }, label),
          h('span', { className: 'sc-badge' }, `${value}${unit}`)
        ),
        h('input', {
          className: 'sc-range',
          type: 'range',
          min,
          max,
          value,
          style: { '--sc-fill': `${percent}%` },
          'aria-label': label,
          onChange: (event) => onChange(Number(event.target.value)),
        }),
        hint ? h('p', { className: 'sc-hint' }, hint) : null
      );
    }

    function SettingsPanel() {
      const [state, setState] = React.useState(getSettings);
      React.useEffect(() => subscribe(setState), []);
      const [panels, setPanels] = React.useState(() => readPanels());
      React.useEffect(() => {
        const refresh = () => setPanels(readPanels());
        const unsubscribe = subscribeHidden(refresh);
        const nav = document.querySelector(NAV_SELECTOR);
        const observer = nav ? new MutationObserver(refresh) : null;
        observer?.observe(nav, { childList: true, subtree: true });
        const timer = window.setInterval(refresh, 1500);
        refresh();
        return () => {
          unsubscribe();
          observer?.disconnect();
          window.clearInterval(timer);
        };
      }, []);
      const rows = Math.ceil(previewItems.length / state.columns);
      const visibleCount = panels.filter((panel) => panel.locked || !panel.hidden).length;
      const previewStyle = {
        '--sc-columns': String(state.columns),
        '--sc-cell': `${state.cell}px`,
        '--sc-icon': `${state.icon}px`,
      };

      return h('div', { className: 'sc-page' },
        h('div', { className: 'sc-inner' },
          h('header', null,
            h('div', { className: 'sc-kicker' }, 'Sidebar · Grid'),
            h('h1', { className: 'sc-title' }, '侧栏图标网格'),
            h('p', { className: 'sc-intro' },
              '左侧栏的面板入口按这里的设置排成图标网格。改动即时生效，设置保存在本机浏览器。')
          ),
          h('div', { className: 'sc-body' },
            h('section', { className: 'sc-preview' },
              h('div', { className: 'sc-cardhead' },
                h('span', null, '实时预览'),
                h('span', { className: 'sc-num' }, '示意 · 图标网格')
              ),
              h('div', { className: 'sc-demo' },
                h('div', { className: 'sc-demo-new' },
                  h('span', { className: 'sc-demo-plus' }, '+'),
                  '新会话'
                ),
                h('div', { className: 'sc-demo-grid', style: previewStyle },
                  previewItems.map((item, index) =>
                    h('div', {
                      key: index,
                      className: index === 7 ? 'sc-demo-tile is-on' : 'sc-demo-tile',
                    }, h(DemoIcon, { index: item.index, size: state.icon }))
                  )
                ),
                h('p', { className: 'sc-demo-note' },
                  '网格只显示固定住的入口；「更多」始终在最后，名称在悬停或键盘聚焦时显示。')
              )
            ),
            h('section', { className: 'sc-controls' },
              h('div', { className: 'sc-field' },
                h('div', { className: 'sc-fieldtop' },
                  h('span', { className: 'sc-label' }, '一排几个'),
                  h('span', { className: 'sc-badge' }, `${state.columns} 列`)
                ),
                h('div', { className: 'sc-segments' },
                  [2, 3, 4, 5, 6, 7, 8].map((columns) =>
                    h('button', {
                      key: columns,
                      type: 'button',
                      className: 'sc-seg',
                      'data-on': columns === state.columns ? 'true' : 'false',
                      'aria-pressed': columns === state.columns,
                      onClick: () => updateSettings({ columns }),
                    }, columns)
                  )
                ),
                h('p', { className: 'sc-hint' }, `按示意排版调整列数；实际入口随插件增减。想少几行，可以收起不常用的入口。`)
              ),
              h(RangeField, {
                label: '格子高度',
                value: state.cell,
                min: 36,
                max: 56,
                unit: 'px',
                hint: '每个图标可点击区域的高度；越小越紧凑。',
                onChange: (cell) => updateSettings({ cell }),
              }),
              h(RangeField, {
                label: '图标大小',
                value: state.icon,
                min: 14,
                max: 24,
                unit: 'px',
                hint: '图标本身的正方形边长，建议比格子高度小 20–24px。',
                onChange: (icon) => updateSettings({ icon }),
              })
            )
          ),
          h('section', { className: 'sc-panels' },
            h('div', { className: 'sc-panels-head' },
              h('div', null,
                h('div', { className: 'sc-label' }, '固定在侧栏'),
                h('p', { className: 'sc-hint' },
                  '关掉的入口会从图标网格里收起，随时可以在这里重新打开；「插件」和本设置页始终显示。')
              ),
              h('div', { style: { display: 'flex', alignItems: 'center', gap: '14px' } },
                h('span', { className: 'sc-num' }, `${visibleCount} / ${panels.length} 显示`),
                h('button', {
                  type: 'button',
                  className: 'sc-link',
                  onClick: () => {
                    for (const panel of panels) {
                      if (!panel.locked && panel.hidden) setPanelVisible(panel.label, true);
                    }
                  },
                }, '全部显示')
              )
            ),
            h('div', { className: 'sc-panel-list' },
              panels.map((panel) =>
                h('div', { className: 'sc-panel-item', key: panel.label },
                  h('div', { className: 'sc-panel-meta' },
                    h('span', { className: 'sc-panel-name' }, panel.label),
                    h('span', { className: 'sc-panel-state' },
                      panel.locked ? '始终显示' : panel.hidden ? '已收起' : '显示中')
                  ),
                  h('button', {
                    type: 'button',
                    className: 'sc-switch',
                    role: 'switch',
                    'aria-checked': panel.locked ? true : !panel.hidden,
                    'aria-label': `${panel.hidden ? '固定' : '取消固定'} ${panel.label}`,
                    disabled: panel.locked,
                    onClick: () => setPanelVisible(panel.label, panel.hidden),
                  }, h('span', { className: 'sc-switch-knob' }))
                )
              )
            )
          ),
          h('footer', { className: 'sc-foot' },
            h('button', {
              type: 'button',
              className: 'sc-reset',
              onClick: () => updateSettings(DEFAULTS),
            }, '恢复默认'),
            h('span', { className: 'sc-footnote' },
              `默认 ${DEFAULTS.columns} 列 · ${DEFAULTS.cell}px 格子 · ${DEFAULTS.icon}px 图标 · 收起侧栏时保持原样`)
          )
        )
      );
    }

    function apply(ctx) {
      document.getElementById(STYLE_ID)?.remove();
      const style = document.createElement('style');
      style.id = STYLE_ID;
      style.textContent = CSS;
      document.head.appendChild(style);

      const dictionaries = {
        zh: { panel: '侧栏网格' },
        'zh-CN': { panel: '侧栏网格' },
        en: { panel: 'Sidebar grid' },
        'en-US': { panel: 'Sidebar grid' },
      };
      ctx.effect(() => {
        const disposers = Object.entries(dictionaries).map(([locale, dict]) =>
          ctx.locale.register(NS, locale, dict)
        );
        return () => {
          for (const dispose of disposers) dispose();
        };
      }, 'sidebar-compact: dictionaries');

      const t = ctx.locale.bind(NS);
      ownLabel = t('panel');

      ctx.slots.inject('sidebar.panellist', () =>
        ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 60,
          label: () => t('panel'),
          locale: NS,
        }, GridSettingsIcon)
      );
      ctx.slots.inject('main', () =>
        ctx.slots.register({ name: 'main', key: PANEL_ID, locale: NS }, SettingsPanel)
      );

      let disposed = false;
      let cleanup = null;
      let bootTimer = 0;
      let attempts = 0;

      const boot = () => {
        if (disposed) return;
        const nav = document.querySelector(NAV_SELECTOR);
        if (!nav) {
          if (attempts++ < 50) bootTimer = window.setTimeout(boot, 100);
          return;
        }
        cleanup = mount(nav);
        applyToNav();
      };

      ctx.effect(() => {
        boot();
        return () => {
          disposed = true;
          window.clearTimeout(bootTimer);
          cleanup?.();
          cleanup = null;
          style.remove();
        };
      }, 'sidebar-compact: icon grid');
    }

    return {
      name: 'sidebar-compact',
      inject: ['slots', 'locale'],
      apply,
    };
  },
});
