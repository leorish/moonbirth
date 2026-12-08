// ============================================================================
// LOVE NOTES, POLAROID ASSETS, ORIGINAL QUOTES & EDITORIAL COLLECTIONS
// ============================================================================
// Preserves all 10 original written quotes verbatim, all 3 reference-image
// messages separately, and all 12 "The Things I Never Finish Saying" lines.
// Also maps all 10 personal photographs and 5 pre-composed artwork references
// to /photos/<exact original filename>.
// ============================================================================

import { PhotoItem } from "./birthdayConfig";

export type QuoteLanguage = "english" | "hinglish" | "hindi";
export type QuoteFontStyle = "serif" | "italic" | "handwriting" | "typewriter" | "devanagari";
export type QuoteAlignment = "left" | "center" | "right";
export type QuoteRevealStyle = "fade" | "line" | "typewriter";
export type GalleryLayoutMode = "grid" | "stack" | "editorial";

export interface EditableQuote {
  id: string;
  numberLabel: string;
  title: string;
  /** Original source text — never silently overwritten. */
  originalText: string;
  /** Optional creator-edited variant; if set, shown in place of originalText. */
  editedText?: string;
  language: QuoteLanguage;
  screenAssignment: number; // 1..10
  alignment: QuoteAlignment;
  fontStyle: QuoteFontStyle;
  paperColor: string;
  revealStyle: QuoteRevealStyle;
  emphasisWords?: string[];
  /** True for Quote 01 ("Kal mohtarma ka janamdin hai") which gets a Dec 9 intro badge. */
  isBirthdayEvePoem?: boolean;
}

export interface ReferenceImageMessage {
  id: string;
  code: "A" | "B" | "C";
  title: string;
  chapterTag: string;
  originalText: string;
  editedText?: string;
}

export interface ArtworkReferenceCard {
  id: string;
  filename: string;
  src: string;
  title: string;
  subtitle: string;
  role: "collage" | "reference";
}

export interface GalleryCollectionSettings {
  polaroidGalleryTitle: string;
  loveNotesTitle: string;
  chaosMoodboardTitle: string;
  eyesMoonlightTitle: string;
  littlePrachiTitle: string;
  unfinishedSayingsTitle: string;
  layoutMode: GalleryLayoutMode;
  featuredPolaroidId: string;
  showLoveNotes: boolean;
  showEyesMoonlight: boolean;
  showLittlePrachi: boolean;
  showChaosMoodboard: boolean;
  showUnfinishedQuotes: boolean;
  showArtworkReferences: boolean;
}

/**
 * Safely encodes local /photos/ paths containing spaces or narrow no-break spaces
 * (such as macOS Screenshot timestamps) without double-encoding.
 */
export function resolvePhotoSrc(src: string): string {
  if (!src) return "";
  const trimmed = src.trim();
  if (trimmed.startsWith("data:") || trimmed.startsWith("blob:")) return trimmed;
  try {
    return encodeURI(decodeURI(trimmed));
  } catch {
    return encodeURI(trimmed);
  }
}

/**
 * Returns the active display text for a quote (edited variant if present, else original).
 */
export function getQuoteDisplayText(q: { originalText: string; editedText?: string }): string {
  return q.editedText && q.editedText.trim().length > 0 ? q.editedText : q.originalText;
}

/**
 * Date-aware introductory badge for Original Quote 01 ("Kal mohtarma ka janamdin hai").
 * Never alters the poem's source text — only adds an optional date-aware header label.
 */
export function getBirthdayShayariDateLabel(now: Date = new Date()): string | null {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(now);
    const year = Number(parts.find((p) => p.type === "year")?.value ?? 0);
    const month = Number(parts.find((p) => p.type === "month")?.value ?? 0);
    const day = Number(parts.find((p) => p.type === "day")?.value ?? 0);

    if (year === 2026 && month === 12 && day === 9) {
      return "Written on December 8 — Happy Birthday Today, Prachi 🤍";
    }
    if (year > 2026 || (year === 2026 && month === 12 && day > 9)) {
      return "Written on the eve of your 16th birthday · 8 Dec 2026";
    }
    return null;
  } catch {
    return null;
  }
}

// ============================================================================
// 10 PERSONAL PHOTOGRAPHIC ASSETS (Exact original filenames in /public/photos/)
// ============================================================================

