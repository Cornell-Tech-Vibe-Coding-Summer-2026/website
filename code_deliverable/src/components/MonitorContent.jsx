import { useState, useEffect } from 'react'
import { FileText, Terminal, X, Globe, Folder, Presentation, Users, CalendarDays } from 'lucide-react'
import { SlidesBrowser } from './SlidesBrowser'
import { SubmissionsBrowser } from './SubmissionsBrowser'
import { CourseGlance } from './CourseGlance'
import { CourseVideoModal } from './CourseVideo'
import { defaultCourseVideo } from '../content/courseVideos'
import { ACTIVITIES_URL, PROJECTS_URL, SCHEDULE_URL } from '../content/schedule'
import { motion, useDragControls, AnimatePresence } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import syllabusMarkdown from '../content/syllabus.md?raw'

const WINDOWS = {
    TERMINAL: 'terminal',
    SYLLABUS: 'syllabus',
    ACTIVITIES: 'activities',
    PROJECTS: 'projects',
    SLIDES: 'slides',
    SUBMISSIONS: 'submissions',
    GLANCE: 'glance'
}

// Live pages on the class site (single source of truth — this repo hosts no copies):
// ACTIVITIES_URL / PROJECTS_URL / SCHEDULE_URL come from content/schedule.js.
// The syllabus is fetched from the class repo at runtime; the bundled
// ../content/syllabus.md is only a fallback if that fetch fails.
const SYLLABUS_URL = 'https://vibe-coding-ethics.tech.cornell.edu/planning/syllabus.md'

function Window({ title, icon: Icon, children, onClose, isOpen, x, y, width, height, zIndex, onFocus }) {
    const dragControls = useDragControls()
    if (!isOpen) return null

    return (
        <motion.div
            drag
            dragControls={dragControls}
            dragListener={false}
            dragMomentum={false}
            dragElastic={0}
            onPointerDown={onFocus}
            className="absolute bg-[#1a1c2c] border border-white/10 rounded-lg shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200"
            style={{ left: x, top: y, width, height, boxShadow: '0 20px 50px -12px rgba(0,0,0,0.5)', zIndex }}
        >
            {/* Title Bar (drag handle) */}
            <div
                onPointerDown={(e) => dragControls.start(e)}
                className="bg-[#0e101a] px-3 py-2 flex justify-between items-center border-b border-white/5 select-none cursor-grab active:cursor-grabbing"
            >
                <div className="flex items-center gap-2 text-white/60">
                    <Icon size={14} />
                    <span className="text-[11px] font-bold uppercase tracking-wider">{title}</span>
                </div>
                <div className="flex gap-2">
                    <button
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => { e.stopPropagation(); onClose() }}
                        className="hover:text-red-400 hover:bg-red-500/10 text-white/40 transition-colors p-1 rounded"
                        aria-label="Close window"
                    >
                        <X size={14} />
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-auto bg-[#131520] text-sm relative">
                {children}
            </div>
        </motion.div>
    )
}

const ASCII_BANNER = `   ╭────────────────────────────────────────────────────╮
   │                                                    │
   │     TECHIE 1121  ·  ETHICAL VIBE CODING            │
   │     Good Code, Good Vibes                          │
   │     Building Ethical Apps with AI                  │
   │                                                    │
   │     Cornell Tech  ·  Summer 2026 (2026SU)          │
   │                                                    │
   ╰────────────────────────────────────────────────────╯`

