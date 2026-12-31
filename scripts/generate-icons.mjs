// Generates every icon.
// Usage: nix develop --command node scripts/generate-icons.mjs
import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join } from 'node:path'
import { TRAY_LINE, TRAY_VIEW_BOX, VIEW_BOX, resting, svg, walking } from './capybara.mjs'

const root = join(import.meta.dirname, '..')
const tauriDir = join(root, 'src-tauri')
const trayDir = join(tauriDir, 'icons/tray')
const assetsDir = join(root, 'src/assets')

const WALK_FRAMES = 4
const REST_FRAMES = 3

// Line widths. In the app icon it matches the ring.
const LINE = 3
const APP_LINE = 3.7

// Only the app icon has a timer ring. It covers the 25 minutes of work in a 30-minute cycle.
const TIMER_RING =
	'<path d="M512 202A310 310 0 1 1 243.5 357" fill="none" stroke="#000" stroke-width="26" stroke-linecap="round"/>'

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
