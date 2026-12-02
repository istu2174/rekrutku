import Anthropic from "@anthropic-ai/sdk";
import { analyzeCv } from "./analyze";

vi.mock("server-only", () => ({}));

const job = { title: "Frontend Developer", description: "Bangun UI kasir", requirements: ["React 2 tahun", "Paham REST API"] };
const pdf = new TextEncoder().encode("%PDF-1.7 contoh");
const analysis = {
  score: 88,
  summary: "Cocok untuk posisi ini.",
  strengths: ["3 tahun React"],
  gaps: ["Belum pernah testing"],
  skills: ["React", "Next.js"],
  years_experience: 3,
};

function fakeClient(impl: (params: Record<string, unknown>) => unknown) {
  const parse = vi.fn(async (params: Record<string, unknown>) => impl(params));
  return { client: { beta: { messages: { parse } } } as unknown as Anthropic, parse };
}

test("analyzeCv sends the pdf as a base64 document block before the text", async () => {
  const { client, parse } = fakeClient(() => ({ stop_reason: "end_turn", parsed_output: analysis }));
  await analyzeCv({ pdf, job, client });
  const params = parse.mock.calls[0][0] as {
    model: string;
    thinking?: unknown;
    fallbacks: unknown;
    betas: string[];
    messages: { content: { type: string; source?: { type: string; media_type: string; data: string } }[] }[];
  };
  expect(params.model).toBe("claude-opus-5-5");
  expect(params).not.toHaveProperty("thinking");
  expect(params.fallbacks).toBe("default");
  expect(params.betas).toContain("server-side-fallback-2026-07-01");
  const [first, second] = params.messages[0].content;
  expect(first.type).toBe("document");
  expect(first.source).toMatchObject({ type: "base64", media_type: "application/pdf" });
  expect(Buffer.from(first.source!.data, "base64").toString()).toBe("%PDF-1.7 contoh");
  expect(second.type).toBe("text");
});

test("analyzeCv puts the job requirements in the prompt as a numbered list", async () => {
  const { client, parse } = fakeClient(() => ({ stop_reason: "end_turn", parsed_output: analysis }));
  await analyzeCv({ pdf, job, client });
  const text = JSON.stringify(parse.mock.calls[0][0]);
  expect(text).toContain("1. React 2 tahun");
  expect(text).toContain("2. Paham REST API");
});

test("analyzeCv returns the analysis on success", async () => {
  const { client } = fakeClient(() => ({ stop_reason: "end_turn", parsed_output: analysis }));
  expect(await analyzeCv({ pdf, job, client })).toEqual({ ok: true, analysis });
});

test("analyzeCv returns failed on refusal", async () => {
  const { client } = fakeClient(() => ({ stop_reason: "refusal", parsed_output: null }));
  expect(await analyzeCv({ pdf, job, client })).toMatchObject({ ok: false });
});

test("analyzeCv returns failed on API error instead of throwing", async () => {
  const { client } = fakeClient(() => {
    throw new Anthropic.APIError(400, { type: "error" }, "Could not process PDF", new Headers());
  });
  expect(await analyzeCv({ pdf, job, client })).toMatchObject({ ok: false });
});

test("analyzeCv returns failed when parsed_output is null", async () => {
  const { client } = fakeClient(() => ({ stop_reason: "end_turn", parsed_output: null }));
  expect(await analyzeCv({ pdf, job, client })).toMatchObject({ ok: false });
});

test("analyzeCv returns failed when the output hits max_tokens", async () => {
  const { client } = fakeClient(() => ({ stop_reason: "max_tokens", parsed_output: null }));
  expect(await analyzeCv({ pdf, job, client })).toMatchObject({ ok: false });
});
