export function LotusEmblem({ className = 'h-7 w-7' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M32 8c6.2 10.5 9.3 18.8 9.3 25.4a9.3 9.3 0 0 1-18.6 0C22.7 26.8 25.8 18.5 32 8Z"
        fill="#f2b632"
      />
      <path
        d="M27.4 39.2C18.7 36.8 12.1 30.8 9 22.3c8.6.2 15.6 4.4 20.1 11.4"
        fill="#e8578b"
      />
      <path
        d="M36.6 39.2c8.7-2.4 15.3-8.4 18.4-16.9-8.6.2-15.6 4.4-20.1 11.4"
        fill="#e8578b"
      />
      <path
        d="M32 41c-9.8 0-18.3-3.9-23-10.3 4.8 9.5 13 15.1 23 15.1s18.2-5.6 23-15.1C50.3 37.1 41.8 41 32 41Z"
        fill="#f497b8"
        opacity="0.9"
      />
      <path d="M18 48h28l-3.6 5.5H21.6L18 48Z" fill="#f2b632" opacity="0.92" />
    </svg>
  )
}

export function KbachDivider({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`mx-auto flex max-w-xs items-center justify-center gap-3 ${className}`}
    >
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-gold/60 to-gold/90" />
      <svg viewBox="0 0 64 20" fill="none" className="h-5 w-16 shrink-0">
        <path
          d="M2 10h12M50 10h12"
          stroke="#f2b632"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M32 2l6 8-6 8-6-8 6-8Z"
          fill="#e8578b"
          stroke="#f2b632"
          strokeWidth="1.5"
        />
        <path d="M19 10l4-4 4 4-4 4-4-4Z" fill="#f2b632" />
        <path d="M37 10l4-4 4 4-4 4-4-4Z" fill="#f2b632" />
        <circle cx="32" cy="10" r="2.2" fill="#fff8ea" />
      </svg>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-gold/60 to-gold/90" />
    </div>
  )
}
