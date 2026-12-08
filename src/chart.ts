/** Smallest "clean" axis top whose half is also a whole number. */
export function axisTop(max: number): number {
  const magnitude = 10 ** Math.max(0, Math.floor(Math.log10(max || 1)))
  return [2, 4, 6, 8, 10, 20].map((step) => step * magnitude).find((top) => top >= max) ?? max
}
