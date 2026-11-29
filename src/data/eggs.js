// FETCH and OCT3 each have two ways in: the physical object and the typed code.
export const eggs = [
  {
    id: 'lipstick',
    spread: 'cover',
    label: 'Lipstick kiss mark',
    message: 'Sealed with a kiss',
  },
  {
    id: 'fetch',
    spread: 'plastics',
    label: 'Fetch doodle',
    quote: "It's not going to happen!",
  },
  {
    id: 'mouse',
    spread: 'halloween',
    label: 'Mouse ears',
    quote: "I'm a mouse, duh.",
  },
  {
    id: 'oct3',
    spread: 'aaron',
    label: 'October 3 calendar square',
    message: 'Mean Girls Day',
  },
  { id: 'limit', spread: 'faculty', label: 'Calculate equation' },
  {
    id: 'bell',
    spread: 'winter-show',
    label: 'Stage bell',
    message: 'Places, everyone!',
  },
  {
    id: 'disco',
    spread: 'spring-fling',
    label: 'Disco ball',
    message: 'Share the spotlight',
  },
  {
    id: 'chair',
    spread: 'lunch-table',
    label: 'Empty chair',
    quote: "You can't sit with us!",
  },
]

export const typedCodes = ['fetch', 'burn', 'wednesday', 'oct3']
export const secretIds = [
  ...new Set([...eggs.map(({ id }) => id), ...typedCodes]),
]
