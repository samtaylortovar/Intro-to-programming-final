'use client'
import { useState, useRef, useTransition } from 'react'
import { logCall } from '@/app/actions/calls'
import type { CallDisposition } from '@/types/database'
import { CALL_DISPOSITIONS } from '@/types/database'
import { todayDateString } from '@/lib/utils'
import { Phone, X } from 'lucide-react'

const DISPOSITION_EMOJI: Record<CallDisposition, string> = {
  'No Answer':     '📵',
  'Voicemail':     '📨',
  'Callback':      '🔁',
  'Not Interested':'🚫',
  'Appt Set':      '📅',
  'Sold':          '🎉',
  'Wrong Number':  '❓',
  'DNC Request':   '🛑',
}

export default function LogCallSheet({ leadId }: { leadId: string }) {
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState<CallDisposition | null>(null)
  const [isPending, startTransition] = useTransition()
  const formRef = useRef<HTMLFormElement>(null)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!selected) return
    const form = formRef.current!
    const fd = new FormData(form)
    fd.set('disposition', selected)
    startTransition(async () => {
      await logCall(fd)
      setOpen(false)
      setSelected(null)
      formRef.current?.reset()
    })
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center justify-center gap-2 w-full bg-blue-600 text-white py-4 rounded-2xl font-semibold text-lg active:bg-blue-700 transition-colors shadow-lg"
      >
        <Phone size={22} />
        Log Call
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end sm:justify-center sm:items-center">
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />

          {/* Sheet */}
          <div className="relative bg-white rounded-t-3xl sm:rounded-2xl w-full sm:max-w-lg max-h-[92vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-gray-100">
              <h2 className="text-lg font-bold">Log a Call</h2>
              <button onClick={() => setOpen(false)} className="p-1 rounded-full hover:bg-gray-100">
                <X size={22} />
              </button>
            </div>

            <form ref={formRef} onSubmit={handleSubmit} className="p-5 space-y-5">
              <input type="hidden" name="lead_id" value={leadId} />

              {/* Disposition grid */}
              <div>
                <p className="text-sm font-semibold text-gray-700 mb-2">Disposition *</p>
                <div className="grid grid-cols-2 gap-2">
                  {CALL_DISPOSITIONS.map(d => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setSelected(d)}
                      className={`flex items-center gap-2 px-3 py-3 rounded-xl border-2 text-sm font-medium transition-all ${
                        selected === d
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-gray-200 bg-white text-gray-700 active:bg-gray-50'
                      }`}
                    >
                      <span className="text-base">{DISPOSITION_EMOJI[d]}</span>
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Notes</label>
                <textarea
                  name="notes"
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  placeholder="What happened on this call?"
                />
              </div>

              {/* Next action */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Next Action</label>
                  <input
                    name="next_action"
                    type="text"
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Call back, send quote…"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Follow-up Date</label>
                  <input
                    name="next_action_date"
                    type="date"
                    defaultValue={todayDateString()}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={!selected || isPending}
                className="w-full bg-blue-600 text-white py-3.5 rounded-2xl font-semibold text-base disabled:opacity-40 active:bg-blue-700 transition-colors"
              >
                {isPending ? 'Saving…' : 'Save Call'}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
