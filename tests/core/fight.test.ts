import { expect, it } from 'vitest'
import {
  neutral,
  type Game,
  type GameEvent,
  type Snapshot,
} from '../../src/common/contracts'
import { createGame } from '../../src/core'
import { applyLoad, outcome, createFight } from '../../src/core/fight'
import { fixture, safeNet } from '../../qa/m1-cases.json'

// Exercise the archived fight simulator in isolation. The live cast ends on HOOK_SET.
function hooked(seed = fixture.seed): Game {
  const advance = createFight(seed)
  let view: Snapshot = {
    ...createGame({ seed, castId: 'tutorial-1' }).read(),
    tick: fixture.biteStart,
    phase: 'FIGHT',
    stage: { kind: 'REST' },
    hook: 'PERFECT',
    lineLoad: 44,
    peakLineLoad: 44,
    grip: 100,
  }
  return {
    read: () => view,
    step(input) {
      const events: GameEvent[] = []
      if (view.phase === 'FIGHT') {
        view = advance(view, input, (signal) =>
          events.push({
            ...signal,
            castId: view.castId,
            tick: view.tick + 1,
            seq: events.length,
          }),
        )
      }
      return { view, events }
    },
  }
}
function step(
  game: ReturnType<typeof hooked>,
  reel = true,
  give = false,
  net = false,
  brakeDelta = 0,
) {
  const input = neutral()
  return game.step({
    ...input,
    held: { ...input.held, reel },
    pressed: { ...input.pressed, give, net },
    brakeDelta,
  })
}
it('stages and first dash break use exact simulation ticks', () => {
  const game = hooked()
  const changes = []
  for (let i = 1; i <= 800; i++) {
    const { view, events } = step(game)
    if (events.length) changes.push([i, events[0]?.kind, view.stageTick])
    if (view.phase === 'LOST') break
  }
  expect(changes.slice(0, 3)).toEqual([
    [181, 'WARN_STARTED', 0],
    [246, 'MOVE_STARTED', 0],
    [339, 'REST_STARTED', 0],
  ])
  expect(changes.map((c) => c[1])).toEqual([
    'WARN_STARTED',
    'MOVE_STARTED',
    'REST_STARTED',
    'WARN_STARTED',
    'MOVE_STARTED',
    'LOST',
  ])
  expect(game.read().failure).toBe('LINE_BREAK')
  expect(step(game)).toEqual({ view: game.read(), events: [] })
})
it('safe replay is deterministic, freezes at net, and only a fresh F lands', () => {
  function play(seed: number) {
    const game = hooked(seed)
    const log = []
    for (let i = 0; i < 3600; i++) {
      const { stage, stageTick } = game.read()
      if (stage?.kind === 'NET_READY') break
      const dash = stage && 'move' in stage && stage.move === 'dash'
      const frame = step(
        game,
        !dash,
        !!dash && stage?.kind === 'MOVE' && stageTick === 4,
        true,
      )
      log.push(...frame.events)
      if (frame.view.phase === 'LOST') break
    }
    const frozen = game.read()
    expect(frozen.stage?.kind).toBe('NET_READY')
    expect(log).toContainEqual(
      expect.objectContaining({ kind: 'GAVE_LINE', perfect: true }),
    )
    for (let i = 0; i < 300; i++) step(game, true, true, false, 2)
    expect(game.read()).toEqual({
      ...frozen,
      tick: frozen.tick + 300,
      phaseTick: frozen.phaseTick + 300,
      stageTick: 300,
    })
    const landed = step(game, false, false, true)
    expect(landed.view.catch).toEqual({
      fish: fixture.fish,
      caughtG: fixture.caughtG,
    })
    expect(landed.events.map((e) => e.kind)).toEqual(['LANDED'])
    expect(step(game, false, false, true)).toEqual({
      view: landed.view,
      events: [],
    })
    return { log, landed }
  }
  const first = play(fixture.seed)
  expect(play(fixture.seed + 1).log).not.toEqual(first.log)
  expect(play(fixture.seed)).toEqual(first)
})
it('resolves simultaneous failures before the raw safe-net thresholds', () => {
  const view = hooked().read()
  for (const row of safeNet) {
    const ready =
      outcome({ ...view, fishHp: row.hp, distanceM: row.distanceM }, 0, 0) ===
      'NET_READY'
    expect(ready && row.pressed).toBe(row.landed)
  }
  const near = { ...view, fishHp: 20, distanceM: 3 }
  expect(outcome(near, 29, 26)).toBe('NET_READY')
  expect(outcome(near, 30, 27)).toBe('ROD_BREAK')
  expect(outcome({ ...near, durability: 0 }, 0, 27)).toBe('ROD_BREAK')
  expect(outcome({ ...near, grip: 0 }, 0, 27)).toBe('LINE_BREAK')
  expect(outcome({ ...near, grip: 0, distanceM: 65 }, 0, 0)).toBe('SLIP')
  expect(outcome({ ...near, distanceM: 65 }, 0, 0)).toBe('SPOOL_EMPTY')
})
it('give consumes 29 steps and cooldown 138 including the edge, brake clamps', () => {
  const game = hooked()
  const first = step(game, true, true, false, 8)
  expect(first.view).toMatchObject({
    brake: 5,
    reeling: false,
    giveTicksLeft: 28,
    cooldownTicksLeft: 137,
  })
  for (let i = 1; i < 138; i++) {
    const frame = step(game, true, true, false, -8)
    expect(frame.view.reeling).toBe(i >= 29)
    expect(frame.events).toEqual([])
  }
  expect(game.read().brake).toBe(1)
  expect(step(game, true, true).events[0]?.kind).toBe('GAVE_LINE')
})

