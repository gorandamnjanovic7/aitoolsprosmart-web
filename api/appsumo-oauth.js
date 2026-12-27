/* global process */
export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const { code } = req.query || {};

  // 1. Kada AppSumo klikne "Validate" na OAuth redirect URL, šalje prazan GET bez ?code=
  // Mora da vrati čist 200 OK (bez 302 redirekcije!)
  if (!code) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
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
    <p>AppSumo Licensing Endpoint Ready. Activate your purchase from your AppSumo dashboard to unlock all 24 browser studios.</p>
    <a href="https://aitoolsprosmart.com">Open Workspace</a>
  </div>
</body>
</html>`);
  }

  // 2. Kada kupac (ili AppSumo OAuth test) dođe sa ?code=...
  const clientId = process.env.APPSUMO_CLIENT_ID || '082800402862';
  const clientSecret = process.env.APPSUMO_CLIENT_SECRET;
  const redirectUri =
    process.env.APPSUMO_REDIRECT_URI || 'https://aitoolsprosmart.com/api/appsumo-oauth';

  if (!clientSecret) {
    return res.status(500).json({ error: 'APPSUMO_CLIENT_SECRET is missing in server environment' });
  }

  try {
    // Razmena code -> access_token
    const tokenResp = await fetch('https://appsumo.com/openid/token/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code: String(code),
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });

    const tokenData = await tokenResp.json();
    if (!tokenResp.ok || !tokenData.access_token) {
      return res.status(400).json({
        error: 'Failed to exchange AppSumo OAuth code',
        details: tokenData,
      });
    }

    // Dohvatanje license_key pomoću access_token-a
    const licenseResp = await fetch(
      `https://appsumo.com/openid/license_key/?access_token=${encodeURIComponent(tokenData.access_token)}`
    );
    const licenseData = await licenseResp.json();

    if (!licenseResp.ok || !licenseData.license_key) {
      return res.status(400).json({
        error: 'Failed to retrieve AppSumo license key',
        details: licenseData,
      });
    }

    const safeLicenseKey = String(licenseData.license_key).replace(/[^a-zA-Z0-9-]/g, '');
    const safeStatus = String(licenseData.status || 'active').replace(/[^a-zA-Z0-9_-]/g, '');

    // Otključava V10 lokalno u browseru i prikazuje potvrdu sa 200 OK
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>License Activated — Visionary Factory V10</title>
  <style>
    body { background:#0a0a0c; color:#f4f4f6; font-family:system-ui,sans-serif; display:flex; align-items:center; justify-content:center; min-height:100vh; margin:0; }
    .card { background:#141418; border:1px solid #22c55e; border-radius:16px; padding:32px; max-width:480px; text-align:center; }
    code { background:#1e1e24; padding:6px 10px; border-radius:6px; display:inline-block; margin:10px 0; color:#4ade80; }
    a { display:inline-block; margin-top:18px; padding:12px 24px; background:#22c55e; color:#000; font-weight:700; text-decoration:none; border-radius:8px; }
  </style>
</head>
<body>
  <div class="card">
    <h1>AppSumo License Activated</h1>
    <p>Your Visionary Factory V10 Lifetime workspace is active.</p>
    <code>${safeLicenseKey} (${safeStatus})</code><br/>
    <a href="https://aitoolsprosmart.com/?appsumo_activated=1">Enter Visionary Factory V10</a>
  </div>
  <script>
    try {
      localStorage.setItem('vf_v10_appsumo_license', '${safeLicenseKey}');
      localStorage.setItem('vf_v10_appsumo_status', '${safeStatus}');
    } catch (e) {}
  </script>
</body>
</html>`);
  } catch {
    return res.status(500).json({ error: 'OAuth processing error' });
  }
}
