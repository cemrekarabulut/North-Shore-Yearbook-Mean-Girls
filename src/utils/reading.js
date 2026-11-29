// A reader's explicit choice takes precedence over device-based defaults.
export function motionQuality(
  saved,
  { small, reduced, saveData, cores, memory },
) {
  if (saved === 'lite' || saved === 'cinematic') return saved
  return small || reduced || saveData || (cores ?? 8) <= 4 || (memory ?? 8) <= 4
    ? 'lite'
    : 'cinematic'
}

export function filterCharacters(characters, profiles, query, group) {
  const needle = query.trim().toLowerCase()
  return characters.filter(
    (character) =>
      (!group || profiles[character.id]?.group === group) &&
      character.name.toLowerCase().includes(needle),
  )
}
