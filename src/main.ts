import { listen } from '@tauri-apps/api/event'
import { getCurrentWindow } from '@tauri-apps/api/window'

type PopupContent = {
	phase: 'work' | 'break'
	remaining: string
	ratio: number
}

const main = document.querySelector('main')!
const remaining = document.querySelector('#remaining')!

listen<PopupContent>('popup-content', ({ payload }) => {
	main.dataset.phase = payload.phase
	main.style.setProperty('--ratio', String(payload.ratio))
	remaining.textContent = payload.remaining
})

window.addEventListener('keydown', async (event) => {
	if (event.key === 'Escape') {
		await getCurrentWindow().hide()
	}
})
