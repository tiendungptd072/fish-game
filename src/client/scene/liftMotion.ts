export const liftDuration = 144

// Two strong pulls under water, then a final kick as the fish breaks the surface.
export function liftResistance(tick: number) {
  const pulse = (center: number, width: number) =>
    Math.exp(-(((tick - center) / width) ** 2))
  const first = pulse(26, 8)
  const second = pulse(54, 10)
  const final = pulse(90, 8)
  return {
    tension: first + 0.82 * second + 0.52 * final,
    lateral: 0.68 * first - 0.86 * second + 0.34 * final,
  }
}
