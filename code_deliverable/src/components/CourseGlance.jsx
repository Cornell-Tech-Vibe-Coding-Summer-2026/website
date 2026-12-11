import { useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { COURSE_WEEKS, SCHEDULE_URL } from '../content/schedule'
import { BriefModal } from './BriefModal'

// Several days share one submission set (the three final-project days all
// point at 'final'), so the "student submissions" link is shown only on the
// LAST day that uses a set — no repeated links.
const LAST_DAY_FOR_SET = (() => {
    const last = {}
    COURSE_WEEKS.forEach((w) => w.days.forEach((d) => { last[d.set] = `${w.n}-${d.day}` }))
    return last
})()

// Compact "course at a glance": 3 weeks × 4 days, terminal-styled.
// Used in the 3D monitor's welcome terminal, the lite landing, and the lite
// Terminal tab. Clicking a day opens its brief in a pop-up (BriefModal); the
// small "student submissions" link opens what students built (onOpenDay(setId)).
// "full schedule" opens the long version (onOpenSchedule, or a new tab).
//
// compact = narrow layout (2 columns on small screens) for the lite views.
export function CourseGlance({ onOpenDay, onOpenSchedule, compact = false }) {
    const [briefDay, setBriefDay] = useState(null)
    // Clicks inside the 3D monitor's CSS3D overlay must not reach the r3f canvas.
    const stop = (e) => e.stopPropagation()

    return (
        <div className="font-mono">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 mb-2">
                <div className="text-[#ffd166] text-[11px] font-bold tracking-wider">
                    $ cat course-at-a-glance
                    <span className="text-white/40 font-normal ml-2">3 weeks · Jul 13–30, 2026 · Mon–Thu</span>
                </div>
                {onOpenSchedule ? (
                    <button onPointerDown={stop} onClick={onOpenSchedule} className="text-[#00ff41] text-[10px] hover:underline">
                        full schedule →
                    </button>
                ) : (
                    <a href={SCHEDULE_URL} target="_blank" rel="noopener noreferrer" onPointerDown={stop} className="text-[#00ff41] text-[10px] hover:underline">
                        full schedule ↗
                    </a>
                )}
            </div>

            <div className="space-y-2.5">
                {COURSE_WEEKS.map((w) => (
                    <div key={w.n}>
                        <div className="text-[10px] mb-1 tracking-wider">
                            <span className="text-[#00ff41]">WEEK {w.n}</span>
                            <span className="text-white/60"> · {w.theme}</span>
                        </div>
                        <div className={`grid gap-1.5 ${compact ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-4'}`}>
                            {w.days.map((d) => (
                                <DayCell
                                    key={`${w.n}-${d.day}`}
                                    d={d}
                                    showWork={!!onOpenDay && LAST_DAY_FOR_SET[d.set] === `${w.n}-${d.day}`}
                                    onOpenBrief={() => setBriefDay(d)}
                                    onOpenDay={onOpenDay}
                                    stop={stop}
                                />
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-2 text-[9.5px] text-white/40 tracking-wide">
                <span className="text-[#00ff41]">▸</span> click a day to read its brief · <span className="text-[#00ff41]/70">submissions →</span> student work
                <span className="mx-2">·</span>
                <span className="inline-block w-2 h-2 align-middle bg-[#00ff41]/70 rounded-[2px] mr-1" />individual
                <span className="inline-block w-2 h-2 align-middle border border-dashed border-[#00ff41]/80 rounded-[2px] ml-2 mr-1" />group project
                <span className="text-[#ffb020] ml-2">★</span> guest
            </div>

            <AnimatePresence>
                {briefDay && (
                    <BriefModal
                        key={briefDay.brief + briefDay.date}
                        day={briefDay}
                        onClose={() => setBriefDay(null)}
                        onOpenDay={onOpenDay ? (setId) => { setBriefDay(null); onOpenDay(setId) } : undefined}
                    />
                )}
            </AnimatePresence>
        </div>
    )
}

function DayCell({ d, showWork, onOpenBrief, onOpenDay, stop }) {
    const isGroup = d.type === 'grp'
    const tooltip = `${d.topic} — ${d.desc}${d.guest ? ` (guest: ${d.guest})` : ''}`
    return (
        <div
            role="button"
            tabIndex={0}
            title={tooltip}
            onPointerDown={stop}
            onClick={onOpenBrief}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpenBrief() } }}
            className={`group relative flex flex-col text-left rounded-md px-2 py-1.5 transition-colors cursor-pointer ${
                isGroup
                    ? 'border border-dashed border-[#00ff41]/45 bg-[#00ff41]/[0.04] hover:bg-[#00ff41]/[0.12]'
                    : 'border border-white/10 border-l-2 border-l-[#00ff41]/70 bg-white/[0.04] hover:bg-white/[0.10]'
            }`}
        >
            <div className="flex items-center justify-between gap-1 text-[9px] text-white/45 tracking-wider uppercase">
                <span className="whitespace-nowrap">{d.day} · {d.date}{d.guest && <span className="text-[#ffb020] ml-1">★</span>}</span>
                {showWork && (
                    <button
                        onPointerDown={stop}
                        onClick={(e) => { e.stopPropagation(); onOpenDay(d.set) }}
                        className="normal-case whitespace-nowrap text-[#00ff41]/60 hover:text-[#00ff41] hover:underline"
                        title="Student submissions: see what students built"
                    >
                        submissions →
                    </button>
                )}
            </div>
            <div className="text-[10.5px] leading-snug text-white/85 group-hover:text-white mt-0.5">{d.short}</div>
        </div>
    )
}
