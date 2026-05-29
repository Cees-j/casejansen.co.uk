export const BARBER_BASE = '/examples/barber-dashboard'

export function barberPath(subpath: string): string {
  if (subpath === '/') return BARBER_BASE
  return `${BARBER_BASE}${subpath}`
}

export function barberRelativePath(pathname: string): string {
  if (pathname === BARBER_BASE || pathname === `${BARBER_BASE}/`) return '/'
  if (pathname.startsWith(BARBER_BASE)) {
    return pathname.slice(BARBER_BASE.length) || '/'
  }
  return pathname
}
