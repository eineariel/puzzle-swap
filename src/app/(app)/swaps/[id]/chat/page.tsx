import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import ChatBox from './ChatBox'

export default async function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: swap } = await supabase
    .from('swap_requests')
    .select(`
      id, status, requester_id,
      puzzle_wanted:puzzles!puzzle_wanted_id(title, owner_id),
      puzzle_offered:puzzles!puzzle_offered_id(title)
    `)
    .eq('id', id)
    .single()

  if (!swap) notFound()

  const wanted = swap.puzzle_wanted as unknown as { title: string; owner_id: string } | null
  const offered = swap.puzzle_offered as unknown as { title: string } | null

  // Verify user is a participant
  const isParticipant = user.id === swap.requester_id || user.id === wanted?.owner_id
  if (!isParticipant) notFound()

  const { data: initialMessages } = await supabase
    .from('messages')
    .select('*, sender:profiles!sender_id(username)')
    .eq('swap_request_id', id)
    .order('created_at', { ascending: true })

  return (
    <div className="max-w-xl mx-auto">
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="bg-amber-50 p-4 border-b border-amber-100">
          <h1 className="font-semibold text-amber-900">Swap chat</h1>
          <p className="text-sm text-gray-500">
            <span className="font-medium">{wanted?.title}</span> ↔ <span className="font-medium">{offered?.title}</span>
          </p>
          <span className={`text-xs mt-1 inline-block px-2 py-0.5 rounded-full font-medium ${
            swap.status === 'accepted' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
          }`}>
            {swap.status}
          </span>
        </div>
        <ChatBox
          swapRequestId={id}
          userId={user.id}
          initialMessages={(initialMessages ?? []) as unknown as Array<{
            id: string
            sender_id: string
            content: string
            created_at: string
            sender: { username: string } | null
          }>}
        />
      </div>
    </div>
  )
}