it.each([0, 1, 2] as const)(
  'records and independently replays every step at range %i',
  (range) => {
    const start = { castId: 'tutorial-1', seed: fixture.seed }
    const original = createGame(start)
    const frames = []
    for (let tick = 0; tick < 5400; tick++) {
      const { stage, stageTick } = original.read()
      const dash = stage && 'move' in stage && stage.move === 'dash'
      const input = {
        castRange: range,
        brakeDelta: 0,
        held: { side: 0, lift: dash ? 0 : 0.5, reel: !!stage && !dash },
        pressed: {
          cast: tick === 0,
          hook: tick === fixture.biteStart,
          give: !!dash && stage?.kind === 'MOVE' && stageTick === 3,
          net: stage?.kind === 'NET_READY',
        },
      }
      const expected = original.step(input)
      frames.push({ tick, input, expected })
      if (expected.view.phase === 'LOST' || expected.view.phase === 'LANDED')
        break
    }
    expect(original.read().phase).toBe('LANDED')
    const replay = createGame(start)
    for (const { tick, input, expected } of frames) {
      expect(
        replay.step(input),
        'seed ' + fixture.seed + ' tick ' + tick,
      ).toEqual(expected)
    }
  },
)

it('strict load boundaries, slack, fatigue, wear and interrupted overloads', () => {
  const base = {
    grip: 74,
    fishHp: 60,
    durability: 100,
    lineLoad: 40,
    rodLoad: 75,
    reeling: true,
    back: false,
  }
  const load = (lineLoad: number, rodLoad = 75) =>
    applyLoad({ ...base, lineLoad, rodLoad }, 29, 26)
  expect(load(11.99).grip).toBeCloseTo(74 - 26 / 60)
  expect(
    applyLoad({ ...base, lineLoad: 3, back: true }, 0, 0).grip,
  ).toBeCloseTo(74 - 55 / 60)
  expect(load(12)).toMatchObject({ grip: 74, durability: 100 })
  for (const outside of [12, 39.99, 75.01, 99.99])
    expect(load(outside).fishHp).toBeCloseTo(60 - 5.35 / 120)
  for (const inside of [40, 75])
    expect(load(inside).fishHp).toBeCloseTo(60 - 5.35 / 60)
  expect(load(100, 139.99)).toMatchObject({
    lineTicks: 0,
    rodTicks: 0,
    fishHp: 60,
  })
  expect(load(100.01, 140)).toMatchObject({
    lineTicks: 27,
    rodTicks: 30,
    fishHp: 60,
  })
  expect(load(45, 75.1).durability).toBeLessThan(100)
})
it('pressed give overrides reel and adds distance only once', () => {
  const game = hooked()
  const before = game.read().distanceM
  expect(step(game, true, true).view.distanceM).toBeCloseTo(before + 1.1)
  expect(step(game, true, true).view.distanceM).toBeCloseTo(before + 1.1)
})
