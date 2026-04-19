import type { Puzzle } from '@/lib/supabase/types'
import Image from 'next/image'
import Link from 'next/link'

const conditionLabel: Record<string, string> = {
  new: 'New',
  like_new: 'Like new',
  good: 'Good',
  fair: 'Fair',
}

const conditionColor: Record<string, string> = {
  new: 'bg-green-100 text-green-700',
  like_new: 'bg-blue-100 text-blue-700',
  good: 'bg-amber-100 text-amber-700',
  fair: 'bg-gray-100 text-gray-600',
}

interface Props {
  puzzle: Puzzle
  distanceKm?: number
  onClick?: () => void
}

export default function PuzzleCard({ puzzle, distanceKm, onClick }: Props) {
  return (
    <div
      onClick={onClick}
      className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition cursor-pointer border border-amber-100"
    >
      <div className="relative h-36 bg-amber-50">
        {puzzle.image_url ? (
          <Image src={puzzle.image_url} alt={puzzle.title} fill className="object-cover" />
        ) : (
          <div className="flex items-center justify-center h-full text-5xl">🧩</div>
        )}
      </div>
      <div className="p-3">
        <h3 className="font-semibold text-gray-900 truncate">{puzzle.title}</h3>
        <div className="flex items-center gap-2 mt-1 flex-wrap">
          {puzzle.piece_count && (
            <span className="text-xs text-gray-500">{puzzle.piece_count} pcs</span>
          )}
          {puzzle.condition && (
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${conditionColor[puzzle.condition] ?? ''}`}>
              {conditionLabel[puzzle.condition]}
            </span>
          )}
          {distanceKm !== undefined && (
            <span className="text-xs text-gray-400 ml-auto">{distanceKm.toFixed(1)} km</span>
          )}
        </div>
        {puzzle.location_label && (
          <p className="text-xs text-gray-400 mt-1 truncate">{puzzle.location_label}</p>
        )}
      </div>
    </div>
  )
}
