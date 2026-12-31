import { test, expect } from '@playwright/test'

// What the WordPress server used to do and the copy now does by itself.

test('search lists matching pages', async ({ page }) => {
  await page.goto('/search/?s=transcript')
  await expect(page.locator('#ffc-results article').first()).toBeVisible()
  await expect(page.locator('#ffc-results article a').first()).toHaveAttribute('href', /^\.\.\//)
})

test('search says so when nothing matches', async ({ page }) => {
  await page.goto('/search/?s=zzqqxx')
  await expect(page.locator('#ffc-results')).toContainText('No Results Found')
})

test('an unknown address shows the site menu', async ({ page }) => {
  await page.goto('/404.html')
  await expect(page.locator('header a').first()).toBeVisible()
  await expect(page.locator('#ffc-standard-footer')).toHaveCount(1)
})

test('the newsletter form checks its fields and shows the next step', async ({ page }) => {
  await page.goto('/our-blog/')
  const form = page.locator('form[data-ffc-to]')
  await form.scrollIntoViewIfNeeded()
  await form.locator('input[name="et_pb_signup_firstname"]').fill('Test')
  await form.locator('input[name="et_pb_signup_email"]').fill('a@example.org')
  await form.locator('.et_pb_newsletter_button').click()
  await expect(page.locator('.ffc-mail-note')).toContainText('One step left')
})

test('an old address forwards to the newer post', async ({ page }) => {
  await page.goto('/what-is-an-associate-degree/')
  await page.waitForURL(/what-is-an-associates-degree/)
})

test('Google Analytics loads only after Accept', async ({ page }) => {
  const calls: string[] = []
  await page.route(/googletagmanager\.com|google-analytics\.com/, (r) => {
    calls.push(r.request().url())
    return r.abort()
  })
  await page.goto('/about-us/')
  await page.waitForTimeout(500)
  expect(calls).toEqual([])
  await page.locator('[data-ffc-consent="decline"]').click()
  await page.reload()
  await page.waitForTimeout(500)
  expect(calls).toEqual([])
  await page.locator('#ffc-cookie-settings').click()
  await page.locator('[data-ffc-consent="accept"]').click()
  await expect.poll(() => calls.length).toBeGreaterThan(0)
})
