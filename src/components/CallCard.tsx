import { DISPOSITION_COLORS, fmtDate } from '@/lib/utils'
import type { Call } from '@/types/database'
import { formatInTimeZone } from 'date-fns-tz'

export default function CallCard({ call }: { call: Call }) {
  const calledAt = formatInTimeZone(new Date(call.called_at), 'UTC', 'MM/dd/yy h:mm a')

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-2">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${DISPOSITION_COLORS[call.disposition] ?? 'bg-gray-100 text-gray-600'}`}>
          {call.disposition}
        </span>
        <span className="text-xs text-gray-500">Attempt #{call.attempt_number} · {calledAt}</span>
      </div>
      {call.notes && <p className="text-sm text-gray-700">{call.notes}</p>}
      {call.next_action && (
        <div className="text-xs text-blue-700 bg-blue-50 rounded-lg px-3 py-1.5">
          <span className="font-medium">Next:</span> {call.next_action}
          {call.next_action_date && <span className="ml-2 text-blue-500">({fmtDate(call.next_action_date)})</span>}
        </div>
      )}
    </div>
  )
}
