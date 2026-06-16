import NavBar from '@/components/NavBar'

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <NavBar />
      <main className="sm:pt-0 pb-20 sm:pb-6">
        {children}
      </main>
    </div>
  )
}
