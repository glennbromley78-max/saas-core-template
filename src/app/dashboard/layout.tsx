'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [email, setEmail] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true

    async function checkUser() {
      const { data } = await supabase.auth.getUser()

      if (!mounted) return

      if (!data?.user) {
        router.push('/login')
        return
      }

      setEmail(data.user.email ?? null)
      setLoading(false)
    }

    checkUser()

    return () => {
      mounted = false
    }
  }, [router])

  async function logout() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading…
      </div>
    )
  }

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="w-64 border-r p-4 space-y-4">
        <div className="font-semibold text-lg">AI Factory</div>

        <nav className="space-y-2 text-sm">
          <Link href="/dashboard" className="block hover:underline">
            Overview
          </Link>
          <Link href="/dashboard/projects" className="block hover:underline">
            Projects
          </Link>
        </nav>

        <div className="pt-6 text-xs text-gray-500">
          {email}
        </div>

        <button
          onClick={logout}
          className="mt-2 border rounded px-2 py-1 text-xs"
        >
          Logout
        </button>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-6">{children}</main>
    </div>
  )
}