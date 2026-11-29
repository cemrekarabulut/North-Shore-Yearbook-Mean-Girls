export function actorSlug(value) {
  return value
    .normalize('NFKD')
    .replace(/\p{Mark}/gu, '')
    .toLowerCase()
    .replace(/[^\p{Letter}\p{Number}]+/gu, '-')
    .replace(/^-|-$/g, '')
}

export function buildActorDirectory(characters) {
  const names = [...new Set(characters.map(({ actor }) => actor))].sort()
  const reserved = new Set(names.map(actorSlug))
  const used = new Set()
  return names.map((name) => {
    const base = actorSlug(name)
    let id = base
    let suffix = 2
    while (used.has(id)) {
      id = base + '-' + suffix++
      while (reserved.has(id)) id = base + '-' + suffix++
    }
    used.add(id)
    return { id, name, roles: characters.filter(({ actor }) => actor === name) }
  })
}

export function nameMatches(title, name) {
  return (
    typeof title === 'string' &&
    actorSlug(title.replace(/\s*\([^)]*\)$/, '')) === actorSlug(name)
  )
}

const actorWord = /\b(?:actor|actress|performer)\b/i
const filmTitle = /\bMean Girls\b/i

function describesActor(description) {
  return (
    actorWord.test(description) &&
    !/\b(?:fictional|character|portrayed by|played by)\b/i.test(description)
  )
}

export function verifyActor(page, actor, trusted = false) {
  if (
    !page ||
    page.missing ||
    page.invalid ||
    Object.hasOwn(page.pageprops ?? {}, 'disambiguation') ||
    !nameMatches(page.title, actor)
  )
    return false
  const description =
    page.description ||
    page.terms?.description?.[0] ||
    page.pageprops?.['wikibase-shortdesc'] ||
    ''
  const extract = page.extract || ''
  return (
    describesActor(description) ||
    filmTitle.test(extract) ||
    (trusted && describesActor(extract.split(/(?<=[.!?])\s/)[0]))
  )
}

export function wikiTitle(href) {
  try {
    if (typeof href !== 'string') return null
    const url = new URL(href, 'https://en.wikipedia.org/wiki/')
    if (
      url.hostname === 'en.wikipedia.org' &&
      url.pathname.startsWith('/wiki/')
    )
      return decodeURIComponent(url.pathname.slice(6)).replaceAll('_', ' ')
  } catch {}
  return null
}

export const articleHref = (title) =>
  'https://en.wikipedia.org/wiki/' +
  encodeURIComponent(title.replaceAll(' ', '_'))

export function normalizeActorPage(page, name, trusted = false) {
  if (!verifyActor(page, name, trusted)) return null
  return {
    title: page.title,
    url: articleHref(page.title),
    extract: typeof page.extract === 'string' ? page.extract.trim() : '',
    photoFile: typeof page.pageimage === 'string' ? page.pageimage : null,
  }
}

function mediaThumbnail(value) {
  try {
    const url = new URL(value)
    if (
      url.protocol !== 'https:' ||
      !['upload.wikimedia.org', 'thumb.wikimedia.org'].includes(url.hostname)
    )
      return null
    for (const parameter of ['utm_source', 'utm_campaign', 'utm_content'])
      url.searchParams.delete(parameter)
    return url.href
  } catch {
    return null
  }
}

export function normalizeCommonsPhoto(info, clean = (value) => value) {
  const fields = info?.extmetadata
  const source = mediaThumbnail(info?.thumburl)
  const file = info?.descriptionurl
  const author = clean(fields?.Artist?.value || '')
  const license = clean(fields?.LicenseShortName?.value || '')
  const licenseUrl = fields?.LicenseUrl?.value
  if (
    !source ||
    !/^https:\/\/commons\.wikimedia\.org\//.test(file) ||
    !author ||
    !license ||
    !/^https:\/\//.test(licenseUrl)
  )
    return null
  return {
    src: source,
    file,
    author,
    license,
    licenseUrl,
    width: info.thumbwidth,
    height: info.thumbheight,
  }
}
