import crypto from 'crypto';
import { Request, Response, NextFunction } from 'express';
import { env } from '../config/env';

function unauthorized(res: Response): void {
  res.status(401).json({
    success: false,
    error: { code: 'UNAUTHORIZED', message: 'Admin key không hợp lệ.' },
  });
}

function safeEqual(a: string, b: string): boolean {
  // Hash both sides so lengths match and comparison time is independent of input.
  const ha = crypto.createHash('sha256').update(a).digest();
  const hb = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}

export function requireAdminKey(req: Request, res: Response, next: NextFunction): void {
  if (!env.ADMIN_API_KEY) {
    // Local development without a key: allow. In production fail closed.
    if (env.NODE_ENV === 'production') {
      unauthorized(res);
      return;
    }
    next();
    return;
  }
  const provided = req.headers['x-admin-key'];
  if (typeof provided !== 'string' || !safeEqual(provided, env.ADMIN_API_KEY)) {
    unauthorized(res);
    return;
  }
  next();
}
