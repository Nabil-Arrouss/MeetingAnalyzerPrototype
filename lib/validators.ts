import { z } from "zod";

export const AnalyzeRequestSchema = z.object({
  transcript: z
    .string()
    .min(50, "Transcript must be at least 50 characters")
    .max(100_000, "Transcript exceeds the 100,000 character limit"),
});

export const ActionItemSchema = z.object({
  task: z.string(),
  owner: z.string(),
  deadline: z.string(),
});

export const MeetingAnalysisSchema = z.object({
  summary: z.string(),
  decisions: z.array(z.string()),
  action_items: z.array(ActionItemSchema),
  open_questions: z.array(z.string()),
});

export type AnalyzeRequest = z.infer<typeof AnalyzeRequestSchema>;
