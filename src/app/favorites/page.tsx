import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import type { Place } from "@/lib/types";
import { PlaceImage } from "@/components/PlaceImage";
import { RatingLine } from "@/components/Stars";

export const metadata: Metadata = { title: "Saved places" };

export default async function FavoritesPage() {
  const { supabase, user } = await getSession();
  if (!user) redirect("/login?next=/favorites");

  const { data: favs } = await supabase.from("favorites").select("place_id").eq("user_id", user.id).order("created_at", { ascending: false });
  const ids = (favs ?? []).map((f) => f.place_id as string);
  const { data } = ids.length ? await supabase.from("places").select("*").in("id", ids) : { data: [] };
  const byId = new Map(((data ?? []) as Place[]).map((p) => [p.id, p]));
  const places = ids.map((id) => byId.get(id)).filter((p): p is Place => Boolean(p));

  return (
    <main className="mx-auto max-w-5xl px-4 pt-10 pb-24 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight">Saved places</h1>
      {places.length === 0 ? (
        <div className="card mt-8 p-10 text-center">
          <p className="font-medium">Nothing saved yet</p>
          <p className="mt-1 text-sm text-muted">Tap “Save” on any place to keep it here.</p>
          <Link href="/" className="btn btn-primary mt-6">Explore the map</Link>
        </div>
      ) : (
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {places.map((p) => (
            <li key={p.id}>
              <Link href={`/places/${p.id}`} className="card block overflow-hidden transition hover:shadow-md">
                <div className="relative aspect-[4/3]"><PlaceImage src={p.photo_url} name={p.name} type={p.type} sizes="(min-width: 1024px) 320px, 50vw" /></div>
                <div className="p-4">
                  <p className="font-semibold">{p.name}</p>
                  <div className="mt-1"><RatingLine rating={Number(p.rating)} count={p.num_reviews} /></div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