export const PERSONAL_PHOTOS: PhotoItem[] = [
  {
    id: "photo-little-prachi",
    label: "Little Prachi",
    src: "/photos/little-prachi.jpg",
    caption: "Before all the beautiful chapters, there was this little star.",
    backNote: "Some stories begin with a tiny smile, and somehow become an entire world.",
    locationOrTitle: "Little Prachi",
    motif: "stars",
    rotation: -3,
    aspectMode: "square",
    objectFit: "cover",
    objectPosition: "50% 42%",
    tapeStyle: "masking",
    paperColor: "#f6efe2",
    quoteId: "unfin-3",
    order: 1,
  },
  {
    id: "photo-chaotic-one",
    label: "The Chaotic One",
    src: "/photos/the-chaotic-one.jpg",
    caption: "The Chaotic One",
    backNote: "A little sunshine, a little trouble, a thousand expressions — and somehow, every version is my favourite.",
    locationOrTitle: "Favourite Chaos",
    motif: "heart",
    rotation: 2.5,
    aspectMode: "square",
    objectFit: "cover",
    objectPosition: "50% 45%",
    tapeStyle: "blush",
    paperColor: "#f6efe2",
    hasHeartDoodle: true,
    quoteId: "unfin-6",
    order: 2,
  },
  {
    id: "photo-silver-close",
    label: "Main Character Energy",
    src: "/photos/silver-mirror-close.jpg",
    caption: "Main character energy.",
    backNote: "Because the magic can never leave you if the magic is you.",
    locationOrTitle: "Silver Glow",
    motif: "stars",
    rotation: -2,
    aspectMode: "portrait",
    objectFit: "cover",
    objectPosition: "50% 35%",
    tapeStyle: "gold",
    paperColor: "#f5eddc",
    hasRibbon: true,
    quoteId: "orig-10",
    order: 3,
  },
  {
    id: "photo-silver-wide",
    label: "Just Being Her",
    src: "/photos/silver-mirror-wide.jpg",
    caption: "An entire moment, just being her.",
    backNote: "Some photographs capture a moment. Yours somehow make an ordinary moment feel special.",
    locationOrTitle: "An Entire Moment",
    motif: "flower",
    rotation: 1.8,
    aspectMode: "square",
    objectFit: "cover",
    objectPosition: "50% 25%",
    tapeStyle: "masking",
    paperColor: "#f6efe2",
    quoteId: "orig-3",
    order: 4,
  },
  {
    id: "photo-daydreamer",
    label: "The Daydreamer",
    src: "/photos/the-daydreamer.jpg",
    caption: "The Daydreamer",
    backNote: "Fursat se tum ek shaam lekr aana, chahe apne saare malaal lekr aana.",
    locationOrTitle: "Quiet Thoughts",
    motif: "letter",
    rotation: -2.4,
    aspectMode: "portrait",
    objectFit: "cover",
    objectPosition: "50% 30%",
    tapeStyle: "clip",
    paperColor: "#f6efe2",
    quoteId: "orig-6",
    order: 5,
  },
  {
    id: "photo-drama-queen",
    label: "The Drama Queen",
    src: "/photos/the-drama-queen.jpg",
    caption: "The Drama Queen",
    backNote: "Ki nazar lag jaati hai, itna jataya na kar — ishq ek raaz hai use bataya na kar.",
    locationOrTitle: "Playful Spark",
    motif: "heart",
    rotation: 3,
    aspectMode: "portrait",
    objectFit: "cover",
    objectPosition: "50% 28%",
    tapeStyle: "blush",
    paperColor: "#f6efe2",
    hasHeartDoodle: true,
    quoteId: "orig-8",
    order: 6,
  },
  {
    id: "photo-favourite-view",
    label: "My Favourite View",
    src: "/photos/my-favourite-view.jpg",
    caption: "My Favourite View",
    backNote: "I don't need every day to be perfect. Sometimes, one smile from you is more than enough.",
    locationOrTitle: "Favourite View",
    motif: "camera",
    rotation: -1.6,
    aspectMode: "portrait",
    objectFit: "cover",
    objectPosition: "50% 32%",
    tapeStyle: "masking",
    paperColor: "#f6efe2",
    quoteId: "unfin-11",
    order: 7,
  },
  {
    id: "photo-little-smile",
    label: "That Little Smile",
    src: "/photos/that-little-smile.jpg",
    caption: "That Little Smile",
    backNote: "Tumhari har tasveer mein ek alag kahaani hai, aur meri favourite kahaani hamesha tum hi rehti ho.",
    locationOrTitle: "Floral Afternoon",
    motif: "flower",
    rotation: 2.2,
    aspectMode: "portrait",
    objectFit: "cover",
    objectPosition: "50% 25%",
    tapeStyle: "gold",
    paperColor: "#f6efe2",
    quoteId: "unfin-1",
    order: 8,
  },
  {
    id: "photo-she-exists",
    label: "She Exists",
    src: "/photos/she-exists.jpg",
    caption: "01 / she exists",
    backNote: "Out of all the people this world has created, some impossible miracle of timing allowed my story to cross path with yours.",
    locationOrTitle: "She Exists",
    motif: "heart",
    rotation: -2.6,
    aspectMode: "portrait",
    objectFit: "cover",
    objectPosition: "50% 34%",
    tapeStyle: "masking",
    paperColor: "#f6efe2",
    hasHeartDoodle: true,
    quoteId: "orig-3",
    order: 9,
  },
  {
    id: "photo-bw-softest-solo",
    label: "Softest Moment",
    src: "/photos/bw-softest-solo.jpg",
    caption: "Softest monochrome moment",
    backNote: "Teri aankhon mein jo sukoon hai, woh kisi shaam, kisi chaand, kisi nazm mein nahi mila.",
    locationOrTitle: "Quiet Warmth",
    motif: "heart",
    rotation: -2.2,
    aspectMode: "portrait",
    objectFit: "cover",
    objectPosition: "50% 32%",
    tapeStyle: "masking",
    paperColor: "#f4ead7",
    quoteId: "unfin-2",
    order: 10,
  },
  {
    id: "photo-bw-timeless-smile",
    label: "Purest Smile",
    src: "/photos/bw-timeless-smile.jpg",
    caption: "That timeless black-and-white smile",
    backNote: "I don't need every day to be perfect. Sometimes, one smile from you is more than enough.",
    locationOrTitle: "Timeless",
    motif: "stars",
    rotation: 2.1,
    aspectMode: "portrait",
    objectFit: "cover",
    objectPosition: "50% 25%",
    tapeStyle: "clip",
    paperColor: "#f4ead7",
    hasHeartDoodle: true,
    quoteId: "unfin-11",
    order: 11,
  },
  {
    id: "photo-silly-duo",
    label: "Playful Strip",
    src: "/photos/silly-duo.jpg",
    caption: "Double trouble & cute pouts",
    backNote: "A little sunshine, a little trouble, a thousand expressions — and somehow, every version is my favourite.",
    locationOrTitle: "Candid Chaos",
    motif: "film",
    rotation: -1.8,
    aspectMode: "portrait",
    objectFit: "contain",
    objectPosition: "50% 50%",
    tapeStyle: "blush",
    paperColor: "#f6efe2",
    hasHeartDoodle: true,
    quoteId: "unfin-6",
    order: 12,
  },
  {
    id: "photo-cute-pout",
    label: "Golden Pout",
    src: "/photos/cute-pout.jpg",
    caption: "Effortlessly adorable",
    backNote: "Tumhari har tasveer mein ek alag kahaani hai, aur meri favourite kahaani hamesha tum hi rehti ho.",
    locationOrTitle: "Sweet Candid",
    motif: "heart",
    rotation: 2.3,
    aspectMode: "portrait",
    objectFit: "cover",
    objectPosition: "50% 35%",
    tapeStyle: "blush",
    paperColor: "#f6efe2",
    hasHeartDoodle: true,
    quoteId: "unfin-1",
    order: 13,
  },
  {
    id: "photo-plaid-puppy",
    label: "Plaid & Puppy",
    src: "/photos/plaid-puppy.jpg",
    caption: "Certified cutest goofball",
    backNote: "A little sunshine, a little trouble, a thousand expressions — and somehow, every version is my favourite.",
    locationOrTitle: "Goofy Era",
    motif: "stars",
    rotation: -2.4,
    aspectMode: "portrait",
    objectFit: "cover",
    objectPosition: "50% 32%",
    tapeStyle: "masking",
    paperColor: "#f6efe2",
    hasHeartDoodle: true,
    quoteId: "unfin-6",
    order: 14,
  },
  {
    id: "photo-la-cap-goofy",
    label: "LA Cap Vibes",
    src: "/photos/la-cap-goofy.jpg",
    caption: "Coolest kid in the room",
    backNote: "Some photographs capture a moment. Yours somehow make an ordinary moment feel special.",
    locationOrTitle: "Playful Mood",
    motif: "camera",
    rotation: 1.9,
    aspectMode: "portrait",
    objectFit: "cover",
    objectPosition: "50% 30%",
    tapeStyle: "gold",
    paperColor: "#f6efe2",
    quoteId: "unfin-4",
    order: 15,
  },
  {
    id: "photo-glasses-cheek-candid",
    label: "Quiet Gaze",
    src: "/photos/glasses-cheek-candid.jpg",
    caption: "Those eyes behind the glasses",
    backNote: "Teri aankhon mein jo sukoon hai, woh kisi shaam, kisi chaand, kisi nazm mein nahi mila.",
    locationOrTitle: "Soft Afternoon",
    motif: "stars",
    rotation: -1.6,
    aspectMode: "landscape",
    objectFit: "cover",
    objectPosition: "50% 45%",
    tapeStyle: "clip",
    paperColor: "#f4ead7",
    quoteId: "unfin-2",
    order: 16,
  },
  {
    id: "photo-blue-floral-candid",
    label: "Soft Candid",
    src: "/photos/blue-floral-candid.jpg",
    caption: "Unfiltered & pretty anyway",
    backNote: "Tumhare hone se har din khaas nahi hota, par har aam din mein kuch khaas zaroor mil jaata hai.",
    locationOrTitle: "Everyday Magic",
    motif: "flower",
    rotation: 2.2,
    aspectMode: "landscape",
    objectFit: "cover",
    objectPosition: "50% 45%",
    tapeStyle: "masking",
    paperColor: "#f6efe2",
    quoteId: "unfin-7",
    order: 17,
  },
  {
    id: "photo-finger-pout-candid",
    label: "Dramatic Close-Up",
    src: "/photos/finger-pout-candid.jpg",
    caption: "Little drama, big charm",
    backNote: "Tum nahi jaanti, kitni baar ek chhoti si tumhari baat poore din ki sabse achhi baat ban jaati hai.",
    locationOrTitle: "Playful Close-Up",
    motif: "heart",
    rotation: -2.1,
    aspectMode: "landscape",
    objectFit: "cover",
    objectPosition: "50% 45%",
    tapeStyle: "blush",
    paperColor: "#f6efe2",
    hasHeartDoodle: true,
    quoteId: "unfin-10",
    order: 18,
  },
  {
    id: "photo-laughing-candid",
    label: "Pure Laughter",
    src: "/photos/laughing-candid.jpg",
    caption: "Pure chaos & laughter",
    backNote: "Kabhi ek chhoti si muskaan thi, aaj poori ek khoobsurat kahaani hai.",
    locationOrTitle: "Happy Chaos",
    motif: "heart",
    rotation: 1.7,
    aspectMode: "landscape",
    objectFit: "cover",
    objectPosition: "50% 42%",
    tapeStyle: "gold",
    paperColor: "#f6efe2",
    quoteId: "unfin-3",
    order: 19,
  },
  {
    id: "photo-mustache-cap",
    label: "Sir Prachi",
    src: "/photos/mustache-cap.jpg",
    caption: "Very serious gentleman vibes",
    backNote: "A little sunshine, a little trouble, a thousand expressions — and somehow, every version is my favourite.",
    locationOrTitle: "Silly Filter",
    motif: "camera",
    rotation: -2.5,
    aspectMode: "landscape",
    objectFit: "cover",
    objectPosition: "50% 45%",
    tapeStyle: "blush",
    paperColor: "#f6efe2",
    hasHeartDoodle: true,
    quoteId: "unfin-6",
    order: 20,
  },
  {
    id: "photo-red-mustache-goofy",
    label: "Mustache Detective",
    src: "/photos/red-mustache-goofy.jpg",
    caption: "10/10 disguise, still spotted you",
    backNote: "I don't need every day to be perfect. Sometimes, one smile from you is more than enough.",
    locationOrTitle: "Favourite Goofball",
    motif: "stars",
    rotation: 2.0,
    aspectMode: "landscape",
    objectFit: "cover",
    objectPosition: "50% 48%",
    tapeStyle: "masking",
    paperColor: "#f6efe2",
    quoteId: "unfin-11",
    order: 21,
  },
  {
    id: "photo-eyes-two-panel",
    label: "The Eyes I Could Write About Forever",
    src: "/photos/eyes-two-panel.jpg",
    caption: "The Eyes I Could Write About Forever",
    backNote: "सबसे मीठी उसकी बातें हैं, ख़ुशबू उसकी साँसें हैं। और नशा तो यूँ ही बदनाम है दोस्तों… जानलेवा तो उसकी आँखें हैं।",
    locationOrTitle: "Eyes & Moonlight",
    motif: "stars",
    rotation: -1.2,
    aspectMode: "landscape",
    objectFit: "cover",
    objectPosition: "50% 50%",
    tapeStyle: "gold",
    paperColor: "#f4ead7",
    quoteId: "orig-4",
    order: 22,
  },
  {
    id: "photo-wordless",
    label: "Wordless",
    src: "/photos/wordless-eyes.jpg",
    caption: "Wordless — the gaze that turns silence into poetry.",
    backNote: "Teri aankhon mein jo sukoon hai, woh kisi shaam, kisi chaand, kisi nazm mein nahi mila.",
    locationOrTitle: "Quiet Poetry",
    motif: "film",
    rotation: 1.4,
    aspectMode: "landscape",
    objectFit: "cover",
    objectPosition: "50% 50%",
    tapeStyle: "masking",
    paperColor: "#f4ead7",
    quoteId: "orig-7",
    order: 23,
  },
];

