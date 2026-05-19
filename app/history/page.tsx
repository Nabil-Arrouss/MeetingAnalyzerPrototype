import { prisma, castMeeting } from "@/lib/prisma";
import { MeetingCard } from "@/app/_components/MeetingCard";

export const dynamic = "force-dynamic";

export default async function HistoryPage() {
  const raw = await prisma.meeting.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  const meetings = raw.map(castMeeting);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Meeting History</h1>
        <p className="mt-1 text-sm text-gray-500">
          {meetings.length === 0
            ? "No meetings analyzed yet."
            : `${meetings.length} meeting${meetings.length !== 1 ? "s" : ""} analyzed`}
        </p>
      </div>

      {meetings.length === 0 ? (
        <div className="rounded-lg border border-dashed border-gray-300 bg-white p-12 text-center">
          <p className="text-sm text-gray-500">
            Analyze a meeting transcript to see it here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {meetings.map((meeting) => (
            <MeetingCard key={meeting.id} meeting={meeting} />
          ))}
        </div>
      )}
    </div>
  );
}
