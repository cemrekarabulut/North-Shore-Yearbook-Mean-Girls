// Live credits drive the directory; editorial IDs keep the illustrated profiles stable.
export function buildCastIndex(records, characters) {
  const byActor = new Map(characters.map((character) => [character.actor, character]))
  const matched = new Map()
  for (const credit of records) {
    const character = byActor.get(credit.title)
    if (character && !matched.has(character.id)) {
      matched.set(character.id, { ...character, credit })
    }
  }
  return {
    credited: [...matched.values()],
    editorial: characters.filter((character) => !matched.has(character.id)),
  }
}
