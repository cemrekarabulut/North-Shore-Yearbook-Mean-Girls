import { spreads } from './chapters'
import { preloadLeaf } from './leafLoaders'
import { spreadWorlds } from '../../design/worlds'

const warmTurns = new Map()

export function turnResources(page) {
  const spread = spreads[page - 1]
  if (!spread) return null
  if (warmTurns.has(page)) return warmTurns.get(page)
  const module = preloadLeaf(page)
  const ready = module.then(() => {
    const { display, hand, body, fallback } = spreadWorlds[spread.id].fonts
    const families = [
      ...new Set([display, hand, body, fallback].filter(Boolean)),
    ]
    const fonts = document.fonts
      ? Promise.all(
          families.map((family) =>
            document.fonts.load(`16px "${family}"`, spread.title),
          ),
        )
      : Promise.resolve()
    const prints = import('../../utils/decodePrints').then(
      ({ decodeChapterPrints }) => decodeChapterPrints(spread),
    )
    return Promise.all([fonts, prints])
  })
  const resources = { module, ready }
  warmTurns.set(page, resources)
  ready.catch((error) => {
    if (import.meta.env.DEV && location.search.includes('flipdebug=1'))
      console.debug('Flip readiness failed', spread.id, error)

    if (warmTurns.get(page) === resources) warmTurns.delete(page)
  })
  return resources
}