// ============================================================================
// PRE-COMPOSED ARTWORK & DESIGN REFERENCES (Kept separate from photo gallery)
// ============================================================================

export const ARTWORK_REFERENCE_CARDS: ArtworkReferenceCard[] = [
  {
    id: "art-collage-my-world",
    filename: "collage-my-world.jpg",
    src: "/photos/collage-my-world.jpg",
    title: "My World — Scrapbook Collage",
    subtitle: "Complete multi-photo scrapbook artwork keepsake",
    role: "collage",
  },
  {
    id: "art-moonlight-stories",
    filename: "collage-moonlight-stories.jpg",
    src: "/photos/collage-moonlight-stories.jpg",
    title: "Moonlight & Love Notes Triptych",
    subtitle: "Romantic vertical burgundy & moonlight collage",
    role: "collage",
  },
  {
    id: "art-3photo",
    filename: "ref-love-notes-3panel.jpg",
    src: "/photos/ref-love-notes-3panel.jpg",
    title: "Love Notes Editorial Trio",
    subtitle: "Three-panel Love Notes editorial composition",
    role: "collage",
  },
  {
    id: "art-pink-triptych",
    filename: "pink-mirror-triptych.jpg",
    src: "/photos/pink-mirror-triptych.jpg",
    title: "Pink Mirror Triptych",
    subtitle: "Clean three-frame pink mirror keepsake",
    role: "collage",
  },
];

