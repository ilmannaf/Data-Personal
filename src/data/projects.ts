export type ProjectCard = {
  name: string
  label: string
  description: string
  details: string
  tools: string
}

export const projectCards: ProjectCard[] = [
  {
    name: 'Project title — add your work',
    label: 'Editable placeholder',
    description: 'Replace this with a real project and a one-line description of the problem it solves.',
    details:
      'Add your role, the context, key decisions, and a result you can verify. This sample text is an editable placeholder, not a claim about Ilman’s work.',
    tools: 'Add the tools and technologies you actually used.',
  },
  {
    name: 'Another project — add details',
    label: 'Editable placeholder',
    description: 'Use this space for a second portfolio project when you are ready to share it.',
    details:
      'A useful case study explains what you made, why you made it, and what you learned. Replace every sentence here before publishing.',
    tools: 'Add your tools here.',
  },
  {
    name: 'A small experiment — replace me',
    label: 'Editable placeholder',
    description: 'A home for a creative-coding experiment, prototype, or other real piece of work.',
    details: 'Add a link to a live demo or repository only when it is public and ready for visitors.',
    tools: 'Add the tools you used.',
  },
]
