import { effectiveAiStatus } from "./ai-status";
import { hashIp } from "./apply/hash-ip";

const t0 = "2026-12-02T00:00:00Z";

test("analyzing stays analyzing for up to 10 minutes", () => {
  expect(effectiveAiStatus({ ai_status: "analyzing", created_at: t0, updated_at: t0 }, new Date("2026-12-02T00:09:59Z"))).toBe("analyzing");
});

test("analyzing older than 10 minutes counts as failed", () => {
  expect(effectiveAiStatus({ ai_status: "analyzing", created_at: t0, updated_at: t0 }, new Date("2026-12-02T00:10:01Z"))).toBe("failed");
});

test("the 10 minutes restart when a re-analysis touches the row", () => {
  const touched = "2026-12-02T00:20:00Z";
  expect(effectiveAiStatus({ ai_status: "analyzing", created_at: t0, updated_at: touched }, new Date("2026-12-02T00:25:00Z"))).toBe("analyzing");
});

test("done stays done", () => {
  expect(effectiveAiStatus({ ai_status: "done", created_at: t0, updated_at: t0 }, new Date("2027-01-01T00:00:00Z"))).toBe("done");
});

test("hashIp is a salted sha256 hex", () => {
  const a = hashIp("1.2.3.4", "garam-1");
  expect(a).toMatch(/^[0-9a-f]{64}$/);
  expect(hashIp("1.2.3.4", "garam-2")).not.toBe(a);
});
