/** Simple drawings of the objects in the room, one per puzzle id. */
const stroke = "#2b1a10";

export function RoomIcon({ id, className = "h-16 w-16" }: { id: string; className?: string }) {
  const common = { viewBox: "0 0 64 64", className, "aria-hidden": true as const, focusable: false as const };
  switch (id) {
    case "fake-sender":
      return (
        <svg {...common}>
          <rect x="8" y="8" width="48" height="32" rx="3" fill="#dbeafe" stroke={stroke} strokeWidth="3" />
          <path d="M14 16l18 12 18-12" fill="none" stroke={stroke} strokeWidth="3" />
          <rect x="26" y="40" width="12" height="8" fill="#c9a77c" stroke={stroke} strokeWidth="2" />
          <rect x="16" y="48" width="32" height="6" rx="2" fill="#c9a77c" stroke={stroke} strokeWidth="2" />
        </svg>
      );
    case "red-flags-letter":
      return (
        <svg {...common}>
          <rect x="12" y="8" width="40" height="48" rx="2" fill="#fff" stroke={stroke} strokeWidth="3" />
          <path d="M20 20h24M20 28h24M20 36h24M20 44h14" stroke={stroke} strokeWidth="3" />
        </svg>
      );
    case "melton-timeline":
      return (
        <svg {...common}>
          <rect x="6" y="10" width="22" height="20" fill="#fff" stroke={stroke} strokeWidth="3" />
          <rect x="36" y="10" width="22" height="20" fill="#fff" stroke={stroke} strokeWidth="3" />
          <rect x="6" y="36" width="22" height="20" fill="#fff" stroke={stroke} strokeWidth="3" />
          <rect x="36" y="36" width="22" height="20" fill="#fff" stroke={stroke} strokeWidth="3" />
        </svg>
      );
    case "ring-back":
      return (
        <svg {...common}>
          <path d="M10 22c0-8 44-8 44 0v6h-12v-4h-20v4h-12z" fill="#8a2f12" stroke={stroke} strokeWidth="3" />
          <rect x="22" y="30" width="20" height="26" rx="4" fill="#c9a77c" stroke={stroke} strokeWidth="3" />
        </svg>
      );
    case "cattle-market-guess":
      return (
        <svg {...common}>
          <rect x="8" y="8" width="48" height="40" fill="#fde68a" stroke={stroke} strokeWidth="3" />
          <path d="M16 20h32M16 30h32M16 40h18" stroke={stroke} strokeWidth="3" />
          <path d="M20 48v10M44 48v10" stroke={stroke} strokeWidth="3" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <rect x="8" y="8" width="48" height="48" rx="6" fill="#a07a50" stroke={stroke} strokeWidth="3" />
          <circle cx="32" cy="32" r="12" fill="#fff8ec" stroke={stroke} strokeWidth="3" />
        </svg>
      );
  }
}
