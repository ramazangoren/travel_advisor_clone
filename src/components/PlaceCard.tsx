import Link from "next/link";
import type { Place } from "@/lib/types";
import { PlaceImage } from "./PlaceImage";
import { RatingLine } from "./Stars";

export function PlaceCard({
  place,
  selected,
  onHover,
}: {
  place: Place;
  selected: boolean;
  onHover: (id: string | null) => void;
}) {
  return (
    <Link
      href={`/places/${place.id}`}
      id={`place-${place.id}`}
      onMouseEnter={() => onHover(place.id)}
      onMouseLeave={() => onHover(null)}
      className={`card flex gap-4 p-3 transition ${selected ? "border-brand ring-2 ring-brand/20" : "hover:border-gray-300"}`}
    >
      <div className="relative size-24 shrink-0 overflow-hidden rounded-xl sm:size-28">
        <PlaceImage src={place.photo_url} name={place.name} type={place.type} sizes="112px" />
      </div>
      <div className="min-w-0 flex-1 py-0.5">
        <h3 className="truncate font-semibold tracking-tight">{place.name}</h3>
        <div className="mt-1"><RatingLine rating={place.rating} count={place.num_reviews} /></div>
        <p className="mt-1.5 line-clamp-2 text-sm text-muted">{place.description}</p>
        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
          {place.price_level && <span className="font-medium text-ink">{place.price_level}</span>}
          {place.cuisine.slice(0, 3).map((c) => (
            <span key={c} className="rounded-full bg-gray-100 px-2 py-0.5 text-muted">{c}</span>
          ))}
        </div>
      </div>
    </Link>
  );
}
