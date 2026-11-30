"use client";

import { useTransition } from "react";
import { deleteReview } from "@/app/places/actions";

export function DeleteReviewButton({ placeId, reviewId }: { placeId: string; reviewId: string }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => confirm("Delete this review?") && start(() => deleteReview(placeId, reviewId))}
      className="text-xs text-muted hover:text-red-600"
    >
      {pending ? "Deleting…" : "Delete"}
    </button>
  );
}
