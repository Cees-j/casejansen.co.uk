/**
 * Update these values before deploying.
 * Copy .env.example to .env and set VITE_FORMSPREE_ENDPOINT for the contact form.
 */
export const site = {
  name: 'Case Jansen',
  town: 'West Midlands',
  /** Set when ready to show in contact section or use as mailto fallback */
  email: '',
  linkedIn: '',
} as const

export const formspreeEndpoint = import.meta.env.VITE_FORMSPREE_ENDPOINT as
  | string
  | undefined
