/* ============================================================================
 * Visionary Factory V10 — Unified Floating Portal Switcher + HOME Dock
 * File: /web/v10-portal-nav.js
 * Connects all 6 standalone 60FPS luxury web portals + direct return to /
 * Zero dependencies · Scoped luxury obsidian-gold glassmorphism · Desktop & Mobile
 * ============================================================================ */
(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (window.__V10_PORTAL_NAV_INIT__) return;
  window.__V10_PORTAL_NAV_INIT__ = true;

  var PORTALS = [
    {
      id: 'watches',
      label: 'Watches — Swiss Chronograph',
      shortLabel: 'Watches',
      meta: '60FPS Exploded Calibres',
      href: '/web/watches/index.html',
      prefix: '/web/watches',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="6"/><polyline points="12 9 12 12 14 13.5"/><path d="M9.5 6.3 10.2 3h3.6l.7 3.3"/><path d="M9.5 17.7 10.2 21h3.6l.7-3.3"/></svg>'
    },
    {
      id: 'villas',
      label: 'Villas — Architectural Estates',
      shortLabel: 'Villas',
      meta: 'Ultra-Prime Sanctuaries',
      href: '/web/villas/index.html',
      prefix: '/web/villas',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21h18"/><path d="M5 21V9l7-5 7 5v12"/><path d="M9 21v-6h6v6"/></svg>'
    },
    {
      id: 'jewelry',
      label: 'Diamonds — Maison Lumière',
      shortLabel: 'Diamonds',
      meta: 'Levitating High Jewelry',
      href: '/web/jewelry/index.html',
      prefix: '/web/jewelry',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20"/><path d="M12 21 8.5 9 10.5 3"/><path d="M12 21 15.5 9 13.5 3"/></svg>'
    },
    {
      id: 'superyachts',
      label: 'Yachts — Superyachts Fleet (5)',
      shortLabel: 'Yachts (5)',
      meta: '5 Scroll-Exploded Vessels',
      href: '/web/superyachts/index.html',
      prefix: '/web/superyachts',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="5" r="2.2"/><line x1="12" y1="7.2" x2="12" y2="21"/><path d="M5 12H3a9 9 0 0 0 18 0h-2"/><path d="M8 10h8"/></svg>'
    },
    {
      id: 'aviation',
      label: 'Aviation — Private Jets Fleet (4)',
      shortLabel: 'Aviation (4)',
      meta: 'Hub + 3 Flagship Jets',
      href: '/web/aviation/index.html',
      prefix: '/web/aviation',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>'
    },
    {
      id: 'restaurants',
      label: 'Restaurants — Sunlit Collection (10)',
      shortLabel: 'Restaurants (10)',
      meta: '10 Bespoke Culinary Portals',
      href: '/web/restaurants/index.html',
      prefix: '/web/restaurants',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>'
    }
  ];

  function getActivePortal() {
    var path = (window.location.pathname || '').toLowerCase();
    for (var i = 0; i < PORTALS.length; i += 1) {
      if (path.indexOf(PORTALS[i].prefix) === 0) {
        return PORTALS[i];
      }
    }
    return null;
  }

  function injectStyles() {
    if (document.getElementById('v10-portal-nav-style')) return;
    var style = document.createElement('style');
    style.id = 'v10-portal-nav-style';
    style.textContent = [
      '#v10-portal-nav-root, #v10-portal-nav-root * {',
      '  box-sizing: border-box;',
      '  font-family: "Plus Jakarta Sans", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;',
      '  -webkit-font-smoothing: antialiased;',
      '}',
      '#v10-portal-nav-root {',
      '  position: fixed;',
      '  left: 50%;',
      '  bottom: max(14px, env(safe-area-inset-bottom, 14px));',
      '  transform: translateX(-50%);',
      '  z-index: 2147483000;',
      '  max-width: calc(100vw - 20px);',
      '  display: flex;',
      '  flex-direction: column;',
      '  align-items: center;',
      '  pointer-events: none;',
      '}',
      '#v10-portal-nav-root .v10-pnav-dock {',
      '  pointer-events: auto;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 4px;',
      '  padding: 4px;',
      '  border-radius: 9999px;',
      '  background: rgba(8, 11, 18, 0.88);',
      '  backdrop-filter: blur(18px);',
      '  -webkit-backdrop-filter: blur(18px);',
      '  border: 1px solid rgba(212, 175, 55, 0.45);',
      '  box-shadow: 0 14px 42px rgba(0, 0, 0, 0.52), 0 0 0 1px rgba(255, 255, 255, 0.06) inset;',
      '  max-width: 100%;',
      '}',
      '#v10-portal-nav-root .v10-pnav-home,',
      '#v10-portal-nav-root .v10-pnav-trigger {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  gap: 7px;',
      '  min-height: 44px;',
      '  padding: 0 15px;',
      '  border-radius: 9999px;',
      '  border: 1px solid transparent;',
      '  background: transparent;',
      '  color: #F4F1EA;',
      '  font-size: 11px;',
      '  font-weight: 700;',
      '  letter-spacing: 0.11em;',
      '  text-transform: uppercase;',
      '  text-decoration: none;',
      '  white-space: nowrap;',
      '  cursor: pointer;',
      '  transition: background 0.2s ease, border-color 0.2s ease, color 0.2s ease, transform 0.18s ease;',
      '  line-height: 1;',
      '}',
      '#v10-portal-nav-root .v10-pnav-home {',
      '  background: rgba(255, 255, 255, 0.05);',
      '  border-color: rgba(255, 255, 255, 0.10);',
      '}',
      '#v10-portal-nav-root .v10-pnav-home:hover,',
      '#v10-portal-nav-root .v10-pnav-home:focus-visible {',
      '  background: rgba(212, 175, 55, 0.18);',
      '  border-color: rgba(212, 175, 55, 0.72);',
      '  color: #F5E1A4;',
      '  outline: none;',
      '}',
      '#v10-portal-nav-root .v10-pnav-trigger {',
      '  background: linear-gradient(135deg, rgba(212, 175, 55, 0.18), rgba(212, 175, 55, 0.08));',
      '  border-color: rgba(212, 175, 55, 0.42);',
      '  color: #F5E1A4;',
      '}',
      '#v10-portal-nav-root .v10-pnav-trigger:hover,',
      '#v10-portal-nav-root .v10-pnav-trigger:focus-visible,',
      '#v10-portal-nav-root.v10-open .v10-pnav-trigger {',
      '  background: linear-gradient(135deg, rgba(212, 175, 55, 0.30), rgba(212, 175, 55, 0.15));',
      '  border-color: rgba(243, 229, 171, 0.85);',
      '  color: #FFFFFF;',
      '  outline: none;',
      '}',
      '#v10-portal-nav-root .v10-pnav-divider {',
      '  width: 1px;',
      '  height: 22px;',
      '  background: rgba(212, 175, 55, 0.28);',
      '  flex-shrink: 0;',
      '}',
      '#v10-portal-nav-root .v10-pnav-svg {',
      '  width: 14px;',
      '  height: 14px;',
      '  flex-shrink: 0;',
      '  display: inline-block;',
      '}',
      '#v10-portal-nav-root .v10-pnav-dot {',
      '  width: 7px;',
      '  height: 7px;',
      '  border-radius: 9999px;',
      '  background: #E5C158;',
      '  box-shadow: 0 0 10px rgba(229, 193, 88, 0.9);',
      '  flex-shrink: 0;',
      '}',
      '#v10-portal-nav-root .v10-pnav-chev {',
      '  width: 13px;',
      '  height: 13px;',
      '  flex-shrink: 0;',
      '  transition: transform 0.22s ease;',
      '}',
      '#v10-portal-nav-root.v10-open .v10-pnav-chev {',
      '  transform: rotate(180deg);',
      '}',
      '#v10-portal-nav-root .v10-pnav-current-tag {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  padding: 3px 7px;',
      '  border-radius: 9999px;',
      '  background: rgba(0, 0, 0, 0.45);',
      '  border: 1px solid rgba(212, 175, 55, 0.35);',
      '  color: #E5C158;',
      '  font-size: 9px;',
      '  font-weight: 800;',
      '  letter-spacing: 0.08em;',
      '}',
      '#v10-portal-nav-root .v10-pnav-menu {',
      '  pointer-events: none;',
      '  position: absolute;',
      '  bottom: calc(100% + 12px);',
      '  left: 50%;',
      '  transform: translateX(-50%) translateY(10px) scale(0.97);',
      '  width: min(368px, calc(100vw - 24px));',
      '  max-height: min(74vh, 520px);',
      '  overflow-y: auto;',
      '  border-radius: 20px;',
      '  background: rgba(8, 11, 18, 0.94);',
      '  backdrop-filter: blur(22px);',
      '  -webkit-backdrop-filter: blur(22px);',
      '  border: 1px solid rgba(212, 175, 55, 0.45);',
      '  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.72), 0 0 0 1px rgba(255, 255, 255, 0.05) inset;',
      '  padding: 10px;',
      '  opacity: 0;',
      '  visibility: hidden;',
      '  transition: opacity 0.2s ease, transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), visibility 0.2s ease;',
      '}',
      '#v10-portal-nav-root.v10-open .v10-pnav-menu {',
      '  pointer-events: auto;',
      '  opacity: 1;',
      '  visibility: visible;',
      '  transform: translateX(-50%) translateY(0) scale(1);',
      '}',
      '#v10-portal-nav-root .v10-pnav-menu-head {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 8px;',
      '  padding: 6px 10px 10px;',
      '  margin-bottom: 6px;',
      '  border-bottom: 1px solid rgba(255, 255, 255, 0.10);',
      '}',
      '#v10-portal-nav-root .v10-pnav-brand {',
      '  font-size: 9.5px;',
      '  font-weight: 800;',
      '  letter-spacing: 0.18em;',
      '  text-transform: uppercase;',
      '  color: #E5C158;',
      '}',
      '#v10-portal-nav-root .v10-pnav-count {',
      '  font-size: 9px;',
      '  font-weight: 700;',
      '  letter-spacing: 0.1em;',
      '  text-transform: uppercase;',
      '  color: rgba(244, 241, 234, 0.68);',
      '}',
      '#v10-portal-nav-root .v10-pnav-list {',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 4px;',
      '}',
      '#v10-portal-nav-root .v10-pnav-item {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 10px;',
      '  min-height: 46px;',
      '  padding: 8px 11px;',
      '  border-radius: 13px;',
      '  border: 1px solid rgba(255, 255, 255, 0.06);',
      '  background: rgba(255, 255, 255, 0.03);',
      '  color: #F4F1EA;',
      '  text-decoration: none;',
      '  transition: background 0.18s ease, border-color 0.18s ease, transform 0.16s ease;',
      '}',
      '#v10-portal-nav-root .v10-pnav-item:hover,',
      '#v10-portal-nav-root .v10-pnav-item:focus-visible {',
      '  background: rgba(212, 175, 55, 0.14);',
      '  border-color: rgba(212, 175, 55, 0.55);',
      '  outline: none;',
      '}',
      '#v10-portal-nav-root .v10-pnav-item.is-active {',
      '  background: linear-gradient(135deg, rgba(212, 175, 55, 0.22), rgba(212, 175, 55, 0.08));',
      '  border-color: rgba(229, 193, 88, 0.72);',
      '  box-shadow: 0 0 20px rgba(212, 175, 55, 0.14);',
      '}',
      '#v10-portal-nav-root .v10-pnav-item-left {',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 10px;',
      '  min-width: 0;',
      '  flex: 1;',
      '}',
      '#v10-portal-nav-root .v10-pnav-icon {',
      '  width: 30px;',
      '  height: 30px;',
      '  border-radius: 9px;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  background: rgba(255, 255, 255, 0.06);',
      '  border: 1px solid rgba(255, 255, 255, 0.10);',
      '  color: #E5C158;',
      '  flex-shrink: 0;',
      '}',
      '#v10-portal-nav-root .v10-pnav-item.is-active .v10-pnav-icon {',
      '  background: rgba(212, 175, 55, 0.24);',
      '  border-color: rgba(243, 229, 171, 0.65);',
      '  color: #FFF4CC;',
      '}',
      '#v10-portal-nav-root .v10-pnav-icon svg {',
      '  width: 15px;',
      '  height: 15px;',
      '}',
      '#v10-portal-nav-root .v10-pnav-text {',
      '  display: flex;',
      '  flex-direction: column;',
      '  min-width: 0;',
      '  text-align: left;',
      '}',
      '#v10-portal-nav-root .v10-pnav-title {',
      '  font-size: 12px;',
      '  font-weight: 700;',
      '  color: #FFFFFF;',
      '  line-height: 1.25;',
      '  overflow: hidden;',
      '  text-overflow: ellipsis;',
      '  white-space: nowrap;',
      '}',
      '#v10-portal-nav-root .v10-pnav-item.is-active .v10-pnav-title {',
      '  color: #F8E6A8;',
      '}',
      '#v10-portal-nav-root .v10-pnav-meta {',
      '  font-size: 10px;',
      '  font-weight: 500;',
      '  color: rgba(226, 232, 240, 0.68);',
      '  line-height: 1.25;',
      '  margin-top: 2px;',
      '  overflow: hidden;',
      '  text-overflow: ellipsis;',
      '  white-space: nowrap;',
      '}',
      '#v10-portal-nav-root .v10-pnav-active-pill {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 5px;',
      '  padding: 4px 8px;',
      '  border-radius: 9999px;',
      '  background: rgba(212, 175, 55, 0.22);',
      '  border: 1px solid rgba(229, 193, 88, 0.65);',
      '  color: #F8E6A8;',
      '  font-size: 8.5px;',
      '  font-weight: 800;',
      '  letter-spacing: 0.12em;',
      '  text-transform: uppercase;',
      '  flex-shrink: 0;',
      '}',
      '#v10-portal-nav-root .v10-pnav-arrow {',
      '  color: rgba(229, 193, 88, 0.72);',
      '  font-size: 13px;',
      '  font-weight: 700;',
      '  flex-shrink: 0;',
      '  padding-right: 2px;',
      '}',
      '#v10-portal-nav-root .v10-pnav-footer {',
      '  margin-top: 8px;',
      '  padding-top: 8px;',
      '  border-top: 1px solid rgba(255, 255, 255, 0.10);',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 8px;',
      '}',
      '#v10-portal-nav-root .v10-pnav-footer a {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  gap: 6px;',
      '  min-height: 44px;',
      '  flex: 1;',
      '  padding: 0 12px;',
      '  border-radius: 11px;',
      '  background: rgba(255, 255, 255, 0.04);',
      '  border: 1px solid rgba(255, 255, 255, 0.10);',
      '  color: #E2E8F0;',
      '  font-size: 10px;',
      '  font-weight: 700;',
      '  letter-spacing: 0.09em;',
      '  text-transform: uppercase;',
      '  text-decoration: none;',
      '  transition: background 0.18s ease, border-color 0.18s ease, color 0.18s ease;',
      '}',
      '#v10-portal-nav-root .v10-pnav-footer a:hover {',
      '  background: rgba(212, 175, 55, 0.18);',
      '  border-color: rgba(212, 175, 55, 0.60);',
      '  color: #F8E6A8;',
      '}',
      '@media (max-width: 560px) {',
      '  #v10-portal-nav-root .v10-pnav-current-tag {',
      '    display: none;',
      '  }',
      '  #v10-portal-nav-root .v10-pnav-home,',
      '  #v10-portal-nav-root .v10-pnav-trigger {',
      '    padding: 0 12px;',
      '    font-size: 10.5px;',
      '    letter-spacing: 0.08em;',
      '    gap: 6px;',
      '  }',
      '  #v10-portal-nav-root .v10-pnav-title {',
      '    font-size: 11.5px;',
      '  }',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  function buildDock() {
    if (document.getElementById('v10-portal-nav-root')) return;
    injectStyles();

    var activePortal = getActivePortal();
    var root = document.createElement('div');
    root.id = 'v10-portal-nav-root';
    root.setAttribute('role', 'navigation');
    root.setAttribute('aria-label', 'AI Tools Pro Smart 60FPS Portal Switcher');

    var menuHtml = [
      '<div class="v10-pnav-menu" id="v10-portal-nav-menu" role="menu" aria-label="60FPS Luxury Portals">',
      '  <div class="v10-pnav-menu-head">',
      '    <span class="v10-pnav-brand">AI TOOLS PRO SMART · V10</span>',
      '    <span class="v10-pnav-count">6 LIVE 60FPS PORTALS</span>',
      '  </div>',
      '  <div class="v10-pnav-list">'
    ];

    for (var i = 0; i < PORTALS.length; i += 1) {
      var p = PORTALS[i];
      var isActive = activePortal && activePortal.id === p.id;
      menuHtml.push(
        '    <a href="' + p.href + '" role="menuitem" class="v10-pnav-item' + (isActive ? ' is-active' : '') + '"' + (isActive ? ' aria-current="page"' : '') + '>',
        '      <span class="v10-pnav-item-left">',
        '        <span class="v10-pnav-icon">' + p.icon + '</span>',
        '        <span class="v10-pnav-text">',
        '          <span class="v10-pnav-title">' + p.label + '</span>',
        '          <span class="v10-pnav-meta">' + p.meta + '</span>',
        '        </span>',
        '      </span>',
        isActive
          ? '      <span class="v10-pnav-active-pill"><span class="v10-pnav-dot"></span>ACTIVE</span>'
          : '      <span class="v10-pnav-arrow" aria-hidden="true">↗</span>',
        '    </a>'
      );
    }

    menuHtml.push(
      '  </div>',
      '  <div class="v10-pnav-footer">',
      '    <a href="/ui-ux/showcases">All 60FPS Showcases &amp; Licensing ↗</a>',
      '  </div>',
      '</div>'
    );

    var homeIconSvg =
      '<svg class="v10-pnav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M3 10.5 12 3l9 7.5"/>' +
      '<path d="M5.5 9.5V20a1 1 0 0 0 1 1h4.5v-6h2v6h4.5a1 1 0 0 0 1-1V9.5"/>' +
      '</svg>';

    var chevSvg =
      '<svg class="v10-pnav-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<polyline points="6 9 12 15 18 9"/>' +
      '</svg>';

    var currentTagHtml = activePortal
      ? '<span class="v10-pnav-current-tag">' + activePortal.shortLabel + '</span>'
      : '';

    var dockHtml =
      '<div class="v10-pnav-dock">' +
      '  <a href="/" class="v10-pnav-home" aria-label="Return to AI Tools Pro Smart Homepage">' +
      homeIconSvg +
      '    <span>← HOME</span>' +
      '  </a>' +
      '  <span class="v10-pnav-divider" aria-hidden="true"></span>' +
      '  <button type="button" class="v10-pnav-trigger" id="v10-portal-nav-trigger" aria-expanded="false" aria-haspopup="menu" aria-controls="v10-portal-nav-menu">' +
      '    <span class="v10-pnav-dot" aria-hidden="true"></span>' +
      '    <span>60FPS PORTALS</span>' +
      currentTagHtml +
      chevSvg +
      '  </button>' +
      '</div>';

    root.innerHTML = menuHtml.join('\n') + dockHtml;
    document.body.appendChild(root);

    var trigger = document.getElementById('v10-portal-nav-trigger');
    function setOpen(nextOpen) {
      if (nextOpen) {
        root.classList.add('v10-open');
        if (trigger) trigger.setAttribute('aria-expanded', 'true');
      } else {
        root.classList.remove('v10-open');
        if (trigger) trigger.setAttribute('aria-expanded', 'false');
      }
    }

    if (trigger) {
      trigger.addEventListener('click', function (evt) {
        evt.stopPropagation();
        setOpen(!root.classList.contains('v10-open'));
      });
    }

    document.addEventListener('click', function (evt) {
      if (!root.contains(evt.target)) {
        setOpen(false);
      }
    });

    document.addEventListener('keydown', function (evt) {
      if (evt.key === 'Escape') {
        setOpen(false);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', buildDock);
  } else {
    buildDock();
  }
})();
