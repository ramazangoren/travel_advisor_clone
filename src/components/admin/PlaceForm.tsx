"use client";

import dynamic from "next/dynamic";
import { useActionState, useState } from "react";
import { savePlace, type PlaceFormState } from "@/app/admin/actions";
import { DEFAULT_CENTER, TYPES, type Place } from "@/lib/types";

const Picker = dynamic(() => import("./LocationPickerInner"), { ssr: false, loading: () => <div className="h-full animate-pulse bg-gray-200" /> });

function Field({ label, hint, children, wide }: { label: string; hint?: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <label className={`block space-y-1.5 ${wide ? "sm:col-span-2" : ""}`}>
      <span className="text-sm font-medium">{label}</span>
      {children}
      {hint && <span className="block text-xs text-muted">{hint}</span>}
    </label>
  );
}

export function PlaceForm({ place }: { place?: Place }) {
  const [state, action, pending] = useActionState<PlaceFormState, FormData>(savePlace, {});
  const [lat, setLat] = useState<number | null>(place?.latitude ?? null);
  const [lng, setLng] = useState<number | null>(place?.longitude ?? null);

  return (
    <form action={action} className="grid gap-8 lg:grid-cols-[1fr_380px]">
      {place && <input type="hidden" name="id" value={place.id} />}
      <input type="hidden" name="latitude" value={lat ?? ""} />
      <input type="hidden" name="longitude" value={lng ?? ""} />

      <div className="card grid gap-5 p-6 sm:grid-cols-2">
        <Field label="Name" wide>
          <input name="name" required maxLength={120} defaultValue={place?.name} className="field" />
        </Field>
        <Field label="Type">
          <select name="type" defaultValue={place?.type ?? "restaurants"} className="field">
            {TYPES.map((t) => <option key={t.value} value={t.value}>{t.singular}</option>)}
          </select>
        </Field>
        <Field label="Price level">
          <select name="price_level" defaultValue={place?.price_level ?? ""} className="field">
            <option value="">—</option>
            {["$", "$$", "$$$", "$$$$"].map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </Field>
        <Field label="Description" wide>
          <textarea name="description" rows={3} defaultValue={place?.description} className="field" />
        </Field>
        <Field label="Cuisine / tags" hint="Comma separated, e.g. Italian, Pizza" wide>
          <input name="cuisine" defaultValue={place?.cuisine.join(", ")} className="field" />
        </Field>
        <Field label="Address" wide>
          <input name="address" defaultValue={place?.address ?? ""} className="field" />
        </Field>
        <Field label="Phone">
          <input name="phone" type="tel" defaultValue={place?.phone ?? ""} className="field" />
        </Field>
        <Field label="Website">
          <input name="website" type="url" placeholder="https://" defaultValue={place?.website ?? ""} className="field" />
        </Field>
        <Field label="Photo URL" hint="Link to an image (https://…). Leave empty for an icon." wide>
          <input name="photo_url" type="url" placeholder="https://" defaultValue={place?.photo_url ?? ""} className="field" />
        </Field>
      </div>

      <div className="space-y-3">
        <p className="text-sm font-medium">Location</p>
        <div className="h-80 overflow-hidden rounded-2xl border border-line">
          <Picker lat={lat} lng={lng} center={DEFAULT_CENTER} onPick={(a, b) => { setLat(a); setLng(b); }} />
        </div>
        <p className="text-xs text-muted">
          {lat !== null && lng !== null ? `Pinned at ${lat.toFixed(5)}, ${lng.toFixed(5)} — click or drag the pin to move it.` : "Click the map to place the pin."}
        </p>
        <button disabled={pending} className="btn btn-primary w-full py-3">{pending ? "Saving…" : place ? "Save changes" : "Add place"}</button>
        {state.error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{state.error}</p>}
        {state.saved && !pending && <p className="text-sm text-brand">Saved.</p>}
      </div>
    </form>
  );
}
