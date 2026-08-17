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
  /** Short caption shown under the stage title. */
  subtitle: string;
  /** One or two sentence statement that belongs to this stage. */
  caption: string;
  /** Today's Name of Allah, paired with the stage theme. */
  nameOfAllah: string;
}

export const journeyStages: JourneyStage[] = [
  {
    day: 1,
    title: "Iftar",
    icon: "Utensils",
    chapter: "The Beginning",
    subtitle: "Breaking the Fast",
    caption:
      "The sun dips low, the table is set. One date, a sip of water — and the day's hunger dissolves into gratitude and togetherness.",
    nameOfAllah: "As-Salam — The Source of Peace",
  },
  {
    day: 2,
    title: "The Book of Light",
    icon: "BookOpen",
    chapter: "The Beginning",
    subtitle: "First Quran",
    caption:
      "You open the Quran and the first word meets your eyes: Iqra. Read. Learn. Carry its light everywhere you go.",
    nameOfAllah: "Al-'Alim — The All-Knowing",
  },
  {
    day: 3,
    title: "The Star of Intention",
    icon: "Star",
    chapter: "The Beginning",
    subtitle: "Niyyah",
    caption:
      "Every deed begins with niyyah — intention. What is your heart reaching toward this Ramadan?",
    nameOfAllah: "Al-Basir — The All-Seeing",
  },
  {
    day: 4,
    title: "The Lantern Path",
    icon: "Flame",
    chapter: "The Beginning",
    subtitle: "Into the Journey",
    caption:
      "The path ahead glows with 30 lanterns, one lit for each day. You have taken your first step. The journey has truly begun.",
    nameOfAllah: "Al-Hadi — The Guide",
  },
  {
    day: 5,
    title: "The Golden Desert",
    icon: "Sun",
    chapter: "The Desert — Patience",
    subtitle: "Sands of Patience",
    caption:
      "A long walk under a blazing sun. Patience is a gift you grow inside yourself, grain by grain.",
    nameOfAllah: "As-Sabur — The Patient",
  },
  {
    day: 6,
    title: "Dawn over the Dunes",
    icon: "Sunrise",
    chapter: "The Desert — Patience",
    subtitle: "Suhoor Light",
    caption:
      "Before the world wakes, the sky turns soft gold. Suhoor is a quiet blessing shared in the hush of morning.",
    nameOfAllah: "Ar-Razzaq — The Provider",
  },
  {
    day: 7,
    title: "The Caravan",
    icon: "Tent",
    chapter: "The Desert — Patience",
    subtitle: "Travelling Together",
    caption:
      "No one crosses the desert alone. Family, neighbours and friends move as one caravan through this month.",
    nameOfAllah: "Al-Wali — The Protecting Friend",
  },
  {
    day: 8,
    title: "The Desert Spring",
    icon: "Droplet",
    chapter: "The Desert — Patience",
    subtitle: "Water and Mercy",
    caption:
      "A spring appears where the sand seemed endless. Mercy arrives the same way — quietly, exactly when needed.",
    nameOfAllah: "Ar-Rahim — The Most Merciful",
  },
  {
    day: 9,
    title: "The Crescent Dune",
    icon: "Moon",
    chapter: "The Desert — Patience",
    subtitle: "Shaped by the Wind",
    caption:
      "The dune curves like a crescent, shaped slowly by unseen wind. Good character is shaped the same gentle way.",
    nameOfAllah: "Al-Khaliq — The Creator",
  },
  {
    day: 10,
    title: "The City of Scholars",
    icon: "Landmark",
    chapter: "The Ancient City",
    subtitle: "Seeking Knowledge",
    caption:
      "Beyond the sands rises a city of learning. To seek knowledge is itself an act of worship.",
    nameOfAllah: "Al-Hakim — The All-Wise",
  },
  {
    day: 11,
    title: "The Minaret at Dusk",
    icon: "Building2",
    chapter: "The Ancient City",
    subtitle: "The Call to Prayer",
    caption:
      "As dusk settles, the call rises above the rooftops and everything else can wait a moment.",
    nameOfAllah: "Al-Mujib — The Responder",
  },
  {
    day: 12,
    title: "The Scholar's Scroll",
    icon: "Scroll",
    chapter: "The Ancient City",
    subtitle: "Words Worth Keeping",
    caption:
      "Some words are worth writing down and living by. Keep one lesson from today close to your heart.",
    nameOfAllah: "Al-Haqq — The Truth",
  },
  {
    day: 13,
    title: "The Lantern Souq",
    icon: "Lamp",
    chapter: "The Ancient City",
    subtitle: "Light Shared",
    caption:
      "Lanterns line the evening lanes. A light shared loses nothing, and the whole street becomes brighter.",
    nameOfAllah: "An-Nur — The Light",
  },
  {
    day: 14,
    title: "The Garden of Stories",
    icon: "Leaf",
    chapter: "The Ancient City",
    subtitle: "Kindness Grows",
    caption:
      "In a courtyard garden, elders tell stories to children. Kindness planted today grows for years.",
    nameOfAllah: "Al-Karim — The Most Generous",
  },
  {
    day: 15,
    title: "The Edge of the Sea",
    icon: "Waves",
    chapter: "The Wide Sea",
    subtitle: "Halfway There",
    caption:
      "Halfway through the month, the land opens to the sea. Look back with gratitude and forward with hope.",
    nameOfAllah: "Al-Wasi' — The All-Encompassing",
  },
  {
    day: 16,
    title: "The Harbour of Dua",
    icon: "Anchor",
    chapter: "The Wide Sea",
    subtitle: "Safe Anchorage",
    caption:
      "Every boat needs a harbour. Dua is where the heart drops anchor and rests.",
    nameOfAllah: "As-Sami' — The All-Hearing",
  },
  {
    day: 17,
    title: "The Deep Wonder",
    icon: "Shell",
    chapter: "The Wide Sea",
    subtitle: "Hidden Blessings",
    caption:
      "Beneath the surface lies a world unseen. Many of your blessings are quiet ones you never noticed.",
    nameOfAllah: "Al-Batin — The Hidden",
  },
  {
    day: 18,
    title: "The Horizon",
    icon: "Sunset",
    chapter: "The Wide Sea",
    subtitle: "Hope Ahead",
    caption:
      "The horizon never ends — it invites you onward. Hope is the traveller's compass.",
    nameOfAllah: "Al-Muqtadir — The Powerful",
  },
  {
    day: 19,
    title: "The Moon on Water",
    icon: "MoonStar",
    chapter: "The Wide Sea",
    subtitle: "Stillness at Night",
    caption:
      "The moon lays a silver path across still water. In quiet moments the heart hears itself clearly.",
    nameOfAllah: "Al-Latif — The Subtle One",
  },
  {
    day: 20,
    title: "The Mountains of Makkah",
    icon: "Mountain",
    chapter: "The Sacred Valley",
    subtitle: "Rising Higher",
    caption:
      "The road climbs between ancient hills. Every steady step lifts you closer to what you set out for.",
    nameOfAllah: "Al-'Aliyy — The Most High",
  },
  {
    day: 21,
    title: "The Masjid al-Haram",
    icon: "Building2",
    chapter: "The Sacred Valley",
    subtitle: "A Sacred Welcome",
    caption:
      "Countless hearts from every land gather in one place, turning in the same direction.",
    nameOfAllah: "As-Salam — The Source of Peace",
  },
  {
    day: 22,
    title: "The Rose Gardens",
    icon: "Flower2",
    chapter: "The Sacred Valley",
    subtitle: "Gentle Manners",
    caption:
      "Roses give their scent to everyone who passes. Gentle manners leave the same trace behind you.",
    nameOfAllah: "Al-Halim — The Forbearing",
  },
  {
    day: 23,
    title: "The Gates of the Haram",
    icon: "DoorOpen",
    chapter: "The Sacred Valley",
    subtitle: "Doors of Forgiveness",
    caption:
      "The gates stand open wide. Ask sincerely, and forgiveness is never far away.",
    nameOfAllah: "Al-Ghaffar — The Ever-Forgiving",
  },
  {
    day: 24,
    title: "The Last Ten Begin",
    icon: "Moon",
    chapter: "The Sacred Valley",
    subtitle: "Precious Nights",
    caption:
      "The final ten nights arrive. Give them a little more of your time, your prayer, your attention.",
    nameOfAllah: "Al-Barr — The Most Kind",
  },
  {
    day: 25,
    title: "The Night of Seeking",
    icon: "Star",
    chapter: "The Kaaba & Beyond",
    subtitle: "Searching the Sky",
    caption:
      "Somewhere among these nights is a night greater than a thousand months. Keep watch with a hopeful heart.",
    nameOfAllah: "Al-Wahhab — The Bestower",
  },
  {
    day: 26,
    title: "The Stars of 99 Names",
    icon: "Sparkles",
    chapter: "The Kaaba & Beyond",
    subtitle: "Names of Beauty",
    caption:
      "The sky fills with names of beauty and mercy. Learn one tonight and let it change how you speak.",
    nameOfAllah: "Al-Jamil — The Beautiful",
  },
  {
    day: 27,
    title: "The Night of Power",
    icon: "HandHeart",
    chapter: "The Kaaba & Beyond",
    subtitle: "Laylatul Qadr",
    caption:
      "Laylatul Qadr is the night of power — peace until the break of dawn. Raise your hands and ask.",
    nameOfAllah: "Al-'Afuww — The Pardoner",
  },
  {
    day: 28,
    title: "The Kaaba",
    icon: "Box",
    chapter: "The Kaaba & Beyond",
    subtitle: "One Direction",
    caption:
      "One simple house of stone, and the whole world turns toward it. Unity is a mercy in itself.",
    nameOfAllah: "Al-Ahad — The One",
  },
  {
    day: 29,
    title: "Eid Morning",
    icon: "PartyPopper",
    chapter: "The Kaaba & Beyond",
    subtitle: "Joy Shared",
    caption:
      "New clothes, warm greetings and sweet treats. Joy is doubled when it is shared with others.",
    nameOfAllah: "Al-Wadud — The Most Loving",
  },
  {
    day: 30,
    title: "Until Next Ramadan",
    icon: "MoonStar",
    chapter: "The Kaaba & Beyond",
    subtitle: "Carry It Forward",
    caption:
      "Eid Mubarak. The month closes, but everything you built in it travels with you into the year ahead.",
    nameOfAllah: "Al-Baqi — The Everlasting",
  },
];

export function getJourneyStage(day: number): JourneyStage | undefined {
  return journeyStages.find((s) => s.day === day);
}
