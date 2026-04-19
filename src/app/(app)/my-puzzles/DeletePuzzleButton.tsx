'use client'

import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Trash2 } from 'lucide-react'

export default function DeletePuzzleButton({ puzzleId }: { puzzleId: string }) {
  const supabase = createClient()
  const router = useRouter()

  async function handleDelete() {
    if (!confirm('Delete this puzzle listing?')) return
    await supabase.from('puzzles').delete().eq('id', puzzleId)
    router.refresh()
  }

  return (
    <button
      onClick={handleDelete}
      className="text-xs px-3 py-1.5 border border-red-200 rounded-lg text-red-500 hover:bg-red-50 transition"
    >
      <Trash2 size={13} />
    </button>
  )
}
