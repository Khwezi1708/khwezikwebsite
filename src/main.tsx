import { MotionConfig } from 'framer-motion'
import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { isPublicSitePath, normalizePath } from './data/sections'
import {
  applyMotionDocumentClasses,
  useMotionProfile,
} from './hooks/useMotionProfile'
import { initClarity } from './lib/clarity'
import { initGa4, trackGa4Pageview } from './lib/ga4'
import {
  installSectionLinkInterception,
  migrateHashToPath,
  scheduleScrollToLocationSection,
} from './lib/sectionNav'
import { recordPageview } from './lib/traffic'
import { HiddenAnalytics } from './pages/HiddenAnalytics'
import { NotFound } from './pages/NotFound'
import './styles/global.css'

applyMotionDocumentClasses()

function trackPublicView() {
  void recordPageview()
  trackGa4Pageview()
}

function PublicSite() {
  const { soft } = useMotionProfile()

  useEffect(() => {
    migrateHashToPath()
    initGa4()
    initClarity()
    trackPublicView()

    const cancelScroll = scheduleScrollToLocationSection('auto')
    const cancelIntercept = installSectionLinkInterception(() => {
      trackPublicView()
    })

    return () => {
      cancelScroll()
      cancelIntercept()
    }
  }, [])

  return (
    <MotionConfig reducedMotion={soft ? 'always' : 'user'}>
      <App />
    </MotionConfig>
  )
}

const path = normalizePath(window.location.pathname)

function resolveView() {
  if (path === '/hiddenanalytics') {
    return <HiddenAnalytics />
  }
  if (isPublicSitePath(path)) {
    return <PublicSite />
  }
  return <NotFound />
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>{resolveView()}</StrictMode>,
)

// Hand off from HTML boot splash once the React tree has painted.
requestAnimationFrame(() => {
  requestAnimationFrame(() => {
    document.documentElement.classList.add('is-booted')
  })
})
