"use client";

import { useTransition } from "react";
import { deletePlace } from "@/app/admin/actions";

export function DeletePlaceButton({ id, name }: { id: string; name: string }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => confirm(`Delete "${name}"? Its reviews will be deleted too.`) && start(() => deletePlace(id))}
      className="text-sm text-muted hover:text-red-600"
    >
      {pending ? "Deleting…" : "Delete"}
    </button>
  );
}
