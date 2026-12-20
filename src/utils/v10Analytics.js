// ============================================================================
// FAJL: src/utils/v10Analytics.js
// NAMENA: Human-verified GA4 telemetrija (0 dogadjaja za email-botove / skenere)
// Aktivira se ISKLJUCIVO nakon stvarne ljudske interakcije (pointermove/touchstart/wheel/keydown)
// ============================================================================
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { APPS_REGISTRY } from '../apps/appsRegistry';

const LIVE_STUDIO_COUNT = APPS_REGISTRY.length;

let isHumanVerified = false;
const humanListeners = new Set();

function isTelemetryAllowed() {
  if (typeof window === 'undefined') return false;
  try {
    if (window.localStorage?.getItem('developer_mode') === 'true') return false;
  } catch {
    // ignore storage access errors
  }
  return typeof window.gtag === 'function';
}

function markHumanVerified() {
  if (isHumanVerified) return;
  isHumanVerified = true;
  humanListeners.forEach((cb) => {
    try {
      cb();
    } catch {
      // ignore callback error
    }
  });
  humanListeners.clear();
}

function ensureHumanVerificationListeners() {
  if (typeof window === 'undefined' || isHumanVerified) return;
  const onHumanSignal = () => {
    markHumanVerified();
    window.removeEventListener('pointermove', onHumanSignal, true);
    window.removeEventListener('touchstart', onHumanSignal, true);
    window.removeEventListener('wheel', onHumanSignal, true);
    window.removeEventListener('keydown', onHumanSignal, true);
  };
  window.addEventListener('pointermove', onHumanSignal, { passive: true, capture: true, once: true });
  window.addEventListener('touchstart', onHumanSignal, { passive: true, capture: true, once: true });
  window.addEventListener('wheel', onHumanSignal, { passive: true, capture: true, once: true });
  window.addEventListener('keydown', onHumanSignal, { passive: true, capture: true, once: true });
}

function sendVerifiedGtagEvent(eventName, params = {}) {
  if (!isTelemetryAllowed() || !isHumanVerified) return;
  try {
    window.gtag('event', eventName, {
      human_verified: true,
      page_path: window.location.pathname,
      ...params,
    });
  } catch {
    // ignore gtag failures
  }
}

export function trackQuickLaunchClick({ source = 'hero_quick_bar', label = '', destination = '', category = 'quick_launch' } = {}) {
  markHumanVerified();
  sendVerifiedGtagEvent('v10_quick_launch_click', {
    event_category: category,
    source,
    cta_label: label,
    destination,
  });
}

const KEY_SECTIONS = [
  { id: 'v10-b2b-starter-deals', key: 'b2b_starter_deals', name: 'Instant B2B Starter Packs ($49-$199)' },
  { id: 'v10-video-ads-spotlight', key: 'video_ads_spotlight', name: '4K Video Ads & Brand Simulator' },
  { id: 'interactive-showcases', key: '60fps_portals', name: '60FPS Portals' },
  { id: 'v10-ai-agents-spotlight', key: 'ai_agents_spotlight', name: 'White-Label AI Agents & Hermes OS' },
  { id: 'v10-arsenal-showcase', key: 'enterprise_studios', name: `${LIVE_STUDIO_COUNT} Enterprise Studios` },
  { id: 'v10-150mp-protocol', key: '150mp_protocol', name: '150MP Protocol' },
];

const SCROLL_THRESHOLDS = [25, 50, 75];
const ENGAGEMENT_MILESTONES_SEC = [15, 45];

export function V10HumanTelemetry() {
  const location = useLocation();

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    ensureHumanVerificationListeners();

    const pagePath = location.pathname || '/';
    let activeSeconds = 0;
    const firedEngagements = new Set();
    const firedScrollDepths = new Set();
    const firedSections = new Set();

    let timerId = null;
    let rafPending = false;
    let sectionObserver = null;

    const checkScrollDepth = () => {
      rafPending = false;
      if (!isHumanVerified) return;
      const docEl = document.documentElement;
      const scrollHeight = Math.max(docEl.scrollHeight, document.body?.scrollHeight || 0);
      const viewportHeight = window.innerHeight || docEl.clientHeight || 0;
      const maxScrollable = scrollHeight - viewportHeight;
      if (maxScrollable <= 100) return;

      const pct = Math.min(100, Math.round((window.scrollY / maxScrollable) * 100));
      for (const threshold of SCROLL_THRESHOLDS) {
        if (pct >= threshold && !firedScrollDepths.has(threshold)) {
          firedScrollDepths.add(threshold);
          sendVerifiedGtagEvent('v10_scroll_depth', {
            event_category: 'engagement',
            percent_scrolled: threshold,
            page_path: pagePath,
          });
        }
      }
    };

    const handleScroll = () => {
      if (!isHumanVerified || rafPending) return;
      rafPending = true;
      window.requestAnimationFrame(checkScrollDepth);
    };

    const attachSectionObservers = () => {
      if (!isHumanVerified || typeof IntersectionObserver === 'undefined') return;
      if (sectionObserver) sectionObserver.disconnect();

      sectionObserver = new IntersectionObserver(
        (entries) => {
          if (!isHumanVerified) return;
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const meta = KEY_SECTIONS.find((s) => s.id === entry.target.id);
            if (!meta || firedSections.has(meta.key)) continue;
            firedSections.add(meta.key);
            sendVerifiedGtagEvent('v10_section_view', {
              event_category: 'engagement',
              section_id: meta.key,
              section_name: meta.name,
              page_path: pagePath,
            });
          }
        },
        { threshold: 0.2 }
      );

      KEY_SECTIONS.forEach((sec) => {
        const el = document.getElementById(sec.id);
        if (el) sectionObserver.observe(el);
      });
    };

    const startHumanSession = () => {
      if (timerId !== null) return;
      timerId = window.setInterval(() => {
        if (document.visibilityState !== 'visible') return;
        activeSeconds += 1;
        for (const sec of ENGAGEMENT_MILESTONES_SEC) {
          if (activeSeconds >= sec && !firedEngagements.has(sec)) {
            firedEngagements.add(sec);
            sendVerifiedGtagEvent('v10_human_engaged', {
              event_category: 'engagement',
              engagement_milestone: `${sec}s`,
              engagement_seconds: sec,
              page_path: pagePath,
            });
          }
        }
        if (firedEngagements.size >= ENGAGEMENT_MILESTONES_SEC.length && timerId !== null) {
          window.clearInterval(timerId);
          timerId = null;
        }
      }, 1000);

      attachSectionObservers();
      checkScrollDepth();
    };

    // Re-attach section observers briefly after route mount so lazy/dynamic sections register
    const reobserveTimeout = window.setTimeout(() => {
      if (isHumanVerified) attachSectionObservers();
    }, 800);

    if (isHumanVerified) {
      startHumanSession();
    } else {
      humanListeners.add(startHumanSession);
    }

    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      humanListeners.delete(startHumanSession);
      window.clearTimeout(reobserveTimeout);
      if (timerId !== null) window.clearInterval(timerId);
      if (sectionObserver) sectionObserver.disconnect();
      window.removeEventListener('scroll', handleScroll);
    };
  }, [location.pathname]);

  return null;
}

export default V10HumanTelemetry;
