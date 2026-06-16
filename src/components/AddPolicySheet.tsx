'use client'
import { useState } from 'react'
import PolicyForm from './PolicyForm'
import { X, PlusCircle } from 'lucide-react'

export default function AddPolicySheet({ leadId }: { leadId: string }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 text-sm font-semibold text-green-700 bg-green-50 px-3 py-1.5 rounded-xl active:bg-green-100"
      >
        <PlusCircle size={15} />
        Add App
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end sm:justify-center sm:items-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <div className="relative bg-white rounded-t-3xl sm:rounded-2xl w-full sm:max-w-lg max-h-[92vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-gray-100">
              <h2 className="text-lg font-bold">New Application</h2>
              <button onClick={() => setOpen(false)} className="p-1 rounded-full hover:bg-gray-100">
                <X size={22} />
              </button>
            </div>
            <div className="p-5">
              <PolicyForm leadId={leadId} />
            </div>
          </div>
        </div>
      )}
    </>
  )
}
