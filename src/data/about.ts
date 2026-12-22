export type AboutPhoto = {
  id: string
  src: string
  alt: string
  label: string
  caption?: string
}

export type Interest = {
  id: string
  index: string
  name: string
  note: string
  photo: AboutPhoto
}

export type JourneyEntry = {
  id: string
  index: string
  chapter: string
  title: string
  place: string
  period: string
  body: string
  details?: string
}

export const profile = {
  firstName: 'Muhammad Ilman',
  lastName: 'Nafia Nursetya',
  displayName: 'Muhammad Ilman Nafia Nursetya',
  nickname: 'Ilman',
  subtitle: 'Informatics Student · Creative Technology Enthusiast',
  location: 'Semarang, Indonesia',
  university: 'Universitas Muhammadiyah Semarang',
  program: 'Informatics',
  edition: 'Personal Profile — 01',
}

export const signature = {
  src: '/images/about/signature.png',
  alt: 'Handwritten signature of Muhammad Ilman Nafia Nursetya',
  available: false,
}

export const photos = {
  hero: {
    id: 'hero-portrait',
    src: '/images/about/hero-portrait.svg',
    alt: 'Editorial portrait placeholder for Ilman — replace with an original photograph.',
    label: 'Portrait 01',
    caption: 'Ilman, in his element',
  },
  storyWide: {
    id: 'story-01',
    src: '/images/about/story-01.svg',
    alt: 'Editorial photograph placeholder of a workspace — replace with an original photograph.',
    label: 'Story 01',
    caption: 'Notes, screens and half-finished ideas',
  },
  storyDetail: {
    id: 'story-02',
    src: '/images/about/story-02.svg',
    alt: 'Editorial photograph placeholder of process in motion — replace with an original photograph.',
    label: 'Story 02',
    caption: 'The middle of making something',
  },
  journey: {
    id: 'journey-01',
    src: '/images/about/journey-01.svg',
    alt: 'Editorial photograph placeholder for the journey section — replace with an original photograph.',
    label: 'Journey 01',
    caption: 'Still on the way',
  },
} satisfies Record<string, AboutPhoto>

export const story = {
  headingLead: 'MORE THAN',
  headingAccent: 'just a name.',
  kicker: '01 — The person',
  lead: 'I’m Muhammad Ilman Nafia Nursetya — usually just Ilman. I study Informatics at Universitas Muhammadiyah Semarang, and I’m drawn to the place where technology, design and problem-solving meet.',
  paragraphs: [
    'My curiosity moves between programming, web development and digital creativity. One day I’m untangling code, the next I’m sketching interfaces or wondering how a small idea could become something people actually use.',
    'Outside the classroom, I’ve learned from organizing with HIMAFOR and from freelance work — listening to people, shaping ideas and following a project through. I don’t have it all mapped out yet, and that’s part of what I enjoy: learning, exploring new ideas and building digital products one step at a time.',
  ],
  quote: 'I like the moment an idea stops being abstract and starts working.',
  quoteBy: 'Ilman',
}

export const interestsSection = {
  kicker: '02 — In good company',
  headingLead: 'WHAT KEEPS ME',
  headingAccent: 'curious.',
  intro: 'Six threads that run through how I learn, work and unwind.',
}

export const interests: Interest[] = [
  {
    id: 'technology',
    index: '01',
    name: 'Technology',
    note: 'The tools, systems and small wonders that shape how we live and work.',
    photo: {
      id: 'interest-technology',
      src: '/images/about/interest-technology.svg',
      alt: 'Technology interest placeholder artwork',
      label: 'Technology',
    },
  },
  {
    id: 'programming',
    index: '02',
    name: 'Programming',
    note: 'Turning logic into something useful — one problem at a time.',
    photo: {
      id: 'interest-programming',
      src: '/images/about/interest-programming.svg',
      alt: 'Programming interest placeholder artwork',
      label: 'Programming',
    },
  },
  {
    id: 'creative-development',
    index: '03',
    name: 'Creative Development',
    note: 'Where code meets craft: experiments, interfaces and ideas made tangible.',
    photo: {
      id: 'interest-creative',
      src: '/images/about/interest-creative.svg',
      alt: 'Creative development interest placeholder artwork',
      label: 'Creative Development',
    },
  },
  {
    id: 'ui-ux-design',
    index: '04',
    name: 'UI/UX Design',
    note: 'Thinking about how things feel, not just how they look.',
    photo: {
      id: 'interest-design',
      src: '/images/about/interest-design.svg',
      alt: 'UI and UX design interest placeholder artwork',
      label: 'UI/UX Design',
    },
  },
  {
    id: 'gaming',
    index: '05',
    name: 'Gaming',
    note: 'A place for play, strategy and stories — and a quiet lesson in interaction.',
    photo: {
      id: 'interest-gaming',
      src: '/images/about/interest-gaming.svg',
      alt: 'Gaming interest placeholder artwork',
      label: 'Gaming',
    },
  },
  {
    id: 'sports',
    index: '06',
    name: 'Sports',
    note: 'A way to reset, compete and stay sharp away from the screen.',
    photo: {
      id: 'interest-sports',
      src: '/images/about/interest-sports.svg',
      alt: 'Sports interest placeholder artwork',
      label: 'Sports',
    },
  },
]

