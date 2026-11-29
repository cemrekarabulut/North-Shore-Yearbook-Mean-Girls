// One place for every network call the book makes.
//
// 1. Request log: each call is recorded (service, host, path, status, time) so
//    Director's Commentary can show the real traffic. Query strings are never
//    stored, so API keys and typed city names cannot leak into the log.
// 2. Outtakes: a service can be told to fail on purpose. The injected failure
//    travels through the same code as a real one, so the loading, retry and
//    saved-copy screens that appear are the real screens.
//
// State lives in memory only. A reload always starts clean.

export const SERVICES = ['wikimedia', 'open-meteo', 'tmdb']
export const FAULT_MODES = ['off', 'timeout', 'rate-limit', 'empty', 'offline']

const LOG_LIMIT = 40
const INJECTED_DELAY = { timeout: 900, 'rate-limit': 300, empty: 300, offline: 250 }
let faults = {}
let log = []
let nextId = 1
let snapshot = { faults, log }
const listeners = new Set()

function publish() {
  snapshot = { faults: { ...faults }, log: [...log] }
  listeners.forEach((listener) => listener())
}

// Compatible with React's useSyncExternalStore.
export function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
export const getSnapshot = () => snapshot

export function getFault(service) {
  return faults[service] || 'off'
}

export function setFault(service, mode) {
  if (!SERVICES.includes(service)) throw new RangeError('Unknown service')
  if (!FAULT_MODES.includes(mode)) throw new RangeError('Unknown fault mode')
  faults = { ...faults }
  if (mode === 'off') delete faults[service]
  else faults[service] = mode
  publish()
}

export function clearFaults() {
  faults = {}
  publish()
}

export function activeFaults(state = snapshot) {
  return Object.entries(state.faults)
}

export function clearLog() {
  log = []
  publish()
}

// Only the host and path are kept. Relative URLs (the local snapshot) have no host.
export function describeUrl(input) {
  const raw = typeof input === 'string' ? input : input?.url || String(input)
  try {
    const url = new URL(raw, 'http://local.invalid')
    return {
      host: url.hostname === 'local.invalid' ? '' : url.hostname,
      path: url.pathname,
    }
  } catch {
    return { host: '', path: '' }
  }
}

export function record(entry) {
  log = [
    ...log.slice(-(LOG_LIMIT - 1)),
    { id: nextId++, at: Date.now(), method: 'GET', status: 0, ms: 0, ...entry },
  ]
  publish()
}

// For answers served without a network call (the 24-hour TMDB copy, for example).
export function recordCache(service, path, outcome = 'cache') {
  record({ service, host: '', path, outcome })
}

function pause(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason)
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', stop)
      resolve()
    }, ms)
    function stop() {
      clearTimeout(timer)
      reject(signal.reason)
    }
    signal?.addEventListener('abort', stop, { once: true })
  })
}

async function injectFault(mode, signal) {
  await pause(INJECTED_DELAY[mode], signal)
  if (mode === 'timeout')
    throw new DOMException('The operation timed out.', 'TimeoutError')
  if (mode === 'offline') throw new TypeError('Failed to fetch')
  if (mode === 'rate-limit')
    return new Response(null, { status: 429, headers: { 'Retry-After': '30' } })
  // A well-formed answer with nothing useful inside.
  return new Response('{}', {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })
}

function outcomeOf(error) {
  if (error?.name === 'TimeoutError') return 'timeout'
  if (error?.name === 'AbortError') return 'aborted'
  return 'network-error'
}

// Drop-in replacement for fetch. `service` names who is asking.
export function trackedFetch(service) {
  return async function tracked(input, init = {}) {
    const started = performance.now()
    const mode = getFault(service)
    const target = describeUrl(input)
    const injected = mode === 'off' ? undefined : mode
    try {
      const response = injected
        ? await injectFault(injected, init.signal)
        : await globalThis.fetch(input, init)
      record({
        service,
        ...target,
        status: response.status,
        ms: Math.round(performance.now() - started),
        outcome: response.ok ? 'ok' : 'http-error',
        injected,
      })
      return response
    } catch (error) {
      record({
        service,
        ...target,
        ms: Math.round(performance.now() - started),
        outcome: outcomeOf(error),
        injected,
      })
      throw error
    }
  }
}

// Per-service totals for the Commentary page.
export function summarize(entries) {
  const stats = {}
  for (const entry of entries) {
    const row = (stats[entry.service] ||= {
      calls: 0,
      failures: 0,
      cached: 0,
      totalMs: 0,
      timed: 0,
    })
    if (entry.outcome === 'cache' || entry.outcome === 'stale-cache') {
      row.cached++
      continue
    }
    row.calls++
    if (entry.outcome !== 'ok') row.failures++
    if (entry.ms) {
      row.totalMs += entry.ms
      row.timed++
    }
  }
  for (const row of Object.values(stats))
    row.averageMs = row.timed ? Math.round(row.totalMs / row.timed) : 0
  return stats
}
