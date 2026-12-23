import { expect, test } from '@playwright/test'

test('ánh sáng Ao làng khi xoay và nhìn sát mặt nước', async ({
  page,
}, info) => {
  const errors: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error' && /shader|webgl/i.test(message.text()))
      errors.push(message.text())
  })
  page.on('pageerror', (error) => errors.push(error.message))
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.goto('/')
  await expect(page.locator('canvas[data-renderer="webgl2"]')).toBeVisible()
  await page.screenshot({ path: info.outputPath('morning.jpg') })
  await page.getByRole('button', { name: 'Xoay trái' }).click()
  await expect(page.locator('.azimuth')).toContainText('trái')
  await page.goto('/?preview=net')
  await expect(
    page.getByRole('heading', { name: 'Cá đã vào tầm!' }),
  ).toBeVisible()
  await page.screenshot({ path: info.outputPath('near-shore.jpg') })
  expect(errors).toEqual([])
})