// ============================================================================
// ALL 10 ORIGINAL QUOTES — PRESERVED VERBATIM
// ============================================================================

export const ORIGINAL_QUOTES_10: EditableQuote[] = [
  {
    id: "orig-1",
    numberLabel: "01",
    title: "Birthday Shayari",
    originalText: `Kal mohtarma ka janamdin hai, aur agar main kuch arz na karun to mere shayar hone ka fayda nahi.

Kuch log hamari zindagi mein aise hote hain ki hamare chehre par muskaan laane ke liye unki maujoodgi hi kaafi hoti hai.

Unke liye dil se bas yahi dua nikalti hai ki unki zindagi mein khushiyon ki kami na ho.

Kal ka din bhi aise hi ek khaas insaan ke naam hai. Meri dua hai ki tumhari har khwahish poori ho aur tumhari zindagi hamesha khoobsurat rahe.

Jis jagah kadam rakhe woh jahaan mubarak ho,
Ek haseen panchhi ko aasmaan mubarak ho.
Saari khushiyan mil jaayen jin par aapka haq ho,
Ae mere pasandeeda shakhs, aapko janamdin mubarak ho.`,
    language: "hinglish",
    screenAssignment: 2,
    alignment: "left",
    fontStyle: "serif",
    paperColor: "#f4ead7",
    revealStyle: "line",
    emphasisWords: ["pasandeeda shakhs", "janamdin mubarak ho"],
    isBirthdayEvePoem: true,
  },
  {
    id: "orig-2",
    numberLabel: "02",
    title: "Waiting to Meet",
    originalText: `Milne jaana hai mujhe usse aaj, yeh log zara tez kyun nahi chalte.

Dhadkanein dil ki badh rahi hain,
Dhadkanein dil ki badh rahi hain, yeh lambe raaste kyun nahi badalte.

Chhup gaya hoon shayad is bheed mein main,
Usko dikhayi bhi nahi doonga.
Yeh log zara tez kyun nahi chalte...`,
    language: "hinglish",
    screenAssignment: 2,
    alignment: "left",
    fontStyle: "italic",
    paperColor: "#f4ead7",
    revealStyle: "fade",
    emphasisWords: ["Dhadkanein"],
  },
  {
    id: "orig-3",
    numberLabel: "03",
    title: "Impossible Timing",
    originalText: `Out of all the people this world has created,

with all the roads I could have taken and all the lives I could have lived,

some impossible miracle of timing allowed my story to cross path with yours.

And if I spend the rest of my life searching for a word greater than lucky,

I still don't think it would be enough to explain what you are to me.`,
    language: "english",
    screenAssignment: 7,
    alignment: "center",
    fontStyle: "serif",
    paperColor: "#f4ead7",
    revealStyle: "fade",
    emphasisWords: ["impossible miracle of timing", "greater than lucky"],
  },
  {
    id: "orig-4",
    numberLabel: "04",
    title: "Eyes",
    originalText: `सबसे मीठी उसकी बातें हैं,
ख़ुशबू उसकी साँसें हैं।

और नशा तो यूँ ही बदनाम है दोस्तों…

जानलेवा तो उसकी आँखें हैं।`,
    language: "hindi",
    screenAssignment: 7,
    alignment: "center",
    fontStyle: "devanagari",
    paperColor: "#f4ead7",
    revealStyle: "fade",
    emphasisWords: ["जानलेवा तो उसकी आँखें हैं"],
  },
  {
    id: "orig-5",
    numberLabel: "05",
    title: "Moon",
    originalText: `तू अपनी निगाहों से न देख ख़ुद को,
चमकता हीरा भी तुझे पत्थर लगेगा।

सब कहते होंगे, चाँद का टुकड़ा है तू,
मेरी नज़र से चाँद तेरा टुकड़ा लगेगा।`,
    language: "hindi",
    screenAssignment: 7,
    alignment: "center",
    fontStyle: "devanagari",
    paperColor: "#f4ead7",
    revealStyle: "fade",
    emphasisWords: ["चाँद तेरा टुकड़ा लगेगा"],
  },
  {
    id: "orig-6",
    numberLabel: "06",
    title: "An Evening Together",
    originalText: `Fursat se tum ek shaam lekr aana
Chahe apne saare malaal lekr aana
Baith ke sunenge tumhari saari baatein
Chahe shikayte tum mere naam lekr aana`,
    language: "hinglish",
    screenAssignment: 6,
    alignment: "center",
    fontStyle: "italic",
    paperColor: "#f4ead7",
    revealStyle: "fade",
  },
  {
    id: "orig-7",
    numberLabel: "07",
    title: "Her Eyes",
    originalText: `sitaron se bhari raatein pasand hai,
door se suni uski baatein pasand hai.
Tareef ke kabil hai uski zulfen bhi,
par mujhe sabse zyada uski aankhen pasand hai.`,
    language: "hinglish",
    screenAssignment: 7,
    alignment: "center",
    fontStyle: "italic",
    paperColor: "#f4ead7",
    revealStyle: "fade",
    emphasisWords: ["uski aankhen pasand hai"],
  },
  {
    id: "orig-8",
    numberLabel: "08",
    title: "Nazar",
    originalText: `Ki nazar lag jaati hai,
itna jataya na kar,
ishq ek raaz hai use bataya na kar.

Laakh samjhaya hai ki duniya shak karti hai,
jab paas se guzre toh muskuraya na kar.`,
    language: "hinglish",
    screenAssignment: 6,
    alignment: "center",
    fontStyle: "serif",
    paperColor: "#f4ead7",
    revealStyle: "fade",
  },
  {
    id: "orig-9",
    numberLabel: "09",
    title: "Missing You",
    originalText: `i lied

I miss you so much and you know you don't know when I miss you.

I read our old conversations and I look at your photos for hours and I listen to songs that remind me of you.

And I think I miss you so, so much, even more.`,
    language: "english",
    screenAssignment: 2,
    alignment: "left",
    fontStyle: "handwriting",
    paperColor: "#f4ead7",
    revealStyle: "fade",
    emphasisWords: ["i lied"],
  },
  {
    id: "orig-10",
    numberLabel: "10",
    title: "Magic",
    originalText: `Because the magic can never leave you if the magic is you.`,
    language: "english",
    screenAssignment: 10,
    alignment: "center",
    fontStyle: "italic",
    paperColor: "#f4ead7",
    revealStyle: "fade",
    emphasisWords: ["the magic is you"],
  },
];

