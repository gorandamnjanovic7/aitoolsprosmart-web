// ============================================================================
// FILE: src/apps/shared/v10WhatsappAlert.js
// Live Railway n8n WhatsApp Lead & VIP Alert Dispatcher + Silent Firestore Log
// ============================================================================
import { addDoc, collection } from 'firebase/firestore';
import { db } from '../../firebase';

export const DEFAULT_N8N_WHATSAPP_WEBHOOK =
  'https://n8n-production-720dcf20.up.railway.app/webhook/hermes-vip';

export const WHATSAPP_WEBHOOK_OVERRIDE_KEY = 'v10_n8n_whatsapp_webhook';
export const WHATSAPP_ACTIVITY_LOG_KEY = 'v10_hermes_activity_log';
export const WHATSAPP_ACTIVITY_EVENT = 'v10-whatsapp-alert-logged';
const VIP_OPEN_DEDUP_PREFIX = 'v10_vip_open_alert_sent::';
const MAX_ACTIVITY_ENTRIES = 25;

export function getActiveWhatsappWebhookUrl() {
  if (typeof window !== 'undefined') {
    try {
      const override = window.localStorage.getItem(WHATSAPP_WEBHOOK_OVERRIDE_KEY);
      if (override && /^https?:\/\//i.test(override.trim())) {
        return override.trim();
      }
    } catch {
      // Ignore storage access errors in strict privacy mode
    }
  }
  return DEFAULT_N8N_WHATSAPP_WEBHOOK;
}

export function readRecentWhatsappActivity() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(WHATSAPP_ACTIVITY_LOG_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function appendLocalActivityEntry(entry) {
  if (typeof window === 'undefined') return;
  try {
    const prev = readRecentWhatsappActivity();
    const next = [entry, ...prev].slice(0, MAX_ACTIVITY_ENTRIES);
    window.localStorage.setItem(WHATSAPP_ACTIVITY_LOG_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(WHATSAPP_ACTIVITY_EVENT, { detail: next }));
  } catch {
    // Ignore quota / privacy errors
  }
}

export function subscribeWhatsappActivity(listener) {
  if (typeof window === 'undefined' || typeof listener !== 'function') {
    return () => {};
  }
  const handler = (e) => {
    listener(Array.isArray(e?.detail) ? e.detail : readRecentWhatsappActivity());
  };
  window.addEventListener(WHATSAPP_ACTIVITY_EVENT, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(WHATSAPP_ACTIVITY_EVENT, handler);
    window.removeEventListener('storage', handler);
  };
}

/**
 * Fires a non-blocking POST JSON alert to the live Railway n8n WhatsApp webhook
 * with a silent Firestore fallback log (`v10_hermes_logs`) and local activity trail.
 */
export async function sendV10WhatsappAlert({
  event = 'hermes_chat',
  vipCompany = '',
  industry = '',
  page = '',
  userMessage = '',
  hermesReply = '',
  tier = '',
  email = '',
} = {}) {
  const resolvedPage =
    page ||
    (typeof window !== 'undefined'
      ? `${window.location.pathname}${window.location.search || ''}`
      : '/');

  const payload = {
    event: String(event || 'hermes_chat'),
    vipCompany: String(vipCompany || ''),
    industry: String(industry || ''),
    page: String(resolvedPage),
    userMessage: String(userMessage || ''),
    hermesReply: String(hermesReply || ''),
    tier: String(tier || ''),
    email: String(email || ''),
  };

  const endpoint = getActiveWhatsappWebhookUrl();
  const timestamp = new Date().toISOString();
  let ok = false;
  let status = 0;

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true,
    });
    status = res.status;
    ok = res.ok;
  } catch {
    ok = false;
    status = 0;
  }

  const activityEntry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    ...payload,
    endpoint,
    ok,
    status,
    timestamp,
  };
  appendLocalActivityEntry(activityEntry);

  // Silent Firestore backup log (never blocks UI or emits uncaught errors)
  try {
    void addDoc(collection(db, 'v10_hermes_logs'), {
      ...payload,
      webhookEndpoint: endpoint,
      webhookOk: ok,
      webhookStatus: status,
      createdAt: Date.now(),
      createdAtIso: timestamp,
    }).catch(() => {});
  } catch {
    // Silent fallback
  }

  return { ok, status, endpoint, payload, timestamp };
}

/**
 * Fires `event: "vip_open"` at most once per unique `?vip=...` session via sessionStorage.
 */
export function fireVipOpenAlertOnce({ vipCompany = '', industry = '', page = '' } = {}) {
  const cleanCompany = String(vipCompany || '').trim();
  if (!cleanCompany || typeof window === 'undefined') return Promise.resolve(null);

  const cleanIndustry = String(industry || 'agency').trim().toLowerCase();
  const dedupKey = `${VIP_OPEN_DEDUP_PREFIX}${cleanCompany.toLowerCase()}::${cleanIndustry}`;

  try {
    if (window.sessionStorage.getItem(dedupKey) === '1') {
      return Promise.resolve(null);
    }
    window.sessionStorage.setItem(dedupKey, '1');
  } catch {
    // If sessionStorage is unavailable, continue gracefully
  }

  return sendV10WhatsappAlert({
    event: 'vip_open',
    vipCompany: cleanCompany,
    industry: cleanIndustry,
    page: page || `${window.location.pathname}${window.location.search || ''}`,
    userMessage: `VIP prospect ${cleanCompany} (${cleanIndustry}) opened personalized V10 link.`,
    hermesReply: 'VIP Obsidian & 18K-Gold Concierge Bar activated.',
    tier: '',
    email: '',
  });
}
