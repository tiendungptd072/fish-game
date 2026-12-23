import { test, expect } from '@playwright/test'
for (const [query, phase] of [
  ['', 'READY'],
  ['?preview=bite', 'BITE'],
  ['?preview=danger', 'FIGHT'],
  ['?preview=won', 'LANDED'],
  ['?preview=lost', 'LOST'],
] as const) {
  test('mount ' + phase, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.goto('/' + query)
    const root = page.getByTestId('game')
    await expect(root).toBeVisible()
    await expect(root).toHaveAttribute('data-mode', query ? 'preview' : 'live')
    await expect(root).toHaveAttribute('data-phase', phase)
    expect(errors).toEqual([])
  })
}
