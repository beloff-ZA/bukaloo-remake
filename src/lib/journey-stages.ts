/**
 * The 30 named stages of the Bu-Ka Ramadan Journey, matching the client's
 * approved journey artwork. Each numbered day carries its own symbol and
 * title instead of a generic moon phase.
 */
export interface JourneyStage {
  day: number;
  title: string;
  icon: string;
  chapter: string;
}

export const journeyStages: JourneyStage[] = [
  { day: 1, title: "Iftar", icon: "🍽️", chapter: "The Beginning" },
  { day: 2, title: "The Book of Light", icon: "📖", chapter: "The Beginning" },
  { day: 3, title: "The Star of Intention", icon: "🌟", chapter: "The Beginning" },
  { day: 4, title: "The Lantern Path", icon: "🏮", chapter: "The Beginning" },
  { day: 5, title: "The Golden Desert", icon: "🏜️", chapter: "The Desert — Patience" },
  { day: 6, title: "Dawn over the Dunes", icon: "🌅", chapter: "The Desert — Patience" },
  { day: 7, title: "The Caravan", icon: "🐪", chapter: "The Desert — Patience" },
  { day: 8, title: "The Desert Spring", icon: "💧", chapter: "The Desert — Patience" },
  { day: 9, title: "The Crescent Dune", icon: "🌙", chapter: "The Desert — Patience" },
  { day: 10, title: "The City of Scholars", icon: "🏛️", chapter: "The Ancient City" },
  { day: 11, title: "The Minaret at Dusk", icon: "🕌", chapter: "The Ancient City" },
  { day: 12, title: "The Scholar's Scroll", icon: "📜", chapter: "The Ancient City" },
  { day: 13, title: "The Lantern Souq", icon: "🕯️", chapter: "The Ancient City" },
  { day: 14, title: "The Garden of Stories", icon: "🌿", chapter: "The Ancient City" },
  { day: 15, title: "The Edge of the Sea", icon: "🌊", chapter: "The Wide Sea" },
  { day: 16, title: "The Harbour of Dua", icon: "⚓", chapter: "The Wide Sea" },
  { day: 17, title: "The Deep Wonder", icon: "🐚", chapter: "The Wide Sea" },
  { day: 18, title: "The Horizon", icon: "🌇", chapter: "The Wide Sea" },
  { day: 19, title: "The Moon on Water", icon: "🌙", chapter: "The Wide Sea" },
  { day: 20, title: "The Mountains of Makkah", icon: "⛰️", chapter: "The Sacred Valley" },
  { day: 21, title: "The Masjid al-Haram", icon: "🕌", chapter: "The Sacred Valley" },
  { day: 22, title: "The Rose Gardens", icon: "🌹", chapter: "The Sacred Valley" },
  { day: 23, title: "The Gates of the Haram", icon: "✨", chapter: "The Sacred Valley" },
  { day: 24, title: "The Last Ten Begin", icon: "🌙", chapter: "The Sacred Valley" },
  { day: 25, title: "The Night of Seeking", icon: "⭐", chapter: "The Kaaba & Beyond" },
  { day: 26, title: "The Stars of 99 Names", icon: "🌠", chapter: "The Kaaba & Beyond" },
  { day: 27, title: "The Night of Power", icon: "🤲", chapter: "The Kaaba & Beyond" },
  { day: 28, title: "The Kaaba", icon: "🕋", chapter: "The Kaaba & Beyond" },
  { day: 29, title: "Eid Morning", icon: "🎉", chapter: "The Kaaba & Beyond" },
  { day: 30, title: "Until Next Ramadan", icon: "🌘", chapter: "The Kaaba & Beyond" },
];

export function getJourneyStage(day: number): JourneyStage | undefined {
  return journeyStages.find((s) => s.day === day);
}
