export function Stars({ value, size = "sm" }: { value: number; size?: "sm" | "md" }) {
  const cls = size === "md" ? "size-5" : "size-3.5";
  return (
    <span className="inline-flex" aria-label={`${value.toFixed(1)} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => {
        const fill = Math.max(0, Math.min(1, value - (i - 1)));
        return (
          <svg key={i} viewBox="0 0 20 20" className={cls} aria-hidden>
            <defs>
              <linearGradient id={`s${i}-${Math.round(fill * 10)}`}>
                <stop offset={`${fill * 100}%`} stopColor="var(--color-star)" />
                <stop offset={`${fill * 100}%`} stopColor="#e5e7eb" />
              </linearGradient>
            </defs>
            <path fill={`url(#s${i}-${Math.round(fill * 10)})`} d="M10 1.5l2.6 5.3 5.9.9-4.2 4.1 1 5.8L10 14.9l-5.3 2.7 1-5.8L1.5 7.7l5.9-.9L10 1.5z" />
          </svg>
        );
      })}
    </span>
  );
}

export function RatingLine({ rating, count }: { rating: number; count: number }) {
  if (!count) return <span className="text-sm text-muted">No reviews yet</span>;
  return (
    <span className="inline-flex items-center gap-1.5 text-sm">
      <span className="font-semibold">{Number(rating).toFixed(1)}</span>
      <Stars value={Number(rating)} />
      <span className="text-muted">({count})</span>
    </span>
  );
}
