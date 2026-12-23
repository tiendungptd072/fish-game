export type Position = { angle: number; radius: number }
export const startPosition: Position = { angle: 0, radius: 28.8 }
export const walkKeys = ['KeyW', 'KeyA', 'KeyS', 'KeyD'] as const

export function walk(
  position: Position,
  keys: ReadonlySet<string>,
  seconds: number,
): Position {
  const lateral = Number(keys.has('KeyD')) - Number(keys.has('KeyA'))
  const forward = Number(keys.has('KeyW')) - Number(keys.has('KeyS'))
  if (!lateral && !forward) return position
  const step = (seconds * 6) / Math.hypot(lateral, forward)
  const radius = Math.min(30, Math.max(27, position.radius - step * forward))
  if (!lateral && radius === position.radius) return position
  const turn = 2 * Math.PI
  const angle =
    (((position.angle + (lateral * step) / position.radius) % turn) + turn) %
    turn
  return { radius, angle }
}

export function shoreLocation({ angle, radius }: Position) {
  const names = [
    'Cầu tre',
    'Bãi sen',
    'Vườn cau',
    'Xóm ngói',
    'Cối xay',
    'Bến thuyền',
  ]
  const sector =
    Math.round((angle * names.length) / (2 * Math.PI)) % names.length
  return {
    x: Math.sin(angle) * radius,
    z: Math.cos(angle) * radius,
    name: names[sector]!,
  }
}
