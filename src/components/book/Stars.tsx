export function Stars({ rating, className = "" }: { rating: number; className?: string }) {
  const rounded = Math.round(rating * 2) / 2;
  return (
    <span className={`inline-flex text-gold-500 ${className}`} aria-label={`${rating.toFixed(1)} / 5`} dir="ltr">
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} viewBox="0 0 20 20" className="h-4 w-4" aria-hidden>
          <defs>
            <linearGradient id={`half-${i}`}>
              <stop offset="50%" stopColor="currentColor" />
              <stop offset="50%" stopColor="#e5dccb" />
            </linearGradient>
          </defs>
          <path
            fill={rounded >= i ? "currentColor" : rounded >= i - 0.5 ? `url(#half-${i})` : "#e5dccb"}
            d="M10 1.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L10 14.8l-5.2 2.8 1-5.8L1.5 7.7l5.9-.8z"
          />
        </svg>
      ))}
    </span>
  );
}
