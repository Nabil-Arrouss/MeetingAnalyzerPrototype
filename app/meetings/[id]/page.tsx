import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma, castMeeting } from "@/lib/prisma";
import { ActionItemsTable } from "@/app/_components/ActionItemsTable";
import { SectionList } from "@/app/_components/SectionList";

export const dynamic = "force-dynamic";

export default async function MeetingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const raw = await prisma.meeting.findUnique({ where: { id } });
  if (!raw) notFound();

  const meeting = castMeeting(raw);
  const date = new Date(meeting.createdAt).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  const time = new Date(meeting.createdAt).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Meeting Details</h1>
          <p className="mt-1 text-sm text-gray-500">
            {date} at {time}
          </p>
        </div>
        <Link href="/history" className="text-sm text-blue-600 hover:underline shrink-0">
          ← Back to history
        </Link>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-5 space-y-2">
        <h2 className="text-sm font-semibold text-gray-700">Summary</h2>
        <p className="text-sm text-gray-700 leading-relaxed">{meeting.summary}</p>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-5 space-y-3">
        <h2 className="text-sm font-semibold text-gray-700">
          Action Items{" "}
          <span className="font-normal text-gray-400">({meeting.actionItems.length})</span>
        </h2>
        <ActionItemsTable items={meeting.actionItems} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-gray-200 bg-white p-5 space-y-3">
          <h2 className="text-sm font-semibold text-gray-700">
            Decisions{" "}
            <span className="font-normal text-gray-400">({meeting.decisions.length})</span>
          </h2>
          <SectionList items={meeting.decisions} emptyText="No decisions recorded." />
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-5 space-y-3">
          <h2 className="text-sm font-semibold text-gray-700">
            Open Questions{" "}
            <span className="font-normal text-gray-400">({meeting.openQuestions.length})</span>
          </h2>
          <SectionList items={meeting.openQuestions} emptyText="No open questions." />
        </div>
      </div>

      <details className="rounded-lg border border-gray-200 bg-white">
        <summary className="cursor-pointer px-5 py-3 text-sm font-semibold text-gray-700 select-none">
          Original Transcript
        </summary>
        <div className="border-t border-gray-200 px-5 py-4">
          <pre className="whitespace-pre-wrap text-xs text-gray-600 leading-relaxed font-mono">
            {meeting.transcript}
          </pre>
        </div>
      </details>
    </div>
  );
}
