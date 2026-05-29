import { expect, test } from '@playwright/test'

const DEMO = '/examples/barber-dashboard'

/** useFakeLoading() shows skeletons for ~500ms on dashboard and members */
async function waitForDemoReady(page: import('@playwright/test').Page) {
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible({ timeout: 10_000 })
  await expect(page.getByText('Active members', { exact: true })).toBeVisible()
}

async function waitForMembersReady(page: import('@playwright/test').Page) {
  await expect(page.getByRole('heading', { name: 'Members' })).toBeVisible({ timeout: 10_000 })
  await expect(page.getByPlaceholder('Search by name, email, phone…')).toBeVisible()
}

test.describe('Barber dashboard demo', () => {
  test('examples gallery lists the barbershop dashboard', async ({ page }) => {
    await page.goto('/examples')
    await expect(page.getByRole('heading', { name: 'Barbershop membership dashboard' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Try interactive demo' }).nth(1)).toHaveAttribute(
      'href',
      DEMO,
    )
  })

  test('dashboard loads with branding, stats, and charts', async ({ page }) => {
    await page.goto(DEMO)
    await expect(page.getByText('Interactive demo — sample data only')).toBeVisible()
    await waitForDemoReady(page)
    await expect(page.getByText('MRR')).toBeVisible()
    await expect(page.getByText("Today's schedule")).toBeVisible()
    await expect(page.getByText('Recent sign-ups')).toBeVisible()
    await expect(page.getByText('Alerts')).toBeVisible()
    await expect(page.getByText('Failed payments')).toBeVisible()
  })

  test('main sections load via routes', async ({ page }) => {
    await page.goto(`${DEMO}/members`)
    await waitForMembersReady(page)

    await page.goto(`${DEMO}/checkin`)
    await expect(page.getByRole('heading', { name: 'Check-in' })).toBeVisible()

    await page.goto(`${DEMO}/payments`)
    await expect(page.getByRole('heading', { name: 'Payments' })).toBeVisible()

    await page.goto(`${DEMO}/reports`)
    await expect(page.getByRole('heading', { name: 'Reports' })).toBeVisible()
  })

  test('dashboard alert links navigate to payments and members', async ({ page }) => {
    await page.goto(DEMO)
    await waitForDemoReady(page)

    await page.getByRole('link', { name: 'Review payments →' }).click()
    await expect(page).toHaveURL(/\/payments$/)
    await expect(page.getByRole('heading', { name: 'Payments' })).toBeVisible()

    await page.goto(DEMO)
    await waitForDemoReady(page)
    await page.getByRole('link', { name: 'View members →' }).click()
    await expect(page).toHaveURL(/\/members$/)
    await waitForMembersReady(page)
  })

  test('members search filters the list', async ({ page }) => {
    await page.goto(`${DEMO}/members`)
    await waitForMembersReady(page)

    await page.getByPlaceholder('Search by name, email, phone…').fill('James')
    await expect(page.getByRole('row', { name: /James Walker/i })).toBeVisible()
    await expect(page.getByRole('row', { name: /Oliver Hughes/i })).not.toBeVisible()
  })

  test('member profile opens from members list', async ({ page }) => {
    await page.goto(`${DEMO}/members`)
    await waitForMembersReady(page)

    await page.getByRole('row', { name: /James Walker/i }).click()
    await page.getByRole('link', { name: /View full profile/i }).click()
    await expect(page).toHaveURL(/\/members\/m1$/)
    await expect(page.getByRole('heading', { name: 'James Walker', level: 1 })).toBeVisible()
  })

  test('check-in search finds a member by name', async ({ page }) => {
    await page.goto(`${DEMO}/checkin`)
    await page.getByPlaceholder('Member name or phone…').fill('James Walker')
    await expect(page.getByRole('link', { name: 'James Walker' })).toBeVisible()
  })

  test('check-in shows add-member prompt for unknown search', async ({ page }) => {
    await page.goto(`${DEMO}/checkin`)
    await page.getByPlaceholder('Member name or phone…').fill('Nobody McFakeface')
    await expect(page.getByText(/No member found/i)).toBeVisible()
    await expect(page.getByRole('button', { name: /Add new member/i })).toBeVisible()
  })

  test('command palette opens and lists members', async ({ page }) => {
    await page.goto(DEMO)
    await waitForDemoReady(page)

    await page.keyboard.press('Control+K')
    await expect(page.getByRole('dialog')).toBeVisible()
    await expect(page.getByPlaceholder('Search members…')).toBeVisible()
    await expect(page.getByRole('option', { name: /James Walker/i })).toBeVisible()

    await page.getByRole('option', { name: /James Walker/i }).click()
    await expect(page).toHaveURL(/\/members\/m1$/)
  })

  test('dark mode toggle applies to demo scope', async ({ page }) => {
    await page.goto(DEMO)
    await waitForDemoReady(page)

    const demoRoot = page.locator('#demo-root')
    await expect(demoRoot).not.toHaveClass(/dark/)

    await page.getByRole('button', { name: 'Toggle theme' }).click()
    await expect(demoRoot).toHaveClass(/dark/)

    await page.getByRole('button', { name: 'Toggle theme' }).click()
    await expect(demoRoot).not.toHaveClass(/dark/)
  })

  test('back link returns to examples gallery', async ({ page }) => {
    await page.goto(DEMO)
    await waitForDemoReady(page)

    await page.getByRole('link', { name: 'Back to examples' }).click()
    await expect(page).toHaveURL('/examples')
    await expect(page.getByRole('heading', { name: 'Barbershop membership dashboard' })).toBeVisible()
  })

  test('no console errors on primary navigation flows', async ({ page }) => {
    const errors: string[] = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text())
    })

    await page.goto(DEMO)
    await waitForDemoReady(page)
    await page.goto(`${DEMO}/members`)
    await waitForMembersReady(page)
    await page.goto(`${DEMO}/checkin`)
    await page.goto(`${DEMO}/payments`)

    expect(errors).toEqual([])
  })
})
