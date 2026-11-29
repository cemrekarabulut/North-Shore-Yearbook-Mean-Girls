import manifest from '../data/film-manifest.json'
import { findPrint, printSizes, srcSet } from './film'
import { stillLeafContent } from '../data/stillLeaves'

export async function decodeChapterPrints(spread) {
  const ids = [0, 1]
    .map((index) => stillLeafContent(spread, index).photo)
    .concat(spread.media?.slice(0, 2) ?? [])
    .filter(Boolean)
  const images = [...new Set(ids)].flatMap((id) => {
    const print = findPrint(manifest, id)
    if (!print) return []
    const image = new Image()
    image.sizes = printSizes
    image.srcset = srcSet(print)
    image.src = print.variants.at(-1).src
    return [image]
  })
  let timer
  try {
    await Promise.race([
      Promise.allSettled(images.map((image) => image.decode())),
      new Promise((resolve) => {
        timer = setTimeout(resolve, 300)
      }),
    ])
  } finally {
    clearTimeout(timer)
  }
}
