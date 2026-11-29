// Helpers for the Test Screening page. Kept apart from the CLI so tests can
// import them without running the suite recursively.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'

// Turns node:test events into per-file totals. Only top-level tests count.
export function summarizeEvents(events) {
  const files = new Map()
  let durationMs = 0
  for (const { type, data } of events) {
    if (type !== 'test:pass' && type !== 'test:fail') continue
    if (data.nesting !== 0 || !data.file) continue
    const name = data.file.split(/[\\/]/).pop()
    const row = files.get(name) || { file: name, total: 0, passed: 0, failed: 0, names: [], failures: [] }
    row.total++
    if (type === 'test:pass') row.passed++
    else {
      row.failed++
      row.failures.push(data.name)
    }
    row.names.push(data.name)
    files.set(name, row)
    durationMs += data.details?.duration_ms || 0
  }
  const rows = [...files.values()].sort((a, b) => a.file.localeCompare(b.file))
  const sum = (key) => rows.reduce((total, row) => total + row[key], 0)
  return {
    total: sum('total'),
    passed: sum('passed'),
    failed: sum('failed'),
    durationMs: Math.round(durationMs),
    files: rows,
  }
}

const kilobytes = (bytes) => Math.round((bytes / 1024) * 10) / 10

function sizes(path) {
  const buffer = readFileSync(path)
  return { raw: buffer.length, gzip: gzipSync(buffer).length }
}

// Reads dist/ after `vite build`. "Initial" files are the ones index.html loads
// before any chapter opens; everything else is a lazy chunk.
export function measureBundle(dist) {
  const html = readFileSync(join(dist, 'index.html'), 'utf8')
  const initial = new Set(
    [...html.matchAll(/(?:src|href)="\/(assets\/[^"]+\.(?:js|css))"/g)].map((m) => m[1]),
  )
  const assets = join(dist, 'assets')
  const all = existsSync(assets) ? readdirSync(assets).filter((f) => /\.(js|css)$/.test(f)) : []
  const rows = all.map((file) => ({ file, ...sizes(join(assets, file)), initial: initial.has('assets/' + file) }))
  const total = (list) =>
    list.reduce((sum, row) => ({ raw: sum.raw + row.raw, gzip: sum.gzip + row.gzip }), { raw: 0, gzip: 0 })
  const kb = ({ raw, gzip }) => ({ rawKb: kilobytes(raw), gzipKb: kilobytes(gzip) })
  const js = rows.filter((r) => r.file.endsWith('.js'))
  const css = rows.filter((r) => r.file.endsWith('.css'))
  return {
    initialJs: kb(total(js.filter((r) => r.initial))),
    initialCss: kb(total(css.filter((r) => r.initial))),
    allJs: kb(total(js)),
    chunks: js.length,
    largest: [...js]
      .sort((a, b) => b.raw - a.raw)
      .slice(0, 5)
      .map((r) => ({ file: r.file, ...kb(r), initial: r.initial })),
  }
}

// Accepts the JSON that `lighthouse --output json` writes.
export function parseLighthouse(report) {
  const categories = report?.categories
  if (!categories) return null
  const scores = {}
  for (const [key, category] of Object.entries(categories))
    if (Number.isFinite(category.score)) scores[key] = Math.round(category.score * 100)
  if (!Object.keys(scores).length) return null
  return {
    scores,
    url: report.finalDisplayedUrl || report.finalUrl || report.requestedUrl || '',
    formFactor: report.configSettings?.formFactor || '',
    fetchTime: report.fetchTime || '',
  }
}

export function findLighthouse(root) {
  for (const candidate of ['reports/lighthouse.json', 'lighthouse-report.json']) {
    const path = join(root, candidate)
    if (existsSync(path) && statSync(path).isFile()) {
      try {
        return parseLighthouse(JSON.parse(readFileSync(path, 'utf8')))
      } catch {
        return null
      }
    }
  }
  return null
}
