# Travel Advisor clone

Find restaurants, hotels and attractions on a map, read and write reviews, and save favourites. Built with **Next.js 16 + TypeScript + Tailwind CSS v4 + Supabase + Leaflet**.

It's a rewrite of the old Create React App version. Places now come from your own Supabase database instead of the TripAdvisor RapidAPI, and the map and weather need **no API keys**.

## Features

- **Map + list:** shows places inside the visible map area, with the card and pin linked (click a pin to highlight its card, hover a card to highlight its pin)
- **Filters:** Restaurants / Hotels / Attractions, plus a minimum rating
- **Search:** any city or address (OpenStreetMap Nominatim), and a **Near me** button
- **Weather:** current weather for the map area (Open-Meteo)
- **Place pages:** details, mini map, directions link, reviews
- **Reviews:** 1–5 stars plus a comment, one per user per place, which they can edit or delete. Ratings are calculated in the database.
- **Saved places:** each user's private favourites list
- **Admin (`/admin`):** add, edit and delete places, and click the map to set a location
- **Mobile:** list and map toggle

## Setup

This app uses its own schema, **`travel_advisor_clone`**, inside the same Supabase project as your portfolio.

1. **Database:** in Supabase → **SQL Editor**, run all of `supabase/schema.sql`. It's safe to run again.
2. **Expose the schema:** go to **Integrations → Data API** (or **Project Settings → Data API**) and add `travel_advisor_clone` to **Exposed schemas**.
3. **Environment:** copy `.env.example` to `.env.local` and fill in the same URL and publishable key as your portfolio.
4. **Run:** `npm install`, then `npm run dev`, then open http://localhost:3000.
5. **Make yourself admin:** sign in once (it's the same account as your portfolio), then run:
   ```sql
   insert into travel_advisor_clone.admins (user_id)
   select id from auth.users where email = 'you@example.com';
   ```

## Data model (`supabase/schema.sql`)

| Table | What | Who can write |
| --- | --- | --- |
| `places` | Name, type, coordinates, address, photo URL, price level, tags; `rating` and `num_reviews` are calculated | Admins only. Nobody can edit `rating` or `num_reviews` directly. |
| `reviews` | Rating, comment, author name (filled in automatically) | Signed-in users, their own reviews only (one per place) |
| `favorites` | Saved places | Each user, their own only (and only they can see them) |
| `admins` | Admins of this app | Set in SQL |

Row-level security is on for every table.

## Free services used (no keys)

- **Map tiles:** CARTO Voyager / OpenStreetMap (attribution shown on the map)
- **Search:** OpenStreetMap Nominatim. Limited to about 1 request per second, so search runs when you press Go rather than on every keystroke.
- **Weather:** Open-Meteo

## Deploy

Push to GitHub, import the repo in Vercel and add the two `NEXT_PUBLIC_SUPABASE_*` variables. Then in Supabase → **Authentication → URL Configuration**, add your Vercel URL to **Redirect URLs**.
