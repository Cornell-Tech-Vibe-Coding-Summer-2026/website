import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'framer-motion'
import { COURSE_VIDEOS, defaultCourseVideo } from '../content/courseVideos'

// (eslint here doesn't see JSX member use like <motion.div>, so alias it.)
const MotionDiv = motion.div

// Inline player + a small text link to switch versions. No autoplay; nothing
// is downloaded until the visitor presses play (preload="none").
//   fit = 'inline' (sized for a page column) or 'modal' (sized to the viewport)
export function CourseVideo({ initial, fit = 'inline' }) {
    const [variant, setVariant] = useState(() => initial || defaultCourseVideo())
    const v = COURSE_VIDEOS[variant]
    const other = variant === 'reel' ? 'wide' : 'reel'
    // Clicks inside the 3D monitor's CSS3D overlay must not reach the r3f canvas.
    const stop = (e) => e.stopPropagation()

    const frame = v.portrait
        ? fit === 'modal'
            ? 'h-[min(78vh,860px)] max-w-[calc(100vw_-_3rem)] aspect-[9/16]'
            : 'w-[min(300px,100%)] aspect-[9/16]'
        : fit === 'modal'
            ? 'w-[min(1100px,calc(100vw_-_3rem),calc(78vh*16/9))] aspect-video'
            : 'w-full max-w-[720px] aspect-video'

    return (
        <div className={`font-mono flex flex-col ${fit === 'modal' ? 'items-center' : 'items-center sm:items-start'}`} onPointerDown={stop}>
            <video
                key={variant}
                className={`${frame} block rounded-lg bg-black border border-[#00ff41]/25 shadow-[0_10px_40px_rgba(0,0,0,0.5)]`}
                src={v.src}
                poster={v.poster}
                controls
                playsInline
                preload="none"
                aria-label={`Ethical Vibe Coding course ${v.label}`}
            />
            <div className="mt-1.5 text-[10px] text-white/45 tracking-wide">
                <span className="text-[#00ff41]/70">▸</span> {v.label}
                <span className="mx-1.5">·</span>
                <button onClick={() => setVariant(other)} className="text-[#00ff41] hover:underline">
                    {COURSE_VIDEOS[other].switchLabel} →
                </button>
            </div>
        </div>
    )
}

// Pop-up player in front of everything (same pattern as BriefModal): portaled
// to <body> so it sits above the 3D canvas, Escape closes only this pop-up.
export function CourseVideoModal({ onClose, initial }) {
    const [variant] = useState(() => initial || defaultCourseVideo())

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
        <MotionDiv
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[500] flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-6"
            onPointerDown={stop}
            onClick={onClose}
        >
            <MotionDiv
                initial={{ opacity: 0, y: 24, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 24, scale: 0.97 }}
                transition={{ type: 'spring', damping: 28, stiffness: 320 }}
                onClick={stop}
                className="max-w-full max-h-full flex flex-col rounded-xl border border-[#00ff41]/30 bg-[#0a0e0a] p-3 sm:p-4 shadow-[0_30px_80px_rgba(0,0,0,0.7)] font-mono"
            >
                <div className="flex items-center justify-between gap-3 mb-2">
                    <div className="text-[#00ff41]/70 text-[11px]">$ play course-tour</div>
                    <button
                        onClick={onClose}
                        className="w-7 h-7 -mr-1 shrink-0 flex items-center justify-center rounded-full text-white/50 hover:text-white hover:bg-white/10 transition-colors"
                        aria-label="Close video"
                    >
                        ✕
                    </button>
                </div>
                <CourseVideo initial={variant} fit="modal" />
            </MotionDiv>
        </MotionDiv>,
        document.body
    )
}
