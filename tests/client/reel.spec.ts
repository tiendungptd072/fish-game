import { expect, test } from '@playwright/test'

for (const control of ['W', 'mouse']) {
  test(
    'giữ nguyên cá sau J dù vô tình bấm ' + control + ' trong cùng khung hình',
    async ({ page }) => {
      await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') })
      await page.clock.pauseAt(new Date('2026-01-01T00:00:01Z'))
      await page.goto('/')
      const game = page.getByTestId('game')
      await expect(page.getByLabel('Mặt ao câu cá')).toBeFocused()
      await page.clock.runFor(50)
      await page.keyboard.press('Space')
      for (let i = 0; i < 26; i++) await page.clock.fastForward(160)
      await expect(game).toHaveAttribute('data-phase', 'BITE')
      await page.keyboard.press('j')
      if (control === 'W') await page.keyboard.down('w')
      else {
        await page.mouse.move(720, 450)
        await page.mouse.down()
      }
      await page.clock.runFor(650)
      await expect(game).toHaveAttribute('data-phase', 'LANDED')
      await expect(page.getByRole('button', { name: 'Ném lại' })).toHaveCount(0)
      await expect(page.getByRole('button', { name: 'Thu W' })).toHaveCount(0)
      await expect(page.getByRole('button', { name: 'Nhả Space' })).toHaveCount(
        0,
      )
      expect(await game.getAttribute('data-reeling')).toBe('false')
      await expect(page.locator('.rig-summary')).toHaveCount(0)
      if (control === 'W') await page.keyboard.up('w')
      else await page.mouse.up()
      await page.clock.runFor(80)
      await expect(game).toHaveAttribute('data-reeling', 'false')
    },
  )
}
