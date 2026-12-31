/* All page copy lives here, so wording can change without touching components. */

export const site = {
  name: 'Midnight 2027',
  tagline: 'Made with love',
  topId: 'top',
  // The public address, set in .env. Local copies without one use their own address.
  url: import.meta.env.VITE_SITE_URL || window.location.origin,
}

export const navigation = [
  { id: 'before', label: 'Before' },
  { id: 'midnight', label: 'Midnight' },
  { id: 'after', label: 'After' },
]

export const hero = {
  titleLines: ['A new year.', 'A new beginning.'],
  intro: 'A little happiness, a little magic, and a surprise made just for you.',
  action: { label: 'Create Your Surprise', target: 'create' },
  note: 'Your special moment starts here.',
  scrollLabel: 'Scroll',
  dialLabel: 'A clock face at one minute to midnight, with 2027 where the twelve should be.',
}

export const create = {
  title: "Let's make this personal",
  intro: "Every celebration is special. Let's create one just for you.",
  name: {
    label: 'What should we call you?',
    placeholder: 'Enter your beautiful name...',
    missing: 'Please enter your name, so we know who the invitation is for.',
    limit: 'That is the longest name the invitation can hold.',
  },
  country: {
    label: 'Where are you celebrating?',
    panelLabel: 'Choose your country',
    searchLabel: 'Search countries',
    closeLabel: 'Close country list',
    countLabel: (count) => (count === 1 ? '1 country' : `${count} countries`),
    noneLabel: (query) => `No country matches "${query}". Try another spelling.`,
  },
  action: 'Reveal My Surprise',
  envelope: {
    to: 'For',
    nobody: 'someone wonderful',
    postmark: ['31 DEC', '2026'],
    stamp: '2027',
  },
}

/* The full-screen reveal. Greetings that mention the country are in greetings.js. */
export const celebration = {
  regionLabel: 'Your New Year surprise',
  opening: 'Something magical is coming...',
  ready: (name) => `Get ready, ${name}`,
  count: [3, 2, 1],
  momentLabel: 'This moment is for you',
  skip: 'Skip intro',
  title: ['Happy', 'New', 'Year'],
  year: '2027!',
  dear: (name) => `Dear ${name},`,
  wishes: 'Sending warm wishes all the way to',
  openLetter: 'Read your letter',
  more: 'More Fireworks!',
  hint: 'Tap anywhere to light up the sky.',
  letter: [
    'A brand-new year is here, and so are 365 new opportunities to smile, dream and make beautiful memories!',
    'May 2027 surprise you with happiness when you least expect it, bring your dreams closer to reality, fill your days with laughter and surround you with people who make life wonderful.',
    'May every challenge make you stronger, every little victory make you smile and every new morning remind you that amazing things are possible.',
    'Never stop dreaming. Never stop smiling. Keep shining!',
  ],
  closing: 'Your best chapter starts now.',
  again: 'Celebrate Again',
  againStatus: (name) => `Happy New Year, ${name}!`,
  share: 'Share My Wishes',
  another: 'Create Another Surprise',
}

export const card = {
  title: 'A card to keep, and to send',
  intro: 'Your greeting, ready to save or share. Choose the design that feels like you.',
  designLabel: 'Card design',
  designs: { gold: 'Midnight Gold', colorful: 'Colorful Celebration', minimal: 'Elegant Minimal' },

  brand: 'MIDNIGHT 2027',
  heading: 'HAPPY NEW YEAR',
  year: '2027',
  dear: (name) => `Dear ${name},`,
  message: 'May 2027 bring you endless happiness, exciting opportunities, good health and beautiful memories.',
  closing: 'Wishing you and your loved ones a spectacular New Year!',

  greeting: 'Happy New Year 2027!',
  from: 'With warm wishes from',
  invite: 'Open your own New Year surprise:',

  download: 'Download My Greeting Card',
  preparing: 'Preparing your card...',
  share: 'Share My Card',
  whatsapp: 'Send on WhatsApp',
  copyWishes: 'Copy My New Year Wishes',
  copyLink: 'Copy Website Link',
  back: 'Back to the Celebration',

  downloaded: 'Your greeting card has been downloaded.',
  // Browsers built into apps such as Instagram often block downloads without saying so.
  downloadedInApp: 'If the card did not save, open this page in your phone\'s browser and try again.',
  downloadFailed: 'The card could not be created. Please try again.',
  shared: 'Your card is on its way.',
  sharedWithoutImage: 'This browser shares text only. Download your card to send the picture too.',
  shareUnsupported: 'This browser cannot share pictures. Download your card, then attach it in any app.',
  shareFailed: 'Sharing did not work. Download your card and attach it instead.',
  wishesCopied: 'Your New Year wishes are copied. Paste them anywhere.',
  linkCopied: 'The website link is copied.',
  copyFailed: 'Copying is blocked in this browser.',
}

export const controls = {
  regionLabel: 'Sound and effects',
  settings: 'Sound and effects settings',
  withSound: 'Play with sound',
  resume: 'Tap to start the sound',
  music: 'Music',
  soundEffects: 'Firework sounds',
  allSound: 'All sound',
  volume: 'Volume',
  visuals: 'Fireworks and confetti',
}

export const before = {
  time: '11:00 pm',
  title: 'One hour left of 2026.',
  intro: 'Long enough to do something with it. Three suggestions, none of them resolutions.',
  suggestions: [
    {
      title: 'Call someone.',
      detail: 'The one you kept meaning to ring back. They are awake tonight too.',
    },
    {
      title: 'Name the good part.',
      detail: 'There was at least one. Say it out loud before the year closes over it.',
    },
    {
      title: 'Leave the list.',
      detail: 'Whatever is still unfinished at eleven can stay in 2026.',
    },
  ],
}

export const midnight = {
  time: '12:00 am',
  title: 'Ten seconds, counted badly, by everyone at once.',
  countLabel: 'Counting down from ten to one',
  count: [10, 9, 8, 7, 6, 5, 4, 3, 2, 1],
  intro: 'Somebody always starts too early. Join in anyway.',
}

export const after = {
  time: '12:01 am',
  title: 'Then it goes quiet, and the year is new.',
  intro:
    'The fireworks thin out and the glasses go in the sink. Outside there is a whole year that nobody has used yet.',
  action: { label: 'Back to the start', target: site.topId },
}

/* Only shown if something breaks. */
export const errorScreen = {
  title: 'The lights flickered.',
  intro: 'Something went wrong on this page. Start again and your surprise will be ready in a moment.',
  action: 'Start Again',
}

export const footer = {
  note: 'Made for the night of 31 December 2026.',
}
