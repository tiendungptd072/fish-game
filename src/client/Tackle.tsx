import { useLayoutEffect, useRef, useState } from 'react'
import { createPond } from './scene/pond'
import type { SceneState } from './scene/pond'
import { castMotion } from './scene/castMotion'
import { drawTackle } from './scene/drawTackle'

export function Tackle(state: SceneState) {
  const [fallback, setFallback] = useState(false)
  const canvas = useRef<HTMLCanvasElement>(null)
  const redraw = useRef<() => void>(() => {})
  const current = useRef(state)

  useLayoutEffect(() => {
    const element = canvas.current
    if (!element) return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const context =
      !fallback &&
      element.getContext('webgl2', {
        antialias: true,
        preserveDrawingBuffer: true,
      })
    if (context) {
      const lost = () => setFallback(true)
      element.addEventListener('webglcontextlost', lost)
      element.dataset.renderer = 'webgl2'
      const pond = createPond(element, context)
      let time = 0
      let last = 0
      let request = 0
      let dirty = true
      const paint = (now: number) => {
        const { paused } = current.current
        if (last && !paused && !motion.matches)
          time += Math.min(0.08, (now - last) / 1000)
        last = now
        if (dirty || (!paused && !motion.matches)) {
          pond.render(
            current.current,
            motion.matches ? 0 : time,
            motion.matches,
          )
          dirty = false
        }
        request = requestAnimationFrame(paint)
      }
      redraw.current = () => {
        if (current.current.paused) {
          pond.render(
            current.current,
            motion.matches ? 0 : time,
            motion.matches,
          )
          dirty = false
        } else dirty = true
      }
      const observer = new ResizeObserver(redraw.current)
      observer.observe(element)
      motion.addEventListener('change', redraw.current)
      paint(performance.now())
      return () => {
        cancelAnimationFrame(request)
        observer.disconnect()
        motion.removeEventListener('change', redraw.current)
        element.removeEventListener('webglcontextlost', lost)
        pond.dispose()
      }
    }
    element.dataset.renderer = 'fallback'
    const ctx = element.getContext('2d')
    if (!ctx) return
    const hand = new Image()
    const paint = () => {
      const width = element.clientWidth
      const height = element.clientHeight
      if (!width || !height) return
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      const w = Math.round(width * ratio)
      const h = Math.round(height * ratio)
      if (element.width !== w) element.width = w
      if (element.height !== h) element.height = h
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      ctx.clearRect(0, 0, width, height)
      const { view, nibbleTick } = current.current
      const pose = castMotion(
        { width, height },
        view,
        motion.matches,
        nibbleTick,
      )
      drawTackle(ctx, pose, view.phase, hand, height, motion.matches)
    }
    redraw.current = paint
    hand.onload = paint
    hand.src = import.meta.env.BASE_URL + 'assets/ao-lang/cork-grip.png'
    const observer = new ResizeObserver(paint)
    observer.observe(element)
    motion.addEventListener('change', paint)
    return () => {
      observer.disconnect()
      motion.removeEventListener('change', paint)
      hand.onload = null
    }
  }, [fallback])

  useLayoutEffect(() => {
    current.current = state
    redraw.current()
  }, [state])

  return (
    <canvas
      key={fallback ? '2d' : '3d'}
      ref={canvas}
      className="fishing-tackle"
      aria-hidden="true"
    />
  )
}
