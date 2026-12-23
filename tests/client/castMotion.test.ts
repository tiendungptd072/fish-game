import { describe, expect, it } from 'vitest'
import { cast } from '../../Fishing-Beyond-V6.1.json'
import { ready } from '../../src/common/initial'
import { castMotion, splashTicks } from '../../src/client/scene/castMotion'

const initial = ready('cast-demo')
const size = { width: 1440, height: 590 }
const sample = (phaseTick: number, reduced = false) =>
  castMotion(size, { ...initial, phase: 'CAST', phaseTick }, reduced, null)

describe('Cú ném Ao làng', () => {
  it('nâng cổ tay, tích lực, vung tới và hạ ngọn', () => {
    const rest = sample(0)
    expect(rest).toEqual(castMotion(size, initial, false, null))
    const pull = sample(11)
    const release = sample(18)
    const follow = sample(23)
    expect(pull.grip.y).toBeLessThan(rest.grip.y)
    expect(pull.tip.y).toBeLessThan(rest.tip.y)
    expect(release.grip.x).toBeLessThan(pull.grip.x)
    expect(follow.tip.x).toBeLessThan(rest.tip.x)
    expect(follow.tip.y).toBeGreaterThan(rest.tip.y)
    expect(release.float.x).toBeGreaterThan(release.tip.x)
    expect(sample(32).float.x).toBeLessThan(follow.float.x)
  })

  it.each([true, false])(
    'chạm đúng điểm thả và ổn định khi giảm chuyển động = %s',
    (reduced) => {
      const arrival = castMotion(
        size,
        { ...initial, phase: 'PRESENT' },
        reduced,
        null,
      )
      const settled = castMotion(
        size,
        { ...initial, phase: 'PRESENT', phaseTick: splashTicks },
        reduced,
        null,
      )
      expect(arrival.float).toEqual(arrival.target)
      expect(arrival.landing).toBe(0)
      expect(arrival.tip).toEqual(sample(cast.flightTicks, reduced).tip)
      expect(settled.float).toEqual(arrival.target)
      expect(settled.tip).toEqual(sample(0, reduced).tip)
    },
  )

  it('giữ chóp phao và đầu cần trong vùng chơi suốt 39 tick', () => {
    for (const [width, height] of [
      [390, 330],
      [640, 394],
      [1280, 455],
      [1440, 590],
      [1920, 776],
    ] as const) {
      for (let phaseTick = 0; phaseTick < cast.flightTicks; phaseTick++) {
        const { float, tip } = castMotion(
          { width, height },
          { ...initial, phase: 'CAST', phaseTick },
          false,
          null,
        )
        for (const p of [float, tip]) {
          expect(p.x).toBeGreaterThan(0)
          expect(p.x).toBeLessThan(width)
          expect(p.y).toBeGreaterThan(0)
          expect(p.y).toBeLessThan(height)
        }
      }
    }
  })

  it('giảm biên độ lấy đà khi người chơi chọn giảm chuyển động', () => {
    const amplitude = (reduced: boolean) =>
      Math.abs(sample(11, reduced).rotation - sample(0, reduced).rotation)
    expect(amplitude(true)).toBeLessThan(amplitude(false) / 3)
  })
})

it('giật nâng tay và căng dây, giảm chuyển động giữ tư thế nhấc cá', () => {
  const strike = (phaseTick: number, reduced = false) =>
    castMotion(size, { ...initial, phase: 'LANDED', phaseTick }, reduced, null)
  expect(strike(12).grip.y).toBeLessThan(strike(0).grip.y)
  expect(strike(12).tip.y).toBeLessThan(strike(0).tip.y)
  expect(strike(90).slack).toBeLessThan(0.01)
  expect(strike(2, true).spine).toEqual(strike(90, true).spine)
})
