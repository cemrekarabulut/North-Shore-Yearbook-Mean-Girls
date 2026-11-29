// Editorial tags describe the supplied outfit artwork; no AI or random scoring.
const lookPieces = {
  pink: ['cardigan','skirt','tote'], lilac: ['tee','skirt','headband'],
  goth: ['tank','skirt','boots'], plaid: ['tee','skirt','boots'],
  denim: ['tee','tote','sunglasses'], preppy: ['cardigan','skirt','headband'],
  neon: ['tank','headband','sunglasses'], street: ['tee','beanie','boots'],
  punk: ['tank','skirt','boots'], tennis: ['tank','skirt','tote'],
  varsity: ['tee','cardigan','tote'], campus: ['tee','tote','boots'],
  sweats: ['tee','beanie','tote'], scholar: ['cardigan','tee','tote'],
}
export const looks = [
  ['pink', 'Queen Bee', 'pink', 9, 8],
  ['lilac', 'Pastel Princess', 'pink', 9, 9],
  ['goth', 'After Dark', 'black', 8, 7],
  ['plaid', 'Art Room Rebel', 'red', 8, 8],
  ['denim', 'Denim Day', 'blue', 7, 10],
  ['preppy', 'Honor Roll', 'gold', 8, 9],
  ['neon', 'Color Explosion', 'pink', 5, 6],
  ['street', 'Remix Streetwear', 'blue', 6, 8],
  ['punk', 'Punk Mashup', 'pink', 6, 7],
  ['tennis', 'Court Club', 'navy', 8, 8],
  ['varsity', 'North Shore Varsity', 'green', 7, 9],
  ['campus', 'Campus Club', 'blue', 6, 8],
  ['sweats', 'Comfy Day', 'gray', 4, 10],
  ['scholar', 'Study Hall', 'gold', 7, 9],
].map(([id, name, color, polish, comfort]) => ({
  id,
  name,
  color,
  polish,
  comfort,
  pieces: lookPieces[id],
}))
const playfulLooks = ['neon', 'punk', 'street']

export function judgeLook(look) {
  const pink = look.color === 'pink'
  const playful = playfulLooks.includes(look.id)

  // Keep the reason and verdict in the same entry as the numbers they explain.
  const judgments = [
    {
      name: 'Regina',
      id: 'regina',
      criteria: 'Color coordination & polish',
      score: Math.min(10, Math.max(0, look.polish + (pink ? 1 : -2))),
      reason:
        look.polish >= 8
          ? pink
            ? 'Polished and pink. This works for Wednesday.'
            : 'Polished, but it misses Wednesday pink.'
          : pink
            ? 'Pink earns a point. The pieces need more cohesion.'
            : 'The pieces feel disconnected, and there’s no pink.',
    },
    {
      name: 'Gretchen',
      id: 'gretchen',
      criteria: 'Wednesday dress code',
      score: pink ? 10 : 3,
      reason: pink
        ? 'Pink checks the Wednesday rule.'
        : 'No pink, so this misses the Wednesday rule.',
      line: pink ? "That's so fetch!" : "You can't sit with us!",
    },
    {
      name: 'Cady',
      id: 'cady',
      criteria: 'Comfort for a school day',
      score: look.comfort,
      reason:
        look.comfort >= 8
          ? 'Easy enough to wear all day.'
          : 'I’d want something easier to move in.',
    },
    {
      name: 'Karen',
      id: 'karen',
      criteria: 'Playful colors & details',
      score: playful ? 10 : pink ? 9 : 7,
      reason: playful
        ? 'The bold details make it fun.'
        : pink
          ? 'The pink makes the look pop.'
          : 'Cute and simple. I’d add something playful.',
    },
  ]

  return judgments.map((judge) => ({
    ...judge,
    approved: judge.score >= 8,
  }))
}
