/**
 * The 30 named stages of the Bu-Ka Ramadan Journey, matching the client's
 * approved journey artwork. Each numbered day carries its own symbol and
 * title instead of a generic moon phase.
 */
export interface JourneyStage {
  day: number;
  title: string;
  /** Lucide icon name rendered on the day tile. */
  icon: string;
  chapter: string;
}

export const journeyStages: JourneyStage[] = [
  { day: 1, title: "Iftar", icon: "Utensils", chapter: "The Beginning" },
  { day: 2, title: "The Book of Light", icon: "BookOpen", chapter: "The Beginning" },
  { day: 3, title: "The Star of Intention", icon: "Star", chapter: "The Beginning" },
  { day: 4, title: "The Lantern Path", icon: "Flame", chapter: "The Beginning" },
  { day: 5, title: "The Golden Desert", icon: "Sun", chapter: "The Desert — Patience" },
  { day: 6, title: "Dawn over the Dunes", icon: "Sunrise", chapter: "The Desert — Patience" },
  { day: 7, title: "The Caravan", icon: "Tent", chapter: "The Desert — Patience" },
  { day: 8, title: "The Desert Spring", icon: "Droplet", chapter: "The Desert — Patience" },
  { day: 9, title: "The Crescent Dune", icon: "Moon", chapter: "The Desert — Patience" },
  { day: 10, title: "The City of Scholars", icon: "Landmark", chapter: "The Ancient City" },
  { day: 11, title: "The Minaret at Dusk", icon: "Building2", chapter: "The Ancient City" },
  { day: 12, title: "The Scholar's Scroll", icon: "Scroll", chapter: "The Ancient City" },
  { day: 13, title: "The Lantern Souq", icon: "Lamp", chapter: "The Ancient City" },
  { day: 14, title: "The Garden of Stories", icon: "Leaf", chapter: "The Ancient City" },
  { day: 15, title: "The Edge of the Sea", icon: "Waves", chapter: "The Wide Sea" },
  { day: 16, title: "The Harbour of Dua", icon: "Anchor", chapter: "The Wide Sea" },
  { day: 17, title: "The Deep Wonder", icon: "Shell", chapter: "The Wide Sea" },
  { day: 18, title: "The Horizon", icon: "Sunset", chapter: "The Wide Sea" },
  { day: 19, title: "The Moon on Water", icon: "MoonStar", chapter: "The Wide Sea" },
  { day: 20, title: "The Mountains of Makkah", icon: "Mountain", chapter: "The Sacred Valley" },
  { day: 21, title: "The Masjid al-Haram", icon: "Building2", chapter: "The Sacred Valley" },
  { day: 22, title: "The Rose Gardens", icon: "Flower2", chapter: "The Sacred Valley" },
  { day: 23, title: "The Gates of the Haram", icon: "DoorOpen", chapter: "The Sacred Valley" },
  { day: 24, title: "The Last Ten Begin", icon: "Moon", chapter: "The Sacred Valley" },
  { day: 25, title: "The Night of Seeking", icon: "Star", chapter: "The Kaaba & Beyond" },
  { day: 26, title: "The Stars of 99 Names", icon: "Sparkles", chapter: "The Kaaba & Beyond" },
  { day: 27, title: "The Night of Power", icon: "HandHeart", chapter: "The Kaaba & Beyond" },
  { day: 28, title: "The Kaaba", icon: "Box", chapter: "The Kaaba & Beyond" },
  { day: 29, title: "Eid Morning", icon: "PartyPopper", chapter: "The Kaaba & Beyond" },
  { day: 30, title: "Until Next Ramadan", icon: "MoonStar", chapter: "The Kaaba & Beyond" },
];

export function getJourneyStage(day: number): JourneyStage | undefined {
  return journeyStages.find((s) => s.day === day);
}
