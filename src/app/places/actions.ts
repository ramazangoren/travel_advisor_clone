"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth";

export type ReviewState = { error?: string; saved?: boolean };

export async function saveReview(placeId: string, _prev: ReviewState, fd: FormData): Promise<ReviewState> {
  const { supabase, user } = await getSession();
  if (!user) return { error: "Please sign in to write a review." };
  const rating = Number(fd.get("rating"));
  const comment = String(fd.get("comment") ?? "").trim();
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return { error: "Pick a rating from 1 to 5 stars." };
  if (comment.length > 2000) return { error: "Keep it under 2000 characters." };

  const { error } = await supabase
    .from("reviews")
    .upsert({ place_id: placeId, user_id: user.id, rating, comment }, { onConflict: "place_id,user_id" });
  if (error) return { error: error.message };
  revalidatePath(`/places/${placeId}`);
  return { saved: true };
}

export async function deleteReview(placeId: string, reviewId: string) {
  const { supabase, user } = await getSession();
  if (!user) return;
  await supabase.from("reviews").delete().eq("id", reviewId);
  revalidatePath(`/places/${placeId}`);
}

export async function toggleFavorite(placeId: string, save: boolean) {
  const { supabase, user } = await getSession();
  if (!user) throw new Error("Please sign in to save places.");
  if (save) await supabase.from("favorites").insert({ place_id: placeId, user_id: user.id });
  else await supabase.from("favorites").delete().eq("place_id", placeId).eq("user_id", user.id);
  revalidatePath(`/places/${placeId}`);
  revalidatePath("/favorites");
}
