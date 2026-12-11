import { useState, Suspense, useRef, useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Environment, ContactShadows } from '@react-three/drei'
import { useControls, folder, Leva } from 'leva'
import { Perf } from 'r3f-perf'
import * as THREE from 'three'

import { InteractiveScene } from './components/InteractiveScene'
import { useWebkitZoomBroken } from './components/screenFlags'
import { CameraController } from './components/CameraController'
import { SuggestedReadingsView, ReadingView } from './components/ReadingViews'
import { MobileView } from './components/MobileView'
import { PartnersOverlay } from './components/PartnersOverlay'
import { LoadingOverlay } from './components/LoadingOverlay'
import { ColophonModal } from './components/Colophon'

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

import { AnimatePresence } from 'framer-motion'

// Safari/WebKit renders the CSS3D-transformed screen overlays (drei's
// <Html transform> for the monitor + phone) shifted whenever the canvas box
// has an odd or fractional pixel size: drei centers the overlay with
// translate(width/2, height/2), and a half-pixel translate inside a
// perspective container is mispositioned by WebKit (bugs.webkit.org 278898,
// pmndrs/drei #720, mrdoob/three.js #19854). Chrome is tolerant. Clamping the
// canvas box to even integer pixel dimensions keeps that translate integral
// in every browser; the ≤2px sliver left uncovered sits on the page's own
// #050505 background.
function EvenPixelBox({ children }) {
  const ref = useRef(null)
  const [box, setBox] = useState(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => {
      const { width, height } = el.getBoundingClientRect()
      setBox({ width: Math.floor(width / 2) * 2, height: Math.floor(height / 2) * 2 })
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden">
      <div style={box ? { width: `${box.width}px`, height: `${box.height}px` } : { width: '100%', height: '100%' }}>
        {children}
      </div>
    </div>
  )
}

export default function App() {
  const isMobile = useIsMobile()
  const [lowRes, toggleLowRes] = useLowResMode()
  const zoomBroken = useWebkitZoomBroken()
  const [view, setView] = useState('default')
  const [partnersOpen, setPartnersOpen] = useState(() => {
    if (typeof window === 'undefined') return false
    return new URLSearchParams(window.location.search).has('partners')
  })
  // ?lite (or any #deeplink) opens the lightweight view instead of the 3D scene.
  const forceLite = typeof window !== 'undefined' && (
    new URLSearchParams(window.location.search).has('lite') ||
    (window.location.hash && window.location.hash.length > 1)
  )
  const [overlayOrigin, setOverlayOrigin] = useState({ x: 0, y: 0 })
  const [colophonOpen, setColophonOpen] = useState(false)
  const [deskLightOn, setDeskLightOn] = useState(false)
  const [phoneMesh, setPhoneMesh] = useState(null)
  const [showLeva, setShowLeva] = useState(false) // Default hidden
  const controlsRef = useRef()

  // Leva controls
  const config = useControls({
    "✨ you found the debug panel.": folder({
      "_": { value: 'AI can do a lot.', disabled: true, label: ' ' },
      "__": { value: 'But it still needs', disabled: true, label: ' ' },
      "___": { value: 'human designers steering it.', disabled: true, label: ' ' },
    }, { collapsed: false, order: -100 }),
    'Camera Positions': folder({
      defaultPos: { value: [-1.643, 1.589, 0.361], label: 'Default Position', step: 0.01 },
      defaultTarget: { value: [1.51, 0.09, 0], label: 'Default Target', step: 0.01 },
      monitorPos: { value: [-0.93, 1.25, -0.065], label: 'Monitor Position', step: 0.01 },
      monitorTarget: { value: [5.61, 0.18, 0], label: 'Monitor Target', step: 0.01 },
      phonePos: { value: [-0.695, 1.22, -0.339], label: 'Phone Position', step: 0.01 },
      phoneTarget: { value: [-0.43, 0.07, -0.48], label: 'Phone Target', step: 0.01 },
      notepadPos: { value: [-0.87, 0.945, -0.01], label: 'Notepad Position', step: 0.01 },
      notepadTarget: { value: [1.16, 0.17, -0.19], label: 'Notepad Target', step: 0.01 },
      paperStackPos: { value: [0.06, -0.01, 0.19], label: 'Paper Stack Pos', step: 0.01 },
    }),
    'Lighting': folder({
      ambientIntensity: { value: 0.6, min: 0, max: 2, step: 0.1, label: 'Ambient' },
      ceilingIntensity: { value: 5, min: 0, max: 50, step: 1, label: 'Ceiling Light' },
      ceilingPos: { value: [-1.9, 3.1, -1.5], label: 'Ceiling Position', step: 0.1 },
      deskIntensity: { value: 1.2, min: 0, max: 20, step: 0.1, label: 'Desk Light' },
      deskPos: { value: [-0.6, 1.0, -0.5], label: 'Desk Position', step: 0.1 },
    }),
    'Phone Interaction': folder({
      phoneLift: { value: 0.185, min: 0, max: 1 },
      phoneTilt: { value: 0.004, min: -1.5, max: 1.5 },
      phoneSlideX: { value: -0.098, min: -0.5, max: 0.5 },
      phoneSlideZ: { value: 0.067, min: -0.5, max: 0.5 },
    }),
    'Shadows & Performance': folder({
      perfVisible: { value: false, label: 'Show Perf Monitor' },
      shadowsEnabled: { value: true, label: 'Enable Shadows' },
      shadowMode: { value: 'essential', options: ['all', 'essential', 'none'], label: 'Shadow Mode' },
      contactOpacity: { value: 0.7, min: 0, max: 1, label: 'Contact Opacity' },
    })
  })

  // Camera positions using Leva controls
  const CAMERA_POSITIONS = {
    default: { position: config.defaultPos, target: config.defaultTarget },
    monitor: { position: config.monitorPos, target: config.monitorTarget },
    phone: { position: config.phonePos, target: config.phoneTarget },
    notepad: { position: config.notepadPos, target: config.notepadTarget },
  }

  const handleMonitorClick = () => {
    if (view === 'default') setView('monitor')
  }

  const handlePhoneClick = () => {
    if (view === 'default') setView('phone')
  }

  const handleNotepadClick = () => {
    // First click zooms to the notepad; clicking again (while zoomed)
    // opens the full, scrollable colophon overlay.
    if (view === 'default') setView('notepad')
    else if (view === 'notepad') setColophonOpen(true)
  }

  const handleReadingClick = (origin) => {
    if (origin) setOverlayOrigin(origin)
    if (view === 'default') setView('reading')
  }

  const handlePapersClick = (origin) => {
    if (origin) setOverlayOrigin(origin)
    if (view === 'default') setView('papers')
  }

  const handleToggleLight = () => {
    setDeskLightOn(prev => !prev)
    console.log("Toggled Desk Light")
  }

  // Back on Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setView('default')
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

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
        <MobileView onEnter3D={isMobile ? undefined : enter3D} />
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
            className="fixed bottom-4 right-4 z-[200] px-3 py-2 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white text-[10px] font-mono uppercase tracking-widest rounded-full border border-white/20 transition-colors"
            title="Switch to the 3D scene (more GPU/CPU intensive)"
          >
            ⤴ 3D Scene
          </button>
        )}
        <AnimatePresence>
          {partnersOpen && <PartnersOverlay onClose={() => setPartnersOpen(false)} />}
        </AnimatePresence>
        {/* Render Leva hidden so it doesn't auto-inject its default panel
            on mobile/lite when no <Leva /> is in the tree. */}
        <Leva hidden />
      </>
    )
  }

  return (
    <div className="relative h-full bg-[#050505] overflow-hidden" style={{ width: 'max(100vw, 1100px)' }}>
      <EvenPixelBox>
      <Canvas shadows camera={{ position: config.defaultPos, fov: 50 }} gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.0 }} onCreated={({ scene, camera }) => { window.__scene = scene; window.__camera = camera }}>

        {/* Lights */}
        <ambientLight intensity={config.ambientIntensity} />
        <pointLight
          position={config.ceilingPos}
          intensity={config.ceilingIntensity}
          decay={2}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <pointLight
          position={config.deskPos}
          intensity={deskLightOn ? config.deskIntensity : 0}
          decay={2}
          castShadow
          shadow-mapSize-width={512}
          shadow-mapSize-height={512}
        />
        <Environment preset="city" />

        {/* Camera Controller */}
        <CameraController targetView={view} cameraPositions={CAMERA_POSITIONS} />

        {/* Interactive Scene */}
        <Suspense fallback={null}>
          <InteractiveScene
            view={view}
            onMonitorClick={handleMonitorClick}
            onPhoneClick={handlePhoneClick}
            onNotepadClick={handleNotepadClick}
            onReadingClick={handleReadingClick}
            onPapersClick={handlePapersClick}
            onToggleLight={handleToggleLight}
            onObjectClick={(name) => console.log('Object clicked:', name)}
            overlayConfig={config}
            shadowConfig={{ enabled: config.shadowsEnabled, mode: config.shadowMode }}
            onBack={() => setView('default')}
            setPhoneMesh={setPhoneMesh}
            phoneMesh={phoneMesh}
            paperStackPos={config.paperStackPos}
            setShowLeva={setShowLeva}
          />
          <ContactShadows
            opacity={config.contactOpacity}
            scale={12}
            blur={2}
            far={5}
            resolution={1024}
            color="#000000"
            position={[0, 0.02, 0]}
          />
          {config.perfVisible && <Perf position="bottom-left" />}
        </Suspense>

        <OrbitControls
          ref={controlsRef}
          makeDefault
          enableRotate={false}
          enableZoom={false}
          enablePan={false}
          onUpdate={(controls) => {
            if (controls) {
              controls.object.userData.controls = controls
            }
          }}
        />
      </Canvas>
      </EvenPixelBox>

      <LoadingOverlay />

      {/* Safari remembers per-site page zoom, and WebKit's CSS3D math breaks
          at any zoom != 100% — the screen overlays would detach from their
          bezels. SceneLayout hides them while zoomed; this hint tells the
          visitor how to get them back. */}
      {zoomBroken && (
        <div className="fixed bottom-16 left-1/2 -translate-x-1/2 z-[300] px-4 py-2 bg-black/75 backdrop-blur-md text-white text-[11px] font-mono uppercase tracking-widest rounded-full border border-white/25 pointer-events-none">
          Browser zoom detected — press ⌘0 to reset for the full 3D screens
        </div>
      )}

      <img
        src={`${import.meta.env.BASE_URL}cornell-tech-logo-optimized.png`}
        alt="Cornell Tech"
        className={`absolute top-8 right-8 h-8 z-[100] drop-shadow-md pointer-events-none select-none transition-opacity duration-500 ${view === 'default' ? 'opacity-90' : 'opacity-0'}`}
      />
      <div
        className={`absolute top-8 left-8 z-[100] pointer-events-none select-none transition-opacity duration-500 ${view === 'default' ? 'opacity-100' : 'opacity-0'}`}
      >
        <h1 className="text-white text-5xl font-black tracking-tighter uppercase leading-[0.95] mb-1 drop-shadow-lg">
          Ethical Vibe Coding
        </h1>
        <p className="text-white/85 text-base font-mono tracking-widest uppercase drop-shadow-md">
          Designing with Conscience
        </p>
        <p className="text-white/60 text-[11px] font-mono tracking-widest uppercase mt-1 drop-shadow-md">
          TECHIE 1121 · Cornell Tech · Summer 2026
        </p>
        <p className="text-white/45 text-[10px] font-mono tracking-wider mt-0.5 drop-shadow-md">
          Hauke Sandhaus · Jonathan Segal · Wendy Ju
        </p>
        {/* Shortcut into the monitor, whose welcome terminal holds the course at a glance */}
        <button
          onClick={() => setView('monitor')}
          disabled={view !== 'default'}
          className="pointer-events-auto mt-4 px-4 py-2 rounded-full bg-black/45 hover:bg-[#00ff41] backdrop-blur-md text-[#00ff41] hover:text-black text-[11px] font-mono font-bold uppercase tracking-widest border border-[#00ff41]/50 transition-colors"
        >
          ▸ Course at a glance
        </button>
      </div>      {/* Reading View Overlay */}
      <AnimatePresence>
        {view === 'reading' && (
          <ReadingView onClose={() => setView('default')} origin={overlayOrigin} />
        )}
        {/* Suggested Readings View Overlay */}
        {view === 'papers' && (
          <SuggestedReadingsView onClose={() => setView('default')} origin={overlayOrigin} />
        )}
      </AnimatePresence>

      {/* View indicator and back button */}
      {view !== 'default' && (
        <button
          onClick={() => setView('default')}
          className="absolute bottom-12 left-1/2 -translate-x-1/2 z-[100] px-8 py-3 bg-white text-black text-sm font-bold tracking-widest uppercase rounded-full hover:scale-105 active:scale-95 transition-transform shadow-xl"
        >
          Back to Desktop
        </button>
      )}

      {/* Notepad zoomed: invite the reader to open the full colophon */}
      {view === 'notepad' && !colophonOpen && (
        <button
          onClick={() => setColophonOpen(true)}
          className="absolute bottom-28 left-1/2 -translate-x-1/2 z-[100] px-6 py-2.5 bg-[#0e101a] hover:bg-black text-[#00ff41] hover:text-white text-xs font-mono uppercase tracking-widest rounded-full border border-[#00ff41]/50 shadow-xl transition-colors"
        >
          📖 Read the full colophon
        </button>
      )}

      {/* Full colophon overlay (from 3D notepad) */}
      <AnimatePresence>
        {colophonOpen && <ColophonModal onClose={() => setColophonOpen(false)} />}
      </AnimatePresence>

      {/* Instructions */}
      {view === 'default' && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-40 text-white/60 text-xs pointer-events-none">
          Click on monitor, phone, or lamp to interact
        </div>
      )}

      {/* Partners CTA */}
      <button
        onClick={() => setPartnersOpen(true)}
        className="absolute bottom-4 left-4 z-[200] px-3 py-2 bg-[#00ff41]/15 hover:bg-[#00ff41]/25 backdrop-blur-md text-[#00ff41] hover:text-white text-[10px] font-mono uppercase tracking-widest rounded-full border border-[#00ff41]/30 transition-colors"
        title="For partners, sponsors, and press — what we're asking for"
      >
        Partners & Press →
      </button>

      {/* Low-resource toggle */}
      <button
        onClick={toggleLowRes}
        className="absolute bottom-4 right-4 z-[200] px-3 py-2 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white/70 hover:text-white text-[10px] font-mono uppercase tracking-widest rounded-full border border-white/20 transition-colors"
        title="Switch to a lighter, no-3D version of the site"
      >
        ⤵ Lite Mode
      </button>

      <AnimatePresence>
        {partnersOpen && <PartnersOverlay onClose={() => setPartnersOpen(false)} />}
      </AnimatePresence>

      {/* Explicit Leva Panel with high z-index */}
      <div className="absolute top-0 right-0 z-[10000]">
        <Leva hidden={!showLeva} flat fill={false} titleBar={false} theme={{
          colors: {
            accent: '#ffffff',
            bg: '#1a1a1a',
            fg: '#ffffff',
          }
        }} />
      </div>
    </div>
  )
}
