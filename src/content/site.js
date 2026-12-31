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

/* The name input and country dropdown arrive in Phase 3. */
export const create = {
  title: 'First, who is it for?',
  intro: 'A name and a country, and the night becomes personal. The rest stays sealed until it is time.',
  status: 'This part opens soon.',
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
