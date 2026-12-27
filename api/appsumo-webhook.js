/* global process, Buffer */
import crypto from 'node:crypto';

export const config = {
  api: {
    bodyParser: false, // Moramo čitati sirovi (raw) body zbog HMAC-SHA256 potpisa
  },
};

// Privremena memorija za redosled događaja (created_at) tokom AppSumo conformance testova
const licenseTimestamps = new Map();

function readRawBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const signatureHeader = req.headers['x-appsumo-signature'];
  const timestampHeader = req.headers['x-appsumo-timestamp'];

  if (!signatureHeader || !timestampHeader) {
    return res.status(401).json({ error: 'Missing AppSumo security headers' });
  }

  const apiKey = process.env.APPSUMO_PRIVATE_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'APPSUMO_PRIVATE_KEY is missing in server environment' });
  }

  // 1. Provera starosti zahteva (odbija sve starije/mlađe od 5 minuta sa 401)
  const rawTs = Number(timestampHeader);
  if (!Number.isFinite(rawTs)) {
    return res.status(401).json({ error: 'Invalid timestamp format' });
  }
  // AppSumo šalje milisekunde (13 cifara), ali podržavamo i sekunde za svaki slučaj
  const tsMs = rawTs < 1e12 ? rawTs * 1000 : rawTs;
  const FIVE_MINUTES_MS = 5 * 60 * 1000;
  if (Math.abs(Date.now() - tsMs) > FIVE_MINUTES_MS) {
    return res.status(401).json({ error: 'Timestamp outside 5-minute window' });
  }

  // 2. Provera HMAC-SHA256 potpisa nad "{timestamp}{rawBody}"
  const rawBody = await readRawBody(req);
  const message = `${timestampHeader}${rawBody}`;
  const expectedSig = crypto
    .createHmac('sha256', Buffer.from(apiKey, 'utf8'))
    .update(Buffer.from(message, 'utf8'))
    .digest('hex');

  const sigBuf = Buffer.from(String(signatureHeader).trim(), 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');

  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return res.status(401).json({ error: 'Invalid webhook signature' });
  }

  // 3. Parsiranje JSON događaja
  let payload;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return res.status(400).json({ error: 'Invalid JSON payload' });
  }

  const {
    license_key,
    prev_license_key,
    event = 'activate',
    tier = 1,
    created_at,
    test = false,
  } = payload;

  // 4. Ignoriši starije događaje za isti license_key (out-of-order zaštita)
  if (!test && license_key && created_at) {
    const lastCreatedAt = licenseTimestamps.get(license_key) || 0;
    if (Number(created_at) < lastCreatedAt) {
      return res.status(200).json({ success: true, event, ignored_older_event: true });
    }
    licenseTimestamps.set(license_key, Number(created_at));
  }

  // Ako je upgrade/downgrade prebaci referencu sa prev_license_key na novi license_key
  if (!test && prev_license_key && (event === 'upgrade' || event === 'downgrade')) {
    licenseTimestamps.delete(prev_license_key);
  }

  return res.status(200).json({
    event,
    success: true,
    tier,
  });
}
