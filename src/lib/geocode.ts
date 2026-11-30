/** City / address search with OpenStreetMap's Nominatim (free, no key; max ~1 request per second). */
export type GeoResult = { name: string; lat: number; lng: number };

export async function searchPlace(query: string): Promise<GeoResult | null> {
  const q = query.trim();
  if (!q) return null;
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`, {
      headers: { "Accept-Language": "en" },
    });
    if (!res.ok) return null;
    const [hit] = await res.json();
    return hit ? { name: hit.display_name as string, lat: Number(hit.lat), lng: Number(hit.lon) } : null;
  } catch {
    return null;
  }
}
