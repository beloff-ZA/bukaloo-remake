export function BukaLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 240"
      className={className}
      role="img"
      aria-label="Bu-ka"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <radialGradient id="buka-purple" cx="50%" cy="45%" r="65%">
          <stop offset="0%" stopColor="oklch(0.34 0.1 310)" />
          <stop offset="100%" stopColor="oklch(0.22 0.08 310)" />
        </radialGradient>
        <linearGradient id="buka-gold" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="oklch(0.88 0.13 88)" />
          <stop offset="50%" stopColor="oklch(0.78 0.14 85)" />
          <stop offset="100%" stopColor="oklch(0.65 0.12 78)" />
        </linearGradient>
      </defs>
      <ellipse
        cx="200"
        cy="120"
        rx="195"
        ry="110"
        fill="url(#buka-purple)"
        stroke="url(#buka-gold)"
        strokeWidth="6"
      />
      <ellipse
        cx="200"
        cy="120"
        rx="186"
        ry="101"
        fill="none"
        stroke="url(#buka-gold)"
        strokeWidth="2"
        opacity="0.85"
      />
      <ellipse
        cx="200"
        cy="120"
        rx="176"
        ry="92"
        fill="none"
        stroke="url(#buka-gold)"
        strokeWidth="1"
        opacity="0.45"
      />
      <text
        x="200"
        y="120"
        textAnchor="middle"
        dominantBaseline="central"
        fontFamily='"Playfair Display", Georgia, serif'
        fontStyle="italic"
        fontWeight={700}
        fontSize="92"
        letterSpacing="-2"
        fill="url(#buka-gold)"
      >
        Bu-ka
      </text>
    </svg>
  );
}