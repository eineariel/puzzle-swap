'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { ArrowLeftRight } from 'lucide-react'

interface Props {
  puzzleWantedId: string
  myPuzzles: { id: string; title: string }[]
}

export default function SwapRequestForm({ puzzleWantedId, myPuzzles }: Props) {
  const [selectedPuzzleId, setSelectedPuzzleId] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const supabase = createClient()
  const router = useRouter()

  if (myPuzzles.length === 0) {
    return (
      <div className="bg-amber-50 rounded-xl p-4 text-sm text-amber-700">
        You need to{' '}
        <a href="/puzzles/new" className="underline font-medium">list a puzzle</a>
        {' '}before you can request a swap.
      </div>
    )
  }

  async function handleRequest() {
    if (!selectedPuzzleId) { setError('Select a puzzle to offer'); return }
    setLoading(true)
    setError('')

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setError('Not authenticated'); setLoading(false); return }

    const { error: err } = await supabase.from('swap_requests').insert({
      requester_id: user.id,
      puzzle_wanted_id: puzzleWantedId,
      puzzle_offered_id: selectedPuzzleId,
    })

    if (err) { setError(err.message); setLoading(false); return }

    setSent(true)
    router.push('/swaps')
  }

  if (sent) {
    return <div className="bg-green-50 text-green-700 rounded-xl p-4 text-sm font-medium">Swap request sent!</div>
  }

  return (
    <div className="border border-amber-200 rounded-xl p-4 space-y-3">
      <h3 className="font-semibold text-gray-800 flex items-center gap-2">
        <ArrowLeftRight size={16} /> Offer a swap
      </h3>
      <select
        value={selectedPuzzleId}
        onChange={e => setSelectedPuzzleId(e.target.value)}
        className="w-full border border-amber-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white text-sm"
      >
        <option value="">Select one of your puzzles…</option>
        {myPuzzles.map(p => (
          <option key={p.id} value={p.id}>{p.title}</option>
        ))}
      </select>
      {error && <p className="text-red-500 text-sm">{error}</p>}
      <button
        onClick={handleRequest}
        disabled={loading}
        className="w-full bg-amber-600 text-white rounded-xl py-2.5 font-semibold text-sm hover:bg-amber-700 transition disabled:opacity-50"
      >
        {loading ? 'Sending…' : 'Send swap request'}
      </button>
    </div>
  )
}
