import type { Frame } from '../../common/contracts'
import { fight } from '../../../Fishing-Beyond-V6.1.json'

export function createSound() {
  let audio: AudioContext | undefined
  let output: GainNode | undefined
  let enabled = true
  let lastClick = 0
  let lastCast = '',
    lastTick = -1,
    lastSeq = -1
  function hush() {
    output?.disconnect()
    output = undefined
  }
  function unlock() {
    if (!enabled || !window.AudioContext) return
    audio ??= new AudioContext()
    if (audio.state === 'suspended') void audio.resume()
    if (!output) {
      output = audio.createGain()
      output.gain.value = 0.14
      output.connect(audio.destination)
    }
  }
  function note(
    hz: number,
    end: number,
    seconds: number,
    delay = 0,
    type: OscillatorType = 'sine',
  ) {
    if (!audio || !output) return
    const t = audio.currentTime + delay
    const osc = audio.createOscillator(),
      volume = audio.createGain()
    osc.type = type
    osc.frequency
      .setValueAtTime(hz, t)
      .exponentialRampToValueAtTime(end, t + seconds)
    volume.gain
      .setValueAtTime(0.001, t)
      .linearRampToValueAtTime(0.7, t + 0.009)
      .exponentialRampToValueAtTime(0.001, t + seconds)
    osc.connect(volume).connect(output)
    osc.start(t)
    osc.stop(t + seconds)
  }
  function play({ events, view }: Frame) {
    if (!output || !audio) return
    for (const event of events) {
      if (
        event.castId === lastCast &&
        (event.tick < lastTick ||
          (event.tick === lastTick && event.seq <= lastSeq))
      )
        continue
      lastCast = event.castId
      lastTick = event.tick
      lastSeq = event.seq
      switch (event.kind) {
        case 'CAST_STARTED':
          note(150, 780, 0.35, 0.22, 'triangle')
          break
        case 'BAIT_LANDED':
          note(420, 60, 0.29)
          note(590, 180, 0.2, 0.07)
          break
        case 'NIBBLE':
          note(460, 780, 0.105)
          break
        case 'BITE_STARTED':
          note(460, 1100, 0.72, 0, 'triangle')
          note(800, 1200, 0.5, 0.14)
          break
        case 'HOOK_SET':
          note(220, 780, 0.18)
          note(435, 65, 0.28, 0.1)
          note(620, 160, 0.19, 0.16)
          break
        case 'WARN_STARTED':
          note(510, event.move === 'dash' ? 240 : 780, 0.38)
          break
        case 'GAVE_LINE':
          note(720, 130, 0.24, 0, 'triangle')
          break
        case 'NET_READY':
          note(660, 660, 0.3)
          note(990, 990, 0.37, 0.14)
          break
        case 'LANDED': {
          const chord =
            view.hook === 'PERFECT' ? [523, 659, 784, 1047] : [523, 784]
          chord.forEach((hz, i) => note(hz, hz, 0.5, 0.48 + i * 0.115))
          break
        }
        case 'LOST':
          note(370, 90, 0.55, 0, 'triangle')
          break
      }
    }
    if (view.phase !== 'FIGHT' || view.stage?.kind === 'NET_READY') return
    const slipping =
      view.lineLoad > fight.brakeThresholds[view.brake - 1]! &&
      !(view.stage?.kind === 'MOVE' && view.stage.move === 'in')
    if (audio.currentTime - lastClick > (slipping ? 0.065 : 0.15)) {
      if (slipping) note(640 + view.lineLoad * 3, 480, 0.14, 0, 'triangle')
      else if (view.reeling) note(210, 85, 0.035)
      lastClick = audio.currentTime
    }
  }
  return {
    play,
    unlock,
    hush,
    toggle(muted: boolean) {
      enabled = !muted
      if (muted) hush()
      else unlock()
    },
    dispose() {
      hush()
      void audio?.close()
      audio = undefined
    },
  }
}