export const journey = {
  kicker: '03 — The path so far',
  heading: 'MY JOURNEY',
  headingAccent: 'so far.',
  intro:
    'No grand timeline yet — just a few places, people and practices that continue to shape how I think and build.',
  entries: [
    {
      id: 'education',
      index: '01',
      chapter: 'Education',
      title: 'Informatics Student',
      place: 'Universitas Muhammadiyah Semarang',
      period: 'Dates — to be added',
      body: 'Building a foundation in computing, logic and software — learning to think in systems and solve problems step by step.',
      details: 'Cohort year & graduation timeline',
    },
    {
      id: 'learning',
      index: '02',
      chapter: 'Learning Journey',
      title: 'Oracle Academy & Self-Driven Study',
      place: 'Courses · Practice · Curiosity',
      period: 'Dates — to be added',
      body: 'Coursework and plenty of independent practice across programming, web development and design. I learn best by building, breaking and trying again.',
      details: 'Course names & dates',
    },
    {
      id: 'organization',
      index: '03',
      chapter: 'Organizational Experience',
      title: 'HIMAFOR',
      place: 'Student organization',
      period: 'Role & dates — to be added',
      body: 'Learning how teams turn plans into reality — coordination, communication and the unglamorous teamwork that makes ideas happen.',
      details: 'Role & responsibilities',
    },
    {
      id: 'freelance',
      index: '04',
      chapter: 'Freelance Experience',
      title: 'Independent Project Work',
      place: 'Freelance · Digital projects',
      period: 'Dates — to be added',
      body: 'Working with people outside the classroom on digital projects — listening first, then shaping and building. Project details will be shared when they’re ready.',
      details: 'Scope & selected work',
    },
  ] satisfies JourneyEntry[],
}

export const gallery = {
  kicker: '04 — Outside the screen',
  heading: 'A FEW',
  headingAccent: 'fragments.',
  intro:
    'Snapshots of process, places and everything in between. A growing collection — more frames to come.',
  photos: [
    {
      id: 'frame-01',
      src: '/images/about/gallery-01.svg',
      alt: 'Gallery placeholder 01 — replace with an original photograph.',
      label: 'Morning Light',
      caption: 'Before the day gets loud',
    },
    {
      id: 'frame-02',
      src: '/images/about/gallery-02.svg',
      alt: 'Gallery placeholder 02 — replace with an original photograph.',
      label: 'In Between',
      caption: 'Somewhere on the way',
    },
    {
      id: 'frame-03',
      src: '/images/about/gallery-03.svg',
      alt: 'Gallery placeholder 03 — replace with an original photograph.',
      label: 'After Hours',
      caption: 'The screen still glowing',
    },
    {
      id: 'frame-04',
      src: '/images/about/gallery-04.svg',
      alt: 'Gallery placeholder 04 — replace with an original photograph.',
      label: 'Open Road',
      caption: 'A little air, a little distance',
    },
    {
      id: 'frame-05',
      src: '/images/about/gallery-05.svg',
      alt: 'Gallery placeholder 05 — replace with an original photograph.',
      label: 'Quiet Frames',
      caption: 'Details worth keeping',
    },
    {
      id: 'frame-06',
      src: '/images/about/gallery-06.svg',
      alt: 'Gallery placeholder 06 — replace with an original photograph.',
      label: 'Afterglow',
      caption: 'End of a good day',
    },
  ] satisfies AboutPhoto[],
}

export const closing = {
  kicker: '05 — Closing note',
  headingLead: 'THIS IS JUST',
  headingAccent: 'the beginning.',
  body: 'Thanks for reading this far. There’s plenty more to learn, try and build — and the island is still growing.',
  signOff: 'See you out there.',
  backLabel: 'Back to the World',
}

export const navLinks = [
  { id: 'story', label: 'Story' },
  { id: 'interests', label: 'Interests' },
  { id: 'journey', label: 'Journey' },
  { id: 'gallery', label: 'Gallery' },
]
