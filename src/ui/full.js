// Full screen, without the browser around the game. iPhones do not let a page do this, but a game on the Home Screen opens without the browser.
export const isFull = () => !!(document.fullscreenElement ?? document.webkitFullscreenElement);
export const isApp = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
export async function toggleFull() { // false when this browser said no
  const el = document.documentElement, enter = el.requestFullscreen ?? el.webkitRequestFullscreen;
  try {
    if (isFull()) { await (document.exitFullscreen ?? document.webkitExitFullscreen).call(document); return true; }
    await enter.call(el, { navigationUI: 'hide' });
    navigator.keyboard?.lock?.(['Escape']).catch(() => {}); // Chrome and Edge: Esc opens the menu, and holding it leaves full screen
    return true;
  } catch { return false; }
}
export const onFull = f => { for (const k of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(k, f); };
