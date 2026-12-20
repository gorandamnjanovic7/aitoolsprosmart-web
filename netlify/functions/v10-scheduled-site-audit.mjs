// ============================================================================
// FILE: netlify/functions/v10-scheduled-site-audit.mjs
// Visionary Factory V10 — Production 72-Hour Scheduled Site Health Audit
//
// Runs every 3 days at 06:00 UTC (`0 6 */3 * *`) on published Netlify deploys.
// Probes all core public routes + sitemap from `v10AutoCatalogManifest.json`
// on https://aitoolsprosmart.com and logs structured health/warning telemetry
// to Netlify Functions logs.
// Strictly read-only: zero database writes, zero billing/payment mutations.
// ============================================================================

import autoCatalogManifest from '../../src/data/v10AutoCatalogManifest.json' with { type: 'json' };

const SITE_ORIGIN = autoCatalogManifest?.siteOrigin || 'https://aitoolsprosmart.com';
const REQUEST_TIMEOUT_MS = 6500;
const CONCURRENCY = 6;

function buildAuditUrls(manifest) {
  const core = Array.isArray(manifest?.routes?.coreProductRoutes)
    ? manifest.routes.coreProductRoutes
    : ['/apps', '/stock', '/stock-2', '/standard-mockup', '/video-ads', '/ai-agents', '/pdf-translator', '/ui-ux/showcases', '/obsidian-gold'];

  const flagshipStudios = (manifest?.studios?.list || [])
    .slice(0, 8)
    .map((s) => s?.path)
    .filter(Boolean);

  const uniquePaths = Array.from(new Set(['/', '/sitemap.xml', ...core, ...flagshipStudios]));
  return uniquePaths.map((p) => (p === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${p}`));
}

async function probeUrl(url) {
  const startedAt = Date.now();
  try {
    let res = await fetch(url, {
      method: 'HEAD',
      redirect: 'follow',
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      headers: { 'User-Agent': 'V10-Scheduled-72h-Site-Audit/1.0' }
    });

    if (res.status === 405 || res.status === 501) {
      res = await fetch(url, {
        method: 'GET',
        redirect: 'follow',
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        headers: { 'User-Agent': 'V10-Scheduled-72h-Site-Audit/1.0' }
      });
    }

    return {
      url,
      ok: res.status >= 200 && res.status < 400,
      status: res.status,
      durationMs: Date.now() - startedAt
    };
  } catch (err) {
    return {
      url,
      ok: false,
      status: 0,
      error: err?.message || 'Fetch error',
      durationMs: Date.now() - startedAt
    };
  }
}

async function runBoundedProbes(urls) {
  const results = [];
  let cursor = 0;

  async function worker() {
    while (cursor < urls.length) {
      const idx = cursor;
      cursor += 1;
      results[idx] = await probeUrl(urls[idx]);
    }
  }

  const workers = Array.from({ length: Math.min(CONCURRENCY, urls.length) }, () => worker());
  await Promise.all(workers);
  return results;
}

export default async (req) => {
  let nextRun = null;
  try {
    const payload = await req.json();
    nextRun = payload?.next_run || null;
  } catch {
    nextRun = null;
  }

  const urls = buildAuditUrls(autoCatalogManifest);
  const results = await runBoundedProbes(urls);
  const failed = results.filter((r) => !r.ok);
  const slow = results.filter((r) => r.ok && r.durationMs > 3000);

  const summary = {
    service: 'v10-scheduled-site-audit',
    checkedAt: new Date().toISOString(),
    nextRun,
    siteOrigin: SITE_ORIGIN,
    manifestLastSyncedAt: autoCatalogManifest?.lastSyncedAt || null,
    manifestHealthStatus: autoCatalogManifest?.health?.status || 'UNKNOWN',
    studiosTotal: autoCatalogManifest?.studios?.total ?? 0,
    auditedStudios: autoCatalogManifest?.studios?.audited ?? 0,
    checkedUrls: results.length,
    okCount: results.length - failed.length,
    failedCount: failed.length,
    slowCount: slow.length,
    status: failed.length === 0 ? 'PASS' : 'WARN',
    failedRoutes: failed,
    slowRoutes: slow.map((s) => ({ url: s.url, durationMs: s.durationMs }))
  };

  if (failed.length > 0) {
    console.warn('[V10 72H SCHEDULED AUDIT WARNING]', JSON.stringify(summary));
  } else {
    console.log('[V10 72H SCHEDULED AUDIT PASS]', JSON.stringify(summary));
  }

  return new Response(JSON.stringify(summary), {
    status: 200,
    headers: { 'Content-Type': 'application/json; charset=utf-8' }
  });
};

// Every 3 days at 06:00 UTC
export const config = {
  schedule: '0 6 */3 * *'
};
