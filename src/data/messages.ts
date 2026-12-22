export interface MessageCard {
  id: number;
  text: string;
  visualKey:
    | "full-moon-stars"
    | "fading-moon"
    | "tiny-star"
    | "crescent-lit"
    | "dark-moon"
    | "golden-spark"
    | "light-to-moon"
    | "stars-awaken"
    | "lit-house"
    | "warm-heart"
    | "smile-constellation"
    | "bright-star-crowd"
    | "star-center"
    | "golden-flower"
    | "twin-stars"
    | "radiant-moon";
  skyPhase: "dim" | "darkest" | "awakening" | "warm" | "radiant";
  brightness: number; // 0 to 1 for seamless background story progression
  warmth: number; // 0 to 1 for champagne gold ambient glow
  note?: string;
}

export const messageCardCopy = {
  firstCardHint: "Swipe slowly... I want you to read this. 🤍",
  endHeading: "One last thing, Piyaa...",
  endCta: "Open My Letter 💌",
  prevLabel: "Previous",
  nextLabel: "Next",
};

export const messageCards: MessageCard[] = [
  {
    id: 1,
    text: "Priya...\n\nMaine tujhe hamesha bola hai na,\nki tu chaand jaisi khoobsurat hai...",
    visualKey: "full-moon-stars",
    skyPhase: "dim",
    brightness: 0.35,
    warmth: 0.15,
    note: "Swipe slowly... I want you to read this. 🤍",
  },
  {
    id: 2,
    text: "Par sach kahu...\n\nTu chaand jaisi\nbilkul nahi hai...",
    visualKey: "fading-moon",
    skyPhase: "dim",
    brightness: 0.25,
    warmth: 0.08,
  },
  {
    id: 3,
    text: "Maalum hai kyun?",
    visualKey: "tiny-star",
    skyPhase: "darkest",
    brightness: 0.12,
    warmth: 0.04,
  },
  {
    id: 4,
    text: "Kyunki chaand ko khoobsurat\nbanane ke liye bhi\nroshni lagti hai...",
    visualKey: "crescent-lit",
    skyPhase: "darkest",
    brightness: 0.18,
    warmth: 0.12,
  },
  {
    id: 5,
    text: "Bina roshni ke toh\nchaand bhi adhura hai...",
    visualKey: "dark-moon",
    skyPhase: "darkest",
    brightness: 0.08,
    warmth: 0.02,
  },
  {
    id: 6,
    text: "Tu kaun hai,\npata hai?",
    visualKey: "golden-spark",
    skyPhase: "awakening",
    brightness: 0.28,
    warmth: 0.35,
  },
  {
    id: 7,
    text: "Tu woh roshni hai...\n\nJo chaand ko\nkhoobsurat banati hai. 🌙",
    visualKey: "light-to-moon",
    skyPhase: "awakening",
    brightness: 0.45,
    warmth: 0.45,
  },
  {
    id: 8,
    text: "Tu woh roshni hai...\n\nJo sitaaron ko\nchamkati hai. ✨",
    visualKey: "stars-awaken",
    skyPhase: "awakening",
    brightness: 0.56,
    warmth: 0.48,
  },
  {
    id: 9,
    text: "Tu woh roshni hai...\n\nJo jis ghar mein jayegi,\nwoh ghar roshan ho jayega.",
    visualKey: "lit-house",
    skyPhase: "warm",
    brightness: 0.64,
    warmth: 0.62,
  },
  {
    id: 10,
    text: "Jiske jeevan mein jayegi...\n\nUs insaan ki zindagi\nroshan ho jayegi. 🥹",
    visualKey: "warm-heart",
    skyPhase: "warm",
    brightness: 0.7,
    warmth: 0.68,
  },
  {
    id: 11,
    text: "Aur shayad tujhe khud bhi\nandaaza nahi hai...\n\nKi teri ek chhoti si smile\nkisi ka kitna bura din\nacha bana sakti hai.",
    visualKey: "smile-constellation",
    skyPhase: "warm",
    brightness: 0.76,
    warmth: 0.72,
  },
  {
    id: 12,
    text: "Kuch logon ko special banne\nke liye bohot kuch karna padta hai...\n\nAur kuch log...\n\nBas hote hi special hain.",
    visualKey: "bright-star-crowd",
    skyPhase: "warm",
    brightness: 0.82,
    warmth: 0.74,
  },
  {
    id: 13,
    text: "Aur tu...\n\nUnhi kuch logon mein se\nek hai, Priya. 🤍",
    visualKey: "star-center",
    skyPhase: "warm",
    brightness: 0.86,
    warmth: 0.78,
  },
  {
    id: 14,
    text: "Bas ek baat yaad rakhna...\n\nSabki zindagi roshan karte karte,\nkabhi apni roshni\nkam mat hone dena.",
    visualKey: "golden-flower",
    skyPhase: "radiant",
    brightness: 0.9,
    warmth: 0.86,
  },
  {
    id: 15,
    text: "Aur kabhi tujhe lage na,\nki teri roshni kam ho rahi hai...\n\nToh mujhe yaad kar lena.\n\nMain tujhe yaad dilaunga\nki tu kitni khaas hai. 🤍",
    visualKey: "twin-stars",
    skyPhase: "radiant",
    brightness: 0.94,
    warmth: 0.9,
  },
  {
    id: 16,
    text: "Chaand toh bas ek bahaana tha,\nPiyaa...\n\nMujhe toh bas tujhe\nye batana tha ki...\n\nTu kitni khoobsurat hai.\n\nSirf chehre se nahi...\n\nDil se bhi. 🤍",
    visualKey: "radiant-moon",
    skyPhase: "radiant",
    brightness: 1.0,
    warmth: 1.0,
  },
];