// ============================================================================
// 3 ORIGINAL REFERENCE-IMAGE MESSAGES (Stored separately from the 10 quotes)
// ============================================================================

export const REFERENCE_IMAGE_MESSAGES: ReferenceImageMessage[] = [
  {
    id: "ref-msg-a",
    code: "A",
    title: "The One My Heart Chose",
    chapterTag: "LOVE NOTES / 01",
    originalText: `When they say, 'God has better plans for you...' I try to believe it.

But pyaar toh sirf ek se hota hai na?

You don't choose it again and again like an outfit.

It just happens... once.

Deeply. Silently. Completely.

So when they say, 'Someone better will come,' I don't think they understand.

It's not about better.

It's about the one your heart already chose.`,
  },
  {
    id: "ref-msg-b",
    code: "B",
    title: "Flowers, Moonlight & You",
    chapterTag: "LOVE NOTES / 02",
    originalText: `i won't say i love you,

but every time i see a beautiful flower, i want to give it to you.

everytime i see the moon, i want you to see it with me too.

every time i see an old couple holding hands, i hope that's us someday.

and every time i close my eyes, my mind is filled with nothing but you.`,
  },
  {
    id: "ref-msg-c",
    code: "C",
    title: "My Favourite Chaos",
    chapterTag: "LOVE NOTES / 03",
    originalText: `if love had a moodboard, it would look like you.`,
  },
];

