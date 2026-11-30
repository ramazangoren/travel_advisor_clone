import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isAdmin } = await getSession();
  if (!user) redirect("/login?next=/admin");
  if (!isAdmin) {
    return (
      <main className="mx-auto max-w-md px-4 pt-20 text-center">
        <h1 className="text-2xl font-semibold">Admins only</h1>
        <p className="mt-2 text-sm text-muted">
          {user.email} isn&apos;t an admin of this app. Add it to <code>travel_advisor_clone.admins</code> in Supabase (see README).
        </p>
      </main>
    );
  }
  return <main className="mx-auto max-w-6xl px-4 pt-8 pb-24 sm:px-6">{children}</main>;
}
