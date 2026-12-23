import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

async function openPond(page: Page) {
  await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') })
  await page.clock.pauseAt(new Date('2026-01-01T00:00:01Z'))
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Ao làng' })).toBeVisible()
  await expect(page.getByLabel('Mặt ao câu cá')).toBeFocused()
}

test('ném bằng nút, giật sớm rồi ném lại với lượt sạch', async ({ page }) => {
  await openPond(page)
  const game = page.getByTestId('game')
  await page.getByRole('button', { name: /^Ném Space$/ }).click({ force: true })
  await page.clock.runFor(2400)
  await expect(game).toHaveAttribute('data-phase', 'INSPECT')
  await page
    .getByRole('button', { name: /^Giật cá Space$/ })
    .click({ force: true })
  await page.clock.runFor(50)
  await expect(game).toHaveAttribute('data-phase', 'LOST')
  await expect(
    page.getByRole('heading', { name: 'Giật quá sớm' }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Ném lại' }).click({ force: true })
  await page.clock.runFor(50)
  await expect(game).toHaveAttribute('data-phase', 'READY')
  await expect(game).toHaveAttribute('data-tick', '-1')
  await expect(game).toHaveAttribute('data-cast-id', 'tutorial-2')
})

test('pause giữ tick, chặn giật xuyên hộp thoại và trả focus để giật trúng', async ({
  page,
}) => {
  await openPond(page)
  const game = page.getByTestId('game')
  const pond = page.getByLabel('Mặt ao câu cá')
  await page.keyboard.press('Space')
  await page.clock.runFor(4120)
  await expect(game).toHaveAttribute('data-phase', 'BITE')
  await page.keyboard.press('p')
  const dialog = page.getByRole('dialog', { name: 'Đang tạm dừng' })
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('button', { name: 'Tiếp tục' })).toBeFocused()
  const tick = await game.getAttribute('data-tick')
  if (tick === null) throw new Error('Missing simulation tick')
  await page.keyboard.press('j')
  await page.clock.runFor(5000)
  await expect(game).toHaveAttribute('data-tick', tick)
  await page.keyboard.press('Enter')
  await expect(dialog).toBeHidden()
  await expect(pond).toBeFocused()
  await page.keyboard.press('Space')
  await page.clock.runFor(60)
  await expect(game).toHaveAttribute('data-phase', 'LANDED')
  await expect(
    page.getByRole('heading', { name: 'Giật hoàn hảo!' }),
  ).toBeVisible()
})

test('mất focus tự pause, rồi giật bằng chuột phải khi trở lại', async ({
  page,
}) => {
  await openPond(page)
  const game = page.getByTestId('game')
  const pond = page.getByLabel('Mặt ao câu cá')
  await pond.click({ force: true })
  await page.clock.runFor(4120)
  await expect(game).toHaveAttribute('data-phase', 'BITE')
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  const tick = await game.getAttribute('data-tick')
  if (tick === null) throw new Error('Missing simulation tick')
  await page.clock.runFor(3000)
  await expect(game).toHaveAttribute('data-tick', tick)
  await dialog.getByRole('button', { name: 'Tiếp tục' }).click({ force: true })
  await pond.click({ button: 'right', force: true })
  await page.clock.runFor(60)
  await expect(game).toHaveAttribute('data-phase', 'LANDED')
})

test('để hết cửa sổ cắn thì Core báo giật muộn', async ({ page }) => {
  await openPond(page)
  await page.keyboard.press('Space')
  await page.clock.runFor(5900)
  await expect(
    page.getByRole('heading', { name: 'Giật quá muộn' }),
  ).toBeVisible()
})

for (const [width, height] of [
  [1280, 720],
  [1440, 900],
  [1920, 1080],
] as const) {
  test(`HUD không che mặt ao tại ${width}×${height}`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/?preview=bite')
    const pond = page.getByLabel('Mặt ao câu cá')
    const status = page.getByRole('status')
    await expect(pond).toHaveAttribute('data-signal', 'bite')
    await expect(status).toContainText('Cá đã cắn!')
    const pondBox = await pond.boundingBox()
    const statusBox = await status.boundingBox()
    expect(pondBox).not.toBeNull()
    expect(statusBox).not.toBeNull()
    if (!pondBox || !statusBox) throw new Error('Missing HUD or pond layout')
    expect(statusBox.y).toBeGreaterThanOrEqual(pondBox.y + pondBox.height)
    expect(statusBox.y + statusBox.height).toBeLessThanOrEqual(height)
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width)
    await page.screenshot({ path: testInfo.outputPath('ao-lang-bite.png') })
  })
}

