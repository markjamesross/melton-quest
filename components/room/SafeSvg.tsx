export default function SafeSvg({
  digits,
  open = false,
  className = "",
}: {
  /** Four entries; null shows a dash. */
  digits: (string | null)[];
  open?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 240 200"
      role="img"
      aria-label={
        open
          ? "An open safe with the recipe book inside"
          : `A safe with four dials showing ${digits.map((d) => d ?? "blank").join(", ")}`
      }
      className={className}
    >
      <rect x="10" y="10" width="220" height="180" rx="14" fill="#5a4234" />
      <rect x="22" y="22" width="196" height="156" rx="8" fill="#2b1a10" />
      {open ? (
        <g>
          <rect x="60" y="70" width="110" height="70" rx="4" fill="#8a2f12" />
          <rect x="68" y="78" width="94" height="54" rx="2" fill="#fff8ec" />
          <text x="115" y="110" textAnchor="middle" fontSize="14" fill="#2b1a10">
            Recipes
          </text>
        </g>
      ) : null}
      <g
        style={{
          transformOrigin: "22px 100px",
          transform: open ? "perspective(400px) rotateY(-70deg)" : "none",
          transition: "transform 1.2s ease",
        }}
      >
        <rect x="22" y="22" width="196" height="156" rx="8" fill="#a07a50" stroke="#2b1a10" strokeWidth="3" />
        {digits.map((d, i) => (
          <g key={i}>
            <rect x={36 + i * 44} y="60" width="36" height="52" rx="6" fill="#fff8ec" stroke="#2b1a10" strokeWidth="2" />
            <text x={54 + i * 44} y="96" textAnchor="middle" fontSize="30" fontWeight="bold" fill="#2b1a10">
              {d ?? "-"}
            </text>
          </g>
        ))}
        <circle cx="190" cy="140" r="12" fill="#c9a77c" stroke="#2b1a10" strokeWidth="2" />
        <rect x="64" y="130" width="70" height="8" rx="4" fill="#5a4234" />
      </g>
    </svg>
  );
}
