import {
  fight,
  tutorial,
  rodPower,
  linePower,
  reelSpeed,
} from '../../Fishing-Beyond-V6.1.json'
import type {
  Brake,
  Failure,
  GameEvent,
  Move,
  Snapshot,
  Stage,
  TickInput,
} from '../common/contracts'

type Signal<T = GameEvent> = T extends GameEvent
  ? Omit<T, 'tick' | 'castId' | 'seq'>
  : never
type Emit = (signal: Signal) => void
const dt = 1 / fight.hz
const strength = Math.min(
  1.55,
  0.65 + 0.055 * Math.sqrt(tutorial.caughtG / 1000),
)
const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v))

function spring(value: number, velocity: number, target: number, low: number) {
  velocity += (60 * (target - value) - 12 * velocity) * dt
  const next = clamp(value + velocity * dt, low, 1)
  if ((next === low && velocity < 0) || (next === 1 && velocity > 0))
    velocity = 0
  return { value: next, velocity }
}

export function outcome(
  view: Snapshot,
  rodTicks: number,
  lineTicks: number,
): Failure | 'NET_READY' | null {
  if (view.durability <= 0 || rodTicks >= fight.breakRodTicks)
    return 'ROD_BREAK'
  if (lineTicks >= fight.breakLineTicks) return 'LINE_BREAK'
  if (view.grip <= 0) return 'SLIP'
  if (view.distanceM >= fight.lineLengthM) return 'SPOOL_EMPTY'
  if (view.fishHp <= fight.safeHpMax && view.distanceM <= fight.safeDistMaxM)
    return 'NET_READY'
  return null
}

type LoadState = Pick<
  Snapshot,
  'durability' | 'fishHp' | 'grip' | 'lineLoad' | 'rodLoad' | 'reeling'
> & {
  back: boolean
}

export function applyLoad(
  view: LoadState,
  previousRodTicks: number,
  previousLineTicks: number,
) {
  const { rodLoad, lineLoad, back, reeling } = view
  let { grip, fishHp } = view
  const durability = Math.max(
    0,
    view.durability - Math.max(0, rodLoad - fight.wearStart) * 0.13 * dt,
  )
  const rodTicks = rodLoad >= fight.breakRodLoad ? previousRodTicks + 1 : 0
  const lineTicks = lineLoad > fight.breakLineLoad ? previousLineTicks + 1 : 0
  if (lineLoad < fight.slackBelow) {
    grip = Math.max(
      0,
      grip - (back ? fight.gripLossInPerSec : fight.gripLossPerSec) * dt,
    )
    fishHp = Math.min(100, fishHp + 1.25 * dt)
  } else if (lineLoad < fight.breakLineLoad) {
    const controlled =
      lineLoad >= fight.controlBand[0]! && lineLoad <= fight.controlBand[1]!
    fishHp = Math.max(
      0,
      fishHp - (reeling ? 5.35 : 1.7) * (controlled ? 1 : 0.5) * dt,
    )
  }
  return { rodTicks, lineTicks, grip, fishHp, durability }
}

function fishForce(stage: Stage, age: number, time: number, offset: number) {
  if (stage.kind === 'MOVE') return stage.move === 'in' ? 0.03 : strength * 1.39
  const resting = strength * (0.425 + 0.175 * Math.sin(2.15 * time + offset))
  if (stage.kind !== 'WARN') return resting
  const target = strength * (stage.move === 'in' ? 0.42 : 0.73)
  return resting + ((target - resting) * (age + 1)) / fight.warnTicks
}

