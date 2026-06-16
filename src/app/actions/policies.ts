'use server'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import type { ProductType, PolicyMode, PolicyStatus } from '@/types/database'

function parsePolicyForm(formData: FormData) {
  const n = (k: string) => {
    const v = formData.get(k) as string
    return v ? parseFloat(v) : null
  }
  const s = (k: string) => (formData.get(k) as string) || null

  return {
    carrier:             formData.get('carrier') as string,
    product_type:        formData.get('product_type') as ProductType,
    face_amount:         n('face_amount'),
    premium:             n('premium'),
    mode:                (s('mode') as PolicyMode) || null,
    payment_method:      s('payment_method'),
    draft_day:           formData.get('draft_day') ? parseInt(formData.get('draft_day') as string, 10) : null,
    app_date:            s('app_date'),
    status:              formData.get('status') as PolicyStatus,
    effective_date:      s('effective_date'),
    commission_pct:      n('commission_pct'),
    advance_pct:         n('advance_pct'),
    advance_months:      formData.get('advance_months') ? parseInt(formData.get('advance_months') as string, 10) : null,
    expected_commission: n('expected_commission'),
    commission_paid:     n('commission_paid'),
  }
}

export async function createPolicy(formData: FormData) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const leadId = formData.get('lead_id') as string
  const payload = { ...parsePolicyForm(formData), user_id: user.id, lead_id: leadId }

  const { error } = await supabase.from('policies').insert(payload)
  if (error) throw new Error(error.message)

  // Bump lead to Application status
  await supabase.from('leads')
    .update({ status: 'Application' })
    .eq('id', leadId)
    .eq('user_id', user.id)
    .in('status', ['New', 'Working', 'Contacted', 'Appt Set'])

  revalidatePath(`/leads/${leadId}`)
  revalidatePath('/pipeline')
  redirect(`/leads/${leadId}`)
}

export async function updatePolicyStatus(id: string, status: PolicyStatus, leadId: string) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const updates: Record<string, unknown> = { status }
  if (status === 'Placed' || status === 'Issued') {
    updates.effective_date = new Date().toISOString().split('T')[0]
  }
  if (status === 'Active' || status === 'Placed') {
    await supabase.from('leads').update({ status: 'Client' }).eq('id', leadId).eq('user_id', user.id)
  }

  const { error } = await supabase.from('policies').update(updates).eq('id', id).eq('user_id', user.id)
  if (error) throw new Error(error.message)

  revalidatePath(`/leads/${leadId}`)
  revalidatePath('/pipeline')
  revalidatePath('/chargebacks')
}
