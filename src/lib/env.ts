import "server-only";
import { z } from "zod";

const schema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  AI_MODE: z.enum(["simulasi", "claude"]).default("simulasi"),
  ANTHROPIC_API_KEY: z.string().optional(),
  DEMO_EMAIL: z.string().email(),
  DEMO_PASSWORD: z.string().min(8),
  CRON_SECRET: z.string().min(16),
  IP_HASH_SALT: z.string().min(8),
  AI_DAILY_CAP: z.coerce.number().int().positive().default(50),
}).refine((e) => e.AI_MODE !== "claude" || Boolean(e.ANTHROPIC_API_KEY), {
  message: "AI_MODE=claude butuh ANTHROPIC_API_KEY.",
});

export type ServerEnv = z.infer<typeof schema>;

let cached: ServerEnv | undefined;

// Parsed lazily so `next build` works before the env is filled in.
export function serverEnv(): ServerEnv {
  cached ??= schema.parse(process.env);
  return cached;
}
