import Link from "next/link";

/** The JobTrail mark: a dotted trail ending at a marker. Same drawing as app/icon.svg. */
export default function Brand({ href = "/" }: { href?: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2.5 font-display text-xl font-bold tracking-tight text-white"
    >
      <svg viewBox="0 0 32 32" className="h-9 w-9" aria-hidden="true">
        <rect width="32" height="32" rx="8" className="fill-pine-800" />
        <path
          d="M8 25c9 0 14-2 14-6s-12-3-12-7c0-3 4-4 11-4"
          fill="none"
          stroke="#fff"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeDasharray="3.2 4.2"
        />
        <circle cx="23" cy="8" r="4" className="fill-blaze" />
      </svg>
      JobTrail
    </Link>
  );
}
