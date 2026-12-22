export interface QuizOption {
  id: string;
  label: string;
  text: string;
  reaction: string;
  isDodging?: boolean;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: QuizOption[];
}

export const quizData = {
  title: "Hold on, birthday girl! 👀",
  subtitle: "Your surprise is protected by\na very serious security system.",
  prompt: "Prove that you're actually Piyaa.",

  questions: [
    {
      id: "special",
      question: "Aaj duniya ki sabse special ladki kaun hai?",
      options: [
        {
          id: "A",
          label: "A",
          text: "Main",
          reaction: "Confidence dekho madam ka 😂",
        },
        {
          id: "B",
          label: "B",
          text: "Obviously main",
          reaction: "Itna self-love? Respect hai ji. 😌",
        },
        {
          id: "C",
          label: "C",
          text: "Main hi toh hu",
          reaction: "Bilkul sahi pehchana! Koi shak hi nahi tha. ✨",
        },
        {
          id: "D",
          label: "D",
          text: "All of the above",
          reaction: "Smart choice! Sabse accurate answer. 🤍",
        },
      ],
    },
    {
      id: "abhay",
      question: "Abhay kitna acha insaan hai?",
      options: [
        {
          id: "A",
          label: "A",
          text: "Bohot acha",
          reaction: "Mujhe pata hi tha! 😂",
        },
        {
          id: "B",
          label: "B",
          text: "Bohot bohot acha",
          reaction: "Mujhe pata hi tha! 😂",
        },
        {
          id: "C",
          label: "C",
          text: "Sabse acha",
          reaction: "Mujhe pata hi tha! 😂",
        },
        {
          id: "D",
          label: "D",
          text: "Bilkul nahi 😂",
          reaction: "Achaaa... yaad rakhunga ye. 🙂",
          isDodging: true,
        },
      ],
    },
  ] as QuizQuestion[],

  heartGame: {
    intro: "Last step...",
    instruction: "Catch the little heart to unlock your surprise.",
    targetCount: 3,
    skipLabel: "Skip mini-game",
    caughtMessages: [
      "Mil gaya! 1/3 ✨",
      "Ek aur! 2/3 🤍",
      "Pakad liya! 3/3 🥳",
    ],
  },

  verification: {
    lines: [
      "Identity verified ✓",
      "Cutest birthday girl detected.",
      "Unlocking something special...",
    ],
    cta: "Open My Surprise 🤍",
  },
};
