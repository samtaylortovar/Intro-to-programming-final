import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import LeadForm from '@/components/LeadForm'
import type { Lead } from '@/types/database'
import { ChevronLeft } from 'lucide-react'

export default async function EditLeadPage({ params }: { params: { id: string } }) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: lead } = await supabase
    .from('leads')
    .select('*')
    .eq('id', params.id)
    .eq('user_id', user.id)
    .single()

  if (!lead) notFound()

  return (
    <div className="max-w-lg mx-auto px-4 py-5">
      <div className="flex items-center gap-2 mb-6">
        <Link href={`/leads/${params.id}`} className="p-1 -ml-1 text-gray-500 hover:text-gray-800">
          <ChevronLeft size={22} />
        </Link>
        <h1 className="text-xl font-bold">Edit {lead.first_name} {lead.last_name}</h1>
      </div>
      <LeadForm lead={lead as Lead} />
    </div>
  )
}
