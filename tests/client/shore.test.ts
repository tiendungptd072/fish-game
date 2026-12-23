import { describe, expect, it } from 'vitest'
import {
  shoreLocation,
  startPosition,
  walk,
} from '../../src/client/runtime/shore'
import { rangeM } from '../../Fishing-Beyond-V6.1.json'

describe('Di chuyển trên cầu quanh Ao làng', () => {
  it('đi trọn một vòng và trở về chỗ cũ ở các tốc độ khung hình', () => {
    for (const fps of [30, 60, 120]) {
      let position = startPosition
      const keys = new Set(['KeyD'])
      const duration = (2 * Math.PI * position.radius) / 6
      const regions = new Set<string>()
      for (let i = 0; i < fps * 30; i++) {
        position = walk(position, keys, duration / (fps * 30))
        regions.add(shoreLocation(position).name)
      }
      expect(regions.size).toBe(6)
      expect(shoreLocation(position).x).toBeCloseTo(0)
      expect(shoreLocation(position).z).toBeCloseTo(startPosition.radius)
    }
  })
  it('chặn mép cầu và cho phép đổi chiều qua điểm đầu', () => {
    expect(walk(startPosition, new Set(['KeyW']), 20).radius).toBe(27)
    expect(walk(startPosition, new Set(['KeyS']), 20).radius).toBe(30)
    const left = walk(startPosition, new Set(['KeyA']), 0.5)
    expect(shoreLocation(left).x).toBeLessThan(0)
    expect(shoreLocation(walk(left, new Set(['KeyD']), 0.5)).x).toBeCloseTo(0)
    expect(walk(left, new Set(['KeyA', 'KeyD']), 1)).toEqual(left)
  })
  it('điểm thả xa nhất vẫn nằm trong mép cầu với mọi cự ly và góc xoay', () => {
    for (const radius of [27, 30])
      for (const d of rangeM) {
        const max = Math.sqrt(
          radius ** 2 +
            d ** 2 -
            2 * radius * d * Math.cos((55 * Math.PI) / 180),
        )
        expect(max).toBeLessThan(26.3)
      }
  })
})