// ============================================================================
// 12 NEW ORIGINAL QUOTES — "THE THINGS I NEVER FINISH SAYING"
// ============================================================================

export const THINGS_I_NEVER_FINISH_SAYING: EditableQuote[] = [
  {
    id: "unfin-1",
    numberLabel: "I",
    title: "Har Tasveer",
    originalText:
      "Tumhari har tasveer mein ek alag kahaani hai, aur meri favourite kahaani hamesha tum hi rehti ho.",
    language: "hinglish",
    screenAssignment: 7,
    alignment: "center",
    fontStyle: "italic",
    paperColor: "#f4ead7",
    revealStyle: "fade",
  },
  {
    id: "unfin-2",
    numberLabel: "II",
    title: "Sukoon",
    originalText:
      "Teri aankhon mein jo sukoon hai, woh kisi shaam, kisi chaand, kisi nazm mein nahi mila.",
    language: "hinglish",
    screenAssignment: 7,
    alignment: "center",
    fontStyle: "italic",
    paperColor: "#f4ead7",
    revealStyle: "fade",
  },
  {
    id: "unfin-3",
    numberLabel: "III",
    title: "Chhoti Si Muskaan",
    originalText:
      "Kabhi ek chhoti si muskaan thi, aaj poori ek khoobsurat kahaani hai.",
    language: "hinglish",
    screenAssignment: 7,
    alignment: "center",
    fontStyle: "handwriting",
    paperColor: "#f4ead7",
    revealStyle: "fade",
  },
  {
    id: "unfin-4",
    numberLabel: "IV",
    title: "Ordinary Moments",
    originalText:
      "Some photographs capture a moment. Yours somehow make an ordinary moment feel special.",
    language: "english",
    screenAssignment: 7,
    alignment: "center",
    fontStyle: "serif",
    paperColor: "#f4ead7",
    revealStyle: "fade",
  },
  {
    id: "unfin-5",
    numberLabel: "V",
    title: "Chaand",
    originalText:
      "Chaand ko dekh kar tum yaad aati ho, aur tumhe dekh kar chaand dekhna bhool jaata hoon.",
    language: "hinglish",
    screenAssignment: 7,
    alignment: "center",
    fontStyle: "italic",
    paperColor: "#f4ead7",
    revealStyle: "fade",
  },
  {
    id: "unfin-6",
    numberLabel: "VI",
    title: "Every Version",
    originalText:
      "A little sunshine, a little trouble, a thousand expressions — and somehow, every version is my favourite.",
    language: "english",
    screenAssignment: 7,
    alignment: "center",
    fontStyle: "handwriting",
    paperColor: "#f4ead7",
    revealStyle: "fade",
  },
  {
    id: "unfin-7",
    numberLabel: "VII",
    title: "Aam Din",
    originalText:
      "Tumhare hone se har din khaas nahi hota, par har aam din mein kuch khaas zaroor mil jaata hai.",
    language: "hinglish",
    screenAssignment: 8,
    alignment: "center",
    fontStyle: "serif",
    paperColor: "#f4ead7",
    revealStyle: "fade",
  },
  {
    id: "unfin-8",
    numberLabel: "VIII",
    title: "Spring Blossoms",
    originalText:
      "If I could give a flower to every thought of you, even spring would run out of blossoms.",
    language: "english",
    screenAssignment: 8,
    alignment: "center",
    fontStyle: "italic",
    paperColor: "#f4ead7",
    revealStyle: "fade",
  },
  {
    id: "unfin-9",
    numberLabel: "IX",
    title: "Solah Saal",
    originalText:
      "Solah saal ki is khoobsurat kahaani mein, aane wala har panna tumhare liye nayi khushiyaan laaye.",
    language: "hinglish",
    screenAssignment: 10,
    alignment: "center",
    fontStyle: "serif",
    paperColor: "#f4ead7",
    revealStyle: "fade",
  },
  {
    id: "unfin-10",
    numberLabel: "X",
    title: "Sabse Achhi Baat",
    originalText:
      "Tum nahi jaanti, kitni baar ek chhoti si tumhari baat poore din ki sabse achhi baat ban jaati hai.",
    language: "hinglish",
    screenAssignment: 6,
    alignment: "center",
    fontStyle: "handwriting",
    paperColor: "#f4ead7",
    revealStyle: "fade",
  },
  {
    id: "unfin-11",
    numberLabel: "XI",
    title: "One Smile",
    originalText:
      "I don't need every day to be perfect. Sometimes, one smile from you is more than enough.",
    language: "english",
    screenAssignment: 7,
    alignment: "center",
    fontStyle: "serif",
    paperColor: "#f4ead7",
    revealStyle: "fade",
  },
  {
    id: "unfin-12",
    numberLabel: "XII",
    title: "Woh Raaste",
    originalText:
      "Log manzilon ko yaad rakhte hain, mujhe woh raaste pasand hain jinke khayalon mein tum saath hoti ho.",
    language: "hinglish",
    screenAssignment: 10,
    alignment: "center",
    fontStyle: "italic",
    paperColor: "#f4ead7",
    revealStyle: "fade",
  },
];

export const DEFAULT_GALLERY_SETTINGS: GalleryCollectionSettings = {
  polaroidGalleryTitle: "Our Polaroid Memories",
  loveNotesTitle: "LOVE NOTES — A LITTLE MORE THAN LOVE",
  chaosMoodboardTitle: "my favourite chaos.",
  eyesMoonlightTitle: "The Eyes I Could Write About Forever",
  littlePrachiTitle: "Little Prachi",
  unfinishedSayingsTitle: "THE THINGS I NEVER FINISH SAYING",
  layoutMode: "grid",
  featuredPolaroidId: "photo-silver-wide",
  showLoveNotes: true,
  showEyesMoonlight: true,
  showLittlePrachi: true,
  showChaosMoodboard: true,
  showUnfinishedQuotes: true,
  showArtworkReferences: true,
};
