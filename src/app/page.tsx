import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function Home() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) redirect('/browse')

  return (
    <main className="flex flex-col items-center justify-center min-h-screen px-6 text-center">
      <div className="text-6xl mb-4">🧩</div>
      <h1 className="text-4xl font-bold text-amber-900 mb-3">PuzzleSwap</h1>
      <p className="text-lg text-amber-700 max-w-md mb-8">
        Finished a puzzle? Find someone nearby to swap with. List yours, browse the map, and arrange a meetup.
      </p>
      <div className="flex gap-4">
        <Link
          href="/auth/login"
          className="px-6 py-3 bg-amber-600 text-white rounded-xl font-semibold hover:bg-amber-700 transition"
        >
          Sign in
        </Link>
        <Link
          href="/auth/signup"
          className="px-6 py-3 border-2 border-amber-600 text-amber-700 rounded-xl font-semibold hover:bg-amber-100 transition"
        >
          Create account
        </Link>
      </div>
    </main>
  )
}
