import Link from "next/link";
import { ActionItemsTable } from "./ActionItemsTable";
import { SectionList } from "./SectionList";
import type { MeetingAnalysis } from "@/lib/types";

interface Props {
  analysis: MeetingAnalysis;
  meetingId: string;
}

export function MeetingResultInline({ analysis, meetingId }: Props) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">Analysis Results</h2>
        <Link
          href={`/meetings/${meetingId}`}
          className="text-sm text-blue-600 hover:underline"
        >
          View full page →
        </Link>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-5 space-y-2">
        <h3 className="text-sm font-semibold text-gray-700">Summary</h3>
        <p className="text-sm text-gray-700 leading-relaxed">{analysis.summary}</p>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-5 space-y-3">
        <h3 className="text-sm font-semibold text-gray-700">
          Action Items{" "}
          <span className="font-normal text-gray-400">
            ({analysis.action_items.length})
          </span>
        </h3>
        <ActionItemsTable items={analysis.action_items} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-gray-200 bg-white p-5 space-y-3">
          <h3 className="text-sm font-semibold text-gray-700">
            Decisions{" "}
            <span className="font-normal text-gray-400">
              ({analysis.decisions.length})
            </span>
          </h3>
          <SectionList items={analysis.decisions} emptyText="No decisions recorded." />
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-5 space-y-3">
          <h3 className="text-sm font-semibold text-gray-700">
            Open Questions{" "}
            <span className="font-normal text-gray-400">
              ({analysis.open_questions.length})
            </span>
          </h3>
          <SectionList
            items={analysis.open_questions}
            emptyText="No open questions."
          />
        </div>
      </div>
    </div>
  );
}
