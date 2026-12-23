import { liftResistance } from './liftMotion'
import * as T from 'three'
import type { Snapshot } from '../../common/contracts'
import { buildVillage } from './village'
import { makeSky, makeWater } from './water'
import { shoreLocation, type Position } from '../runtime/shore'
import { buildRig } from './rig'

export type SceneState = {
  view: Snapshot
  nibbleTick: number | null
  position: Position
  heading: number
  distance: number
  power: number
  paused: boolean
}

export function createPond(
  canvas: HTMLCanvasElement,
  context: WebGL2RenderingContext,
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    context,
    antialias: true,
    preserveDrawingBuffer: true,
  })
  const camera = new T.PerspectiveCamera(48, 1, 0.045, 220)

  const reflected = new T.PerspectiveCamera()
  const mirror = new T.WebGLRenderTarget(640, 360)
  const scene = new T.Scene()
  scene.fog = new T.FogExp2('#d4e6d9', 0.009)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  const sun = new T.DirectionalLight('#ffebc9', 2.25)
  sun.position.set(-48, 37, -26)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, {
    left: -58,
    right: 58,
    top: 58,
    bottom: -58,
    near: 1,
    far: 145,
  })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.normalBias = 0.064
  scene.add(makeSky(), sun, new T.HemisphereLight('#dfefff', '#e9c6a4', 1.65))
  const animateVillage = buildVillage(scene)
  const water = makeWater(mirror.texture)
  const uniforms = water.material.uniforms
  const rig = new T.Scene()
  const fill = sun.clone()
  fill.position.set(-42, 48, 22)
  fill.castShadow = false
  rig.add(camera, fill, new T.HemisphereLight('#fff9ec', '#99b7ac', 1.46))
  const updateRig = buildRig(rig, camera)
  renderer.autoClear = false
  let reflectedAt = -1
  let lastHeading = NaN
  let lastPosition: Position | null = null
  let width = 0
  let height = 0
  const target = new T.Vector3()
  const up = new T.Vector3(0, 1, 0)
  let follow = 0
  let lastTick = 0
  function render(state: SceneState, time: number, reduced: boolean) {
    const { view, heading } = state
    if (!canvas.clientWidth || !canvas.clientHeight) return
    if (width !== canvas.clientWidth || height !== canvas.clientHeight) {
      width = canvas.clientWidth
      height = canvas.clientHeight
      renderer.setPixelRatio(
        Math.min(
          window.devicePixelRatio,
          1.5,
          Math.sqrt(2600000 / (width * height)),
        ),
      )
      renderer.setSize(width, height, false)
      renderer.getDrawingBufferSize(uniforms.viewport!.value)
      camera.aspect = width / height
      camera.fov = camera.aspect < 1 ? 58 : 48
      camera.updateProjectionMatrix()
      mirror.setSize(Math.ceil(width * 0.68), Math.ceil(height * 0.68))
      lastHeading = NaN
    }
    const spot = shoreLocation(state.position)
    camera.position.set(spot.x, 2.1, spot.z)
    const base = state.position.angle - T.MathUtils.degToRad(heading)
    const tracking = view.phase === 'FIGHT' || view.phase === 'LANDED'
    const bearing = tracking ? (view.x01 - 0.5) * 1.15 : 0
    // Anchor the fish to the cast bearing. Turning the camera never moves the fish.
    target
      .set(0, 0, -Math.max(3.1, state.distance))
      .applyAxisAngle(up, base - bearing)
    target.x += spot.x
    target.z += spot.z
    if (tracking) target.clampLength(0, 24.8)
    const direction = Math.atan2(spot.x - target.x, spot.z - target.z) - base
    const yaw = Math.atan2(Math.sin(direction), Math.cos(direction))
    const delta = Math.max(0, view.tick - lastTick)
    follow = tracking
      ? T.MathUtils.lerp(follow, yaw, reduced ? 1 : 1 - Math.exp(-delta / 10))
      : 0
    lastTick = view.tick
    const approach = tracking
      ? T.MathUtils.smoothstep(view.fightTicks, 0, 40)
      : 0
    const distance = Math.hypot(spot.x - target.x, spot.z - target.z)
    const pull =
      tracking && !reduced && view.lineLoad > 85
        ? Math.sin(view.tick * 0.72) * 0.003
        : 0
    const pitch =
      view.phase === 'LANDED' && !reduced
        ? -0.103 +
          0.065 *
            Math.sin(Math.PI * T.MathUtils.smoothstep(view.phaseTick, 4, 72))
        : T.MathUtils.lerp(-0.103, -Math.atan2(2.1, distance) + 0.035, approach)
    camera.rotation.set(pitch + pull, base + follow, 0, 'YXZ')
    camera.updateMatrixWorld()
    updateRig(
      view,
      state.nibbleTick,
      reduced,
      time,
      state.distance,
      state.power,
      target,
    )
    animateVillage(time, target)
    // Reflect motion at a lower rate while the camera is stationary.
    if (
      (tracking && time - reflectedAt > 0.05) ||
      heading !== lastHeading ||
      lastPosition !== state.position ||
      Math.abs(time - reflectedAt) > 0.14
    ) {
      reflected.copy(camera, false)
      reflected.position.y *= -1
      reflected.rotation.x *= -1
      water.visible = false
      renderer.setRenderTarget(mirror)
      renderer.clear()
      renderer.render(scene, reflected)
      renderer.setRenderTarget(null)
      water.visible = true
      reflectedAt = time
      lastHeading = heading
      lastPosition = state.position
    }
    if (!water.parent) scene.add(water)
    uniforms.clock!.value = time
    const dash = view.stage?.kind === 'MOVE' && view.stage.move === 'dash'
    const hooked = view.phase === 'LANDED' && view.phaseTick < 110
    const struggle = liftResistance(view.phaseTick)
    const splashStart =
      view.phaseTick >= 87
        ? 87
        : view.phaseTick >= 50
          ? 50
          : view.phaseTick >= 22
            ? 22
            : 6
    const wakeYaw = camera.rotation.y + (dash ? -0.96 : 0.64)
    uniforms
      .wake!.value.set(Math.cos(wakeYaw), -Math.sin(wakeYaw))
      .multiplyScalar(
        hooked
          ? struggle.tension * 1.45
          : view.phase !== 'FIGHT'
            ? 0
            : dash
              ? 2.1
              : 0.85,
      )
    uniforms.hit!.value.set(target.x, target.z)
    uniforms.splash!.value =
      !reduced && view.phase === 'LANDED'
        ? (view.phaseTick - splashStart) / 60
        : !reduced && view.phase === 'PRESENT'
          ? view.phaseTick / 60
          : -1
    uniforms.strength!.value = reduced ? 0 : 1
    renderer.clear()
    renderer.render(scene, camera)
    if (tracking) renderer.clearDepth()
    renderer.render(rig, camera)
  }
  function dispose() {
    for (const root of [scene, rig])
      root.traverse((obj) => {
        if (obj instanceof T.InstancedMesh) obj.dispose()
        if (obj instanceof T.Mesh || obj instanceof T.Line) {
          obj.geometry.dispose()
          for (const mat of [obj.material].flat()) mat.dispose()
        }
      })
    sun.shadow.dispose()
    mirror.dispose()
    renderer.dispose()
  }
  return { render, dispose }
}
