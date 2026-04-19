import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import SwapRequestForm from './SwapRequestForm'

const conditionLabel: Record<string, string> = {
  new: 'New', like_new: 'Like new', good: 'Good', fair: 'Fair',
}

export default async function PuzzleDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: puzzle } = await supabase
    .from('puzzles')
    .select('*, profiles(username)')
    .eq('id', id)
    .single()

  if (!puzzle) notFound()

  const isOwner = user?.id === puzzle.owner_id

  // Fetch owner's other available puzzles (for swap request)
  const { data: myPuzzles } = !isOwner && user
    ? await supabase
        .from('puzzles')
        .select('id, title')
        .eq('owner_id', user.id)
        .eq('is_available', true)
    : { data: [] }

  return (
    <div className="max-w-xl mx-auto">
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm">
        <div className="relative h-56 bg-amber-50">
          {puzzle.image_url ? (
            <Image src={puzzle.image_url} alt={puzzle.title} fill className="object-cover" />
          ) : (
            <div className="flex items-center justify-center h-full text-7xl">🧩</div>
          )}
        </div>
        <div className="p-6 space-y-3">
          <h1 className="text-2xl font-bold text-gray-900">{puzzle.title}</h1>
          <div className="flex gap-3 flex-wrap">
            {puzzle.piece_count && (
              <span className="bg-amber-100 text-amber-800 text-sm px-3 py-1 rounded-full font-medium">
                {puzzle.piece_count} pieces
              </span>
            )}
            {puzzle.condition && (
              <span className="bg-gray-100 text-gray-700 text-sm px-3 py-1 rounded-full font-medium">
                {conditionLabel[puzzle.condition]}
              </span>
            )}
            {puzzle.location_label && (
              <span className="text-sm text-gray-500">📍 {puzzle.location_label}</span>
            )}
          </div>
          {puzzle.description && (
            <p className="text-gray-600">{puzzle.description}</p>
          )}
          <p className="text-sm text-gray-400">
            Listed by <span className="font-medium text-gray-600">
              {(puzzle.profiles as unknown as { username: string } | null)?.username ?? 'unknown'}
            </span>
          </p>

          {!isOwner && user && (
            <SwapRequestForm
              puzzleWantedId={puzzle.id}
              myPuzzles={(myPuzzles ?? []) as { id: string; title: string }[]}
            />
          )}
          {isOwner && (
            <div className="bg-amber-50 rounded-xl p-3 text-sm text-amber-700">
              This is your listing.
            </div>
          )}
          {!user && (
            <p className="text-sm text-gray-500">Sign in to request a swap.</p>
          )}
        </div>
      </div>
    </div>
  )
}
