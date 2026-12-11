import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'framer-motion'

// Pop-up in front of everything that opens a day's activity brief from the
// course-at-a-glance grid. A short terminal header "types" what students did
// that day, then the full brief (class site) fades in below, readable at page
// size instead of inside a small monitor window.
//
// Portaled to <body>, so it sits above the 3D canvas and its CSS3D screens
// (and above the lite view's fullscreen modals).
const reducedMotion = () =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export function BriefModal({ day, onClose, onOpenDay }) {
    const line = `${day.desc}`
    const [typed, setTyped] = useState(() => (reducedMotion() ? line.length : 0))
    const done = typed >= line.length

    // Type the "what students do" line, ~1 s total.
    useEffect(() => {
        if (done) return
        const step = Math.max(1, Math.round(line.length / 45))
        const id = setInterval(() => setTyped((n) => Math.min(line.length, n + step)), 22)
        return () => clearInterval(id)
    }, [done, line.length])

    // Escape closes the brief only — capture it before App's Escape handler
    // (which would also leave the monitor view).
    useEffect(() => {
        const onKey = (e) => {
            if (e.key !== 'Escape') return
            e.stopImmediatePropagation()
            onClose()
        }
        window.addEventListener('keydown', onKey, true)
        return () => window.removeEventListener('keydown', onKey, true)
    }, [onClose])

    const stop = (e) => e.stopPropagation()

    return createPortal(
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[500] flex items-center justify-center bg-black/70 backdrop-blur-sm p-3 sm:p-6"
            onPointerDown={stop}
            onClick={onClose}
        >
            <motion.div
                initial={{ opacity: 0, y: 24, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 24, scale: 0.97 }}
                transition={{ type: 'spring', damping: 28, stiffness: 320 }}
                onClick={stop}
                className="w-[min(1000px,100%)] h-[min(88vh,900px)] flex flex-col rounded-xl overflow-hidden border border-[#00ff41]/30 bg-[#0a0e0a] shadow-[0_30px_80px_rgba(0,0,0,0.7)] font-mono"
            >
                {/* Terminal header */}
                <div className="shrink-0 px-4 sm:px-5 pt-3 pb-3 border-b border-[#00ff41]/20">
                    <div className="flex items-start justify-between gap-3">
                        <div className="text-[#00ff41]/70 text-[11px]">
                            $ open brief --day &quot;{day.day} · {day.date}&quot;
                        </div>
                        <button
                            onClick={onClose}
                            className="w-7 h-7 -mt-1 -mr-1 shrink-0 flex items-center justify-center rounded-full text-white/50 hover:text-white hover:bg-white/10 transition-colors"
                            aria-label="Close brief"
                        >
                            ✕
                        </button>
                    </div>
                    <div className="text-white text-base sm:text-lg font-bold tracking-tight mt-1 font-sans">{day.topic}</div>
                    <div className="text-[12px] sm:text-[13px] text-white/80 mt-1 min-h-[1.5em]">
                        <span className="text-[#ffd166]">&gt; students: </span>
                        {line.slice(0, typed)}
                        {!done && <span className="inline-block w-1.5 h-3 bg-[#00ff41] align-middle ml-0.5 animate-pulse" />}
                    </div>
                    {day.guest && (
                        <div className="text-[11px] text-white/50 mt-0.5"><span className="text-[#ffb020]">★</span> guest: {day.guest}</div>
                    )}
                    <div className="flex flex-wrap gap-2 mt-2.5">
                        {onOpenDay && (
                            <button
                                onClick={() => onOpenDay(day.set)}
                                className="px-3 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider bg-[#00ff41]/15 text-[#00ff41] border border-[#00ff41]/40 hover:bg-[#00ff41]/25 transition-colors"
                            >
                                ▸ Student submissions
                            </button>
                        )}
                        <a
                            href={day.brief}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider bg-white/5 text-white/60 border border-white/10 hover:text-white hover:bg-white/10 transition-colors"
                        >
                            Open in new tab ↗
                        </a>
                    </div>
                </div>

                {/* The full brief, once the line has typed out */}
                <motion.div
                    className="flex-1 bg-[#050505]"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: done ? 1 : 0 }}
                    transition={{ duration: 0.35 }}
                >
                    <iframe
                        src={day.brief}
                        title={`Brief — ${day.topic}`}
                        className="w-full h-full border-0 bg-[#050505]"
                        sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
                    />
                </motion.div>
            </motion.div>
        </motion.div>,
        document.body
    )
}
