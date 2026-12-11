import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

// The boot / loading screen, without any 3D dependency. App.jsx shows it as
// the Suspense fallback while the 3D chunk downloads; LoadingOverlay (inside
// the 3D chunk) shows the same screen with real asset progress. Boot lines and
// the lite-mode offer are timed from the FIRST mount, so the hand-over between
// the two is seamless.
const BOOT_LINES = [
    '> initializing course...',
    '> loading desk · monitor · mug · notebook',
    '> module: vibe-coding-ethics',
    '> instructors online: hauke · jonathan · wendy',
]
const LITE_OFFER_MS = 2500
let bootStart = null
const sinceBoot = () => {
    if (bootStart === null) bootStart = performance.now()
    return performance.now() - bootStart
}

export function LoadingScreen({ progress = 0, finishing = false, onLite }) {
    const [elapsed, setElapsed] = useState(sinceBoot)
    useEffect(() => {
        const t = setInterval(() => setElapsed(sinceBoot()), 300)
        return () => clearInterval(t)
    }, [])
    const bootIndex = Math.min(BOOT_LINES.length, Math.floor(elapsed / 600))
    // Offer the lite view after a few seconds, so visitors on slow
    // connections don't have to wait for the 3D assets.
    const offerLite = elapsed > LITE_OFFER_MS

    return (
            <motion.div
                initial={{ opacity: 1 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className="fixed inset-0 z-[500] flex flex-col items-center justify-center bg-[#050505] pointer-events-auto"
            >
                {/* Subtle scanlines for that boot-up vibe */}
                <div
                    className="absolute inset-0 opacity-[0.06] pointer-events-none"
                    style={{
                        backgroundImage:
                            'repeating-linear-gradient(0deg, rgba(0,255,65,0.4) 0 1px, transparent 1px 3px)',
                    }}
                />

                {/* Neon T mark — glow lives on a sibling element so it
                    doesn't interact with the PNG's alpha channel. */}
                <motion.div
                    className="relative w-28 h-28 mb-8"
                    animate={{ scale: [0.97, 1, 0.97] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                >
                    <motion.div
                        className="absolute inset-0 rounded-full"
                        style={{
                            background:
                                'radial-gradient(circle, rgba(57,255,20,0.35) 0%, rgba(57,255,20,0.12) 45%, rgba(57,255,20,0) 70%)',
                            filter: 'blur(8px)',
                        }}
                        animate={{ opacity: [0.55, 1, 0.55] }}
                        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                    />
                    <img
                        src={`${import.meta.env.BASE_URL}T-Neon-Green.png`}
                        alt=""
                        className="relative w-full h-full select-none"
                        draggable={false}
                    />
                </motion.div>

                {/* Title */}
                <div className="text-white text-3xl font-black tracking-tighter uppercase mb-1">
                    Ethical Vibe Coding
                </div>
                <div className="text-[#39ff14]/80 text-[11px] font-mono tracking-[0.3em] uppercase mb-10">
                    TECHIE 1121 · Cornell Tech · Summer 2026
                </div>

                {/* Boot lines */}
                <div className="font-mono text-[11px] text-[#39ff14]/80 leading-relaxed text-left min-w-[280px] mb-8">
                    {BOOT_LINES.slice(0, bootIndex).map((l, i) => (
                        <div key={i}>{l}</div>
                    ))}
                    {bootIndex < BOOT_LINES.length && (
                        <div className="text-[#39ff14]">
                            <span className="inline-block w-2 h-3 bg-[#39ff14] align-middle animate-pulse" />
                        </div>
                    )}
                </div>

                {/* Progress bar */}
                <div className="w-[280px] h-[3px] bg-white/10 rounded-full overflow-hidden mb-2">
                    <motion.div
                        className="h-full bg-[#39ff14]"
                        initial={{ width: 0 }}
                        animate={{ width: `${finishing ? 100 : Math.max(2, progress)}%` }}
                        transition={{ duration: 0.3, ease: 'easeOut' }}
                        style={{ boxShadow: '0 0 8px rgba(57,255,20,0.7)' }}
                    />
                </div>
                <div className="text-white/50 text-[10px] font-mono tracking-widest uppercase">
                    loading {(finishing ? 100 : progress).toFixed(0)}%
                </div>

                {onLite && !finishing && (
                    <motion.button
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: offerLite ? 1 : 0, y: offerLite ? 0 : 6 }}
                        transition={{ duration: 0.4 }}
                        onClick={onLite}
                        disabled={!offerLite}
                        className="mt-8 px-4 py-2 rounded-full border border-white/20 bg-white/5 hover:bg-white/15 text-white/70 hover:text-white text-[10px] font-mono uppercase tracking-widest transition-colors"
                    >
                        Slow connection? Switch to lite mode →
                    </motion.button>
                )}
            </motion.div>
    )
}
