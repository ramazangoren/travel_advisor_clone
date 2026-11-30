import Link from "next/link";
import { displayName, getSession } from "@/lib/auth";
import { signOut } from "@/app/actions";

export async function Header() {
  const { user, isAdmin } = await getSession();
  return (
    <header className="sticky top-0 z-[1000] border-b border-line bg-white/90 backdrop-blur">
      <div className="flex h-14 items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="flex size-7 items-center justify-center rounded-lg bg-brand text-white">
            <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
              <path d="M12 2C7.6 2 4 5.4 4 9.7 4 15.6 12 22 12 22s8-6.4 8-12.3C20 5.4 16.4 2 12 2zm0 10.5a3 3 0 1 1 0-6 3 3 0 0 1 0 6z" />
            </svg>
          </span>
          Travel Advisor
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          <Link href="/" className="rounded-full px-3 py-2 text-muted hover:bg-gray-100 hover:text-ink">Explore</Link>
          {user && <Link href="/favorites" className="rounded-full px-3 py-2 text-muted hover:bg-gray-100 hover:text-ink">Saved</Link>}
          {isAdmin && <Link href="/admin" className="rounded-full px-3 py-2 text-muted hover:bg-gray-100 hover:text-ink">Admin</Link>}
          {user ? (
            <form action={signOut} className="ml-1 flex items-center gap-2">
              <span className="hidden text-muted md:inline">{displayName(user)}</span>
              <button className="btn px-3 py-1.5">Sign out</button>
            </form>
          ) : (
            <Link href="/login" className="btn btn-primary ml-1 px-3.5 py-1.5">Sign in</Link>
          )}
        </nav>
      </div>
    </header>
  );
}
