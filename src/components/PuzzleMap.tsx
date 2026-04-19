'use client'

import { useEffect, useRef } from 'react'
import type { Puzzle } from '@/lib/supabase/types'

interface Props {
  puzzles: (Puzzle & { lat: number; lng: number })[]
  center: [number, number]
  onSelect: (puzzle: Puzzle) => void
}

export default function PuzzleMap({ puzzles, center, onSelect }: Props) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstance = useRef<mapboxgl.Map | null>(null)

  useEffect(() => {
    let mapboxgl: typeof import('mapbox-gl')

    async function initMap() {
      const mb = await import('mapbox-gl')
      await import('mapbox-gl/dist/mapbox-gl.css' as never)
      mapboxgl = mb

      if (!mapRef.current || mapInstance.current) return

      mb.default.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN!

      const map = new mb.default.Map({
        container: mapRef.current,
        style: 'mapbox://styles/mapbox/light-v11',
        center,
        zoom: 12,
      })

      mapInstance.current = map

      map.on('load', () => {
        puzzles.forEach(puzzle => {
          const el = document.createElement('div')
          el.className = 'cursor-pointer text-2xl'
          el.textContent = '🧩'
          el.title = puzzle.title

          new mb.default.Marker({ element: el })
            .setLngLat([puzzle.lng, puzzle.lat])
            .setPopup(
              new mb.default.Popup({ offset: 25 }).setHTML(
                `<div class="font-medium">${puzzle.title}</div>
                 <div class="text-sm text-gray-500">${puzzle.piece_count ?? '?'} pcs • ${puzzle.condition ?? ''}</div>`
              )
            )
            .addTo(map)

          el.addEventListener('click', () => onSelect(puzzle))
        })
      })
    }

    initMap()

    return () => {
      mapInstance.current?.remove()
      mapInstance.current = null
    }
  }, [puzzles, center, onSelect])

  return <div ref={mapRef} className="w-full h-[420px] rounded-xl overflow-hidden" />
}
