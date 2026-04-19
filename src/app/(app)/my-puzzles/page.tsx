import { createClient } from '@/lib/supabase/server'
import Image from 'next/image'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import DeletePuzzleButton from './DeletePuzzleButton'

export default async function MyPuzzlesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: puzzles } = await supabase
    .from('puzzles')
    .select('*')
    .eq('owner_id', user.id)
    .order('created_at', { ascending: false })

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-amber-900">My Puzzles</h1>
        <Link
          href="/puzzles/new"
          className="flex items-center gap-1.5 bg-amber-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-amber-700 transition"
        >
          <Plus size={15} /> List puzzle
        </Link>
      </div>

      {!puzzles?.length && (
        <div className="text-center text-gray-400 py-16">
          <div className="text-5xl mb-3">🧩</div>
          <p>You haven&apos;t listed any puzzles yet.</p>
        </div>
      )}

      <div className="space-y-3">
        {puzzles?.map(puzzle => (
          <div key={puzzle.id} className="bg-white rounded-xl p-4 border border-amber-100 flex gap-4 items-center">
            <div className="relative w-16 h-16 shrink-0 rounded-lg overflow-hidden bg-amber-50">
              {puzzle.image_url ? (
                <Image src={puzzle.image_url} alt={puzzle.title} fill className="object-cover" />
              ) : (
                <div className="flex items-center justify-center h-full text-2xl">🧩</div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-900 truncate">{puzzle.title}</h3>
              <p className="text-sm text-gray-500">
                {puzzle.piece_count && `${puzzle.piece_count} pcs • `}{puzzle.condition}
              </p>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${puzzle.is_available ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                {puzzle.is_available ? 'Available' : 'Swapped'}
              </span>
            </div>
            <div className="flex gap-2 shrink-0">
              <Link
                href={`/puzzles/${puzzle.id}`}
                className="text-xs px-3 py-1.5 border border-amber-200 rounded-lg text-amber-700 hover:bg-amber-50 transition"
              >
                View
              </Link>
              <DeletePuzzleButton puzzleId={puzzle.id} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
