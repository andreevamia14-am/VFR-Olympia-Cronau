import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import User from '../models/User.js';
import { ah, httpError } from '../middleware/errors.js';
import { requireAuth, signToken } from '../middleware/auth.js';

const router = Router();

const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false });

router.post(
  '/login',
  loginLimiter,
  ah(async (req, res) => {
    const { email, password, remember } = req.body || {};
    const user = await User.findOne({ email: String(email || '').toLowerCase().trim() });
    if (!user || !(await user.checkPassword(String(password || '')))) {
      throw httpError(401, 'Wrong email or password');
    }
    user.lastLogin = new Date();
    await user.save();
    res.json({ token: signToken(user, Boolean(remember)), user });
  })
);

router.get('/me', requireAuth, (req, res) => res.json(req.user));

router.post(
  '/password',
  requireAuth,
  ah(async (req, res) => {
    const { current, next } = req.body || {};
    if (!(await req.user.checkPassword(String(current || '')))) throw httpError(400, 'Current password is wrong');
    if (String(next || '').length < 10) throw httpError(400, 'New password must have at least 10 characters');
    req.user.passwordHash = await User.hashPassword(next);
    await req.user.save();
    res.json({ ok: true });
  })
);

export default router;
