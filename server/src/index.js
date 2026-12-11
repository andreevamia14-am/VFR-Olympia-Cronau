import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { config, isProd } from './config.js';
import { connectDb } from './db.js';
import { seed } from './seed.js';
import { migrate } from './migrations.js';
import publicRoutes from './routes/public.js';
import authRoutes from './routes/auth.js';
import adminRoutes from './routes/admin.js';
import { errorHandler, notFound } from './middleware/errors.js';
import { uploadsRouter } from './lib/upload.js';
import { webhook as stripeWebhook } from './lib/payments.js';
import { renderIndex, robotsTxt, sitemapXml } from './lib/seo.js';

const app = express();
const clientDist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../client/dist');

app.set('trust proxy', 1);
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: isProd
      ? {
          directives: {
            ...helmet.contentSecurityPolicy.getDefaultDirectives(),
            'img-src': ["'self'", 'data:', 'blob:'],
            'frame-src': ['https://www.google.com'],
          },
        }
      : false,
  })
);
app.use(cors({ origin: config.clientUrl }));
// Stripe signs the raw request body, so its webhook is registered before the JSON parser.
app.post('/api/stripe/webhook', express.raw({ type: 'application/json' }), stripeWebhook);
app.use(express.json({ limit: '1mb' }));

app.use('/uploads', uploadsRouter);

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.get('/robots.txt', robotsTxt);
app.get('/sitemap.xml', sitemapXml);
app.use('/api', publicRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', notFound);

// In production the server also delivers the built React app.
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist, { index: false, maxAge: '1h' }));
  const indexHtml = fs.readFileSync(path.join(clientDist, 'index.html'), 'utf8');
  app.get('*', async (req, res, next) => {
    try {
      res.type('html').send(await renderIndex(req, indexHtml));
    } catch (err) {
      next(err);
    }
  });
}

app.use(errorHandler);

const { inMemory } = await connectDb();
// Fill an empty database (always the case for the in-memory dev database), then apply one-time content updates.
await seed();
await migrate();
app.listen(config.port, () => {
  console.log(`✓ API running on http://localhost:${config.port}`);
  if (inMemory) console.log(`  Admin login: ${config.adminEmail} / ${config.adminPassword}`);
});
