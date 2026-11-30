"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { searchPlace } from "@/lib/geocode";
import { getWeather, type Weather } from "@/lib/weather";
import { DEFAULT_CENTER, TYPES, type Bounds, type Place, type PlaceType } from "@/lib/types";
import { PlaceCard } from "./PlaceCard";

const MapView = dynamic(() => import("./MapView"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-gray-200" />,
});

const RATINGS = [
  { value: 0, label: "Any rating" },
  { value: 3, label: "3.0+" },
  { value: 4, label: "4.0+" },
  { value: 4.5, label: "4.5+" },
];

export function Explorer() {
  const [type, setType] = useState<PlaceType>("restaurants");
  const [minRating, setMinRating] = useState(0);
  const [bounds, setBounds] = useState<Bounds | null>(null);
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [weather, setWeather] = useState<Weather | null>(null);
  const [flyTo, setFlyTo] = useState<{ lat: number; lng: number; zoom?: number; key: number } | null>(null);
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchNote, setSearchNote] = useState<string | null>(null);
  const [view, setView] = useState<"list" | "map">("list");
  const weatherKey = useRef("");

  // Load places for the visible map area whenever the area or filters change.
  useEffect(() => {
    if (!bounds || !isSupabaseConfigured) return;
    let cancelled = false;
    const t = setTimeout(async () => {
      setLoading(true);
      let q = supabaseBrowser()
        .from("places")
        .select("*")
        .eq("type", type)
        .gte("latitude", bounds.south)
        .lte("latitude", bounds.north)
        .gte("longitude", bounds.west)
        .lte("longitude", bounds.east)
        .order("rating", { ascending: false })
        .order("num_reviews", { ascending: false })
        .limit(100);
      if (minRating > 0) q = q.gte("rating", minRating);
      const { data, error: err } = await q;
      if (cancelled) return;
      setLoading(false);
      if (err) {
        setError(err.message.includes("schema") ? `${err.message} — did you add travel_advisor_clone to "Exposed schemas"?` : err.message);
        return;
      }
      setError(null);
      setPlaces(((data ?? []) as Place[]).map((p) => ({ ...p, rating: Number(p.rating) })));
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [bounds, type, minRating]);

  const onBounds = useCallback((b: Bounds, center: { lat: number; lng: number }) => {
    setBounds(b);
    // Weather for the map centre, refreshed when you move ~10 km.
    const key = `${center.lat.toFixed(1)},${center.lng.toFixed(1)}`;
    if (key !== weatherKey.current) {
      weatherKey.current = key;
      getWeather(center.lat, center.lng).then(setWeather);
    }
  }, []);

  const select = useCallback((id: string) => {
    setActiveId(id);
    setView("list");
    requestAnimationFrame(() => document.getElementById(`place-${id}`)?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
  }, []);

  async function onSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    setSearchNote(null);
    const hit = await searchPlace(query);
    setSearching(false);
    if (hit) setFlyTo({ lat: hit.lat, lng: hit.lng, zoom: 14, key: Date.now() });
    else setSearchNote("Couldn't find that place.");
  }

  function nearMe() {
    if (!navigator.geolocation) return setSearchNote("Your browser can't share location.");
    navigator.geolocation.getCurrentPosition(
      (pos) => setFlyTo({ lat: pos.coords.latitude, lng: pos.coords.longitude, zoom: 15, key: Date.now() }),
      () => setSearchNote("Location permission was denied."),
    );
  }

  const label = TYPES.find((t) => t.value === type)!.label.toLowerCase();
  const shownError = isSupabaseConfigured ? error : "Supabase isn't configured yet — add your keys to .env.local.";
  const isLoading = isSupabaseConfigured && loading;

  return (
    <div className="relative grid h-[calc(100dvh-3.5rem)] lg:grid-cols-[440px_1fr]">
      {/* List panel */}
      <section
        className={`min-h-0 flex-col border-r border-line bg-bg lg:static lg:flex ${
          view === "map" ? "hidden" : "absolute inset-0 z-[1001] flex"
        }`}
      >
        <div className="space-y-3 border-b border-line bg-white p-4">
          <form onSubmit={onSearch} className="flex gap-2">
            <label className="relative flex-1">
              <span className="sr-only">Search a city or address</span>
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search a city or address…" className="field rounded-full pl-9" />
              <svg viewBox="0 0 24 24" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
              </svg>
            </label>
            <button disabled={searching} className="btn btn-primary">{searching ? "…" : "Go"}</button>
            <button type="button" onClick={nearMe} className="btn px-3" aria-label="Near me" title="Near me">
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><circle cx="12" cy="12" r="3" /><path d="M12 2v3m0 14v3M2 12h3m14 0h3" /></svg>
            </button>
          </form>
          {searchNote && <p className="text-xs text-red-600">{searchNote}</p>}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex rounded-full bg-gray-100 p-1" role="tablist">
              {TYPES.map((t) => (
                <button
                  key={t.value}
                  role="tab"
                  aria-selected={type === t.value}
                  onClick={() => setType(t.value)}
                  className={`rounded-full px-3 py-1.5 text-sm transition ${type === t.value ? "bg-white font-medium shadow-sm" : "text-muted hover:text-ink"}`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <select value={minRating} onChange={(e) => setMinRating(Number(e.target.value))} className="field w-auto rounded-full py-1.5 text-sm" aria-label="Minimum rating">
              {RATINGS.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between px-4 pt-4 pb-2 text-sm">
          <p className="text-muted">
            {isLoading ? "Searching this area…" : `${places.length} ${label} in this area`}
          </p>
          {weather && (
            <p className="flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 shadow-sm ring-1 ring-line" title={weather.label}>
              <span aria-hidden>{weather.icon}</span>
              <span className="font-medium">{weather.temperature}°C</span>
              <span className="hidden text-muted sm:inline">{weather.label}</span>
            </p>
          )}
        </div>

        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 pb-24 lg:pb-6">
          {shownError && <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{shownError}</p>}
          {!isLoading && !shownError && places.length === 0 && (
            <div className="card p-8 text-center text-sm text-muted">
              No {label} here{minRating ? ` rated ${minRating}+` : ""}. Try moving or zooming out the map.
            </div>
          )}
          {isLoading && places.length === 0
            ? Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-32 animate-pulse rounded-2xl bg-gray-200/70" />)
            : places.map((p) => <PlaceCard key={p.id} place={p} selected={p.id === activeId} onHover={setActiveId} />)}
        </div>
      </section>

      {/* Map — always rendered (on phones it sits behind the list) so it always knows the visible area */}
      <section className="relative h-full min-h-0">
        <MapView center={DEFAULT_CENTER} places={places} activeId={activeId} onSelect={select} onBounds={onBounds} flyTo={flyTo} />
      </section>

      {/* Mobile list/map toggle */}
      <button
        type="button"
        onClick={() => setView((v) => (v === "list" ? "map" : "list"))}
        className="btn absolute bottom-6 left-1/2 z-[1002] -translate-x-1/2 border-ink bg-ink px-5 py-3 text-white shadow-lg hover:border-ink lg:hidden"
      >
        {view === "list" ? "Show map" : "Show list"}
      </button>
    </div>
  );
}
