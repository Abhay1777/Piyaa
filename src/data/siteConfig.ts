import { withBasePath } from "@/utils/assetPath";

export const siteConfig = {
  siteTitle: "For My Piyaa 🤍",
  siteDescription: "A handcrafted little universe made with love for Priyaa.",
  navBrand: "For Piyaa",
  recipientName: "Priyaa",
  recipientNickname: "Piyaa",
  recipientHeroName: "Piyaaa",
  creatorName: "Abhay",
  themeTitle: "You Are The Light",
  constellationWord: "PIYAA",

  assets: {
    catGif: withBasePath("/cat.gif"),
    photo: withBasePath("/images/bluep.webp"),
    revealCutout: withBasePath("/images/bluep.png"),
    revealLittlePink: withBasePath("/images/littlepink.webp"),
    revealSaree: withBasePath("/images/saree.webp"),
    revealPink: withBasePath("/images/pink.webp"),
    revealTogether: withBasePath("/images/together.webp"),
    mobileVideo: withBasePath("/videos/birthday-mobile.mp4"),
    video: withBasePath("/videos/birthday.mp4"),
    videoPoster: withBasePath("/images/video-cover.jpg"),
    music: withBasePath("/audio/music.mp3"),
  },

  navItems: [
    { id: "birthday", label: "Happy Birthday", shortLabel: "Birthday", href: "/" },
    { id: "surprise", label: "A Surprise", shortLabel: "Surprise", href: "/surprise" },
    { id: "message", label: "My Message", shortLabel: "Message", href: "/my-message" },
    { id: "letter", label: "One Last Thing", shortLabel: "Letter", href: "/one-last-thing" },
  ] as const,

  lockedMessage:
    "Areyyy Piyaa, itni bhi kya jaldi hai? 😂\nPehle surprise toh dekh lo!",
  lockedLetterMessage:
    "Areyyy Piyaa, pehle saare message cards toh padh lo! 😂\nPhir milega aakhri khat. 💌",

  intro: {
    lines: [
      "Hey Piyaa...",
      "I made something for you.",
      "Just a little something,\nfor someone who means a lot to me. 🤍",
    ],
    cta: "Open Your Gift 🎁",
    skipLabel: "Skip intro",
  },

  hero: {
    headingPrefix: "Happy Birthday,",
    headingName: "Piyaaa!",
    headingHeart: "🤍",
    subtitle:
      "Today, the universe celebrates someone\nwho makes it a little brighter.",
    photoCaption: "My favourite human ✨",
    photoAlt: "Priyaa",
    missingPhotoHint: "Waiting for her favourite smile",
  },

  cake: {
    heading: "Wait... pehle wish toh maang lo! 🎂",
    instruction: "Close your eyes, make a wish,\nand tap the candles.",
    afterWish: "I hope whatever you wished for\nfinds its way to you. 🤍",
    cta: "Okay, where's my gift? 👀",
    relightLabel: "Light candles again",
  },

  video: {
    heading: "This one's just for you.",
    subtitle: "Headphones recommended. 🎧",
    missingTitle: "Your birthday video goes here",
    missingBody:
      "Place your video at public/videos/birthday.mp4 (and optional cover at public/images/video-cover.jpg).",
    missingNote: "Development placeholder — preview unlock is only shown when no video file exists.",
    afterEndedText: "There's still something\nI wanted to tell you...",
    afterEndedCta: "Read What I Couldn't Say 🤍",
  },

  catMessages: [
    "Happy Birthday Piyaa! 🥳",
    "Party kab de rahi hai? 👀",
    "Abhay ne bohot mehnat ki hai 😂",
    "Smile kar naaaa!",
    "Aage aur bhi hai madam!",
    "Kitni baar dekhogi mujhe? 😂",
    "Main bhi invitation ka wait kar raha hu.",
    "Birthday girl spotted! 🐾",
    "Tu cake kha, main dance karta hu!",
  ],

  easterEggs: {
    moon: "Chaand ko kya dekh rahi hai?\nMirror dekh le. 😂🤍",
    cat: "Bas kar Piyaa, thak gaya main dance karke! 😭",
    brightStar:
      "Some people make ordinary days special.\nYou're one of them.",
    signature:
      "Yes, I actually made all this for you.\nAnd yes, it was worth it. 🤍",
  },

  storageKey: "for-my-piyaa-progress-v1",
  musicPrefKey: "for-my-piyaa-music-pref-v1",
};

export type NavId = (typeof siteConfig.navItems)[number]["id"];
