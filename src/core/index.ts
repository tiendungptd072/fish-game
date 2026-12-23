import { cast, fight, rangeM, tutorial } from '../../Fishing-Beyond-V6.1.json'
import type {
  CreateGame,
  Failure,
  GameEvent,
  Phase,
  Snapshot,
} from '../common/contracts'
import { ready } from '../common/initial'

type ScheduledPhase = Extract<Phase, 'CAST' | 'PRESENT' | 'INSPECT' | 'BITE'>
type EventSignal<T = GameEvent> = T extends GameEvent
  ? Omit<T, 'castId' | 'tick' | 'seq'>
  : never

// Fixed tutorial timings from the M1 protocol. Tests check them against the QA fixture.
const presentStart = cast.flightTicks
const inspectStart = presentStart + 96
const biteStart = inspectStart + 108
const firstNibble = 24
const secondNibble = 69

const phaseStarts: Record<ScheduledPhase, number> = {
  CAST: 0,
  PRESENT: presentStart,
  INSPECT: inspectStart,
  BITE: biteStart,
}

const phaseSignals: Record<ScheduledPhase, EventSignal> = {
  CAST: { kind: 'CAST_STARTED' },
  PRESENT: { kind: 'BAIT_LANDED' },
  INSPECT: { kind: 'INSPECT_STARTED' },
  BITE: { kind: 'BITE_STARTED' },
}

function getPhase(tick: number): ScheduledPhase {
  if (tick >= biteStart) return 'BITE'
  if (tick >= inspectStart) return 'INSPECT'
  if (tick >= presentStart) return 'PRESENT'
  return 'CAST'
}

export const createGame: CreateGame = ({ castId }) => {
  const distanceM = rangeM[tutorial.range]
  if (distanceM === undefined) throw new Error('Invalid tutorial.range')

  const brake = fight.brakeStart
  if (brake !== 1 && brake !== 2 && brake !== 3 && brake !== 4 && brake !== 5) {
    throw new Error('Invalid fight.brakeStart')
  }

  let view: Snapshot = { ...ready(castId), distanceM, brake }
  return {
    read: () => view,
    step(input) {
      if (
        view.phase === 'LOST' ||
        view.phase === 'LANDED' ||
        (view.phase === 'READY' && !input.pressed.cast)
      ) {
        return { view, events: [] }
      }

      const tick = view.tick + 1
      const phase = getPhase(tick)
      const phaseTick = tick - phaseStarts[phase]
      const events: GameEvent[] = []
      const emit = (signal: EventSignal) => {
        events.push({ ...signal, castId, tick, seq: events.length })
      }

      if (view.phase !== phase) emit(phaseSignals[phase])
      const range =
        tick === 0 && input.castRange !== undefined
          ? rangeM[input.castRange]
          : undefined
      view = {
        ...view,
        phase,
        phaseTick,
        tick,
        distanceM: range ?? view.distanceM,
      }

      let failure: Extract<Failure, 'EARLY' | 'LATE'> | null = null
      if (phase === 'INSPECT') {
        if (phaseTick === firstNibble) emit({ kind: 'NIBBLE', index: 1 })
        if (phaseTick === secondNibble) emit({ kind: 'NIBBLE', index: 2 })
        if (input.pressed.hook) failure = 'EARLY'
      } else if (phase === 'BITE') {
        if (phaseTick >= cast.biteTicks) {
          failure = 'LATE'
        } else if (input.pressed.hook) {
          const perfect = phaseTick < cast.perfectHookTicks
          const quality = perfect ? 'PERFECT' : 'NORMAL'
          const caught = { fish: 'tilapia' as const, caughtG: tutorial.caughtG }
          view = {
            ...view,
            phase: 'LANDED',
            phaseTick: 0,
            catch: caught,
            hook: quality,
            grip: perfect ? cast.gripGood : cast.gripLate,
          }
          emit({ kind: 'HOOK_SET', quality })
          emit({ kind: 'LANDED', ...caught })
        }
      }

      if (failure) {
        view = { ...view, phase: 'LOST', phaseTick: 0, failure }
        emit({ kind: 'LOST', reason: failure })
      }
      return { view, events }
    },
  }
}
