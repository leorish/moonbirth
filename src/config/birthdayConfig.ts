// ============================================================================
// PRACHI'S 16TH BIRTHDAY SCRAPBOOK — CENTRAL CONFIGURATION
// ============================================================================
// Everything personalizable across the Cherry-Blossom Prologue, Flower
// Companion, and all 10 scrapbook screens lives right here.
// Replace empty photo `src` fields with "/photos/your-image.jpg" or URLs.
// ============================================================================

import {
  DEFAULT_GALLERY_SETTINGS,
  EditableQuote,
  GalleryCollectionSettings,
  ORIGINAL_QUOTES_10,
  PERSONAL_PHOTOS,
  REFERENCE_IMAGE_MESSAGES,
  ReferenceImageMessage,
  THINGS_I_NEVER_FINISH_SAYING,
} from "./loveNotesData";

export type PhotoMotif = "heart" | "flower" | "stars" | "camera" | "film" | "letter";
export type PhotoAspectMode = "portrait" | "landscape" | "square";
export type PhotoTapeStyle = "masking" | "gold" | "blush" | "clip" | "none";

export type FlowerMood =
  | "idle"
  | "happy"
  | "shy"
  | "surprised"
  | "laughing"
  | "dramatic"
  | "excited"
  | "sleeping"
  | "emotional";

export type FlowerEventType =
  | "WEBSITE_OPENED"
  | "FLOWER_TAPPED"
  | "FLOWER_WATERED"
  | "FLOWER_COMPLIMENTED"
  | "ENVELOPE_OPENED"
  | "LOCKET_OPENED"
  | "PHOTO_VIEWED"
  | "SECRET_FOUND"
  | "MEMORY_DISCOVERED"
  | "JAR_NOTE_OPENED"
  | "GAME_COMPLETED"
  | "BOUQUET_COMPLETED"
  | "SCRATCH_CARD_REVEALED"
  | "PHOTO_BOOTH_OPENED"
  | "BIRTHDAY_CAKE_OPENED"
  | "CANDLES_BLOWN"
  | "FINALE_STARTED";

export interface PhotoItem {
  id: string;
  label: string;
  src: string; // e.g. "/photos/memory-1.jpg" — leave "" for vintage art card placeholder
  caption: string;
  backNote: string; // Handwritten note shown when flipping the Polaroid!
  dateLabel?: string; // Optional real date (never auto-invented if omitted)
  locationOrTitle?: string;
  motif?: PhotoMotif;
  rotation?: number;
  aspectMode?: PhotoAspectMode;
  objectFit?: "cover" | "contain";
  objectPosition?: string;
  paperColor?: string;
  tapeStyle?: PhotoTapeStyle;
  hasHeartDoodle?: boolean;
  hasRibbon?: boolean;
  quoteId?: string;
  order?: number;
  shadowIntensity?: "soft" | "medium" | "deep";
  borderThickness?: "thin" | "classic" | "wide";
}

export interface TimelineMemory {
  id: string;
  photoId: string;
  title: string;
  caption: string;
  date?: string;
  location?: string;
}

export interface FlowerDialogueLine {
  id: string;
  text: string;
  mood: FlowerMood;
}

export interface FlowerMiniChoice {
  label: string;
  reply: string;
  mood: FlowerMood;
  sticker?: string;
  unlockNote?: string;
}

export interface FlowerMiniConversation {
  id: string;
  prompt: string;
  mood: FlowerMood;
  choices: FlowerMiniChoice[];
}

export interface FlowerComplimentOption {
  choice: string;
  reply: string;
  mood: FlowerMood;
}

export type BudSurpriseType =
  | "compliment"
  | "funny"
  | "heart"
  | "handwritten"
  | "photo"
  | "question"
  | "sweet"
  | "locket"
  | "butterfly"
  | "sticker"
  | "caption"
  | "postcard"
  | "gift"
  | "sparkle"
  | "voiceInvite"
  | "cardReveal";

export interface FlowerBudSurprise {
  id: string;
  index: number;
  title: string;
  type: BudSurpriseType;
  message: string;
  detail?: string;
  photoId?: string;
}

export interface TwoTruthsRound {
  id: string;
  prompt: string;
  statements: [string, string, string];
  lieIndex: number;
  reactionCorrect: string;
  reactionWrong: string;
}

export interface GramophoneMusicConfig {
  songTitle: string;
  songArtist: string;
  youtubeVideoId: string;
  youtubeUrl: string;
  primaryButtonText: string;
  personalNote: string;
  personalNoteSubline: string;
  whyThisSongLabel: string;
  whyThisSongMessage: string;
  enableVinylAnimation: boolean;
  enableFlowerReaction: boolean;
  enableSongNote: boolean;
}

export interface BirthdayConfig {
  girlName: string;
  birthday: string; // ISO date/time in birthdayTimezone
  birthdayTimezone: string;
  yourName: string;
  introHeading: string;
  letterText: string[];
  postcardQuote: string;
  herPhoto: PhotoItem;
  mePhoto: PhotoItem;
  photos: PhotoItem[];
  photoCaptions: Record<string, string>;
  photoBoothStrip: PhotoItem[];
  bouquetMessages: string[];
  whyILoveYou: string[];
  envelopeNote: string;
  gramophoneNote: string;
  reasons16: string[];
  scratchCardMessage: string;
  memoryTimeline: TimelineMemory[];
  hiddenMessages: {
    letterHeart: string;
    frameStar: string;
    bouquetRibbon: string;
    locketsBothOpen: string;
    butterflySecret: string;
  };
  pinnedNote: string;
  songNote: string;
  voiceMessageUrl: string;
  bgMusic: string;
  youtubeId: string;
  finalWish: string;

  // Flower Companion & Blooming Branch Personalization
  flowerDialogue: Record<FlowerEventType, FlowerDialogueLine[]>;
  flowerMiniConversations: FlowerMiniConversation[];
  flowerCompliments: FlowerComplimentOption[];
  flowerSecrets: {
    tickleFirst: string;
    tickleRepeat: string;
    tickleTooMuch: string;
    loveComplete: string;
    hiddenDiscoveredIntro: string;
    butterflyHint: string;
  };
  flowerBloomMessages: FlowerBudSurprise[];
  twoTruthsRounds: TwoTruthsRound[];

  // Feature toggles
  enableCake: boolean;
  enableMemoryTimeline: boolean;
  enableScratchCard: boolean;
  enableSecretJar: boolean;
  enableDownloadableCard: boolean;
  enableProgressSaving: boolean;
  enableMotionEffects: boolean;
  enableFlowerCompanion: boolean;
  enableFlowerGame: boolean;
  enableHiddenHearts: boolean;
  enableCuteExpressions: boolean;

  // Upgraded Love Notes, Quotes & Editorial Gallery Collections
  originalQuotes: EditableQuote[];
  referenceMessages: ReferenceImageMessage[];
  unfinishedSayings: EditableQuote[];
  gallerySettings: GalleryCollectionSettings;

