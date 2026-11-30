import Link from "next/link";
import { getSession } from "@/lib/auth";
import { TYPES, type Place } from "@/lib/types";
import { DeletePlaceButton } from "@/components/admin/DeletePlaceButton";
import { RatingLine } from "@/components/Stars";

export default async function AdminPage() {
  const { supabase } = await getSession();
  const { data, error } = await supabase.from("places").select("*").order("created_at", { ascending: false });
  const places = (data ?? []) as Place[];

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Places</h1>
          <p className="mt-1 text-sm text-muted">
            {TYPES.map((t) => `${places.filter((p) => p.type === t.value).length} ${t.label.toLowerCase()}`).join(" · ")}
          </p>
        </div>
        <Link href="/admin/new" className="btn btn-primary">+ Add place</Link>
      </div>
      {error && <p className="mt-4 text-sm text-red-600">{error.message}</p>}
      <ul className="card mt-6 divide-y divide-line">
        {places.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center gap-x-6 gap-y-1 px-5 py-4">
            <div className="min-w-0 flex-1">
              <Link href={`/places/${p.id}`} className="font-medium hover:underline">{p.name}</Link>
              <p className="text-sm text-muted">{TYPES.find((t) => t.value === p.type)?.singular}{p.address ? ` · ${p.address}` : ""}</p>
            </div>
            <RatingLine rating={Number(p.rating)} count={p.num_reviews} />
            <Link href={`/admin/${p.id}`} className="text-sm text-muted hover:text-ink">Edit</Link>
            <DeletePlaceButton id={p.id} name={p.name} />
          </li>
        ))}
        {places.length === 0 && <li className="p-8 text-center text-sm text-muted">No places yet.</li>}
      </ul>
    </>
  );
}
