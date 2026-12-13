import 'dotenv/config';
import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().default(4000),
  DATABASE_URL: z.string().min(1),
  JWT_ACCESS_SECRET: z.string().min(32, 'JWT_ACCESS_SECRET must be at least 32 characters'),
  ACCESS_TOKEN_TTL_SECONDS: z.coerce.number().int().positive().default(900),
  REFRESH_TOKEN_TTL_DAYS: z.coerce.number().int().positive().default(30),
  CORS_ORIGINS: z.string().default('http://localhost:5173'),

  GPS_MAX_BATCH_SIZE: z.coerce.number().int().positive().default(200),
  GPS_MAX_ACCURACY_M: z.coerce.number().positive().default(100),
  GPS_MAX_FUTURE_SKEW_SECONDS: z.coerce.number().int().nonnegative().default(120),
  GPS_MAX_EVENT_AGE_HOURS: z.coerce.number().positive().default(72),
  GPS_LATE_UPLOAD_GRACE_MINUTES: z.coerce.number().nonnegative().default(120),

    TRIP_AUTO_CLOSE_MINUTES: z.coerce.number().positive().default(120),
  TRIP_SWEEP_INTERVAL_SECONDS: z.coerce.number().int().positive().default(300),


  POSITION_LIVE_SECONDS: z.coerce.number().int().positive().default(45),
  POSITION_STALE_SECONDS: z.coerce.number().int().positive().default(300),

  SEED_DEMO: z.enum(['true', 'false']).default('false'),
  DEMO_DRIVER_PASSWORD: z.string().optional(),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  // eslint-disable-next-line no-console
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
export const corsOrigins = env.CORS_ORIGINS.split(',').map((s) => s.trim()).filter(Boolean);
