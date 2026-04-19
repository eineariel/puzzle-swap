import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { ArrowLeftRight, MessageCircle } from 'lucide-react'

const statusColor: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700',
  accepted: 'bg-green-100 text-green-700',
  declined: 'bg-red-100 text-red-700',
  completed: 'bg-gray-100 text-gray-600',
}

export default async function SwapsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  // Swaps where I am the requester
  const { data: outgoing } = await supabase
    .from('swap_requests')
    .select(`
      id, status, created_at,
      puzzle_wanted:puzzles!puzzle_wanted_id(id, title, image_url),
      puzzle_offered:puzzles!puzzle_offered_id(id, title)
    `)
    .eq('requester_id', user.id)
    .order('created_at', { ascending: false })

  // Swaps where someone wants my puzzle
  const { data: incoming } = await supabase
    .from('swap_requests')
    .select(`
      id, status, created_at, requester_id,
      puzzle_wanted:puzzles!puzzle_wanted_id(id, title),
      puzzle_offered:puzzles!puzzle_offered_id(id, title),
      requester:profiles!requester_id(username)
    `)
    .in(
      'puzzle_wanted_id',
      (await supabase.from('puzzles').select('id').eq('owner_id', user.id)).data?.map(p => p.id) ?? []
    )
    .order('created_at', { ascending: false })

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <h1 className="text-2xl font-bold text-amber-900">My Swaps</h1>

      <section>
        <h2 className="text-lg font-semibold text-gray-700 mb-3">Incoming requests</h2>
        {!incoming?.length && <p className="text-gray-400 text-sm">No one has requested your puzzles yet.</p>}
        <div className="space-y-3">
          {incoming?.map(swap => (
            <SwapRow key={swap.id} swap={swap} type="incoming" userId={user.id} />
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-gray-700 mb-3">Outgoing requests</h2>
        {!outgoing?.length && <p className="text-gray-400 text-sm">You haven&apos;t requested any swaps yet.</p>}
        <div className="space-y-3">
          {outgoing?.map(swap => (
            <SwapRow key={swap.id} swap={swap} type="outgoing" userId={user.id} />
          ))}
        </div>
      </section>
    </div>
  )
}

function SwapRow({ swap, type }: { swap: Record<string, unknown>; type: 'incoming' | 'outgoing'; userId: string }) {
  const wanted = swap.puzzle_wanted as { id: string; title: string } | null
  const offered = swap.puzzle_offered as { id: string; title: string } | null
  const requester = swap.requester as { username: string } | null
  const status = swap.status as string

  return (
    <div className="bg-white rounded-xl p-4 border border-amber-100 flex items-center gap-4">
      <ArrowLeftRight size={18} className="text-amber-500 shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-800 truncate">
          {type === 'incoming'
            ? <><span className="text-amber-700">{requester?.username}</span> wants <span className="font-semibold">{wanted?.title}</span> → offers <span className="font-semibold">{offered?.title}</span></>
            : <>You want <span className="font-semibold">{wanted?.title}</span> → offering <span className="font-semibold">{offered?.title}</span></>
          }
        </p>
      </div>
      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusColor[status] ?? ''}`}>
        {status}
      </span>
      {(status === 'accepted' || status === 'pending') && (
        <Link
          href={`/swaps/${swap.id as string}/chat`}
          className="flex items-center gap-1 text-xs px-3 py-1.5 bg-amber-100 text-amber-700 rounded-lg hover:bg-amber-200 transition"
        >
          <MessageCircle size={13} /> Chat
        </Link>
      )}
      {type === 'incoming' && status === 'pending' && (
        <AcceptDeclineButtons swapId={swap.id as string} />
      )}
    </div>
  )
}

function AcceptDeclineButtons({ swapId }: { swapId: string }) {
  return (
    <div className="flex gap-2">
      <form action={`/api/swaps/${swapId}/accept`} method="POST">
        <button type="submit" className="text-xs px-3 py-1.5 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition font-medium">
          Accept
        </button>
      </form>
      <form action={`/api/swaps/${swapId}/decline`} method="POST">
        <button type="submit" className="text-xs px-3 py-1.5 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition font-medium">
          Decline
        </button>
      </form>
    </div>
  )
}
