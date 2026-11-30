import Link from "next/link";
import { PlaceForm } from "@/components/admin/PlaceForm";

export default function NewPlacePage() {
  return (
    <>
      <Link href="/admin" className="text-sm text-muted hover:text-ink">← Places</Link>
      <h1 className="mt-3 mb-6 text-2xl font-semibold tracking-tight">Add a place</h1>
      <PlaceForm />
    </>
  );
}