test('giữ nguyên tư thế giữa cú ném khi tạm dừng, tiếp tục rồi chạm nước', async ({
  page,
}) => {
  await openPond(page)
  const game = page.getByTestId('game')
  const canvas = game.locator('canvas.fishing-tackle')
  const pixels = () =>
    canvas.evaluate((element: HTMLCanvasElement) => element.toDataURL())
  await page.waitForLoadState('networkidle')
  await page.keyboard.press('Space')
  await page.clock.runFor(210)
  await expect(game).toHaveAttribute('data-phase', 'CAST')
  await page.keyboard.press('p')
  await expect(page.getByRole('dialog')).toBeVisible()
  const before = await pixels()
  await page.clock.runFor(1800)
  expect((await pixels()) === before).toBe(true)
  await page.keyboard.press('Enter')
  await page.clock.runFor(200)
  await expect(game).toHaveAttribute('data-phase', 'CAST')
  expect((await pixels()) !== before).toBe(true)
  await page.clock.runFor(350)
  await expect(game).toHaveAttribute('data-phase', 'PRESENT')
})

test('xoay, lấy lực và thả Space để ném xa, rời cửa sổ hủy lấy lực', async ({
  page,
}) => {
  await openPond(page)
  const meter = page.getByRole('meter', { name: 'Lực ném' })
  const game = page.getByTestId('game')
  await page.keyboard.down('ArrowLeft')
  await page.clock.runFor(240)
  await page.keyboard.up('ArrowLeft')
  await expect(page.locator('.azimuth')).toContainText('trái')
  await page.keyboard.down('Space')
  await page.clock.runFor(640)
  await expect(meter).toHaveAttribute('aria-valuenow', /^4\d$/)
  await expect(page.getByRole('status')).toContainText('19 m')
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  await page.keyboard.up('Space')
  await page.clock.runFor(100)
  await expect(meter).toHaveAttribute('aria-valuenow', '0')
  await page.keyboard.down('Space')
  await page.clock.runFor(1500)
  await expect(meter).toHaveAttribute('aria-valuenow', '100')
  await expect(game).toHaveAttribute('data-tick', '-1')
  await page.keyboard.up('Space')
  await page.clock.runFor(720)
  await expect(game).toHaveAttribute('data-phase', 'PRESENT')
  await expect(page.locator('.rig-summary')).toContainText('24 m')
})

test('nút xoay và giữ chuột trên Ném chọn cự ly giữa', async ({ page }) => {
  await openPond(page)
  await page.getByRole('button', { name: 'Xoay phải' }).click({ force: true })
  await expect(page.locator('.azimuth')).toContainText('phải')
  const rect = await page
    .getByRole('button', { name: 'Ném Space' })
    .boundingBox()
  if (!rect) throw new Error('Không thấy nút Ném')
  await page.mouse.move(rect.x + 12, rect.y + 12)
  await page.mouse.down()
  await page.clock.runFor(720)
  await page.mouse.move(20, 20)
  await page.mouse.up()
  await page.clock.runFor(120)
  await expect(page.locator('.rig-summary')).toContainText('19 m')
})

test('kéo trên mặt ao đổi hướng, Esc hủy ném và sóng ở READY vẫn chuyển động', async ({
  page,
}) => {
  await openPond(page)
  const canvas = page.locator('canvas.fishing-tackle')
  const water = () =>
    canvas.evaluate((element: HTMLCanvasElement) => element.toDataURL())
  const before = await water()
  await page.clock.runFor(320)
  if ((await canvas.getAttribute('data-renderer')) === 'webgl2') {
    expect((await water()) !== before).toBe(true)
  }
  await page.mouse.move(690, 380)
  await page.mouse.down()
  await page.mouse.move(100, 380)
  await expect(page.locator('.azimuth')).toContainText('trái')
  await page.keyboard.press('Escape')
  await page.mouse.up()
  await page.clock.runFor(120)
  await expect(page.getByTestId('game')).toHaveAttribute('data-phase', 'READY')
  await expect(page.getByRole('meter')).toHaveAttribute('aria-valuenow', '0')
})

test('đi quanh ao, dừng khi lấy lực, giữ vị trí qua ném lại', async ({
  page,
}) => {
  await openPond(page)
  const game = page.getByTestId('game')
  const pos = () => game.getAttribute('data-position')
  const start = await pos()
  await page.keyboard.down('d')
  await page.clock.runFor(2800)
  const east = await pos()
  expect(east).not.toEqual(start)
  await expect(
    page.getByRole('img', { name: 'Vị trí câu · Bãi sen' }),
  ).toBeVisible()
  await page.keyboard.down('Space')
  await page.clock.runFor(560)
  expect(await pos()).toBe(east)
  await page.keyboard.up('Space')
  await page.keyboard.up('d')
  await page.clock.runFor(2420)
  await page.keyboard.press('a')
  expect(await pos()).toBe(east)
  await page.keyboard.press('j')
  await page.clock.runFor(80)
  await page.getByRole('button', { name: 'Ném lại' }).click({ force: true })
  await page.clock.runFor(80)
  expect(await pos()).toBe(east)
  await page
    .getByRole('button', { name: 'Tiến ra mép cầu W' })
    .click({ force: true })
  await page.clock.runFor(100)
  expect(await pos()).not.toBe(east)
  await expect(game).toHaveAttribute('data-tick', '-1')
})
