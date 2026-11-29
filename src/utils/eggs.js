import { secretIds } from '../data/eggs.js'

function isKnown(id) {
  return id === 'post-credits' || secretIds.includes(id)
}

export function migrateFound(value) {
  return Array.isArray(value) ? [...new Set(value.filter(isKnown))] : []
}

// Repeated discoveries and unknown IDs cannot change the saved list.
export function markFound(found, id) {
  return isKnown(id) && !found.includes(id) ? [...found, id] : found
}

export function secretCount(found) {
  return secretIds.filter((id) => found.includes(id)).length
}
