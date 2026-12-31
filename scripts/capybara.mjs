// Defines the capybara once, for the icons and the demo.
export const VIEW_BOX = '0 0 65 45'

// Menu bar images are always drawn 22pt tall, so padding brings the capybara down to about 13pt.
// The padding on the right is the gap before the time.
export const TRAY_VIEW_BOX = '-1 -16 79 76'
// Thicker than elsewhere, because it is small in the menu bar
export const TRAY_LINE = 4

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

export function walking(t, line) {
	const legs = LEGS.map(({ x, phase }) => {
		const angle = 2 * Math.PI * (t + phase)
		const footX = x + 3.8 * Math.cos(angle)
		const footY = 38.4 - 2.4 * Math.max(0, -Math.sin(angle))
		return `M${x} 32L${n(footX)} ${n(footY)}`
	}).join('')
	return `${outline({ body: WALK_BODY, ear: { x: 40.5, y: 6.4 }, legs, line })}<circle cx="49.5" cy="15.6" r="2.1"/>`
}

export function resting(frame, line) {
	const z = ['', 'M50 7.5h4l-4 5h4', 'M55 2.5h6l-6 7h6'][frame]
	return `${outline({ body: REST_BODY, ear: { x: 40.5, y: 14.2 }, line })}<path d="M46.5 28H52.5${z}" fill="none" stroke="#000" stroke-width="${n(line * 0.75)}" stroke-linecap="round" stroke-linejoin="round"/>`
}

export const svg = (viewBox, art) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${art}</svg>\n`
