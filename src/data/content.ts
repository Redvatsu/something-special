export type StageId =
  | 'welcome'
  | 'introduction'
  | 'appreciation'
  | 'minigame'
  | 'buildup'
  | 'proposal'
  | 'celebration';

export interface AppreciationCardItem {
  id: string;
  title: string;
  message: string;
  doodle: 'smile' | 'coffee' | 'spark' | 'chat' | 'heart';
  noteLabel: string;
  tiltClass: string;
}

export interface MiniGameOption {
  id: string;
  label: string;
  reaction: string;
}

export interface MiniGameQuestion {
  id: string;
  question: string;
  options: MiniGameOption[];
}

export const SITE_CONTENT = {
  creatorName: 'Vatsal',
  recipientName: 'Deval',
  websiteTitle: 'Somewhere Between Us',
  privacyDisclosure:
    'A tiny note: your taps and answers here are gently saved so Vatsal can see how you enjoyed this surprise.',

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
    { id: 'welcome', label: 'A Little Something' },
    { id: 'introduction', label: 'So Here’s the Thing' },
    { id: 'appreciation', label: 'Things I Adore' },
    { id: 'minigame', label: 'A Little Game' },
    { id: 'buildup', label: 'Somewhere Along the Way' },
    { id: 'proposal', label: 'One Last Question' },
    { id: 'celebration', label: 'It’s Official' },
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

  appreciation: {
    heading: 'Things I adore about you ♡',
    subtitle: 'Tap each little keepsake note to unfold it',
    cards: [
      {
        id: 'smile',
        title: 'Your smile',
        message: 'Because somehow, it makes an ordinary moment feel a little better.',
        doodle: 'smile',
        noteLabel: 'Note 01',
        tiltClass: 'md:-rotate-1',
      },
      {
        id: 'presence',
        title: 'Your presence',
        message:
          'Even the simplest conversations with you can become my favourite part of the day.',
        doodle: 'coffee',
        noteLabel: 'Note 02',
        tiltClass: 'md:rotate-1',
      },
      {
        id: 'eyes',
        title: 'Your eyes',
        message:
          "The way they light up when you're happy—it's honestly impossible not to smile back.",
        doodle: 'spark',
        noteLabel: 'Note 03',
        tiltClass: 'md:-rotate-1',
      },
      {
        id: 'talking',
        title: 'Talking to you',
        message: 'One of those things I find myself looking forward to.',
        doodle: 'chat',
        noteLabel: 'Note 04',
        tiltClass: 'md:rotate-1',
      },
      {
        id: 'just-you',
        title: 'Just you',
        message: "Honestly, I don't think I need a complicated reason.",
        doodle: 'heart',
        noteLabel: 'Note 05',
        tiltClass: 'md:rotate-0',
      },
    ] as AppreciationCardItem[],
    completionLine: "Well, I could go on... but I have something else to show you.",
    buttonText: 'Show me! ♡',
  },

  miniGame: {
    title: 'How well do you know us?',
    subtitle: 'Three quick, totally scientific questions (no wrong answers)',
    questions: [
      {
        id: 'q1-smile-phone',
        question: 'Who is more likely to randomly smile at their phone?',
        options: [
          {
            id: 'me',
            label: 'Me',
            reaction: 'Okay, I love the honesty. That makes me smile too. ♡',
          },
          {
            id: 'you',
            label: 'You',
            reaction: 'Guilty as charged... especially when your name pops up. :)',
          },
          {
            id: 'both',
            label: 'Both of us',
            reaction: 'Definitely both of us, and honestly that is my favourite part.',
          },
        ],
      },
      {
        id: 'q2-best-part',
        question: "What's the best part of talking to me?",
        options: [
          {
            id: 'random-convos',
            label: 'The random conversations',
            reaction: 'The effortless ones that somehow turn into hours. ♡',
          },
          {
            id: 'silly-jokes',
            label: 'The silly jokes',
            reaction: 'Laughing over the tiniest nonsense with you is unmatched.',
          },
          {
            id: 'little-moments',
            label: 'The little moments',
            reaction: 'Those quiet little moments always stay with me the longest.',
          },
          {
            id: 'all-of-it',
            label: 'All of it!',
            reaction: 'Right answer! Everything is better when we are talking. ♡',
          },
        ],
      },
      {
        id: 'q3-something-special',
        question: "Do you think there's something special happening here?",
        options: [
          {
            id: 'maybeee',
            label: 'Maybeee 👀',
            reaction: "Playing it cool, I see! Let's see what happens next...",
          },
          {
            id: 'i-think-so',
            label: 'I think so!',
            reaction: "I really think so too. More than a little bit. ♡",
          },
          {
            id: 'obviously',
            label: 'Obviously!',
            reaction: 'Okay, my heart just did a happy little flip reading that.',
          },
        ],
      },
    ] as MiniGameQuestion[],
    resultTitle: "Well, I think we're doing pretty well. 🤭",
    resultSubtitle: 'But I think you already know that.',
    buttonText: 'One last thing...',
  },

  buildUp: {
    lines: [
      'Somewhere along the way...',
      'Talking to you became something I look forward to.',
      'Little moments started feeling a little more special.',
      'And honestly...',
      "I don't really want this to be just another almost-something.",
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
