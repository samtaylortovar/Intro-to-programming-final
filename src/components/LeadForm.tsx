'use client'
import { useTransition } from 'react'
import { createLead, updateLead } from '@/app/actions/leads'
import type { Lead } from '@/types/database'
import { LEAD_STATUSES, US_STATES, US_TIMEZONES } from '@/types/database'
import { todayDateString } from '@/lib/utils'

interface Props {
  lead?: Lead
}

export default function LeadForm({ lead }: Props) {
  const [isPending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    startTransition(async () => {
      if (lead) {
        await updateLead(lead.id, fd)
      } else {
        await createLead(fd)
      }
    })
  }

  const v = lead

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Name */}
      <div className="grid grid-cols-2 gap-3">
        <Field label="First Name" name="first_name" required defaultValue={v?.first_name} />
        <Field label="Last Name" name="last_name" required defaultValue={v?.last_name} />
      </div>

      {/* Phone */}
      <div className="grid grid-cols-2 gap-3">
        <Field label="Primary Phone" name="phone_primary" type="tel" required defaultValue={v?.phone_primary} />
        <Field label="Secondary Phone" name="phone_secondary" type="tel" defaultValue={v?.phone_secondary ?? ''} />
      </div>

      <Field label="Email" name="email" type="email" defaultValue={v?.email ?? ''} />

      {/* Address */}
      <Field label="Address" name="address" defaultValue={v?.address ?? ''} />
      <div className="grid grid-cols-2 gap-3">
        <Field label="City" name="city" defaultValue={v?.city ?? ''} />
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
          <select name="state" defaultValue={v?.state ?? ''} className="input">
            <option value="">— Select —</option>
            {US_STATES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      {/* Timezone */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Timezone</label>
        <select name="timezone" defaultValue={v?.timezone ?? 'America/Chicago'} className="input">
          {US_TIMEZONES.map(tz => (
            <option key={tz.value} value={tz.value}>{tz.label}</option>
          ))}
        </select>
      </div>

      {/* DOB + tobacco */}
      <div className="grid grid-cols-2 gap-3">
        <Field label="Date of Birth" name="dob" type="date" defaultValue={v?.dob ?? ''} />
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tobacco</label>
          <select name="tobacco" defaultValue={String(v?.tobacco ?? false)} className="input">
            <option value="false">No</option>
            <option value="true">Yes</option>
          </select>
        </div>
      </div>

      <Field label="Health Notes" name="health_notes" multiline defaultValue={v?.health_notes ?? ''} />

      {/* Lead source */}
      <div className="grid grid-cols-2 gap-3">
        <Field label="Lead Source" name="lead_source" defaultValue={v?.lead_source ?? ''} />
        <Field label="Lead Cost ($)" name="lead_cost" type="number" step="0.01" defaultValue={v?.lead_cost?.toString() ?? ''} />
      </div>

      <Field label="Date Received" name="date_received" type="date" defaultValue={v?.date_received ?? todayDateString()} />

      {/* Status */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
          <select name="status" defaultValue={v?.status ?? 'New'} className="input">
            {LEAD_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">DNC</label>
          <select name="dnc" defaultValue={String(v?.dnc ?? false)} className="input">
            <option value="false">No</option>
            <option value="true">Yes — Do Not Call</option>
          </select>
        </div>
      </div>

      <Field label="Notes" name="notes" multiline defaultValue={v?.notes ?? ''} />

      <button
        type="submit"
        disabled={isPending}
        className="w-full bg-blue-600 text-white py-3.5 rounded-2xl font-semibold disabled:opacity-40 active:bg-blue-700 transition-colors"
      >
        {isPending ? 'Saving…' : lead ? 'Save Changes' : 'Create Lead'}
      </button>
    </form>
  )
}

interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement | HTMLTextAreaElement> {
  label: string
  name: string
  multiline?: boolean
}

function Field({ label, name, multiline, ...props }: FieldProps) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      {multiline ? (
        <textarea
          name={name}
          rows={3}
          className="input resize-none"
          {...(props as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
        />
      ) : (
        <input name={name} className="input" {...props as React.InputHTMLAttributes<HTMLInputElement>} />
      )}
    </div>
  )
}
