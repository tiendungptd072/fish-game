import * as T from 'three'

// All static scenery shares a handful of meshes, including the reflected pass.
export function buildVillage(scene: T.Scene) {
  let seed = 350
  const random = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296
  const between = (low: number, high: number) => low + (high - low) * random()
  const pick = (palette: string[]) =>
    palette[Math.floor(random() * palette.length)]!
  const box = new T.BoxGeometry()
  const blob = new T.IcosahedronGeometry(1, 0)
  const plank = new T.BoxGeometry()
  const canopy = new T.IcosahedronGeometry(1, 2)
  // Keep duplicate vertices together at the seams of each irregular crown.
  const points = canopy.getAttribute('position')
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i),
      y = points.getY(i),
      z = points.getZ(i)
    const scale =
      1 +
      0.14 * Math.sin(7 * x + 2 * y) * Math.cos(9 * z - 4 * y) +
      0.045 * Math.sin(29 * (x + y + z))
    points.setXYZ(i, x * scale, y * scale, z * scale)
  }
  canopy.computeVertexNormals()
  const bush = new T.IcosahedronGeometry(1, 1)
  const pole = new T.CylinderGeometry(1, 1, 1, 9)
  const cone = new T.CylinderGeometry(0.14, 1, 1, 9)
  const pad = new T.CylinderGeometry(1, 1, 1, 16, 1, false, 0.3, 5.95)
  type Instance = {
    matrix: T.Matrix4
    color: T.Color
    floating: T.Vector3 | null
  }
  const batches = new Map<T.BufferGeometry, Instance[]>()
  let floating: T.Vector3 | null = null
  const sails: T.Group[] = []
  const local = new T.Object3D()
  const base = new T.Object3D()
  function place(x: number, z: number, yaw = 0) {
    base.scale.setScalar(1)
    base.position.set(x, 0, z)
    base.rotation.y = yaw
    base.updateMatrix()
  }
  function add(
    shape: T.BufferGeometry,
    color: string,
    x: number,
    y: number,
    z: number,
    width: number,
    height: number,
    depth: number,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    local.position.set(x, y, z)
    local.scale.set(width, height, depth)
    local.rotation.set(rx, ry, rz, 'YXZ')
    local.updateMatrix()
    if (!batches.has(shape)) batches.set(shape, [])
    batches
      .get(shape)!
      .push({
        matrix: local.matrix.clone().premultiply(base.matrix),
        color: new T.Color(color),
        floating,
      })
  }
  const foliage = ['#89ae46', '#57994a', '#267361', '#739b38', '#b1c957']
  const wood = '#714129'
  function tree(x: number, z: number, h: number, blossom = false) {
    add(
      pole,
      wood,
      x,
      0.34 * h,
      z,
      0.035 * h,
      h * 0.68,
      h * 0.036,
      0,
      0,
      between(-0.09, 0.09),
    )
    for (const side of [-1, 1]) {
      add(
        pole,
        wood,
        x + side * h * 0.09,
        0.55 * h,
        z,
        0.017 * h,
        h * 0.4,
        h * 0.017,
        0.1,
        0,
        -side * 0.6,
      )
    }
    const r = between(0.28, 0.42) * h
    for (let i = 0; i < 8; i++) {
      const a = i * 2.4
      const offset = i === 7 ? 0 : r * 0.73
      const size = between(0.52, 0.86) * r
      add(
        canopy,
        blossom
          ? pick(['#cd6272', '#ffb3a5', '#e48085', '#fbd3be'])
          : i === 7
            ? '#b9d26e'
            : pick(foliage),
        x + offset * Math.cos(a),
        h * (i === 7 ? 0.98 : between(0.68, 0.9)),
        z + offset * Math.sin(a),
        size,
        size * 0.84,
        size,
        0,
        a,
      )
    }
  }
  function palm(x: number, z: number, h: number) {
    const tilt = between(-0.2, 0.2)
    add(cone, '#916333', x, h * 0.5, z, 0.22, h, 0.22, 0, 0, tilt)
    const crown = x - h * 0.48 * Math.sin(tilt)
    for (let i = 0; i < 13; i++) {
      const yaw = i * 2.4
      const r = between(0.86, 1.56)
      const y = h + between(-0.4, 0.6)
      const leaf = pick(['#659333', '#79a928', '#417633', '#a4bb2b'])
      add(
        blob,
        leaf,
        crown + r * Math.sin(yaw),
        y,
        z + r * Math.cos(yaw),
        0.48,
        0.148,
        r * 1.27,
        -0.24,
        yaw,
      )
      add(
        blob,
        leaf,
        crown + 2.25 * r * Math.sin(yaw),
        y - 0.24,
        z + 2.25 * r * Math.cos(yaw),
        0.41,
        0.127,
        r * 0.85,
        0.72,
        yaw,
      )
    }
    for (let i = -1; i <= 1; i++)
      add(
        bush,
        '#a37b24',
        crown + i * 0.27,
        h - 0.35,
        z + 0.18,
        0.22,
        0.29,
        0.22,
      )
  }
  function house(x: number, z: number, yaw: number) {
    place(x, z, yaw)
    base.scale.setScalar(1.56)
    base.updateMatrix()
    add(box, '#ffe2a1', 0, 1.94, 0, 7.6, 3, 4)
    add(box, '#997457', 0, 0.51, 0.45, 8.7, 0.44, 5.7)
    for (let i = 0; i < 3; i++)
      add(box, '#d2b387', 0, 0.56 - 0.16 * i, 3.4 + 0.29 * i, 3, 0.2, 0.48)
    for (const dx of [-2.55, 0, 2.55]) {
      add(box, wood, dx, 1.79, 2.02, 1.6, 2.23, 0.14)
      add(box, '#3e322a', dx, 1.8, 2.1, 1.32, 2, 0.1)
      for (let i = 0; i < 5; i++)
        add(box, '#975032', dx - 0.58 + i * 0.29, 1.8, 2.17, 0.065, 1.98, 0.09)
    }
    for (const dx of [-3.8, -1.28, 1.28, 3.8]) {
      add(pole, '#8f3f22', dx, 1.84, 3.06, 0.102, 2.56, 0.102)
      add(pole, '#fbd694', dx, 0.89, 3.06, 0.17, 0.33, 0.17)
    }
    for (const side of [-1, 1]) {
      add(
        box,
        '#b63225',
        0,
        3.89,
        0.45 + side * 1.54,
        9.2,
        0.23,
        3.65,
        side * 0.47,
      )
      for (let i = -20; i <= 20; i++) {
        add(
          pole,
          pick(['#b84d2c', '#df8042', '#d45b37']),
          i * 0.225,
          4.02,
          0.45 + side * 1.54,
          0.104,
          3.74,
          0.104,
          side * (Math.PI / 2 + 0.47),
        )
      }
      add(box, '#603522', 0, 3.01, 0.45 + side * 3.14, 9.35, 0.18, 0.22)
    }
    add(pole, '#ec8443', 0, 4.9, 0.45, 0.16, 9.64, 0.16, 0, 0, Math.PI / 2)
    for (const dx of [-3.6, 3.6]) {
      add(bush, '#e63e25', dx, 2.62, 3.35, 0.27, 0.35, 0.27)
      add(pole, '#ffc13d', dx, 2.24, 3.35, 0.04, 0.24, 0.04)
    }
  }
  // Concentric ridgelines, with atmospheric perspective from scene fog.
  for (let layer = 0; layer < 2; layer++) {
    for (let i = -18; i <= 18; i++) {
      const a = i * 0.17 + layer * 0.09
      const d = 76 + layer * 41 + random() * 10
      const h = between(13, 28) + layer * 10
      add(
        bush,
        layer ? '#8587df' : '#379eaa',
        d * Math.sin(a),
        -4,
        -d * Math.cos(a),
        between(10, 21),
        h,
        between(10, 18),
        0.04,
        a,
        between(-0.35, 0.35),
      )
    }
  }
  // Preserve the seeded shoreline layout after moving clouds into the sky shader.
  for (let i = 0; i < 23 * 9; i++) random()
  const bank = (a: number) =>
    32.7 + Math.sin(a * 6) * 0.74 + Math.cos(a * 11) * 0.42
  for (let i = -62; i <= 62; i++) {
    const a = i * 0.051
    const d = bank(a)
    place(Math.sin(a) * d, -Math.cos(a) * d, -a)
    add(box, '#8c733f', 0, -0.34, -10, 3.65, 1.4, 20)
    add(box, '#99b844', 0, 0.38, -10, 3.65, 0.25, 20)
    for (let j = 0; j < 5; j++) {
      add(
        blob,
        pick(['#8d8662', '#a29974', '#69674e']),
        between(-1, 1),
        0.1,
        random() * 0.45,
        between(0.22, 0.7),
        between(0.19, 0.48),
        0.55,
        0,
        random(),
      )
      add(
        blob,
        pick(foliage),
        between(-1, 1),
        0.62,
        -random(),
        0.64,
        between(0.28, 0.75),
        0.54,
      )
    }
    const field = i > -10 && i < 3
    tree(0, -between(10, 17), field ? between(3, 7) : between(6, 16))
    if (i % 3 === 0 && !field)
      tree(0, -between(6, 9), between(5, 12), i % 12 === 0)
    if (i % 2 === 0)
      add(bush, pick(foliage), 0, 1.2, -6, between(2, 4), between(0.7, 2.5), 3)
    if (i % 9 < 5) {
      add(pole, wood, 0, 1.18, -1.35, 0.069, 1.6, 0.069)
      for (const y of [1.07, 1.62])
        add(box, '#c09a52', 0, y, -1.35, 2.31, 0.105, 0.12)
    }
  }
  for (const a of [-2.48, -1.57, -0.84, 0.45, 0.82, 1.52, 1.88, 2.87]) {
    const d = bank(a) + 5.3
    house(Math.sin(a) * d, -Math.cos(a) * d, -a + between(-0.3, 0.25))
  }
  place(0, 0)
  for (const a of [-1.42, -1.1, -0.63, -0.58, 0.23, 0.27, 0.61, 1.19, 1.26]) {
    const d = bank(a) + 1.8
    place(Math.sin(a) * d, -Math.cos(a) * d, -a)
    palm(0, 0, between(5.1, 9.4))
  }
  // Fishing skiff and mooring posts in the shallows.
  place(-25.95 * Math.sin(1.11), 25.95 * Math.cos(1.11), -1.11)
  base.scale.set(0.88, 0.9, 0.52)
  base.updateMatrix()
  for (const side of [-1, 1]) {
    add(box, wood, 0, 0.21, side * 0.53, 4.3, 0.42, 0.12, side * 0.35)
    add(box, '#d49351', 0, 0.43, side * 0.61, 4.45, 0.066, 0.15)
    add(box, wood, side * 2.17, 0.29, 0, 0.16, 0.6, 1.14, 0, 0, -side * 0.44)
    add(box, '#c5874d', side * 1.17, 0.38, 0, 0.36, 0.09, 1.15)
  }
  add(box, '#593829', 0, 0.07, 0, 4.36, 0.13, 1.02)
  add(cone, '#ffd377', -1.13, 0.65, 0.02, 0.47, 0.48, 0.47)
  add(pole, wood, 2.7, 0.72, 0.3, 0.09, 1.9, 0.09)
  add(pole, '#af7938', 0.1, 0.59, 0.32, 0.045, 3.7, 0.045, 0.34, 0, 1.68)
  // The boardwalk and all the props stay in world space as the angler moves.
  for (let i = 0; i < 560; i++) {
    const a = (i * Math.PI) / 280
    place(Math.sin(a) * 28.9, Math.cos(a) * 28.9, a)
    add(
      plank,
      pick(['#ad7548', '#cb965e', '#bc8951', '#b57e4b']),
      0,
      0.22,
      0,
      0.332,
      0.23,
      5.2,
    )
    for (const z of [-2.15, 2.15])
      add(pole, '#8d4b2c', 0, 0.34, z, 0.029, 0.018, 0.029)
    if (i % 20 !== 10) continue
    add(pole, '#b1642f', 0, 0.45, -2.47, 0.18, 1.49, 0.18)
    add(pole, '#ffdf91', 0, 1.21, -2.47, 0.16, 0.025, 0.16)
    for (let j = 0; j < 4; j++)
      add(
        pole,
        j % 2 ? '#b96a31' : '#ffcd67',
        0,
        0.76 + j * 0.064,
        -2.47,
        0.211,
        0.06,
        0.211,
      )
  }
  for (let i = 0; i < 19; i++) {
    const a = ((i + 0.5) * 2 * Math.PI) / 19
    place(Math.sin(a) * 23.7, Math.cos(a) * 23.7, a)
    for (let j = 0; j < 21; j++) {
      const x = between(-2.7, 2.7),
        z = between(-1.65, 1.8)
      const r = between(0.24, 0.53)
      floating = new T.Vector3(x, 0, z).applyMatrix4(base.matrix)
      add(
        pad,
        pick(['#63974b', '#a0bc57', '#418360']),
        x,
        0.031 + random() * 0.014,
        z,
        r,
        0.018,
        r,
        0.029,
        random() * 6,
      )
      if (j % 6 !== 0) continue
      const h = between(0.22, 0.48)
      add(pole, '#388333', x, h / 2, z, 0.015, h, 0.015)
      for (let k = 0; k < 10; k++) {
        const angle = (k * Math.PI) / 5
        add(
          bush,
          k % 2 ? '#ee799a' : '#ffd0d3',
          x + 0.14 * Math.sin(angle),
          h,
          z + 0.14 * Math.cos(angle),
          0.095,
          0.202,
          0.038,
          0.55 + (k % 2) * 0.62,
          angle,
        )
      }
      add(bush, '#ffca19', x, h + 0.09, z, 0.12, 0.084, 0.12)
    }
  }
  floating = null
  // Small farm towers visible from opposite sides of the pond.
  for (const a of [-0.63, 2.24]) {
    place(34 * Math.sin(a), -34 * Math.cos(a), -a)
    add(
      new T.CylinderGeometry(2.35, 3.85, 1, 18),
      '#ffdf92',
      0,
      5.6,
      0,
      1,
      11,
      1,
    )
    add(cone, '#ef4b36', 0, 13, 0, 4.1, 5.7, 4.1)
    add(pole, '#933c35', 0, 10.4, 0, 4.08, 0.32, 4.08)
    add(pole, '#ffac25', 0, 15.92, 0, 0.24, 1, 0.24)
    add(bush, '#ee5444', 1.31, 16.2, 0, 1.65, 0.55, 0.14)
    add(pole, wood, 0, 1.05, 0, 3.88, 0.46, 3.88)
    add(pole, '#ad5222', 0, 5.1, 0, 3.23, 0.28, 3.23)
    for (let j = 0; j < 8; j++) {
      const angle = (j * Math.PI) / 4
      const opening = (
        color: string,
        r: number,
        w: number,
        h: number,
        y: number,
      ) =>
        add(
          box,
          color,
          r * Math.sin(angle),
          y,
          r * Math.cos(angle),
          w,
          h,
          0.24,
          0,
          angle,
        )
      opening(wood, 3.72, 1.68, 2.9, 2.04)
      opening('#f68b33', 3.85, 1.3, 2.65, 2)
      opening('#86e8f9', 3.99, 1.16, 1.66, 2.32)
      opening(wood, 4.1, 0.12, 1.84, 2.3)
      opening(wood, 4.1, 1.26, 0.12, 2.3)
    }
    const mill = new T.Group()
    mill.position.copy(base.position)
    mill.rotation.y = -a
    const rotor = new T.Group()
    rotor.position.set(0, 8.75, 4.2)
    mill.add(rotor)
    sails.push(rotor)
    scene.add(mill)
    const strips = new T.InstancedMesh(box, new T.MeshLambertMaterial(), 20)
    rotor.add(strips)
    let index = 0
    for (let i = 0; i < 4; i++) {
      const t = (i * Math.PI) / 2 + 0.5
      function blade(
        color: string,
        r: number,
        z: number,
        w: number,
        h: number,
      ) {
        local.position.set(Math.sin(t) * r, Math.cos(t) * r, z)
        local.rotation.set(0, 0, -t)
        local.scale.set(w, h, 0.22)
        local.updateMatrix()
        strips.setColorAt(index, new T.Color(color))
        strips.setMatrixAt(index++, local.matrix)
      }
      blade(wood, 3.41, 0, 0.32, 7.3)
      blade('#fff3c0', 4.65, 0.15, 1.26, 4.7)
      for (const r of [3.3, 5.7, 6.61]) blade('#f09937', r, 0.26, 1.33, 0.18)
    }
    add(bush, '#a74327', 0, 8.75, 4.3, 1.035, 1.035, 0.58)
    add(bush, '#ffb514', 0, 8.75, 4.82, 0.71, 0.71, 0.48)
  }
  // Flowering trees and bamboo on the bank.
  for (const a of [-1.24, -0.97, -0.31, 0.64, 1.1, 1.85, 2.53, -2.8, -2.23]) {
    place(34 * Math.sin(a), -34 * Math.cos(a), -a)
    tree(0, 0, between(8, 13), true)
    for (let j = 0; j < 3; j++) {
      const x = 2.2 + j * 1.4,
        h = between(1.2, 3.6)
      for (let k = 0; k < 5; k++) {
        const lean = (k - 2) * 0.16
        const length = h * (1.1 + 0.21 * Math.cos(k * 3.7))
        add(
          pole,
          '#66783d',
          x - lean * length * 0.5,
          length * 0.5,
          0,
          0.048,
          length,
          0.048,
          0,
          0,
          lean,
        )
        for (let m = 0; m < 7; m++) {
          const t = 0.56 + m * 0.075
          const side = m % 2 ? 1 : -1
          add(
            blob,
            m % 3 ? '#598737' : '#96b84a',
            x - lean * length * t + side * 0.24,
            length * t,
            0.1 * Math.sin(m),
            0.5,
            0.09,
            0.19,
            0,
            0.4 * Math.cos(k),
            side * 0.36,
          )
        }
      }
    }
  }
  const material = new T.MeshLambertMaterial({ flatShading: false })
  const timber = material.clone()
  timber.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 board;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      board=position;
      board.z+=float(gl_InstanceID)*.07;
    `,
      )
    shader.fragmentShader =
      'varying vec3 board;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      float fibre=board.x*98.+sin(board.z*13.)+1.8*sin(board.z*6.+board.x*7.);
      float grain=.88+.055*sin(fibre)+.048*sin(fibre*2.7)+.036*sin(fibre*6.1);
      diffuseColor.rgb*=grain*(1.-.54*smoothstep(.456,.5,abs(board.x)));
    `,
      )
  }
  const leaves = material.clone()
  leaves.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 branch;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      branch=position;
    `,
      )
    shader.fragmentShader =
      'varying vec3 branch;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      float mottling=sin(25.*branch.x+sin(branch.y*39.))*cos(branch.z*27.+branch.y*18.);
      diffuseColor.rgb*=.82+.31*branch.y+.08*mottling;
    `,
      )
  }
  const floaters: {
    mesh: T.InstancedMesh
    index: number
    matrix: T.Matrix4
    center: T.Vector3
    scale: number
  }[] = []
  for (const [geometry, items] of batches) {
    const mesh = new T.InstancedMesh(
      geometry,
      geometry === canopy ? leaves : geometry === plank ? timber : material,
      items.length,
    )
    items.forEach(({ matrix, color, floating }, i) => {
      if (floating)
        floaters.push({ mesh, index: i, matrix, center: floating, scale: 1 })
      mesh.setMatrixAt(i, matrix)
      mesh.setColorAt(i, color)
    })
    mesh.castShadow = true
    mesh.receiveShadow = true
    scene.add(mesh)
  }

  const adjusted = new T.Matrix4()
  const previous = new T.Vector3(Infinity, 0, 0)
  return (time: number, target: T.Vector3) => {
    for (const rotor of sails) rotor.rotation.z = time * 0.39
    if (previous.equals(target)) return
    previous.copy(target)
    // Keep a clear casting lane. Move the whole flower together with its pad.
    for (const item of floaters) {
      const scale = T.MathUtils.smoothstep(
        item.center.distanceTo(target),
        1.25,
        2.45,
      )
      if (item.scale === scale) continue
      item.scale = scale
      adjusted.copy(item.matrix)
      adjusted.elements[13]! -= (1 - scale) * 2
      item.mesh.setMatrixAt(item.index, adjusted)
      item.mesh.instanceMatrix.needsUpdate = true
    }
  }
}
