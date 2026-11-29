// Only the two tables with verified photos use a film still.
export const lunchTables = [
  {
    id: 'freshmen',
    name: 'Freshmen',
    emblem: '✎',
    note: 'A table on Janis’s tour.',
  },
  {
    id: 'rotc',
    name: 'ROTC guys',
    emblem: '★',
    note: 'A table on Janis’s tour.',
  },
  { id: 'preps', name: 'Preps', emblem: '◇', note: 'A table on Janis’s tour.' },
  {
    id: 'jocks',
    name: 'JV jocks',
    emblem: '⚑',
    note: 'A table on Janis’s tour.',
  },
  {
    id: 'friends',
    name: 'Janis & Damian',
    emblem: '✓',
    frame: 'map/janis-damian',
    portrait: 'janis-ian/portrait',
    note: 'Janis and Damian make room.',
    seat: true,
  },
  {
    id: 'plastics',
    name: 'The Plastics',
    emblem: '✓',
    frame: 'lunch-invite/02',
    portrait: 'regina-george/portrait',
    note: 'Regina invites Cady across the room.',
    seat: true,
  },
]

export const refusalFrames = ['01', '02', '03', '04', '06'].map(
  (id) => 'lunch-refusal/' + id,
)
