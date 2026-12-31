// Defines the capybara once and generates every icon from it.
// Usage: nix develop --command node scripts/generate-icons.mjs
import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join } from 'node:path'

const root = join(import.meta.dirname, '..')
const tauriDir = join(root, 'src-tauri')
const trayDir = join(tauriDir, 'icons/tray')
const assetsDir = join(root, 'src/assets')

const WALK_FRAMES = 4
const REST_FRAMES = 3

const VIEW_BOX = '0 0 65 45'
// Menu bar images are always drawn 22pt tall, so padding brings the capybara down to about 13pt.
// The padding on the right is the gap before the time.
const TRAY_VIEW_BOX = '-1 -16 79 76'

// Line widths. Thicker in the menu bar, where it is small. In the app icon it matches the ring.
const LINE = 3
const TRAY_LINE = 4
const APP_LINE = 3.7

// Shapes inside the line. The line is drawn around them.
const WALK_BODY =
	'M6.5 25C6.5 16.5 13.5 13 23 13C31 13 35.5 12.5 39.5 10.5C42 9.3 45 9 49 9.3C55 9.8 58.5 12.5 58.5 17C58.5 21 56 22.8 52 22.8C49 22.8 47 24.5 46.3 28C45.3 32.5 42.5 34.5 37 34.5H15C9.5 34.5 6.5 31 6.5 25Z'
const REST_BODY =
	'M6.5 32.5C6.5 24 13.5 20.5 23 20.5C31 20.5 35.5 20 39.5 18.5C43 17.3 46 17.3 49.5 18.5L54 20C57.5 21.3 58.5 23.5 58.5 27V34C58.5 37.8 56.5 39.8 53 39.8H15C9.5 39.8 6.5 37.5 6.5 32.5Z'

// Where each leg joins the body, and its phase in the stride. Diagonal legs move together,
// and the first frame is a standing pose.
const LEGS = [
	{ x: 14.5, phase: 0.25 },
	{ x: 14.5, phase: 0.75 },
	{ x: 38.5, phase: 0.75 },
	{ x: 38.5, phase: 0.25 },
]

const n = (value) => Number(value.toFixed(2))

// Fills the body, ear, and legs grown by `line`, then cuts out the original shapes.
// This leaves no stray lines where they overlap.
function outline({ body, ear, legs = '', line }) {
	const layer = (grow) =>
		`<path d="${body}" stroke="#000" stroke-width="${2 * grow}" stroke-linejoin="round"/><circle cx="${ear.x}" cy="${ear.y}" r="${1.6 + grow}"/><path d="${legs}" stroke="#000" stroke-width="${3 + 2 * grow}" stroke-linecap="round"/>`
	return `<mask id="inside" maskUnits="userSpaceOnUse" x="0" y="0" width="65" height="45"><rect width="65" height="45" fill="#fff"/>${layer(0)}</mask><g mask="url(#inside)">${layer(line)}</g>`
}

function walking(t, line) {
	const legs = LEGS.map(({ x, phase }) => {
		const angle = 2 * Math.PI * (t + phase)
		const footX = x + 3.8 * Math.cos(angle)
		const footY = 38.4 - 2.4 * Math.max(0, -Math.sin(angle))
		return `M${x} 32L${n(footX)} ${n(footY)}`
	}).join('')
	return `${outline({ body: WALK_BODY, ear: { x: 40.5, y: 6.4 }, legs, line })}<circle cx="49.5" cy="15.6" r="2.1"/>`
}

function resting(frame, line) {
	const z = ['', 'M50 7.5h4l-4 5h4', 'M55 2.5h6l-6 7h6'][frame]
	return `${outline({ body: REST_BODY, ear: { x: 40.5, y: 14.2 }, line })}<path d="M46.5 28H52.5${z}" fill="none" stroke="#000" stroke-width="${n(line * 0.75)}" stroke-linecap="round" stroke-linejoin="round"/>`
}

// Only the app icon has a timer ring. It covers the 25 minutes of work in a 30-minute cycle.
const TIMER_RING =
	'<path d="M512 202A310 310 0 1 1 243.5 357" fill="none" stroke="#000" stroke-width="26" stroke-linecap="round"/>'

const svg = (viewBox, art) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${art}</svg>\n`

const tray = (name, art) =>
	// 2x for Retina displays
	execFileSync('rsvg-convert', ['--height', '44', '--output', join(trayDir, `${name}.png`)], {
		input: svg(TRAY_VIEW_BOX, art),
	})

mkdirSync(trayDir, { recursive: true })
// The two legs of each pair swap places after half a stride, so the pictures repeat from there
for (let i = 0; i < WALK_FRAMES; i++) tray(`walk-${i}`, walking(i / WALK_FRAMES / 2, TRAY_LINE))
for (let i = 0; i < REST_FRAMES; i++) tray(`rest-${i}`, resting(i, TRAY_LINE))

writeFileSync(join(assetsDir, 'capybara-walk.svg'), svg(VIEW_BOX, walking(0, LINE)))
writeFileSync(join(assetsDir, 'capybara-rest.svg'), svg(VIEW_BOX, resting(2, LINE)))

const work = mkdtempSync(join(tmpdir(), 'pomocapy-icons-'))
try {
	const appIcon = join(work, 'app-icon.svg')
	writeFileSync(
		appIcon,
		svg(
			'0 0 1024 1024',
			`<rect x="100" y="100" width="824" height="824" rx="186" fill="#fff"/>${TIMER_RING}<g transform="translate(284.5 358) scale(7)">${walking(0, APP_LINE)}</g>`,
		),
	)
	// `tauri icon` writes icons for every OS, so copy only the ones the app uses
	const out = join(work, 'app')
	execFileSync(join(root, 'node_modules/.bin/tauri'), ['icon', appIcon, '--output', out], { cwd: root })
	const config = JSON.parse(readFileSync(join(tauriDir, 'tauri.conf.json'), 'utf8'))
	for (const path of config.bundle.icon) copyFileSync(join(out, basename(path)), join(tauriDir, path))
} finally {
	rmSync(work, { recursive: true, force: true })
}
