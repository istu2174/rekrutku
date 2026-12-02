import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { AnalysisSchema, normalize, type Analysis } from "./schema";
import { SYSTEM_PROMPT, jobPrompt } from "./prompt";

export const MODEL = "claude-opus-5-5";

export type AnalyzeResult = { ok: true; analysis: Analysis } | { ok: false; error: string };

export async function analyzeCv(args: {
  pdf: Uint8Array;
  job: { title: string; description: string; requirements: string[] };
  client?: Anthropic;
}): Promise<AnalyzeResult> {
  const client = args.client ?? new Anthropic();
  try {
    const res = await client.beta.messages.parse({
      model: MODEL,
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "medium", format: betaZodOutputFormat(AnalysisSchema) },
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "document",
              source: { type: "base64", media_type: "application/pdf", data: Buffer.from(args.pdf).toString("base64") },
            },
            { type: "text", text: jobPrompt(args.job) },
          ],
        },
      ],
    });
    if (res.stop_reason === "refusal") return { ok: false, error: "AI menolak menganalisis CV ini." };
    if (res.stop_reason === "max_tokens") return { ok: false, error: "Jawaban AI terpotong." };
    if (!res.parsed_output) return { ok: false, error: "Jawaban AI tidak sesuai format." };
    return { ok: true, analysis: normalize(res.parsed_output) };
  } catch (err) {
    // The raw API message stays in server logs; applicants only see the short text.
    console.error("analyzeCv failed:", err instanceof Error ? err.message : err);
    if (err instanceof Anthropic.APIError) return { ok: false, error: `Gagal memanggil AI (${err.status ?? "jaringan"}).` };
    return { ok: false, error: "Terjadi kesalahan saat menganalisis CV." };
  }
}
