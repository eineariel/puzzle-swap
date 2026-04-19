'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Map, List, Plus, ArrowLeftRight, LogOut } from 'lucide-react'

export default function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  const links = [
    { href: '/browse', label: 'Browse', icon: Map },
    { href: '/puzzles/new', label: 'List Puzzle', icon: Plus },
    { href: '/swaps', label: 'My Swaps', icon: ArrowLeftRight },
    { href: '/my-puzzles', label: 'My Puzzles', icon: List },
  ]

  return (
    <nav className="bg-white border-b border-amber-100 sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/browse" className="flex items-center gap-2 font-bold text-amber-900 text-lg">
          🧩 PuzzleSwap
        </Link>
        <div className="flex items-center gap-1">
          {links.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                pathname.startsWith(href)
                  ? 'bg-amber-100 text-amber-800'
                  : 'text-gray-600 hover:bg-amber-50 hover:text-amber-800'
              }`}
            >
              <Icon size={15} />
              <span className="hidden sm:inline">{label}</span>
            </Link>
          ))}
          <button
            onClick={handleSignOut}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-gray-500 hover:bg-red-50 hover:text-red-600 transition ml-1"
          >
            <LogOut size={15} />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </div>
    </nav>
  )
}
