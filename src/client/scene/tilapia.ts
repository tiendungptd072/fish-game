import * as T from 'three'
import { liftDuration, liftResistance } from './liftMotion'
import type { Snapshot } from '../../common/contracts'

export function buildTilapia(scene: T.Scene, camera: T.PerspectiveCamera) {
  const fish = new T.Group(),
    net = new T.Group(),
    tail = new T.Group()
  scene.add(fish, net)
  fish.add(tail)
  const sphere = new T.SphereGeometry(1, 24, 16)
  function ellipsoid(
    parent: T.Group,
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    const mesh = new T.Mesh(
      sphere,
      new T.MeshPhongMaterial({ color, shininess: 35 }),
    )
    mesh.scale.set(w, h, d)
    mesh.position.set(x, y, z)
    parent.add(mesh)
    return mesh
  }
  // Silver belly, olive back and broken vertical bars around the flank.
  const skin = new T.SphereGeometry(1, 48, 28)
  const vertices = skin.getAttribute('position')
  const colors = []
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i),
      y = vertices.getY(i)
    const taper = T.MathUtils.smoothstep(x, 0.06, 0.89)
    const snout = T.MathUtils.smoothstep(x, -0.98, -0.38)
    vertices.setY(
      i,
      y * (0.63 + 0.37 * snout) * (1 - 0.34 * taper) - 0.1 * (1 - snout),
    )
    vertices.setZ(
      i,
      vertices.getZ(i) * (0.7 + 0.3 * snout) * (1 - 0.58 * taper),
    )
    const band = Math.max(0, Math.cos(29 * x + 1.3 * y))
    const tint = new T.Color('#d6d3ba')
      .lerp(new T.Color('#a0a598'), T.MathUtils.smoothstep(y, -0.8, 0.23))
      .lerp(new T.Color('#43483f'), T.MathUtils.smoothstep(y, 0.18, 0.98))
    if (x > -0.4)
      tint.multiplyScalar(
        1 - 0.64 * band * T.MathUtils.smoothstep(y, -0.6, 0.5),
      )
    colors.push(tint.r, tint.g, tint.b)
  }
  skin.computeVertexNormals()
  skin.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  const body = new T.Mesh(
    skin,
    new T.MeshPhongMaterial({ vertexColors: true, shininess: 54 }),
  )
  fish.add(body)
  // Bake proportions so body, fins and tail share one frame for bending.
  skin.scale(0.44, 0.172, 0.111)
  const mouthSocket = new T.Vector3(-0.434, -0.018, 0)
  ellipsoid(
    fish,
    '#625c4d',
    mouthSocket.x,
    mouthSocket.y,
    0,
    0.014,
    0.005,
    0.032,
  )
  for (const side of [-1, 1]) {
    ellipsoid(fish, '#8a8766', -0.337, 0.033, 0.06 * side, 0.021, 0.021, 0.011)
    ellipsoid(fish, '#161c18', -0.341, 0.034, 0.069 * side, 0.012, 0.013, 0.006)
    const gill = new T.CatmullRomCurve3([
      new T.Vector3(-0.2, 0.113, 0.065 * side),
      new T.Vector3(-0.162, 0.045, 0.1 * side),
      new T.Vector3(-0.159, -0.032, 0.099 * side),
      new T.Vector3(-0.213, -0.112, 0.063 * side),
    ])
    const edge = new T.Mesh(
      new T.TubeGeometry(gill, 14, 0.0035, 5),
      new T.MeshPhongMaterial({ color: '#545748' }),
    )
    fish.add(edge)
    ellipsoid(
      fish,
      '#776d56',
      -0.115,
      -0.061,
      0.1 * side,
      0.097,
      0.023,
      0.012,
    ).rotation.z = -0.39
  }
  function fin(
    parent: T.Group,
    outline: readonly (readonly [number, number])[],
    color: string,
  ) {
    const shape = new T.Shape(outline.map(([x, y]) => new T.Vector2(x, y)))
    const geometry = new T.ShapeGeometry(shape)
    parent.add(
      new T.Mesh(
        geometry,
        new T.MeshPhongMaterial({
          color,
          side: T.DoubleSide,
          shininess: 18,
        }),
      ),
    )
    return geometry
  }
  const dorsal = fin(
    fish,
    [
      [-0.225, 0.13],
      [-0.158, 0.212],
      [-0.093, 0.213],
      [-0.022, 0.208],
      [0.073, 0.192],
      [0.155, 0.173],
      [0.238, 0.175],
      [0.305, 0.149],
      [0.346, 0.078],
      [0.22, 0.1],
      [0.03, 0.145],
    ],
    '#595c45',
  )
  const anal = fin(
    fish,
    [
      [0.04, -0.14],
      [0.102, -0.207],
      [0.204, -0.179],
      [0.313, -0.077],
      [0.208, -0.1],
    ],
    '#746b55',
  )
  for (let i = 0; i < 12; i++) {
    const x = -0.166 + i * 0.039
    const height = 0.208 - i * 0.004
    ellipsoid(
      fish,
      '#858067',
      x,
      height - 0.04,
      0.003,
      0.003,
      0.034,
      0.003,
    ).rotation.z = -0.3
  }
  const tailRoot = 0.38
  fin(
    tail,
    [
      [-0.018, 0.03],
      [0.123, 0.093],
      [0.196, 0.112],
      [0.216, 0.075],
      [0.22, 0.012],
      [0.218, -0.045],
      [0.19, -0.099],
      [0.122, -0.085],
      [-0.018, -0.03],
    ],
    '#79705e',
  )
  for (let i = -5; i <= 5; i++) {
    const angle = i * 0.086
    ellipsoid(
      tail,
      i % 2 ? '#554e45' : '#918470',
      0.101,
      i * 0.01,
      0.003,
      0.102,
      0.0035,
      0.004,
    ).rotation.z = angle
  }
  const flexible = [skin, dorsal, anal].map((geometry) => {
    const positions = geometry.getAttribute('position')
    return { geometry, positions, rest: Float32Array.from(positions.array) }
  })
  function flexFish(strength: number, phase: number) {
    const bend = (x: number) => {
      const weight = Math.max(0, (x + 0.15) / 0.53)
      return strength * weight * weight * Math.sin(phase - 3.2 * weight)
    }
    for (const { geometry, positions, rest } of flexible) {
      for (let index = 0; index < positions.count; index++) {
        const offset = index * 3
        positions.setZ(index, rest[offset + 2]! + bend(rest[offset]!))
      }
      positions.needsUpdate = true
      geometry.computeVertexNormals()
    }
    tail.position.set(tailRoot, 0, bend(tailRoot))
    const slope = (bend(tailRoot + 0.005) - bend(tailRoot - 0.005)) / 0.01
    tail.rotation.y = -Math.atan(slope) + strength * 2.2 * Math.sin(phase - 4.4)
  }
  // Blend submerged surfaces into the pond, keeping the dorsal fin above the waterline.
  const immersed = { value: 1 }
  fish.traverse((part) => {
    if (!(part instanceof T.Mesh)) return
    const material: T.MeshPhongMaterial = part.material
    material.customProgramCacheKey = () =>
      part === body ? 'tilapia-scales' : 'tilapia-fin'
    material.onBeforeCompile = (shader) => {
      shader.uniforms.immersed = immersed
      if (part === body) {
        // Offset alternating rows of scales and fade their edges below pixel size.
        shader.vertexShader =
          'varying vec2 flank;\n' +
          shader.vertexShader.replace(
            '#include <begin_vertex>',
            '#include <begin_vertex>\n flank=position.xy;',
          )
        shader.fragmentShader =
          'varying vec2 flank;\n' +
          shader.fragmentShader.replace(
            '#include <color_fragment>',
            `#include <color_fragment>
          vec2 cell = flank * vec2(36., 28.);
          float visibility = 1. - smoothstep(.25, .85, length(fwidth(cell)));
          cell.x += .5 * mod(floor(cell.y), 2.);
          vec2 uvScale = fract(cell) - .5;
          float arc = uvScale.x + .95 * uvScale.y * uvScale.y;
          float rim = 1. - smoothstep(.02,.14,abs(arc-.32));
          float shine = 1. - smoothstep(.01,.18,abs(arc-.15));
          diffuseColor.rgb *= 1. + visibility * (.11 * shine - .20 * rim);
          `,
          )
      }
      shader.vertexShader =
        'varying float waterHeight;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n waterHeight=(modelMatrix*vec4(position,1.)).y;',
        )
      shader.fragmentShader =
        'varying float waterHeight; uniform float immersed;\n' +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
        float depth=1.-smoothstep(-.16,.035,waterHeight);
        outgoingLight=mix(outgoingLight,vec3(.014,.39,.49),immersed*depth*.79);
        #include <opaque_fragment>`,
        )
    }
  })
  const rim = new T.Mesh(
    new T.TorusGeometry(0.655, 0.026, 10, 64),
    new T.MeshPhongMaterial({ color: '#f9ae38' }),
  )
  rim.rotation.x = Math.PI / 2
  net.add(rim)
  const shaft = new T.Mesh(
    new T.CylinderGeometry(0.028, 0.045, 3, 10),
    new T.MeshPhongMaterial({ color: '#ae6238' }),
  )
  shaft.rotation.x = Math.PI / 2
  shaft.position.z = 2.12
  net.add(shaft)
  const thread = new T.LineBasicMaterial({
    color: '#e2fff7',
    transparent: true,
    opacity: 0.7,
  })
  for (let j = 0; j < 2; j++)
    for (let k = -7; k <= 7; k++) {
      const points = []
      for (let i = -10; i <= 10; i++) {
        const x = k / 8,
          z = (i / 10) * Math.sqrt(1 - x * x)
        points.push(
          new T.Vector3(x * 0.65, -0.27 * (1 - x * x - z * z), z * 0.65),
        )
      }
      const cord = new T.Line(
        new T.BufferGeometry().setFromPoints(points),
        thread,
      )
      cord.rotation.y = (j * Math.PI) / 2 + 0.72
      net.add(cord)
    }

  let settledAt = 0
  return function update(
    view: Snapshot,
    target: T.Vector3,
    time: number,
    reduced: boolean,
  ) {
    const landed = view.phase === 'LANDED'
    fish.visible = landed || view.phase === 'FIGHT'
    net.visible = view.stage?.kind === 'NET_READY'
    if (!fish.visible) return target
    const dash = view.stage?.kind === 'MOVE' && view.stage.move === 'dash'
    const tick = reduced ? 0 : view.fightTicks / 60
    const sway = Math.sin(tick * (dash ? 19 : 9))
    const size = Math.max(0.94, camera.position.distanceTo(target) * 0.076)
    if (landed) {
      if (view.phaseTick < liftDuration || settledAt === 0) settledAt = time
      const age = reduced ? liftDuration : view.phaseTick
      const lift = T.MathUtils.smoothstep(age, 63, 130)
      const turn = T.MathUtils.smoothstep(age, 73, 111)
      const { tension, lateral: pull } = liftResistance(age)
      const pulseTime = age / 60
      const afterLift = Math.max(0, time - settledAt)
      const phase = pulseTime * 25 + (age >= liftDuration ? afterLift * 16 : 0)
      const kick =
        (0.034 +
          0.12 * tension +
          0.085 * Math.exp(-Math.pow((age - 108) / 17, 2))) *
        (age >= liftDuration ? Math.exp(-afterLift * 1.2) : 1)
      flexFish(reduced ? 0 : kick, phase)
      const beat = reduced ? 0 : kick * 5 * Math.sin(phase)
      const swing = reduced
        ? 0
        : Math.sin(pulseTime * 5.2 + afterLift * 3) *
          Math.exp(-afterLift * 1.5) *
          0.09
      // The mouth is the suspension point. Rotate the body below it, then pin it to the line.
      const depth = Math.max(2.75, 1.46 / camera.aspect)
      // Leave room for the reel and forearm on narrow screens.
      const portrait = 1 - T.MathUtils.smoothstep(camera.aspect, 0.5, 1.15)
      const lateral = 0.018 - 0.11 * portrait + swing * (0.28 - 0.16 * portrait)
      const mouth = new T.Vector3(
        lateral * depth,
        0.123 * depth,
        -depth,
      ).applyMatrix4(camera.matrixWorld)
      mouth.lerpVectors(target, mouth, lift)
      if (!reduced) {
        mouth.addScaledVector(
          new T.Vector3(
            Math.cos(camera.rotation.y),
            0,
            -Math.sin(camera.rotation.y),
          ),
          pull * (1 - lift),
        )
        mouth.y += 0.87 * Math.sin(Math.PI * lift) - 0.19 * tension
      }
      mouth.y -= 0.1 * (1 - turn)
      immersed.value = 1 - turn
      fish.rotation.set(
        0.14 * beat,
        camera.rotation.y + swing * 2 + pull * 0.56,
        -0.22 - turn * (1.22 + swing + beat * 0.15),
        'YXZ',
      )
      fish.scale.setScalar(
        T.MathUtils.lerp(size, depth * (0.324 - 0.09 * portrait), lift),
      )
      const offset = mouthSocket
        .clone()
        .multiply(fish.scale)
        .applyQuaternion(fish.quaternion)
      fish.position.copy(mouth).sub(offset)
      return mouth
    }
    immersed.value = 1
    settledAt = 0
    flexFish(net.visible ? 0 : 0.07, tick * (dash ? 19 : 9))
    const center = target
    fish.position.copy(center)
    fish.position.y += net.visible ? 0.06 : -0.108 + sway * 0.032
    fish.rotation.set(
      net.visible ? -0.62 : -0.26,
      camera.rotation.y +
        (net.visible ? 0.12 : (dash ? -0.96 : 0.64) + sway * 0.14),
      net.visible ? 0.1 : sway * 0.08,
      'YXZ',
    )
    fish.scale.setScalar(size)
    net.position.copy(center)
    net.position.y -= 0.03
    net.rotation.set(0, camera.rotation.y - 0.55, 0, 'YXZ')
    net.scale.setScalar(size)
    return fish.localToWorld(mouthSocket.clone())
  }
}
