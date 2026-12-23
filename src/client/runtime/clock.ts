import type { Frame, Game, GameEvent, TickInput } from '../../common/contracts'

export function createFishingClock(
  game: Game,
  takeInput: () => TickInput,
  onStep?: (frame: Frame) => void,
) {
  let previousTime: number | null = null
  let startTime: number | null = null
  let steps = 0

  function reset() {
    previousTime = null
    startTime = null
    steps = 0
  }

  function advance(now: number): { frame: Frame | null; interrupted: boolean } {
    const elapsed = previousTime === null ? 0 : now - previousTime
    previousTime = now
    if (elapsed > 250) {
      reset()
      return { frame: null, interrupted: true }
    }

    // Count against the clock origin so round-off does not accumulate between frames.
    startTime ??= now
    const targetSteps = Math.floor(((now - startTime) * 60) / 1000)
    const before = game.read()
    let view = before
    const events: GameEvent[] = []
    while (steps < targetSteps) {
      steps++
      const frame = game.step(takeInput())
      onStep?.(frame)
      view = frame.view
      events.push(...frame.events)
    }
    return {
      frame: view !== before || events.length ? { view, events } : null,
      interrupted: false,
    }
  }

  return { advance, reset }
}
