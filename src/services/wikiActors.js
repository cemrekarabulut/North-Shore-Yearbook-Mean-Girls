import { commonsQuery, loadSnapshot, wikiQuery } from './wikimedia.js'
import { recordCache } from './http.js'
import {
  nameMatches,
  normalizeActorPage,
  normalizeCommonsPhoto,
} from '../utils/actors.js'

const maxAge = 30 * 60 * 1000
const byTitle = new Map()

function introQuery(titles) {
  return {
    action: 'query',
    titles,
    redirects: '1',
    prop: 'extracts|pageimages|pageprops|pageterms',
    ppprop: 'disambiguation|wikibase-shortdesc',
    wbptterms: 'description',
    exintro: '1',
    explaintext: '1',
    exsentences: '3',
    exlimit: 'max',
    piprop: 'name',
    pilicense: 'free',
  }
}

export async function findActorArticle(
  actor,
  articleTitle,
  signal,
  query = wikiQuery,
) {
  if (articleTitle) {
    const known = await query(introQuery(articleTitle), signal)
    const verified = known.query?.pages
      ?.map((page) => normalizeActorPage(page, actor, true))
      .find(Boolean)
    if (verified) return verified
  }
  const search = await query(
    {
      action: 'query',
      list: 'search',
      srsearch: actor + ' actor',
      srlimit: '6',
    },
    signal,
  )
  const candidates =
    search.query?.search
      ?.map(({ title }) => title)
      .filter((title) => nameMatches(title, actor)) ?? []
  if (!candidates.length) return null
  const result = await query(
    introQuery([...new Set(candidates)].join('|')),
    signal,
  )
  const matches =
    result.query?.pages
      ?.map((page) => normalizeActorPage(page, actor))
      .filter(Boolean) ?? []
  // If several people really have this name, a credit in this film resolves it.
  const filmMatches = matches.filter(({ extract }) =>
    /\bMean Girls\b/i.test(extract),
  )
  return filmMatches.length === 1
    ? filmMatches[0]
    : matches.length === 1
      ? matches[0]
      : null
}

function plainText(markup) {
  return new DOMParser()
    .parseFromString(markup, 'text/html')
    .body.textContent.trim()
}

async function loadPhoto(filename, signal) {
  const result = await commonsQuery(
    {
      action: 'query',
      titles: 'File:' + filename,
      prop: 'imageinfo',
      iiprop: 'url|extmetadata',
      iiurlwidth: '480',
      iiextmetadatafilter: 'Artist|LicenseShortName|LicenseUrl',
    },
    signal,
  )
  return normalizeCommonsPhoto(
    result.query?.pages?.[0]?.imageinfo?.[0],
    plainText,
  )
}

export async function loadActorDetails(
  actor,
  signal,
  force = false,
  creditTitle,
) {
  const local = await loadSnapshot('cast', signal).catch((error) => {
    if (signal.aborted) throw error
    return []
  })
  const articleTitle = nameMatches(creditTitle, actor.name)
    ? creditTitle
    : local.find((credit) => credit.title === actor.name)?.articleTitle
  const key = articleTitle || actor.name
  const saved = byTitle.get(key)
  if (!force && saved && Date.now() - saved.at < maxAge) {
    recordCache('wikimedia', '/wiki/' + key)
    return { status: 'ready', article: saved.article }
  }

  try {
    const limited = AbortSignal.any([signal, AbortSignal.timeout(7500)])
    const article = await findActorArticle(actor.name, articleTitle, limited)
    if (!article) return { status: 'missing', article: null }
    const photo = article.photoFile
      ? await loadPhoto(article.photoFile, limited).catch(() => null)
      : null
    if (signal.aborted) throw signal.reason
    const entry = { ...article, photo }
    byTitle.set(key, { at: Date.now(), article: entry })
    return { status: 'ready', article: entry }
  } catch (error) {
    if (signal.aborted) throw error
    if (saved) {
      recordCache('wikimedia', '/wiki/' + key, 'stale-cache')
      return { status: 'snapshot', article: saved.article }
    }
    return { status: 'error', article: null }
  }
}
