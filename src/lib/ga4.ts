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
  trackGa4Event('page_view', {
    page_path: path || '/',
    page_location: window.location.href,
    page_title: document.title,
  })
}

type Ga4Param = string | number | boolean | undefined

/** Fire a custom GA4 event (also used for key events in the GA UI). */
export function trackGa4Event(
  name: string,
  params?: Record<string, Ga4Param>,
): void {
  if (!canTrack()) return
  initGa4()
  if (!window.gtag) return

  const cleaned: Record<string, string | number | boolean> = {}
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined) cleaned[key] = value
    }
  }

  window.gtag('event', name, cleaned)
}

/** Fire once per browser session when a section scrolls into view. */
export function trackGa4SectionViewOnce(
  sectionId: string,
  eventName: string,
): () => void {
  if (typeof window === 'undefined' || !canTrack()) return () => {}

  const storageKey = `ga4_section_${sectionId}`
  try {
    if (sessionStorage.getItem(storageKey)) return () => {}
  } catch {
    // private mode / blocked storage — still observe once this page load
  }

  const el = document.getElementById(sectionId)
  if (!el) return () => {}

  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting) return
      try {
        sessionStorage.setItem(storageKey, '1')
      } catch {
        // ignore
      }
      trackGa4Event(eventName, { section_id: sectionId })
      observer.disconnect()
    },
    { threshold: 0.35 },
  )

  observer.observe(el)
  return () => observer.disconnect()
}
