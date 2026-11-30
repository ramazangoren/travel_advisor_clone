"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

export type PlaceFormState = { error?: string; saved?: boolean };

const TYPES = ["restaurants", "hotels", "attractions"];
const PRICES = ["", "$", "$$", "$$$", "$$$$"];
const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

function optionalUrl(v: string, label: string) {
  if (!v) return null;
  try {
    const u = new URL(v);
    if (u.protocol !== "https:" && u.protocol !== "http:") throw new Error();
    return u.toString();
  } catch {
    throw new Error(`${label} must be a full URL starting with https://`);
  }
}

export async function savePlace(_prev: PlaceFormState, fd: FormData): Promise<PlaceFormState> {
  let created: string | null = null;
  try {
    const { supabase, isAdmin } = await getSession();
    if (!isAdmin) return { error: "Only admins can edit places." };

    const id = str(fd, "id") || null;
    const type = str(fd, "type");
    const name = str(fd, "name");
    const latitude = Number(str(fd, "latitude"));
    const longitude = Number(str(fd, "longitude"));
    const price = str(fd, "price_level");

    if (!TYPES.includes(type)) return { error: "Choose a type." };
    if (!name) return { error: "Name is required." };
    if (!Number.isFinite(latitude) || Math.abs(latitude) > 90 || !Number.isFinite(longitude) || Math.abs(longitude) > 180) {
      return { error: "Click the map to set the location." };
    }
    if (!PRICES.includes(price)) return { error: "Invalid price level." };

    // Only the columns admins are allowed to edit (rating & review count are calculated).
    const row = {
      type,
      name,
      description: str(fd, "description"),
      latitude,
      longitude,
      address: str(fd, "address") || null,
      phone: str(fd, "phone") || null,
      website: optionalUrl(str(fd, "website"), "Website"),
      photo_url: optionalUrl(str(fd, "photo_url"), "Photo URL"),
      price_level: price || null,
      cuisine: str(fd, "cuisine").split(",").map((c) => c.trim()).filter(Boolean),
    };

    if (id) {
      const { error } = await supabase.from("places").update(row).eq("id", id);
      if (error) return { error: error.message };
    } else {
      const { data, error } = await supabase.from("places").insert(row).select("id").single();
      if (error) return { error: error.message };
      created = data.id as string;
    }
    revalidatePath("/admin");
    if (id) revalidatePath(`/places/${id}`);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Something went wrong." };
  }
  if (created) redirect(`/places/${created}`);
  return { saved: true };
}

export async function deletePlace(id: string) {
  const { supabase, isAdmin } = await getSession();
  if (!isAdmin) throw new Error("Only admins can delete places.");
  const { error } = await supabase.from("places").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin");
}
