import { liftDuration, liftResistance } from './liftMotion'
import { cast } from '../../../Fishing-Beyond-V6.1.json'
import type { Snapshot } from '../../common/contracts'

export type Point = { x: number; y: number }
export type StageSize = { width: number; height: number }

// Screen-space projection. Coordinates of the grip socket are measured in the square sprite.
export const handPivot = { x: 0.414, y: 0.423 }
const shaftAngle = Math.atan2(530 - 89, 520 - 28)
const socketDistance = Math.hypot(530 - 89, 520 - 28) / 1254
const release = 0.45
const segments = 22
export const splashTicks = 36

function ease(t: number, start: number, end: number) {
  const v = Math.max(0, Math.min(1, (t - start) / (end - start)))
  return v * v * (3 - 2 * v)
}

function swing(t: number, scale: number) {
  const draw = ease(t, 0, 0.3)
  const flick = ease(t, 0.3, 0.54)
  const recover = ease(t, 0.57, 1.04)
  return 0.69 * scale * (draw - flick) - 0.28 * (flick - recover)
}

function rodPose(size: StageSize, view: Snapshot, t: number, motion: number) {
  const { width, height } = size
  const pull = (ease(t, 0, 0.3) - ease(t, 0.3, 0.51)) * motion
  const follow = (ease(t, 0.3, 0.54) - ease(t, 0.54, 1.04)) * motion
  const handSize =
    Math.min(height * 0.52, width * 0.32) * (1 + pull * 0.13 - follow * 0.13)
  const age =
    view.phase === 'LANDED' ? (motion === 1 ? view.phaseTick : liftDuration) : 0
  const { tension, lateral } =
    age > 0 ? liftResistance(age) : { tension: 0, lateral: 0 }
  const lift =
    ease(age, 0, 12) -
    0.42 * ease(age, 14, 29) +
    0.26 * ease(age, 70, 110) -
    0.27 * tension
  const grip = {
    x:
      width *
        (0.85 -
          0.105 * ease(age, 0, 36) +
          view.side * 0.025 +
          lateral * 0.028) +
      handSize * (0.17 * pull - 0.23 * follow),
    y:
      height -
      height * 0.145 * lift -
      handSize * (0.25 + 0.12 * pull - 0.055 * follow),
  }
  // Limit the backswing on portrait-sized surfaces while keeping the full forward stroke.
  const horizontal = Math.min(width * 0.236, height * 0.7)
  const aim = Math.atan2(height * 0.54, horizontal) + (view.lift - 0.5) * 0.3
  const swingScale = Math.max(0.16, Math.min(1, (1.39 - aim) / 0.69))
  const hook =
    view.phase === 'FIGHT'
      ? Math.sin(Math.min(1, view.fightTicks / 19) * Math.PI) * 0.21
      : 0
  const angle = aim + lift * 0.18 + motion * (swing(t, swingScale) + hook)
  const rotation = angle - shaftAngle
  const rodLength =
    Math.hypot(horizontal, height * 0.54) * (1 - 0.19 * pull - 0.09 * follow)
  const socket = {
    x: grip.x - Math.cos(angle) * handSize * socketDistance,
    y: grip.y - Math.sin(angle) * handSize * socketDistance,
  }
  // Flex propagates from the handle to the tip, then damps after the wrist stops.
  const sinceStop = Math.max(0, t - 0.54)
  const rebound =
    -0.32 *
    Math.sin(sinceStop * 32) *
    Math.exp(-sinceStop * 7) *
    (1 - ease(t, 1, 1.25))
  const flex =
    motion *
      ((swing(t - 0.085, swingScale) - swing(t, swingScale)) * 1.58 + rebound) -
    (0.67 * ease(age, 2, 12) - 0.39 * ease(age, 13, 36)) -
    0.57 * tension -
    Math.min(view.rodLoad / 100, 1.4) * 0.73
  const step = (rodLength - handSize * socketDistance) / segments
  const spine: Point[] = [socket]
  let tip = socket
  for (let i = 1; i <= segments; i++) {
    const fraction = (i - 0.5) / segments
    const tangent = angle + flex * fraction ** 1.8
    tip = {
      x: tip.x - step * Math.cos(tangent),
      y: tip.y - step * Math.sin(tangent),
    }
    spine.push(tip)
  }
  return { grip, handSize, rotation, spine, tip }
}

function hangingFloat(
  size: StageSize,
  view: Snapshot,
  t: number,
  motion: number,
) {
  const { tip } = rodPose(size, view, Math.max(0, t - 0.045), motion)
  const swingAngle =
    motion *
    (-0.68 * Math.sin((Math.PI * t) / 0.32) + 0.18 * ease(t, 0.24, release))
  const drop = Math.min(size.height * 0.2, size.width * 0.115)
  return {
    x: tip.x + drop * Math.sin(swingAngle),
    y: tip.y + drop * Math.cos(swingAngle),
  }
}

export function castMotion(
  size: StageSize,
  view: Snapshot,
  reduced: boolean,
  nibbleTick: number | null,
) {
  const { phase, phaseTick } = view
  const landing = phase === 'PRESENT' ? phaseTick : null
  const t =
    phase === 'CAST'
      ? phaseTick / cast.flightTicks
      : landing !== null
        ? 1 + landing / cast.flightTicks
        : phase === 'READY'
          ? 0
          : 2
  const motion = reduced ? 0.16 : 1
  const rod = rodPose(size, view, t, motion)
  const target = { x: size.width * view.x01, y: size.height * 0.61 }
  const airborne = phase === 'CAST'
  let origin = target
  let flight = 0
  let float = target
  let tilt = 0
  let scale = 1
  let slack =
    phase === 'LANDED'
      ? 0.002
      : phase === 'FIGHT'
        ? Math.max(0.004, 0.135 - view.lineLoad * 0.004)
        : 0.035
  if (phase === 'READY' || airborne) {
    flight = Math.max(0, (t - release) / (1 - release))
    origin = hangingFloat(size, view, Math.min(release, t), motion)
    // A perspective divide gives faster apparent travel near the angler.
    const depth = 1 + 1.3 * flight
    const travel = (flight * 2.3) / depth
    float = {
      x: origin.x + (target.x - origin.x) * travel,
      y:
        origin.y +
        (target.y - origin.y) * travel -
        (size.height * 0.94 * flight * (1 - flight) * motion) / depth,
    }
    scale = 1 + 0.3 * (1 - travel)
    tilt =
      motion *
      (0.65 * Math.sin(t * 8) * (1 - flight) - 0.9 * Math.sin(Math.PI * flight))
    slack = 0.009 + motion * 0.065 * Math.sin(Math.PI * flight)
  } else if (landing !== null && landing < splashTicks) {
    const bounce = Math.exp(-landing / 8) * motion
    float = { ...target, y: target.y + 16 * Math.sin(landing * 0.53) * bounce }
    tilt = 0.8 * Math.sin(landing * 0.36) * bounce
    slack += 0.035 * bounce
  } else if (phase === 'INSPECT' && nibbleTick !== null) {
    const dip = Math.sin(
      Math.PI * Math.min(1, Math.max(0, (view.tick - nibbleTick) / 16)),
    )
    float = { ...target, y: target.y + dip * 9 }
    tilt = 0.22 * dip
  } else if (phase === 'BITE') {
    float = { ...target, x: target.x + 26 * ease(phaseTick, 0, 14) }
    slack = 0.003
  }
  return { ...rod, float, origin, flight, target, scale, tilt, slack, landing }
}
