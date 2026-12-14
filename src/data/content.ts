export type StageId =
  | 'welcome'
  | 'introduction'
  | 'appreciation'
  | 'letters'
  | 'minigame'
  | 'adventure'
  | 'buildup'
  | 'proposal'
  | 'celebration';

export type ScrapbookCardStyle = 'taped' | 'stamped' | 'lined' | 'polaroid' | 'keepsake';

export interface AppreciationCardItem {
  id: string;
  title: string;
  message: string;
  // Optional handwritten footer/placeholder for Vatsal to customize
  personalNote: string;
  doodle: 'smile' | 'coffee' | 'spark' | 'chat' | 'heart';
  noteLabel: string;
  styleVariant: ScrapbookCardStyle;
  tiltClass: string;
}

export interface LetterItem {
  id: string;
  prompt: string;
  sealColor: 'rose' | 'lavender' | 'blush';
  salutation: string;
  body: string[];
  signOff: string;
  postscript: string;
}

export interface ThisOrThatOption {
  id: string;
  label: string;
  subtitle: string;
  icon: 'moon' | 'sun' | 'coffee' | 'car' | 'spark' | 'heart' | 'smile' | 'music';
  reaction: string;
}

export interface ThisOrThatRound {
  id: string;
  prompt: string;
  left: ThisOrThatOption;
  right: ThisOrThatOption;
}

export interface AdventureOption {
  id: string;
  title: string;
  description: string;
  illustration: 'coffee' | 'sunset' | 'movie' | 'adventure';
  confirmation: string;
}

/**
 * CENTRAL EDITABLE CONTENT CONFIGURATION
 * Edit names, messages, placeholders, letters, game rounds, and date ideas here.
 */
