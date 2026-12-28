/* global process */

async function parseJsonSafe(response) {
  const rawText = await response.text();
  if (!rawText) return {};
  try {
    return JSON.parse(rawText);
  } catch {
    return { raw: rawText };
  }
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const rawCode = req.query?.code;
  const code = String(Array.isArray(rawCode) ? rawCode[0] : rawCode || '').trim();

  // 1. Kada AppSumo klikne "Validate" na OAuth redirect URL, šalje prazan GET bez ?code=
  // Mora da vrati čist 200 OK text/html (bez 302 redirekcije!)
  if (!code) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Visionary Factory V10 — AppSumo Activation</title>
  <style>
    body { background:#0a0a0c; color:#f4f4f6; font-family:system-ui,sans-serif; display:flex; align-items:center; justify-content:center; min-height:100vh; margin:0; }
    .card { background:#141418; border:1px solid #2a2a32; border-radius:16px; padding:32px; max-width:460px; text-align:center; }
    a { display:inline-block; margin-top:18px; padding:12px 24px; background:#f59e0b; color:#000; font-weight:700; text-decoration:none; border-radius:8px; }
  </style>
</head>
<body>
  <div class="card">
    <h1>Visionary Factory V10</h1>
    <p>AppSumo Licensing Endpoint Ready. Activate your purchase from your AppSumo dashboard to unlock your V10 workspace and all 24 Browser Studios.</p>
    <a href="https://aitoolsprosmart.com/appsumo-activate">Open License Activation</a>
  </div>
</body>
</html>`);
  }

  // 2. Kada kupac (ili AppSumo OAuth test) dođe sa ?code=...
  const clientId = (process.env.APPSUMO_CLIENT_ID || '').trim() || '082800402862';
  const clientSecret = (process.env.APPSUMO_CLIENT_SECRET || '').trim();
  const redirectUri =
    (process.env.APPSUMO_REDIRECT_URI || '').trim() ||
    'https://aitoolsprosmart.com/api/appsumo-oauth';

  if (!clientId || !clientSecret) {
    return res.status(500).json({
      error: 'APPSUMO_CLIENT_ID or APPSUMO_CLIENT_SECRET is missing in server environment',
    });
  }

  try {
    // Čist JSON POST za razmenu code -> access_token (bez Basic Auth hedera)
    const tokenResp = await fetch('https://appsumo.com/openid/token/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });

    const tokenData = await parseJsonSafe(tokenResp);
    if (!tokenResp.ok || !tokenData.access_token) {
      return res.status(400).json({
        error: 'Failed to exchange AppSumo OAuth code',
        details: tokenData,
      });
    }

    // Dohvatanje license_key pomoću access_token-a
    const accessToken = String(tokenData.access_token).trim();
    const licenseResp = await fetch(
      `https://appsumo.com/openid/license_key/?access_token=${encodeURIComponent(accessToken)}`,
      {
        method: 'GET',
        headers: {
          Accept: 'application/json',
        },
      }
    );
    const licenseData = await parseJsonSafe(licenseResp);

    if (!licenseResp.ok || !licenseData.license_key) {
      return res.status(400).json({
        error: 'Failed to retrieve AppSumo license key',
        details: licenseData,
      });
    }

    const licenseKey = String(licenseData.license_key).replace(/[^a-zA-Z0-9_-]/g, '');
    const planId = String(
      licenseData.plan_id || licenseData.tier || licenseData.product_id || ''
    ).replace(/[^a-zA-Z0-9_.-]/g, '');
    const licenseStatus = String(licenseData.status || 'active').replace(/[^a-zA-Z0-9_-]/g, '');
    const rawScopes = licenseData.scopes ?? tokenData.scope ?? [];
    const scopes = Array.isArray(rawScopes)
      ? rawScopes.map((s) => String(s).replace(/[^a-zA-Z0-9_.:-]/g, '')).filter(Boolean)
      : String(rawScopes || '')
          .split(/\s+/)
          .map((s) => s.replace(/[^a-zA-Z0-9_.:-]/g, ''))
          .filter(Boolean);

    const licensePayload = {
      license_key: licenseKey,
      plan_id: planId,
      status: licenseStatus || 'active',
      scope: 'browser_studios_only',
      scopes,
      received_at: new Date().toISOString(),
    };

    const activateUrl =
      '/appsumo-activate?license_key=' +
      encodeURIComponent(licenseKey) +
      '&plan_id=' +
      encodeURIComponent(planId || '') +
      '&status=' +
      encodeURIComponent(licenseStatus || 'active');

    const safePayloadJson = JSON.stringify(licensePayload).replace(/</g, '\\u003c');
    const safeKeyJs = JSON.stringify(licenseKey).replace(/</g, '\\u003c');
    const safePlanJs = JSON.stringify(planId || '').replace(/</g, '\\u003c');
    const safeStatusJs = JSON.stringify(licenseStatus || 'active').replace(/</g, '\\u003c');

    // Return HTTP 200 HTML (no HTTP 302 redirect), persist payload to localStorage, and navigate client-side to /appsumo-activate
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Activating AppSumo License — Visionary Factory V10</title>
  <style>
    body { background:#07090f; color:#f4f4f6; font-family:system-ui,sans-serif; display:flex; align-items:center; justify-content:center; min-height:100vh; margin:0; padding:16px; }
    .card { background:#0f131d; border:1px solid #22c55e; border-radius:18px; padding:32px; max-width:480px; width:100%; text-align:center; box-shadow:0 24px 60px rgba(0,0,0,0.65); }
    code { background:#181d2a; padding:8px 12px; border-radius:8px; display:inline-block; margin:12px 0; color:#4ade80; font-size:14px; word-break:break-all; }
    a { display:inline-block; margin-top:18px; padding:12px 24px; background:#22c55e; color:#000; font-weight:800; text-decoration:none; border-radius:10px; }
  </style>
</head>
<body>
  <div class="card">
    <h1>AppSumo License Verified</h1>
    <p>Redirecting you to bind your license to your Visionary Factory V10 account...</p>
    <code>${licenseKey} (${licenseStatus || 'active'})</code><br/>
    <a href="${activateUrl}">Continue to Account Activation</a>
  </div>
  <script>
    (function () {
      var licenseKey = ${safeKeyJs};
      var planId = ${safePlanJs};
      var licenseStatus = ${safeStatusJs};
      var payload = ${safePayloadJson};
      try {
        localStorage.setItem('v10_appsumo_license', JSON.stringify(payload));
        localStorage.setItem('vf_v10_appsumo_license', licenseKey);
        localStorage.setItem('vf_v10_appsumo_status', licenseStatus);
      } catch (e) {}
      window.location.replace(
        '/appsumo-activate?license_key=' +
          encodeURIComponent(licenseKey) +
          '&plan_id=' +
          encodeURIComponent(planId || '') +
          '&status=' +
          encodeURIComponent(licenseStatus || 'active')
      );
    })();
  </script>
</body>
</html>`);
  } catch {
    return res.status(500).json({ error: 'OAuth processing error' });
  }
}
