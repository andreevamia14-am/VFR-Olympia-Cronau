import 'dotenv/config';

export const config = {
  // In development the dev tools may set PORT for the Vite client (5173); the API then stays on 5000 (see vite.config.js).
  port: Number(process.env.NODE_ENV === 'production' ? process.env.PORT : process.env.API_PORT) || 5000,
  env: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  mongoUri: process.env.MONGODB_URI || '',
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-change-me',
  adminEmail: process.env.ADMIN_EMAIL || 'inhaber@vfr-olympia.de',
  // The fallback only exists for local development; production must set ADMIN_PASSWORD.
  adminPassword: process.env.ADMIN_PASSWORD || (process.env.NODE_ENV === 'production' ? '' : 'olympia2026'),
  deeplKey: process.env.DEEPL_API_KEY || '',
  // Brevo sends email over HTTPS; Render's free plan blocks the SMTP ports.
  brevoKey: process.env.BREVO_API_KEY || '',
  // Online payment (Stripe). Without a secret key orders are taken without payment.
  stripe: {
    secretKey: process.env.STRIPE_SECRET_KEY || '',
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
  },
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT) || 587,
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.MAIL_FROM || 'VfR Clubhaus Olympia <olympiakronau2025@yahoo.com>',
  },
};

export const isProd = config.env === 'production';

if (isProd && config.jwtSecret === 'dev-secret-change-me') {
  throw new Error('JWT_SECRET must be set in production');
}
