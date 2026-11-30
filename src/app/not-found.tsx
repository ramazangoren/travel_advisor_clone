import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-md px-4 pt-28 text-center">
      <p className="text-6xl font-semibold text-brand">404</p>
      <h1 className="mt-4 text-xl font-semibold">We couldn&apos;t find that place.</h1>
      <Link href="/" className="btn btn-primary mt-8">Back to the map</Link>
    </main>
  );
}
