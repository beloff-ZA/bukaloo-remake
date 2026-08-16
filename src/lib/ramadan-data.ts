export type Phase = "pre" | "during" | "post";

export interface DayMessage {
  day: number;
  title: string;
  message: string;
  quranMessage: string;
  quranArabic: string;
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

export const dayMessages: DayMessage[] = [
  {
    day: 1,
    title: "Intention",
    message: "Welcome to Day 1 of your Ramadan journey with Bu-ka. Today's theme is \"Intention\". Begin this month with a sincere heart, setting your intention to grow in faith, kindness, and gratitude. Small acts, when done with intention, carry great meaning.",
    quranMessage: "\"And they were not commanded except to worship Allah, [being] sincere to Him in religion.\" – Quran 98:5",
    quranArabic: "إِلَّا لِيَعْبُدُوا اللَّهَ مُخْلِصِينَ لَهُ الدِّينَ",
    hasVoiceClip: false,
  },
  {
    day: 2,
    title: "Gratitude",
    message: "Welcome to Day 2 of your Ramadan journey with Bu-ka. Today's theme is \"Gratitude\". Take a moment to notice the blessings around you — family, health, and the sweetness of shared moments. A grateful heart opens the door to contentment.",
    quranMessage: "\"If you are grateful, I will surely increase you [in favor].\" – Quran 14:7",
    quranArabic: "لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ",
    hasVoiceClip: false,
  },
  {
    day: 3,
    title: "The Star of Intention",
    message: "Welcome to Day 3 of your Ramadan journey with Bu-ka. Today's theme is \"The Star of Intention\". Let your actions today be guided by purpose and sincerity, shining brightly like a star in the night sky.",
    quranMessage: "\"Indeed, Allah loves those who act righteously.\" – Quran 9:4",
    quranArabic: "إِنَّ اللَّهَ يُحِبُّ الْمُتَّقِينَ",
    hasVoiceClip: true,
  },
  {
    day: 4,
    title: "Patience",
    message: "Welcome to Day 4 of your Ramadan journey with Bu-ka. Today's theme is \"Patience\". Patience is not passive waiting; it is active trust. In the quiet endurance of hunger and thirst, there is spiritual strength.",
    quranMessage: "\"Indeed, the patient will be given their reward without account.\" – Quran 39:10",
    quranArabic: "إِنَّمَا يُوَفَّى الصَّابِرُونَ أَجْرَهُم بِغَيْرِ حِسَابٍ",
    hasVoiceClip: false,
  },
  {
    day: 5,
    title: "Generosity",
    message: "Welcome to Day 5 of your Ramadan journey with Bu-ka. Today's theme is \"Generosity\". Share what you have, whether it is a kind word, your time, or a sweet treat. Giving multiplies joy.",
    quranMessage: "\"The example of those who spend their wealth in the way of Allah is like a seed which grows seven spikes; in each spike is a hundred grains.\" – Quran 2:261",
    quranArabic: "مَّثَلُ الَّذِينَ يُنفِقُونَ أَمْوَالَهُمْ فِي سَبِيلِ اللَّهِ كَمَثَلِ حَبَّةٍ أَنبَتَتْ سَبْعَ سَنَابِلَ فِي كُلِّ سُنبُلَةٍ مِّائَةُ حَبَّةٍ",
    hasVoiceClip: false,
  },
  {
    day: 6,
    title: "Reflection",
    message: "Welcome to Day 6 of your Ramadan journey with Bu-ka. Today's theme is \"Reflection\". Pause today and look inward. What have you learned? Where can you grow? Reflection turns experience into wisdom.",
    quranMessage: "\"Then do they not reflect upon the Quran, or are there locks upon [their] hearts?\" – Quran 47:24",
    quranArabic: "أَفَلَا يَتَدَبَّرُونَ الْقُرْآنَ أَمْ عَلَىٰ قُلُوبٍ أَقْفَالُهَا",
    hasVoiceClip: false,
  },
  {
    day: 7,
    title: "Community",
    message: "Welcome to Day 7 of your Ramadan journey with Bu-ka. Today's theme is \"Community\". Reach out to a neighbour, friend, or family member. The bonds we nurture make the journey sweeter.",
    quranMessage: "\"Hold fast to the rope of Allah all together and do not become divided.\" – Quran 3:103",
    quranArabic: "وَاعْتَصِمُوا بِحَبْلِ اللَّهِ جَمِيعًا وَلَا تَفَرَّقُوا",
    hasVoiceClip: false,
  },
  {
    day: 8,
    title: "Mindfulness",
    message: "Welcome to Day 8 of your Ramadan journey with Bu-ka. Today's theme is \"Mindfulness\". Be present in each prayer, each meal, and each conversation. Mindfulness is a doorway to peace.",
    quranMessage: "\"Indeed, in the creation of the heavens and the earth and the alternation of the night and the day are signs for those of understanding.\" – Quran 3:190",
    quranArabic: "إِنَّ فِي خَلْقِ السَّمَاوَاتِ وَالْأَرْضِ وَاخْتِلَافِ اللَّيْلِ وَالنَّهَارِ لَآيَاتٍ لِّأُولِي الْأَلْبَابِ",
    hasVoiceClip: false,
  },
  {
    day: 9,
    title: "Kindness",
    message: "Welcome to Day 9 of your Ramadan journey with Bu-ka. Today's theme is \"Kindness\". A gentle word or small gesture can change someone's day. Sprinkle kindness wherever you go.",
    quranMessage: "\"And speak to people good [words].\" – Quran 2:83",
    quranArabic: "وَقُولُوا لِلنَّاسِ حُسْنًا",
    hasVoiceClip: false,
  },
  {
    day: 10,
    title: "Faith",
    message: "Welcome to Day 10 of your Ramadan journey with Bu-ka. Today's theme is \"Faith\". Faith is the quiet certainty that carries us through uncertainty. Trust the journey.",
    quranMessage: "\"And whoever relies upon Allah — then He is sufficient for him.\" – Quran 65:3",
    quranArabic: "وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ",
    hasVoiceClip: false,
  },
  {
    day: 11,
    title: "Family",
    message: "Welcome to Day 11 of your Ramadan journey with Bu-ka. Today's theme is \"Family\". Share a meal, a memory, or a moment of laughter with loved ones. Family is a gift from Allah.",
    quranMessage: "\"And We have enjoined upon man goodness to his parents.\" – Quran 29:8",
    quranArabic: "وَوَصَّيْنَا الْإِنسَانَ بِوَالِدَيْهِ حُسْنًا",
    hasVoiceClip: false,
  },
  {
    day: 12,
    title: "Sharing",
    message: "Welcome to Day 12 of your Ramadan journey with Bu-ka. Today's theme is \"Sharing\". Share a treat, a story, or a smile. What we share returns to us multiplied.",
    quranMessage: "\"And they give food, despite love for it, to the needy, the orphan, and the captive.\" – Quran 76:8",
    quranArabic: "وَيُطْعِمُونَ الطَّعَامَ عَلَىٰ حُبِّهِ مِسْكِينًا وَيَتِيمًا وَأَسِيرًا",
    hasVoiceClip: false,
  },
  {
    day: 13,
    title: "Hope",
    message: "Welcome to Day 13 of your Ramadan journey with Bu-ka. Today's theme is \"Hope\". No matter what yesterday held, today is a new chance. Hope in Allah's mercy and keep moving forward.",
    quranMessage: "\"Say, 'O My servants who have transgressed against themselves, do not despair of the mercy of Allah.'\" – Quran 39:53",
    quranArabic: "قُلْ يَا عِبَادِيَ الَّذِينَ أَسْرَفُوا عَلَىٰ أَنفُسِهِمْ لَا تَقْنَطُوا مِن رَّحْمَةِ اللَّهِ",
    hasVoiceClip: false,
  },
  {
    day: 14,
    title: "Wisdom",
    message: "Welcome to Day 14 of your Ramadan journey with Bu-ka. Today's theme is \"Wisdom\". Wisdom is knowing what matters and acting on it. Seek knowledge, and let it soften your heart.",
    quranMessage: "\"He gives wisdom to whom He wills, and whoever has been given wisdom has certainly been given much good.\" – Quran 2:269",
    quranArabic: "يُؤْتِي الْحِكْمَةَ مَن يَشَاءُ وَمَن يُؤْتَ الْحِكْمَةَ فَقَدْ أُوتِيَ خَيْرًا كَثِيرًا",
    hasVoiceClip: false,
  },
  {
    day: 15,
    title: "Mercy",
    message: "Welcome to Day 15 of your Ramadan journey with Bu-ka. Today's theme is \"Mercy\". Be merciful to others, as Allah is merciful to you. Forgiveness is a strength, not a weakness.",
    quranMessage: "\"My mercy encompasses all things.\" – Quran 7:156",
    quranArabic: "وَرَحْمَتِي وَسِعَتْ كُلَّ شَيْءٍ",
    hasVoiceClip: false,
  },
  {
    day: 16,
    title: "Peace",
    message: "Welcome to Day 16 of your Ramadan journey with Bu-ka. Today's theme is \"Peace\". Find stillness in prayer and breath. Peace begins within and radiates outward.",
    quranMessage: "\"Indeed, the remembrance of Allah brings peace to the hearts.\" – Quran 13:28",
    quranArabic: "أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ",
    hasVoiceClip: false,
  },
  {
    day: 17,
    title: "Humility",
    message: "Welcome to Day 17 of your Ramadan journey with Bu-ka. Today's theme is \"Humility\". Humility is the soil from which good deeds grow. Walk gently and speak kindly.",
    quranMessage: "\"And the servants of the Most Merciful are those who walk upon the earth in humility.\" – Quran 25:63",
    quranArabic: "وَعِبَادُ الرَّحْمَٰنِ الَّذِينَ يَمْشُونَ عَلَى الْأَرْضِ هَوْنًا",
    hasVoiceClip: false,
  },
  {
    day: 18,
    title: "Forgiveness",
    message: "Welcome to Day 18 of your Ramadan journey with Bu-ka. Today's theme is \"Forgiveness\". Ask forgiveness from Allah and offer it to others. A forgiven heart is a light heart.",
    quranMessage: "\"And seek forgiveness of Allah. Indeed, Allah is Forgiving and Merciful.\" – Quran 73:20",
    quranArabic: "وَاسْتَغْفِرُوا اللَّهَ إِنَّ اللَّهَ غَفُورٌ رَّحِيمٌ",
    hasVoiceClip: false,
  },
  {
    day: 19,
    title: "Strength",
    message: "Welcome to Day 19 of your Ramadan journey with Bu-ka. Today's theme is \"Strength\". True strength is found in discipline, prayer, and standing firm in faith.",
    quranMessage: "\"Allah does not burden a soul beyond that it can bear.\" – Quran 2:286",
    quranArabic: "لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا",
    hasVoiceClip: false,
  },
  {
    day: 20,
    title: "Trust",
    message: "Welcome to Day 20 of your Ramadan journey with Bu-ka. Today's theme is \"Trust\". Trust that Allah's plan is unfolding. Let go of worry and hold on to faith.",
    quranMessage: "\"And put your trust in the Ever-Living, who does not die.\" – Quran 25:58",
    quranArabic: "وَتَوَكَّلْ عَلَى الْحَيِّ الَّذِي لَا يَمُوتُ",
    hasVoiceClip: false,
  },
  {
    day: 21,
    title: "Joy",
    message: "Welcome to Day 21 of your Ramadan journey with Bu-ka. Today's theme is \"Joy\". Joy is found in gratitude, in togetherness, and in the simple sweetness of the moment.",
    quranMessage: "\"And He gave you from all you asked of Him. And if you should count the favors of Allah, you could not enumerate them.\" – Quran 14:34",
    quranArabic: "وَآتَاكُم مِّن كُلِّ مَا سَأَلْتُمُوهُ وَإِن تَعُدُّوا نِعْمَتَ اللَّهِ لَا تُحْصُوهَا",
    hasVoiceClip: false,
  },
  {
    day: 22,
    title: "Compassion",
    message: "Welcome to Day 22 of your Ramadan journey with Bu-ka. Today's theme is \"Compassion\". See the struggles of others with a soft heart. Compassion turns faith into action.",
    quranMessage: "\"And do good to parents, relatives, orphans, the needy, the near neighbor, the neighbor farther away, the companion at your side, the traveler, and those whom your right hands possess.\" – Quran 4:36",
    quranArabic: "وَبِالْوَالِدَيْنِ إِحْسَانًا وَبِذِي الْقُرْبَىٰ وَالْيَتَامَىٰ وَالْمَسَاكِينِ وَالْجَارِ ذِي الْقُرْبَىٰ وَالْجَارِ الْجُنُبِ وَالصَّاحِبِ بِالْجَنبِ وَابْنِ السَّبِيلِ",
    hasVoiceClip: false,
  },
  {
    day: 23,
    title: "Perseverance",
    message: "Welcome to Day 23 of your Ramadan journey with Bu-ka. Today's theme is \"Perseverance\". The last third of Ramadan is a time to push deeper in prayer and devotion. Keep going.",
    quranMessage: "\"So be patient. Indeed, the promise of Allah is truth.\" – Quran 30:60",
    quranArabic: "فَاصْبِرْ إِنَّ وَعْدَ اللَّهِ حَقٌّ",
    hasVoiceClip: false,
  },
  {
    day: 24,
    title: "Unity",
    message: "Welcome to Day 24 of your Ramadan journey with Bu-ka. Today's theme is \"Unity\". Stand together in prayer, in purpose, and in love. United, we are stronger.",
    quranMessage: "\"And cooperate in righteousness and piety, but do not cooperate in sin and aggression.\" – Quran 5:2",
    quranArabic: "وَتَعَاوَنُوا عَلَى الْبِرِّ وَالتَّقْوَىٰ وَلَا تَعَاوَنُوا عَلَى الْإِثْمِ وَالْعُدْوَانِ",
    hasVoiceClip: false,
  },
  {
    day: 25,
    title: "Love",
    message: "Welcome to Day 25 of your Ramadan journey with Bu-ka. Today's theme is \"Love\". Love for Allah and His creation is the highest form of worship. Express it today.",
    quranMessage: "\"Indeed, Allah loves the doers of good.\" – Quran 2:195",
    quranArabic: "إِنَّ اللَّهَ يُحِبُّ الْمُحْسِنِينَ",
    hasVoiceClip: false,
  },
  {
    day: 26,
    title: "Discipline",
    message: "Welcome to Day 26 of your Ramadan journey with Bu-ka. Today's theme is \"Discipline\". Discipline shapes the soul. Use the habits built this month as a foundation for the year ahead.",
    quranMessage: "\"Successful indeed are the believers — those who are humble in their prayers, and those who turn away from ill speech.\" – Quran 23:1-3",
    quranArabic: "قَدْ أَفْلَحَ الْمُؤْمِنُونَ الَّذِينَ هُمْ فِي صَلَاتِهِمْ خَاشِعُونَ وَالَّذِينَ هُمْ عَنِ اللَّغْوِ مُعْرِضُونَ",
    hasVoiceClip: false,
  },
  {
    day: 27,
    title: "Prayer",
    message: "Welcome to Day 27 of your Ramadan journey with Bu-ka. Today's theme is \"Prayer\". In the stillness of the night, prayers ascend like light. Seek Laylatul Qadr in these last nights.",
    quranMessage: "\"Indeed, We sent the Qur'an down during the Night of Decree. And what can make you know what the Night of Decree is? The Night of Decree is better than a thousand months.\" – Quran 97:1-3",
    quranArabic: "إِنَّا أَنزَلْنَاهُ فِي لَيْلَةِ الْقَدْرِ وَمَا أَدْرَاكَ مَا لَيْلَةُ الْقَدْرِ لَيْلَةُ الْقَدْرِ خَيْرٌ مِّنْ أَلْفِ شَهْرٍ",
    hasVoiceClip: false,
  },
  {
    day: 28,
    title: "Charity",
    message: "Welcome to Day 28 of your Ramadan journey with Bu-ka. Today's theme is \"Charity\". Charity purifies wealth and hearts. Give what you can, with sincerity.",
    quranMessage: "\"Those who spend their wealth in the way of Allah and do not follow up what they have spent with reminders or injury will have their reward with their Lord.\" – Quran 2:262",
    quranArabic: "الَّذِينَ يُنفِقُونَ أَمْوَالَهُمْ فِي سَبِيلِ اللَّهِ ثُمَّ لَا يُتْبِعُونَ مَا أَنفَقُوا مَنًّا وَلَا أَذًى لَّهُمْ أَجْرُهُمْ عِندَ رَبِّهِمْ",
    hasVoiceClip: false,
  },
  {
    day: 29,
    title: "Eve of Eid",
    message: "Welcome to Day 29 of your Ramadan journey with Bu-ka. Today's theme is \"Eve of Eid\". The month is drawing to a close. Make the most of these final hours with prayer, gratitude, and reflection.",
    quranMessage: "\"And complete the fast until the night.\" – Quran 2:187",
    quranArabic: "ثُمَّ أَتِمُّوا الصِّيَامَ إِلَى اللَّيْلِ",
    hasVoiceClip: false,
  },
  {
    day: 30,
    title: "Celebration",
    message: "Welcome to Day 30 of your Ramadan journey with Bu-ka. Today's theme is \"Celebration\". Eid Mubarak! Celebrate the blessings of Ramadan with family, sweets, and thankfulness.",
    quranMessage: "\"And that you should exalt the greatness of Allah for [the favor] by which He has guided you.\" – Quran 2:185",
    quranArabic: "وَلِتُكْمِلُوا الْعِدَّةَ وَلِتُكَبِّرُوا اللَّهَ عَلَىٰ مَا هَدَاكُمْ",
    hasVoiceClip: false,
  },
];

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
