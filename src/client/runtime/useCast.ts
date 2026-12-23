import { useEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { startPosition, walk } from './shore'
import { rangeM } from '../../../Fishing-Beyond-V6.1.json'
import type { createFishingInput } from './input'

const powerAt = (start: number) =>
  Math.max(0, Math.min(100, Math.floor((performance.now() - start) / 14)))
const rangeAt = (power: number) => (power >= 70 ? 2 : power >= 35 ? 1 : 0)
const clamp = (angle: number) => Math.max(-55, Math.min(55, angle))

export function useCast(
  enabled: boolean,
  input: ReturnType<typeof createFishingInput>,
) {
  const [position, setPosition] = useState(startPosition)
  const walking = useRef(new Map<string | number, string>())
  function move(source: string | number, code: string) {
    if (!enabled || held.current) return
    walking.current.set(source, code)
    const keys = new Set(walking.current.values())
    setPosition((previous) => walk(previous, keys, 0.045))
  }
  const [heading, setHeading] = useState(0)
  const [power, setPower] = useState<number | null>(null)
  const held = useRef<{
    source: string | number
    start: number
    x?: number
  } | null>(null)
  const turn = useRef<{ source: string | number; direction: number } | null>(
    null,
  )

  function stopMove(source: string) {
    walking.current.delete(source)
  }
  function nudge(direction: number) {
    setHeading((angle) => clamp(angle + direction * 3))
  }
  function begin(source: string | number, direction = 0) {
    if (!enabled) return
    if (direction) {
      turn.current = { source, direction }
      nudge(direction)
    } else if (!held.current) {
      walking.current.clear()
      held.current = { source, start: performance.now() }
      setPower(0)
    }
  }
  function pointer(event: PointerEvent<HTMLElement>, direction = 0) {
    if (!enabled || event.button !== 0) return
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    begin(event.pointerId, direction)
    if (held.current?.source === event.pointerId) held.current.x = event.clientX
  }

  function drag(event: PointerEvent<HTMLElement>) {
    const active = held.current
    if (!active || active.source !== event.pointerId || active.x === undefined)
      return
    const delta = (event.clientX - active.x) / event.currentTarget.clientWidth
    active.x = event.clientX
    setHeading((angle) => clamp(angle + delta * 110))
  }
  useEffect(() => {
    if (!enabled) return
    let id = 0
    let previous = performance.now()
    function animate(now: number) {
      const delta = Math.max(0, Math.min(50, now - previous))
      previous = now
      if (walking.current.size) {
        const keys = new Set(walking.current.values())
        setPosition((previous) => walk(previous, keys, delta / 1000))
      }
      const direction = turn.current?.direction
      if (direction)
        setHeading((angle) => clamp(angle + direction * delta * 0.052))
      if (held.current) setPower(powerAt(held.current.start))
      id = requestAnimationFrame(animate)
    }
    function cancel() {
      walking.current.clear()
      held.current = null
      turn.current = null
      setPower(null)
    }
    function release(event: KeyboardEvent | globalThis.PointerEvent) {
      const source = 'code' in event ? event.code : event.pointerId
      walking.current.delete(source)
      if (turn.current?.source === source) turn.current = null
      if (held.current?.source !== source) return
      input.cast(rangeAt(powerAt(held.current.start)))
      cancel()
    }
    function visibility() {
      if (document.hidden) cancel()
    }
    function escape(event: KeyboardEvent) {
      if (event.code === 'Escape') cancel()
    }
    id = requestAnimationFrame(animate)
    window.addEventListener('keydown', escape)
    window.addEventListener('keyup', release)
    window.addEventListener('pointerup', release)
    window.addEventListener('pointercancel', cancel)
    window.addEventListener('blur', cancel)
    document.addEventListener('visibilitychange', visibility)
    return () => {
      cancel()
      cancelAnimationFrame(id)
      window.removeEventListener('keydown', escape)
      window.removeEventListener('keyup', release)
      window.removeEventListener('pointerup', release)
      window.removeEventListener('pointercancel', cancel)
      window.removeEventListener('blur', cancel)
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [enabled, input])

  return {
    position,
    move,
    stopMove,
    heading,
    power,
    distance: rangeM[rangeAt(power ?? 0)]!,
    begin,
    pointer,
    nudge,
    drag,
  }
}
