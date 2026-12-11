import { clarityProjectId } from '../data/analytics'

type ClarityFn = ((...args: unknown[]) => void) & { q?: IArguments[] }

declare global {
  interface Window {
    clarity?: ClarityFn
  }
}

let initialized = false

/** Load Microsoft Clarity once. */
export function initClarity(): void {
  if (initialized || typeof window === 'undefined' || !clarityProjectId) {
    return
  }
  initialized = true

  window.clarity = function clarity(..._args: unknown[]) {
    const fn = window.clarity as ClarityFn
    // eslint-disable-next-line prefer-rest-params
    ;(fn.q = fn.q || []).push(arguments)
  }

  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.clarity.ms/tag/${encodeURIComponent(clarityProjectId)}`
  document.head.appendChild(script)
}
