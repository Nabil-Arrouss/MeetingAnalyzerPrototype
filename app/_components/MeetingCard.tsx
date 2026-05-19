import Link from "next/link";
import type { MeetingRecord } from "@/lib/types";

export function MeetingCard({ meeting }: { meeting: MeetingRecord }) {
  const date = new Date(meeting.createdAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const time = new Date(meeting.createdAt).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <Link
      href={`/meetings/${meeting.id}`}
      className="block rounded-lg border border-gray-200 bg-white p-5 hover:border-blue-300 hover:shadow-sm transition-all"
    >
      <div className="flex items-start justify-between gap-4">
        <p className="text-sm text-gray-700 leading-relaxed line-clamp-2">
          {meeting.summary}
        </p>
        <span className="shrink-0 text-xs text-gray-400 whitespace-nowrap">
          {date}
          <br />
          {time}
        </span>
      </div>
      {meeting.actionItems.length > 0 && (
        <p className="mt-3 text-xs text-gray-500">
          {meeting.actionItems.length} action item
          {meeting.actionItems.length !== 1 ? "s" : ""}
          {meeting.decisions.length > 0 &&
            ` · ${meeting.decisions.length} decision${meeting.decisions.length !== 1 ? "s" : ""}`}
        </p>
      )}
    </Link>
  );
}
