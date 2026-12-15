import { safe } from "xerror-js";

import { isShorts } from "@/youtube/shorts";

/**
 * The navigations Chrome wakes the service worker for: those to a YouTube page under /shorts.
 * Chrome's filter is looser than the rule (`/shortsfan` passes it), so `isShorts` still decides.
 */
const SHORTS_NAVIGATIONS = { url: [{ hostSuffix: "youtube.com", pathPrefix: "/shorts" }] };

/** The frame id of a tab's page itself, as opposed to a frame embedded in it. */
const MAIN_FRAME_ID = 0;

/**
 * Sends every tab that lands on YouTube Shorts to YouTube's home page instead, however it got
 * there:
 * - loading the page (a link from elsewhere, a typed or pasted URL, a bookmark): caught before
 *   the request goes out, so the Short never loads;
 * - moving within YouTube, which swaps the page in place without loading a new one (a Shorts
 *   link on YouTube itself): caught as the address changes, as the Short starts to show.
 *
 * Registered once, as the service worker starts (background.ts), so Chrome wakes it for these.
 */
export function redirectShorts(): void {
	chrome.webNavigation.onBeforeNavigate.addListener(leaveShorts, SHORTS_NAVIGATIONS);
	chrome.webNavigation.onHistoryStateUpdated.addListener(leaveShorts, SHORTS_NAVIGATIONS);
}

/**
 * Takes a tab off a Shorts page to the home page of the same YouTube host; a frame embedded in
 * a page, or a page that is not Shorts after all, is left alone. A tab closed in the meantime
 * only logs a warning.
 *
 *   https://www.youtube.com/shorts/dQw4w9WgXcQ → https://www.youtube.com/
 *   https://m.youtube.com/shorts               → https://m.youtube.com/
 */
async function leaveShorts(navigation: { tabId: number; frameId: number; url: string }) {
	if (navigation.frameId !== MAIN_FRAME_ID) return;
	const url = URL.parse(navigation.url);
	if (url === null || !isShorts(url)) return;
	const updated = await safe(chrome.tabs.update(navigation.tabId, { url: `${url.origin}/` }));
	if (updated.isErr()) console.warn("Could not leave YouTube Shorts:", updated.err().message);
}
