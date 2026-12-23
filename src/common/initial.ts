import type { Snapshot } from './contracts'
export function ready(castId: string): Snapshot {
  return {
    castId,
    tick: -1,
    phaseTick: 0,
    phase: 'READY',
    stage: null,
    stageTick: 0,
    fightTicks: 0,
    distanceM: 15,
    x01: 0.5,
    lift: 0.5,
    side: 0,
    reeling: false,
    lineLoad: 0,
    rodLoad: 0,
    peakLineLoad: 0,
    brake: 3,
    durability: 100,
    fishHp: 100,
    grip: 0,
    giveTicksLeft: 0,
    cooldownTicksLeft: 0,
    hook: null,
    failure: null,
    catch: null,
  }
}
