import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const isProduction = process.env.NODE_ENV === 'production';
const PORT = Number(process.env.PORT || 3000);

const app = express();
app.set('trust proxy', 1);

// Simple in-memory rate limiter for /api/* routes (per IP, 60 req/min)
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
function apiRateLimit(req: Request, res: Response, next: NextFunction) {
  const key = req.ip || 'unknown';
  const now = Date.now();
  const entry = rateBuckets.get(key);
  if (!entry || entry.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + 60_000 });
    return next();
  }
  if (entry.count >= 60) {
    return res.status(429).json({ error: 'Too many requests. Please try again in a minute.' });
  }
  entry.count += 1;
  return next();
}

// Keep raw body for Razorpay webhook HMAC verification
app.use(
  '/api/webhooks/razorpay',
  express.raw({ type: 'application/json', limit: '1mb' }),
);
app.use('/api', express.json({ limit: '1mb' }), apiRateLimit);

const processedWebhookIds = new Set<string>();

function safeEqualHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    razorpayConfigured: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET),
    vapidConfigured: Boolean(process.env.VAPID_PUBLIC_KEY),
  });
});

app.get('/api/push/public-key', (_req, res) => {
  const publicKey = process.env.VAPID_PUBLIC_KEY || '';
  if (!publicKey) {
    return res.json({ configured: false, publicKey: '' });
  }
  return res.json({ configured: true, publicKey });
});

app.post('/api/payments/create-order', async (req, res) => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    return res.status(503).json({
      error:
        'Razorpay Test Mode keys are not configured yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Secrets to enable online payments.',
      configured: false,
    });
  }

  const amountInr = Number(req.body?.amountInr);
  const invoiceId = String(req.body?.invoiceId || '').trim().slice(0, 64);
  if (!Number.isFinite(amountInr) || amountInr <= 0 || amountInr > 500_000) {
    return res.status(400).json({ error: 'Invalid payment amount.' });
  }
  if (!invoiceId || !/^[a-zA-Z0-9_\-]+$/.test(invoiceId)) {
    return res.status(400).json({ error: 'Invalid invoice identifier.' });
  }

  try {
    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authHeader}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: Math.round(amountInr * 100),
        currency: 'INR',
        receipt: invoiceId.slice(0, 40),
        notes: { invoiceId },
      }),
    });

    const data = await rzpRes.json();
    if (!rzpRes.ok) {
      return res.status(rzpRes.status).json({
        error: data?.error?.description || 'Could not create payment order.',
      });
    }

    return res.json({
      configured: true,
      keyId,
      orderId: data.id,
      amount: data.amount,
      currency: data.currency,
      mode: keyId.startsWith('rzp_test_') ? 'test' : 'live',
    });
  } catch (err) {
    console.error('Razorpay order error:', err);
    return res.status(502).json({ error: 'Payment gateway could not be reached.' });
  }
});

app.post('/api/payments/verify', (req, res) => {
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) {
    return res.status(503).json({ error: 'Payment secret is not configured.' });
  }

  const orderId = String(req.body?.razorpay_order_id || '');
  const paymentId = String(req.body?.razorpay_payment_id || '');
  const signature = String(req.body?.razorpay_signature || '');
  if (!orderId || !paymentId || !signature) {
    return res.status(400).json({ error: 'Missing payment verification fields.' });
  }

  const expected = crypto
    .createHmac('sha256', keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  if (!safeEqualHex(expected, signature)) {
    return res.status(400).json({ verified: false, error: 'Payment signature verification failed.' });
  }

  return res.json({
    verified: true,
    orderId,
    paymentId,
  });
});

app.post('/api/webhooks/razorpay', (req, res) => {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return res.status(503).json({ error: 'Webhook secret not configured.' });
  }

  const signature = String(req.headers['x-razorpay-signature'] || '');
  const rawBody = Buffer.isBuffer(req.body) ? req.body : Buffer.from('');
  if (!signature || rawBody.length === 0) {
    return res.status(400).json({ error: 'Missing signature or payload.' });
  }

  const expected = crypto
    .createHmac('sha256', webhookSecret)
    .update(rawBody)
    .digest('hex');

  if (!safeEqualHex(expected, signature)) {
    return res.status(401).json({ error: 'Invalid webhook signature.' });
  }

  const eventId = String(req.headers['x-razorpay-event-id'] || '');
  if (eventId && processedWebhookIds.has(eventId)) {
    return res.json({ ok: true, duplicate: true });
  }
  if (eventId) {
    processedWebhookIds.add(eventId);
  }

  return res.json({ ok: true });
});

async function startServer() {
  if (!isProduction) {
    process.env.DISABLE_HMR = 'true';
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
        watch: null,
      },
      appType: 'spa',
    });
    app.get('/@vite/client', async (_req, res, next) => {
      try {
        const result = await vite.transformRequest('/@vite/client');
        if (!result) return next();
        const patched = result.code
          .replace(
            'transport.connect(createHMRHandler(handleMessage));',
            '/* HMR WebSocket disabled in preview */',
          )
          .replace('wsTransport.send(data);', 'return;')
          .replace('await wsTransport.disconnect();', 'return;');
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache');
        return res.send(patched);
      } catch (err) {
        return next(err);
      }
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { index: false }));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Mayank Tuition Classes server listening on http://localhost:${PORT}`);
  });
}

void startServer();