  // Our Little Gramophone — Official Song Keepsake Configuration
  gramophoneMusic: GramophoneMusicConfig;
}

export const DEFAULT_CONFIG: BirthdayConfig = {
  girlName: "Prachi",
  birthday: "2026-12-09T00:00:00",
  birthdayTimezone: "Asia/Kolkata",
  yourName: "low budget eiffel tower",
  introHeading: "Happy Birthday, My Love",

  letterText: [
    "Happy 16th Birthday, my sweetest Prachi.",
    "Every single day with you feels softer, warmer, and brighter.",
    "Your laugh is my favorite melody, and your heart is my safest home.",
    "Thank you for being so effortlessly wonderful and endlessly kind to me.",
    "I hope this little scrapbook reminds you just how deeply you are loved.",
  ],

  postcardQuote: "you gave me all the love I missed in this world",

  herPhoto: {
    id: "locket-her",
    label: "Prachi",
    src: "/photos/silver-mirror-wide.jpg",
    caption: "An entire moment, just being her.",
    backNote: "The brightest part of every single day.",
    motif: "flower",
    objectPosition: "50% 22%",
  },

  mePhoto: {
    id: "locket-me",
    label: "Little Me",
    src: "/photos/little-me.jpg",
    caption: "Always yours",
    backNote: "Cheering for you today and always.",
    motif: "heart",
    objectPosition: "50% 22%",
  },

  photos: PERSONAL_PHOTOS,

  photoCaptions: {
    "photo-little-prachi": "Before all the beautiful chapters, there was this little star.",
    "photo-chaotic-one": "The Chaotic One",
    "photo-silver-close": "Main character energy.",
    "photo-silver-wide": "An entire moment, just being her.",
    "photo-daydreamer": "The Daydreamer",
    "photo-drama-queen": "The Drama Queen",
    "photo-favourite-view": "My Favourite View",
    "photo-little-smile": "That Little Smile",
    "photo-eyes-two-panel": "The Eyes I Could Write About Forever",
    "photo-wordless": "Wordless — the gaze that turns silence into poetry.",
  },

  photoBoothStrip: [
    {
      id: "booth-1",
      label: "Just Being Her",
      src: "/photos/silver-mirror-wide.jpg",
      caption: "An entire moment, just being her.",
      backNote: "Frame one of four.",
      motif: "camera",
      objectPosition: "50% 22%",
    },
    {
      id: "booth-2",
      label: "The Daydreamer",
      src: "/photos/the-daydreamer.jpg",
      caption: "The Daydreamer",
      backNote: "Frame two of four.",
      motif: "heart",
      objectPosition: "50% 28%",
    },
    {
      id: "booth-3",
      label: "My Favourite View",
      src: "/photos/my-favourite-view.jpg",
      caption: "My Favourite View",
      backNote: "Frame three of four.",
      motif: "stars",
      objectPosition: "50% 30%",
    },
    {
      id: "booth-4",
      label: "That Little Smile",
      src: "/photos/that-little-smile.jpg",
      caption: "That Little Smile",
      backNote: "Frame four of four.",
      motif: "flower",
      objectPosition: "50% 25%",
    },
  ],

  bouquetMessages: [
    "Thank you for loving me",
    "I love you so much",
    "I'm happiest when it's you",
    "You feel like home",
    "My favorite 16-year-old star",
    "Every moment with you shines",
    "You make life so sweet",
    "Forever cheering for you",
  ],

  whyILoveYou: [
    "The way your eyes light up whenever you talk about the little things you love.",
    "How safe, understood, and genuinely happy I feel just being next to you.",
    "Your warmth, your curly crown, and the gentle way you care so deeply.",
  ],

  envelopeNote:
    "No matter how many birthdays pass, you will always be my favorite chapter to write. Happy sweet sixteen, my love.",

  gramophoneNote:
    "When you add your own voice note URL in CONFIG.voiceMessageUrl, it will play right from this brass horn.",

  reasons16: [
    "1. (Editable) Your smile instantly turns heavy days into calm ones.",
    "2. (Editable) The gentle kindness you show to everyone around you.",
    "3. (Editable) How effortlessly cute your curly hair looks every day.",
    "4. (Editable) The way you notice small details others miss.",
    "5. (Editable) Your laugh — it is honestly my favorite sound.",
    "6. (Editable) How comfortable silence feels when I'm with you.",
    "7. (Editable) Your big heart and how sincerely you care.",
    "8. (Editable) The way you make ordinary conversations unforgettable.",
    "9. (Editable) Your strength and grace whenever things get tough.",
    "10. (Editable) How you always inspire me to be a better person.",
    "11. (Editable) The sparkle in your eyes when you're excited.",
    "12. (Editable) Your sweet voice that brings instant peace.",
    "13. (Editable) How proud I am of everything you're becoming at 16.",
    "14. (Editable) The way you feel like home wherever we are.",
    "15. (Editable) Every little inside joke that only we understand.",
    "16. (Editable) Simply being you, Prachi — my favorite person.",
  ],

  scratchCardMessage:
    "Secret note: No matter where life takes us, I'm always in your corner, Prachi. 🤍",

  memoryTimeline: [
    {
      id: "tl-1",
      photoId: "p1",
      title: "First Spark",
      caption: "The moment my heart knew",
    },
    {
      id: "tl-2",
      photoId: "p3",
      title: "Midnight Talks",
      caption: "Late talks & quiet smiles",
    },
    {
      id: "tl-3",
      photoId: "p6",
      title: "Sweet Keepsakes",
      caption: "Holding onto this memory",
    },
    {
      id: "tl-4",
      photoId: "p9",
      title: "Sweet Sixteen",
      caption: "Celebrating your 16th chapter",
      date: "9 December 2026",
    },
  ],

  hiddenMessages: {
    letterHeart: "Some things are too special to fit into just one letter. 🤍",
    frameStar: "You found a hidden star — just like the way you light up my sky ✨",
    bouquetRibbon: "Every rose in this bouquet wishes you the gentlest year ahead 🌹",
    locketsBothOpen: "Two halves of one favorite story — always close to my heart ♥",
    butterflySecret: "The little pink butterfly whispered: you make every bloom brighter ✨",
  },

  pinnedNote: "Dear Prachi,\nYou're so beautiful,\nJust like this song.",

  songNote:
    "Every time this melody plays, all I can think about is you smiling.",

  voiceMessageUrl: "PASTE_VOICE_NOTE_URL",
  bgMusic: "PASTE_AUDIO_URL",
  youtubeId: "PASTE_YOUTUBE_VIDEO_ID",

  finalWish:
    "Happy 16th Birthday, Prachi! May this year wrap you in warmth, laughter, gentle dreams, and all the love you deserve. I am so lucky to call you mine.",

  // ==========================================================================
  // FLOWER COMPANION ACTION-BASED DIALOGUE (3+ varied lines per event)
  // ==========================================================================
  flowerDialogue: {
    WEBSITE_OPENED: [
      { id: "wo-1", text: "FINALLY! The birthday girl is here! 🌸", mood: "excited" },
      { id: "wo-2", text: "I've been practicing my blooming for you.", mood: "happy" },
      { id: "wo-3", text: "Careful, I dressed in my finest pale-pink petals today.", mood: "shy" },
    ],
    FLOWER_TAPPED: [
      { id: "ft-1", text: "Hey! That tickles! 🌸", mood: "laughing" },
      { id: "ft-2", text: "Careful, these petals are designer.", mood: "dramatic" },
      { id: "ft-3", text: "Okay, you're officially my favorite human.", mood: "happy" },
      { id: "ft-4", text: "That's a lot of attention for one tiny flower.", mood: "shy" },
    ],
    FLOWER_WATERED: [
      { id: "fw-1", text: "AHHH! Much better. Hydration is skincare for petals.", mood: "happy" },
      { id: "fw-2", text: "I feel expensive now.", mood: "excited" },
      { id: "fw-3", text: "Thank you, madam! My stem feels 10 years younger.", mood: "laughing" },
    ],
    FLOWER_COMPLIMENTED: [
      { id: "fc-1", text: "Not me blushing in front of the birthday girl.", mood: "shy" },
      { id: "fc-2", text: "Stop it, I'm going to bloom out of control.", mood: "excited" },
      { id: "fc-3", text: "Excuse me while I frame that compliment in gold.", mood: "happy" },
    ],
    ENVELOPE_OPENED: [
      { id: "eo-1", text: "Ooh, a wax-sealed letter! Read slowly, I'm snooping too.", mood: "excited" },
      { id: "eo-2", text: "Don't mind me, just emotionally supporting this letter.", mood: "emotional" },
      { id: "eo-3", text: "Psst... there might be a tiny heart hiding on the paper.", mood: "happy" },
    ],
    LOCKET_OPENED: [
      { id: "lo-1", text: "Not me getting emotional over here.", mood: "shy" },
      { id: "lo-2", text: "Silver lockets AND cute keepsakes? Iconic behavior.", mood: "happy" },
      { id: "lo-3", text: "My petals just softened by 200%.", mood: "emotional" },
    ],
    PHOTO_VIEWED: [
      { id: "pv-1", text: "Awww. I'm literally blooming again.", mood: "happy" },
      { id: "pv-2", text: "Okay, this picture deserves its own museum.", mood: "excited" },
      { id: "pv-3", text: "Flip the Polaroid! There's a note tucked on the back.", mood: "surprised" },
    ],
    SECRET_FOUND: [
      { id: "sf-1", text: "You found it! I was supposed to keep that a secret.", mood: "surprised" },
      { id: "sf-2", text: "Look at you being a certified scrapbook detective!", mood: "excited" },
      { id: "sf-3", text: "Okay, nothing gets past you, Prachi!", mood: "laughing" },
    ],
    MEMORY_DISCOVERED: [
      { id: "md-1", text: "Every keepsake you open makes me bloom a tiny bit brighter.", mood: "happy" },
      { id: "md-2", text: "Wait, that keepsake is adorable!", mood: "excited" },
      { id: "md-3", text: "My favorite part? Watching you smile at these.", mood: "emotional" },
    ],
    JAR_NOTE_OPENED: [
      { id: "jn-1", text: "Sixteen reasons? Honestly, I could give you seventeen.", mood: "laughing" },
      { id: "jn-2", text: "Each paper slip in that jar was folded with extra love.", mood: "emotional" },
      { id: "jn-3", text: "Wait... save some sweetness for the rest of the scrapbook!", mood: "shy" },
    ],
    GAME_COMPLETED: [
      { id: "gc-1", text: "Congratulations! You're officially a professional flower whisperer.", mood: "excited" },
      { id: "gc-2", text: "10/10 performance, standing ovation from all five petals!", mood: "laughing" },
      { id: "gc-3", text: "Look at us thriving together.", mood: "happy" },
    ],
    BOUQUET_COMPLETED: [
      { id: "bc-1", text: "Wow. So you've replaced me with a whole bouquet?", mood: "dramatic" },
      { id: "bc-2", text: "Okay fine, those roses look pretty good next to you.", mood: "shy" },
      { id: "bc-3", text: "Remember who bloomed for you first though! 👀", mood: "laughing" },
    ],
    SCRATCH_CARD_REVEALED: [
      { id: "sc-1", text: "Gold foil cleared! Look at that hidden note.", mood: "excited" },
      { id: "sc-2", text: "I knew you couldn't resist scratching that golden heart!", mood: "laughing" },
      { id: "sc-3", text: "Sparkles approved this message.", mood: "happy" },
    ],
    PHOTO_BOOTH_OPENED: [
      { id: "pb-1", text: "Wait! Make sure my good petal is facing the camera!", mood: "surprised" },
      { id: "pb-2", text: "Strike a pose, Sweet Sixteen star!", mood: "excited" },
      { id: "pb-3", text: "Photo booth strip looking like pure vintage cinema.", mood: "happy" },
    ],
    BIRTHDAY_CAKE_OPENED: [
      { id: "ck-1", text: "WAIT. Sixteen candles? That's a lot of responsibility.", mood: "surprised" },
      { id: "ck-2", text: "Make the biggest, sweetest wish, Prachi!", mood: "happy" },
      { id: "ck-3", text: "I'm cheering for the cake, politely from a safe distance from fire.", mood: "dramatic" },
    ],
    CANDLES_BLOWN: [
      { id: "cb-1", text: "All sixteen wishes sent right into the stars! ✨", mood: "excited" },
      { id: "cb-2", text: "Happy 16th Birthday, Prachi! May every wish come true.", mood: "emotional" },
      { id: "cb-3", text: "Even my golden stamens are cheering right now.", mood: "happy" },
    ],
    FINALE_STARTED: [
      { id: "fs-1", text: "I was waiting for you... and now look how beautiful everything has become.", mood: "emotional" },
      { id: "fs-2", text: "Happy 16th Birthday, Prachi. 🤍", mood: "emotional" },
      { id: "fs-3", text: "From a tiny bud to a full blooming branch — just for you.", mood: "happy" },
    ],
  },

  // ==========================================================================
  // 18 INTERACTIVE MINI-CONVERSATIONS WHEN TAPPING THE FLOWER COMPANION
  // ==========================================================================
  flowerMiniConversations: [
    {
      id: "mc-1",
      prompt: "Prachi, can I tell you a secret?",
      mood: "excited",
      choices: [
        {
          label: "Tell me!",
          reply: "Someone made this whole little universe just to see you smile.",
          mood: "emotional",
          sticker: "💌",
        },
        {
          label: "Only if it's good",
          reply: "Excuse me, I only deliver premium secrets. Look closely at the corners of each page!",
          mood: "dramatic",
        },
      ],
    },
    {
      id: "mc-2",
      prompt: "Be honest... am I pulling off this cherry-blossom look?",
      mood: "shy",
      choices: [
        { label: "10/10 iconic", reply: "THANK YOU. I practiced for hours.", mood: "excited" },
        { label: "A tiny bit dramatic", reply: "Dramatic?! That is simply botanical charisma.", mood: "dramatic" },
      ],
    },
    {
      id: "mc-3",
      prompt: "Quick check-in: how is Sweet Sixteen feeling so far?",
      mood: "happy",
      choices: [
        { label: "Magical ✨", reply: "And we haven't even reached the best surprises yet!", mood: "excited" },
        { label: "Cozy and sweet", reply: "Just like a warm cup of tea beside your favorite memories.", mood: "emotional" },
      ],
    },
    {
      id: "mc-4",
      prompt: "I have secrets. Unfortunately, I'm terrible at keeping them.",
      mood: "laughing",
      choices: [
        { label: "Spill a clue!", reply: "Have you tapped the tiny heart on the letter or the golden star on the film strip?", mood: "surprised" },
        { label: "Keep it mysterious", reply: "Ooooh, mysterious! I respect that.", mood: "shy" },
      ],
    },
    {
      id: "mc-5",
      prompt: "Do you prefer golden hour light or midnight stargazing?",
      mood: "idle",
      choices: [
        { label: "Golden hour", reply: "Warm amber glow fits this vintage scrapbook perfectly.", mood: "happy" },
        { label: "Midnight stars", reply: "Starlight + soft pink cherry blossoms = unbeatable combo.", mood: "emotional" },
      ],
    },
    {
      id: "mc-6",
      prompt: "Wait... are you actually exploring everything?",
      mood: "surprised",
      choices: [
        { label: "Every single detail!", reply: "Low budget eiffel tower is going to be SO happy you noticed everything.", mood: "excited" },
        { label: "Taking my time", reply: "Zero rush! Everything waits softly right here for you.", mood: "happy" },
      ],
    },
    {
      id: "mc-7",
      prompt: "Which keepsake room vibe is your favorite?",
      mood: "happy",
      choices: [
        { label: "The Polaroids", reply: "Every single frame has a handwritten note waiting on the back!", mood: "excited" },
        { label: "The Music Box", reply: "A little spinning brass cylinder playing just for you.", mood: "emotional" },
      ],
    },
    {
      id: "mc-8",
      prompt: "Psst. Want to know why I stayed waiting in the dark at the start?",
      mood: "shy",
      choices: [
        { label: "Why?", reply: "Because December 9 only comes once, and 16 only happens once for Prachi.", mood: "emotional" },
        { label: "For dramatic effect?", reply: "Okay, 10% dramatic effect, 90% waiting for you. 🤍", mood: "laughing" },
      ],
    },
    {
      id: "mc-9",
      prompt: "If I had hands, I'd give you a bouquet right now.",
      mood: "happy",
      choices: [
        { label: "You ARE the flower", reply: "Wait—does that mean I'm the gift?! Stop, I'm blushing.", mood: "shy" },
        { label: "Aww, thank you!", reply: "Sending three virtual golden sparkles your way ✨", mood: "excited" },
      ],
    },
    {
      id: "mc-10",
      prompt: "Important birthday question: cake flavor preference?",
      mood: "laughing",
      choices: [
        { label: "Chocolate velvet", reply: "Rich, classic, and matches our deep burgundy aesthetic!", mood: "happy" },
        { label: "Strawberry cream", reply: "Pink & sweet, just like my cherry-blossom petals!", mood: "excited" },
      ],
    },
    {
      id: "mc-11",
      prompt: "Notice how soft the petals look when they drift?",
      mood: "idle",
      choices: [
        { label: "So peaceful", reply: "You can even dial motion to Gentle or Reduced anytime in Preferences.", mood: "happy" },
        { label: "Make more sparkle!", reply: "Poof! Extra warm glow unlocked for your day ✨", mood: "excited" },
      ],
    },
    {
      id: "mc-12",
      prompt: "Do you think the chibi couple looks cute hugging?",
      mood: "happy",
      choices: [
        { label: "Adorable!!", reply: "Tap 'One More Hug' as many times as you like — I won't tell.", mood: "laughing" },
        { label: "Super cozy", reply: "Warmest hugs for the coolest 16-year-old.", mood: "emotional" },
      ],
    },
    {
      id: "mc-13",
      prompt: "Have you tried flipping the Polaroids in Memories?",
      mood: "surprised",
      choices: [
        { label: "Yes, I read them!", reply: "Aren't the back notes the sweetest hidden layer?", mood: "happy" },
        { label: "Not yet!", reply: "Ooh, flip them! Every Polaroid hides an extra handwritten note.", mood: "excited" },
      ],
    },
    {
      id: "mc-14",
      prompt: "I'm literally blooming under pressure trying to stay adorable.",
      mood: "dramatic",
      choices: [
        { label: "You're doing great", reply: "Phew! Five petals officially relaxed.", mood: "happy" },
        { label: "Take a bow, flower", reply: "*curtsies gracefully without dropping a single petal*", mood: "laughing" },
      ],
    },
    {
      id: "mc-15",
      prompt: "Want a tiny reminder just for today?",
      mood: "emotional",
      choices: [
        { label: "Always yes", reply: "You are deeply appreciated, cherished, and celebrated — today and always.", mood: "emotional" },
        { label: "Give me a pep talk!", reply: "16 looks amazing on you already. Shine gently, Prachi!", mood: "excited" },
      ],
    },
    {
      id: "mc-16",
      prompt: "Between us... do you have a favorite flower?",
      mood: "shy",
      choices: [
        { label: "Cherry blossoms!", reply: "Correct answer! Sending eternal spring energy 🌸", mood: "excited" },
        { label: "Red lilies & roses", reply: "Vintage classics — and we have plenty of those waiting too!", mood: "happy" },
      ],
    },
  ],

  flowerCompliments: [
    {
      choice: "You're very pretty.",
      reply: "Stop it, my stamens are glowing gold from blushing! ✨",
      mood: "shy",
    },
    {
      choice: "You're a little dramatic.",
      reply: "A little?! Watch me droop dramatically and then recover with grace.",
      mood: "dramatic",
    },
    {
      choice: "Prachi is prettier.",
      reply: "Obviously. I'm not even going to argue.",
      mood: "laughing",
    },
  ],

  flowerSecrets: {
    tickleFirst: "STOPPP, I'm ticklish!",
    tickleRepeat: "Okay... maybe one more time.",
    tickleTooMuch: "You're enjoying this way too much. 😂",
    loveComplete: "Three hearts full! Secret compliment: Your smile beats every blossom in spring, Prachi. 🤍",
    hiddenDiscoveredIntro: "You found it! I was supposed to keep that a secret.",
    butterflyHint: "Tap the wandering pink butterfly 3 times to catch its secret!",
  },

  // ==========================================================================
  // 16 SECRET BLOSSOMS ON THE SIGNATURE OPENING BRANCH
  // ==========================================================================
  flowerBloomMessages: [
    {
      id: "bud-1",
      index: 0,
      title: "Bud #1 · A Cute Compliment",
      type: "compliment",
      message: "You look effortlessly radiant today, Prachi.",
      detail: "Bud #1 bloomed just to tell you that.",
    },
    {
      id: "bud-2",
      index: 1,
      title: "Bud #2 · Birthday Mood",
      type: "funny",
      message: "Sixteen officially unlocked! Warning: extra cake cravings ahead.",
      detail: "Botanical forecast: 100% chance of celebration.",
    },
    {
      id: "bud-3",
      index: 2,
      title: "Bud #3 · Tiny Heart",
      type: "heart",
      message: "A tiny floating heart tucked inside pale-pink petals ♥",
      detail: "Keep tapping buds — each one holds something new.",
    },
    {
      id: "bud-4",
      index: 3,
      title: "Bud #4 · Secret Note",
      type: "handwritten",
      message: "Little handwritten reminder: you're my favorite human to celebrate.",
      detail: "Signed with warm ink, — low budget eiffel tower",
    },
    {
      id: "bud-5",
      index: 4,
      title: "Bud #5 · Tiny Memory Frame",
      type: "photo",
      message: "A miniature memory slot waiting for one of your brightest smiles.",
      photoId: "p1",
    },
    {
      id: "bud-6",
      index: 5,
      title: "Bud #6 · Playful Question",
      type: "question",
      message: "Quick question: how did you manage to be this lovable for 16 years?",
      detail: "Wait, you don't even have to answer — just keep blooming!",
    },
    {
      id: "bud-7",
      index: 6,
      title: "Bud #7 · Sweet One-Liner",
      type: "sweet",
      message: "Some people make quiet days feel like celebrations.",
    },
    {
      id: "bud-8",
      index: 7,
      title: "Bud #8 · Spinning Locket Peek",
      type: "locket",
      message: "A tiny silver heart locket glints inside this blossom — wait till Screen 3!",
    },
    {
      id: "bud-9",
      index: 8,
      title: "Bud #9 · Pink Butterfly",
      type: "butterfly",
      message: "A soft pink butterfly brushed past this bud and left golden stardust.",
    },
    {
      id: "bud-10",
      index: 9,
      title: "Bud #10 · Vintage Sticker",
      type: "sticker",
      message: "Collector's sticker unlocked: Certified Birthday Queen ✨",
    },
    {
      id: "bud-11",
      index: 10,
      title: "Bud #11 · Photo Caption Peek",
      type: "caption",
      message: "\"The moment my heart knew\" — and 9 more Polaroids ahead!",
    },
    {
      id: "bud-12",
      index: 11,
      title: "Bud #12 · Romantic Postcard",
      type: "postcard",
      message: "\"you gave me all the love I missed in this world\"",
    },
    {
      id: "bud-13",
      index: 12,
      title: "Bud #13 · Miniature Gift Box",
      type: "gift",
      message: "Inside this tiny crimson ribbon box: endless smiles & hugs for your 16th!",
    },
    {
      id: "bud-14",
      index: 13,
      title: "Bud #14 · Golden Sparkle",
      type: "sparkle",
      message: "Look! Warm golden stamens just lit up the whole branch for you.",
    },
    {
      id: "bud-15",
      index: 14,
      title: "Bud #15 · Voice-Note Invite",
      type: "voiceInvite",
      message: "Later on Screen 6, check the brass Gramophone & Antique Music Box!",
    },
    {
      id: "bud-16",
      index: 15,
      title: "Bud #16 · The Birthday Card Key",
      type: "cardReveal",
      message: "You bloomed the final crown blossom! Your scrapbook invitation awaits below.",
    },
  ],

  // ==========================================================================
  // TWO TRUTHS AND A SILLY LIE (Editable playful rounds on Screen 7)
  // ==========================================================================
  twoTruthsRounds: [
    {
      id: "tt-1",
      prompt: "Round 1 · Spot the silly lie!",
      statements: [
        "December 9 is officially the coolest birthday on the calendar.",
        "This website has a hidden cherry-blossom branch that refuses to let you leave.",
        "There are 16 folded reasons waiting inside the vintage glass jar.",
      ],
      lieIndex: 1,
      reactionCorrect: "Bingo! Look at that detective intuition — you can skip or explore freely anytime.",
      reactionWrong: "Plot twist: that part is actually true! Look for the silly statement about trapping you 😂",
    },
    {
      id: "tt-2",
      prompt: "Round 2 · Spot the silly lie!",
      statements: [
        "Your signature sender name here is 'low budget eiffel tower'.",
        "The Flower Companion gets hilariously dramatic when you tap it nonstop.",
        "Golden stars only unlock if you solve calculus first.",
      ],
      lieIndex: 2,
      reactionCorrect: "Zero math allowed on your 16th birthday! Only stars, flowers, and smiles ✨",
      reactionWrong: "Haha! No calculus needed on December 9, promise!",
    },
    {
      id: "tt-3",
      prompt: "Round 3 · Spot the silly lie! (Editable in Config)",
      statements: [
        "Flipping a Polaroid reveals an extra handwritten note on the back.",
        "Every single blossom on the branch secretly thinks Prachi is the star of the show.",
        "The brass gramophone runs exclusively on imaginary unicorn batteries.",
      ],
      lieIndex: 2,
      reactionCorrect: "You got it! No unicorns harmed — just pure Web Audio warmth and vintage charm.",
      reactionWrong: "Wait, even the flower laughed at unicorn batteries — pick that silly one!",
    },
  ],

  enableCake: true,
  enableMemoryTimeline: true,
  enableScratchCard: true,
  enableSecretJar: true,
  enableDownloadableCard: true,
  enableProgressSaving: true,
  enableMotionEffects: true,
  enableFlowerCompanion: true,
  enableFlowerGame: true,
  enableHiddenHearts: true,
  enableCuteExpressions: true,

  originalQuotes: ORIGINAL_QUOTES_10,
  referenceMessages: REFERENCE_IMAGE_MESSAGES,
  unfinishedSayings: THINGS_I_NEVER_FINISH_SAYING,
  gallerySettings: DEFAULT_GALLERY_SETTINGS,

  gramophoneMusic: {
    songTitle: "Him & I",
    songArtist: "G-Eazy & Halsey",
    youtubeVideoId: "SA7AIQw-7Ms",
    youtubeUrl: "https://www.youtube.com/watch?v=SA7AIQw-7Ms",
    primaryButtonText: "Play Our Song ♡",
    personalNote:
      "Some songs aren't just songs. They remind you of someone special. And this one reminds me of us. 🤍",
    personalNoteSubline: "One song. A thousand little feelings.",
    whyThisSongLabel: "Why this song?",
    whyThisSongMessage:
      "Because some people make even ordinary songs feel like memories. And somehow, you do that to every little thing.",
    enableVinylAnimation: true,
    enableFlowerReaction: true,
    enableSongNote: true,
  },
};

