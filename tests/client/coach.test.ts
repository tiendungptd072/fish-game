import { expect, it } from 'vitest'
import { ready } from '../../src/common/initial'
import {
  coachStep,
  fightHint,
  initialCoach,
} from '../../src/client/runtime/coach'

const event = { castId: 'test', seq: 0, tick: 0 }
const view = {
  ...ready('test'),
  phase: 'FIGHT' as const,
  lineLoad: 50,
  fightTicks: 200,
}
it('shortens only a mastered skill and restores it on failure', () => {
  let coach = initialCoach
  const incoming = { ...view, stage: { kind: 'MOVE', move: 'in' } as const }
  for (let turn = 0; turn < 2; turn++) {
    for (let step = 0; step < 60; step++) {
      coach = coachStep(coach, {
        view: { ...incoming, stageTick: step, reeling: true },
        events:
          step === 0 ? [{ ...event, kind: 'MOVE_STARTED', move: 'in' }] : [],
      })
    }
  }
  expect(fightHint(incoming, coach)[1]).toBe('W')
  const dash = { ...view, stage: { kind: 'MOVE', move: 'dash' } as const }
  expect(fightHint(dash, coach)[1]).toContain('Nhấn Space')
  coach = coachStep(coach, {
    view,
    events: [{ ...event, kind: 'LOST', reason: 'SLIP' }],
  })
  expect(fightHint(incoming, coach)[1]).toContain('Giữ W')
})
it('a cooldown covering the perfect window does not count as a missed give', () => {
  const dash = {
    ...view,
    stage: { kind: 'MOVE', move: 'dash' } as const,
    cooldownTicksLeft: 90,
  }
  const coach = coachStep(
    { ...initialCoach, give: 2 },
    { view: dash, events: [{ ...event, kind: 'MOVE_STARTED', move: 'dash' }] },
  )
  expect(
    coachStep(coach, { view: { ...dash, stageTick: 38 }, events: [] }).give,
  ).toBe(2)
})
