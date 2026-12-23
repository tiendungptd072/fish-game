import { handPivot, splashTicks } from './castMotion'
import type { castMotion, Point } from './castMotion'
import type { Phase } from '../../common/contracts'

type Pose = ReturnType<typeof castMotion>
type Context = CanvasRenderingContext2D

function ring(ctx: Context, center: Point, radius: number, alpha: number) {
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.beginPath()
  ctx.ellipse(center.x, center.y, radius, radius * 0.235, 0, 0, 2 * Math.PI)
  ctx.lineWidth = 2.5
  ctx.strokeStyle = '#0c4a44a0'
  ctx.stroke()
  ctx.lineWidth = 1.4
  ctx.strokeStyle = '#ecffe9'
  ctx.stroke()
  ctx.restore()
}

function splash(ctx: Context, target: Point, tick: number) {
  for (const delay of [0, 6, 12]) {
    const age = (tick - delay) / (splashTicks - delay)
    if (age >= 0 && age < 1)
      ring(ctx, target, 6 + 77 * Math.sqrt(age), 0.93 * (1 - age))
  }
  ctx.save()
  for (let i = 0; i < 19; i++) {
    const age = tick / (9 + ((i * 7) % 12))
    if (age >= 1) continue
    const angle = i * 2.4
    const reach = 7 + age * (22 + i)
    const height = 11 + ((i * 13) % 29)
    const x = target.x + Math.cos(angle) * reach
    const y =
      target.y + Math.sin(angle) * reach * 0.22 - 4 * height * age * (1 - age)
    ctx.beginPath()
    ctx.ellipse(
      x,
      y,
      1 + (i % 2),
      2.5 + (i % 3),
      Math.cos(angle) * (1 - age),
      0,
      Math.PI * 2,
    )
    ctx.fillStyle = i % 3 === 0 ? '#b3fff5' : '#fffdda'
    ctx.globalAlpha = 0.88 * (1 - age ** 3)
    ctx.fill()
  }
  ctx.restore()
}

function drawRod(ctx: Context, pose: Pose, hand: HTMLImageElement) {
  const { spine, grip, rotation, handSize } = pose
  const radius = handSize * 0.018
  const guides: Point[] = []
  const upper: Point[] = []
  const lower: Point[] = []
  const bands: { center: Point; angle: number; width: number }[] = []
  // Each cross section is perpendicular to the local shaft, including at the tip.
  spine.forEach((center, i) => {
    const from = spine[Math.max(0, i - 1)]!
    const to = spine[Math.min(spine.length - 1, i + 1)]!
    const angle = Math.atan2(from.y - to.y, from.x - to.x)
    const fraction = i / (spine.length - 1)
    const half = radius * (1 - fraction) + fraction
    const offset = (distance: number) => ({
      x: center.x - Math.sin(angle) * distance,
      y: center.y + Math.cos(angle) * distance,
    })
    upper.push(offset(-half))
    lower.push(offset(half))
    if ([4, 11, 16, 20, 22].includes(i)) {
      bands.push({ center, angle, width: half * 2 })
      guides.push(offset(half * 2.25))
    }
  })

  ctx.save()
  ctx.beginPath()
  for (const p of upper) ctx.lineTo(p.x, p.y)
  for (const p of lower.reverse()) ctx.lineTo(p.x, p.y)
  ctx.closePath()
  ctx.fillStyle = '#514236'
  ctx.fill()
  ctx.strokeStyle = '#211a15'
  ctx.lineWidth = 1.1
  ctx.stroke()
  ctx.clip()
  ctx.beginPath()
  for (const point of upper) ctx.lineTo(point.x, point.y)
  ctx.strokeStyle = '#d3c7a7b8'
  ctx.lineWidth = 3
  ctx.stroke()
  ctx.restore()

  // Thread the reel through the guides, keeping both ends attached as the wrist turns.
  const spoolX = (0.19 - handPivot.x) * handSize
  const spoolY = (0.53 - handPivot.y) * handSize
  ctx.beginPath()
  ctx.moveTo(
    grip.x + Math.cos(rotation) * spoolX - Math.sin(rotation) * spoolY,
    grip.y + Math.sin(rotation) * spoolX + Math.cos(rotation) * spoolY,
  )
  for (const guide of guides) ctx.lineTo(guide.x, guide.y)
  ctx.strokeStyle = '#f9f5cede'
  ctx.lineWidth = 0.85
  ctx.stroke()

  bands.forEach(({ center, angle, width }) => {
    ctx.save()
    ctx.translate(center.x, center.y)
    ctx.rotate(angle)
    ctx.fillStyle = '#b47937'
    ctx.fillRect(-3, -width / 2, 6, width)
    ctx.fillStyle = '#fed789'
    ctx.fillRect(-2, -width / 2, 1.4, width)
    ctx.beginPath()
    ctx.ellipse(
      0,
      width * 1.125,
      1 + width * 0.32,
      1.2 + width * 0.55,
      0,
      0,
      Math.PI * 2,
    )
    ctx.strokeStyle = '#302e23'
    ctx.lineWidth = 2.6
    ctx.stroke()
    ctx.strokeStyle = '#e8e9d3'
    ctx.lineWidth = 1
    ctx.stroke()
    ctx.restore()
  })

  ctx.save()
  ctx.translate(grip.x, grip.y)
  ctx.rotate(rotation)
  if (hand.naturalWidth > 0) {
    ctx.drawImage(
      hand,
      -handPivot.x * handSize,
      -handPivot.y * handSize,
      handSize,
      handSize,
    )
  } else {
    ctx.rotate(Math.atan2(441, 492))
    ctx.fillStyle = '#ae7948'
    ctx.fillRect(-handSize * 0.55, -radius * 2, handSize * 1.2, radius * 4)
  }
  ctx.restore()
}

