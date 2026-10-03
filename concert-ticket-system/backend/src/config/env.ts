import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.string().url(),
  REDIS_URL: z.string().default('redis://localhost:6379'),
  // Not used by the app today; kept optional so existing deployments still boot.
  JWT_SECRET: z.string().min(16).optional(),
  HOLD_DURATION_MINUTES: z.coerce.number().positive().default(5),
  FRONTEND_URL: z.string().default('http://localhost:5173'),
  // If set, all /api/admin/* requests must supply this value in the x-admin-key header.
  // Required when NODE_ENV=production (admin routes fail closed without it).
  ADMIN_API_KEY: z.string().min(8).optional(),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(60),
  // Number of reverse-proxy hops in front of the app (nginx = 1). Needed so
  // req.ip is the real client IP for rate limiting instead of the proxy's.
  TRUST_PROXY_HOPS: z.coerce.number().int().min(0).default(1),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error('Invalid environment variables:', result.error.format());
  process.exit(1);
}

export const env = result.data;
