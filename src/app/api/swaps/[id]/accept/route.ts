import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.redirect(new URL('/auth/login', 'http://localhost:3000'))

  await supabase.from('swap_requests').update({ status: 'accepted' }).eq('id', id)

  return NextResponse.redirect(new URL('/swaps', 'http://localhost:3000'))
}
