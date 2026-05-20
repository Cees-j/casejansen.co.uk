/** Convert a YouTube, Vimeo, or Loom share URL to an embed URL. */
export function toEmbedUrl(url: string): string | null {
  const trimmed = url.trim()
  if (!trimmed) return null

  if (
    trimmed.includes('/embed/') ||
    trimmed.includes('player.vimeo.com/video/')
  ) {
    return trimmed
  }

  const youtube = trimmed.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]+)/,
  )
  if (youtube) return `https://www.youtube.com/embed/${youtube[1]}`

  const vimeo = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/)
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`

  const loom = trimmed.match(/loom\.com\/(?:share|embed)\/([\w-]+)/)
  if (loom) return `https://www.loom.com/embed/${loom[1]}`

  return null
}
