-- =====================================================================
-- Travel Advisor clone — its own schema inside your shared Supabase project.
-- Run in Supabase → SQL Editor. Safe to re-run.
-- =====================================================================

-- 1. Schema + API access ---------------------------------------------
create schema if not exists travel_advisor_clone;

grant usage on schema travel_advisor_clone to anon, authenticated, service_role;
grant all on all tables    in schema travel_advisor_clone to anon, authenticated, service_role;
grant all on all routines  in schema travel_advisor_clone to anon, authenticated, service_role;
grant all on all sequences in schema travel_advisor_clone to anon, authenticated, service_role;
alter default privileges for role postgres in schema travel_advisor_clone grant all on tables    to anon, authenticated, service_role;
alter default privileges for role postgres in schema travel_advisor_clone grant all on routines  to anon, authenticated, service_role;
alter default privileges for role postgres in schema travel_advisor_clone grant all on sequences to anon, authenticated, service_role;

-- 2. Admins of THIS app (separate from your portfolio's admins) ---------
create table if not exists travel_advisor_clone.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table travel_advisor_clone.admins enable row level security;

drop policy if exists "See own admin row" on travel_advisor_clone.admins;
create policy "See own admin row" on travel_advisor_clone.admins
  for select to authenticated using (user_id = (select auth.uid()));

create or replace function travel_advisor_clone.is_admin()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (select 1 from travel_advisor_clone.admins where user_id = (select auth.uid()));
$$;

-- 3. Places (replaces the TripAdvisor / RapidAPI data) ------------------
create table if not exists travel_advisor_clone.places (
  id          uuid primary key default gen_random_uuid(),
  type        text not null check (type in ('restaurants', 'hotels', 'attractions')),
  name        text not null check (char_length(name) between 1 and 120),
  description text not null default '',
  latitude    double precision not null check (latitude between -90 and 90),
  longitude   double precision not null check (longitude between -180 and 180),
  address     text,
  phone       text,
  website     text,
  photo_url   text,
  price_level text check (price_level in ('$', '$$', '$$$', '$$$$')),
  cuisine     text[] not null default '{}',   -- e.g. {Italian,Pizza}; empty for hotels/attractions
  rating      numeric(2, 1) not null default 0,  -- kept up to date from reviews (trigger below)
  num_reviews int not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- The map asks for "everything of this type inside the visible rectangle".
create index if not exists places_type_lat_lng_idx
  on travel_advisor_clone.places (type, latitude, longitude);

alter table travel_advisor_clone.places enable row level security;

drop policy if exists "Anyone can read places"  on travel_advisor_clone.places;
drop policy if exists "Admins can add places"    on travel_advisor_clone.places;
drop policy if exists "Admins can edit places"   on travel_advisor_clone.places;
drop policy if exists "Admins can delete places" on travel_advisor_clone.places;
create policy "Anyone can read places"  on travel_advisor_clone.places for select to anon, authenticated using (true);
create policy "Admins can add places"    on travel_advisor_clone.places for insert to authenticated with check ((select travel_advisor_clone.is_admin()));
create policy "Admins can edit places"   on travel_advisor_clone.places for update to authenticated using ((select travel_advisor_clone.is_admin())) with check ((select travel_advisor_clone.is_admin()));
create policy "Admins can delete places" on travel_advisor_clone.places for delete to authenticated using ((select travel_advisor_clone.is_admin()));

-- Rating and review count are calculated from reviews, so nobody can edit them directly:
-- remove the table-wide UPDATE right, then give it back only for the editable columns.
revoke update on travel_advisor_clone.places from anon, authenticated;
grant update (type, name, description, latitude, longitude, address, phone, website, photo_url, price_level, cuisine)
  on travel_advisor_clone.places to authenticated;

-- 4. Reviews: one per user per place -----------------------------------
create table if not exists travel_advisor_clone.reviews (
  id         uuid primary key default gen_random_uuid(),
  place_id   uuid not null references travel_advisor_clone.places (id) on delete cascade,
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  rating     int not null check (rating between 1 and 5),
  comment    text not null default '' check (char_length(comment) <= 2000),
  created_at timestamptz not null default now(),
  unique (place_id, user_id)
);

create index if not exists reviews_place_idx on travel_advisor_clone.reviews (place_id, created_at desc);

alter table travel_advisor_clone.reviews enable row level security;

drop policy if exists "Anyone can read reviews"    on travel_advisor_clone.reviews;
drop policy if exists "Users write own reviews"    on travel_advisor_clone.reviews;
drop policy if exists "Users edit own reviews"     on travel_advisor_clone.reviews;
drop policy if exists "Users or admins delete reviews" on travel_advisor_clone.reviews;
create policy "Anyone can read reviews" on travel_advisor_clone.reviews for select to anon, authenticated using (true);
create policy "Users write own reviews" on travel_advisor_clone.reviews for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Users edit own reviews"  on travel_advisor_clone.reviews for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "Users or admins delete reviews" on travel_advisor_clone.reviews for delete to authenticated
  using (user_id = (select auth.uid()) or (select travel_advisor_clone.is_admin()));

-- Reviewer's display name, filled in automatically from their account (can't be faked).
alter table travel_advisor_clone.reviews add column if not exists author_name text not null default '';

create or replace function travel_advisor_clone.set_review_author()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  select coalesce(nullif(btrim(u.raw_user_meta_data ->> 'full_name'), ''), split_part(u.email, '@', 1), 'Traveller')
    into new.author_name
  from auth.users u where u.id = new.user_id;
  return new;
end;
$$;

drop trigger if exists reviews_set_author on travel_advisor_clone.reviews;
create trigger reviews_set_author
  before insert or update on travel_advisor_clone.reviews
  for each row execute function travel_advisor_clone.set_review_author();

-- Keep places.rating / num_reviews in sync with the reviews.
create or replace function travel_advisor_clone.refresh_place_rating()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
declare v_place uuid := coalesce(new.place_id, old.place_id);
begin
  update travel_advisor_clone.places p
  set rating = coalesce((select round(avg(r.rating)::numeric, 1) from travel_advisor_clone.reviews r where r.place_id = v_place), 0),
      num_reviews = (select count(*) from travel_advisor_clone.reviews r where r.place_id = v_place)
  where p.id = v_place;
  return null;
end;
$$;

drop trigger if exists reviews_refresh_rating on travel_advisor_clone.reviews;
create trigger reviews_refresh_rating
  after insert or update or delete on travel_advisor_clone.reviews
  for each row execute function travel_advisor_clone.refresh_place_rating();

-- 5. Favorites: each user's saved places -------------------------------
create table if not exists travel_advisor_clone.favorites (
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  place_id   uuid not null references travel_advisor_clone.places (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, place_id)
);

alter table travel_advisor_clone.favorites enable row level security;

drop policy if exists "Users see own favorites"    on travel_advisor_clone.favorites;
drop policy if exists "Users add own favorites"    on travel_advisor_clone.favorites;
drop policy if exists "Users remove own favorites" on travel_advisor_clone.favorites;
create policy "Users see own favorites"    on travel_advisor_clone.favorites for select to authenticated using (user_id = (select auth.uid()));
create policy "Users add own favorites"    on travel_advisor_clone.favorites for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Users remove own favorites" on travel_advisor_clone.favorites for delete to authenticated using (user_id = (select auth.uid()));

-- 6. updated_at on places ----------------------------------------------
create or replace function travel_advisor_clone.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end;
$$;

drop trigger if exists places_touch_updated_at on travel_advisor_clone.places;
create trigger places_touch_updated_at
  before update on travel_advisor_clone.places
  for each row execute function travel_advisor_clone.touch_updated_at();

-- 7. A few demo places around Hagen so the map isn't empty ---------------
-- (Restaurants and hotels are fictional; the two attractions are real, with approximate locations.)
insert into travel_advisor_clone.places (type, name, description, latitude, longitude, address, price_level, cuisine)
select * from (values
  ('restaurants', 'Trattoria Volme',   'Wood-fired pizza and fresh pasta by the river.', 51.3594, 7.4740, 'Hagen city centre', '$$', array['Italian','Pizza']),
  ('restaurants', 'Anatolia Grill',    'Charcoal kebabs, lahmacun and meze.',            51.3567, 7.4632, 'Hagen city centre', '$',  array['Turkish','Grill']),
  ('restaurants', 'Green Corner Café', 'Bowls, salads and good coffee.',                 51.3611, 7.4789, 'Hagen city centre', '$$', array['Café','Healthy']),
  ('hotels',      'Hotel am Park',     'Quiet rooms near the city park.',                51.3549, 7.4705, 'Hagen city centre', '$$', array[]::text[]),
  ('hotels',      'Volmeblick Inn',    'Small family-run hotel with river views.',       51.3636, 7.4672, 'Hagen city centre', '$',  array[]::text[]),
  ('attractions', 'Kaiser-Friedrich-Turm', 'Lookout tower with views over Hagen.',      51.3502, 7.4890, 'Hagen',             null, array[]::text[]),
  ('attractions', 'LWL-Freilichtmuseum Hagen', 'Open-air museum of crafts and industry.', 51.3241, 7.5139, 'Hagen-Selbecke',  null, array[]::text[])
) as v(type, name, description, latitude, longitude, address, price_level, cuisine)
where not exists (select 1 from travel_advisor_clone.places);

-- 8. Make yourself admin of this app (run once, with your e-mail) -------
-- insert into travel_advisor_clone.admins (user_id)
-- select id from auth.users where email = 'you@example.com'
-- on conflict do nothing;
