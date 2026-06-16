'use server'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import type { CallDisposition, LeadStatus } from '@/types/database'

export async function logCall(formData: FormData) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const leadId = formData.get('lead_id') as string
  const disposition = formData.get('disposition') as CallDisposition
  const notes = (formData.get('notes') as string) || null
  const nextAction = (formData.get('next_action') as string) || null
  const nextActionDate = (formData.get('next_action_date') as string) || null
  const durationStr = formData.get('duration_seconds') as string
  const duration = durationStr ? parseInt(durationStr, 10) : null

  const payload = {
    user_id: user.id,
    lead_id: leadId,
    called_at: new Date().toISOString(),
    duration_seconds: duration,
    disposition,
    notes,
    next_action: nextAction,
    next_action_date: nextActionDate || null,
  }

  const { error } = await supabase.from('calls').insert(payload)
  if (error) throw new Error(error.message)

  // Auto-update lead status based on disposition
  const statusMap: Partial<Record<CallDisposition, LeadStatus>> = {
    'Appt Set':   'Appt Set',
    'Sold':       'Application',
    'DNC Request': 'Dead',
  }
  const newStatus = statusMap[disposition]
  if (newStatus) {
    await supabase.from('leads').update({ status: newStatus }).eq('id', leadId).eq('user_id', user.id)
  } else if (['Callback', 'Voicemail', 'No Answer'].includes(disposition)) {
    // Bump to "Contacted" if still New
    await supabase.from('leads')
      .update({ status: 'Contacted' })
      .eq('id', leadId)
      .eq('user_id', user.id)
      .eq('status', 'New')
  }

  if (disposition === 'DNC Request') {
    await supabase.from('leads').update({ dnc: true }).eq('id', leadId).eq('user_id', user.id)
  }

  revalidatePath(`/leads/${leadId}`)
  revalidatePath('/dashboard')
}
