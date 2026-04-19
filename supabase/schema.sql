-- Enable PostGIS for geospatial queries
create extension if not exists postgis;

-- Profiles (extends Supabase auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique not null,
  avatar_url text,
  location geography(Point, 4326),
  location_label text,
  created_at timestamptz default now()
);
alter table public.profiles enable row level security;
create policy "Public profiles are viewable by everyone" on public.profiles for select using (true);
create policy "Users can insert own profile" on public.profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

-- Puzzles
create table public.puzzles (
  id uuid default gen_random_uuid() primary key,
  owner_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  description text,
  piece_count integer,
  condition text check (condition in ('new', 'like_new', 'good', 'fair')) default 'good',
  image_url text,
  location geography(Point, 4326),
  location_label text,
  is_available boolean default true,
  created_at timestamptz default now()
);
alter table public.puzzles enable row level security;
create policy "Puzzles viewable by everyone" on public.puzzles for select using (true);
create policy "Users can insert own puzzles" on public.puzzles for insert with check (auth.uid() = owner_id);
create policy "Users can update own puzzles" on public.puzzles for update using (auth.uid() = owner_id);
create policy "Users can delete own puzzles" on public.puzzles for delete using (auth.uid() = owner_id);

-- Spatial index for fast nearby queries
create index puzzles_location_idx on public.puzzles using gist(location);

-- Swap requests
create table public.swap_requests (
  id uuid default gen_random_uuid() primary key,
  requester_id uuid references public.profiles(id) on delete cascade not null,
  puzzle_wanted_id uuid references public.puzzles(id) on delete cascade not null,
  puzzle_offered_id uuid references public.puzzles(id) on delete cascade not null,
  status text check (status in ('pending', 'accepted', 'declined', 'completed')) default 'pending',
  created_at timestamptz default now()
);
alter table public.swap_requests enable row level security;
create policy "Swap requests visible to involved parties" on public.swap_requests
  for select using (
    auth.uid() = requester_id or
    auth.uid() = (select owner_id from public.puzzles where id = puzzle_wanted_id)
  );
create policy "Users can create swap requests" on public.swap_requests for insert with check (auth.uid() = requester_id);
create policy "Puzzle owners can update swap status" on public.swap_requests
  for update using (
    auth.uid() = (select owner_id from public.puzzles where id = puzzle_wanted_id)
  );

-- Messages (simple chat per swap request)
create table public.messages (
  id uuid default gen_random_uuid() primary key,
  swap_request_id uuid references public.swap_requests(id) on delete cascade not null,
  sender_id uuid references public.profiles(id) on delete cascade not null,
  content text not null,
  created_at timestamptz default now()
);
alter table public.messages enable row level security;
create policy "Messages visible to swap participants" on public.messages
  for select using (
    auth.uid() in (
      select requester_id from public.swap_requests where id = swap_request_id
      union
      select p.owner_id from public.puzzles p
      join public.swap_requests sr on sr.puzzle_wanted_id = p.id
      where sr.id = swap_request_id
    )
  );
create policy "Swap participants can send messages" on public.messages
  for insert with check (
    auth.uid() = sender_id and
    auth.uid() in (
      select requester_id from public.swap_requests where id = swap_request_id
      union
      select p.owner_id from public.puzzles p
      join public.swap_requests sr on sr.puzzle_wanted_id = p.id
      where sr.id = swap_request_id
    )
  );

-- Function: get puzzles within radius (meters)
create or replace function get_nearby_puzzles(lat float, lng float, radius_meters float)
returns setof public.puzzles as $$
  select * from public.puzzles
  where is_available = true
    and st_dwithin(
      location,
      st_makepoint(lng, lat)::geography,
      radius_meters
    )
  order by st_distance(location, st_makepoint(lng, lat)::geography) asc;
$$ language sql stable;

-- Trigger: auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, username)
  values (new.id, split_part(new.email, '@', 1));
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
