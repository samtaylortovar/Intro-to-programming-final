'use server'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import type { LeadStatus } from '@/types/database'

function parseLeadForm(formData: FormData) {
  return {
    first_name:       formData.get('first_name') as string,
    last_name:        formData.get('last_name') as string,
    phone_primary:    formData.get('phone_primary') as string,
    phone_secondary:  (formData.get('phone_secondary') as string) || null,
    email:            (formData.get('email') as string) || null,
    address:          (formData.get('address') as string) || null,
    city:             (formData.get('city') as string) || null,
    state:            (formData.get('state') as string) || null,
    timezone:         (formData.get('timezone') as string) || 'America/Chicago',
    dob:              (formData.get('dob') as string) || null,
    tobacco:          formData.get('tobacco') === 'true',
    health_notes:     (formData.get('health_notes') as string) || null,
    lead_source:      (formData.get('lead_source') as string) || null,
    lead_cost:        formData.get('lead_cost') ? parseFloat(formData.get('lead_cost') as string) : null,
    date_received:    (formData.get('date_received') as string) || null,
    status:           (formData.get('status') as LeadStatus) || 'New',
    dnc:              formData.get('dnc') === 'true',
    notes:            (formData.get('notes') as string) || null,
  }
}

export async function createLead(formData: FormData) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const payload = { ...parseLeadForm(formData), user_id: user.id }
  const { data, error } = await supabase.from('leads').insert(payload).select('id').single()
  if (error) throw new Error(error.message)
  revalidatePath('/leads')
  redirect(`/leads/${data.id}`)
}

export async function updateLead(id: string, formData: FormData) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { error } = await supabase.from('leads').update(parseLeadForm(formData)).eq('id', id).eq('user_id', user.id)
  if (error) throw new Error(error.message)
  revalidatePath(`/leads/${id}`)
  revalidatePath('/leads')
  redirect(`/leads/${id}`)
}
