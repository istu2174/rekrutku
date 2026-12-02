import { jakartaDay } from "./day";

test("jakartaDay rolls over at 17:00 UTC (midnight WIB)", () => {
  expect(jakartaDay(new Date("2026-12-02T17:30:00Z"))).toBe("2026-12-03");
  expect(jakartaDay(new Date("2026-12-02T16:59:59Z"))).toBe("2026-12-02");
});
