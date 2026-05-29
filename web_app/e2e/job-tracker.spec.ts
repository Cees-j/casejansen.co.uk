import { expect, test } from '@playwright/test'

const DEMO = '/examples/job-tracker'

async function waitForDashboard(page: import('@playwright/test').Page) {
  await expect(page.getByRole('heading', { name: 'Dashboard', level: 1 })).toBeVisible({
    timeout: 10_000,
  })
  await expect(page.getByText('Live profit on every job')).toBeVisible()
}

test.describe('Job tracker demo', () => {
  test('examples gallery lists the workshop job tracker', async ({ page }) => {
    await page.goto('/examples')
    await expect(page.getByRole('heading', { name: 'Workshop job profit tracker' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Try interactive demo' }).nth(2)).toHaveAttribute(
      'href',
      DEMO,
    )
  })

  test('dashboard loads with KPIs and kanban columns', async ({ page }) => {
    await page.goto(DEMO)
    await expect(page.getByText('Interactive demo — sample data only')).toBeVisible()
    await waitForDashboard(page)

    await expect(page.getByText('Jobs this month')).toBeVisible()
    await expect(page.getByText('Avg margin')).toBeVisible()
    await expect(page.getByText('Jobs losing money')).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Quoted', exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'In Progress', exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Done', exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Invoiced', exact: true })).toBeVisible()
    await expect(page.getByText('Henderson Kitchen Island')).toBeVisible()
  })

  test('main sections load via routes', async ({ page }) => {
    await page.goto(`${DEMO}/time`)
    await expect(page.getByRole('heading', { name: 'Log time' })).toBeVisible()
    await expect(page.getByRole('button', { name: /1 hour/i })).toBeVisible()

    await page.goto(`${DEMO}/materials`)
    await expect(page.getByRole('heading', { name: 'Materials' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Add purchase' })).toBeVisible()

    await page.goto(`${DEMO}/reports`)
    await expect(page.getByRole('heading', { name: 'Reports' })).toBeVisible()
    await expect(page.getByText('Estimated vs actual margin by job')).toBeVisible()
    await expect(page.getByText('Least profitable customers')).toBeVisible()
  })

  test('job detail opens from kanban card', async ({ page }) => {
    await page.goto(DEMO)
    await waitForDashboard(page)

    await page.getByText('Henderson Kitchen Island').click()
    await expect(page).toHaveURL(/\/examples\/job-tracker\/jobs\/[^/]+$/)
    await expect(page.getByRole('heading', { name: 'Henderson Kitchen Island', level: 1 })).toBeVisible()
    await expect(page.getByText('Live margin')).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Quote' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Actual tracking' })).toBeVisible()
  })

  test('new job dialog creates a job and navigates to detail', async ({ page }) => {
    await page.goto(DEMO)
    await waitForDashboard(page)

    await page.getByRole('button', { name: 'New job' }).click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await expect(page.getByRole('heading', { name: 'New job' })).toBeVisible()

    await page.getByPlaceholder('e.g. Henderson').fill('Test Customer')
    await page.getByPlaceholder('e.g. Kitchen island').fill('Playwright Test Bench')
    await page.getByRole('button', { name: 'Create job' }).click()

    await expect(page).toHaveURL(/\/examples\/job-tracker\/jobs\/[^/]+$/)
    await expect(page.getByRole('heading', { name: 'Playwright Test Bench', level: 1 })).toBeVisible()
    await expect(page.getByText('Test Customer')).toBeVisible()
  })

  test('log time adds hours to selected job', async ({ page }) => {
    await page.goto(`${DEMO}/time`)
    await expect(page.getByRole('heading', { name: 'Log time' })).toBeVisible()

    await page.locator('select').first().selectOption({ label: 'Henderson Kitchen Island — Henderson' })

    const hoursPanel = page.locator('.rounded-xl.bg-card.border').filter({ hasText: 'Hours logged so far' })
    const hoursBefore = await hoursPanel.locator('.text-3xl.font-semibold').textContent()
    await page.getByRole('button', { name: /1 hour/i }).click()
    await expect(page.getByText('Logged 1h')).toBeVisible()

    const hoursAfter = await hoursPanel.locator('.text-3xl.font-semibold').textContent()
    expect(Number.parseFloat(hoursAfter ?? '0')).toBeGreaterThan(Number.parseFloat(hoursBefore ?? '0'))
  })

  test('materials form adds a purchase', async ({ page }) => {
    await page.goto(`${DEMO}/materials`)
    await expect(page.getByRole('heading', { name: 'Materials' })).toBeVisible()

    await page.getByPlaceholder('Oak boards, hinges, etc.').fill('Test screws pack')
    await page.getByPlaceholder('Timber Co').fill('Hardware Direct')
    await page.getByPlaceholder('0').fill('42')
    await page.getByRole('button', { name: 'Add material' }).click()

    await expect(page.getByText('Material added')).toBeVisible()
    await expect(page.getByText('Test screws pack')).toBeVisible()
  })

  test('reset demo data restores the board', async ({ page }) => {
    await page.goto(DEMO)
    await waitForDashboard(page)

    await page.getByRole('button', { name: 'New job' }).click()
    await page.getByPlaceholder('e.g. Henderson').fill('Temp')
    await page.getByPlaceholder('e.g. Kitchen island').fill('Temp Job To Reset')
    await page.getByRole('button', { name: 'Create job' }).click()
    await expect(page.getByRole('heading', { name: 'Temp Job To Reset' })).toBeVisible()

    await page.goto(DEMO)
    await page.getByRole('button', { name: 'Reset demo data' }).click()
    await waitForDashboard(page)
    await expect(page.getByText('Temp Job To Reset')).not.toBeVisible()
    await expect(page.getByText('Henderson Kitchen Island')).toBeVisible()
  })

  test('back link returns to examples gallery', async ({ page }) => {
    await page.goto(DEMO)
    await waitForDashboard(page)

    await page.getByRole('link', { name: 'Back to examples' }).click()
    await expect(page).toHaveURL('/examples')
    await expect(page.getByRole('heading', { name: 'Workshop job profit tracker' })).toBeVisible()
  })

  test('no console errors on primary navigation flows', async ({ page }) => {
    const errors: string[] = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text())
    })

    await page.goto(DEMO)
    await waitForDashboard(page)
    await page.getByText('Henderson Kitchen Island').click()
    await page.goto(`${DEMO}/time`)
    await page.goto(`${DEMO}/materials`)
    await page.goto(`${DEMO}/reports`)

    expect(errors).toEqual([])
  })
})
