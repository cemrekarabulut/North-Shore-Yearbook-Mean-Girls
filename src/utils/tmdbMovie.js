// TMDB dates refer to individual countries. Use the US theatrical release on the ticket.
export const MOVIE_ID = 10625
const US_RELEASE = '2004-04-30'
const groups = [
  ['Director', ['Director']],
  ['Writer', ['Screenplay', 'Writer']],
  ['Producer', ['Producer']],
  ['Composer', ['Original Music Composer']],
]

export function pickCrew(crew = []) {
  return groups.flatMap(([role, jobs]) => {
    const people = crew.filter((person) => jobs.includes(person.job))
    return [
      ...new Set(people.map((person) => person.name).filter(Boolean)),
    ].map((name) => ({ role, name }))
  })
}

export function formatRuntime(minutes) {
  if (!Number.isInteger(minutes) || minutes < 1) return 'Runtime unavailable'
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return [hours && hours + 'h', rest && rest + 'm'].filter(Boolean).join(' ')
}

export function buildImageUrl(
  configuration,
  path,
  size = 'original',
  type = 'backdrop',
) {
  if (!/^\/[\w.-]+\.(jpg|jpeg|png|webp)$/i.test(path || '')) return ''
  const base = configuration?.secure_base_url
  const sizes = configuration?.[type + '_sizes'] || []
  if (!base?.startsWith('https://') || !sizes.length) return ''
  // Poster, backdrop and logo configurations advertise different pixel widths.
  const requested = Number(String(size).replace(/^w/, ''))
  const larger = sizes
    .filter((item) => /^w\d+$/.test(item))
    .sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)))
    .find((item) => Number(item.slice(1)) >= requested)
  const available = sizes.includes(size) ? size : larger || sizes.at(-1)
  return base.replace(/\/$/, '') + '/' + available + path
}

export function imageSrcSet(configuration, image) {
  if (!image) return ''
  const sizes = configuration?.[image.type + '_sizes'] || []
  return sizes
    .filter(
      (size) =>
        size === 'original' ||
        (/^w\d+$/.test(size) && Number(size.slice(1)) < image.width),
    )
    .map((size) => {
      const url = buildImageUrl(configuration, image.path, size, image.type)
      const width = size === 'original' ? image.width : size.slice(1)
      return url && url + ' ' + width + 'w'
    })
    .filter(Boolean)
    .join(', ')
}

export function sortImages(images, sort = 'best') {
  return [...images].sort((a, b) => {
    if (sort === 'newest' && a.firstSeen !== b.firstSeen)
      return b.firstSeen - a.firstSeen
    return (
      b.rating - a.rating || b.votes - a.votes || a.path.localeCompare(b.path)
    )
  })
}

export function pickBackdrops(images) {
  return sortImages(
    images.filter(
      (i) => i.type === 'backdrop' && !i.language && i.width >= 1280,
    ),
  )
}

export function groupProviders(providers, country) {
  const local = providers?.[country] || {}
  function read(keys) {
    const unique = new Map()
    for (const key of keys) {
      for (const p of local[key] || []) {
        if (p.provider_name && !unique.has(p.provider_id)) {
          unique.set(p.provider_id, {
            id: p.provider_id,
            name: p.provider_name,
            logoPath: p.logo_path,
          })
        }
      }
    }
    return [...unique.values()]
  }
  return {
    link: local.link || '',
    stream: read(['flatrate', 'free', 'ads']),
    rent: read(['rent']),
    buy: read(['buy']),
  }
}

function pickTrailer(videos) {
  const eligible = videos.filter(
    (v) =>
      v.site === 'YouTube' &&
      ['Trailer', 'Teaser'].includes(v.type) &&
      /^[\w-]{11}$/.test(v.key),
  )
  function score(v) {
    return (
      Number(v.type === 'Trailer') * 4 +
      Number(v.official === true) * 2 +
      Number(v.iso_639_1 === 'en')
    )
  }
  const best = eligible.sort((a, b) => score(b) - score(a))[0]
  return best ? { key: best.key, name: best.name || best.type } : null
}

export function normalizeMovie(
  raw,
  configuration,
  timestamp,
  previousImages = [],
) {
  const releases =
    raw.release_dates?.results?.find((r) => r.iso_3166_1 === 'US')
      ?.release_dates || []
  const theatrical = releases.find(
    (r) => r.type === 3 && r.release_date?.startsWith(US_RELEASE),
  )
  const crew = pickCrew(raw.credits?.crew)
  if (
    raw.id !== MOVIE_ID ||
    raw.original_title !== 'Mean Girls' ||
    raw.runtime !== 97 ||
    (!theatrical && raw.release_date !== US_RELEASE) ||
    !crew.some((p) => p.role === 'Director' && p.name === 'Mark Waters')
  ) {
    throw Error('The record could not be verified as the 2004 film.')
  }
  // The images endpoint has no upload date. Preserve when this browser first saw each file.
  const known = new Map(previousImages.map((i) => [i.path, i.firstSeen]))
  const images = ['poster', 'backdrop'].flatMap((type) =>
    (raw.images?.[type + 's'] || [])
      .filter((i) => i.width > 0 && i.height > 0 && i.file_path)
      .map((i) => ({
        type,
        path: i.file_path,
        width: i.width,
        height: i.height,
        language: i.iso_639_1 || null,
        rating: i.vote_average || 0,
        votes: i.vote_count || 0,
        firstSeen: known.get(i.file_path) ?? timestamp,
      })),
  )
  return {
    id: MOVIE_ID,
    title: raw.title || raw.original_title,
    tagline: raw.tagline || '',
    releaseDate: US_RELEASE,
    runtime: raw.runtime,
    genres: (raw.genres || []).map((g) => g.name),
    certification:
      theatrical?.certification ||
      releases.find((r) => r.certification)?.certification ||
      '',
    rating: raw.vote_count > 0 ? raw.vote_average : null,
    posterPath: raw.poster_path || '',
    trailer: pickTrailer(raw.videos?.results || []),
    crew,
    providers: raw['watch/providers']?.results || {},
    images,
    configuration,
  }
}