function WelcomeTerminal({ onOpenDay, onOpenSchedule }) {
    const [tourOpen, setTourOpen] = useState(false)
    return (
        <div className="p-6 pt-5 font-mono text-xs leading-relaxed bg-[#0a0e0a] min-h-full">
            {/* Banner and boot lines side by side, so the course at a glance
                below fits on the first screen of the terminal. */}
            <div className="flex items-end gap-6 mb-4">
                <pre className="text-[#00ff41] text-[10px] leading-tight whitespace-pre shrink-0">{ASCII_BANNER}</pre>
                <div className="text-[#00ff41]/70 text-[11px] space-y-0.5 pb-1">
                    <div>&gt; initializing course...</div>
                    <div>&gt; module: vibe-coding-ethics loaded</div>
                    <div>&gt; instructors online: hauke · jonathan · wendy</div>
                    <div>&gt; ready.</div>
                    <div>
                        &gt;{' '}
                        <button
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={() => setTourOpen(true)}
                            className="text-[#00ff41] hover:underline"
                            title="Play the course walkthrough video"
                        >
                            ▶ watch the tour
                        </button>
                        <span className="text-white/35"> · {defaultCourseVideo() === 'reel' ? '43 s' : '4 min'}</span>
                    </div>
                </div>
            </div>
            <AnimatePresence>
                {tourOpen && <CourseVideoModal onClose={() => setTourOpen(false)} />}
            </AnimatePresence>

            <div className="space-y-5 mb-4 max-w-[780px]">
                <div>
                    <div className="text-[#ffd166] text-[11px] font-bold mb-1 tracking-wider">? ISN'T "ETHICAL VIBE CODING" AN OXYMORON</div>
                    <div className="text-white/75 pl-3">
                        Vibe coding is brain-<span className="text-[#00ff41]">off</span>: let the AI drive.
                        Ethics is brain-<span className="text-[#00ff41]">on</span>: stop and think hard.<br />
                        This class is the experiment in marrying them — shipping fast while staying
                        awake to the values your tech embeds, and the harms it may propagate.
                    </div>
                </div>
            </div>

            {/* Course at a glance — right under the pitch, before the longer Q&A */}
            <div className="mb-6 max-w-[820px] border border-[#00ff41]/20 rounded-md p-3 bg-[#00ff41]/[0.02]">
                <CourseGlance onOpenDay={onOpenDay} onOpenSchedule={onOpenSchedule} />
            </div>

            <div className="space-y-5 mb-6 max-w-[640px]">
                <div>
                    <div className="text-[#ffd166] text-[11px] font-bold mb-1 tracking-wider">? WHAT IS VIBE CODING</div>
                    <div className="text-white/75 pl-3">
                        Building software with AI as your co-author.<br />
                        Push a button, generate an app.<br />
                        But — just because you can, should you?
                    </div>
                </div>
                <div>
                    <div className="text-[#ffd166] text-[11px] font-bold mb-1 tracking-wider">
                        ? WHAT DOES IT MEAN TO VIBE CODE <span className="italic">ETHICALLY</span>
                    </div>
                    <div className="text-white/75 pl-3">
                        Stop. Look up from the prompt.<br />
                        Who is this for? What values does it embed?<br />
                        What harms might it propagate?
                    </div>
                </div>
                <div>
                    <div className="text-[#ffd166] text-[11px] font-bold mb-1 tracking-wider">? WHAT ARE VALUES</div>
                    <div className="text-white/75 pl-3">
                        Privacy. Dignity. Equity. Truth. Care.<br />
                        The things we don't compromise — even when the tool says we can.
                    </div>
                </div>
                <div>
                    <div className="text-[#ffd166] text-[11px] font-bold mb-1 tracking-wider">? WHAT DO WE STRIVE FOR</div>
                    <div className="text-white/75 pl-3">
                        Software whose values are chosen, not defaulted.<br />
                        Engineers who ship, and who know when not to.<br />
                        A summer of making, breaking, and questioning.
                    </div>
                </div>
            </div>

            <div className="border-t border-[#00ff41]/20 pt-4 text-[10px] max-w-[640px] space-y-3">
                <div>
                    <div className="text-[#00ff41]/70 mb-1 tracking-widest">CORNELL TECH · SUMMER 2026</div>
                    <div className="text-white/55">
                        Hauke Sandhaus · Jonathan Segal · Wendy Ju
                    </div>
                </div>
                <div>
                    <div className="text-[#00ff41]/70 mb-1 tracking-widest">FOR PARTNERS &amp; SPONSORS</div>
                    <div className="text-white/55">
                        Tool credits · guest speakers · real-world project briefs welcome.<br />
                        <a
                            href="mailto:hgs52@cornell.edu"
                            className="text-[#00ff41] hover:underline"
                            onPointerDown={(e) => e.stopPropagation()}
                        >
                            hgs52@cornell.edu
                        </a>
                    </div>
                </div>
            </div>

            <div className="mt-5 text-[#00ff41] text-[11px]">
                &gt; <span className="inline-block w-1.5 h-3 bg-[#00ff41] align-middle animate-pulse" />
            </div>
        </div>
    )
}

