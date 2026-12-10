/** Hanya path internal yang diterima (mencegah open redirect lewat ?next=). */
export function resolveRedirectTarget(nextParam: string | null): string {
  if (!nextParam) return '/'
  if (
    !nextParam.startsWith('/') ||
    nextParam.startsWith('//') ||
    nextParam.startsWith('/\\') ||
    nextParam.startsWith('/login')
  ) {
    return '/'
  }
  return nextParam
}
