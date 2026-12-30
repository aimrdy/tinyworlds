// F9: the whole screen, and back again. In the program the window itself does it, so it stays when the place changes; in a browser the page asks for it.
export function createFull() {
  const full = async () => { const w = window.__TAURI__?.window?.getCurrentWindow(); if (w) return w.setFullscreen(!(await w.isFullscreen())); return document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); };
  addEventListener('keydown', (e) => { if (e.code !== 'F9' || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); full().catch((err) => console.warn('full screen:', err)); });
}
