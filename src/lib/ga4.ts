import { gaMeasurementId } from '../data/analytics'

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    dataLayer?: any[]
    gtag?: (...args: unknown[]) => void
  }
}

let initialized = false

function canTrack(): boolean {
  return typeof window !== 'undefined' && Boolean(gaMeasurementId)
}

/** Load gtag.js once and configure the GA4 property. */
export function initGa4(): void {
  if (initialized || !canTrack()) return
  initialized = true

  window.dataLayer = window.dataLayer || []
  // gtag.js expects the Arguments object on dataLayer (not a plain array).
  window.gtag = function gtag(..._args: unknown[]) {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments)
  }

  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaMeasurementId)}`
  document.head.appendChild(script)

  window.gtag('js', new Date())
  window.gtag('config', gaMeasurementId, {
    send_page_view: false,
    anonymize_ip: true,
  })
}

/** SPA pageview for path-based section routes. */
export function trackGa4Pageview(path = window.location.pathname): void {
  if (!canTrack()) return
  initGa4()
  if (!window.gtag) return

  const pagePath = path || '/'
  window.gtag('event', 'page_view', {
    page_path: pagePath,
    page_location: window.location.href,
    page_title: document.title,
  })
}
