export function getGateVerdict({ pink }) {
  return pink
    ? {
        verdict: 'Seat saved',
        reason: 'Your pink pass is on.',
        frame: 'lunch-invite/02',
      }
    : {
        verdict: "You can't sit with us!",
        reason: 'Your pink pass is off.',
        frame: 'lunch-refusal/06',
      }
}
export function shardPath(i) {
  const angle = ((-160 + (i * 140) / 7) * Math.PI) / 180
  return {
    x: Math.round(105 * Math.cos(angle)),
    y: Math.round(68 + 30 * Math.sin(angle)),
    rotation: ((i * 137) % 240) - 120,
  }
}