/**
 * Validates and merges imported JSON config safely without trusting unknown fields
 */
export function validateAndMergeConfig(raw: unknown): {
  valid: boolean;
  config?: BirthdayConfig;
  error?: string;
} {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { valid: false, error: "Configuration must be a valid JSON object." };
  }
  const obj = raw as Record<string, unknown>;
  const safeString = (val: unknown, fallback: string) =>
    typeof val === "string" ? val.slice(0, 2000) : fallback;
  const safeBool = (val: unknown, fallback: boolean) =>
    typeof val === "boolean" ? val : fallback;

  const isSafeUrlOrEmpty = (val: string): boolean => {
    if (!val || val.startsWith("/") || val.startsWith("PASTE_")) return true;
    try {
      const parsed = new URL(val);
      return (
        parsed.protocol === "https:" ||
        parsed.protocol === "http:" ||
        parsed.protocol === "data:"
      );
    } catch {
      return false;
    }
  };

  const merged: BirthdayConfig = {
    ...DEFAULT_CONFIG,
    girlName: safeString(obj.girlName, DEFAULT_CONFIG.girlName),
    birthday: safeString(obj.birthday, DEFAULT_CONFIG.birthday),
    birthdayTimezone: safeString(obj.birthdayTimezone, DEFAULT_CONFIG.birthdayTimezone),
    yourName: safeString(obj.yourName, DEFAULT_CONFIG.yourName),
    introHeading: safeString(obj.introHeading, DEFAULT_CONFIG.introHeading),
    postcardQuote: safeString(obj.postcardQuote, DEFAULT_CONFIG.postcardQuote),
    envelopeNote: safeString(obj.envelopeNote, DEFAULT_CONFIG.envelopeNote),
    gramophoneNote: safeString(obj.gramophoneNote, DEFAULT_CONFIG.gramophoneNote),
    scratchCardMessage: safeString(obj.scratchCardMessage, DEFAULT_CONFIG.scratchCardMessage),
    pinnedNote: safeString(obj.pinnedNote, DEFAULT_CONFIG.pinnedNote),
    songNote: safeString(obj.songNote, DEFAULT_CONFIG.songNote),
    youtubeId: safeString(obj.youtubeId, DEFAULT_CONFIG.youtubeId),
    finalWish: safeString(obj.finalWish, DEFAULT_CONFIG.finalWish),
    voiceMessageUrl: isSafeUrlOrEmpty(
      safeString(obj.voiceMessageUrl, DEFAULT_CONFIG.voiceMessageUrl)
    )
      ? safeString(obj.voiceMessageUrl, DEFAULT_CONFIG.voiceMessageUrl)
      : DEFAULT_CONFIG.voiceMessageUrl,
    bgMusic: isSafeUrlOrEmpty(safeString(obj.bgMusic, DEFAULT_CONFIG.bgMusic))
      ? safeString(obj.bgMusic, DEFAULT_CONFIG.bgMusic)
      : DEFAULT_CONFIG.bgMusic,
    enableCake: safeBool(obj.enableCake, DEFAULT_CONFIG.enableCake),
    enableMemoryTimeline: safeBool(
      obj.enableMemoryTimeline,
      DEFAULT_CONFIG.enableMemoryTimeline
    ),
    enableScratchCard: safeBool(
      obj.enableScratchCard,
      DEFAULT_CONFIG.enableScratchCard
    ),
    enableSecretJar: safeBool(obj.enableSecretJar, DEFAULT_CONFIG.enableSecretJar),
    enableDownloadableCard: safeBool(
      obj.enableDownloadableCard,
      DEFAULT_CONFIG.enableDownloadableCard
    ),
    enableProgressSaving: safeBool(
      obj.enableProgressSaving,
      DEFAULT_CONFIG.enableProgressSaving
    ),
    enableMotionEffects: safeBool(
      obj.enableMotionEffects,
      DEFAULT_CONFIG.enableMotionEffects
    ),
    enableFlowerCompanion: safeBool(
      obj.enableFlowerCompanion,
      DEFAULT_CONFIG.enableFlowerCompanion
    ),
    enableFlowerGame: safeBool(obj.enableFlowerGame, DEFAULT_CONFIG.enableFlowerGame),
    enableHiddenHearts: safeBool(
      obj.enableHiddenHearts,
      DEFAULT_CONFIG.enableHiddenHearts
    ),
    enableCuteExpressions: safeBool(
      obj.enableCuteExpressions,
      DEFAULT_CONFIG.enableCuteExpressions
    ),
  };

  if (Array.isArray(obj.letterText) && obj.letterText.every((x) => typeof x === "string")) {
    merged.letterText = obj.letterText.slice(0, 20);
  }
  if (
    Array.isArray(obj.bouquetMessages) &&
    obj.bouquetMessages.every((x) => typeof x === "string")
  ) {
    merged.bouquetMessages = obj.bouquetMessages.slice(0, 8);
  }
  if (Array.isArray(obj.reasons16) && obj.reasons16.every((x) => typeof x === "string")) {
    merged.reasons16 = obj.reasons16.slice(0, 16);
  }
  if (Array.isArray(obj.whyILoveYou) && obj.whyILoveYou.every((x) => typeof x === "string")) {
    merged.whyILoveYou = obj.whyILoveYou.slice(0, 6);
  }

  if (Array.isArray(obj.flowerBloomMessages)) {
    const rawBuds = obj.flowerBloomMessages;
    merged.flowerBloomMessages = DEFAULT_CONFIG.flowerBloomMessages.map((def, i) => {
      const candidate = rawBuds[i];
      if (!candidate || typeof candidate !== "object") return def;
      const c = candidate as Record<string, unknown>;
      return {
        ...def,
        title: safeString(c.title, def.title),
        message: safeString(c.message, def.message),
        detail: typeof c.detail === "string" ? c.detail.slice(0, 500) : def.detail,
      };
    });
  }

  if (Array.isArray(obj.twoTruthsRounds)) {
    const validRounds = obj.twoTruthsRounds
      .filter((r): r is Record<string, unknown> => Boolean(r && typeof r === "object"))
      .slice(0, 6)
      .map((r, idx) => {
        const def = DEFAULT_CONFIG.twoTruthsRounds[idx] || DEFAULT_CONFIG.twoTruthsRounds[0];
        const st = Array.isArray(r.statements) && r.statements.length === 3 && r.statements.every((s) => typeof s === "string")
          ? ([r.statements[0], r.statements[1], r.statements[2]] as [string, string, string])
          : def.statements;
        const lieIdx =
          typeof r.lieIndex === "number" && r.lieIndex >= 0 && r.lieIndex <= 2
            ? r.lieIndex
            : def.lieIndex;
        return {
          id: safeString(r.id, `tt-${idx + 1}`),
          prompt: safeString(r.prompt, def.prompt),
          statements: st,
          lieIndex: lieIdx,
          reactionCorrect: safeString(r.reactionCorrect, def.reactionCorrect),
          reactionWrong: safeString(r.reactionWrong, def.reactionWrong),
        };
      });
    if (validRounds.length > 0) {
      merged.twoTruthsRounds = validRounds;
    }
  }

  if (obj.flowerSecrets && typeof obj.flowerSecrets === "object") {
    const fs = obj.flowerSecrets as Record<string, unknown>;
    merged.flowerSecrets = {
      tickleFirst: safeString(fs.tickleFirst, DEFAULT_CONFIG.flowerSecrets.tickleFirst),
      tickleRepeat: safeString(fs.tickleRepeat, DEFAULT_CONFIG.flowerSecrets.tickleRepeat),
      tickleTooMuch: safeString(fs.tickleTooMuch, DEFAULT_CONFIG.flowerSecrets.tickleTooMuch),
      loveComplete: safeString(fs.loveComplete, DEFAULT_CONFIG.flowerSecrets.loveComplete),
      hiddenDiscoveredIntro: safeString(
        fs.hiddenDiscoveredIntro,
        DEFAULT_CONFIG.flowerSecrets.hiddenDiscoveredIntro
      ),
      butterflyHint: safeString(fs.butterflyHint, DEFAULT_CONFIG.flowerSecrets.butterflyHint),
    };
  }

  if (obj.hiddenMessages && typeof obj.hiddenMessages === "object") {
    const hm = obj.hiddenMessages as Record<string, unknown>;
    merged.hiddenMessages = {
      letterHeart: safeString(hm.letterHeart, DEFAULT_CONFIG.hiddenMessages.letterHeart),
      frameStar: safeString(hm.frameStar, DEFAULT_CONFIG.hiddenMessages.frameStar),
      bouquetRibbon: safeString(hm.bouquetRibbon, DEFAULT_CONFIG.hiddenMessages.bouquetRibbon),
      locketsBothOpen: safeString(
        hm.locketsBothOpen,
        DEFAULT_CONFIG.hiddenMessages.locketsBothOpen
      ),
      butterflySecret: safeString(
        hm.butterflySecret,
        DEFAULT_CONFIG.hiddenMessages.butterflySecret
      ),
    };
  }

  const sanitizePhoto = (p: unknown, fallback: PhotoItem): PhotoItem => {
    if (!p || typeof p !== "object") return fallback;
    const item = p as Record<string, unknown>;
    const rawSrc = typeof item.src === "string" ? item.src : fallback.src;
    const srcCandidate = rawSrc.startsWith("data:image/")
      ? rawSrc.slice(0, 4_000_000)
      : rawSrc.slice(0, 2000);
    return {
      ...fallback,
      id: safeString(item.id, fallback.id),
      label: safeString(item.label, fallback.label),
      src: isSafeUrlOrEmpty(srcCandidate) ? srcCandidate : fallback.src,
      caption: safeString(item.caption, fallback.caption),
      backNote: safeString(item.backNote, fallback.backNote),
      dateLabel: typeof item.dateLabel === "string" ? item.dateLabel : fallback.dateLabel,
      locationOrTitle:
        typeof item.locationOrTitle === "string"
          ? item.locationOrTitle
          : fallback.locationOrTitle,
      rotation: typeof item.rotation === "number" ? item.rotation : fallback.rotation,
      aspectMode:
        item.aspectMode === "portrait" || item.aspectMode === "landscape" || item.aspectMode === "square"
          ? item.aspectMode
          : fallback.aspectMode,
      objectFit:
        item.objectFit === "cover" || item.objectFit === "contain"
          ? item.objectFit
          : fallback.objectFit,
      objectPosition:
        typeof item.objectPosition === "string" ? item.objectPosition : fallback.objectPosition,
      paperColor: typeof item.paperColor === "string" ? item.paperColor : fallback.paperColor,
      tapeStyle:
        item.tapeStyle === "masking" ||
        item.tapeStyle === "gold" ||
        item.tapeStyle === "blush" ||
        item.tapeStyle === "clip" ||
        item.tapeStyle === "none"
          ? item.tapeStyle
          : fallback.tapeStyle,
      hasHeartDoodle:
        typeof item.hasHeartDoodle === "boolean" ? item.hasHeartDoodle : fallback.hasHeartDoodle,
      hasRibbon: typeof item.hasRibbon === "boolean" ? item.hasRibbon : fallback.hasRibbon,
      quoteId: typeof item.quoteId === "string" ? item.quoteId : fallback.quoteId,
      order: typeof item.order === "number" ? item.order : fallback.order,
    };
  };

  if (obj.herPhoto) merged.herPhoto = sanitizePhoto(obj.herPhoto, DEFAULT_CONFIG.herPhoto);
  if (obj.mePhoto) merged.mePhoto = sanitizePhoto(obj.mePhoto, DEFAULT_CONFIG.mePhoto);

  if (Array.isArray(obj.photos) && obj.photos.length > 0) {
    const rawPhotos = obj.photos;
    merged.photos = rawPhotos.slice(0, 36).map((rawP, i) => {
      const def = DEFAULT_CONFIG.photos[i] || DEFAULT_CONFIG.photos[0];
      return sanitizePhoto(rawP, def);
    });
  }
  if (Array.isArray(obj.photoBoothStrip)) {
    const rawBooth = obj.photoBoothStrip;
    merged.photoBoothStrip = DEFAULT_CONFIG.photoBoothStrip.map((def, i) =>
      sanitizePhoto(rawBooth[i], def)
    );
  }

  const sanitizeQuote = (q: unknown, fallback: EditableQuote): EditableQuote => {
    if (!q || typeof q !== "object") return fallback;
    const item = q as Record<string, unknown>;
    return {
      ...fallback,
      id: safeString(item.id, fallback.id),
      numberLabel: safeString(item.numberLabel, fallback.numberLabel),
      title: safeString(item.title, fallback.title),
      originalText: safeString(item.originalText, fallback.originalText),
      editedText:
        typeof item.editedText === "string" ? item.editedText.slice(0, 2500) : fallback.editedText,
      language:
        item.language === "english" || item.language === "hinglish" || item.language === "hindi"
          ? item.language
          : fallback.language,
      screenAssignment:
        typeof item.screenAssignment === "number"
          ? Math.max(1, Math.min(10, item.screenAssignment))
          : fallback.screenAssignment,
      alignment:
        item.alignment === "left" || item.alignment === "center" || item.alignment === "right"
          ? item.alignment
          : fallback.alignment,
      fontStyle:
        item.fontStyle === "serif" ||
        item.fontStyle === "italic" ||
        item.fontStyle === "handwriting" ||
        item.fontStyle === "typewriter" ||
        item.fontStyle === "devanagari"
          ? item.fontStyle
          : fallback.fontStyle,
      paperColor: safeString(item.paperColor, fallback.paperColor),
      revealStyle:
        item.revealStyle === "fade" || item.revealStyle === "line" || item.revealStyle === "typewriter"
          ? item.revealStyle
          : fallback.revealStyle,
    };
  };

  if (Array.isArray(obj.originalQuotes) && obj.originalQuotes.length > 0) {
    merged.originalQuotes = obj.originalQuotes.slice(0, 30).map((q, i) =>
      sanitizeQuote(q, DEFAULT_CONFIG.originalQuotes[i] || DEFAULT_CONFIG.originalQuotes[0])
    );
  }

  if (Array.isArray(obj.unfinishedSayings) && obj.unfinishedSayings.length > 0) {
    merged.unfinishedSayings = obj.unfinishedSayings.slice(0, 30).map((q, i) =>
      sanitizeQuote(q, DEFAULT_CONFIG.unfinishedSayings[i] || DEFAULT_CONFIG.unfinishedSayings[0])
    );
  }

  if (Array.isArray(obj.referenceMessages) && obj.referenceMessages.length > 0) {
    const rawRefs = obj.referenceMessages;
    merged.referenceMessages = DEFAULT_CONFIG.referenceMessages.map((def, i) => {
      const candidate = rawRefs[i];
      if (!candidate || typeof candidate !== "object") return def;
      const c = candidate as Record<string, unknown>;
      return {
        ...def,
        title: safeString(c.title, def.title),
        editedText: typeof c.editedText === "string" ? c.editedText.slice(0, 2500) : def.editedText,
      };
    });
  }

  if (obj.gallerySettings && typeof obj.gallerySettings === "object") {
    const gs = obj.gallerySettings as Record<string, unknown>;
    merged.gallerySettings = {
      polaroidGalleryTitle: safeString(
        gs.polaroidGalleryTitle,
        DEFAULT_CONFIG.gallerySettings.polaroidGalleryTitle
      ),
      loveNotesTitle: safeString(
        gs.loveNotesTitle,
        DEFAULT_CONFIG.gallerySettings.loveNotesTitle
      ),
      chaosMoodboardTitle: safeString(
        gs.chaosMoodboardTitle,
        DEFAULT_CONFIG.gallerySettings.chaosMoodboardTitle
      ),
      eyesMoonlightTitle: safeString(
        gs.eyesMoonlightTitle,
        DEFAULT_CONFIG.gallerySettings.eyesMoonlightTitle
      ),
      littlePrachiTitle: safeString(
        gs.littlePrachiTitle,
        DEFAULT_CONFIG.gallerySettings.littlePrachiTitle
      ),
      unfinishedSayingsTitle: safeString(
        gs.unfinishedSayingsTitle,
        DEFAULT_CONFIG.gallerySettings.unfinishedSayingsTitle
      ),
      layoutMode:
        gs.layoutMode === "grid" || gs.layoutMode === "stack" || gs.layoutMode === "editorial"
          ? gs.layoutMode
          : DEFAULT_CONFIG.gallerySettings.layoutMode,
      featuredPolaroidId: safeString(
        gs.featuredPolaroidId,
        DEFAULT_CONFIG.gallerySettings.featuredPolaroidId
      ),
      showLoveNotes: safeBool(gs.showLoveNotes, DEFAULT_CONFIG.gallerySettings.showLoveNotes),
      showEyesMoonlight: safeBool(
        gs.showEyesMoonlight,
        DEFAULT_CONFIG.gallerySettings.showEyesMoonlight
      ),
      showLittlePrachi: safeBool(
        gs.showLittlePrachi,
        DEFAULT_CONFIG.gallerySettings.showLittlePrachi
      ),
      showChaosMoodboard: safeBool(
        gs.showChaosMoodboard,
        DEFAULT_CONFIG.gallerySettings.showChaosMoodboard
      ),
      showUnfinishedQuotes: safeBool(
        gs.showUnfinishedQuotes,
        DEFAULT_CONFIG.gallerySettings.showUnfinishedQuotes
      ),
      showArtworkReferences: safeBool(
        gs.showArtworkReferences,
        DEFAULT_CONFIG.gallerySettings.showArtworkReferences
      ),
    };
  }

  if (obj.gramophoneMusic && typeof obj.gramophoneMusic === "object") {
    const gm = obj.gramophoneMusic as Record<string, unknown>;
    const ytUrl = safeString(gm.youtubeUrl, DEFAULT_CONFIG.gramophoneMusic.youtubeUrl);
    merged.gramophoneMusic = {
      songTitle: safeString(gm.songTitle, DEFAULT_CONFIG.gramophoneMusic.songTitle),
      songArtist: safeString(gm.songArtist, DEFAULT_CONFIG.gramophoneMusic.songArtist),
      youtubeVideoId: safeString(
        gm.youtubeVideoId,
        DEFAULT_CONFIG.gramophoneMusic.youtubeVideoId
      ),
      youtubeUrl: isSafeUrlOrEmpty(ytUrl)
        ? ytUrl
        : DEFAULT_CONFIG.gramophoneMusic.youtubeUrl,
      primaryButtonText: safeString(
        gm.primaryButtonText,
        DEFAULT_CONFIG.gramophoneMusic.primaryButtonText
      ),
      personalNote: safeString(gm.personalNote, DEFAULT_CONFIG.gramophoneMusic.personalNote),
      personalNoteSubline: safeString(
        gm.personalNoteSubline,
        DEFAULT_CONFIG.gramophoneMusic.personalNoteSubline
      ),
      whyThisSongLabel: safeString(
        gm.whyThisSongLabel,
        DEFAULT_CONFIG.gramophoneMusic.whyThisSongLabel
      ),
      whyThisSongMessage: safeString(
        gm.whyThisSongMessage,
        DEFAULT_CONFIG.gramophoneMusic.whyThisSongMessage
      ),
      enableVinylAnimation: safeBool(
        gm.enableVinylAnimation,
        DEFAULT_CONFIG.gramophoneMusic.enableVinylAnimation
      ),
      enableFlowerReaction: safeBool(
        gm.enableFlowerReaction,
        DEFAULT_CONFIG.gramophoneMusic.enableFlowerReaction
      ),
      enableSongNote: safeBool(
        gm.enableSongNote,
        DEFAULT_CONFIG.gramophoneMusic.enableSongNote
      ),
    };
  }

  return { valid: true, config: merged };
}