// The first REST starts at H+1. Later stages count their transition step as age zero.
export function createFight(seed: number) {
  let state = seed >>> 0
  function random() {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0
    return state / 4294967296
  }
  const offset = random() * 2 * Math.PI
  let stage: Stage = { kind: 'REST' }
  let startsAt = 0
  let nextAt = fight.firstRestTicks + 1
  let nextMove: Move = 'in'
  let rodTicks = 0,
    lineTicks = 0
  let verticalSpeed = 0,
    lateralSpeed = 0

  function schedule(n: number, emit: Emit) {
    if (n !== nextAt) return
    startsAt = n
    if (stage.kind === 'REST') {
      stage = { kind: 'WARN', move: nextMove }
      nextAt += fight.warnTicks
      emit({ kind: 'WARN_STARTED', move: nextMove })
    } else if (stage.kind === 'WARN') {
      stage = { kind: 'MOVE', move: nextMove }
      nextAt += fight.moveTicks[nextMove]
      emit({ kind: 'MOVE_STARTED', move: nextMove })
      nextMove = nextMove === 'in' ? 'dash' : 'in'
    } else {
      stage = { kind: 'REST' }
      const min = fight.restTicks[0]!,
        max = fight.restTicks[1]!
      nextAt += min + Math.floor(random() * (max - min + 1))
      emit({ kind: 'REST_STARTED' })
    }
  }

  return function advance(
    view: Snapshot,
    input: TickInput,
    emit: Emit,
  ): Snapshot {
    const tick = view.tick + 1,
      phaseTick = view.phaseTick + 1
    if (view.stage?.kind === 'NET_READY') {
      if (!input.pressed.net)
        return { ...view, tick, phaseTick, stageTick: view.stageTick + 1 }
      const caught = { fish: 'tilapia' as const, caughtG: tutorial.caughtG }
      emit({ kind: 'LANDED', ...caught })
      return {
        ...view,
        tick,
        phase: 'LANDED',
        phaseTick: 0,
        stage: null,
        stageTick: 0,
        catch: caught,
      }
    }
    const fightTicks = view.fightTicks + 1
    schedule(fightTicks, emit)
    const stageTick = fightTicks - startsAt
    const back = stage.kind === 'MOVE' && stage.move === 'in'
    const dash = stage.kind === 'MOVE' && stage.move === 'dash'
    const brake = clamp(
      view.brake + Math.trunc(input.brakeDelta),
      1,
      5,
    ) as Brake
    let { distanceM, giveTicksLeft, cooldownTicksLeft, fishHp, grip } = view
    if (input.pressed.give && cooldownTicksLeft === 0) {
      const perfect =
        dash && stageTick < fight.dashPerfectTicks && !input.held.reel
      distanceM += perfect ? fight.perfectGiveLossM : fight.giveLossM
      giveTicksLeft = fight.giveTicks
      cooldownTicksLeft = fight.giveCooldownTicks
      emit({ kind: 'GAVE_LINE', perfect })
    }
    const reeling = input.held.reel && giveTicksLeft === 0
    const speed = reeling ? reelSpeed[0]! : 0
    const time = view.fightTicks * dt
    const force = fishForce(stage, stageTick, time, offset)
    const rod = rodPower[0]! * (0.55 + 0.0045 * view.durability)
    const line = linePower[0]!
    const liftAxis = spring(
      view.lift,
      verticalSpeed,
      clamp(input.held.lift - (0.42 * (force - 0.4)) / rod, 0, 1),
      0,
    )
    const drift = Math.sin(1.4 * time)
    const sideAxis = spring(
      view.side,
      lateralSpeed,
      clamp(input.held.side + (0.12 * drift) / rod, -1, 1),
      -1,
    )
    verticalSpeed = liftAxis.velocity
    lateralSpeed = sideAxis.velocity
    const lift = liftAxis.value,
      side = sideAxis.value
    const x01 = clamp(view.x01 + (0.25 * side + 0.07 * drift) * dt, 0.15, 0.85)
    const demand = giveTicksLeft
      ? 11
      : back && !reeling
        ? 3
        : (59 * force +
            31 * lift +
            20 * speed +
            10 * Math.max(verticalSpeed, 0)) /
          line
    const slip = Math.max(0, demand - fight.brakeThresholds[brake - 1]!)
    const shock = dash && reeling ? 47 : 0
    const lineLoad =
      view.lineLoad +
      (demand - 0.76 * slip + shock - view.lineLoad) * Math.min(1, 6 * dt)
    const rodLoad = ((lineLoad * line) / rod) * (0.78 + 0.62 * lift)
    const effects = applyLoad(
      {
        durability: view.durability,
        fishHp,
        grip,
        lineLoad,
        rodLoad,
        reeling,
        back,
      },
      rodTicks,
      lineTicks,
    )
    rodTicks = effects.rodTicks
    lineTicks = effects.lineTicks
    const { durability } = effects
    grip = effects.grip
    fishHp = effects.fishHp
    const gain =
      1.4 * speed +
      (back ? 1.4 : 0) -
      (dash ? 1.35 : 0) -
      Math.min(2.65, 0.047 * slip)
    distanceM = Math.max(0, distanceM - gain * dt)
    const next: Snapshot = {
      ...view,
      tick,
      phaseTick,
      fightTicks,
      stage,
      stageTick,
      brake,
      reeling,
      lift,
      side,
      x01,
      distanceM,
      lineLoad,
      rodLoad,
      durability,
      grip,
      fishHp,
      peakLineLoad: Math.max(view.peakLineLoad, lineLoad),
      giveTicksLeft: Math.max(0, giveTicksLeft - 1),
      cooldownTicksLeft: Math.max(0, cooldownTicksLeft - 1),
    }
    const result = outcome(next, rodTicks, lineTicks)
    if (!result) return next
    if (result === 'NET_READY') {
      emit({ kind: 'NET_READY' })
      return {
        ...next,
        stage: { kind: 'NET_READY' },
        stageTick: 0,
        reeling: false,
      }
    }
    emit({ kind: 'LOST', reason: result })
    return {
      ...next,
      phase: 'LOST',
      phaseTick: 0,
      stage: null,
      stageTick: 0,
      reeling: false,
      failure: result,
      durability: result === 'ROD_BREAK' ? 0 : durability,
    }
  }
}