export function MonitorContent({ onBack }) {
    const [openWindows, setOpenWindows] = useState({
        [WINDOWS.TERMINAL]: true,
        [WINDOWS.SYLLABUS]: false,
        [WINDOWS.ACTIVITIES]: false,
        [WINDOWS.PROJECTS]: false,
        [WINDOWS.SLIDES]: false,
        [WINDOWS.SUBMISSIONS]: false,
        [WINDOWS.GLANCE]: false
    })
    // Which submission set the SUBMISSIONS window should show; n remounts the
    // browser so re-clicking a day always jumps back to it.
    const [subsReq, setSubsReq] = useState({ set: null, n: 0 })
    const [focused, setFocused] = useState(WINDOWS.TERMINAL)

    // Fetch the canonical syllabus from the class site; fall back to the bundled copy.
    const [syllabus, setSyllabus] = useState(syllabusMarkdown)
    useEffect(() => {
        let active = true
        fetch(SYLLABUS_URL)
            .then((r) => (r.ok ? r.text() : Promise.reject(r.status)))
            .then((text) => { if (active && text && text.trim()) setSyllabus(text) })
            .catch(() => { /* keep bundled fallback */ })
        return () => { active = false }
    }, [])

    const toggleWindow = (id) => {
        setOpenWindows(prev => {
            const next = { ...prev, [id]: !prev[id] }
            if (next[id]) setFocused(id)
            return next
        })
    }

    const zFor = (id) => (focused === id ? 30 : 10)

    // Open a window (never toggles it closed) and bring it to the front.
    const openWindow = (id) => {
        setOpenWindows(prev => ({ ...prev, [id]: true }))
        setFocused(id)
    }
    const openDay = (setId) => {
        setSubsReq(prev => ({ set: setId, n: prev.n + 1 }))
        openWindow(WINDOWS.SUBMISSIONS)
    }

    return (
        <div className="w-[1024px] h-[640px] bg-[#050505] overflow-hidden relative font-mono select-none border-4 border-[#1a1a1a] rounded-sm cursor-auto pointer-events-auto">
            {/* Desktop Wallpaper */}
            <div className="absolute inset-0 opacity-20 pointer-events-none"
                style={{
                    backgroundImage: 'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)',
                    backgroundSize: '40px 40px'
                }}
            />
            <div className="absolute inset-0 bg-gradient-to-tr from-blue-900/10 via-transparent to-pink-900/10 pointer-events-none" />

            {/* Desktop Icons */}
            <div className="absolute top-4 left-6 flex flex-col gap-2 z-[5]">
                <div
                    className="flex flex-col items-center gap-2 group cursor-pointer active:scale-95 transition-transform"
                    onClick={() => toggleWindow(WINDOWS.GLANCE)}
                >
                    <div className="w-11 h-11 bg-white/5 rounded-xl flex items-center justify-center border border-white/10 group-hover:bg-white/10 group-hover:border-white/20 transition-all shadow-lg backdrop-blur-sm">
                        <CalendarDays className="text-orange-300 group-hover:text-orange-200 transition-colors" size={22} />
                    </div>
                    <span className="text-white/80 text-[10px] font-bold tracking-wide bg-black/50 px-2 py-0.5 rounded-full backdrop-blur-md">at-a-glance.url</span>
                </div>

                <div
                    className="flex flex-col items-center gap-2 group cursor-pointer active:scale-95 transition-transform"
                    onClick={() => toggleWindow(WINDOWS.SYLLABUS)}
                >
                    <div className="w-11 h-11 bg-white/5 rounded-xl flex items-center justify-center border border-white/10 group-hover:bg-white/10 group-hover:border-white/20 transition-all shadow-lg backdrop-blur-sm">
                        <FileText className="text-blue-400 group-hover:text-blue-300 transition-colors" size={22} />
                    </div>
                    <span className="text-white/80 text-[10px] font-bold tracking-wide bg-black/50 px-2 py-0.5 rounded-full backdrop-blur-md">syllabus.md</span>
                </div>

                <div
                    className="flex flex-col items-center gap-2 group cursor-pointer active:scale-95 transition-transform"
                    onClick={() => toggleWindow(WINDOWS.ACTIVITIES)}
                >
                    <div className="w-11 h-11 bg-white/5 rounded-xl flex items-center justify-center border border-white/10 group-hover:bg-white/10 group-hover:border-white/20 transition-all shadow-lg backdrop-blur-sm">
                        <Globe className="text-purple-400 group-hover:text-purple-300 transition-colors" size={22} />
                    </div>
                    <span className="text-white/80 text-[10px] font-bold tracking-wide bg-black/50 px-2 py-0.5 rounded-full backdrop-blur-md">activities.url</span>
                </div>

                <div
                    className="flex flex-col items-center gap-2 group cursor-pointer active:scale-95 transition-transform"
                    onClick={() => toggleWindow(WINDOWS.PROJECTS)}
                >
                    <div className="w-11 h-11 bg-white/5 rounded-xl flex items-center justify-center border border-white/10 group-hover:bg-white/10 group-hover:border-white/20 transition-all shadow-lg backdrop-blur-sm">
                        <Folder className="text-green-400 group-hover:text-green-300 transition-colors" size={22} />
                    </div>
                    <span className="text-white/80 text-[10px] font-bold tracking-wide bg-black/50 px-2 py-0.5 rounded-full backdrop-blur-md">projects.url</span>
                </div>

                <div
                    className="flex flex-col items-center gap-2 group cursor-pointer active:scale-95 transition-transform"
                    onClick={() => toggleWindow(WINDOWS.SLIDES)}
                >
                    <div className="w-11 h-11 bg-white/5 rounded-xl flex items-center justify-center border border-white/10 group-hover:bg-white/10 group-hover:border-white/20 transition-all shadow-lg backdrop-blur-sm">
                        <Presentation className="text-yellow-400 group-hover:text-yellow-300 transition-colors" size={22} />
                    </div>
                    <span className="text-white/80 text-[10px] font-bold tracking-wide bg-black/50 px-2 py-0.5 rounded-full backdrop-blur-md">slides/</span>
                </div>

                <div
                    className="flex flex-col items-center gap-2 group cursor-pointer active:scale-95 transition-transform"
                    onClick={() => toggleWindow(WINDOWS.SUBMISSIONS)}
                >
                    <div className="w-11 h-11 bg-white/5 rounded-xl flex items-center justify-center border border-white/10 group-hover:bg-white/10 group-hover:border-white/20 transition-all shadow-lg backdrop-blur-sm">
                        <Users className="text-cyan-400 group-hover:text-cyan-300 transition-colors" size={22} />
                    </div>
                    <span className="text-white/80 text-[10px] font-bold tracking-wide bg-black/50 px-2 py-0.5 rounded-md backdrop-blur-md text-center leading-tight">student<br />submissions/</span>
                </div>

                <div
                    className="flex flex-col items-center gap-2 group cursor-pointer active:scale-95 transition-transform"
                    onClick={() => toggleWindow(WINDOWS.TERMINAL)}
                >
                    <div className="w-11 h-11 bg-white/5 rounded-xl flex items-center justify-center border border-white/10 group-hover:bg-white/10 group-hover:border-white/20 transition-all shadow-lg backdrop-blur-sm">
                        <Terminal className="text-green-400 group-hover:text-green-300 transition-colors" size={22} />
                    </div>
                    <span className="text-white/80 text-[10px] font-bold tracking-wide bg-black/50 px-2 py-0.5 rounded-full backdrop-blur-md">welcome.sh</span>
                </div>
            </div>

            {/* Welcome Terminal — opens centered, near full size */}
            <Window
                title="WELCOME — vibe-coding-ethics"
                icon={Terminal}
                isOpen={openWindows[WINDOWS.TERMINAL]}
                onClose={() => toggleWindow(WINDOWS.TERMINAL)}
                onFocus={() => setFocused(WINDOWS.TERMINAL)}
                zIndex={zFor(WINDOWS.TERMINAL)}
                x={128} y={8} width={876} height={584}
            >
                <WelcomeTerminal onOpenDay={openDay} onOpenSchedule={() => openWindow(WINDOWS.GLANCE)} />
            </Window>

            {/* Course at a glance — the full schedule page on the class site */}
            <Window
                title="COURSE AT A GLANCE — vibe-coding-ethics.tech.cornell.edu/schedule"
                icon={CalendarDays}
                isOpen={openWindows[WINDOWS.GLANCE]}
                onClose={() => toggleWindow(WINDOWS.GLANCE)}
                onFocus={() => setFocused(WINDOWS.GLANCE)}
                zIndex={zFor(WINDOWS.GLANCE)}
                x={160} y={25} width={840} height={570}
            >
                <iframe
                    src={SCHEDULE_URL}
                    title="Course at a glance"
                    className="w-full h-full bg-[#050505] border-0"
                    sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
                />
            </Window>

            {/* Syllabus Window */}
            <Window
                title="SYLLABUS READER"
                icon={FileText}
                isOpen={openWindows[WINDOWS.SYLLABUS]}
                onClose={() => toggleWindow(WINDOWS.SYLLABUS)}
                onFocus={() => setFocused(WINDOWS.SYLLABUS)}
                zIndex={zFor(WINDOWS.SYLLABUS)}
                x={150} y={40} width={620} height={520}
            >
                <div className="bg-[#f5f5f5] text-[#1a1a1a] min-h-full p-8 font-serif">
                    <div className="prose prose-sm max-w-none syllabus-md">
                        <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            components={{
                                img: ({ src, alt, ...rest }) => {
                                    const rewritten = typeof src === 'string' && src.startsWith('assets/')
                                        ? `${import.meta.env.BASE_URL}syllabus-${src}`
                                        : src
                                    return <img src={rewritten} alt={alt} {...rest} />
                                },
                                table: ({ node, ...props }) => (
                                    <div className="table-scroll"><table {...props} /></div>
                                ),
                            }}
                        >
                            {syllabus}
                        </ReactMarkdown>
                    </div>
                </div>
            </Window>

            {/* Activities Window (iframe) */}
            <Window
                title="ACTIVITIES — vibe-coding-ethics.tech.cornell.edu"
                icon={Globe}
                isOpen={openWindows[WINDOWS.ACTIVITIES]}
                onClose={() => toggleWindow(WINDOWS.ACTIVITIES)}
                onFocus={() => setFocused(WINDOWS.ACTIVITIES)}
                zIndex={zFor(WINDOWS.ACTIVITIES)}
                x={200} y={60} width={760} height={520}
            >
                <iframe
                    src={ACTIVITIES_URL}
                    title="Individual Activities"
                    className="w-full h-full bg-white border-0"
                    sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
                />
            </Window>

            {/* Group Projects Window (iframe) */}
            <Window
                title="GROUP PROJECTS — vibe-coding-ethics.tech.cornell.edu/projects"
                icon={Folder}
                isOpen={openWindows[WINDOWS.PROJECTS]}
                onClose={() => toggleWindow(WINDOWS.PROJECTS)}
                onFocus={() => setFocused(WINDOWS.PROJECTS)}
                zIndex={zFor(WINDOWS.PROJECTS)}
                x={240} y={80} width={760} height={520}
            >
                <iframe
                    src={PROJECTS_URL}
                    title="Group Projects"
                    className="w-full h-full bg-white border-0"
                    sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
                />
            </Window>

            {/* Slides Window (per-day lecture decks) */}
            <Window
                title="SLIDES — lecture decks by day"
                icon={Presentation}
                isOpen={openWindows[WINDOWS.SLIDES]}
                onClose={() => toggleWindow(WINDOWS.SLIDES)}
                onFocus={() => setFocused(WINDOWS.SLIDES)}
                zIndex={zFor(WINDOWS.SLIDES)}
                x={180} y={30} width={820} height={560}
            >
                <SlidesBrowser />
            </Window>

            {/* Submissions Window (student live sites + group projects) */}
            <Window
                title="STUDENT SUBMISSIONS — live sites"
                icon={Users}
                isOpen={openWindows[WINDOWS.SUBMISSIONS]}
                onClose={() => toggleWindow(WINDOWS.SUBMISSIONS)}
                onFocus={() => setFocused(WINDOWS.SUBMISSIONS)}
                zIndex={zFor(WINDOWS.SUBMISSIONS)}
                x={140} y={20} width={860} height={580}
            >
                <SubmissionsBrowser key={subsReq.n} initialSet={subsReq.set} />
            </Window>

            {/* Taskbar */}
            <div className="absolute bottom-0 w-full h-10 bg-[#0e101a]/90 backdrop-blur-md border-t border-white/5 flex items-center px-4 justify-between z-50">
                <div className="flex items-center gap-2">
                    <div
                        className="w-8 h-8 flex items-center justify-center hover:bg-red-500/20 rounded transition-colors group cursor-pointer"
                        title="Log Off (Back)"
                        onClick={onBack}
                    >
                        <div className="w-4 h-4 bg-gradient-to-tr from-blue-500 to-purple-500 rounded-sm group-hover:from-red-500 group-hover:to-pink-500 transition-all" />
                    </div>
                    <div className="w-[1px] h-4 bg-white/10 mx-2" />

                    {/* Running Apps */}
                    <button
                        onClick={() => toggleWindow(WINDOWS.TERMINAL)}
                        className={`w-8 h-8 flex items-center justify-center rounded transition-all ${openWindows[WINDOWS.TERMINAL] ? 'bg-white/10 border-b-2 border-green-500' : 'hover:bg-white/5 opacity-50'}`}
                    >
                        <Terminal size={16} className="text-green-400" />
                    </button>
                    <button
                        onClick={() => toggleWindow(WINDOWS.SYLLABUS)}
                        className={`w-8 h-8 flex items-center justify-center rounded transition-all ${openWindows[WINDOWS.SYLLABUS] ? 'bg-white/10 border-b-2 border-blue-500' : 'hover:bg-white/5 opacity-50'}`}
                    >
                        <FileText size={16} className="text-blue-400" />
                    </button>
                    <button
                        onClick={() => toggleWindow(WINDOWS.ACTIVITIES)}
                        className={`w-8 h-8 flex items-center justify-center rounded transition-all ${openWindows[WINDOWS.ACTIVITIES] ? 'bg-white/10 border-b-2 border-purple-500' : 'hover:bg-white/5 opacity-50'}`}
                    >
                        <Globe size={16} className="text-purple-400" />
                    </button>
                    <button
                        onClick={() => toggleWindow(WINDOWS.PROJECTS)}
                        className={`w-8 h-8 flex items-center justify-center rounded transition-all ${openWindows[WINDOWS.PROJECTS] ? 'bg-white/10 border-b-2 border-green-500' : 'hover:bg-white/5 opacity-50'}`}
                    >
                        <Folder size={16} className="text-green-400" />
                    </button>
                    <button
                        onClick={() => toggleWindow(WINDOWS.SLIDES)}
                        className={`w-8 h-8 flex items-center justify-center rounded transition-all ${openWindows[WINDOWS.SLIDES] ? 'bg-white/10 border-b-2 border-yellow-500' : 'hover:bg-white/5 opacity-50'}`}
                    >
                        <Presentation size={16} className="text-yellow-400" />
                    </button>
                    <button
                        onClick={() => toggleWindow(WINDOWS.GLANCE)}
                        className={`w-8 h-8 flex items-center justify-center rounded transition-all ${openWindows[WINDOWS.GLANCE] ? 'bg-white/10 border-b-2 border-orange-400' : 'hover:bg-white/5 opacity-50'}`}
                    >
                        <CalendarDays size={16} className="text-orange-300" />
                    </button>
                    <button
                        onClick={() => toggleWindow(WINDOWS.SUBMISSIONS)}
                        className={`w-8 h-8 flex items-center justify-center rounded transition-all ${openWindows[WINDOWS.SUBMISSIONS] ? 'bg-white/10 border-b-2 border-cyan-500' : 'hover:bg-white/5 opacity-50'}`}
                    >
                        <Users size={16} className="text-cyan-400" />
                    </button>
                </div>

                <div className="flex items-center gap-4 text-[10px] font-bold tracking-wider text-white/30 uppercase">
                    <span>Wifi: Connected</span>
                    <span>100% Battery</span>
                    <span className="text-white/50">14:42</span>
                </div>
            </div>
        </div>
    )
}
