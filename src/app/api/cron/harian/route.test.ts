vi.mock("server-only", () => ({}));
vi.mock("@/lib/env", () => ({ serverEnv: () => ({ CRON_SECRET: "rahasia-cron-panjang-123" }) }));
const admin = vi.fn();
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: () => admin() }));

import { GET } from "./route";

describe("GET /api/cron/harian", () => {
  it("rejects a missing header with 401", async () => {
    const res = await GET(new Request("http://x/api/cron/harian"));
    expect(res.status).toBe(401);
    expect(admin).not.toHaveBeenCalled();
  });

  it("rejects a wrong secret with 401", async () => {
    const res = await GET(new Request("http://x/api/cron/harian", { headers: { authorization: "Bearer salah" } }));
    expect(res.status).toBe(401);
    expect(admin).not.toHaveBeenCalled();
  });
});
