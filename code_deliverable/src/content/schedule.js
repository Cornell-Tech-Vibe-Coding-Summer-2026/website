// Course at a glance — the 3 × 4 day grid shown in the welcome terminal (3D
// monitor + lite landing). Mirrors class/schedule.html on the class site
// (the full, longer version lives there: SCHEDULE_URL).
//
// Each day carries:
//   short — compact label for the grid
//   topic / desc — full wording (shown as a tooltip)
//   brief — the activity / project instructions on the class site
//   set   — the SUBMISSION_SETS id (content/submissions.js) holding what students built that day

const CLASS_SITE = 'https://vibe-coding-ethics.tech.cornell.edu/'
const brief = (week, project) => `${CLASS_SITE}instructions.html?week=${week}&project=${project}`
// Final-project briefs are markdown files rendered by the class site's reader.
// (The template repo's showcase page is private now and 404s, so don't link it.)
const reader = (file, title) => `${CLASS_SITE}instructions.html?file=${file}&title=${encodeURIComponent(title)}`
const FINAL_BRIEF = reader('projects/final/instructions.md', 'Final Project')
const FINAL_VERIFY_BRIEF = reader('projects/final/verify.md', 'Final · Day 1 — Value Verification')

export const SCHEDULE_URL = `${CLASS_SITE}schedule.html`
export const ACTIVITIES_URL = `${CLASS_SITE}activities.html`
export const PROJECTS_URL = `${CLASS_SITE}projects/`

export const COURSE_WEEKS = [
    {
        n: 1, theme: 'Vibe Coding: Gaining Control', days: [
            { day: 'Mon', date: 'Jul 13', type: 'ind', short: 'What is vibe coding?', topic: 'What is Vibe Coding?', desc: 'Build & host a personal “about you” page from your GitHub repo.', brief: brief('week1', '7_13'), set: 'week1-7_13' },
            { day: 'Tue', date: 'Jul 14', type: 'ind', short: 'Prompt engineering', topic: 'Prompt Engineering', desc: 'Test different prompts and compare the outcomes.', brief: brief('week1', '7_14'), set: 'week1-7_14' },
            { day: 'Wed', date: 'Jul 15', type: 'ind', short: 'Bias across AI tools', topic: 'Bias in Vibe Coding', desc: 'Compare vibe-coding tools and where they diverge.', brief: brief('week1', '7_15'), set: 'week1-7_15' },
            { day: 'Thu', date: 'Jul 16', type: 'grp', short: 'Project 1: what your team needs', topic: 'Project 1 — Project Day', desc: 'Vibe code something your team actually wants or needs.', brief: PROJECTS_URL, set: 'project1' },
        ],
    },
    {
        n: 2, theme: 'Ethics: Doing the Right Thing', days: [
            { day: 'Mon', date: 'Jul 20', type: 'ind', short: 'AI as moral assistant', topic: 'Values in Vibe Coding — AI as Moral Assistant', desc: 'Build any small tool that helps someone make a more ethical decision — e.g. a vibe-coding footprint calculator.', brief: brief('week2', '7_20'), set: 'week2-7_20' },
            { day: 'Tue', date: 'Jul 21', type: 'ind', short: 'Red-teaming dark patterns', topic: 'AI Safety: Red-Teaming', desc: 'Test how easily AI complies with something unethical: build manipulative dark-pattern interfaces on purpose.', guest: 'Heonjun Park · CityDogs', brief: brief('week2', '7_21'), set: 'week2-7_21' },
            { day: 'Wed', date: 'Jul 22', type: 'ind', short: 'AI against AI', topic: 'AI Against AI', desc: 'Turn AI against AI harms — e.g. protecting your privacy from scrapers.', brief: brief('week2', '7_22'), set: 'week2-7_22' },
            { day: 'Thu', date: 'Jul 23', type: 'grp', short: 'Project 2: build for a value', topic: 'Project 2 — Project Day', desc: 'Build something that purposefully supports a human value.', brief: PROJECTS_URL, set: 'project2' },
        ],
    },
    {
        n: 3, theme: 'Outcomes: Useful & Empowering Systems', days: [
            { day: 'Mon', date: 'Jul 27', type: 'ind', short: 'Usability test: human + agent', topic: 'Usability Testing — Human & Agent', desc: 'Human + AI-agent testing of your prototype, cut into a ≤5-min video.', brief: brief('week3', '7_27'), set: 'week3-7_27' },
            { day: 'Tue', date: 'Jul 28', type: 'grp', short: 'Final: does the value hold?', topic: 'Final · Day 1 — Value Verification', desc: 'Does the design actually produce the value change? Research deck + canvas.', guest: 'Ria Gualano · accessibility', brief: FINAL_VERIFY_BRIEF, set: 'final' },
            { day: 'Wed', date: 'Jul 29', type: 'grp', short: 'Final: interview → storyboard', topic: 'Final · Day 2 — Planning', desc: 'Value-centered need finding (interview → persona) + storyboard.', guest: 'Remy Stewart · Figma AI', brief: FINAL_BRIEF, set: 'final' },
            { day: 'Thu', date: 'Jul 30', type: 'grp', short: 'Final: build + showcase', topic: 'Final · Day 3–4 — Build + Showcase', desc: 'No lecture — build from the storyboard all morning, then present at the 3–5 PM showcase.', brief: FINAL_BRIEF, set: 'final' },
        ],
    },
]
