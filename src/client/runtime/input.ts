import { neutral } from '../../common/contracts'
import type { TickInput } from '../../common/contracts'

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

export function createFishingInput() {
  const keys = new Set<string>()
  let edges = neutral().pressed
  let castRange: TickInput['castRange']
  let mouseReel = false
  let lift = 0.5
  let side = 0
  let brakeDelta = 0
  let wheelRemainder = 0

  return {
    cast(range: NonNullable<TickInput['castRange']>) {
      castRange = range
      edges = { ...edges, cast: true }
    },
    press(action: keyof TickInput['pressed']) {
      edges = { ...edges, [action]: true }
    },
    key(code: string, down: boolean) {
      if (down) keys.add(code)
      else keys.delete(code)
    },
    isHeld(code: string) {
      return keys.has(code)
    },
    setMouseReel(held: boolean) {
      mouseReel = held
    },
    aim(u: number, v: number) {
      lift = 1 - clamp(v, 0, 1)
      const offset = clamp(u, 0, 1) - 0.5
      side = Math.sign(offset) * Math.max(0, (Math.abs(offset) - 0.05) / 0.45)
    },
    brake(delta: number) {
      brakeDelta += delta
    },
    wheel(pixels: number) {
      wheelRemainder -= pixels
      const steps = Math.trunc(wheelRemainder / 100)
      wheelRemainder -= steps * 100
      brakeDelta += steps
    },
    clearAim() {
      side = 0
      lift = 0.5
    },
    clear() {
      keys.clear()
      mouseReel = false
      this.clearAim()
      castRange = undefined
      edges = neutral().pressed
      brakeDelta = 0
      wheelRemainder = 0
    },
    take(): TickInput {
      const axes = {
        lift:
          keys.has('KeyR') || keys.has('KeyS')
            ? 0.5 + (Number(keys.has('KeyR')) - Number(keys.has('KeyS'))) / 2
            : lift,
        side:
          keys.has('KeyQ') || keys.has('KeyE')
            ? Number(keys.has('KeyE')) - Number(keys.has('KeyQ'))
            : side,
      }
      const input = {
        held: { ...axes, reel: mouseReel || keys.has('KeyW') },
        pressed: edges,
        brakeDelta,
        ...(castRange === undefined ? {} : { castRange }),
      }
      castRange = undefined
      edges = neutral().pressed
      brakeDelta = 0
      return input
    },
  }
}
