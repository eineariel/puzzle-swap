'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Upload } from 'lucide-react'

export default function NewPuzzlePage() {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [pieceCount, setPieceCount] = useState('')
  const [condition, setCondition] = useState<'new' | 'like_new' | 'good' | 'fair'>('good')
  const [locationLabel, setLocationLabel] = useState('')
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()
  const supabase = createClient()

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setError('Not authenticated'); setLoading(false); return }

    let image_url: string | null = null

    if (imageFile) {
      const ext = imageFile.name.split('.').pop()
      const path = `${user.id}/${Date.now()}.${ext}`
      const { error: uploadError } = await supabase.storage
        .from('puzzle-images')
        .upload(path, imageFile)
      if (uploadError) {
        setError('Image upload failed: ' + uploadError.message)
        setLoading(false)
        return
      }
      const { data: urlData } = supabase.storage.from('puzzle-images').getPublicUrl(path)
      image_url = urlData.publicUrl
    }

    // Get user's current location
    const getCoords = (): Promise<GeolocationCoordinates | null> =>
      new Promise(resolve =>
        navigator.geolocation.getCurrentPosition(
          pos => resolve(pos.coords),
          () => resolve(null)
        )
      )

    const coords = await getCoords()
    const location = coords
      ? `SRID=4326;POINT(${coords.longitude} ${coords.latitude})`
      : null

    const { error: insertError } = await supabase.from('puzzles').insert({
      owner_id: user.id,
      title,
      description: description || null,
      piece_count: pieceCount ? parseInt(pieceCount) : null,
      condition,
      image_url,
      location,
      location_label: locationLabel || null,
    })

    if (insertError) {
      setError(insertError.message)
      setLoading(false)
      return
    }

    router.push('/my-puzzles')
  }

  return (
    <div className="max-w-lg mx-auto">
      <h1 className="text-2xl font-bold text-amber-900 mb-6">List a puzzle</h1>
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 shadow-sm space-y-4">

        {/* Image upload */}
        <label className="block cursor-pointer">
          <div className={`h-40 rounded-xl border-2 border-dashed border-amber-200 flex items-center justify-center overflow-hidden ${imagePreview ? '' : 'hover:border-amber-400 transition'}`}>
            {imagePreview ? (
              <div className="relative w-full h-full">
                <Image src={imagePreview} alt="Preview" fill className="object-cover" />
              </div>
            ) : (
              <div className="text-center text-gray-400">
                <Upload size={28} className="mx-auto mb-1" />
                <span className="text-sm">Upload photo</span>
              </div>
            )}
          </div>
          <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
        </label>

        <input
          type="text"
          placeholder="Puzzle title (e.g. Ravensburger 1000pc Paris)"
          value={title}
          onChange={e => setTitle(e.target.value)}
          required
          className="w-full border border-amber-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-400"
        />

        <textarea
          placeholder="Description (optional)"
          value={description}
          onChange={e => setDescription(e.target.value)}
          rows={2}
          className="w-full border border-amber-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none"
        />

        <div className="grid grid-cols-2 gap-3">
          <input
            type="number"
            placeholder="Piece count"
            value={pieceCount}
            onChange={e => setPieceCount(e.target.value)}
            min={1}
            className="border border-amber-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
          <select
            value={condition}
            onChange={e => setCondition(e.target.value as typeof condition)}
            className="border border-amber-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white"
          >
            <option value="new">New</option>
            <option value="like_new">Like new</option>
            <option value="good">Good</option>
            <option value="fair">Fair</option>
          </select>
        </div>

        <input
          type="text"
          placeholder="Neighborhood / area (e.g. Brooklyn, NY)"
          value={locationLabel}
          onChange={e => setLocationLabel(e.target.value)}
          className="w-full border border-amber-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-400"
        />

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-amber-600 text-white rounded-xl py-3 font-semibold hover:bg-amber-700 transition disabled:opacity-50"
        >
          {loading ? 'Listing…' : 'List puzzle'}
        </button>
      </form>
    </div>
  )
}
