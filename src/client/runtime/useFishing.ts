import { useEffect, useRef, useState } from 'react'
import type { ClientProps, Frame, Phase } from '../../common/contracts'
import { coachStep, initialCoach } from './coach'
import { createSound } from './sound'
import { createFishingClock } from './clock'
import { createFishingInput } from './input'

import { liftDuration } from '../scene/liftMotion'
const isActive = (phase: Phase) =>
  phase !== 'READY' && phase !== 'LOST' && phase !== 'LANDED'

export function useFishing({ createGame, mode }: ClientProps) {
  const [sound] = useState(createSound)
  const [muted, setMuted] = useState(false)
  const [coach, setCoach] = useState(initialCoach)
  const skills = useRef(initialCoach)
  useEffect(() => {
    if (mode !== 'live') return
    window.addEventListener('pointerdown', sound.unlock)
    window.addEventListener('keydown', sound.unlock)
    return () => {
      window.removeEventListener('pointerdown', sound.unlock)
      window.removeEventListener('keydown', sound.unlock)
      sound.dispose()
    }
  }, [mode, sound])
  const [input] = useState(createFishingInput)
  const [game, setGame] = useState(() =>
    createGame({ castId: 'tutorial-1', seed: 99991 }),
  )
  const castNumber = useRef(1)
  const [frame, setFrame] = useState<Frame>(() => ({
    view: game.read(),
    events: [],
  }))
  const [nibbleTick, setNibbleTick] = useState<number | null>(null)
  const [paused, setPaused] = useState(false)
  const pauseFlag = useRef(false)

  // Presentation uses the same fixed steps even after Core locks the catch.
  const lift = useRef(0)
  const [liftTick, setLiftTick] = useState(
    mode === 'preview' ? liftDuration : 0,
  )
  function active() {
    const phase = game.read().phase
    return (
      isActive(phase) || (phase === 'LANDED' && lift.current < liftDuration)
    )
  }

  function changePause(next: boolean) {
    if (mode !== 'live' || (next && !active())) return
    if (next) sound.hush()
    pauseFlag.current = next
    input.clear()
    setPaused(next)
  }

  function retry() {
    if (mode !== 'live') return
    sound.hush()
    castNumber.current += 1
    const next = createGame({
      castId: `tutorial-${castNumber.current}`,
      seed: 99991,
    })
    changePause(false)
    lift.current = 0
    setLiftTick(0)
    setGame(next)
    setFrame({ view: next.read(), events: [] })
    setNibbleTick(null)
  }

  useEffect(() => {
    function show(next: Frame) {
      for (const event of next.events) {
        if (event.kind === 'NIBBLE') setNibbleTick(event.tick)
      }
      sound.play(next)
      setCoach(skills.current)
      setFrame(next)
    }

    if (mode === 'preview') {
      // Preview supplies one sample event to the same HUD and then stays still.
      const request = requestAnimationFrame(() => show(game.step(input.take())))
      return () => cancelAnimationFrame(request)
    }
    if (paused) return

    const clock = createFishingClock(game, input.take, (step) => {
      if (step.view.phase === 'LANDED' && lift.current < liftDuration) {
        const speed =
          input.isHeld('Space') && lift.current >= 12 && lift.current < 98
            ? 1.55
            : 1
        lift.current = Math.min(liftDuration, lift.current + speed)
        setLiftTick(lift.current)
      }
      skills.current = coachStep(skills.current, step)
      const { events } = step
      if (events.some((event) => event.kind === 'HOOK_SET')) input.clearAim()
    })
    let request = 0

    function suspend() {
      input.clear()
      sound.hush()
      clock.reset()
      if (active()) {
        pauseFlag.current = true
        setPaused(true)
      }
    }

    function visibilityChanged() {
      if (document.hidden) suspend()
    }
    function releaseKey(event: KeyboardEvent) {
      input.key(event.code, false)
    }
    function releasePointer(event: PointerEvent) {
      if (event.type === 'pointercancel' || !(event.buttons & 1))
        input.setMouseReel(false)
    }
    function onFrame(now: number) {
      if (pauseFlag.current) return
      const next = clock.advance(now)
      if (next.interrupted) suspend()
      if (next.frame) show(next.frame)
      if (!pauseFlag.current) request = requestAnimationFrame(onFrame)
    }

    window.addEventListener('blur', suspend)
    document.addEventListener('visibilitychange', visibilityChanged)
    window.addEventListener('keyup', releaseKey)
    window.addEventListener('pointerup', releasePointer)
    window.addEventListener('pointercancel', releasePointer)
    request = requestAnimationFrame(onFrame)
    return () => {
      cancelAnimationFrame(request)
      window.removeEventListener('blur', suspend)
      document.removeEventListener('visibilitychange', visibilityChanged)
      window.removeEventListener('keyup', releaseKey)
      window.removeEventListener('pointerup', releasePointer)
      window.removeEventListener('pointercancel', releasePointer)
    }
  }, [game, input, mode, paused, sound])

  return {
    liftTick,
    view: frame.view,
    nibbleTick,
    input,
    paused,
    changePause,
    retry,
    coach,
    muted,
    toggleMute() {
      sound.toggle(!muted)
      setMuted(!muted)
    },
  }
}