export const SITE_CONTENT = {
  creatorName: 'Vatsal',
  recipientName: 'Deval',
  websiteTitle: 'Somewhere Between Us',
  privacyDisclosure:
    'A tiny note: your selected answers and interactions are shared with Vatsal so he can see how you enjoyed this surprise. Nothing outside this page is ever collected.',

  music: {
    audioPath: '/audio/background-music.mp3',
    defaultVolume: 0.24,
  },

  illustrations: {
    bearsStargazing: '/src/assets/images/storybook_bears_stargazing_1797260684003.jpg',
    bearsHugging: '/src/assets/images/storybook_bears_hugging_1797260685866.jpg',
    pressedFlowers: '/src/assets/images/botanical_pressed_flowers_1797260685637.jpg',
  },

  stages: [
    { id: 'welcome', label: 'Welcome' },
    { id: 'introduction', label: 'Introduction' },
    { id: 'appreciation', label: 'Things I Adore' },
    { id: 'letters', label: 'Little Letters' },
    { id: 'minigame', label: 'Our Little Game' },
    { id: 'adventure', label: 'First Adventure' },
    { id: 'buildup', label: 'Build-Up' },
    { id: 'proposal', label: 'Proposal' },
    { id: 'celebration', label: 'Celebration' },
  ] as Array<{ id: StageId; label: string }>,

  welcome: {
    kicker: 'A LITTLE SOMETHING FOR YOU',
    heading: 'Hey Deval! ♡',
    supportingText:
      "I made something for you. It's nothing too crazy... okay, maybe a little.",
    buttonText: 'Open your little surprise 💌',
    envelopeSealText: 'For Deval',
  },

  introduction: {
    heading: "Okay, so here's the thing...",
    paragraphs: [
      "I've been wanting to do something a little different for you.",
      "So instead of just saying something over text, I thought I'd make you a tiny corner of the internet.",
      'Just for you.',
      'Because why not? You deserve something special. ♡',
    ],
    handwrittenNote: "Yes, I actually made a whole website. Don't judge me. :')",
    buttonText: 'Okay, continue →',
  },

  /**
   * FEATURE 1: PERSONALISED APPRECIATION
   * Vatsal can edit any card message or personalNote placeholder below.
   */
  appreciation: {
    heading: 'Things I adore about you ♡',
    subtitle: 'Tap each little keepsake note to unfold it',
    cards: [
      {
        id: 'smile',
        title: 'Your smile',
        message: 'Because somehow, it makes an ordinary moment feel a little better.',
        personalNote: '— always brightens my whole mood',
        doodle: 'smile',
        noteLabel: 'Note 01',
        styleVariant: 'taped',
        tiltClass: 'md:-rotate-1',
      },
      {
        id: 'presence',
        title: 'Your presence',
        message:
          'Even the simplest conversations with you can become my favourite part of the day.',
        personalNote: '— [add a favourite little detail here]',
        doodle: 'coffee',
        noteLabel: 'Note 02',
        styleVariant: 'stamped',
        tiltClass: 'md:rotate-1',
      },
      {
        id: 'eyes',
        title: 'Your eyes',
        message:
          "The way they light up when you're happy—it's honestly impossible not to smile back.",
        personalNote: '— [add a sweet personal note here]',
        doodle: 'spark',
        noteLabel: 'Note 03',
        styleVariant: 'lined',
        tiltClass: 'md:-rotate-1',
      },
      {
        id: 'talking',
        title: 'Talking to you',
        message: 'One of those things I find myself looking forward to.',
        personalNote: '— [add a favourite inside joke or habit]',
        doodle: 'chat',
        noteLabel: 'Note 04',
        styleVariant: 'polaroid',
        tiltClass: 'md:rotate-1',
      },
      {
        id: 'just-you',
        title: 'Just you',
        message: "Honestly, I don't think I need a complicated reason.",
        personalNote: '— simply being yourself ♡',
        doodle: 'heart',
        noteLabel: 'Note 05',
        styleVariant: 'keepsake',
        tiltClass: 'md:rotate-0',
      },
    ] as AppreciationCardItem[],
    completionLine: "Well, I could go on... but I wrote you a few little letters too.",
    buttonText: 'Open my letters ✉️',
  },

  /**
   * FEATURE 2: INTERACTIVE LETTERS ("Open when..." envelopes)
   */
  letters: {
    heading: 'A few little letters ♡',
    subtitle: 'Pick an envelope whenever you feel like it — open all three before we move on',
    items: [
      {
        id: 'when-smiling',
        prompt: "Open when you're smiling.",
        sealColor: 'rose',
        salutation: 'Hey happy girl,',
        body: [
          "Whatever made you smile right now, I hope you hold onto that feeling for a while.",
          "Seeing you happy has a funny way of making my whole day feel lighter too.",
          'Keep smiling like that—it really suits you.',
        ],
        signOff: 'Always cheering for your happiness,',
        postscript: 'P.S. You have no idea how nice your smile looks. ♡',
      },
      {
        id: 'when-missing-me',
        prompt: 'Open when you miss me.',
        sealColor: 'lavender',
        salutation: 'Hey Deval,',
        body: [
          "If you're opening this because we haven't talked for a bit, just know I'm probably thinking about you right now too.",
          "Distance or busy days don't really change how much I enjoy having you around.",
          'Send me a tiny text—even just a random thought—and I promise I’ll be glad you did.',
        ],
        signOff: 'Right here whenever you need me,',
        postscript: 'P.S. Consider this a tiny pocket hug until next time. 🤍',
      },
      {
        id: 'when-reminder',
        prompt: 'Open when you need a little reminder.',
        sealColor: 'blush',
        salutation: 'Dear Deval,',
        body: [
          'Just in case today feels a little heavy or loud, here is your gentle reminder:',
          "You are appreciated, you are genuinely special to me, and you don't have to figure everything out all at once.",
          'Take a deep breath. You’re doing better than you think.',
        ],
        signOff: 'In your corner, always,',
        postscript: 'P.S. Talking to you makes even ordinary days feel softer. ♡',
      },
    ] as LetterItem[],
    completionLine: 'Okay, now that you have those...',
    buttonText: "Let's play a quick game →",
  },

  /**
   * FEATURE 3: PLAYFUL ROMANTIC THIS-OR-THAT MINI-GAME
   */
  miniGame: {
    title: 'Our Little Game',
    subtitle: 'Romantic This or That — pick whichever feels most like us (zero wrong answers)',
    rounds: [
      {
        id: 'r1-talks',
        prompt: 'For us, what feels sweeter?',
        left: {
          id: 'late-night-talks',
          label: 'Late-night deep talks',
          subtitle: 'Losing track of time till 2 AM',
          icon: 'moon',
          reaction: 'Late-night talks with you are genuinely my favourite kind of quiet.',
        },
        right: {
          id: 'morning-checkins',
          label: 'Sweet morning texts',
          subtitle: 'Starting the day smiling at your phone',
          icon: 'sun',
          reaction: 'Seeing a message from you first thing makes the whole morning better. ♡',
        },
      },
      {
        id: 'r2-talking-to-me',
        prompt: "What's the best part of talking to me?",
        left: {
          id: 'silly-laughs',
          label: 'Our silly jokes',
          subtitle: 'Laughing over the tiniest nonsense',
          icon: 'smile',
          reaction: 'Making you laugh is honestly an elite achievement in my book.',
        },
        right: {
          id: 'comfort-moments',
          label: 'The easy comfort',
          subtitle: 'Just talking effortlessly about anything',
          icon: 'heart',
          reaction: 'Everything feels easy and warm when we talk, and I love that. ♡',
        },
      },
      {
        id: 'r3-hangout-vibe',
        prompt: 'Ideal evening together?',
        left: {
          id: 'long-drive',
          label: 'A slow drive & playlist',
          subtitle: 'Windows down, singing our favourites',
          icon: 'car',
          reaction: 'You get full aux control—just know I am watching you smile the whole ride.',
        },
        right: {
          id: 'cozy-tea-coffee',
          label: 'Cozy corner & warm drinks',
          subtitle: 'Sitting close, talking for hours',
          icon: 'coffee',
          reaction: 'Just you, me, and nowhere we need to rush off to. Count me in.',
        },
      },
      {
        id: 'r4-something-special',
        prompt: 'Be honest with me for a second...',
        left: {
          id: 'already-special',
          label: 'This already feels special',
          subtitle: 'We both know there’s a spark here',
          icon: 'spark',
          reaction: 'Okay, my heart just did a happy little flip reading that. 🥹',
        },
        right: {
          id: 'just-getting-started',
          label: 'The best is still ahead',
          subtitle: 'So many memories waiting for us',
          icon: 'music',
          reaction: 'I couldn’t agree more—and I want to make every single one with you. ♡',
        },
      },
    ] as ThisOrThatRound[],
    resultTitle: "Well, I think we're doing pretty well. 🤭",
    resultSubtitle: 'Which brings me to an important planning question...',
    buttonText: 'Pick our first adventure →',
  },

  /**
   * FEATURE 4: OUR FIRST LITTLE ADVENTURE (Date Selection)
   */
  adventure: {
    title: 'Our First Little Adventure?',
    subtitle: 'If I get to take you out soon, which one sounds most like us?',
    options: [
      {
        id: 'coffee-date',
        title: 'Coffee date.',
        description: 'Warm cups, quiet corners, and hours of effortless conversation.',
        illustration: 'coffee',
        confirmation: 'A cozy coffee date with you sounds perfect. First round is on me. ☕♡',
      },
      {
        id: 'sunset-together',
        title: 'Sunset together.',
        description: 'Golden skies, slow walks, and watching the day fade out side by side.',
        illustration: 'sunset',
        confirmation: 'Watching a sunset together? That already sounds like a core memory. 🌅♡',
      },
      {
        id: 'cosy-movie-date',
        title: 'Cosy movie date.',
        description: 'Comfy seats, shared snacks, and stealing glances between scenes.',
        illustration: 'movie',
        confirmation: 'You pick the snacks, I’ll bring the company—best movie night ever. 🎬♡',
      },
      {
        id: 'random-adventure',
        title: 'Random adventure.',
        description: 'No strict plan—just wandering, laughing, and seeing where the day takes us.',
        illustration: 'adventure',
        confirmation: 'Spontaneous adventures with you are always the most fun. Let’s do it! ✨♡',
      },
    ] as AdventureOption[],
    buttonText: 'Continue our story ♡',
  },

  buildUp: {
    lines: [
      'Somewhere along the way...',
      'Talking to you became something I look forward to.',
      'Little moments started feeling a little more special.',
      'And honestly...',
      "I don't really want this to be just almost-something.",
    ],
    buttonText: "There's one thing left... ♡",
  },

  proposal: {
    kicker: 'ONE LAST LITTLE QUESTION...',
    mainLine: 'Deval, can I call you mine?',
    prominentPrefix: 'And maybe,',
    prominentLine: 'my girlfriend too? ❤️',
    handwrittenMarginNote: 'No pressure... well, maybe a tiny bit of hopeful excitement ♡',
    buttons: [
      {
        id: 'yes-obviously',
        label: 'YESSS, OBVIOUSLY! ♡',
      },
      {
        id: 'you-better-do',
        label: 'YOU BETTER DO!',
      },
    ],
  },

  celebration: {
    mainHeading: 'WAIT... DID YOU JUST MAKE ME THE HAPPIEST PERSON? 🥹',
    secondHeading: "IT'S OFFICIAL! ❤️",
    coupleNames: 'Vatsal ♡ Deval',
    supportingText:
      "Here's to all the little moments, silly conversations, random smiles and everything waiting for us.",
    finalHandwritten: "You're pretty special, you know that? ♡",
    replayButton: 'Replay our little story ↺',
  },
} as const;
