'use client'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Puzzle } from '@/lib/supabase/types'
import PuzzleCard from '@/components/PuzzleCard'
import dynamic from 'next/dynamic'
import { useRouter } from 'next/navigation'
import { MapPin, List, Map } from 'lucide-react'

const PuzzleMap = dynamic(() => import('@/components/PuzzleMap'), { ssr: false })

type PuzzleWithCoords = Puzzle & { lat: number; lng: number }

const RADIUS_KM = 10

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number) {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLng = ((lng2 - lng1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

export default function BrowsePage() {
  const [puzzles, setPuzzles] = useState<PuzzleWithCoords[]>([])
  const [userCoords, setUserCoords] = useState<[number, number] | null>(null)
  const [view, setView] = useState<'map' | 'list'>('map')
  const [loading, setLoading] = useState(true)
  const [selectedPuzzle, setSelectedPuzzle] = useState<Puzzle | null>(null)
  const router = useRouter()
  const supabase = createClient()

  const loadNearbyPuzzles = useCallback(async (lat: number, lng: number) => {
    const { data } = await supabase.rpc('get_nearby_puzzles', {
      lat,
      lng,
      radius_meters: RADIUS_KM * 1000,
    })

    if (data) {
      const withCoords = (data as Puzzle[]).map(p => {
        const geo = p.location as { coordinates?: [number, number] } | null
        const [pLng, pLat] = geo?.coordinates ?? [lng, lat]
        return { ...p, lat: pLat, lng: pLng }
      })
      setPuzzles(withCoords)
    }
    setLoading(false)
  }, [supabase])

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      pos => {
        const coords: [number, number] = [pos.coords.longitude, pos.coords.latitude]
        setUserCoords(coords)
        loadNearbyPuzzles(pos.coords.latitude, pos.coords.longitude)
      },
      () => {
        // Default to NYC if geolocation denied
        const defaultLat = 40.7128
        const defaultLng = -74.006
        setUserCoords([defaultLng, defaultLat])
        loadNearbyPuzzles(defaultLat, defaultLng)
      }
    )
  }, [loadNearbyPuzzles])

  // Real-time: listen for new puzzles
  useEffect(() => {
    const channel = supabase
      .channel('puzzles-live')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'puzzles' }, payload => {
        const p = payload.new as Puzzle
        const geo = p.location as { coordinates?: [number, number] } | null
        if (geo?.coordinates) {
          const [pLng, pLat] = geo.coordinates
          if (userCoords) {
            const dist = haversineKm(userCoords[1], userCoords[0], pLat, pLng)
            if (dist <= RADIUS_KM) {
              setPuzzles(prev => [{ ...p, lat: pLat, lng: pLng }, ...prev])
            }
          }
        }
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [supabase, userCoords])

  if (!userCoords || loading) {
    return (
      <div className="flex items-center justify-center h-64 text-amber-700">
        <MapPin className="animate-bounce mr-2" size={20} /> Finding puzzles near you…
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold text-amber-900">
          {puzzles.length} puzzle{puzzles.length !== 1 ? 's' : ''} within {RADIUS_KM} km
        </h1>
        <div className="flex gap-2 bg-white rounded-xl p-1 border border-amber-100">
          <button
            onClick={() => setView('map')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition ${view === 'map' ? 'bg-amber-100 text-amber-800' : 'text-gray-500'}`}
          >
            <Map size={15} /> Map
          </button>
          <button
            onClick={() => setView('list')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition ${view === 'list' ? 'bg-amber-100 text-amber-800' : 'text-gray-500'}`}
          >
            <List size={15} /> List
          </button>
        </div>
      </div>

      {view === 'map' && (
        <div className="space-y-4">
          <PuzzleMap puzzles={puzzles} center={userCoords} onSelect={setSelectedPuzzle} />
          {selectedPuzzle && (
            <div className="bg-white rounded-xl p-4 border border-amber-200 flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-gray-900">{selectedPuzzle.title}</h3>
                <p className="text-sm text-gray-500">
                  {selectedPuzzle.piece_count} pcs • {selectedPuzzle.condition}
                </p>
              </div>
              <button
                onClick={() => router.push(`/puzzles/${selectedPuzzle.id}`)}
                className="px-4 py-2 bg-amber-600 text-white rounded-xl text-sm font-medium hover:bg-amber-700 transition"
              >
                View
              </button>
            </div>
          )}
        </div>
      )}

      {view === 'list' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {puzzles.map(puzzle => (
            <PuzzleCard
              key={puzzle.id}
              puzzle={puzzle}
              distanceKm={userCoords ? haversineKm(userCoords[1], userCoords[0], puzzle.lat, puzzle.lng) : undefined}
              onClick={() => router.push(`/puzzles/${puzzle.id}`)}
            />
          ))}
          {puzzles.length === 0 && (
            <div className="col-span-full text-center text-gray-500 py-12">
              No puzzles nearby yet. Be the first to list one!
            </div>
          )}
        </div>
      )}
    </div>
  )
}
