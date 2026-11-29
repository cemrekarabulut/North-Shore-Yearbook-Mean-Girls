// Old releases stored several settings together. Only a real opt-in survives.
export function soundPreference(old) {
  return old?.sound === true
}
