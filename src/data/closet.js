// All pieces share a 64×64 stencil and a tint. IDs are stable across spreads.
export const clothes = {
  umbrella: [
    'Umbrella',
    'M5 31a27 25 0 0 1 54 0q-8-6-14 0-7-6-13 0-7-6-14 0-6-6-13 0Zm27 0v21q0 11 9 7',
  ],
  raincoat: [
    'Raincoat',
    'M22 14q0-14 10-12 10-2 10 12l15 9-8 17-7-5 4 24H18l4-24-7 5-8-17Zm10 1v44',
  ],
  sunglasses: [
    'Sunglasses',
    'M4 19q12-6 24 1l3 6h2l3-6q12-7 24-1l-5 21q-11 9-19-1l-3-9h-2l-3 9q-8 10-19 1Z',
  ],
  scarf: ['Scarf', 'M11 18q20-13 38 2l-5 12-5-1-2 29H24l2-32-12 3Z'],
  beanie: ['Beanie', 'M10 38q0-25 18-26a6 6 0 1 1 8 0q18 1 18 26v12H10Z'],
  boots: ['Boots', 'M7 10h18v29l11 5v11H5v-12Zm26 0h21v30l6 6v9H40v-12Z'],
  cardigan: [
    'Cardigan',
    'M21 10 9 16 3 47l12 4 7-18-3 24h26l-3-24 7 18 12-4-6-31-12-6-11 12Zm11 12v35',
  ],
  tank: ['Tank top', 'M18 7h9q4 14 10 0h9l2 16-7 8 4 26H19l4-26-7-8Z'],
  headband: ['Headband', 'M9 48q-5-38 23-38t23 38L45 44Q48 20 32 20T19 44Z'],
  ears: [
    'Mouse ears',
    'M17 50q-2-13 8-22a13 13 0 1 1-6-5h26a13 13 0 1 1-6 5q10 9 8 22h-7q0-15-8-15t-8 15Z',
  ],
  mittens: [
    'Mittens',
    'M11 52 7 32q-2-7 7-4l3 3 2-16q8-10 13 1v21l-8 15Zm29 0-7-15V16q6-11 13-1l2 16 3-3q9-3 7 4l-4 20Z',
  ],
  tote: ['Tote', 'M10 25h44l-2 31H12Zm11 0V17q0-12 11-12t11 12v8'],
  skirt: ['Pleated skirt', 'M20 11h24l14 43H6Zm5 10-6 33m20-33 6 33'],
  tee: [
    'Light tee',
    'M21 9 8 15 3 29l12 6 5-9-2 32h28l-2-32 5 9 12-6-5-14-13-6q-11 12-22 0Z',
  ],
}

export function weatherClothes(sky, c) {
  if (['rain', 'drizzle', 'thunder'].includes(sky))
    return ['umbrella', 'raincoat', 'boots']
  if (sky === 'snow' || c < 5) return ['beanie', 'scarf', 'mittens']
  if (c > 22) return ['tee', 'sunglasses', 'tote']
  return ['cardigan', 'skirt', 'tote']
}
export function togglePiece(items, id) {
  return items.includes(id)
    ? items.filter((item) => item !== id)
    : [...items, id]
}
