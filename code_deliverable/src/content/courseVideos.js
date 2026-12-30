// Course walkthrough videos, self-hosted in public/media (no YouTube/TikTok
// embeds, so visitors from China can load them too).
//   reel = vertical 1080x1920, 43 s   — default on phones / narrow portrait screens
//   wide = 1920x1080, ~4 min          — default on desktop / landscape
const MEDIA = `${import.meta.env.BASE_URL}media/`
export const COURSE_VIDEOS = {
    reel: {
        src: `${MEDIA}course-tour-reel.mp4`,
        poster: `${MEDIA}course-tour-reel.jpg`,
        label: '43-second tour',
        switchLabel: 'Watch the 43-second version',
        portrait: true,
    },
    wide: {
        src: `${MEDIA}course-tour-wide.mp4`,
        poster: `${MEDIA}course-tour-wide.jpg`,
        label: '4-min walkthrough',
        switchLabel: 'Watch the full 4-min walkthrough',
        portrait: false,
    },
}

// Phones and narrow portrait screens (incl. tablets held upright) get the reel.
const REEL_QUERY = '(max-width: 767px), (orientation: portrait) and (max-width: 1024px)'

export function defaultCourseVideo() {
    if (typeof window === 'undefined' || !window.matchMedia) return 'wide'
    return window.matchMedia(REEL_QUERY).matches ? 'reel' : 'wide'
}
