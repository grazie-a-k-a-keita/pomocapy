import { getCurrentWindow } from '@tauri-apps/api/window'

window.addEventListener('keydown', async (event) => {
	if (event.key === 'Escape') {
		await getCurrentWindow().hide()
	}
})
