// Generates docs/demo.svg, the animated picture at the top of the README.
// Usage: node scripts/generate-demo.mjs
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { TRAY_LINE, TRAY_VIEW_BOX, resting, svg, walking } from './capybara.mjs'

const docsDir = join(import.meta.dirname, '../docs')

// The story, in seconds
const START = 1.6
const FAST_FORWARD = 4
const LAST_SECONDS = 6.2
const BREAK = 7.8
const ESC = 11.2
const CLOSE = 11.5
const END = 13.4

// The real menu bar draws the capybara 22pt tall next to 14pt text. Keep that ratio.
const MENU_FONT = 16
const [trayX, trayY, trayWidth, trayHeight] = TRAY_VIEW_BOX.split(' ').map(Number)
const TRAY_SCALE = (22 / trayHeight) * (MENU_FONT / 14)

const mmss = (seconds) =>
	[Math.floor(seconds / 60), seconds % 60].map((part) => String(part).padStart(2, '0')).join(':')

// [when it appears, what the timer shows]
const FAST_STEPS = 22
const TIMES = [
	[0, '25:00'],
	[START + 0.8, '24:59'],
	[START + 1.6, '24:58'],
	...Array.from({ length: FAST_STEPS }, (_, i) => [
		FAST_FORWARD + (i * (LAST_SECONDS - FAST_FORWARD)) / FAST_STEPS,
		mmss(Math.round(1497 - (i * 1494) / (FAST_STEPS - 1))),
	]),
	[LAST_SECONDS, '00:02'],
	[LAST_SECONDS + 0.8, '00:01'],
	[BREAK, '05:00'],
	[BREAK + 1, '04:59'],
	[BREAK + 2, '04:58'],
	[BREAK + 3, '04:57'],
	[BREAK + 4, '04:56'],
	[BREAK + 5, '04:55'],
]

const animate = (attribute, values, times, total, extra = '') =>
	`<animate attributeName="${attribute}" values="${values.join(';')}" keyTimes="${times.map((t) => +(t / total).toFixed(4)).join(';')}" dur="${total}s" repeatCount="indefinite" ${extra}/>`

// Shows `art` only between two moments of a loop
const during = (from, to, art, total = END) => {
	const steps = [
		[0, from === 0 ? 'inline' : 'none'],
		...(from > 0 ? [[from, 'inline']] : []),
		...(to < total ? [[to, 'none']] : []),
	]
	return `<g>${animate(
		'display',
		steps.map(([, value]) => value),
		steps.map(([at]) => at),
		total,
		'calcMode="discrete"',
	)}${art}</g>`
}

const loop = (frames, seconds) =>
	frames.map((art, i) => during(i * seconds, (i + 1) * seconds, art, frames.length * seconds)).join('')

// Each picture has its own mask, so each mask needs its own name
let masks = 0
const own = (art) => art.replaceAll('inside', `inside-${masks++}`)

const walk = (line) =>
	loop(
		[0, 1, 2, 3].map((i) => own(walking(i / 8, line))),
		0.15,
	)
const rest = (line) =>
	loop(
		[0, 1, 2].map((i) => own(resting(i, line))),
		0.8,
	)

const times = (from, to, attributes) =>
	TIMES.map(([at, text], i) => [Math.max(at, from), Math.min(TIMES[i + 1]?.[0] ?? END, to), text])
		.filter(([start, end]) => start < end)
		.map(([start, end, text]) => during(start, end, `<text ${attributes}>${text}</text>`))
		.join('')

const desktop = `
<rect width="800" height="480" fill="url(#wallpaper)"/>
<g transform="translate(110 84)">
	<rect width="580" height="344" rx="12" fill="#2b2d33"/>
	<g fill="#5a5d66"><circle cx="20" cy="18" r="5"/><circle cx="37" cy="18" r="5"/><circle cx="54" cy="18" r="5"/></g>
	<g stroke="#4a4d56" stroke-width="8" stroke-linecap="round">
		<path d="M28 62h120M168 62h70M52 88h170M242 88h90M52 114h90M162 114h210M76 140h130M52 166h60M28 192h40M28 236h150M198 236h60M52 262h220M52 288h110M182 288h140M28 314h40"/>
	</g>
</g>`

