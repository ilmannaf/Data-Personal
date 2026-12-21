export type StationId = 'home' | 'about' | 'skills' | 'projects' | 'experience' | 'achievements' | 'contact'

export type StationKind = 'home' | 'house' | 'lab' | 'studio' | 'grove' | 'museum' | 'tower'

export type StationFact = {
  heading: string
  note: string
}

export type Station = {
  id: StationId
  name: string
  shortName: string
  kind: StationKind
  position: { x: number; z: number }
  collisionRadius: number
  range: number
  labelHeight: number
  color: string
  tagline: string
  description: string
  facts: StationFact[]
  editable?: boolean
}

export const stations: Station[] = [
  {
    id: 'home',
    name: 'Home Island',
    shortName: 'Home',
    kind: 'home',
    position: { x: 0, z: 0 },
    collisionRadius: 1.8,
    range: 4.5,
    labelHeight: 5.1,
    color: '#e88668',
    tagline: 'A small world, built around curiosity.',
    description:
      'Hi, I’m Ilman — an Informatics student who enjoys turning ideas into thoughtful digital experiences. Wander through this little archipelago to see what I’m learning, making, and exploring.',
    facts: [
      { heading: 'Name', note: 'Muhammad Ilman Nafia Nursetya — usually called Ilman.' },
      { heading: 'Study', note: 'Informatics Student · Universitas Muhammadiyah Semarang.' },
      { heading: 'Focus', note: 'Web development, UI/UX design, technology, and creative coding.' },
    ],
  },
  {
    id: 'about',
    name: 'About House',
    shortName: 'About',
    kind: 'house',
    position: { x: -6.2, z: -3.6 },
    collisionRadius: 1.85,
    range: 3.7,
    labelHeight: 4.6,
    color: '#ef815f',
    tagline: 'The person behind the pixels.',
    description:
      'I’m an Informatics student at Universitas Muhammadiyah Semarang, drawn to the place where technology, design, and problem-solving meet. This house holds the background, study, and interests that shape how I work.',
    facts: [
      { heading: 'Education', note: 'Informatics · Universitas Muhammadiyah Semarang.' },
      { heading: 'Interests', note: 'Web development, UI/UX design, technology, and creative coding.' },
      { heading: 'Off-screen', note: 'Gaming and sports.' },
      { heading: 'Journey', note: 'Editable note — add a sentence about how you got into technology and what you want to build next.' },
    ],
  },
  {
    id: 'skills',
    name: 'Skills Lab',
    shortName: 'Skills',
    kind: 'lab',
    position: { x: -7.2, z: 4.2 },
    collisionRadius: 1.85,
    range: 3.7,
    labelHeight: 4.7,
    color: '#65c9b4',
    tagline: 'A workbench in progress.',
    description:
      'Skills are catalogued here as they’re practised. Every entry is an editable prompt rather than a verified claim — replace each one with the languages, tools, and methods you can genuinely stand behind.',
    facts: [
      { heading: 'Programming languages', note: 'Editable placeholder — add the languages you have actually used.' },
      { heading: 'Web development', note: 'Editable placeholder — add the frameworks and tools you build with.' },
      { heading: 'UI/UX design', note: 'Editable placeholder — add your design and prototyping tools.' },
      { heading: 'Tools & technology', note: 'Editable placeholder — add platforms and workflows you rely on.' },
    ],
    editable: true,
  },
  {
    id: 'projects',
    name: 'Project Zone',
    shortName: 'Projects',
    kind: 'studio',
    position: { x: 6.4, z: -4.0 },
    collisionRadius: 1.85,
    range: 3.7,
    labelHeight: 4.5,
    color: '#6f8ce6',
    tagline: 'Ideas become things you can explore.',
    description:
      'Project details weren’t supplied yet. When they’re ready, replace each placeholder showcase with real work: the problem, what you built, your contribution, and a live demo or repository link.',
    facts: [],
    editable: true,
  },
  {
    id: 'experience',
    name: 'Experience Area',
    shortName: 'Experience',
    kind: 'grove',
    position: { x: 6.8, z: 4.3 },
    collisionRadius: 1.85,
    range: 3.7,
    labelHeight: 4.4,
    color: '#a6c96a',
    tagline: 'Learning through people and practice.',
    description:
      'A trailhead for learning beyond the classroom — in organizations, freelance work, and structured courses. Add the real roles, dates, and takeaways; no specific positions are claimed here yet.',
    facts: [
      { heading: 'HIMAFOR', note: 'Organization experience — editable placeholder. Add your role, dates, and responsibilities.' },
      { heading: 'Freelance', note: 'Independent work — editable placeholder. Add the project scope, client type, and outcome.' },
      { heading: 'Oracle Academy', note: 'Learning experience — editable placeholder. Add course names, dates, and what you learned.' },
    ],
    editable: true,
  },
  {
    id: 'achievements',
    name: 'Achievement Gallery',
    shortName: 'Gallery',
    kind: 'museum',
    position: { x: 0.4, z: 9.0 },
    collisionRadius: 1.85,
    range: 3.7,
    labelHeight: 4.4,
    color: '#e0b76c',
    tagline: 'Proof, when it’s ready to be shared.',
    description:
      'Certificates and achievements haven’t been supplied yet, so the frames are waiting. Add only verified records — a title, issuer, date, and an image or public link for each one.',
    facts: [
      { heading: 'Certificate title', note: 'Editable placeholder — add the certificate name once it’s verified.' },
      { heading: 'Issuer & date', note: 'Editable placeholder — add the organization and the year.' },
      { heading: 'Image or link', note: 'Editable placeholder — attach the certificate scan or a public verification link.' },
    ],
    editable: true,
  },
  {
    id: 'contact',
    name: 'Contact Station',
    shortName: 'Contact',
    kind: 'tower',
    position: { x: 0, z: -9.1 },
    collisionRadius: 1.8,
    range: 3.8,
    labelHeight: 5.4,
    color: '#e07f9b',
    tagline: 'Let’s make something meaningful.',
    description:
      'Direct channels will light up here once they’re shared. Each channel below is an editable placeholder — add your own public contact details, and no links will appear until you do.',
    facts: [
      { heading: 'Email', note: 'Editable placeholder — add your email address.' },
      { heading: 'GitHub', note: 'Editable placeholder — add your GitHub profile URL.' },
      { heading: 'LinkedIn', note: 'Editable placeholder — add your LinkedIn profile URL.' },
      { heading: 'Instagram', note: 'Editable placeholder — add your Instagram profile URL.' },
    ],
    editable: true,
  },
]

export function getStation(id: StationId): Station {
  const station = stations.find((item) => item.id === id)
  if (!station) throw new Error(`Unknown station: ${id}`)
  return station
}
