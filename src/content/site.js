/* All page copy lives here, so wording can change without touching components. */

export const site = {
  name: 'Midnight 2027',
  tagline: 'Made with love',
  topId: 'top',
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
  shareStatus: 'Sharing opens here soon.',
  another: 'Create Another Surprise',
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

export const footer = {
  note: 'Made for the night of 31 December 2026.',
}
