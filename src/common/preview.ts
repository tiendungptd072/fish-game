// Development-only snapshots, not a replay. Forces and times are illustrative.
import type { CreateGame, Frame, Snapshot, GameEvent } from './contracts'
import { ready } from './initial'
export const scenes = [
  'ready',
  'cast',
  'wait',
  'inspect',
  'nibble',
  'bite',
  'rest',
  'warn-in',
  'in',
  'warn-dash',
  'dash',
  'danger',
  'net',
  'won',
  'lost',
] as const
export type Scene = (typeof scenes)[number]
export function previewFrame(name: Scene, castId = 'preview'): Frame {
  const initial = ready(castId)
  const fight: Snapshot = {
    ...initial,
    phase: 'FIGHT',
    phaseTick: 1,
    fightTicks: 1,
    tick: 260,
    stage: { kind: 'REST' },
    grip: 100,
    hook: 'PERFECT',
    lineLoad: 44,
    rodLoad: 48,
    peakLineLoad: 44,
  }
  function frame(patch: Partial<Snapshot>, signal?: GameEvent): Frame {
    return { view: { ...initial, ...patch }, events: signal ? [signal] : [] }
  }
  const event = (tick: number) => ({ castId, tick, seq: 0 })
  switch (name) {
    case 'ready':
      return frame(initial)
    case 'cast':
      return frame(
        { phase: 'CAST', tick: 0 },
        { ...event(0), kind: 'CAST_STARTED' },
      )
    case 'wait':
      return frame(
        { phase: 'PRESENT', tick: 39 },
        { ...event(39), kind: 'BAIT_LANDED' },
      )
    case 'inspect':
      return frame(
        { phase: 'INSPECT', tick: 135 },
        { ...event(135), kind: 'INSPECT_STARTED' },
      )
    case 'nibble':
      return frame(
        { phase: 'INSPECT', tick: 159, phaseTick: 24 },
        { ...event(159), kind: 'NIBBLE', index: 1 },
      )
    case 'bite':
      return frame(
        { phase: 'BITE', tick: 243 },
        { ...event(243), kind: 'BITE_STARTED' },
      )
    case 'rest':
      return frame(
        { ...fight, tick: 259, phaseTick: 0, fightTicks: 0 },
        { ...event(259), kind: 'HOOK_SET', quality: 'PERFECT' },
      )
    case 'warn-in':
    case 'warn-dash':
    case 'in':
    case 'dash':
    case 'danger': {
      const warn = name.startsWith('warn-'),
        inward = name.endsWith('in'),
        danger = name === 'danger'
      const move = inward ? 'in' : 'dash',
        lineLoad = danger ? 112 : warn ? 40 : inward ? 8 : 75
      const tick = inward ? (warn ? 440 : 505) : warn ? 820 : 885
      return frame(
        {
          ...fight,
          tick,
          phaseTick: tick - 259,
          fightTicks: tick - 259,
          stage: { kind: warn ? 'WARN' : 'MOVE', move },
          distanceM: inward ? 11 : 7,
          x01: inward ? 0.52 : 0.67,
          fishHp: inward ? 79 : 52,
          lineLoad,
          peakLineLoad: Math.max(lineLoad, 60),
          reeling: danger,
          rodLoad: lineLoad * 1.07,
        },
        { ...event(tick), kind: warn ? 'WARN_STARTED' : 'MOVE_STARTED', move },
      )
    }
    case 'net':
      return frame(
        {
          ...fight,
          tick: 1500,
          phaseTick: 1241,
          fightTicks: 1241,
          stage: { kind: 'NET_READY' },
          fishHp: 18,
          distanceM: 2.9,
          peakLineLoad: 88,
        },
        { ...event(1500), kind: 'NET_READY' },
      )
    case 'won':
      return frame(
        {
          ...fight,
          tick: 1550,
          fightTicks: 1241,
          phaseTick: 0,
          phase: 'LANDED',
          stage: null,
          fishHp: 18,
          distanceM: 2.9,
          peakLineLoad: 88,
          catch: { fish: 'tilapia', caughtG: 650 },
        },
        { ...event(1550), kind: 'LANDED', fish: 'tilapia', caughtG: 650 },
      )
    case 'lost':
      return frame(
        {
          ...fight,
          tick: 911,
          phaseTick: 0,
          fightTicks: 652,
          phase: 'LOST',
          stage: null,
          lineLoad: 112,
          peakLineLoad: 114,
          rodLoad: 117,
          failure: 'LINE_BREAK',
        },
        { ...event(911), kind: 'LOST', reason: 'LINE_BREAK' },
      )
  }
}
export function previewFactory(name: Scene): CreateGame {
  return ({ castId }) => {
    const snapshot = previewFrame(name, castId)
    let sent = false
    return {
      read: () => snapshot.view,
      step: () => {
        if (sent) return { view: snapshot.view, events: [] }
        sent = true
        return snapshot
      },
    }
  }
}
