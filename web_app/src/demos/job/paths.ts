export const JOB_BASE = '/examples/job-tracker'

export function jobPath(subpath: string): string {
  if (subpath === '/') return JOB_BASE
  return `${JOB_BASE}${subpath}`
}

export function jobRelativePath(pathname: string): string {
  if (pathname === JOB_BASE || pathname === `${JOB_BASE}/`) return '/'
  if (pathname.startsWith(JOB_BASE)) {
    return pathname.slice(JOB_BASE.length) || '/'
  }
  return pathname
}
