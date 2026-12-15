/** A friendly old-fashioned telephone handset, drawn in the site colours. Decoration only. */
export default function Handset({ className = "h-20 w-20", ringing = false }: { className?: string; ringing?: boolean }) {
  return (
    <svg viewBox="0 0 96 96" className={className} aria-hidden="true">
      <circle cx="48" cy="48" r="46" fill="#fbe3b8" stroke="#c9a77c" strokeWidth="3" />
      {ringing && (
        <g stroke="#8a2f12" strokeWidth="4" strokeLinecap="round" fill="none">
          <path d="M66 20q10 6 12 18" />
          <path d="M60 12q18 8 22 28" />
        </g>
      )}
      <path
        d="M22 60c-6-10-4-24 4-32 3-3 7-2 9 1l4 7c1 3 0 6-2 8l-3 2c1 5 5 10 10 13l3-3c2-2 5-3 8-2l7 4c3 2 4 6 1 9-8 8-22 8-32 0-3-2-7-4-9-7z"
        fill="#8a2f12"
        transform="translate(4 4) rotate(-8 48 48)"
      />
      <ellipse cx="34" cy="38" rx="6" ry="4" fill="#b8532f" transform="rotate(-40 34 38)" />
    </svg>
  );
}
