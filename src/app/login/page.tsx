import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession, safeNext } from "@/lib/auth";
import { AuthForm } from "@/components/AuthForm";

export const metadata: Metadata = { title: "Sign in" };

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = safeNext((await searchParams).next);
  if ((await getSession()).user) redirect(next);
  return (
    <main className="mx-auto max-w-sm px-4 pt-16 pb-24">
      <h1 className="text-3xl font-semibold tracking-tight">Welcome back</h1>
      <p className="mt-2 mb-8 text-muted">Sign in to write reviews and save places.</p>
      <AuthForm mode="login" next={next} />
    </main>
  );
}
