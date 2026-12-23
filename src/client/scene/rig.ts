import * as T from 'three'
import { buildTilapia } from './tilapia'
import { castMotion } from './castMotion'
import type { Point } from './castMotion'
import type { Snapshot } from '../../common/contracts'

const up = new T.Vector3(0, 1, 0)
const dark = '#202e2e'
const gold = '#ecab43'
const cream = '#fff3cc'

export function buildRig(scene: T.Scene, camera: T.PerspectiveCamera) {
  const rod = new T.Group()
  const handle = new T.Group()
  camera.add(rod)
  rod.add(handle)
  const metal = new T.MeshPhongMaterial({ shininess: 60 })
  const cylinder = new T.CylinderGeometry(1, 1, 1, 12)
  const round = new T.SphereGeometry(1, 16, 10)
  const hoop = new T.TorusGeometry(1, 0.135, 6, 20)
  const colors = new Map<string, T.MeshPhongMaterial>()
  function part(
    parent: T.Object3D,
    shape: T.BufferGeometry,
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    if (!colors.has(color)) {
      const mat = metal.clone()
      mat.color.set(color)
      colors.set(color, mat)
    }
    const mesh = new T.Mesh(shape, colors.get(color))
    mesh.position.set(x, y, z)
    mesh.scale.set(w, h, d)
    parent.add(mesh)
    return mesh
  }
  // Grip coordinates are in metres along the local +Y shaft.
  part(handle, cylinder, '#c3803d', 0, 0.005, 0, 0.015, 0.235, 0.015)
  for (let i = 0; i < 18; i++) {
    part(
      handle,
      cylinder,
      i % 2 ? '#9d5f28' : '#de9d52',
      0,
      0.028 + i * 0.004,
      0,
      0.0153,
      0.001,
      0.0153,
    )
  }
  for (const y of [-0.102, 0.108, 0.118])
    part(handle, cylinder, dark, 0, y, 0, 0.016, 0.009, 0.016)
  part(handle, cylinder, gold, 0, 0.112, 0, 0.0164, 0.003, 0.0164)
  // Gloved palm, wrist, finger joints and thumb.
  const glove = '#463129'
  const leather = '#72422a'
  const skin = '#de8c57'
  part(handle, round, glove, 0.028, -0.009, 0.006, 0.042, 0.064, 0.035)
  part(
    handle,
    cylinder,
    '#3c5339',
    0.075,
    -0.074,
    0.008,
    0.048,
    0.13,
    0.048,
  ).rotation.z = 0.68
  part(
    handle,
    cylinder,
    '#657243',
    0.045,
    -0.037,
    0.008,
    0.049,
    0.02,
    0.049,
  ).rotation.z = 0.68
  for (let i = 0; i < 4; i++) {
    const y = 0.017 - i * 0.018
    part(handle, round, leather, -0.004, y, -0.005, 0.027, 0.011, 0.023)
    part(handle, round, skin, -0.014, y, 0.01, 0.014, 0.009, 0.013)
    part(handle, round, '#f6ab78', -0.011, y, 0.021, 0.007, 0.005, 0.002)
  }
  part(
    handle,
    round,
    leather,
    0.024,
    0.018,
    0.024,
    0.019,
    0.043,
    0.018,
  ).rotation.z = 0.66
  part(
    handle,
    round,
    skin,
    0.002,
    0.04,
    0.028,
    0.013,
    0.026,
    0.013,
  ).rotation.z = 0.89
  part(
    handle,
    round,
    '#f8ab76',
    -0.006,
    0.047,
    0.039,
    0.007,
    0.009,
    0.002,
  ).rotation.z = 0.89
  // Spinning reel with wound line, spool lips, bail wire and crank.
  part(
    handle,
    cylinder,
    dark,
    -0.032,
    -0.043,
    -0.006,
    0.006,
    0.066,
    0.006,
  ).rotation.z = 1.48
  part(handle, round, dark, -0.069, -0.04, 0, 0.03, 0.029, 0.02)
  part(handle, cylinder, '#81a672', -0.069, 0.004, 0, 0.022, 0.044, 0.022)
  for (let i = 0; i < 10; i++)
    part(
      handle,
      cylinder,
      '#bbce8c',
      -0.069,
      -0.01 + i * 0.0034,
      0,
      0.0224,
      0.0008,
      0.0224,
    )
  for (const y of [-0.02, 0.025]) {
    part(handle, cylinder, dark, -0.069, y, 0, 0.028, 0.009, 0.028)
    part(handle, cylinder, gold, -0.069, y + 0.004, 0, 0.029, 0.003, 0.029)
  }
  part(
    handle,
    hoop,
    '#ddd9ad',
    -0.069,
    -0.006,
    0,
    0.034,
    0.035,
    0.034,
  ).rotation.y = 0.8
  const crank = new T.Group()
  handle.add(crank)
  crank.position.set(-0.069, -0.04, 0.023)
  part(
    crank,
    cylinder,
    gold,
    -0.017,
    -0.007,
    0,
    0.004,
    0.049,
    0.004,
  ).rotation.z = 1.16
  part(crank, round, dark, -0.042, 0.004, 0.001, 0.011, 0.016, 0.012)
  const shaft = Array.from({ length: 23 }, (_, i) =>
    part(rod, cylinder, i % 5 === 1 ? gold : dark, 0, 0, 0, 1, 1, 1),
  )
  const guides = Array.from({ length: 5 }, () =>
    part(rod, hoop, '#eed899', 0, 0, 0, 1, 1, 1),
  )
  const reelLine = new T.Line(
    new T.BufferGeometry(),
    new T.LineBasicMaterial({ color: cream, transparent: true, opacity: 0.74 }),
  )
  const fishingLine = reelLine.clone()
  fishingLine.geometry = new T.BufferGeometry()
  rod.add(reelLine)
  scene.add(fishingLine)
  reelLine.frustumCulled = fishingLine.frustumCulled = false
  const bobber = new T.Group()
  scene.add(bobber)
  part(bobber, round, dark, 0, 0.105, 0, 0.089, 0.151, 0.089)
  part(bobber, round, '#f53910', 0, 0.163, 0, 0.083, 0.12, 0.083)
  part(bobber, cylinder, cream, 0, 0.115, 0, 0.091, 0.095, 0.091)
  part(bobber, cylinder, dark, 0, 0.33, 0, 0.028, 0.24, 0.028)
  part(bobber, cylinder, '#ff4519', 0, 0.363, 0, 0.03, 0.155, 0.03)
  part(bobber, round, cream, 0, 0.45, 0, 0.029, 0.028, 0.029)
  const rings = [0, 1].map(() => {
    const mesh = new T.Mesh(
      new T.RingGeometry(0.89, 1, 64),
      new T.MeshBasicMaterial({
        transparent: true,
        color: '#fff9d8',
        side: T.DoubleSide,
        depthWrite: false,
      }),
    )
    mesh.rotation.x = -Math.PI / 2
    scene.add(mesh)
    return mesh
  })
  const drops = Array.from({ length: 18 }, () =>
    part(scene, round, '#e1ffff', 0, 0, 0, 0.026, 0.062, 0.026),
  )
  const updateFish = buildTilapia(scene, camera)
  let lastTime = 0

  function update(
    view: Snapshot,
    nibble: number | null,
    reduced: boolean,
    time: number,
    distance: number,
    power: number,
    target: T.Vector3,
  ) {
    const height = camera.aspect < 1 ? 760 : 830
    const width = 1000 * camera.aspect
    const pose = castMotion({ width, height }, view, reduced, nibble)
    const vertical = Math.tan(T.MathUtils.degToRad(camera.fov / 2))
    const project = (p: Point, depth: number) =>
      new T.Vector3(
        (p.x / width - 0.5) * 2 * vertical * camera.aspect * depth,
        (0.5 - p.y / 1000) * 2 * vertical * depth,
        -depth,
      )
    const grip = project(pose.grip, 0.54)
    const socket = project(pose.spine[0]!, 0.625)
    const axis = socket.clone().sub(grip)
    handle.position.copy(grip)
    handle.scale.setScalar(axis.length() / 0.12)
    handle.quaternion.setFromUnitVectors(up, axis.normalize())
    let from = grip.clone().lerp(socket, 0.98)
    handle.updateMatrix()
    const eyes = [new T.Vector3(-0.069, 0.024, 0).applyMatrix4(handle.matrix)]
    for (let i = 0; i < shaft.length; i++) {
      const f = i / (shaft.length - 1)
      // Interpolate reciprocal depth to keep the segments aligned in perspective.
      const depth = 1 / ((1 - f) / 0.625 + f / 2.65)
      const to = project(pose.spine[i]!, depth)
      const section = shaft[i]!
      const v = to.clone().sub(from)
      const radius = 0.0058 - 0.0025 * f
      section.position.lerpVectors(from, to, 0.5)
      section.scale.set(radius, v.length() + 0.002, radius)
      section.quaternion.setFromUnitVectors(up, v.normalize())
      if ([3, 8, 13, 18, 22].includes(i)) {
        const guide = guides[eyes.length - 1]!
        const size = 0.009 + f * 0.003
        guide.position.copy(to).add(new T.Vector3(-size, -size, 0))
        guide.scale.setScalar(size)
        guide.rotation.y = 0.48
        eyes.push(guide.position)
      }
      from = to
    }
    rod.rotation.z = reduced
      ? 0
      : 0.004 * Math.sin(time * 1.6) + power * 0.00075
    reelLine.geometry.setFromPoints(eyes)
    const tip = rod.localToWorld(eyes.at(-1)!.clone())
    const fighting = view.phase === 'FIGHT'
    const dash = view.stage?.kind === 'MOVE' && view.stage.move === 'dash'
    const mouth = updateFish(view, target, time, reduced)
    const landed = view.phase === 'LANDED'
    if (view.reeling && !reduced) crank.rotation.z += (time - lastTime) * 13
    if (!fighting) crank.rotation.z = 0
    lastTime = time
    const hanging = view.phase === 'READY' || view.phase === 'CAST'
    const inWater = view.phase === 'PRESENT' || view.phase === 'INSPECT'
    const bite = view.phase === 'BITE'
    bobber.visible = hanging || inWater
    const end = target.clone()
    if (hanging) {
      const travel = pose.flight
      const start = rod.localToWorld(project(pose.origin, 2.65))
      end.lerpVectors(start, target, travel)
      end.y += travel * (1 - travel) * (reduced ? 0.4 : 2.3)
      bobber.scale.setScalar(
        0.31 + (Math.max(1, distance / 14) - 0.31) * travel,
      )
    } else {
      end.y =
        0.012 +
        Math.sin(time * 3) * 0.014 -
        (pose.float.y - pose.target.y) * 0.034
      bobber.scale.setScalar(Math.max(1, distance / 14))
      if (bite)
        end.add(
          new T.Vector3(
            (pose.float.x - pose.target.x) * 0.018,
            0,
            0,
          ).applyAxisAngle(up, camera.rotation.y),
        )
    }
    bobber.position.copy(end)
    bobber.rotation.set(0, camera.rotation.y, pose.tilt, 'YXZ')
    const lineEnd =
      fighting || landed
        ? mouth
        : bobber.visible
          ? bobber.localToWorld(new T.Vector3(0, 0.45, 0))
          : end
    const mid = tip.clone().lerp(lineEnd, 0.5)
    mid.y -= pose.slack * tip.distanceTo(lineEnd)
    fishingLine.geometry.setFromPoints(
      new T.QuadraticBezierCurve3(tip, mid, lineEnd).getPoints(22),
    )
    fishingLine.visible = view.phase !== 'LOST'
    rings.forEach((ring, i) => {
      ring.visible = view.phase === 'READY' || inWater || bite
      ring.position.copy(bite ? end : target)
      ring.rotation.set(-Math.PI / 2, camera.rotation.y, 0, 'YXZ')
      ring.position.y = 0.049
      const t = (time * 0.6 + i * 0.5) % 1
      const size =
        view.phase === 'READY'
          ? i
            ? 0.095
            : 0.74
          : 0.23 + t * (bite ? 1.55 : 0.7)
      ring.scale.setScalar((size * distance) / 15)
      ring.scale.y *= 1.65
      ring.material.opacity = view.phase === 'READY' ? 1 : 1 - t
    })
    const splashStart =
      view.phaseTick >= 87
        ? 87
        : view.phaseTick >= 50
          ? 50
          : view.phaseTick >= 22
            ? 22
            : 6
    drops.forEach((drop, i) => {
      const t =
        (landed
          ? view.phaseTick - splashStart
          : dash
            ? (view.stageTick + i * 4) % 24
            : (pose.landing ?? -1)) /
        (13 + (i % 10))
      drop.visible = !reduced && t >= 0 && t < 1
      if (!drop.visible) return
      drop.scale.setScalar(dash ? 0.017 : 0.029)
      drop.scale.y *= 1.8
      const r = (0.37 + 0.08 * (i % 8)) * t
      drop.position
        .copy(target)
        .add(
          new T.Vector3(
            Math.cos(i * 2.4) * r,
            t * (1 - t) * (1 + (i % 4)),
            Math.sin(i * 2.4) * r,
          ),
        )
    })
  }
  return update
}
