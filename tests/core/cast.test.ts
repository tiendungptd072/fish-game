import { describe, expect, it } from 'vitest'
import cases from '../../qa/m1-cases.json'
import { cast } from '../../Fishing-Beyond-V6.1.json'
import { neutral } from '../../src/common/contracts'
import type { Game, TickInput } from '../../src/common/contracts'
import { createGame } from '../../src/core'

function input(pressed: Partial<TickInput['pressed']> = {}): TickInput {
  const base = neutral()
  return { ...base, pressed: { ...base.pressed, ...pressed } }
}

const start = { castId: 'ao-lang-1', seed: cases.fixture.seed }

function advanceTo(game: Game, tick: number) {
  for (let nextTick = game.read().tick + 1; nextTick < tick; nextTick++) {
    game.step(input({ cast: nextTick === 0 }))
  }
}

describe('A1 · lượt hướng dẫn Ao làng', () => {
  it('phát chuyển pha và hai nhịp rỉa đúng tick', () => {
    const game = createGame(start)
    const initial = game.read()
    const events = []
    for (let tick = 0; tick <= cases.fixture.biteStart; tick++) {
      const frame = game.step(input({ cast: tick === 0 }))
      expect(frame.view.tick).toBe(tick)
      events.push(...frame.events)
    }

    const inspect = cast.flightTicks + cases.fixture.waitTicks
    const eventAt = (tick: number) => ({ castId: start.castId, tick, seq: 0 })
    expect(events).toEqual([
      { ...eventAt(0), kind: 'CAST_STARTED' },
      { ...eventAt(cast.flightTicks), kind: 'BAIT_LANDED' },
      { ...eventAt(inspect), kind: 'INSPECT_STARTED' },
      ...cases.fixture.nibbleTicks.map((tick, index) => ({
        ...eventAt(inspect + tick),
        kind: 'NIBBLE',
        index: index + 1,
      })),
      { ...eventAt(cases.fixture.biteStart), kind: 'BITE_STARTED' },
    ])
    expect(game.read()).toMatchObject({ phase: 'BITE', phaseTick: 0 })
    expect(initial).toMatchObject({ phase: 'READY', tick: -1 })
  })

  it.each(cases.strike)(
    'phân xử giật ở tick $at thành $result',
    ({ at, result, grip }) => {
      const game = createGame(start)
      advanceTo(game, at)
      const frame = game.step(input({ hook: true }))
      if (grip === null) {
        const failure = result === 'early' ? 'EARLY' : 'LATE'
        expect(frame.view).toMatchObject({
          phase: 'LOST',
          tick: at,
          phaseTick: 0,
          failure,
        })
        expect(frame.events.at(-1)).toMatchObject({
          kind: 'LOST',
          reason: failure,
        })
        expect(game.step(input({ cast: true }))).toEqual({
          view: frame.view,
          events: [],
        })
      } else {
        const hook = result === 'perfect' ? 'PERFECT' : 'NORMAL'
        expect(frame.view).toMatchObject({
          phase: 'LANDED',
          stage: null,
          stageTick: 0,
          tick: at,
          phaseTick: 0,
          fightTicks: 0,
          hook,
          grip,
        })
        expect(frame.events.at(-2)).toMatchObject({
          kind: 'HOOK_SET',
          quality: hook,
        })
        expect(frame.events.at(-1)).toMatchObject({
          kind: 'LANDED',
          caughtG: cases.fixture.caughtG,
        })
        expect(game.step(input({ hook: true }))).toEqual({
          view: frame.view,
          events: [],
        })
      }
    },
  )

  it('phát tín hiệu cắn trước khi giật và bỏ thao tác đấu cùng tick', () => {
    const game = createGame(start)
    advanceTo(game, cases.fixture.biteStart)
    const frame = game.step({
      ...input({ hook: true, give: true, net: true }),
      held: { reel: true, lift: 1, side: 1 },
      brakeDelta: 2,
    })
    expect(frame.events.map(({ kind, seq }) => [kind, seq])).toEqual([
      ['BITE_STARTED', 0],
      ['HOOK_SET', 1],
      ['LANDED', 2],
    ])
    expect(frame.view).toMatchObject({
      phase: 'LANDED',
      stage: null,
      reeling: false,
      lift: 0.5,
      side: 0,
      brake: cases.fixture.brake,
    })
  })

  it('bỏ giật trước khi cá rỉa và tự xử thua nếu hết cửa sổ cắn', () => {
    const game = createGame(start)
    expect(game.step(input({ hook: true })).view).toMatchObject({
      phase: 'READY',
      tick: -1,
    })
    expect(game.step(input({ cast: true, hook: true })).view.phase).toBe('CAST')
    advanceTo(game, cast.flightTicks)
    expect(game.step(input({ hook: true })).view.phase).toBe('PRESENT')

    const expiresAt = cases.fixture.biteStart + cast.biteTicks
    advanceTo(game, expiresAt)
    expect(game.step(input()).view).toMatchObject({
      phase: 'LOST',
      failure: 'LATE',
    })
    expect(createGame({ ...start, castId: 'ao-lang-2' }).read()).toMatchObject({
      phase: 'READY',
      tick: -1,
      failure: null,
      castId: 'ao-lang-2',
    })
  })
})

it.each([0, 1, 2] as const)(
  'chốt cự ly %i khi nhả nút, giữ nguyên lịch cắn',
  (castRange) => {
    const game = createGame(start)
    const first = game.step({ ...input({ cast: true }), castRange })
    const distanceM = [15, 19, 24][castRange]
    expect(first.view).toMatchObject({ phase: 'CAST', tick: 0, distanceM })
    game.step({ ...input({ cast: true }), castRange: 0 })
    advanceTo(game, cases.fixture.biteStart + 1)
    expect(game.read()).toMatchObject({
      phase: 'BITE',
      phaseTick: 0,
      distanceM,
    })
  },
)
