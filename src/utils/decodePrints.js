import manifest from '../data/film-manifest.json'
import { findPrint, printSizes, srcSet } from './film'

export function decodeChapterPrints(spread) {
  const ids = spread.media?.slice(0, 2) ?? []
  return Promise.all(
    ids.map((id) => {
      const print = findPrint(manifest, id)
      if (!print) return Promise.resolve()
      const image = new Image()
      image.sizes = printSizes
      image.srcset = srcSet(print)
      image.src = print.variants.at(-1).src
      return image.decode()
    }),
  )
}
