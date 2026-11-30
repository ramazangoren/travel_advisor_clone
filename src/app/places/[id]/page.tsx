import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSession } from "@/lib/auth";
import { TYPES, type Place, type Review } from "@/lib/types";
import { PlaceImage } from "@/components/PlaceImage";
import { RatingLine, Stars } from "@/components/Stars";
import { FavoriteButton } from "@/components/FavoriteButton";
import { ReviewForm } from "@/components/ReviewForm";
import { DeleteReviewButton } from "@/components/DeleteReviewButton";
import { MiniMap } from "@/components/MiniMap";

const UUID = /^[0-9a-f-]{36}$/i;
const dateFmt = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" });

async function load(id: string) {
  if (!UUID.test(id)) return null;
  const { supabase } = await getSession();
  const { data } = await supabase.from("places").select("*").eq("id", id).maybeSingle();
  return data as Place | null;
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const place = await load((await params).id);
  return place ? { title: place.name, description: place.description } : {};
}

export default async function PlacePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const place = await load(id);
  if (!place) notFound();

  const { supabase, user, isAdmin } = await getSession();
  const [reviewsRes, favRes] = await Promise.all([
    supabase.from("reviews").select("*").eq("place_id", id).order("created_at", { ascending: false }),
    user ? supabase.from("favorites").select("place_id").eq("place_id", id).eq("user_id", user.id).maybeSingle() : Promise.resolve({ data: null }),
  ]);
  const reviews = (reviewsRes.data ?? []) as Review[];
  const mine = user ? reviews.find((r) => r.user_id === user.id) : undefined;
  const typeLabel = TYPES.find((t) => t.value === place.type)?.singular;
  const rating = Number(place.rating);

  return (
    <main className="mx-auto max-w-5xl px-4 pt-6 pb-24 sm:px-6">
      <Link href="/" className="text-sm text-muted hover:text-ink">← Back to map</Link>

      <div className="mt-4 grid gap-8 lg:grid-cols-[1fr_320px]">
        <div>
          <div className="relative aspect-[16/9] overflow-hidden rounded-2xl">
            <PlaceImage src={place.photo_url} name={place.name} type={place.type} sizes="(min-width: 1024px) 640px, 100vw" priority />
          </div>
          <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm text-muted">{typeLabel}{place.price_level ? ` · ${place.price_level}` : ""}{place.cuisine.length ? ` · ${place.cuisine.join(", ")}` : ""}</p>
              <h1 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">{place.name}</h1>
              <div className="mt-2"><RatingLine rating={rating} count={place.num_reviews} /></div>
            </div>
            <div className="flex gap-2">
              <FavoriteButton placeId={place.id} saved={Boolean(favRes.data)} signedIn={Boolean(user)} />
              {isAdmin && <Link href={`/admin/${place.id}`} className="btn">Edit</Link>}
            </div>
          </div>
          {place.description && <p className="mt-5 text-lg leading-relaxed text-gray-700">{place.description}</p>}

          <section className="mt-12">
            <h2 className="text-xl font-semibold tracking-tight">Reviews</h2>
            {place.num_reviews > 0 && (
              <div className="mt-3 flex items-center gap-3">
                <span className="text-4xl font-semibold">{rating.toFixed(1)}</span>
                <div><Stars value={rating} size="md" /><p className="text-sm text-muted">{place.num_reviews} review{place.num_reviews === 1 ? "" : "s"}</p></div>
              </div>
            )}
            <div className="mt-6">
              {user ? (
                <ReviewForm placeId={place.id} existing={mine ? { rating: mine.rating, comment: mine.comment } : undefined} />
              ) : (
                <p className="card p-5 text-sm text-muted">
                  <Link href={`/login?next=/places/${place.id}`} className="font-medium text-brand hover:underline">Sign in</Link> to write a review.
                </p>
              )}
            </div>
            <ul className="mt-6 space-y-4">
              {reviews.map((r) => (
                <li key={r.id} className="card p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex size-9 items-center justify-center rounded-full bg-brand-soft font-semibold text-brand-dark">{r.author_name[0]?.toUpperCase() ?? "?"}</span>
                      <div>
                        <p className="text-sm font-medium">{r.author_name}{r.user_id === user?.id && <span className="text-muted"> (you)</span>}</p>
                        <p className="text-xs text-muted">{dateFmt.format(new Date(r.created_at))}</p>
                      </div>
                    </div>
                    <Stars value={r.rating} />
                  </div>
                  {r.comment && <p className="mt-3 leading-relaxed text-gray-700">{r.comment}</p>}
                  {(r.user_id === user?.id || isAdmin) && <div className="mt-3 text-right"><DeleteReviewButton placeId={place.id} reviewId={r.id} /></div>}
                </li>
              ))}
              {reviews.length === 0 && <li className="text-sm text-muted">No reviews yet — be the first.</li>}
            </ul>
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <div className="h-56 overflow-hidden rounded-2xl border border-line">
            <MiniMap lat={place.latitude} lng={place.longitude} name={place.name} />
          </div>
          <dl className="card space-y-3 p-5 text-sm">
            {place.address && <div><dt className="text-muted">Address</dt><dd>{place.address}</dd></div>}
            {place.phone && <div><dt className="text-muted">Phone</dt><dd><a href={`tel:${place.phone}`} className="hover:text-brand">{place.phone}</a></dd></div>}
            {place.website && <div><dt className="text-muted">Website</dt><dd><a href={place.website} target="_blank" rel="noreferrer" className="break-all text-brand hover:underline">{place.website.replace(/^https?:\/\//, "")}</a></dd></div>}
            <a href={`https://www.google.com/maps/dir/?api=1&destination=${place.latitude},${place.longitude}`} target="_blank" rel="noreferrer" className="btn w-full">Get directions ↗</a>
          </dl>
        </aside>
      </div>
    </main>
  );
}
