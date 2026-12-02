import { cvPathOk, canReanalyze, deleteRefusal } from "./candidate-guards";

const co = "11111111-1111-1111-1111-111111111111";
const id = "22222222-2222-2222-2222-222222222222";

describe("cvPathOk", () => {
  test("accepts the path the apply flow writes", () => {
    expect(cvPathOk({ id, company_id: co, is_seed: false, cv_path: `${co}/${id}.pdf` })).toBe(true);
  });
  test("refuses a visitor row pointing at another file", () => {
    expect(cvPathOk({ id, company_id: co, is_seed: false, cv_path: `${co}/other.pdf` })).toBe(false);
  });
  test("accepts seed files only under seed/", () => {
    expect(cvPathOk({ id, company_id: co, is_seed: true, cv_path: "seed/3.pdf" })).toBe(true);
    expect(cvPathOk({ id, company_id: co, is_seed: true, cv_path: `${co}/${id}.pdf` })).toBe(false);
    expect(cvPathOk({ id, company_id: co, is_seed: true, cv_path: "seed/../x/y.pdf" })).toBe(false);
  });
});

describe("canReanalyze", () => {
  const now = new Date("2026-12-02T12:00:00Z");
  const at = (min: number) => new Date(now.getTime() - min * 60_000).toISOString();
  test("allows a failed analysis", () => {
    expect(canReanalyze({ ai_status: "failed", created_at: at(1), updated_at: at(1) }, now)).toBe(true);
  });
  test("allows an analysis stuck for more than 10 minutes", () => {
    expect(canReanalyze({ ai_status: "analyzing", created_at: at(11), updated_at: at(11) }, now)).toBe(true);
  });
  test("refuses a finished or running analysis", () => {
    expect(canReanalyze({ ai_status: "done", created_at: at(60), updated_at: at(60) }, now)).toBe(false);
    expect(canReanalyze({ ai_status: "analyzing", created_at: at(2), updated_at: at(2) }, now)).toBe(false);
  });
});

describe("deleteRefusal", () => {
  test("lets a regular company delete its applicants", () => {
    expect(deleteRefusal({ is_demo: false })).toBeNull();
  });
  test("refuses every delete in the shared demo account", () => {
    expect(deleteRefusal({ is_demo: true })).toMatch(/demo/);
  });
});
