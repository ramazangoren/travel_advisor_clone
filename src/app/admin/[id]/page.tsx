import Link from "next/link";
import { notFound } from "next/navigation";
import { getSession } from "@/lib/auth";
import type { Place } from "@/lib/types";
import { PlaceForm } from "@/components/admin/PlaceForm";

export default async function EditPlacePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { supabase } = await getSession();
  const { data } = await supabase.from("places").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const place = { ...(data as Place), rating: Number(data.rating) };

  return (
    <>
      <Link href="/admin" className="text-sm text-muted hover:text-ink">← Places</Link>
      <h1 className="mt-3 mb-6 text-2xl font-semibold tracking-tight">{place.name}</h1>
      <PlaceForm place={place} />
    </>
  );
}
