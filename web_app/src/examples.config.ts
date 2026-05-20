/**
 * Add client work examples here. Paste a YouTube, Vimeo, or Loom share URL —
 * it will be embedded on /examples automatically.
 */
export type Example = {
  id: string
  title: string
  description: string
  videoUrl: string
}

export const examples: Example[] = [
  {
    id: 'job-costing',
    title: 'Job costing app',
    description:
      'Built to replace manual spreadsheet tracking. It helps a business price work, track costs, and see whether each job is profitable without digging through separate files.',
    videoUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
  },
]
