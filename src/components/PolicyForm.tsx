'use client'
import { useTransition } from 'react'
import { createPolicy } from '@/app/actions/policies'
import { PRODUCT_TYPES, POLICY_MODES, POLICY_STATUSES } from '@/types/database'
import { todayDateString } from '@/lib/utils'

export default function PolicyForm({ leadId }: { leadId: string }) {
  const [isPending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    startTransition(() => createPolicy(fd))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <input type="hidden" name="lead_id" value={leadId} />

      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Carrier *</label>
          <input name="carrier" required className="input" placeholder="Mutual of Omaha, Americo…" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Product Type *</label>
          <select name="product_type" required className="input">
            {PRODUCT_TYPES.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
          <select name="status" defaultValue="Applied" className="input">
            {POLICY_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Face Amount ($)</label>
          <input name="face_amount" type="number" step="500" className="input" placeholder="10000" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Monthly Premium ($)</label>
          <input name="premium" type="number" step="0.01" className="input" placeholder="52.00" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Mode</label>
          <select name="mode" defaultValue="Monthly" className="input">
            {POLICY_MODES.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Payment Method</label>
          <input name="payment_method" className="input" placeholder="Bank Draft" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Draft Day</label>
          <input name="draft_day" type="number" min="1" max="28" className="input" placeholder="1–28" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">App Date</label>
          <input name="app_date" type="date" defaultValue={todayDateString()} className="input" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Commission %</label>
          <input name="commission_pct" type="number" step="0.01" className="input" placeholder="120" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Advance %</label>
          <input name="advance_pct" type="number" step="0.01" className="input" placeholder="75" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Advance Months</label>
          <input name="advance_months" type="number" className="input" placeholder="9" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Expected Commission ($)</label>
          <input name="expected_commission" type="number" step="0.01" className="input" />
        </div>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full bg-green-600 text-white py-3.5 rounded-2xl font-semibold disabled:opacity-40 active:bg-green-700 transition-colors"
      >
        {isPending ? 'Saving…' : 'Add Application'}
      </button>
    </form>
  )
}
