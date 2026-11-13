import { createServerFn } from "@tanstack/react-start";
import { adviceRequestSchema, type AdviceResult, type RawAdvice } from "./advisor";

export const getCropAdvice = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => input)
  .handler(async ({ data }): Promise<AdviceResult> => {
    const parsed = adviceRequestSchema.safeParse(data);
    if (!parsed.success) return { ok: false, error: "invalid" };
    const req = parsed.data;

    const { generateResponse, GatewayError, RateLimitError, PaymentRequiredError } = await import("@lovable.dev/ai-gateway");
    const { adviceJsonSchema, advisorInstructions, catalogContext, farmerMessage, sanitizeAdvice } = await import("./advisor");

    try {
      const res = await generateResponse({
        model: "openai/gpt-6-astra",
        instructions: advisorInstructions(req.lang),
        input: [
          { role: "developer", content: `Catalog you may recommend from:\n\n${catalogContext()}` },
          { role: "user", content: `${farmerMessage(req)}\n\nReturn JSON.` },
        ],
        reasoning: { effort: "low" },
        text: { format: { type: "json_schema", name: "crop_advice", strict: true, schema: adviceJsonSchema() } },
      });

      const text = extractText(res);
      if (!text) {
        console.error("[advisor] empty model output", res.status);
        return { ok: false, error: "failed" };
      }
      const raw = JSON.parse(text) as RawAdvice;
      return { ok: true, advice: sanitizeAdvice(raw, req.location) };
    } catch (error) {
      if (error instanceof RateLimitError) return { ok: false, error: "busy" };
      if (error instanceof PaymentRequiredError) return { ok: false, error: "credits" };
      if (error instanceof GatewayError) console.error("[advisor] gateway error", error.code, error.httpStatus, error.ids);
      else console.error("[advisor] failed", error);
      return { ok: false, error: "failed" };
    }
  });

function extractText(res: unknown): string {
  const output = (res as { output?: unknown[] }).output ?? [];
  const parts: string[] = [];
  for (const item of output) {
    const it = item as { type?: string; content?: { type?: string; text?: string }[] };
    if (it.type !== "message") continue;
    for (const c of it.content ?? []) if (c.type === "output_text" && c.text) parts.push(c.text);
  }
  return parts.join("").trim();
}
