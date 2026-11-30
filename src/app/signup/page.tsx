import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession, safeNext } from "@/lib/auth";
import { AuthForm } from "@/components/AuthForm";

export const metadata: Metadata = { title: "Create account" };

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = safeNext((await searchParams).next);
  if ((await getSession()).user) redirect(next);
  return (
    <main className="mx-auto max-w-sm px-4 pt-16 pb-24">
      <h1 className="text-3xl font-semibold tracking-tight">Create your account</h1>
      <p className="mt-2 mb-8 text-muted">Review places and keep a list of favourites.</p>
      <AuthForm mode="signup" next={next} />
    </main>
  );
}
