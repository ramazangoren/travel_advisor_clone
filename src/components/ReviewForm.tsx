"use client";

import { useActionState, useState } from "react";
import { saveReview, type ReviewState } from "@/app/places/actions";

export function ReviewForm({ placeId, existing }: { placeId: string; existing?: { rating: number; comment: string } }) {
  const [rating, setRating] = useState(existing?.rating ?? 0);
  const [hover, setHover] = useState(0);
  const [state, action, pending] = useActionState<ReviewState, FormData>(saveReview.bind(null, placeId), {});

  return (
    <form action={action} className="card space-y-4 p-5">
      <p className="font-semibold">{existing ? "Your review" : "Write a review"}</p>
      <input type="hidden" name="rating" value={rating} />
      <div className="flex gap-1" onMouseLeave={() => setHover(0)} role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((i) => (
          <button
            key={i}
            type="button"
            role="radio"
            aria-checked={rating === i}
            aria-label={`${i} star${i > 1 ? "s" : ""}`}
            onMouseEnter={() => setHover(i)}
            onClick={() => setRating(i)}
            className="p-0.5"
          >
            <svg viewBox="0 0 20 20" className={`size-7 transition ${(hover || rating) >= i ? "text-star" : "text-gray-200"}`} fill="currentColor" aria-hidden>
              <path d="M10 1.5l2.6 5.3 5.9.9-4.2 4.1 1 5.8L10 14.9l-5.3 2.7 1-5.8L1.5 7.7l5.9-.9L10 1.5z" />
            </svg>
          </button>
        ))}
      </div>
      <textarea name="comment" rows={3} maxLength={2000} defaultValue={existing?.comment} placeholder="What did you like? What could be better?" className="field" />
      <div className="flex items-center gap-3">
        <button disabled={pending || !rating} className="btn btn-primary">{pending ? "Saving…" : existing ? "Update review" : "Post review"}</button>
        {state.error && <p className="text-sm text-red-600">{state.error}</p>}
        {state.saved && !pending && <p className="text-sm text-brand">Thanks — saved.</p>}
      </div>
    </form>
  );
}
