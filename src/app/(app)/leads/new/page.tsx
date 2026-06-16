import LeadForm from '@/components/LeadForm'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'

export default function NewLeadPage() {
  return (
    <div className="max-w-lg mx-auto px-4 py-5">
      <div className="flex items-center gap-2 mb-6">
        <Link href="/leads" className="p-1 -ml-1 text-gray-500 hover:text-gray-800">
          <ChevronLeft size={22} />
        </Link>
        <h1 className="text-xl font-bold">New Lead</h1>
      </div>
      <LeadForm />
    </div>
  )
}