const menuBar = `
<rect width="800" height="40" fill="#fff" fill-opacity=".92"/>
<g font-size="${MENU_FONT}" fill="#1d1d1f">
	<text x="22" y="25.5" font-weight="700">Editor</text>
	<text x="86" y="25.5">File</text><text x="130" y="25.5">Edit</text><text x="176" y="25.5">View</text><text x="228" y="25.5">Help</text>
	<text x="778" y="25.5" text-anchor="end">Mon 9:41</text>
</g>
<g fill="none" stroke="#1d1d1f" stroke-width="2" stroke-linecap="round">
	<path d="M619 17.5a12 12 0 0 1 17 0M623 21.7a6.5 6.5 0 0 1 9 0"/><circle cx="627.5" cy="25.5" r=".8" fill="#1d1d1f"/>
	<rect x="655" y="14" width="24" height="12" rx="3.5" stroke-width="1.5"/><path d="M682 18.5v3"/>
</g>
<rect x="658" y="17" width="15" height="6" rx="1.5" fill="#1d1d1f"/>
${during(START - 0.15, START + 0.2, '<rect x="505" y="6" width="90" height="28" rx="7" fill="#000" fill-opacity=".12"/>')}
<g transform="translate(540 20) scale(${TRAY_SCALE.toFixed(3)}) translate(${-trayX - trayWidth} ${-trayY - trayHeight / 2})">
	${during(0, START, own(walking(0, TRAY_LINE)))}
	${during(START, BREAK, walk(TRAY_LINE))}
	${during(BREAK, END, rest(TRAY_LINE))}
</g>
${times(0, END, `x="544" y="25.5" font-size="${MENU_FONT}" fill="#1d1d1f"`)}`

const popup = during(
	BREAK,
	CLOSE,
	`<rect x="280" y="112" width="240" height="272" rx="24" fill="#fff" filter="url(#shadow)"/>
<circle cx="400" cy="194" r="56" fill="none" stroke="#1d1d1f" stroke-width="4"/>
<g transform="translate(365 168) scale(1.08)">${rest(3)}</g>
<g text-anchor="middle" fill="#1d1d1f">
	<text x="400" y="287" font-size="18" font-weight="600">Time for a break</text>
	${times(BREAK, CLOSE, 'x="400" y="325" font-size="34" font-weight="300"')}
</g>
${during(ESC, CLOSE, '<rect x="352" y="342" width="34" height="22" rx="6" fill="#d2d2d7"/>')}
<rect x="352" y="342" width="34" height="22" rx="6" fill="none" stroke="#d2d2d7"/>
<g font-size="12.5" fill="#6e6e73"><text x="369" y="357" text-anchor="middle">esc</text><text x="393" y="357">to close</text></g>`,
)

const pointer = `<g>
	<animateTransform attributeName="transform" type="translate" values="600 300;600 300;572 24;572 24;600 300;600 300" keyTimes="${[0, 0.3, 1.2, 2.2, 3.2, END].map((t) => +(t / END).toFixed(4)).join(';')}" dur="${END}s" repeatCount="indefinite" calcMode="spline" keySplines="0 0 1 1;.4 0 .2 1;0 0 1 1;.4 0 .2 1;0 0 1 1"/>
	<path d="M0 0V19L4.5 15L7.5 22L10.7 20.6L7.7 13.8H13.7Z" fill="#000" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/>
</g>`

const picture = `
<defs>
	<linearGradient id="wallpaper" x2="1" y2="1"><stop stop-color="#cfd9d2"/><stop offset="1" stop-color="#a9b9c4"/></linearGradient>
	<filter id="shadow" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dy="12" stdDeviation="16" flood-opacity=".35"/></filter>
	<clipPath id="screen"><rect width="800" height="480" rx="16"/></clipPath>
</defs>
<g clip-path="url(#screen)" font-family="-apple-system, system-ui, 'Segoe UI', sans-serif" style="font-variant-numeric: tabular-nums">
${desktop}${menuBar}${popup}${pointer}
</g>
<rect x=".5" y=".5" width="799" height="479" rx="15.5" fill="none" stroke="#000" stroke-opacity=".15"/>
`

mkdirSync(docsDir, { recursive: true })
writeFileSync(join(docsDir, 'demo.svg'), svg('0 0 800 480', picture))
