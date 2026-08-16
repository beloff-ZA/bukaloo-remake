import { getMoonPhase } from "@/lib/ramadan-calendar";

interface MoonPhaseProps {
  day: number;
  size?: number;
  className?: string;
  dim?: boolean;
}

export function MoonPhase({ day, size = 40, className = "", dim = false }: MoonPhaseProps) {
  const { illumination, waxing, name } = getMoonPhase(day);
  const r = 46;
  const rx = r * Math.abs(1 - 2 * illumination);
  const sweep = illumination < 0.5 ? 0 : 1;
  const litPath = `M 0 ${-r} A ${r} ${r} 0 1 1 0 ${r} A ${rx} ${r} 0 1 ${sweep} 0 ${-r} Z`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="-50 -50 100 100"
      role="img"
      aria-label={`${name}, day ${day}`}
      className={className}
    >
      <circle
        cx="0"
        cy="0"
        r={r}
        fill="currentColor"
        opacity={dim ? 0.12 : 0.18}
      />
      <g transform={waxing ? undefined : "scale(-1,1)"}>
        <path d={litPath} fill="currentColor" opacity={dim ? 0.35 : 1} />
      </g>
      <circle cx="0" cy="0" r={r} fill="none" stroke="currentColor" strokeOpacity={0.35} strokeWidth="2" />
    </svg>
  );
}
