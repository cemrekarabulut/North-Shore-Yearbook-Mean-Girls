// The order here is the physical order of the six spreads. Each member has one home.
export const groups = [
  {
    id: 'plastics',
    title: 'The Plastics',
    heading: 'At the table',
    subject: 'The four Plastics',
    intro:
      'Four girls walk into the cafeteria. By the time lunch is over, Cady has a new seat and a dress code.',
    marks: ['✦', '♡', '✧', '✿'],
    members: [
      [
        'regina-george',
        'Regina decides who gets an invitation.',
      ],
      [
        'gretchen-wieners',
        'Gretchen remembers the rules and keeps the secrets.',
      ],
      [
        'karen-smith',
        'Karen knows which day calls for pink.',
      ],
      [
        'cady-heron',
        'Cady learns the rules from inside the group.',
      ],
    ],
  },
  {
    id: 'art-freaks',
    title: 'The Art Freaks',
    heading: 'In the margins',
    subject: 'Janis and Damian',
    intro:
      'A hand-drawn lunch map and a running commentary. Janis and Damian give the new girl a way into North Shore.',
    marks: ['✂', '✳', '⋮', '✷'],
    members: [
      [
        'janis-ian',
        'Janis asks Cady to cross a line.',
      ],
      [
        'damian-leigh',
        'Damian watches Cady’s loyalties change.',
      ],
    ],
  },
  {
    id: 'faculty',
    title: 'The Faculty Lounge',
    heading: 'Staff room notes',
    subject: 'North Shore faculty',
    intro:
      'A classroom and a principal’s office offer two very different views of the same hallway.',
    marks: ['∑', '✓', '✎', '★'],
    members: [
      [
        'sharon-norbury',
        'Ms. Norbury sees Cady’s talent for maths.',
      ],
      [
        'ron-duvall',
        'Mr. Duvall calls the gym assembly.',
      ],
    ],
  },
  {
    id: 'george-house',
    title: 'At the George House',
    heading: 'Family album',
    subject: 'The George household',
    intro:
      'At home with the Georges, the television and the camcorder capture different sides of the family.',
    marks: ['❀', '♡', '✧', '⌁'],
    members: [
      [
        'kylie-george',
        'Kylie dances along with the television.',
      ],
      [
        'june-george',
        'June follows the winter show through her camcorder.',
      ],
    ],
  },
  {
    id: 'aaron',
    title: 'Aaron Samuels',
    heading: 'One row ahead',
    subject: 'Aaron in calculus class',
    intro:
      'A question about the date is over in seconds. Cady remembers exactly where she was sitting.',
    marks: ['π', '♡', '×', '∠'],
    members: [
      [
        'aaron-samuels',
        'Aaron shares a calculus class with Cady. Trying to win his attention pulls her further into Regina’s orbit.',
      ],
    ],
  },
  {
    id: 'the-guys',
    title: 'After the Bell',
    heading: 'Two entries, one flyer',
    subject: 'Kevin at a Mathletes event',
    intro:
      'North Shore looks different from a party and from a competition desk. Jason and Kevin get their own entries here.',
    marks: ['♫', 'Δ', '✦', '≈'],
    members: [
      [
        'jason',
        'Jason’s attention matters to Gretchen.',
      ],
      [
        'kevin-gnapoor',
        'Kevin takes the microphone at the talent show and leads the Mathletes at competition. Cady meets him on the academic side of school.',
      ],
    ],
  },
]
export function homeGroup(id) {
  return groups.find((g) => g.members.some(([slug]) => slug === id))
}
