import { seededRandom } from './design.js'

// One page register for both the chapter guide and the alphabetical index.
export function chapterPage(spreads, id) {
  return spreads.findIndex((spread) => spread.id === id) * 2 + 1
}

export function buildClassIndex(characters, groups, spreads) {
  return characters
    .flatMap(({ name, id }) => {
      const group = groups.find(({ members }) =>
        members.some(([slug]) => slug === id),
      )
      return group
        ? [
            {
              name,
              id,
              chapter: group.id,
              page: chapterPage(spreads, group.id),
            },
          ]
        : []
    })
    .sort((a, b) => a.name.localeCompare(b.name, 'en'))
}

export function ticketAngle(index) {
  return (
    Math.round(
      (seededRandom(Math.imul(index + 1, 2654435761))() * 4 - 2) * 10,
    ) / 10
  )
}
