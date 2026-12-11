import { useState, useEffect, lazy, Suspense } from 'react'
import { AnimatePresence } from 'framer-motion'

import { MobileView } from './components/MobileView'
import { PartnersOverlay } from './components/PartnersOverlay'
import { LoadingScreen } from './components/LoadingScreen'

// The 3D scene (three.js + r3f + drei + leva, most of the JS) is its own
// chunk, only fetched when the 3D view is actually shown.
const Scene3D = lazy(() => import('./components/Scene3D'))

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768)
  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [])
  return isMobile
}

const LOW_RES_KEY = 'vibe-low-resource-mode'
// The lite/3D choice is remembered for this tab session only (sessionStorage).
// It used to live in localStorage, so one stray "Lite Mode" click pinned every
// later visit to the lite view; drop that old value.
try { localStorage.removeItem(LOW_RES_KEY) } catch { /* ignore */ }

// Auto-detect: small device memory, few cores, prefers-reduced-motion, or
// already on a touch device that's not mobile width (iPad). The user can
// always override via the toggle button.
function detectLowRes() {
  if (typeof window === 'undefined') return false
  const mem = navigator.deviceMemory
  const cores = navigator.hardwareConcurrency
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  return (mem && mem < 4) || (cores && cores < 4) || !!reduced
}

function useLowResMode() {
  const [lowRes, setLowRes] = useState(() => {
    try {
      const saved = sessionStorage.getItem(LOW_RES_KEY)
      if (saved !== null) return saved === '1'
    } catch { /* ignore */ }
    return detectLowRes()
  })
  const toggle = () => {
    setLowRes((prev) => {
      const next = !prev
      try { sessionStorage.setItem(LOW_RES_KEY, next ? '1' : '0') } catch { /* ignore */ }
      return next
    })
  }
  return [lowRes, toggle]
}

export default function App() {
  const isMobile = useIsMobile()
  const [lowRes, toggleLowRes] = useLowResMode()
  const [partnersOpen, setPartnersOpen] = useState(() => {
    if (typeof window === 'undefined') return false
    return new URLSearchParams(window.location.search).has('partners')
  })
  // ?lite (or any #deeplink) opens the lightweight view instead of the 3D scene.
  const forceLite = typeof window !== 'undefined' && (
    new URLSearchParams(window.location.search).has('lite') ||
    (window.location.hash && window.location.hash.length > 1)
  )
  // If we're in lite because of ?lite/#hash, the 3D scene isn't mounted —
  // reload at the clean path so it loads. Otherwise just toggle low-res.
  const enter3D = () => {
    if (forceLite) {
      try { sessionStorage.setItem(LOW_RES_KEY, '0') } catch { /* ignore */ }
      window.location.href = window.location.pathname
    } else toggleLowRes()
  }

  if (isMobile || lowRes || forceLite) {
    return (
      <>
        <MobileView />
        <button
          onClick={() => setPartnersOpen(true)}
          className="fixed bottom-4 left-4 z-[200] px-3 py-2 bg-[#00ff41]/15 hover:bg-[#00ff41]/25 backdrop-blur-md text-[#00ff41] text-[10px] font-mono uppercase tracking-widest rounded-full border border-[#00ff41]/30 transition-colors"
          title="For partners, sponsors, and press"
        >
          Partners & Press →
        </button>
        {!isMobile && (
          <button
            onClick={enter3D}
            className="fixed bottom-4 right-4 z-[200] px-5 py-2.5 bg-[#00ff41] hover:bg-white text-black text-[11px] font-mono font-bold uppercase tracking-widest rounded-full shadow-[0_0_24px_rgba(0,255,65,0.35)] transition-colors"
            title="Switch to the interactive 3D desk (more GPU/CPU intensive)"
          >
            ▶ Enter the 3D desk
          </button>
        )}
        <AnimatePresence>
          {partnersOpen && <PartnersOverlay onClose={() => setPartnersOpen(false)} />}
        </AnimatePresence>
      </>
    )
  }

  return (
    <Suspense fallback={<LoadingScreen onLite={toggleLowRes} />}>
      <Scene3D onLite={toggleLowRes} partnersOpen={partnersOpen} setPartnersOpen={setPartnersOpen} />
    </Suspense>
  )
}
