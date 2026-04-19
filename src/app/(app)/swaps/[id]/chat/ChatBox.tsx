'use client'

import { useEffect, useRef, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Send } from 'lucide-react'

interface ChatMessage {
  id: string
  sender_id: string
  content: string
  created_at: string
  sender: { username: string } | null
}

interface Props {
  swapRequestId: string
  userId: string
  initialMessages: ChatMessage[]
}

export default function ChatBox({ swapRequestId, userId, initialMessages }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages)
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const supabase = createClient()

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Real-time subscription for new messages
  useEffect(() => {
    const channel = supabase
      .channel(`chat-${swapRequestId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `swap_request_id=eq.${swapRequestId}` },
        async payload => {
          const newMsg = payload.new as ChatMessage
          // Fetch sender username
          const { data: profile } = await supabase
            .from('profiles')
            .select('username')
            .eq('id', newMsg.sender_id)
            .single()
          setMessages(prev => [...prev, { ...newMsg, sender: profile }])
        }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [supabase, swapRequestId])

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault()
    if (!input.trim()) return
    setSending(true)

    await supabase.from('messages').insert({
      swap_request_id: swapRequestId,
      sender_id: userId,
      content: input.trim(),
    })

    setInput('')
    setSending(false)
  }

  return (
    <div className="flex flex-col h-[480px]">
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 && (
          <p className="text-center text-gray-400 text-sm pt-8">
            No messages yet. Say hi and arrange a meetup!
          </p>
        )}
        {messages.map(msg => {
          const isMe = msg.sender_id === userId
          return (
            <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
              <span className="text-xs text-gray-400 mb-0.5 px-1">
                {isMe ? 'You' : (msg.sender?.username ?? 'them')}
              </span>
              <div className={`max-w-[75%] px-4 py-2 rounded-2xl text-sm ${
                isMe
                  ? 'bg-amber-500 text-white rounded-br-sm'
                  : 'bg-gray-100 text-gray-800 rounded-bl-sm'
              }`}>
                {msg.content}
              </div>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={sendMessage} className="p-3 border-t border-gray-100 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Type a message…"
          className="flex-1 border border-amber-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          className="bg-amber-600 text-white rounded-xl px-4 py-2.5 hover:bg-amber-700 transition disabled:opacity-40"
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  )
}
