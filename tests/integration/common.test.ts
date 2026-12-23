import { describe, expect, it } from 'vitest'
import { neutral, protocol } from '../../src/common/contracts'
import { previewFactory, scenes } from '../../src/common/preview'
import { createGame } from '../../src/core'
import { ready } from '../../src/common/initial'
import fixture from '../../qa/m1-cases.json'
import config from '../../Fishing-Beyond-V6.1.json'
describe(protocol, () => {
  const start = { castId: 'one', seed: fixture.fixture.seed }
  it('khởi tạo độc lập và không tự ném', () => {
    const g = createGame(start)
    expect(g.read()).toEqual(ready('one'))
    expect(g.step(neutral())).toEqual({ view: ready('one'), events: [] })
    expect(createGame({ ...start, castId: 'two' }).read().castId).toBe('two')
    expect(g.read().brake).toBe(config.fight.brakeStart)
    expect(g.read().distanceM).toBe(config.rangeM[fixture.fixture.range])
  })
  it.each(scenes)('ảnh %s hợp lệ và không lặp sự kiện', (name) => {
    const g = previewFactory(name)(start)
    const { view, events } = g.step(neutral())
    expect(view).toEqual(g.read())
    expect(view.phase === 'FIGHT').toBe(view.stage !== null)
    expect(view.phase === 'LOST').toBe(view.failure !== null)
    expect(view.phase === 'LANDED').toBe(view.catch !== null)
    expect(events.length).toBe(name === 'ready' ? 0 : 1)
    for (const event of events)
      expect(event).toMatchObject({
        castId: view.castId,
        tick: view.tick,
        seq: 0,
      })
    expect(g.step(neutral()).events).toEqual([])
  })
})
