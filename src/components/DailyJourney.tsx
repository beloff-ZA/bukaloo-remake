import { Lock } from "lucide-react";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

interface DailyJourneyProps {
  todayKey: string;
  selectedKey: string;
  approvedKeys: string[];
  onSelect: (key: string) => void;
}

export function DailyJourney({ todayKey, selectedKey, approvedKeys, onSelect }: DailyJourneyProps) {
  const approved = new Set(approvedKeys);

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {MONTHS.map((month, mi) => (
        <div key={month} className="rounded-2xl border border-night-border bg-white/[0.03] p-3">
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-etched">
            {month}
          </p>
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: MONTH_DAYS[mi]! }, (_, di) => {
              const key = `${String(mi + 1).padStart(2, "0")}-${String(di + 1).padStart(2, "0")}`;
              const isToday = key === todayKey;
              const isSelected = key === selectedKey;
              const isFuture = key > todayKey;
              const unlocked = !isFuture && approved.has(key);

              return (
                <button
                  key={key}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => unlocked && onSelect(key)}
                  aria-current={isSelected ? "date" : undefined}
                  title={
                    isFuture
                      ? `${month} ${di + 1} — locked`
                      : unlocked
                        ? `${month} ${di + 1}`
                        : `${month} ${di + 1} — no reading yet`
                  }
                  aria-label={
                    isFuture || !unlocked
                      ? `${month} ${di + 1}, locked`
                      : `Open the reading for ${month} ${di + 1}`
                  }
                  className={`relative grid h-7 place-items-center rounded-md text-[10px] tabular-nums transition ${
                    isSelected
                      ? "bg-accent text-accent-foreground"
                      : isToday
                        ? "border border-accent/70 text-accent"
                        : unlocked
                          ? "bg-white/[0.06] text-night-fg hover:bg-accent/20"
                          : "text-night-muted/50"
                  }`}
                >
                  {di + 1}
                  {!unlocked && !isSelected && (
                    <Lock className="absolute -right-0.5 -top-0.5 h-2 w-2 opacity-50" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
