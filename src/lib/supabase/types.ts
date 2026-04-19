export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  public: {
    PostgrestVersion: '12'
    Tables: {
      profiles: {
        Row: {
          id: string
          username: string
          avatar_url: string | null
          location: unknown | null
          location_label: string | null
          created_at: string
        }
        Insert: {
          id: string
          username: string
          avatar_url?: string | null
          location?: unknown | null
          location_label?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          username?: string
          avatar_url?: string | null
          location?: unknown | null
          location_label?: string | null
          created_at?: string
        }
        Relationships: []
      }
      puzzles: {
        Row: {
          id: string
          owner_id: string
          title: string
          description: string | null
          piece_count: number | null
          condition: 'new' | 'like_new' | 'good' | 'fair' | null
          image_url: string | null
          location: unknown | null
          location_label: string | null
          is_available: boolean
          created_at: string
        }
        Insert: {
          id?: string
          owner_id: string
          title: string
          description?: string | null
          piece_count?: number | null
          condition?: 'new' | 'like_new' | 'good' | 'fair' | null
          image_url?: string | null
          location?: unknown | null
          location_label?: string | null
          is_available?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          owner_id?: string
          title?: string
          description?: string | null
          piece_count?: number | null
          condition?: 'new' | 'like_new' | 'good' | 'fair' | null
          image_url?: string | null
          location?: unknown | null
          location_label?: string | null
          is_available?: boolean
          created_at?: string
        }
        Relationships: []
      }
      swap_requests: {
        Row: {
          id: string
          requester_id: string
          puzzle_wanted_id: string
          puzzle_offered_id: string
          status: 'pending' | 'accepted' | 'declined' | 'completed'
          created_at: string
        }
        Insert: {
          id?: string
          requester_id: string
          puzzle_wanted_id: string
          puzzle_offered_id: string
          status?: 'pending' | 'accepted' | 'declined' | 'completed'
          created_at?: string
        }
        Update: {
          id?: string
          requester_id?: string
          puzzle_wanted_id?: string
          puzzle_offered_id?: string
          status?: 'pending' | 'accepted' | 'declined' | 'completed'
          created_at?: string
        }
        Relationships: []
      }
      messages: {
        Row: {
          id: string
          swap_request_id: string
          sender_id: string
          content: string
          created_at: string
        }
        Insert: {
          id?: string
          swap_request_id: string
          sender_id: string
          content: string
          created_at?: string
        }
        Update: {
          id?: string
          swap_request_id?: string
          sender_id?: string
          content?: string
          created_at?: string
        }
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: {
      get_nearby_puzzles: {
        Args: { lat: number; lng: number; radius_meters: number }
        Returns: Array<Database['public']['Tables']['puzzles']['Row']>
      }
    }
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}

export type Profile = Database['public']['Tables']['profiles']['Row']
export type Puzzle = Database['public']['Tables']['puzzles']['Row']
export type SwapRequest = Database['public']['Tables']['swap_requests']['Row']
export type Message = Database['public']['Tables']['messages']['Row']
