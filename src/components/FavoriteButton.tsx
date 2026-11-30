"use client";

import Link from "next/link";
import { useOptimistic, useTransition } from "react";
import { toggleFavorite } from "@/app/places/actions";

export function FavoriteButton({ placeId, saved, signedIn }: { placeId: string; saved: boolean; signedIn: boolean }) {
  const [, start] = useTransition();
  const [on, setOn] = useOptimistic(saved);

  if (!signedIn) {
    return <Link href={`/login?next=/places/${placeId}`} className="btn">♡ Save</Link>;
  }
  return (
    <button
      type="button"
      onClick={() => start(async () => { setOn(!on); await toggleFavorite(placeId, !on); })}
      className={`btn ${on ? "border-brand bg-brand-soft text-brand-dark" : ""}`}
      aria-pressed={on}
    >
      {on ? "♥ Saved" : "♡ Save"}
    </button>
  );
}
