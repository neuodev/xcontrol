import { RELOAD_MESSAGE } from "@/watch";

/** How long to wait before trying again, in milliseconds, once the watcher is gone or not up. */
const RETRY_AFTER_MS = 3_000;

/**
 * Reloads the extension whenever `pnpm dev` has rebuilt it, so a change shows in Chrome without
 * pressing reload on its card. The watcher says "reload" over a WebSocket on localhost after
 * each build (vite.config.ts, `reloader`); the service worker listens and reloads the whole
 * extension, popup included. An open WebSocket also keeps the service worker awake (Chrome
 * 116+), so it never misses one.
 *
 * When the watcher is not running, the connection fails and is tried again every few seconds,
 * quietly: the extension works as usual meanwhile. Only a build of `pnpm dev` calls this
 * (background.ts).
 */
export function reloadOnRebuild(port: number): void {
	const socket = new WebSocket(`ws://127.0.0.1:${port}`);
	socket.addEventListener("message", (event) => {
		if (event.data === RELOAD_MESSAGE) chrome.runtime.reload();
	});
	socket.addEventListener("close", () => {
		setTimeout(() => reloadOnRebuild(port), RETRY_AFTER_MS);
	});
}
