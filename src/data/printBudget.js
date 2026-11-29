// Maximum CSS widths for the viewfinder and its costume print at the audit widths.
export const printBreakpoints = [360, 768, 1280];
export const printBudget = {
  "winter/audience": [250, 284, 390],
  "winter/track-stops": [250, 284, 390],
  "winter/cady-singing": [250, 284, 390],
  "winter/audience-joins": [250, 284, 390],
  "winter/costumes": [280, 304, 390],
};

export const cameraSizes =
  "(max-width: 690px) min(76vw, 390px), (max-width: 900px) 305px, 390px";

export function allowedWidth(native, dpr = 1) {
  return Math.floor(native / Math.max(1, dpr));
}

export function estimatedWidths(id) {
  if (printBudget[id]) return printBudget[id];
  if (id.endsWith("/portrait")) return [290, 345, 420];
  return [285, 352, 453];
}
