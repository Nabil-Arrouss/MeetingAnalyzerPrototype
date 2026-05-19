import type { ActionItem } from "@/lib/types";

export function ActionItemsTable({ items }: { items: ActionItem[] }) {
  if (items.length === 0) {
    return <p className="text-sm text-gray-500">No action items identified.</p>;
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200 text-left">
            <th className="pb-2 pr-6 text-xs font-medium uppercase tracking-wide text-gray-500">
              Task
            </th>
            <th className="pb-2 pr-6 text-xs font-medium uppercase tracking-wide text-gray-500">
              Owner
            </th>
            <th className="pb-2 text-xs font-medium uppercase tracking-wide text-gray-500">
              Deadline
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {items.map((item, i) => (
            <tr key={i}>
              <td className="py-3 pr-6 text-gray-800">{item.task}</td>
              <td className="py-3 pr-6 font-medium text-blue-700">
                {item.owner || "—"}
              </td>
              <td className="py-3 text-gray-600">{item.deadline || "TBD"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
