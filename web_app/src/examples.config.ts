/**
 * Portfolio examples shown on /examples.
 * Each entry can link to an interactive demo route under /examples/…
 */
export type Example = {
  id: string
  title: string
  description: string
  demoPath: string
}

export const examples: Example[] = [
  {
    id: 'instant-quote',
    title: 'Instant quote calculator',
    description:
      'A customer-facing quote form for a landscaping business. Pick the job, adjust the size, and watch the ballpark price update live — with mock email previews for the customer and owner.',
    demoPath: '/examples/instant-quote',
  },
  {
    id: 'barber-dashboard',
    title: 'Barbershop membership dashboard',
    description:
      'An admin panel for a barbershop running visit-based memberships. Track members, check-ins, payments, tiers, and reports — all on mock data with a command palette and dark mode.',
    demoPath: '/examples/barber-dashboard',
  },
  {
    id: 'job-tracker',
    title: 'Workshop job profit tracker',
    description:
      'A kanban dashboard for a joinery workshop. Track quoted vs actual margin on every job, log time and materials, and spot the ones going underwater before you invoice.',
    demoPath: '/examples/job-tracker',
  },
]
