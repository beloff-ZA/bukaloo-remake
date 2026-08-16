export type Phase = "pre" | "during" | "post";

export interface DayMessage {
  day: number;
  title: string;
  message: string;
  quranMessage: string;
  hasVoiceClip: boolean;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: string;
  tag?: string;
}

export interface RetailerOffer {
  id: string;
  retailer: string;
  offer: string;
  description: string;
}

export const PHASE_LABELS: Record<Phase, string> = {
  pre: "Pre-Ramadan",
  during: "During Ramadan",
  post: "Post-Ramadan",
};

export const PHASE_DESCRIPTIONS: Record<Phase, string> = {
  pre: "Information, videos, and early offers before Ramadan begins.",
  during: "Daily extended messages and the Ramadan journey map.",
  post: "Return to the Bu-ka homepage, products, and follow-up offers.",
};

export const DEFAULT_PHASE: Phase = "during";

export function isValidPhase(value: string): value is Phase {
  return value === "pre" || value === "during" || value === "post";
}

export function getCurrentPhase(): Phase {
  const now = new Date();
  // Ramadan 2027 is estimated ~10 Feb to 11 Mar 2027. These are placeholder demo dates.
  const ramadanStart = new Date("2027-02-10");
  const ramadanEnd = new Date("2027-03-11");

  if (now < ramadanStart) return "pre";
  if (now > ramadanEnd) return "post";
  return "during";
}

export const dayMessages: DayMessage[] = Array.from({ length: 30 }, (_, i) => {
  const day = i + 1;
  const themes = [
    "Intention",
    "Gratitude",
    "The Star of Intention",
    "Patience",
    "Generosity",
    "Reflection",
    "Community",
    "Mindfulness",
    "Kindness",
    "Faith",
    "Family",
    "Sharing",
    "Hope",
    "Wisdom",
    "Mercy",
    "Peace",
    "Humility",
    "Forgiveness",
    "Strength",
    "Trust",
    "Joy",
    "Compassion",
    "Perseverance",
    "Unity",
    "Love",
    "Discipline",
    "Prayer",
    "Charity",
    "Eve of Eid",
    "Celebration",
  ];
  return {
    day,
    title: themes[i] ?? `Day ${day}`,
    message: `Welcome to Day ${day} of your Ramadan journey with Bu-ka. Today's theme is "${themes[i] ?? `Day ${day}`}". Take a moment to reflect, share a treat with someone dear, and carry the spirit of the season into everything you do.`,
    hasVoiceClip: day === 3,
  };
});

export const products: Product[] = [
  {
    id: "ramadan-calendar",
    name: "Bu-ka Ramadan Calendar",
    description: "A beautifully crafted 30-day calendar filled with premium South African confectionery.",
    price: "R 249.00",
    tag: "Best seller",
  },
  {
    id: "eid-gift-box",
    name: "Eid Gift Box",
    description: "A curated selection of treats perfect for sharing at Eid gatherings.",
    price: "R 189.00",
    tag: "Gift ready",
  },
  {
    id: "family-share-tin",
    name: "Family Share Tin",
    description: "A generous tin of assorted sweets for the whole family to enjoy.",
    price: "R 329.00",
    tag: "Bulk value",
  },
  {
    id: "chocolate-dates",
    name: "Chocolate Dates",
    description: "Plump dates coated in smooth, locally made chocolate.",
    price: "R 99.00",
  },
];

export const retailerOffers: RetailerOffer[] = [
  {
    id: "checkers",
    retailer: "Checkers",
    offer: "Early-bird Ramadan bundle",
    description: "Pre-order the Bu-ka Ramadan Calendar and save 15% before stocks arrive in-store.",
  },
  {
    id: "pnp",
    retailer: "Pick n Pay",
    offer: "Family Share Tin special",
    description: "Buy two Family Share Tins and receive a complimentary Eid Gift Box while stocks last.",
  },
  {
    id: "spar",
    retailer: "SPAR",
    offer: "In-store tasting event",
    description: "Visit participating SPAR stores on select weekends for free samples and exclusive vouchers.",
  },
];
