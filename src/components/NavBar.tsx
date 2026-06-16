'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Users, LogOut, PlusCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function NavBar() {
  const pathname = usePathname()
  const router = useRouter()

  async function signOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  const links = [
    { href: '/dashboard', label: 'Today',  icon: LayoutDashboard },
    { href: '/leads',     label: 'Leads',  icon: Users },
    { href: '/leads/new', label: 'Add',    icon: PlusCircle },
  ]

  return (
    <>
      {/* Desktop top nav */}
      <nav className="hidden sm:flex items-center justify-between bg-white border-b border-gray-200 px-6 py-3">
        <Link href="/dashboard" className="font-bold text-blue-600 text-lg">Life CRM</Link>
        <div className="flex items-center gap-6">
          {links.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${
                pathname.startsWith(href) && href !== '/leads/new'
                  ? 'text-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Icon size={16} />
              {label}
            </Link>
          ))}
          <button onClick={signOut} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800">
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </nav>

      {/* Mobile bottom nav */}
      <nav className="sm:hidden fixed bottom-0 inset-x-0 bg-white border-t border-gray-200 safe-bottom z-40">
        <div className="flex">
          {links.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`flex-1 flex flex-col items-center py-2 gap-0.5 text-xs font-medium transition-colors ${
                pathname === href || (href !== '/leads/new' && pathname.startsWith(href) && pathname !== '/leads/new')
                  ? 'text-blue-600'
                  : 'text-gray-500'
              }`}
            >
              <Icon size={22} />
              {label}
            </Link>
          ))}
          <button
            onClick={signOut}
            className="flex-1 flex flex-col items-center py-2 gap-0.5 text-xs font-medium text-gray-500"
          >
            <LogOut size={22} />
            Out
          </button>
        </div>
      </nav>
    </>
  )
}
