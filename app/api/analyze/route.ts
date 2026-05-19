import { NextRequest, NextResponse } from "next/server";
import { AnalyzeRequestSchema } from "@/lib/validators";
import { analyzeTranscript } from "@/lib/grok";
import { prisma } from "@/lib/prisma";

export const maxDuration = 60;

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON in request body" },
      { status: 400 }
    );
  }

  const parsed = AnalyzeRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid request" },
      { status: 422 }
    );
  }

  const { transcript } = parsed.data;

  let analysis;
  try {
    analysis = await analyzeTranscript(transcript);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "AI analysis failed";
    const isTimeout =
      err instanceof Error &&
      (err.name === "AbortError" ||
        err.name === "TimeoutError" ||
        err.message.includes("timed out"));
    return NextResponse.json({ error: message }, { status: isTimeout ? 504 : 502 });
  }

  let meeting;
  try {
    meeting = await prisma.meeting.create({
      data: {
        transcript,
        summary: analysis.summary,
        decisions: JSON.stringify(analysis.decisions),
        actionItems: JSON.stringify(analysis.action_items),
        openQuestions: JSON.stringify(analysis.open_questions),
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to save meeting to database" },
      { status: 500 }
    );
  }

  return NextResponse.json({ meetingId: meeting.id, analysis });
}