function drawFloat(ctx: Context, pose: Pose) {
  ctx.save()
  ctx.translate(pose.float.x, pose.float.y)
  ctx.rotate(pose.tilt)
  ctx.scale(pose.scale, pose.scale)
  ctx.beginPath()
  ctx.moveTo(-1.8, -21)
  ctx.lineTo(-1.8, -32)
  ctx.arc(0, -32, 1.8, Math.PI, 2 * Math.PI)
  ctx.lineTo(1.8, -21)
  ctx.bezierCurveTo(8, -18, 8, -1, 3, 1)
  ctx.lineTo(-3, 1)
  ctx.bezierCurveTo(-8, -1, -8, -18, -1.8, -21)
  ctx.closePath()
  const color = ctx.createLinearGradient(0, -33, 0, 2)
  color.addColorStop(0, '#ff8449')
  color.addColorStop(0.54, '#e33319')
  color.addColorStop(0.55, '#fff6dc')
  color.addColorStop(0.86, '#fff6dc')
  color.addColorStop(0.87, '#203b30')
  ctx.strokeStyle = '#452e1e'
  ctx.lineWidth = 2.2
  ctx.stroke()
  ctx.fillStyle = color
  ctx.fill()
  ctx.clip()
  const gloss = ctx.createLinearGradient(-6, 0, 6, 0)
  gloss.addColorStop(0, '#25150e50')
  gloss.addColorStop(0.26, '#fffde094')
  gloss.addColorStop(0.5, '#ffebba00')
  gloss.addColorStop(1, '#361a0b88')
  ctx.fillStyle = gloss
  ctx.fillRect(-7, -34, 14, 36)
  ctx.restore()
}

export function drawTackle(
  ctx: Context,
  pose: Pose,
  phase: Phase,
  hand: HTMLImageElement,
  height: number,
  reduced: boolean,
) {
  const { tip, float, target, landing } = pose
  if (phase === 'READY') {
    ctx.setLineDash([4, 4])
    ring(ctx, target, 26, 0.87)
    ctx.setLineDash([])
  } else if (phase === 'BITE') {
    ring(ctx, float, 46, 0.98)
    ring(ctx, float, 66, 0.75)
  } else if (phase === 'PRESENT' || phase === 'INSPECT') {
    ring(ctx, target, 20, 0.78)
    ring(ctx, target, 34, 0.32)
    if (!reduced && landing !== null && landing < splashTicks)
      splash(ctx, target, landing)
  }

  if (phase === 'FIGHT' || phase === 'LANDED') {
    const won = phase === 'LANDED'
    const scale = won ? Math.min(3, height / 260) : 1
    ctx.save()
    ctx.translate(target.x, won ? height * 0.46 : target.y)
    if (won) ctx.rotate(-Math.PI / 2)
    ctx.scale(scale, scale)
    ctx.fillStyle = won ? '#419b97' : '#145467aa'
    ctx.beginPath()
    ctx.ellipse(0, 0, 33, 16, 0, 0, Math.PI * 2)
    ctx.moveTo(26, 0)
    ctx.lineTo(46, -12)
    ctx.lineTo(46, 12)
    ctx.fill()
    ctx.fillStyle = '#fff7bc'
    ctx.beginPath()
    ctx.arc(-20, -3, 4, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
    if (won) {
      ctx.beginPath()
      ctx.moveTo(tip.x, tip.y)
      ctx.lineTo(target.x, height * 0.46 - 33 * scale)
      ctx.strokeStyle = '#fffbe4'
      ctx.stroke()
      drawRod(ctx, pose, hand)
      return
    }
    ring(ctx, target, 48, 0.64)
  }
  if (phase !== 'LOST') {
    const sag = height * pose.slack
    ctx.beginPath()
    ctx.moveTo(tip.x, tip.y)
    ctx.quadraticCurveTo(
      (tip.x + float.x) / 2,
      (tip.y + float.y) / 2 + sag,
      float.x,
      float.y,
    )
    ctx.strokeStyle = '#16302a98'
    ctx.lineWidth = 2.2
    ctx.stroke()
    ctx.strokeStyle = '#ffffe3d1'
    ctx.lineWidth = 1
    ctx.stroke()
    if (phase !== 'FIGHT' && phase !== 'BITE') drawFloat(ctx, pose)
  }
  drawRod(ctx, pose, hand)
}
