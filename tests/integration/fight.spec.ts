import { expect, test, type Page } from '@playwright/test'

async function advance(page: Page, steps = 1) {
  // Jump by less than the interruption threshold, leaving Core to run all physics steps.
  for (let i = 0; i < steps; i++) await page.clock.fastForward(160)
  return page
    .getByTestId('game')
    .evaluate((element) => ({ ...element.dataset }))
}

test('live Ao làng · giật, nhấc cá, tạm dừng và ném lại', async ({
  page,
}, info) => {
  test.setTimeout(120000)
  const errors: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error' && message.text().includes('Shader Error'))
      errors.push(message.text())
  })
  page.on('pageerror', (err) => errors.push(err.message))
  await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') })
  await page.clock.pauseAt(new Date('2026-01-01T00:00:01Z'))
  await page.goto('/')
  const game = page.getByTestId('game')
  await expect(page.getByLabel('Mặt ao câu cá')).toBeFocused()
  await page.keyboard.press('d')
  await advance(page, 2)
  const position = await game.getAttribute('data-position')
  for (const perfect of [true, false]) {
    await page.keyboard.press('Space')
    await advance(page, perfect ? 26 : 30)
    await expect(game).toHaveAttribute('data-phase', 'BITE')
    if (perfect) await page.keyboard.down('Space')
    else
      await page
        .getByLabel('Mặt ao câu cá')
        .click({ button: 'right', force: true })
    await advance(page, 2)
    await expect(game).toHaveAttribute('data-phase', 'LANDED')
    await expect(
      page.getByRole('heading', {
        name: perfect ? 'Giật hoàn hảo!' : 'Cá đã mắc câu!',
      }),
    ).toBeVisible()
    const retry = page.getByRole('button', { name: 'Ném lại' })
    await expect(retry).toHaveCount(0)
    await page.screenshot({ path: info.outputPath('lift-' + perfect + '.png') })
    await page.keyboard.press('p')
    await expect(page.getByRole('dialog')).toBeVisible()
    if (perfect) await page.keyboard.up('Space')
    const lift = await game.getAttribute('data-lift')
    await advance(page, 12)
    expect(await game.getAttribute('data-lift')).toBe(lift)
    await page.keyboard.press('Enter')
    if (perfect) {
      await page.keyboard.down('Space')
      await advance(page, 8)
      expect(
        Number(await game.getAttribute('data-lift')) - Number(lift),
      ).toBeGreaterThan(80)
      await page.keyboard.up('Space')
    }
    await advance(page, 16)
    await expect(
      page.getByRole('heading', { name: 'Rô phi · 650 g' }),
    ).toBeVisible()
    await expect(
      page.getByRole('button', { name: /Vợt|Thu W|Nhả/ }),
    ).toHaveCount(0)
    await page.screenshot({ path: info.outputPath('won-' + perfect + '.png') })
    await retry.click({ force: true })
    await advance(page)
    await expect(game).toHaveAttribute('data-phase', 'READY')
    await expect(game).toHaveAttribute('data-position', position!)
    if (perfect) {
      await page.setViewportSize({ width: 390, height: 844 })
      await page.emulateMedia({ reducedMotion: 'reduce' })
    }
  }
  expect(errors).toEqual([])
})
