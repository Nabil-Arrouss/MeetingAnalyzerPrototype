import OpenAI from "openai";
import { MeetingAnalysisSchema } from "./validators";
import { requireEnv } from "./env";
import type { MeetingAnalysis } from "./types";

const MOCK_ANALYSIS: MeetingAnalysis = {
  summary:
    "The team discussed Q3 product roadmap priorities and aligned on shipping the new dashboard feature by end of July. Budget constraints were reviewed and a decision was made to defer the mobile app rewrite to Q4.",
  decisions: [
    "Ship the new analytics dashboard by July 31st",
    "Defer mobile app rewrite to Q4 2026",
    "Hire one additional frontend engineer in June",
  ],
  action_items: [
    { task: "Create dashboard design mockups", owner: "Sarah", deadline: "2026-06-01" },
    { task: "Post frontend engineer job listing", owner: "Marcus", deadline: "2026-05-28" },
    { task: "Update Q3 roadmap doc with new priorities", owner: "Priya", deadline: "TBD" },
  ],
  open_questions: [
    "Should the dashboard support dark mode at launch or defer to v2?",
    "Which metrics does the sales team need visible on the dashboard?",
  ],
};

const SYSTEM_PROMPT = `You are a meeting analysis assistant. Your ONLY job is to analyze meeting transcripts and return a single valid JSON object.

STRICT OUTPUT RULES:
1. Output ONLY raw JSON — no markdown code fences, no explanation text, no trailing commas
2. The JSON must have exactly these four top-level keys: "summary", "decisions", "action_items", "open_questions"
3. Never add extra keys

SCHEMA:
{
  "summary": string,
  "decisions": string[],
  "action_items": [{ "task": string, "owner": string, "deadline": string }],
  "open_questions": string[]
}

RULES:
- summary: 2–4 sentences covering what was discussed and the outcome
- decisions: concrete conclusions reached; return [] if none
- action_items: tasks assigned to people; owner is a name or role ("Unknown" if unclear); deadline is a date string or "TBD"
- open_questions: unresolved issues needing follow-up; return [] if none
- Do NOT invent information not present in the transcript
- Do NOT add commentary, caveats, or explanations outside the JSON`;

const MAX_RETRIES = 3;
const TIMEOUT_MS = 30_000;

export async function analyzeTranscript(
  transcript: string
): Promise<MeetingAnalysis> {
  if (process.env.MOCK_AI === "true") {
    await new Promise((r) => setTimeout(r, 800));
    return MOCK_ANALYSIS;
  }

  const grokClient = new OpenAI({
    apiKey: requireEnv("XAI_API_KEY"),
    baseURL: "https://api.x.ai/v1",
  });

  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const response = await grokClient.chat.completions.create(
        {
          model: "grok-3-mini",
          temperature: 0.1,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            {
              role: "user",
              content: `Analyze this meeting transcript:\n\n${transcript}`,
            },
          ],
        },
        { signal: AbortSignal.timeout(TIMEOUT_MS) }
      );

      const raw = response.choices[0]?.message?.content;
      if (!raw) throw new Error("Empty response from Grok API");

      const parsed = JSON.parse(raw);
      return MeetingAnalysisSchema.parse(parsed);
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));

      if (
        lastError.name === "AbortError" ||
        lastError.name === "TimeoutError"
      ) {
        throw new Error("AI request timed out after 30s. Please try again.");
      }

      const status = (err as { status?: number }).status;
      const isRetryable =
        err instanceof SyntaxError ||
        (err as { name?: string }).name === "ZodError" ||
        status === 429 ||
        status === 503;

      if (!isRetryable || attempt === MAX_RETRIES) break;

      await new Promise((r) => setTimeout(r, 500 * attempt));
    }
  }

  throw new Error(
    `AI analysis failed after ${MAX_RETRIES} attempts: ${lastError?.message}`
  );
}
