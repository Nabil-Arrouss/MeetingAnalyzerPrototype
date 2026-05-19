"use client";

import { useState } from "react";
import { AnalyzeForm } from "./_components/AnalyzeForm";
import { MeetingResultInline } from "./_components/MeetingResultInline";
import type { AnalyzeResponse } from "@/lib/types";

export default function HomePage() {
  const [result, setResult] = useState<AnalyzeResponse | null>(null);

  return (
    <div className="space-y-10">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">
          Meeting-to-Tasks Assistant
        </h1>
        <p className="mt-2 text-gray-500">
          Paste a meeting transcript to extract action items, decisions, and key summaries.
        </p>
      </div>

      <AnalyzeForm
        onSuccess={(data) => {
          setResult(data);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />

      {result && (
        <div className="border-t border-gray-200 pt-10">
          <MeetingResultInline
            analysis={result.analysis}
            meetingId={result.meetingId}
          />
        </div>
      )}
    </div>
  );
}
