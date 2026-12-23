import { describe, expect, it, vi } from 'vitest'
import { ready } from '../../src/common/initial'
import type { Game, TickInput } from '../../src/common/contracts'
import { createFishingClock } from '../../src/client/runtime/clock'
import { createFishingInput } from '../../src/client/runtime/input'

function spyGame() {
  const view = ready('client-test')
  const step = vi.fn((input: TickInput) => ({
    view,
    events: input.pressed.cast
      ? [
          {
            kind: 'CAST_STARTED',
            castId: view.castId,
            tick: 0,
            seq: 0,
          } as const,
        ]
      : [],
  }))
  const game: Game = { read: () => view, step }
  return { game, step }
}

describe('đồng hồ và đầu vào B1', () => {
  it.each([30, 60, 120])('tiêu thụ đúng 60 bước ở %i FPS', (fps) => {
    const { game, step } = spyGame()
    const input = createFishingInput()
    const clock = createFishingClock(game, input.take)
    for (let frame = 0; frame <= fps; frame++)
      clock.advance((frame * 1000) / fps)
    expect(step).toHaveBeenCalledTimes(60)
  })

  it('nhấn một lần vẫn giữ đúng cạnh và tín hiệu khi một khung có nhiều tick', () => {
    const { game, step } = spyGame()
    const input = createFishingInput()
    const clock = createFishingClock(game, input.take)
    input.press('cast')
    input.key('KeyW', true)
    clock.advance(0)
    expect(clock.advance(50).frame?.events.map(({ kind }) => kind)).toEqual([
      'CAST_STARTED',
    ])
    expect(step.mock.calls.map(([tick]) => tick.pressed.cast)).toEqual([
      true,
      false,
      false,
    ])
    expect(step.mock.calls.every(([tick]) => tick.held.reel)).toBe(true)
  })

  it('bỏ thời gian gián đoạn và xoá phím, cạnh, góc lẫn phần cuộn còn dư', () => {
    const { game, step } = spyGame()
    const input = createFishingInput()
    const clock = createFishingClock(game, input.take)
    clock.advance(0)
    input.key('KeyW', true)
    input.aim(1, 0)
    input.press('hook')
    input.setMouseReel(true)
    input.wheel(-160)
    expect(clock.advance(3000).interrupted).toBe(true)
    expect(step).not.toHaveBeenCalled()
    input.clear()
    clock.advance(4000)
    input.wheel(-50)
    clock.advance(4017)
    expect(step).toHaveBeenCalledWith({
      held: { reel: false, lift: 0.5, side: 0 },
      pressed: { cast: false, hook: false, give: false, net: false },
      brakeDelta: 0,
    })
  })

  it('giữ chuột hoặc W độc lập và dùng phím ưu tiên theo từng trục', () => {
    const input = createFishingInput()
    input.aim(1, 0.25)
    input.setMouseReel(true)
    input.key('KeyW', true)
    input.key('KeyQ', true)
    expect(input.take().held).toEqual({ reel: true, side: -1, lift: 0.75 })
    input.setMouseReel(false)
    input.key('KeyE', true)
    expect(input.take().held).toEqual({ reel: true, side: 0, lift: 0.75 })
    input.key('KeyW', false)
    expect(input.take().held.reel).toBe(false)
  })
})
